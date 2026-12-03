import React, { useState } from 'react';
import { api } from '../api/client.js';
import { GoogleSignInButton } from '../components/GoogleSignInButton.jsx';

const DEMO_ACCOUNT = {
  label: 'Continue as Hoang Long',
  email: 'long@student.uit.edu.vn',
  password: 'password123'
};

export function LoginPage({ onSuccess, onSwitchToRegister }) {
  const [email, setEmail] = useState(DEMO_ACCOUNT.email);
  const [password, setPassword] = useState(DEMO_ACCOUNT.password);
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

  const handleQuickDemo = async () => {
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    setError('');
    setLoading(true);
    try {
      const res = await api.login({
        email: DEMO_ACCOUNT.email,
        password: DEMO_ACCOUNT.password
      });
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
        <section aria-labelledby="hero-heading">
          <span className="eyebrow-pill">Work &amp; Project Management</span>
          <h1 id="hero-heading" className="hero-title">
            Plan, track, and deliver every project with clarity.
          </h1>
          <p className="hero-subtitle">
            Organize tasks on a visual Kanban board, catch upcoming deadlines early, and review
            clear progress analytics — all in one calm, focused workspace.
          </p>

          {/* Product-Led SaaS Mini Kanban Preview */}
          <div className="preview-board-shell" aria-hidden="true">
            <div className="preview-board-bar">
              <div className="preview-dots">
                <span />
                <span />
                <span />
              </div>
              <span>Product Launch Board</span>
              <span style={{ color: '#059669' }}>68% complete</span>
            </div>
            <div className="preview-cols">
              <div className="preview-col">
                <div className="preview-col-title" style={{ color: '#475569' }}>
                  <span>To do</span>
                  <span>2</span>
                </div>
                <div className="preview-mini-card">
                  Finalize launch checklist
                  <div>
                    <span
                      className="preview-mini-tag"
                      style={{ background: '#fef2f2', color: '#dc2626' }}
                    >
                      High
                    </span>
                  </div>
                </div>
                <div className="preview-mini-card">Prepare slide deck</div>
              </div>

              <div className="preview-col">
                <div className="preview-col-title" style={{ color: '#2563eb' }}>
                  <span>Doing</span>
                  <span>1</span>
                </div>
                <div className="preview-mini-card">
                  Polish mobile layout
                  <div>
                    <span
                      className="preview-mini-tag"
                      style={{ background: '#fffbeb', color: '#b45309' }}
                    >
                      Due soon
                    </span>
                  </div>
                </div>
              </div>

              <div className="preview-col">
                <div className="preview-col-title" style={{ color: '#059669' }}>
                  <span>Done</span>
                  <span>3</span>
                </div>
                <div className="preview-mini-card">
                  Design system &amp; tokens
                  <div>
                    <span
                      className="preview-mini-tag"
                      style={{ background: '#ecfdf5', color: '#059669' }}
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
              <strong>Visual Kanban</strong>
              Drag cards or move stages in one tap on any device.
            </div>
            <div className="hero-highlight-item">
              <strong>Smart Deadlines</strong>
              Automatic highlights for overdue and due-soon tasks.
            </div>
            <div className="hero-highlight-item">
              <strong>Clear Analytics</strong>
              Automatic activity timeline and CSV progress reports.
            </div>
          </div>
        </section>

        <section className="auth-card" aria-labelledby="login-heading">
          <h2 id="login-heading" style={{ margin: '0 0 6px', fontSize: '24px' }}>
            Welcome back
          </h2>
          <p style={{ margin: '0 0 22px', fontSize: '14px', color: 'var(--text-muted)' }}>
            Sign in to access your projects and boards.
          </p>

          {error && (
            <div className="alert-banner alert-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                className="form-control"
                type="email"
                required
                autoComplete="email"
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '6px', padding: '11px 16px' }}
              disabled={loading}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="demo-divider">or continue with</div>

          <div style={{ display: 'grid', gap: '10px' }}>
            <GoogleSignInButton
              onSuccess={onSuccess}
              onError={setError}
              disabled={loading}
            />
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%' }}
              disabled={loading}
              onClick={handleQuickDemo}
            >
              {DEMO_ACCOUNT.label}
            </button>
          </div>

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
            Don&apos;t have an account?{' '}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--color-primary)', fontWeight: 700, padding: '2px 6px' }}
              onClick={onSwitchToRegister}
            >
              Create account
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
