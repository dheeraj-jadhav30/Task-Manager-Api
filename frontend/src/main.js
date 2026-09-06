import { authApi } from './api/auth.js'
import { taskApi } from './api/tasks.js'
import { store } from './state/store.js'
import { getToken } from './api/client.js'
import { renderNavbar } from './components/Navbar.js'
import { renderStatsBar } from './components/StatsBar.js'
import { renderFilterBar } from './components/FilterBar.js'
import { renderTaskCard } from './components/TaskCard.js'
import { renderKanbanBoard } from './components/KanbanBoard.js'
import { taskModal } from './components/TaskModal.js'
import { deleteModal } from './components/DeleteModal.js'
import { authView } from './components/AuthView.js'
import { toast } from './components/Toast.js'

class App {
  constructor() {
    this.appEl = document.getElementById('app')
    this.searchDebounceTimer = null
  }

  async init() {
    // Initialize modal dialog controllers
    taskModal.init()
    deleteModal.init()

    // Listen for session expiry event
    window.addEventListener('auth:expired', () => {
      store.setUser(null)
      toast.error('Your session has expired. Please sign in again.')
    })

    // Subscribe to store updates
    store.subscribe((state) => {
      this.render(state)
    })

    // Check existing authentication
    const token = getToken()
    if (token) {
      try {
        const data = await authApi.getMe()
        store.setUser(data.user)
        this.loadTasks()
      } catch (err) {
        console.warn('Session verification failed:', err)
        store.setUser(null)
      }
    } else {
      store.setUser(null)
    }
  }

  async loadTasks() {
    store.setLoading(true)
    try {
      const tasks = await taskApi.getAllTasks()
      store.setTasks(tasks)
    } catch (err) {
      console.error('Failed to load tasks:', err)
      toast.error(err.message || 'Could not fetch tasks')
    } finally {
      store.setLoading(false)
    }
  }

  render(state) {
    const { user, view, filters } = state

    if (!user) {
      authView.render(this.appEl)
      return
    }

    const filteredTasks = store.getFilteredTasks()
    const stats = store.getStats()

    this.appEl.innerHTML = `
      ${renderNavbar(user)}
      <main class="dashboard-container">
        <div class="container">
          <header class="dashboard-header">
            <h1 class="welcome-title">Welcome, <span class="highlight">${escapeHtml(user.username)}</span> 👋</h1>
            <p class="welcome-subtitle">Here is an overview of your tasks and productivity today.</p>
          </header>

          ${renderStatsBar(stats)}
          ${renderFilterBar(filters, view)}

          <section id="tasks-container" aria-label="Tasks List">
            ${
              state.loading
                ? `
              <div style="text-align: center; padding: 4rem 0;">
                <div class="btn-spinner" style="width: 36px; height: 36px; margin: 0 auto 1rem; border-color: rgba(99, 102, 241, 0.25); border-top-color: var(--color-primary);"></div>
                <p style="color: var(--text-muted); font-size: 0.9rem;">Loading your tasks...</p>
              </div>
            `
                : filteredTasks.length === 0
                ? `
              <div class="empty-state">
                <div class="empty-icon" aria-hidden="true">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                    <polyline points="2 17 12 22 22 17"></polyline>
                    <polyline points="2 12 12 17 22 12"></polyline>
                  </svg>
                </div>
                <h3 class="empty-title">No tasks found</h3>
                <p class="empty-subtitle">
                  ${
                    filters.search || filters.status !== 'all' || filters.priority !== 'all'
                      ? 'No tasks match your current filter criteria. Try resetting your search or filters.'
                      : "You don't have any tasks yet. Click 'New Task' to get started!"
                  }
                </p>
                <button type="button" id="empty-create-btn" class="btn btn-primary">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                  <span>Create Your First Task</span>
                </button>
              </div>
            `
                : view === 'kanban'
                ? renderKanbanBoard(filteredTasks)
                : `
              <div class="tasks-grid-view">
                ${filteredTasks.map((task) => renderTaskCard(task)).join('')}
              </div>
            `
            }
          </section>
        </div>
      </main>
    `

    this.attachDashboardEvents(state)
  }

  attachDashboardEvents(state) {
    // Logout
    const logoutBtn = document.getElementById('logout-btn')
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        await authApi.logout()
        store.setUser(null)
        store.setTasks([])
        toast.info('You have been signed out.')
      })
    }

    // New Task Button
    const newBtn = document.getElementById('open-create-task-btn')
    if (newBtn) {
      newBtn.addEventListener('click', () => taskModal.openCreate())
    }

    const emptyNewBtn = document.getElementById('empty-create-btn')
    if (emptyNewBtn) {
      emptyNewBtn.addEventListener('click', () => taskModal.openCreate())
    }

    // Search Input with Debounce
    const searchInput = document.getElementById('task-search-input')
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        clearTimeout(this.searchDebounceTimer)
        const val = e.target.value
        this.searchDebounceTimer = setTimeout(() => {
          store.setFilter('search', val)
        }, 200)
      })
    }

    // Status Filter
    const statusSelect = document.getElementById('status-filter-select')
    if (statusSelect) {
      statusSelect.addEventListener('change', (e) => {
        store.setFilter('status', e.target.value)
      })
    }

    // Priority Filter
    const prioritySelect = document.getElementById('priority-filter-select')
    if (prioritySelect) {
      prioritySelect.addEventListener('change', (e) => {
        store.setFilter('priority', e.target.value)
      })
    }

    // Sort Selector
    const sortSelect = document.getElementById('sort-select')
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        store.setFilter('sortBy', e.target.value)
      })
    }

    // View Switcher (Grid / Kanban)
    document.querySelectorAll('.view-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const selectedView = e.currentTarget.getAttribute('data-view')
        if (selectedView) {
          store.setView(selectedView)
        }
      })
    })

    // Quick Status Select on card
    document.querySelectorAll('.quick-status-select').forEach((select) => {
      select.addEventListener('change', async (e) => {
        const taskId = e.target.getAttribute('data-task-id')
        const newStatus = e.target.value
        try {
          const updated = await taskApi.updateTask(taskId, { status: newStatus })
          store.updateTask(updated)
          toast.success(`Task moved to ${newStatus.replace('-', ' ')}`)
        } catch (err) {
          console.error('Status update error:', err)
          toast.error(err.message || 'Failed to update status')
        }
      })
    })

    // Edit Task Buttons
    document.querySelectorAll('.edit-task-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id')
        const task = state.tasks.find((t) => t._id === id)
        if (task) {
          taskModal.openEdit(task)
        }
      })
    })

    // Delete Task Buttons
    document.querySelectorAll('.delete-task-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id')
        const task = state.tasks.find((t) => t._id === id)
        if (task) {
          deleteModal.open(task)
        }
      })
    })
  }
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

// Bootstrap on DOM ready
const app = new App()
document.addEventListener('DOMContentLoaded', () => {
  app.init()
})
