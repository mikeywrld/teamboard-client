import React, { useState } from 'react';
import { api } from '../api/client.js';
import { GoogleSignInButton } from '../components/GoogleSignInButton.jsx';
import { MagneticButton } from '../components/MotionControls.jsx';

export function RegisterPage({ onSuccess, onSwitchToLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.register({ name, email, password });
      onSuccess(res);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-hero-wrapper">
      <div style={{ maxWidth: '460px', margin: '12px auto', padding: '0 16px' }}>
        <section className="auth-card" aria-labelledby="register-heading">
          <span className="eyebrow-pill">Get Started Free</span>
          <h1 id="register-heading" style={{ margin: '0 0 6px', fontSize: '26px' }}>
            Create your account
          </h1>
          <p style={{ margin: '0 0 22px', fontSize: '14px', color: 'var(--text-muted)' }}>
            Start organizing projects or join an existing workspace with an invite code.
          </p>

          {error && (
            <div className="alert-banner alert-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="register-name">Full name</label>
              <input
                id="register-name"
                className="form-control"
                type="text"
                required
                maxLength={100}
                placeholder="e.g., Hoang Long"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="register-email">Email address</label>
              <input
                id="register-email"
                className="form-control"
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="register-password">Password (min 6 characters)</label>
              <input
                id="register-password"
                className="form-control"
                type="password"
                required
                minLength={6}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <MagneticButton
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '6px', padding: '11px 16px' }}
              loading={loading}
              loadingText="Creating account…"
            >
              Create account
            </MagneticButton>
          </form>

          <div className="demo-divider">or sign up with</div>

          <GoogleSignInButton
            onSuccess={onSuccess}
            onError={setError}
            disabled={loading}
          />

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
            Already have an account?{' '}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--color-primary)', fontWeight: 700, padding: '2px 6px' }}
              onClick={onSwitchToLogin}
            >
              Sign in
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
