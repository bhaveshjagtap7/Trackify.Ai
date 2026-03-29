import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { format, differenceInDays, parseISO } from 'date-fns';

interface GanttChartProps {
  projectId?: string;
}

interface GanttTask {
  id: string;
  name: string;
  start: string;
  end: string;
  progress: number;
  status: string;
  priority: string;
  assignedTo: string;
}

const GanttChart: React.FC<GanttChartProps> = ({ projectId }) => {
  const [data, setData] = useState<GanttTask[]>([]);
  const [loading, setLoading] = useState(true);

  const STATUS_COLORS = {
    not_started: '#94a3b8',
    in_progress: '#3b82f6',
    completed: '#22c55e',
    delayed: '#ef4444',
    blocked: '#f59e0b'
  };

  useEffect(() => {
    fetchGanttData();
  }, [projectId]);

  const fetchGanttData = async () => {
    try {
      const params = new URLSearchParams();
      if (projectId) params.append('projectId', projectId);

      const response = await fetch(`http://localhost:5000/api/tasks/gantt/${projectId || 'all'}?${params}`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const result = await response.json();
      
      // Process data for Gantt chart
      if (Array.isArray(result)) {
        const processedData = result.map((task: any) => ({
          ...task,
          start: new Date(task.start),
          end: new Date(task.end),
          duration: differenceInDays(new Date(task.end), new Date(task.start)) || 0
        }));
        setData(processedData);
      } else {
        setData([]);
      }
    } catch (error) {
      console.error('Error fetching Gantt data:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const task = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg max-w-xs">
          <p className="font-medium text-gray-900 mb-2">{task.name}</p>
          <div className="space-y-1 text-sm">
            <p className="text-gray-600">
              Start: <span className="font-medium">{format(new Date(task.start), 'MMM dd, yyyy')}</span>
            </p>
            <p className="text-gray-600">
              End: <span className="font-medium">{format(new Date(task.end), 'MMM dd, yyyy')}</span>
            </p>
            <p className="text-gray-600">
              Duration: <span className="font-medium">{task.duration} days</span>
            </p>
            <p className="text-gray-600">
              Progress: <span className="font-medium">{task.progress}%</span>
            </p>
            <p className="text-gray-600">
              Assigned: <span className="font-medium">{task.assignedTo}</span>
            </p>
            <div className="flex items-center space-x-2 mt-2">
              <span className="text-gray-600">Status:</span>
              <span 
                className="px-2 py-1 text-xs font-medium rounded-full text-white"
                style={{ backgroundColor: STATUS_COLORS[task.status as keyof typeof STATUS_COLORS] }}
              >
                {task.status.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // Prepare data for the chart
  const chartData = data.map(task => ({
    ...task,
    startDate: new Date(task.start).getTime(),
    endDate: new Date(task.end).getTime()
  }));

  // Find min and max dates for scaling
  const allDates = data.flatMap(task => [new Date(task.start), new Date(task.end)]);
  const minDate = allDates.length > 0 ? new Date(Math.min(...allDates.map(d => d.getTime()))) : new Date();
  const maxDate = allDates.length > 0 ? new Date(Math.max(...allDates.map(d => d.getTime()))) : new Date();

  const CustomBar = (props: any) => {
    const { fill, x, y, width, height, payload } = props;
    const progressWidth = width * (payload.progress / 100);
    
    return (
      <g>
        {/* Background bar */}
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill={STATUS_COLORS[payload.status as keyof typeof STATUS_COLORS]}
          opacity={0.3}
          rx={4}
        />
        {/* Progress bar */}
        <rect
          x={x}
          y={y}
          width={progressWidth}
          height={height}
          fill={STATUS_COLORS[payload.status as keyof typeof STATUS_COLORS]}
          rx={4}
        />
      </g>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Task Timeline (Gantt Chart)</h3>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">Live</span>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-64 text-gray-500">
          <p>No tasks found for the selected criteria</p>
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {Object.entries(STATUS_COLORS).map(([status, color]) => (
              <div key={status} className="flex items-center space-x-1">
                <div 
                  className="w-3 h-3 rounded" 
                  style={{ backgroundColor: color }}
                ></div>
                <span className="text-xs text-gray-600">
                  {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
              </div>
            ))}
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={chartData}
              layout="horizontal"
              margin={{
                top: 20,
                right: 30,
                left: 100,
                bottom: 40,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                type="number"
                domain={[minDate.getTime(), maxDate.getTime()]}
                tickFormatter={(value) => format(new Date(value), 'MMM dd')}
                tick={{ fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 12 }}
                width={80}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="startDate"
                shape={CustomBar}
                barSize={20}
              />
            </BarChart>
          </ResponsiveContainer>

          <div className="mt-4 text-sm text-gray-600">
            <p>* Timeline shows task duration with progress bars colored by status</p>
          </div>
        </>
      )}
    </div>
  );
};

export default GanttChart;
