export function renderNavbar(user, onLogout) {
  const initials = (user.username || user.email || 'U')
    .slice(0, 2)
    .toUpperCase()

  return `
    <header class="app-header">
      <div class="container nav-content">
        <div class="brand-logo">
          <div class="brand-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
            </svg>
          </div>
          <span>TaskFlow</span>
        </div>

        <div class="nav-actions">
          <div class="user-pill" title="${escapeHtml(user.email)}">
            <div class="user-avatar">${initials}</div>
            <span class="user-name">${escapeHtml(user.username)}</span>
          </div>

          <button type="button" id="logout-btn" class="btn btn-secondary" style="padding: 0.45rem 0.85rem; font-size: 0.825rem;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </header>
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
