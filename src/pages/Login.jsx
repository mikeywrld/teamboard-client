import React, { useState } from 'react';
import { api } from '../api/client.js';
import { GoogleSignInButton } from '../components/GoogleSignInButton.jsx';
import { MagneticButton } from '../components/MotionControls.jsx';

export function LoginPage({ onSuccess, onSwitchToRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login({ email, password });
      onSuccess(res);
    } catch (err) {
      setError(err.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-hero-wrapper">
      <div className="auth-grid">
        <section className="hero-on-dark" aria-labelledby="hero-heading">
          <span className="eyebrow-pill">Project &amp; Work Management</span>
          <h1 id="hero-heading" className="hero-title">
            Plan, track, and deliver projects on time.
          </h1>
          <p className="hero-subtitle">
            Manage tasks on visual Kanban boards, track deadlines in real time, and review team
            progress analytics — all in one unified workspace.
          </p>

          {/* ProjectManager-inspired Multi-View Workspace Preview */}
          <div className="preview-board-shell" aria-hidden="true">
            <div className="preview-board-bar">
              <div className="preview-dots">
                <span />
                <span />
                <span />
              </div>
              <div className="preview-view-tabs">
                <span className="preview-view-tab active">Board</span>
                <span className="preview-view-tab">Activity</span>
                <span className="preview-view-tab">Analytics</span>
              </div>
              <span style={{ color: '#008a50' }}>68% complete</span>
            </div>
            <div className="preview-cols">
              <div className="preview-col">
                <div className="preview-col-title" style={{ color: '#475569' }}>
                  <span>To do</span>
                  <span>2</span>
                </div>
                <div className="preview-mini-card">
                  Launch onboarding flow
                  <div>
                    <span
                      className="preview-mini-tag"
                      style={{ background: '#fff1f2', color: '#e11d48' }}
                    >
                      High
                    </span>
                  </div>
                </div>
                <div className="preview-mini-card">Run usability tests</div>
              </div>

              <div className="preview-col">
                <div className="preview-col-title" style={{ color: '#0066ff' }}>
                  <span>Doing</span>
                  <span>2</span>
                </div>
                <div className="preview-mini-card">
                  Optimize checkout speed
                  <div>
                    <span
                      className="preview-mini-tag"
                      style={{ background: '#fffbeb', color: '#b45309' }}
                    >
                      Due &lt; 48h
                    </span>
                  </div>
                </div>
              </div>

              <div className="preview-col">
                <div className="preview-col-title" style={{ color: '#008a50' }}>
                  <span>Done</span>
                  <span>3</span>
                </div>
                <div className="preview-mini-card">
                  Menu &amp; cart wireframes
                  <div>
                    <span
                      className="preview-mini-tag"
                      style={{ background: '#e6f9f0', color: '#008a50' }}
                    >
                      Completed
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-highlights">
            <div className="hero-highlight-item">
              <strong>Kanban Boards</strong>
              Visualize workflows and move tasks in one click.
            </div>
            <div className="hero-highlight-item">
              <strong>Deadline Tracking</strong>
              Spot overdue and upcoming milestones immediately.
            </div>
            <div className="hero-highlight-item">
              <strong>Team Analytics</strong>
              Automated activity logs and exportable CSV reports.
            </div>
          </div>
        </section>

        <section className="auth-card" aria-labelledby="login-heading">
          <h2 id="login-heading" style={{ margin: '0 0 6px', fontSize: '24px' }}>
            Sign in to TeamBoard
          </h2>
          <p style={{ margin: '0 0 22px', fontSize: '14px', color: 'var(--text-muted)' }}>
            Enter your credentials to open your workspace.
          </p>

          {error && (
            <div className="alert-banner alert-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Work email</label>
              <input
                id="login-email"
                className="form-control"
                type="email"
                required
                autoComplete="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                className="form-control"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <MagneticButton
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '6px', padding: '11px 16px' }}
              loading={loading}
              loadingText="Signing in…"
            >
              Sign in
            </MagneticButton>
          </form>

          <div className="demo-divider">or continue with</div>

          <GoogleSignInButton onSuccess={onSuccess} onError={setError} disabled={loading} />

          <div
            style={{
              marginTop: '20px',
              paddingTop: '16px',
              borderTop: '1px solid var(--border-subtle)',
              textAlign: 'center',
              fontSize: '13.5px',
              color: 'var(--text-muted)'
            }}
          >
            New to TeamBoard?{' '}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--color-primary)', fontWeight: 700, padding: '2px 6px' }}
              onClick={onSwitchToRegister}
            >
              Create free account
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
