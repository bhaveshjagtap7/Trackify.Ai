const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  assignedTo: {
    name: String,
    email: String
  },
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed', 'delayed', 'blocked'],
    default: 'not_started'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  actualStartDate: Date,
  actualEndDate: Date,
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  estimatedHours: {
    type: Number,
    required: true
  },
  actualHours: {
    type: Number,
    default: 0
  },
  dependencies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  }],
  tags: [String],
  comments: [{
    author: String,
    text: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  attachments: [{
    name: String,
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

taskSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Auto-update status based on progress
  if (this.progress === 0 && this.status !== 'not_started') {
    this.status = 'not_started';
  } else if (this.progress > 0 && this.progress < 100 && this.status !== 'in_progress') {
    this.status = 'in_progress';
    this.actualStartDate = this.actualStartDate || new Date();
  } else if (this.progress === 100 && this.status !== 'completed') {
    this.status = 'completed';
    this.actualEndDate = new Date();
  }
  
  // Check if task is delayed
  if (new Date() > this.endDate && this.status !== 'completed' && this.status !== 'delayed') {
    this.status = 'delayed';
  }
  
  next();
});

taskSchema.virtual('duration').get(function() {
  return Math.ceil((this.endDate - this.startDate) / (1000 * 60 * 60 * 24));
});

taskSchema.virtual('actualDuration').get(function() {
  if (this.actualStartDate && this.actualEndDate) {
    return Math.ceil((this.actualEndDate - this.actualStartDate) / (1000 * 60 * 60 * 24));
  }
  return null;
});

taskSchema.virtual('isOverdue').get(function() {
  return new Date() > this.endDate && this.status !== 'completed';
});

taskSchema.virtual('hoursVariance').get(function() {
  return this.actualHours - this.estimatedHours;
});

module.exports = mongoose.model('Task', taskSchema);
