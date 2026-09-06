import validate from '../middlewares/validate.middleware.js'

const ALLOWED_STATUSES = ['pending', 'in-progress', 'completed']
const ALLOWED_PRIORITIES = ['low', 'medium', 'high']
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/

export const createTaskSchema = {
  body: {
    title: [
      (val) => {
        if (!val || typeof val !== 'string' || !val.trim()) {
          return 'Task title is required'
        }
        const trimmed = val.trim()
        if (trimmed.length > 100) {
          return 'Task title cannot exceed 100 characters'
        }
        return { sanitized: trimmed }
      }
    ],
    description: [
      (val) => {
        if (val === undefined || val === null || val === '') return null
        if (typeof val !== 'string') {
          return 'Description must be a string'
        }
        const trimmed = val.trim()
        if (trimmed.length > 1000) {
          return 'Description cannot exceed 1000 characters'
        }
        return { sanitized: trimmed }
      }
    ],
    status: [
      (val) => {
        if (val === undefined || val === null) return null
        if (!ALLOWED_STATUSES.includes(val)) {
          return `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`
        }
        return null
      }
    ],
    priority: [
      (val) => {
        if (val === undefined || val === null) return null
        if (!ALLOWED_PRIORITIES.includes(val)) {
          return `Priority must be one of: ${ALLOWED_PRIORITIES.join(', ')}`
        }
        return null
      }
    ],
    dueDate: [
      (val) => {
        if (val === undefined || val === null || val === '') return null
        const parsed = Date.parse(val)
        if (isNaN(parsed)) {
          return 'dueDate must be a valid date'
        }
        return null
      }
    ]
  }
}

export const updateTaskSchema = {
  body: {
    _custom: (body) => {
      const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate']
      const providedFields = Object.keys(body).filter((key) => allowedFields.includes(key))
      if (providedFields.length === 0) {
        return 'At least one field (title, description, status, priority, dueDate) must be provided for update'
      }
      return null
    },
    title: [
      (val) => {
        if (val === undefined) return null
        if (typeof val !== 'string' || !val.trim()) {
          return 'Task title cannot be empty'
        }
        const trimmed = val.trim()
        if (trimmed.length > 100) {
          return 'Task title cannot exceed 100 characters'
        }
        return { sanitized: trimmed }
      }
    ],
    description: [
      (val) => {
        if (val === undefined || val === null || val === '') return null
        if (typeof val !== 'string') {
          return 'Description must be a string'
        }
        const trimmed = val.trim()
        if (trimmed.length > 1000) {
          return 'Description cannot exceed 1000 characters'
        }
        return { sanitized: trimmed }
      }
    ],
    status: [
      (val) => {
        if (val === undefined) return null
        if (!ALLOWED_STATUSES.includes(val)) {
          return `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`
        }
        return null
      }
    ],
    priority: [
      (val) => {
        if (val === undefined) return null
        if (!ALLOWED_PRIORITIES.includes(val)) {
          return `Priority must be one of: ${ALLOWED_PRIORITIES.join(', ')}`
        }
        return null
      }
    ],
    dueDate: [
      (val) => {
        if (val === undefined || val === null || val === '') return null
        const parsed = Date.parse(val)
        if (isNaN(parsed)) {
          return 'dueDate must be a valid date'
        }
        return null
      }
    ]
  }
}

export const taskIdParamSchema = {
  params: {
    id: [
      (val) => {
        if (!val || typeof val !== 'string' || !OBJECT_ID_REGEX.test(val)) {
          return 'Invalid task ID format. Must be a 24-character hexadecimal MongoDB ID'
        }
        return null
      }
    ]
  }
}

export const validateCreateTask = validate(createTaskSchema)
export const validateUpdateTask = validate(updateTaskSchema)
export const validateTaskIdParam = validate(taskIdParamSchema)
