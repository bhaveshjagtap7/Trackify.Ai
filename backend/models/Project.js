const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['planning', 'in_progress', 'completed', 'on_hold', 'cancelled'],
    default: 'planning'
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
  plannedBudget: {
    type: Number,
    required: true
  },
  actualBudget: {
    type: Number,
    default: 0
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  team: [{
    name: String,
    email: String,
    role: String
  }],
  tags: [String],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

projectSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

projectSchema.virtual('duration').get(function() {
  return Math.ceil((this.endDate - this.startDate) / (1000 * 60 * 60 * 24));
});

projectSchema.virtual('budgetVariance').get(function() {
  return this.actualBudget - this.plannedBudget;
});

projectSchema.virtual('isOverBudget').get(function() {
  return this.actualBudget > this.plannedBudget;
});

projectSchema.virtual('isDelayed').get(function() {
  return new Date() > this.endDate && this.status !== 'completed';
});

module.exports = mongoose.model('Project', projectSchema);
