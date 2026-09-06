import { renderTaskCard } from './TaskCard.js'

export function renderKanbanBoard(tasks) {
  const pendingTasks = tasks.filter((t) => t.status === 'pending')
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress')
  const completedTasks = tasks.filter((t) => t.status === 'completed')

  return `
    <div class="kanban-view">
      <!-- Pending Column -->
      <section class="kanban-column" data-column-status="pending">
        <div class="kanban-column-header">
          <div class="kanban-title">
            <span class="badge-dot" style="background: #fbbf24; width: 8px; height: 8px;"></span>
            <span>Pending</span>
          </div>
          <span class="kanban-count">${pendingTasks.length}</span>
        </div>
        <div class="kanban-tasks-list">
          ${
            pendingTasks.length > 0
              ? pendingTasks.map((t) => renderTaskCard(t)).join('')
              : '<div class="kanban-empty" style="text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 2rem 0;">No pending tasks</div>'
          }
        </div>
      </section>

      <!-- In Progress Column -->
      <section class="kanban-column" data-column-status="in-progress">
        <div class="kanban-column-header">
          <div class="kanban-title">
            <span class="badge-dot" style="background: #38bdf8; width: 8px; height: 8px;"></span>
            <span>In Progress</span>
          </div>
          <span class="kanban-count">${inProgressTasks.length}</span>
        </div>
        <div class="kanban-tasks-list">
          ${
            inProgressTasks.length > 0
              ? inProgressTasks.map((t) => renderTaskCard(t)).join('')
              : '<div class="kanban-empty" style="text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 2rem 0;">No active tasks</div>'
          }
        </div>
      </section>

      <!-- Completed Column -->
      <section class="kanban-column" data-column-status="completed">
        <div class="kanban-column-header">
          <div class="kanban-title">
            <span class="badge-dot" style="background: #34d399; width: 8px; height: 8px;"></span>
            <span>Completed</span>
          </div>
          <span class="kanban-count">${completedTasks.length}</span>
        </div>
        <div class="kanban-tasks-list">
          ${
            completedTasks.length > 0
              ? completedTasks.map((t) => renderTaskCard(t)).join('')
              : '<div class="kanban-empty" style="text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 2rem 0;">No completed tasks yet</div>'
          }
        </div>
      </section>
    </div>
  `
}
