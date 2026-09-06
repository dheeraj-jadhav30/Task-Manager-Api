export function renderFilterBar(filters, currentView) {
  const { search, status, priority, sortBy } = filters

  return `
    <div class="toolbar-section">
      <div class="toolbar-left">
        <div class="search-box">
          <span class="search-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </span>
          <input
            type="text"
            id="task-search-input"
            class="search-input"
            placeholder="Search tasks..."
            value="${escapeHtml(search)}"
          />
        </div>

        <select id="status-filter-select" class="filter-select" title="Filter by Status">
          <option value="all" ${status === 'all' ? 'selected' : ''}>All Statuses</option>
          <option value="pending" ${status === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="in-progress" ${status === 'in-progress' ? 'selected' : ''}>In Progress</option>
          <option value="completed" ${status === 'completed' ? 'selected' : ''}>Completed</option>
        </select>

        <select id="priority-filter-select" class="filter-select" title="Filter by Priority">
          <option value="all" ${priority === 'all' ? 'selected' : ''}>All Priorities</option>
          <option value="high" ${priority === 'high' ? 'selected' : ''}>High</option>
          <option value="medium" ${priority === 'medium' ? 'selected' : ''}>Medium</option>
          <option value="low" ${priority === 'low' ? 'selected' : ''}>Low</option>
        </select>

        <select id="sort-select" class="filter-select" title="Sort Tasks">
          <option value="newest" ${sortBy === 'newest' ? 'selected' : ''}>Newest First</option>
          <option value="oldest" ${sortBy === 'oldest' ? 'selected' : ''}>Oldest First</option>
          <option value="due-date" ${sortBy === 'due-date' ? 'selected' : ''}>Due Date</option>
          <option value="priority" ${sortBy === 'priority' ? 'selected' : ''}>Priority</option>
        </select>
      </div>

      <div class="toolbar-right">
        <div class="view-switcher">
          <button
            type="button"
            class="view-btn ${currentView === 'grid' ? 'active' : ''}"
            data-view="grid"
            title="Grid View"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
            </svg>
            <span>Grid</span>
          </button>
          <button
            type="button"
            class="view-btn ${currentView === 'kanban' ? 'active' : ''}"
            data-view="kanban"
            title="Kanban Board View"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="5" height="18" rx="1"></rect>
              <rect x="10" y="3" width="5" height="12" rx="1"></rect>
              <rect x="17" y="3" width="5" height="15" rx="1"></rect>
            </svg>
            <span>Kanban</span>
          </button>
        </div>

        <button type="button" id="open-create-task-btn" class="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>New Task</span>
        </button>
      </div>
    </div>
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
