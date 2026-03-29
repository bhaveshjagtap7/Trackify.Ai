export interface Project {
  _id: string;
  name: string;
  description?: string;
  status: 'planning' | 'in_progress' | 'completed' | 'on_hold' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  startDate: string;
  endDate: string;
  plannedBudget: number;
  actualBudget: number;
  progress: number;
  team: Array<{
    name: string;
    email: string;
    role: string;
  }>;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  duration?: number;
  budgetVariance?: number;
  isOverBudget?: boolean;
  isDelayed?: boolean;
}

export interface Task {
  _id: string;
  name: string;
  description?: string;
  project: string | Project;
  assignedTo?: {
    name: string;
    email: string;
  };
  status: 'not_started' | 'in_progress' | 'completed' | 'delayed' | 'blocked';
  priority: 'low' | 'medium' | 'high';
  startDate: string;
  endDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  progress: number;
  estimatedHours: number;
  actualHours: number;
  dependencies: string[] | Task[];
  tags: string[];
  comments: Array<{
    author: string;
    text: string;
    createdAt: string;
  }>;
  attachments: Array<{
    name: string;
    url: string;
    uploadedAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
  duration?: number;
  actualDuration?: number;
  isOverdue?: boolean;
  hoursVariance?: number;
}

export interface DashboardData {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  delayedProjects: number;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  delayedTasks: number;
  notStartedTasks: number;
  totalBudget: number;
  actualBudget: number;
  budgetVariance: number;
  averageProgress: number;
}

export interface ChartData {
  name: string;
  value: number;
  count?: number;
  planned?: number;
  actual?: number;
  date?: string;
  completion?: number;
  status?: string;
}

export interface Filters {
  projectId: string;
  status: string;
  dateRange: {
    start: string;
    end: string;
  };
}

export interface Analytics {
  date: string;
  project: string;
  metrics: {
    totalTasks: number;
    completedTasks: number;
    inProgressTasks: number;
    delayedTasks: number;
    notStartedTasks: number;
    highPriorityTasks: number;
    mediumPriorityTasks: number;
    lowPriorityTasks: number;
    totalEstimatedHours: number;
    totalActualHours: number;
    budgetSpent: number;
    budgetRemaining: number;
    completionPercentage: number;
  };
  pendingItems: {
    decisions: number;
    actions: number;
    changeRequests: number;
  };
}
