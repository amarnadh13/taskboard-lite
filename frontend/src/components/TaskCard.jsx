import React, { useState } from 'react';
import { TASK_STATUSES } from '../constants/taskOptions';
import { formatDueDate, isTaskOverdue } from '../utils/dateUtils';

export default function TaskCard({
  task,
  onStatusChange,
  onEdit,
  onDelete,
  busyTaskId,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isBusy = busyTaskId === task._id;
  const overdue = isTaskOverdue(task);
  const otherStatuses = TASK_STATUSES.filter((s) => s !== task.status);

  return (
    <article className={`task-card ${overdue ? 'task-overdue' : ''}`}>
      <div className="task-card-top">
        <div className="badge-group">
          <span className={`badge badge-type-${task.type.toLowerCase()}`}>
            {task.type}
          </span>
          <span className={`badge badge-priority-${task.priority.toLowerCase()}`}>
            {task.priority}
          </span>
          {overdue && <span className="badge badge-overdue">Overdue</span>}
        </div>
      </div>

      <h3 className="task-title">{task.title}</h3>
      {task.description && <p className="task-desc">{task.description}</p>}

      <div className="task-meta">
        <span>Owner: {task.assignee || 'Unassigned'}</span>
        <span>Due: {formatDueDate(task.dueDate)}</span>
      </div>

      <div className="task-actions">
        <div className="move-buttons">
          {otherStatuses.map((targetStatus) => (
            <button
              key={targetStatus}
              type="button"
              className="btn btn-xs btn-secondary"
              disabled={isBusy}
              onClick={() => onStatusChange(task._id, targetStatus)}
            >
              Move to {targetStatus}
            </button>
          ))}
        </div>

        <div className="card-manage-buttons">
          <button
            type="button"
            className="btn btn-xs btn-ghost"
            disabled={isBusy}
            onClick={() => onEdit(task)}
          >
            Edit
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              className="btn btn-xs btn-danger-ghost"
              disabled={isBusy}
              onClick={() => setConfirmDelete(true)}
            >
              Delete
            </button>
          ) : (
            <span className="delete-confirm">
              <button
                type="button"
                className="btn btn-xs btn-danger"
                disabled={isBusy}
                onClick={() => onDelete(task._id)}
              >
                Confirm
              </button>
              <button
                type="button"
                className="btn btn-xs btn-ghost"
                disabled={isBusy}
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
