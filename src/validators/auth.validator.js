import validate from '../middlewares/validate.middleware.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/

export const registerSchema = {
  body: {
    username: [
      (val) => {
        if (!val || typeof val !== 'string' || !val.trim()) {
          return 'Username is required'
        }
        const trimmed = val.trim()
        if (trimmed.length < 3 || trimmed.length > 30) {
          return 'Username must be between 3 and 30 characters'
        }
        if (!USERNAME_REGEX.test(trimmed)) {
          return 'Username can only contain letters, numbers, and underscores'
        }
        return { sanitized: trimmed }
      }
    ],
    email: [
      (val) => {
        if (!val || typeof val !== 'string' || !val.trim()) {
          return 'Email is required'
        }
        const normalized = val.trim().toLowerCase()
        if (!EMAIL_REGEX.test(normalized)) {
          return 'Please provide a valid email address'
        }
        return { sanitized: normalized }
      }
    ],
    password: [
      (val) => {
        if (!val || typeof val !== 'string') {
          return 'Password is required'
        }
        if (val.length < 6) {
          return 'Password must be at least 6 characters long'
        }
        if (val.length > 128) {
          return 'Password cannot exceed 128 characters'
        }
        return null
      }
    ]
  }
}

export const loginSchema = {
  body: {
    email: [
      (val) => {
        if (!val || typeof val !== 'string' || !val.trim()) {
          return 'Email is required'
        }
        const normalized = val.trim().toLowerCase()
        if (!EMAIL_REGEX.test(normalized)) {
          return 'Please provide a valid email address'
        }
        return { sanitized: normalized }
      }
    ],
    password: [
      (val) => {
        if (!val || typeof val !== 'string') {
          return 'Password is required'
        }
        return null
      }
    ]
  }
}

export const validateRegister = validate(registerSchema)
export const validateLogin = validate(loginSchema)
