function getLocalTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDueDate(dateString, fallback = 'No due date') {
  if (!dateString) return fallback;
  return new Date(dateString).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function isTaskOverdue(task) {
  if (!task?.dueDate || task.status === 'Done') {
    return false;
  }
  const taskDateKey = new Date(task.dueDate).toISOString().slice(0, 10);
  return taskDateKey < getLocalTodayKey();
}
