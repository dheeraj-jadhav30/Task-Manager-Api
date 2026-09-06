class Store {
  constructor() {
    this.state = {
      user: null,
      tasks: [],
      filters: {
        search: '',
        status: 'all',
        priority: 'all',
        sortBy: 'newest'
      },
      view: 'grid', // 'grid' | 'kanban'
      loading: false
    }
    this.listeners = new Set()
  }

  getState() {
    return this.state
  }

  subscribe(listener) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  notify() {
    for (const listener of this.listeners) {
      listener(this.state)
    }
  }

  setUser(user) {
    this.state.user = user
    this.notify()
  }

  setTasks(tasks) {
    this.state.tasks = tasks
    this.notify()
  }

  addTask(task) {
    this.state.tasks = [task, ...this.state.tasks]
    this.notify()
  }

  updateTask(updatedTask) {
    this.state.tasks = this.state.tasks.map((t) =>
      t._id === updatedTask._id ? updatedTask : t
    )
    this.notify()
  }

  removeTask(taskId) {
    this.state.tasks = this.state.tasks.filter((t) => t._id !== taskId)
    this.notify()
  }

  setFilter(key, value) {
    this.state.filters[key] = value
    this.notify()
  }

  setView(view) {
    this.state.view = view
    this.notify()
  }

  setLoading(loading) {
    this.state.loading = loading
    this.notify()
  }

  getFilteredTasks() {
    const { tasks, filters } = this.state
    const { search, status, priority, sortBy } = filters

    return tasks
      .filter((task) => {
        // Status filter
        if (status !== 'all' && task.status !== status) return false

        // Priority filter
        if (priority !== 'all' && task.priority !== priority) return false

        // Search query filter (matches title or description)
        if (search) {
          const query = search.toLowerCase()
          const titleMatch = task.title?.toLowerCase().includes(query)
          const descMatch = task.description?.toLowerCase().includes(query)
          if (!titleMatch && !descMatch) return false
        }

        return true
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        }
        if (sortBy === 'oldest') {
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
        }
        if (sortBy === 'due-date') {
          if (!a.dueDate) return 1
          if (!b.dueDate) return -1
          return new Date(a.dueDate) - new Date(b.dueDate)
        }
        if (sortBy === 'priority') {
          const priorityWeights = { high: 3, medium: 2, low: 1 }
          return (priorityWeights[b.priority] || 0) - (priorityWeights[a.priority] || 0)
        }
        return 0
      })
  }

  getStats() {
    const { tasks } = this.state
    const total = tasks.length
    const completed = tasks.filter((t) => t.status === 'completed').length
    const inProgress = tasks.filter((t) => t.status === 'in-progress').length
    const pending = tasks.filter((t) => t.status === 'pending').length
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

    return { total, completed, inProgress, pending, completionRate }
  }
}

export const store = new Store()
