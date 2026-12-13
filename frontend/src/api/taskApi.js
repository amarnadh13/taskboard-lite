const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const error = new Error(payload?.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.details = payload?.details || null;
    throw error;
  }

  return payload;
}

export async function fetchTasks(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value && value !== 'All') {
      params.set(key, value.trim ? value.trim() : value);
    }
  });

  const queryString = params.toString();
  const path = queryString ? `/tasks?${queryString}` : '/tasks';
  const result = await apiRequest(path);
  return result.data;
}

export async function fetchTaskStats() {
  const result = await apiRequest('/tasks/stats');
  return result.data;
}

export async function createTask(taskData) {
  const result = await apiRequest('/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData),
  });
  return result.data;
}

export async function updateTask(taskId, updates) {
  const result = await apiRequest(`/tasks/${taskId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return result.data;
}

export async function deleteTask(taskId) {
  const result = await apiRequest(`/tasks/${taskId}`, {
    method: 'DELETE',
  });
  return result.data;
}
