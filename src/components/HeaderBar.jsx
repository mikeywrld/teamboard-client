import React from 'react';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function HeaderBar({
  user,
  healthState,
  onRetryHealth,
  onGoProjects,
  onLogout,
  onSwitchAuth
}) {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            className="brand-link"
            onClick={onGoProjects}
            aria-label="Go to TeamBoard home"
          >
            <span className="brand-mark" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="4" width="5" height="16" rx="1.5" fill="#FFFFFF" />
                <rect x="10" y="4" width="5" height="11" rx="1.5" fill="#93C5FD" />
                <rect x="17" y="4" width="4" height="14" rx="1.5" fill="#34D399" />
              </svg>
            </span>
            TeamBoard
          </button>

          {healthState === 'loading' && (
            <span className="status-indicator" role="status">
              <span className="status-dot loading" />
              Connecting…
            </span>
          )}
          {healthState === 'error' && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span className="status-indicator" role="status">
                <span className="status-dot error" />
                Offline
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onRetryHealth}>
                Retry
              </button>
            </div>
          )}
        </div>

        <nav className="header-right" aria-label="Main navigation">
          {user ? (
            <>
              <button type="button" className="btn btn-ghost btn-sm" onClick={onGoProjects}>
                Projects
              </button>
              <span className="user-pill" title={user.email}>
                <span className="user-avatar" aria-hidden="true">
                  {getInitials(user.name)}
                </span>
                {user.name}
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onLogout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onSwitchAuth?.('login')}
              >
                Sign in
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onSwitchAuth?.('register')}
              >
                Get started
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
