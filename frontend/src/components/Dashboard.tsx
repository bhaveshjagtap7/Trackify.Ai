import React, { useState, useEffect } from 'react';
import Header from './Header';
import OverviewCards from './OverviewCards';
import GanttChart from './GanttChart';
import TaskStatusChart from './TaskStatusChart';
import PriorityChart from './PriorityChart';
import BudgetChart from './BudgetChart';
import PendingItemsChart from './PendingItemsChart';
import ProgressChart from './ProgressChart';
import TasksByStatusChart from './TasksByStatusChart';
import TasksTable from './TasksTable';
import Filters from './Filters';
import { DashboardData, Task, Project } from '../types';

const Dashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    projectId: '',
    status: '',
    dateRange: { start: '', end: '' }
  });

  useEffect(() => {
    fetchDashboardData();
    fetchTasks();
    fetchProjects();
  }, [filters]);

  const fetchDashboardData = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.projectId) params.append('projectId', filters.projectId);
      if (filters.dateRange.start) params.append('startDate', filters.dateRange.start);
      if (filters.dateRange.end) params.append('endDate', filters.dateRange.end);

      const response = await fetch(`http://localhost:5000/api/analytics/overview?${params}`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setDashboardData(data || null);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setDashboardData(null);
    }
  };

  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.projectId) params.append('project', filters.projectId);
      if (filters.status) params.append('status', filters.status);

      const response = await fetch(`http://localhost:5000/api/tasks?${params}`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      setTasks([]);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/projects');
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Project Management Dashboard</h1>
          <p className="mt-2 text-gray-600">Track your projects, tasks, and team performance</p>
        </div>

        <Filters 
          filters={filters} 
          setFilters={setFilters} 
          projects={projects} 
        />

        {dashboardData && (
          <OverviewCards data={dashboardData} />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <GanttChart projectId={filters.projectId} />
          <TaskStatusChart projectId={filters.projectId} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <PriorityChart projectId={filters.projectId} />
          <BudgetChart projectId={filters.projectId} />
          <PendingItemsChart projectId={filters.projectId} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <ProgressChart projectId={filters.projectId} />
          <TasksByStatusChart projectId={filters.projectId} />
        </div>

        <TasksTable tasks={tasks} />
      </div>
    </div>
  );
};

export default Dashboard;
