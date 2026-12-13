import React from 'react';
import {
  TASK_STATUSES,
  TASK_PRIORITIES,
  TASK_TYPES,
  SORT_OPTIONS,
} from '../constants/taskOptions';

export default function FilterBar({
  filters,
  viewMode,
  onFilterChange,
  onResetFilters,
}) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.priority !== 'All' ||
    filters.type !== 'All' ||
    (viewMode === 'list' && filters.status !== 'All') ||
    filters.sort !== 'newest';

  return (
    <section className="filter-bar" aria-label="Filter and search tasks">
      <div className="filter-field filter-search">
        <label htmlFor="search-input">Search</label>
        <input
          id="search-input"
          type="search"
          placeholder="Search by title, description, or assignee..."
          value={filters.search}
          onChange={(e) => onFilterChange('search', e.target.value)}
        />
      </div>

      {viewMode === 'list' && (
        <div className="filter-field">
          <label htmlFor="status-filter">Status</label>
          <select
            id="status-filter"
            value={filters.status}
            onChange={(e) => onFilterChange('status', e.target.value)}
          >
            <option value="All">All Statuses</option>
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="filter-field">
        <label htmlFor="priority-filter">Priority</label>
        <select
          id="priority-filter"
          value={filters.priority}
          onChange={(e) => onFilterChange('priority', e.target.value)}
        >
          <option value="All">All Priorities</option>
          {TASK_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="type-filter">Type</label>
        <select
          id="type-filter"
          value={filters.type}
          onChange={(e) => onFilterChange('type', e.target.value)}
        >
          <option value="All">All Types</option>
          {TASK_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="sort-select">Sort</label>
        <select
          id="sort-select"
          value={filters.sort}
          onChange={(e) => onFilterChange('sort', e.target.value)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters && (
        <button type="button" className="btn btn-ghost" onClick={onResetFilters}>
          Reset
        </button>
      )}
    </section>
  );
}
