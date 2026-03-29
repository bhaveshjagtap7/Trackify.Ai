import React from 'react';
import { DashboardData } from '../types';
import { 
  Briefcase, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  DollarSign 
} from 'lucide-react';

interface OverviewCardsProps {
  data: DashboardData;
}

const OverviewCards: React.FC<OverviewCardsProps> = ({ data }) => {
  const cards = [
    {
      title: 'Total Projects',
      value: data.totalProjects,
      icon: Briefcase,
      color: 'blue',
      trend: '+12%',
      trendUp: true
    },
    {
      title: 'Active Projects',
      value: data.activeProjects,
      icon: Clock,
      color: 'yellow',
      trend: '+3%',
      trendUp: true
    },
    {
      title: 'Completed Projects',
      value: data.completedProjects,
      icon: CheckCircle,
      color: 'green',
      trend: '+8%',
      trendUp: true
    },
    {
      title: 'Delayed Projects',
      value: data.delayedProjects,
      icon: AlertTriangle,
      color: 'red',
      trend: '-2%',
      trendUp: false
    },
    {
      title: 'Total Tasks',
      value: data.totalTasks,
      icon: TrendingUp,
      color: 'purple',
      trend: '+15%',
      trendUp: true
    },
    {
      title: 'Budget Variance',
      value: `$${Math.abs(data.budgetVariance).toLocaleString()}`,
      icon: DollarSign,
      color: data.budgetVariance <= 0 ? 'green' : 'red',
      trend: data.budgetVariance <= 0 ? '-5%' : '+5%',
      trendUp: data.budgetVariance <= 0
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      yellow: 'bg-yellow-500',
      red: 'bg-red-500',
      purple: 'bg-purple-500'
    };
    return colors[color as keyof typeof colors] || 'bg-gray-500';
  };

  const getLightColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-50 text-blue-600',
      green: 'bg-green-50 text-green-600',
      yellow: 'bg-yellow-50 text-yellow-600',
      red: 'bg-red-50 text-red-600',
      purple: 'bg-purple-50 text-purple-600'
    };
    return colors[color as keyof typeof colors] || 'bg-gray-50 text-gray-600';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={index}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${getLightColorClasses(card.color)}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className={`flex items-center text-xs font-medium ${
                card.trendUp ? 'text-green-600' : 'text-red-600'
              }`}>
                <span>{card.trend}</span>
                <svg 
                  className={`h-3 w-3 ml-1 ${card.trendUp ? '' : 'transform rotate-180'}`}
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="text-sm text-gray-600 mt-1">{card.title}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default OverviewCards;
