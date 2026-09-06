import { taskApi } from '../api/tasks.js'
import { store } from '../state/store.js'
import { toast } from './Toast.js'

export const taskModal = {
  dialog: null,
  form: null,
  titleEl: null,
  idInput: null,
  titleInput: null,
  descInput: null,
  statusSelect: null,
  prioritySelect: null,
  dueDateInput: null,
  submitBtn: null,
  spinner: null,
  btnText: null,

  init() {
    this.dialog = document.getElementById('task-modal')
    this.form = document.getElementById('task-form')
    this.titleEl = document.getElementById('modal-title')
    this.idInput = document.getElementById('task-id')
    this.titleInput = document.getElementById('task-title')
    this.descInput = document.getElementById('task-description')
    this.statusSelect = document.getElementById('task-status')
    this.prioritySelect = document.getElementById('task-priority')
    this.dueDateInput = document.getElementById('task-duedate')
    this.submitBtn = document.getElementById('save-task-btn')
    this.spinner = this.submitBtn.querySelector('.btn-spinner')
    this.btnText = this.submitBtn.querySelector('.btn-text')

    // Close button events
    this.dialog.querySelectorAll('.close-modal-btn, .cancel-modal-btn').forEach((btn) => {
      btn.addEventListener('click', () => this.close())
    })

    // Close on backdrop click
    this.dialog.addEventListener('click', (e) => {
      const rect = this.dialog.getBoundingClientRect()
      const isInDialog =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width
      if (!isInDialog) {
        this.close()
      }
    })

    // Form submission
    this.form.addEventListener('submit', (e) => this.handleSubmit(e))
  },

  openCreate() {
    this.form.reset()
    this.idInput.value = ''
    this.titleEl.textContent = 'Create New Task'
    this.btnText.textContent = 'Create Task'
    this.statusSelect.value = 'pending'
    this.prioritySelect.value = 'medium'
    this.setLoading(false)
    this.dialog.showModal()
    setTimeout(() => this.titleInput.focus(), 50)
  },

  openEdit(task) {
    this.form.reset()
    this.idInput.value = task._id
    this.titleEl.textContent = 'Edit Task'
    this.btnText.textContent = 'Save Changes'
    this.titleInput.value = task.title || ''
    this.descInput.value = task.description || ''
    this.statusSelect.value = task.status || 'pending'
    this.prioritySelect.value = task.priority || 'medium'

    if (task.dueDate) {
      // Format as YYYY-MM-DD for date input
      const date = new Date(task.dueDate)
      const yyyy = date.getFullYear()
      const mm = String(date.getMonth() + 1).padStart(2, '0')
      const dd = String(date.getDate()).padStart(2, '0')
      this.dueDateInput.value = `${yyyy}-${mm}-${dd}`
    } else {
      this.dueDateInput.value = ''
    }

    this.setLoading(false)
    this.dialog.showModal()
    setTimeout(() => this.titleInput.focus(), 50)
  },

  close() {
    this.dialog.close()
  },

  setLoading(isLoading) {
    this.submitBtn.disabled = isLoading
    if (isLoading) {
      this.spinner.classList.remove('hidden')
      this.btnText.classList.add('hidden')
    } else {
      this.spinner.classList.add('hidden')
      this.btnText.classList.remove('hidden')
    }
  },

  async handleSubmit(e) {
    e.preventDefault()

    const id = this.idInput.value.trim()
    const title = this.titleInput.value.trim()
    const description = this.descInput.value.trim()
    const status = this.statusSelect.value
    const priority = this.prioritySelect.value
    const dueDate = this.dueDateInput.value ? new Date(this.dueDateInput.value).toISOString() : null

    // Validation
    if (!title) {
      toast.error('Task title is required')
      this.titleInput.focus()
      return
    }

    if (title.length > 100) {
      toast.error('Task title cannot exceed 100 characters')
      return
    }

    if (description.length > 1000) {
      toast.error('Description cannot exceed 1000 characters')
      return
    }

    const payload = {
      title,
      description,
      status,
      priority,
      ...(dueDate ? { dueDate } : { dueDate: null })
    }

    this.setLoading(true)

    try {
      if (id) {
        // Update task
        const updated = await taskApi.updateTask(id, payload)
        store.updateTask(updated)
        toast.success('Task updated successfully!')
      } else {
        // Create task
        const created = await taskApi.createTask(payload)
        store.addTask(created)
        toast.success('Task created successfully!')
      }
      this.close()
    } catch (err) {
      console.error('Task save error:', err)
      toast.error(err.message || 'Failed to save task')
    } finally {
      this.setLoading(false)
    }
  }
}
