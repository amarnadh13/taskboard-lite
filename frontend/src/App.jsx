import React, { useCallback, useEffect, useState } from 'react';
import {
  createTask,
  deleteTask,
  fetchTasks,
  fetchTaskStats,
  updateTask,
} from './api/taskApi';
import { DEFAULT_FILTERS } from './constants/taskOptions';
import Navbar from './components/Navbar';
import StatsBar from './components/StatsBar';
import FilterBar from './components/FilterBar';
import TaskBoard from './components/TaskBoard';
import TaskModal from './components/TaskModal';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    inProgress: 0,
    done: 0,
    highPriorityOpen: 0,
    overdue: 0,
  });
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [viewMode, setViewMode] = useState('board');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [busyTaskId, setBusyTaskId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadBoardData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const effectiveFilters = {
        ...filters,
        search: debouncedSearch,
        status: viewMode === 'board' ? 'All' : filters.status,
      };

      const [taskList, summaryStats] = await Promise.all([
        fetchTasks(effectiveFilters),
        fetchTaskStats(),
      ]);

      setTasks(taskList);
      setStats(summaryStats);
    } catch (err) {
      setError(
        err.message ||
          'Unable to connect to the backend API. Make sure the server is running.'
      );
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    filters.priority,
    filters.type,
    filters.status,
    filters.sort,
    viewMode,
  ]);

  useEffect(() => {
    loadBoardData();
  }, [loadBoardData]);

  function handleFilterChange(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch('');
  }

  function handleOpenCreate() {
    setEditingTask(null);
    setModalOpen(true);
  }

  function handleOpenEdit(task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  async function handleModalSubmit(payload) {
    if (editingTask) {
      await updateTask(editingTask._id, payload);
      setToast('Task updated successfully.');
    } else {
      await createTask(payload);
      setToast('Task created successfully.');
    }
    setModalOpen(false);
    setEditingTask(null);
    await loadBoardData();
  }

  async function handleStatusChange(taskId, newStatus) {
    setBusyTaskId(taskId);
    setError('');
    try {
      await updateTask(taskId, { status: newStatus });
      setToast(`Task moved to "${newStatus}".`);
      await loadBoardData();
    } catch (err) {
      setError(err.message || 'Could not update task status.');
    } finally {
      setBusyTaskId(null);
    }
  }

  async function handleDeleteTask(taskId) {
    setBusyTaskId(taskId);
    setError('');
    try {
      await deleteTask(taskId);
      setToast('Task deleted.');
      await loadBoardData();
    } catch (err) {
      setError(err.message || 'Could not delete task.');
    } finally {
      setBusyTaskId(null);
    }
  }

  return (
    <div className="app-shell">
      <Navbar
        viewMode={viewMode}
        onViewChange={setViewMode}
        onNewTask={handleOpenCreate}
      />

      <main className="main-content">
        <StatsBar stats={stats} />

        <FilterBar
          filters={filters}
          viewMode={viewMode}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
        />

        {error && (
          <div className="alert alert-error alert-banner" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn-xs btn-ghost" onClick={loadBoardData}>
              Retry
            </button>
          </div>
        )}

        {toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}

        <TaskBoard
          tasks={tasks}
          viewMode={viewMode}
          loading={loading}
          busyTaskId={busyTaskId}
          onStatusChange={handleStatusChange}
          onEdit={handleOpenEdit}
          onDelete={handleDeleteTask}
          onNewTask={handleOpenCreate}
        />
      </main>

      <TaskModal
        isOpen={modalOpen}
        editingTask={editingTask}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleModalSubmit}
      />
    </div>
  );
}
