import { taskApi } from '../api/tasks.js'
import { store } from '../state/store.js'
import { toast } from './Toast.js'

export const deleteModal = {
  dialog: null,
  titleEl: null,
  confirmBtn: null,
  spinner: null,
  btnText: null,
  targetTaskId: null,

  init() {
    this.dialog = document.getElementById('delete-modal')
    this.titleEl = document.getElementById('delete-task-title')
    this.confirmBtn = document.getElementById('confirm-delete-btn')
    this.spinner = this.confirmBtn.querySelector('.btn-spinner')
    this.btnText = this.confirmBtn.querySelector('.btn-text')

    // Close button events
    this.dialog.querySelectorAll('.close-modal-btn, .cancel-delete-btn').forEach((btn) => {
      btn.addEventListener('click', () => this.close())
    })

    // Backdrop click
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

    // Confirm delete action
    this.confirmBtn.addEventListener('click', () => this.handleDelete())
  },

  open(task) {
    this.targetTaskId = task._id
    this.titleEl.textContent = `"${task.title}"`
    this.setLoading(false)
    this.dialog.showModal()
  },

  close() {
    this.dialog.close()
    this.targetTaskId = null
  },

  setLoading(isLoading) {
    this.confirmBtn.disabled = isLoading
    if (isLoading) {
      this.spinner.classList.remove('hidden')
      this.btnText.classList.add('hidden')
    } else {
      this.spinner.classList.add('hidden')
      this.btnText.classList.remove('hidden')
    }
  },

  async handleDelete() {
    if (!this.targetTaskId) return

    this.setLoading(true)
    try {
      await taskApi.deleteTask(this.targetTaskId)
      store.removeTask(this.targetTaskId)
      toast.success('Task deleted successfully')
      this.close()
    } catch (err) {
      console.error('Delete task error:', err)
      toast.error(err.message || 'Failed to delete task')
    } finally {
      this.setLoading(false)
    }
  }
}
