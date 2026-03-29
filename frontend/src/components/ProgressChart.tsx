import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface ProgressChartProps {
  projectId?: string;
}

const ProgressChart: React.FC<ProgressChartProps> = ({ projectId }) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [trend, setTrend] = useState<'up' | 'down' | 'neutral'>('neutral');

  useEffect(() => {
    fetchProgressData();
  }, [projectId]);

  const fetchProgressData = async () => {
    try {
      const params = new URLSearchParams();
      if (projectId) params.append('projectId', projectId);

      const response = await fetch(`http://localhost:5000/api/analytics/progress-over-time?${params}`);
      const result = await response.json();
      
      // Sort data by date
      const sortedData = result.sort((a: any, b: any) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );

      setData(sortedData);

      // Calculate trend
      if (sortedData.length >= 2) {
        const lastValue = sortedData[sortedData.length - 1].completion;
        const previousValue = sortedData[sortedData.length - 2].completion;
        if (lastValue > previousValue) {
          setTrend('up');
        } else if (lastValue < previousValue) {
          setTrend('down');
        } else {
          setTrend('neutral');
        }
      }
    } catch (error) {
      console.error('Error fetching progress data:', error);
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

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 mb-2">
            {new Date(label).toLocaleDateString()}
          </p>
          <p className="text-sm text-gray-600">
            Completion: <span className="font-medium">{payload[0].value}%</span>
          </p>
          {payload[0].payload.projectName && (
            <p className="text-xs text-gray-500 mt-1">
              {payload[0].payload.projectName}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const currentProgress = data.length > 0 ? data[data.length - 1].completion : 0;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Progress Over Time</h3>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">Live</span>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold text-gray-900">{currentProgress}%</p>
            <p className="text-sm text-gray-600">Current Progress</p>
          </div>
          <div className={`flex items-center space-x-1 px-3 py-1 rounded-full ${
            trend === 'up' ? 'bg-green-50 text-green-600' : 
            trend === 'down' ? 'bg-red-50 text-red-600' : 
            'bg-gray-50 text-gray-600'
          }`}>
            {trend === 'up' && <TrendingUp className="h-4 w-4" />}
            {trend === 'down' && <TrendingDown className="h-4 w-4" />}
            <span className="text-sm font-medium">
              {trend === 'up' ? 'Improving' : trend === 'down' ? 'Declining' : 'Stable'}
            </span>
          </div>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={200}>
        <LineChart
          data={data}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 12 }}
            tickFormatter={formatDate}
          />
          <YAxis 
            tick={{ fontSize: 12 }}
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line 
            type="monotone" 
            dataKey="completion" 
            stroke="#3b82f6" 
            strokeWidth={2}
            dot={{ fill: '#3b82f6', r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>

      <div className="mt-4 grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-xs text-gray-500">Start</p>
          <p className="text-sm font-medium text-gray-900">
            {data.length > 0 ? data[0].completion : 0}%
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-500">Average</p>
          <p className="text-sm font-medium text-gray-900">
            {data.length > 0 
              ? Math.round(data.reduce((sum, item) => sum + item.completion, 0) / data.length)
              : 0}%
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-500">Current</p>
          <p className="text-sm font-medium text-blue-600">{currentProgress}%</p>
        </div>
      </div>
    </div>
  );
};

export default ProgressChart;
