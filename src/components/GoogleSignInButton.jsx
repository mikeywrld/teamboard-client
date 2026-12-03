import React, { useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
const GIS_SCRIPT_ID = 'google-identity-services-script';

function loadGoogleScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve(window.google);
      return;
    }
    let script = document.getElementById(GIS_SCRIPT_ID);
    if (!script) {
      script = document.createElement('script');
      script.id = GIS_SCRIPT_ID;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script.addEventListener('load', () => resolve(window.google), { once: true });
    script.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In')), {
      once: true
    });
  });
}

export function GoogleSignInButton({ onSuccess, onError, disabled = false }) {
  const buttonContainerRef = useRef(null);
  const [gisReady, setGisReady] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    let cancelled = false;

    loadGoogleScript()
      .then((google) => {
        if (cancelled || !google?.accounts?.id || !buttonContainerRef.current) return;
        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response) => {
            if (!response?.credential) {
              onError?.('Google Sign-In did not return a credential.');
              return;
            }
            setBusy(true);
            try {
              const authData = await api.loginWithGoogle(response.credential);
              onSuccess?.(authData);
            } catch (err) {
              onError?.(err.message || 'Google Sign-In failed');
            } finally {
              setBusy(false);
            }
          }
        });
        buttonContainerRef.current.innerHTML = '';
        google.accounts.id.renderButton(buttonContainerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: buttonContainerRef.current.offsetWidth || 340
        });
        setGisReady(true);
      })
      .catch(() => {
        if (!cancelled) setGisReady(false);
      });

    return () => {
      cancelled = true;
    };
  }, [onSuccess, onError]);

  if (GOOGLE_CLIENT_ID) {
    return (
      <div style={{ width: '100%', opacity: busy || disabled ? 0.6 : 1 }}>
        <div
          ref={buttonContainerRef}
          style={{ width: '100%', display: 'flex', justifyContent: 'center', minHeight: '42px' }}
        />
        {!gisReady && (
          <p style={{ margin: '6px 0 0', textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
            Loading Google Sign-In…
          </p>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      className="btn btn-secondary"
      style={{ width: '100%', padding: '10px 14px', gap: '10px' }}
      disabled={disabled || busy}
      onClick={() =>
        onError?.(
          'Google Sign-In requires VITE_GOOGLE_CLIENT_ID (frontend) and GOOGLE_CLIENT_ID (backend) to be configured.'
        )
      }
    >
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3a7.17 7.17 0 0 1-10.67-3.77H1.39v3.09A12 12 0 0 0 12 24Z"
        />
        <path
          fill="#FBBC05"
          d="M5.39 14.32a7.2 7.2 0 0 1 0-4.64V6.59H1.39a12 12 0 0 0 0 10.82l4-3.09Z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.69 1.39 6.59l4 3.09A7.16 7.16 0 0 1 12 4.75Z"
        />
      </svg>
      Continue with Google
    </button>
  );
}
