import { apiClient } from './client.js'

export const taskApi = {
  async getAllTasks() {
    const data = await apiClient('/tasks')
    return data.tasks || []
  },

  async getSingleTask(id) {
    const data = await apiClient(`/tasks/${id}`)
    return data.task
  },

  async createTask(taskData) {
    const data = await apiClient('/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData)
    })
    return data.task
  },

  async updateTask(id, taskData) {
    const data = await apiClient(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(taskData)
    })
    return data.task
  },

  async deleteTask(id) {
    const data = await apiClient(`/tasks/${id}`, {
      method: 'DELETE'
    })
    return data
  }
}
