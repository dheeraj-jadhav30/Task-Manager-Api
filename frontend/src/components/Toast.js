export const toast = {
  show(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container')
    if (!container) return

    const toastEl = document.createElement('div')
    toastEl.className = `toast toast-${type}`

    let icon = ''
    if (type === 'success') {
      icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
    } else if (type === 'error') {
      icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
    } else {
      icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
    }

    toastEl.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-message">${escapeHtml(message)}</span>
    `

    container.appendChild(toastEl)

    const timer = setTimeout(() => {
      dismiss()
    }, duration)

    function dismiss() {
      clearTimeout(timer)
      toastEl.classList.add('toast-exit')
      toastEl.addEventListener('transitionend', () => {
        toastEl.remove()
      })
    }

    toastEl.addEventListener('click', dismiss)
  },

  success(msg, duration) {
    this.show(msg, 'success', duration)
  },

  error(msg, duration) {
    this.show(msg, 'error', duration)
  },

  info(msg, duration) {
    this.show(msg, 'info', duration)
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
