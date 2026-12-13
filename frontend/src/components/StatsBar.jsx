import React from 'react';

export default function StatsBar({ stats }) {
  const cards = [
    { label: 'Total Issues', value: stats.total ?? 0, tone: 'neutral' },
    { label: 'To Do', value: stats.todo ?? 0, tone: 'todo' },
    { label: 'In Progress', value: stats.inProgress ?? 0, tone: 'progress' },
    { label: 'Done', value: stats.done ?? 0, tone: 'done' },
    { label: 'High Priority Open', value: stats.highPriorityOpen ?? 0, tone: 'warn' },
    { label: 'Overdue', value: stats.overdue ?? 0, tone: 'danger' },
  ];

  return (
    <section className="stats-grid" aria-label="Task statistics">
      {cards.map((card) => (
        <article key={card.label} className={`stat-card stat-${card.tone}`}>
          <span className="stat-label">{card.label}</span>
          <strong className="stat-value">{card.value}</strong>
        </article>
      ))}
    </section>
  );
}
