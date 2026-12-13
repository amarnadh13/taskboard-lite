import React, { useEffect, useState } from 'react';
import {
  INITIAL_TASK_FORM,
  TASK_PRIORITIES,
  TASK_STATUSES,
  TASK_TYPES,
} from '../constants/taskOptions';

function toDateInputValue(isoDate) {
  if (!isoDate) return '';
  return new Date(isoDate).toISOString().slice(0, 10);
}

function validateForm(values) {
  const errors = {};
  const trimmedTitle = values.title.trim();

  if (!trimmedTitle) {
    errors.title = 'Task title is required.';
  } else if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
    errors.title = 'Title must be between 3 and 120 characters.';
  }

  if (values.description.trim().length > 1000) {
    errors.description = 'Description cannot exceed 1000 characters.';
  }

  if (values.assignee.trim().length > 60) {
    errors.assignee = 'Assignee name cannot exceed 60 characters.';
  }

  return errors;
}

export default function TaskModal({ isOpen, editingTask, onClose, onSubmit }) {
  const [formValues, setFormValues] = useState(INITIAL_TASK_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setFormValues({
        title: editingTask.title || '',
        description: editingTask.description || '',
        status: editingTask.status || 'To Do',
        priority: editingTask.priority || 'Medium',
        type: editingTask.type || 'Bug',
        assignee: editingTask.assignee === 'Unassigned' ? '' : editingTask.assignee || '',
        dueDate: toDateInputValue(editingTask.dueDate),
      });
    } else {
      setFormValues(INITIAL_TASK_FORM);
    }

    setFieldErrors({});
    setSubmitError('');
  }, [isOpen, editingTask]);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  function updateField(name, value) {
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const clientErrors = validateForm(formValues);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      await onSubmit({
        title: formValues.title.trim(),
        description: formValues.description.trim(),
        status: formValues.status,
        priority: formValues.priority,
        type: formValues.type,
        assignee: formValues.assignee.trim() || 'Unassigned',
        dueDate: formValues.dueDate || null,
      });
    } catch (error) {
      if (error.details) {
        setFieldErrors(error.details);
      }
      setSubmitError(error.message || 'Failed to save task.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
      >
        <div className="modal-header">
          <h2 id="task-modal-title">
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {submitError && <div className="alert alert-error">{submitError}</div>}

          <div className="form-group">
            <label htmlFor="task-title">
              Title <span className="required">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              autoFocus
              maxLength={120}
              placeholder="e.g., Fix validation error when submitting empty form"
              value={formValues.title}
              onChange={(e) => updateField('title', e.target.value)}
            />
            {fieldErrors.title && (
              <p className="field-error">{fieldErrors.title}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="task-desc">Description</label>
            <textarea
              id="task-desc"
              rows={3}
              maxLength={1000}
              placeholder="Steps to reproduce, acceptance criteria, or notes..."
              value={formValues.description}
              onChange={(e) => updateField('description', e.target.value)}
            />
            {fieldErrors.description && (
              <p className="field-error">{fieldErrors.description}</p>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-type">Type</label>
              <select
                id="task-type"
                value={formValues.type}
                onChange={(e) => updateField('type', e.target.value)}
              >
                {TASK_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                value={formValues.priority}
                onChange={(e) => updateField('priority', e.target.value)}
              >
                {TASK_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="task-status">Status</label>
              <select
                id="task-status"
                value={formValues.status}
                onChange={(e) => updateField('status', e.target.value)}
              >
                {TASK_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row form-row-2">
            <div className="form-group">
              <label htmlFor="task-assignee">Assignee</label>
              <input
                id="task-assignee"
                type="text"
                maxLength={60}
                placeholder="Unassigned"
                value={formValues.assignee}
                onChange={(e) => updateField('assignee', e.target.value)}
              />
              {fieldErrors.assignee && (
                <p className="field-error">{fieldErrors.assignee}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="task-due">Due Date</label>
              <input
                id="task-due"
                type="date"
                value={formValues.dueDate}
                onChange={(e) => updateField('dueDate', e.target.value)}
              />
              {fieldErrors.dueDate && (
                <p className="field-error">{fieldErrors.dueDate}</p>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? 'Saving...'
                : editingTask
                ? 'Save Changes'
                : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
