import { authApi } from '../api/auth.js'
import { store } from '../state/store.js'
import { toast } from './Toast.js'

export const authView = {
  mode: 'login', // 'login' | 'register'
  container: null,

  render(container) {
    this.container = container
    this.updateUI()
  },

  updateUI() {
    if (!this.container) return

    const isLogin = this.mode === 'login'

    this.container.innerHTML = `
      <div class="auth-wrapper">
        <div class="auth-card">
          <div class="auth-header">
            <div class="auth-brand">
              <div class="brand-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                </svg>
              </div>
              <h1 class="brand-logo" style="font-size: 1.6rem;">TaskFlow</h1>
            </div>
            <h2 class="auth-title">${isLogin ? 'Welcome Back' : 'Create an Account'}</h2>
            <p class="auth-subtitle">
              ${isLogin ? 'Sign in to manage your tasks and stay productive.' : 'Join today to organize, prioritize, and track your work.'}
            </p>
          </div>

          <div class="auth-tabs">
            <button
              type="button"
              class="auth-tab-btn ${isLogin ? 'active' : ''}"
              data-tab="login"
            >
              Sign In
            </button>
            <button
              type="button"
              class="auth-tab-btn ${!isLogin ? 'active' : ''}"
              data-tab="register"
            >
              Register
            </button>
          </div>

          <div id="auth-alert-container"></div>

          <form id="auth-form" class="auth-form" novalidate>
            ${
              !isLogin
                ? `
              <div class="form-group">
                <label for="auth-username" class="form-label">
                  Username <span class="required">*</span>
                </label>
                <input
                  type="text"
                  id="auth-username"
                  name="username"
                  class="form-input"
                  placeholder="e.g., alex_dev"
                  autocomplete="username"
                  required
                />
                <div class="form-hint">3 to 30 characters (letters, numbers, _)</div>
              </div>
            `
                : ''
            }

            <div class="form-group">
              <label for="auth-email" class="form-label">
                Email Address <span class="required">*</span>
              </label>
              <input
                type="email"
                id="auth-email"
                name="email"
                class="form-input"
                placeholder="name@example.com"
                autocomplete="email"
                required
              />
            </div>

            <div class="form-group">
              <label for="auth-password" class="form-label">
                Password <span class="required">*</span>
              </label>
              <input
                type="password"
                id="auth-password"
                name="password"
                class="form-input"
                placeholder="••••••••"
                autocomplete="${isLogin ? 'current-password' : 'new-password'}"
                required
              />
              <div class="form-hint">${isLogin ? '' : 'Must be at least 6 characters'}</div>
            </div>

            <button type="submit" id="auth-submit-btn" class="btn btn-primary auth-btn-submit">
              <span class="btn-text">${isLogin ? 'Sign In' : 'Create Account'}</span>
              <span class="btn-spinner hidden" aria-hidden="true"></span>
            </button>
          </form>

          <div class="auth-demo-box">
            <p class="auth-demo-text">Quick testing?</p>
            <button type="button" id="fill-demo-btn" class="auth-demo-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
              </svg>
              <span>Auto-fill Demo Credentials</span>
            </button>
          </div>
        </div>
      </div>
    `

    this.attachEvents()
  },

  attachEvents() {
    // Tab buttons
    this.container.querySelectorAll('.auth-tab-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const tab = e.currentTarget.getAttribute('data-tab')
        if (tab !== this.mode) {
          this.mode = tab
          this.updateUI()
        }
      })
    })

    // Demo Fill button
    const demoBtn = this.container.querySelector('#fill-demo-btn')
    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        const emailInput = this.container.querySelector('#auth-email')
        const passInput = this.container.querySelector('#auth-password')
        const userInput = this.container.querySelector('#auth-username')

        if (this.mode === 'register') {
          if (userInput) userInput.value = 'demo_user'
          if (emailInput) emailInput.value = 'demo@taskflow.dev'
          if (passInput) passInput.value = 'password123'
        } else {
          if (emailInput) emailInput.value = 'demo@taskflow.dev'
          if (passInput) passInput.value = 'password123'
        }
        toast.info('Demo credentials populated!')
      })
    }

    // Form submit
    const form = this.container.querySelector('#auth-form')
    if (form) {
      form.addEventListener('submit', (e) => this.handleSubmit(e))
    }
  },

  showAlert(message, type = 'error') {
    const alertBox = this.container.querySelector('#auth-alert-container')
    if (!alertBox) return

    alertBox.innerHTML = `
      <div class="auth-alert auth-alert-${type}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <span>${escapeHtml(message)}</span>
      </div>
    `
  },

  clearAlert() {
    const alertBox = this.container.querySelector('#auth-alert-container')
    if (alertBox) alertBox.innerHTML = ''
  },

  async handleSubmit(e) {
    e.preventDefault()
    this.clearAlert()

    const submitBtn = this.container.querySelector('#auth-submit-btn')
    const spinner = submitBtn.querySelector('.btn-spinner')
    const btnText = submitBtn.querySelector('.btn-text')

    const email = this.container.querySelector('#auth-email')?.value.trim()
    const password = this.container.querySelector('#auth-password')?.value
    const username = this.container.querySelector('#auth-username')?.value.trim()

    // Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (this.mode === 'register') {
      if (!username) {
        this.showAlert('Username is required')
        return
      }
      if (username.length < 3 || username.length > 30) {
        this.showAlert('Username must be between 3 and 30 characters')
        return
      }
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        this.showAlert('Username can only contain letters, numbers, and underscores')
        return
      }
    }

    if (!email) {
      this.showAlert('Email is required')
      return
    }
    if (!emailRegex.test(email)) {
      this.showAlert('Please provide a valid email address')
      return
    }

    if (!password) {
      this.showAlert('Password is required')
      return
    }
    if (password.length < 6) {
      this.showAlert('Password must be at least 6 characters long')
      return
    }

    // Set loading
    submitBtn.disabled = true
    spinner.classList.remove('hidden')
    btnText.classList.add('hidden')

    try {
      let res
      if (this.mode === 'register') {
        res = await authApi.register({ username, email, password })
        toast.success(`Account created! Welcome, ${res.user.username}`)
      } else {
        res = await authApi.login({ email, password })
        toast.success(`Welcome back, ${res.user.username}!`)
      }

      store.setUser(res.user)
    } catch (err) {
      console.error('Auth error:', err)
      this.showAlert(err.message || 'Authentication failed. Please check credentials.')
    } finally {
      submitBtn.disabled = false
      spinner.classList.add('hidden')
      btnText.classList.remove('hidden')
    }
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
