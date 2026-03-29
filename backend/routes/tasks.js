const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Project = require('../models/Project');

// Get all tasks
router.get('/', async (req, res) => {
  try {
    const { project, status, priority, assignedTo, startDate, endDate } = req.query;
    let filter = {};
    
    if (project) filter.project = project;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter['assignedTo.email'] = assignedTo;
    
    if (startDate || endDate) {
      filter.startDate = {};
      if (startDate) filter.startDate.$gte = new Date(startDate);
      if (endDate) filter.startDate.$lte = new Date(endDate);
    }
    
    const tasks = await Task.find(filter)
      .populate('project', 'name status')
      .populate('dependencies', 'name status')
      .sort({ startDate: 1 });
    
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single task
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('project')
      .populate('dependencies', 'name status');
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new task
router.post('/', async (req, res) => {
  try {
    // Validate that project exists
    const project = await Project.findById(req.body.project);
    if (!project) {
      return res.status(400).json({ message: 'Project not found' });
    }
    
    const task = new Task(req.body);
    const savedTask = await task.save();
    
    // Update project progress
    await updateProjectProgress(req.body.project);
    
    res.status(201).json(savedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update task
router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    // Update project progress
    await updateProjectProgress(task.project);
    
    res.json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    // Update project progress
    await updateProjectProgress(task.project);
    
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add comment to task
router.post('/:id/comments', async (req, res) => {
  try {
    const { author, text } = req.body;
    
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          comments: {
            author,
            text,
            createdAt: new Date()
          }
        }
      },
      { new: true }
    );
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    res.json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get tasks for Gantt chart
router.get('/gantt/:projectId', async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .select('name startDate endDate status progress assignedTo priority dependencies')
      .populate('dependencies', 'name')
      .sort({ startDate: 1 });
    
    const ganttData = tasks.map(task => ({
      id: task._id,
      name: task.name,
      start: task.startDate,
      end: task.endDate,
      progress: task.progress,
      status: task.status,
      priority: task.priority,
      assignedTo: task.assignedTo?.name || 'Unassigned',
      dependencies: task.dependencies.map(dep => dep._id)
    }));
    
    res.json(ganttData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Helper function to update project progress
async function updateProjectProgress(projectId) {
  try {
    const tasks = await Task.find({ project: projectId });
    if (tasks.length === 0) return;
    
    const totalProgress = tasks.reduce((sum, task) => sum + task.progress, 0);
    const averageProgress = Math.round(totalProgress / tasks.length);
    
    await Project.findByIdAndUpdate(projectId, {
      progress: averageProgress
    });
  } catch (error) {
    console.error('Error updating project progress:', error);
  }
}

module.exports = router;
