import React from 'react';

export default function Navbar({ viewMode, onViewChange, onNewTask }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand">
          <div className="brand-badge" aria-hidden="true">
            TB
          </div>
          <div>
            <h1>TaskBoard Lite</h1>
            <p className="brand-subtitle">Bug &amp; Sprint Issue Tracker</p>
          </div>
        </div>

        <div className="navbar-actions">
          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`toggle-btn ${viewMode === 'board' ? 'active' : ''}`}
              onClick={() => onViewChange('board')}
            >
              Board
            </button>
            <button
              type="button"
              className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => onViewChange('list')}
            >
              List
            </button>
          </div>

          <button type="button" className="btn btn-primary" onClick={onNewTask}>
            + New Task
          </button>
        </div>
      </div>
    </header>
  );
}
