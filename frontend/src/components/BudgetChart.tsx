import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface BudgetChartProps {
  projectId?: string;
}

const BudgetChart: React.FC<BudgetChartProps> = ({ projectId }) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBudgetData();
  }, [projectId]);

  const fetchBudgetData = async () => {
    try {
      const params = new URLSearchParams();
      if (projectId) params.append('projectId', projectId);

      const response = await fetch(`http://localhost:5000/api/analytics/budget-tracking?${params}`);
      const result = await response.json();
      
      // Limit to top 5 projects for better visualization
      const limitedData = result.slice(0, 5);
      setData(limitedData);
    } catch (error) {
      console.error('Error fetching budget data:', error);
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
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: ${entry.value.toLocaleString()}
            </p>
          ))}
          {payload.length === 2 && (
            <p className="text-sm text-gray-600 mt-1">
              Variance: ${(payload[1].value - payload[0].value).toLocaleString()}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  // Truncate long project names for better display
  const formatLabel = (label: string) => {
    return label.length > 15 ? label.substring(0, 15) + '...' : label;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Budget Tracking</h3>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">Live</span>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={250}>
        <BarChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 60,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="name" 
            angle={-45}
            textAnchor="end"
            height={100}
            tick={{ fontSize: 12 }}
            tickFormatter={formatLabel}
          />
          <YAxis 
            tick={{ fontSize: 12 }}
            tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="planned" fill="#3b82f6" name="Planned Budget" />
          <Bar dataKey="actual" fill="#22c55e" name="Actual Budget" />
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded"></div>
            <span className="text-gray-600">Planned Budget</span>
          </div>
          <span className="font-medium text-gray-900">
            ${data.reduce((sum, item) => sum + item.planned, 0).toLocaleString()}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span className="text-gray-600">Actual Budget</span>
          </div>
          <span className="font-medium text-gray-900">
            ${data.reduce((sum, item) => sum + item.actual, 0).toLocaleString()}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm pt-2 border-t border-gray-200">
          <span className="text-gray-600">Total Variance</span>
          <span className={`font-medium ${
            data.reduce((sum, item) => sum + (item.actual - item.planned), 0) <= 0 
              ? 'text-green-600' 
              : 'text-red-600'
          }`}>
            ${data.reduce((sum, item) => sum + (item.actual - item.planned), 0).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default BudgetChart;
