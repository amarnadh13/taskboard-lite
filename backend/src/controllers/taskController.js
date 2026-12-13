const mongoose = require('mongoose');
const { Task } = require('../models/Task');
const AppError = require('../utils/AppError');
const {
  buildTaskPayload,
  buildTaskFilter,
  buildSortOption,
} = require('../utils/validateTask');

function assertValidObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid task ID format', 400);
  }
}

function getHealth(req, res) {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(200).json({
    success: true,
    status: 'UP',
    database: dbReady ? 'connected' : 'disconnected',
  });
}

async function getTasks(req, res, next) {
  try {
    const filter = buildTaskFilter(req.query);
    const sort = buildSortOption(req.query.sort);
    const tasks = await Task.find(filter).sort(sort).lean();

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (err) {
    next(err);
  }
}

async function getTaskStats(req, res, next) {
  try {
    const now = new Date();
    const startOfTodayUtc = new Date(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
    );

    const [summary] = await Task.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          todo: { $sum: { $cond: [{ $eq: ['$status', 'To Do'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] } },
          done: { $sum: { $cond: [{ $eq: ['$status', 'Done'] }, 1, 0] } },
          highPriorityOpen: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$priority', 'High'] },
                    { $ne: ['$status', 'Done'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          overdue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$dueDate', null] },
                    { $lt: ['$dueDate', startOfTodayUtc] },
                    { $ne: ['$status', 'Done'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    const stats = summary
      ? {
          total: summary.total,
          todo: summary.todo,
          inProgress: summary.inProgress,
          done: summary.done,
          highPriorityOpen: summary.highPriorityOpen,
          overdue: summary.overdue,
        }
      : {
          total: 0,
          todo: 0,
          inProgress: 0,
          done: 0,
          highPriorityOpen: 0,
          overdue: 0,
        };

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (err) {
    next(err);
  }
}

async function getTaskById(req, res, next) {
  try {
    assertValidObjectId(req.params.id);
    const task = await Task.findById(req.params.id).lean();

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (err) {
    next(err);
  }
}

async function createTask(req, res, next) {
  try {
    const payload = buildTaskPayload(req.body);
    const createdTask = await Task.create(payload);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: createdTask,
    });
  } catch (err) {
    next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    assertValidObjectId(req.params.id);
    const updates = buildTaskPayload(req.body, { isPartial: true });

    const task = await Task.findById(req.params.id);
    if (!task) {
      throw new AppError('Task not found', 404);
    }

    Object.assign(task, updates);
    const savedTask = await task.save();

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: savedTask,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    assertValidObjectId(req.params.id);
    const deletedTask = await Task.findByIdAndDelete(req.params.id);

    if (!deletedTask) {
      throw new AppError('Task not found', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: { id: deletedTask._id },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getHealth,
  getTasks,
  getTaskStats,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
