const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    unique: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  metrics: {
    totalTasks: {
      type: Number,
      default: 0
    },
    completedTasks: {
      type: Number,
      default: 0
    },
    inProgressTasks: {
      type: Number,
      default: 0
    },
    delayedTasks: {
      type: Number,
      default: 0
    },
    notStartedTasks: {
      type: Number,
      default: 0
    },
    highPriorityTasks: {
      type: Number,
      default: 0
    },
    mediumPriorityTasks: {
      type: Number,
      default: 0
    },
    lowPriorityTasks: {
      type: Number,
      default: 0
    },
    totalEstimatedHours: {
      type: Number,
      default: 0
    },
    totalActualHours: {
      type: Number,
      default: 0
    },
    budgetSpent: {
      type: Number,
      default: 0
    },
    budgetRemaining: {
      type: Number,
      default: 0
    },
    completionPercentage: {
      type: Number,
      default: 0
    }
  },
  pendingItems: {
    decisions: {
      type: Number,
      default: 0
    },
    actions: {
      type: Number,
      default: 0
    },
    changeRequests: {
      type: Number,
      default: 0
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

analyticsSchema.index({ date: 1, project: 1 }, { unique: true });

module.exports = mongoose.model('Analytics', analyticsSchema);
