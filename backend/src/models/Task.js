const mongoose = require('mongoose');

const TASK_STATUSES = ['To Do', 'In Progress', 'Done'];
const TASK_PRIORITIES = ['Low', 'Medium', 'High'];
const TASK_TYPES = ['Bug', 'Feature', 'Improvement'];

const PRIORITY_WEIGHTS = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters long'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message: 'Status must be To Do, In Progress, or Done',
      },
      default: 'To Do',
    },
    priority: {
      type: String,
      enum: {
        values: TASK_PRIORITIES,
        message: 'Priority must be Low, Medium, or High',
      },
      default: 'Medium',
    },
    priorityRank: {
      type: Number,
      default: 2,
      min: 1,
      max: 3,
    },
    type: {
      type: String,
      enum: {
        values: TASK_TYPES,
        message: 'Type must be Bug, Feature, or Improvement',
      },
      default: 'Bug',
    },
    assignee: {
      type: String,
      trim: true,
      maxlength: [60, 'Assignee name cannot exceed 60 characters'],
      default: 'Unassigned',
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Keep numeric priorityRank synced with string priority so MongoDB can sort High > Medium > Low directly.
taskSchema.pre('validate', function syncPriorityRank(next) {
  this.priorityRank = PRIORITY_WEIGHTS[this.priority] || 2;
  next();
});

taskSchema.index({ status: 1, priorityRank: -1, createdAt: -1 });

const Task = mongoose.model('Task', taskSchema);

module.exports = {
  Task,
  TASK_STATUSES,
  TASK_PRIORITIES,
  TASK_TYPES,
  PRIORITY_WEIGHTS,
};
