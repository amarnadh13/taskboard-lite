import React from 'react';
import { TASK_STATUSES } from '../constants/taskOptions';
import { formatDueDate } from '../utils/dateUtils';
import TaskCard from './TaskCard';

export default function TaskBoard({
  tasks,
  viewMode,
  loading,
  busyTaskId,
  onStatusChange,
  onEdit,
  onDelete,
  onNewTask,
}) {
  if (loading) {
    return (
      <div className="state-box" role="status">
        Loading tasks from MongoDB...
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="state-box empty-state">
        <h2>No matching tasks found</h2>
        <p>Create a new bug/feature task or reset your active search and filters.</p>
        <button type="button" className="btn btn-primary" onClick={onNewTask}>
          + Create First Task
        </button>
      </div>
    );
  }

  if (viewMode === 'list') {
    return (
      <div className="list-table-wrap">
        <table className="task-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Assignee</th>
              <th>Due Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task._id}>
                <td>
                  <div className="table-title">{task.title}</div>
                  {task.description && (
                    <div className="table-desc">{task.description}</div>
                  )}
                </td>
                <td>
                  <span className={`badge badge-type-${task.type.toLowerCase()}`}>
                    {task.type}
                  </span>
                </td>
                <td>
                  <span
                    className={`badge badge-priority-${task.priority.toLowerCase()}`}
                  >
                    {task.priority}
                  </span>
                </td>
                <td>
                  <select
                    aria-label={`Change status for ${task.title}`}
                    value={task.status}
                    disabled={busyTaskId === task._id}
                    onChange={(e) => onStatusChange(task._id, e.target.value)}
                    className="inline-status-select"
                  >
                    {TASK_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td>{task.assignee || 'Unassigned'}</td>
                <td>{formatDueDate(task.dueDate, '—')}</td>
                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="btn btn-xs btn-ghost"
                      disabled={busyTaskId === task._id}
                      onClick={() => onEdit(task)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-xs btn-danger-ghost"
                      disabled={busyTaskId === task._id}
                      onClick={() => {
                        if (window.confirm(`Delete "${task.title}"?`)) {
                          onDelete(task._id);
                        }
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <section className="kanban-board" aria-label="Task Kanban board">
      {TASK_STATUSES.map((status) => {
        const columnTasks = tasks.filter((task) => task.status === status);
        const statusSlug = status.toLowerCase().replace(/\s+/g, '-');

        return (
          <div key={status} className="kanban-column">
            <div className={`column-header column-${statusSlug}`}>
              <h2>{status}</h2>
              <span className="column-count">{columnTasks.length}</span>
            </div>

            <div className="column-body">
              {columnTasks.length === 0 ? (
                <p className="column-empty">No tasks in {status}</p>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    busyTaskId={busyTaskId}
                    onStatusChange={onStatusChange}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
