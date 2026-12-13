require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const { Task } = require('../models/Task');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskboard_lite';

function offsetDays(days) {
  const now = new Date();
  return new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + days)
  );
}

const SAMPLE_TASKS = [
  {
    title: 'Fix login redirect loop when session expires',
    description: 'Users with expired tokens are bounced between /login and /dashboard instead of seeing a session-expired alert.',
    status: 'To Do',
    priority: 'High',
    type: 'Bug',
    assignee: 'Amarnadh',
    dueDate: offsetDays(-1),
  },
  {
    title: 'Add CSV export for sprint summary report',
    description: 'Allow project leads to export completed sprint issues to a lightweight CSV file.',
    status: 'To Do',
    priority: 'Low',
    type: 'Feature',
    assignee: 'Priya',
    dueDate: offsetDays(5),
  },
  {
    title: 'Validate empty task descriptions gracefully',
    description: 'Ensure forms allow optional descriptions while rejecting titles under 3 characters.',
    status: 'In Progress',
    priority: 'Medium',
    type: 'Improvement',
    assignee: 'Amarnadh',
    dueDate: offsetDays(2),
  },
  {
    title: 'Fix mobile layout overflow on Kanban columns',
    description: 'Long titles push action buttons outside the card border on viewports under 420px.',
    status: 'In Progress',
    priority: 'High',
    type: 'Bug',
    assignee: 'Rahul',
    dueDate: offsetDays(1),
  },
  {
    title: 'Implement REST API health check endpoint',
    description: 'Expose GET /api/health returning Express uptime and MongoDB connection state.',
    status: 'Done',
    priority: 'Medium',
    type: 'Feature',
    assignee: 'Amarnadh',
    dueDate: offsetDays(-2),
  },
  {
    title: 'Standardize API error response JSON shape',
    description: 'Return consistent { success: false, message, details } responses across validation and 404 errors.',
    status: 'Done',
    priority: 'High',
    type: 'Improvement',
    assignee: 'Sneha',
    dueDate: offsetDays(-1),
  },
];

async function seed() {
  try {
    await connectDB(MONGO_URI);
    await Task.deleteMany({});
    const inserted = await Task.insertMany(SAMPLE_TASKS);
    console.log(`Seeded ${inserted.length} sample tasks into ${MONGO_URI}`);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
