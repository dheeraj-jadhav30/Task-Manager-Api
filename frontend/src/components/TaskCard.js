export function renderTaskCard(task) {
  const { _id, title, description, status, priority, dueDate } = task

  let dueDateMarkup = ''
  if (dueDate) {
    const dueObj = new Date(dueDate)
    const now = new Date()
    // Zero out time for clean day comparison
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const dueDay = new Date(dueObj.getFullYear(), dueObj.getMonth(), dueObj.getDate())
    const diffDays = Math.round((dueDay - today) / (1000 * 60 * 60 * 24))

    let dueText = ''
    let dueClass = ''

    if (diffDays < 0 && status !== 'completed') {
      dueText = `Overdue (${Math.abs(diffDays)}d ago)`
      dueClass = 'overdue'
    } else if (diffDays === 0) {
      dueText = 'Due Today'
      dueClass = 'due-today'
    } else if (diffDays === 1) {
      dueText = 'Due Tomorrow'
    } else {
      dueText = `Due ${dueObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
    }

    dueDateMarkup = `
      <div class="task-duedate ${dueClass}">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
        <span>${dueText}</span>
      </div>
    `
  }

  return `
    <article class="task-card" data-id="${_id}" data-status="${status}" data-priority="${priority}">
      <div class="task-card-header">
        <div class="task-badges">
          <span class="badge badge-priority-${priority}">
            <span class="badge-dot"></span>
            ${priority}
          </span>
          <span class="badge badge-status-${status}">
            ${status.replace('-', ' ')}
          </span>
        </div>

        <select class="quick-status-select" data-task-id="${_id}" title="Quick change status">
          <option value="pending" ${status === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="in-progress" ${status === 'in-progress' ? 'selected' : ''}>In Progress</option>
          <option value="completed" ${status === 'completed' ? 'selected' : ''}>Completed</option>
        </select>
      </div>

      <h3 class="task-title">${escapeHtml(title)}</h3>

      ${description ? `<p class="task-description">${escapeHtml(description)}</p>` : ''}

      <div class="task-card-footer">
        ${dueDateMarkup || '<div></div>'}

        <div class="task-actions">
          <button
            type="button"
            class="task-action-btn edit-task-btn"
            data-id="${_id}"
            title="Edit task"
            aria-label="Edit task"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button
            type="button"
            class="task-action-btn btn-delete delete-task-btn"
            data-id="${_id}"
            title="Delete task"
            aria-label="Delete task"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </div>
    </article>
  `
}

function escapeHtml(str) {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}
