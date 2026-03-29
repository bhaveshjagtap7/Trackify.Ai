const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Task = require('../models/Task');
const Analytics = require('../models/Analytics');

// Get dashboard overview
router.get('/overview', async (req, res) => {
  try {
    const { projectId, startDate, endDate } = req.query;
    
    let projectFilter = {};
    let taskFilter = {};
    
    if (projectId) {
      projectFilter._id = projectId;
      taskFilter.project = projectId;
    }
    
    if (startDate || endDate) {
      const dateFilter = {};
      if (startDate) dateFilter.$gte = new Date(startDate);
      if (endDate) dateFilter.$lte = new Date(endDate);
      projectFilter.startDate = dateFilter;
      taskFilter.startDate = dateFilter;
    }
    
    // Get projects data
    const projects = await Project.find(projectFilter);
    const tasks = await Task.find(taskFilter).populate('project', 'name');
    
    // Calculate overview metrics
    const overview = {
      totalProjects: projects.length,
      activeProjects: projects.filter(p => p.status === 'in_progress').length,
      completedProjects: projects.filter(p => p.status === 'completed').length,
      delayedProjects: projects.filter(p => p.isDelayed).length,
      totalTasks: tasks.length,
      completedTasks: tasks.filter(t => t.status === 'completed').length,
      inProgressTasks: tasks.filter(t => t.status === 'in_progress').length,
      delayedTasks: tasks.filter(t => t.status === 'delayed').length,
      notStartedTasks: tasks.filter(t => t.status === 'not_started').length,
      totalBudget: projects.reduce((sum, p) => sum + p.plannedBudget, 0),
      actualBudget: projects.reduce((sum, p) => sum + p.actualBudget, 0),
      budgetVariance: projects.reduce((sum, p) => sum + (p.actualBudget - p.plannedBudget), 0),
      averageProgress: projects.length > 0 ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length) : 0
    };
    
    res.json(overview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get task status distribution
router.get('/task-status-distribution', async (req, res) => {
  try {
    const { projectId } = req.query;
    let filter = projectId ? { project: projectId } : {};
    
    const tasks = await Task.find(filter);
    
    const distribution = {
      notStarted: tasks.filter(t => t.status === 'not_started').length,
      inProgress: tasks.filter(t => t.status === 'in_progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      delayed: tasks.filter(t => t.status === 'delayed').length,
      blocked: tasks.filter(t => t.status === 'blocked').length
    };
    
    const total = Object.values(distribution).reduce((sum, count) => sum + count, 0);
    
    const percentages = Object.keys(distribution).reduce((acc, key) => {
      acc[key] = total > 0 ? Math.round((distribution[key] / total) * 100) : 0;
      return acc;
    }, {});
    
    res.json({ distribution, percentages });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get task priority distribution
router.get('/task-priority-distribution', async (req, res) => {
  try {
    const { projectId } = req.query;
    let filter = projectId ? { project: projectId } : {};
    
    const tasks = await Task.find(filter);
    
    const distribution = {
      high: tasks.filter(t => t.priority === 'high').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      low: tasks.filter(t => t.priority === 'low').length
    };
    
    const total = Object.values(distribution).reduce((sum, count) => sum + count, 0);
    
    const percentages = Object.keys(distribution).reduce((acc, key) => {
      acc[key] = total > 0 ? Math.round((distribution[key] / total) * 100) : 0;
      return acc;
    }, {});
    
    res.json({ distribution, percentages });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get budget tracking data
router.get('/budget-tracking', async (req, res) => {
  try {
    const { projectId } = req.query;
    let filter = projectId ? { _id: projectId } : {};
    
    const projects = await Project.find(filter).select('name plannedBudget actualBudget');
    
    const budgetData = projects.map(project => ({
      name: project.name,
      planned: project.plannedBudget,
      actual: project.actualBudget,
      variance: project.actualBudget - project.plannedBudget,
      variancePercentage: project.plannedBudget > 0 ? Math.round(((project.actualBudget - project.plannedBudget) / project.plannedBudget) * 100) : 0
    }));
    
    res.json(budgetData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get pending items
router.get('/pending-items', async (req, res) => {
  try {
    const { projectId } = req.query;
    
    // This would typically come from a separate collection or be calculated based on business logic
    // For demo purposes, we'll return mock data
    const pendingItems = {
      decisions: Math.floor(Math.random() * 10) + 1,
      actions: Math.floor(Math.random() * 15) + 2,
      changeRequests: Math.floor(Math.random() * 8) + 1
    };
    
    res.json(pendingItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get progress over time
router.get('/progress-over-time', async (req, res) => {
  try {
    const { projectId, days = 30 } = req.query;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    let projectFilter = { createdAt: { $gte: startDate } };
    if (projectId) projectFilter._id = projectId;
    
    const projects = await Project.find(projectFilter).sort({ createdAt: 1 });
    
    const progressData = projects.map((project, index) => ({
      date: project.createdAt.toISOString().split('T')[0],
      completion: project.progress,
      projectName: project.name
    }));
    
    // If no data, generate sample data
    if (progressData.length === 0) {
      const sampleData = [];
      for (let i = 0; i < parseInt(days); i += 5) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        sampleData.push({
          date: date.toISOString().split('T')[0],
          completion: Math.floor(Math.random() * 100)
        });
      }
      res.json(sampleData.reverse());
    } else {
      res.json(progressData);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get tasks by status (for bar chart)
router.get('/tasks-by-status', async (req, res) => {
  try {
    const { projectId } = req.query;
    let filter = projectId ? { project: projectId } : {};
    
    const tasks = await Task.find(filter);
    
    const statusCounts = {
      pending: tasks.filter(t => t.status === 'not_started').length,
      inProgress: tasks.filter(t => t.status === 'in_progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      delayed: tasks.filter(t => t.status === 'delayed').length
    };
    
    const chartData = Object.keys(statusCounts).map(status => ({
      status: status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' '),
      count: statusCounts[status]
    }));
    
    res.json(chartData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Store daily analytics
router.post('/store-daily', async (req, res) => {
  try {
    const { projectId, date } = req.body;
    
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    const tasks = await Task.find({ project: projectId });
    
    const analyticsData = {
      date: new Date(date),
      project: projectId,
      metrics: {
        totalTasks: tasks.length,
        completedTasks: tasks.filter(t => t.status === 'completed').length,
        inProgressTasks: tasks.filter(t => t.status === 'in_progress').length,
        delayedTasks: tasks.filter(t => t.status === 'delayed').length,
        notStartedTasks: tasks.filter(t => t.status === 'not_started').length,
        highPriorityTasks: tasks.filter(t => t.priority === 'high').length,
        mediumPriorityTasks: tasks.filter(t => t.priority === 'medium').length,
        lowPriorityTasks: tasks.filter(t => t.priority === 'low').length,
        totalEstimatedHours: tasks.reduce((sum, t) => sum + t.estimatedHours, 0),
        totalActualHours: tasks.reduce((sum, t) => sum + t.actualHours, 0),
        budgetSpent: project.actualBudget,
        budgetRemaining: project.plannedBudget - project.actualBudget,
        completionPercentage: project.progress
      },
      pendingItems: {
        decisions: Math.floor(Math.random() * 10) + 1,
        actions: Math.floor(Math.random() * 15) + 2,
        changeRequests: Math.floor(Math.random() * 8) + 1
      }
    };
    
    const analytics = new Analytics(analyticsData);
    await analytics.save();
    
    res.status(201).json(analytics);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
