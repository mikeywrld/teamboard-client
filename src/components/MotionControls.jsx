import React, { useEffect, useRef, useState } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * MagneticButton — subtle cursor-tracking magnetic pull + squash press + optional Button-to-Progress state.
 */
export function MagneticButton({
  children,
  className = '',
  strength = 0.22,
  loading = false,
  loadingText = 'Working…',
  style,
  disabled,
  onPointerMove,
  onPointerLeave,
  ...rest
}) {
  const btnRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e) => {
    onPointerMove?.(e);
    if (disabled || loading || prefersReducedMotion() || e.pointerType === 'touch') return;
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    const maxPull = 7;
    const x = Math.max(-maxPull, Math.min(maxPull, relX * strength));
    const y = Math.max(-maxPull, Math.min(maxPull, relY * strength));
    setOffset({ x, y });
  };

  const handleLeave = (e) => {
    onPointerLeave?.(e);
    setOffset({ x: 0, y: 0 });
  };

  const isPulled = offset.x !== 0 || offset.y !== 0;

  return (
    <button
      ref={btnRef}
      className={`magnetic-btn btn-progress-host ${loading ? 'is-progressing' : ''} ${className}`.trim()}
      disabled={disabled || loading}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        ...style,
        '--mag-x': `${offset.x.toFixed(1)}px`,
        '--mag-y': `${offset.y.toFixed(1)}px`,
        transition: isPulled ? 'transform 0.08s ease-out, box-shadow 0.2s ease, background 0.15s ease' : undefined
      }}
      {...rest}
    >
      {loading && <span className="btn-progress-bar" aria-hidden="true" />}
      <span className="btn-progress-content">
        {loading && <span className="btn-progress-spinner" aria-hidden="true" />}
        <span>{loading ? loadingText : children}</span>
      </span>
    </button>
  );
}

/**
 * HoldConfirmButton — press-and-hold destructive confirmation with live fill progress bar.
 */
export function HoldConfirmButton({
  children,
  holdLabel = 'Hold to confirm…',
  busyLabel = 'Deleting…',
  duration = 850,
  busy = false,
  disabled = false,
  className = 'btn btn-danger',
  onConfirm,
  title
}) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef(null);
  const startRef = useRef(0);
  const confirmedRef = useRef(false);

  const stopHold = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHolding(false);
    setProgress(0);
    confirmedRef.current = false;
  };

  useEffect(() => () => stopHold(), []);

  const startHold = (e) => {
    if (disabled || busy) return;
    if (e.type === 'pointerdown' && e.button !== 0) return;
    e.preventDefault();
    stopHold();
    setHolding(true);
    startRef.current = performance.now();

    const tick = (now) => {
      const pct = Math.min(1, (now - startRef.current) / duration);
      setProgress(pct);
      if (pct >= 1) {
        if (!confirmedRef.current) {
          confirmedRef.current = true;
          stopHold();
          onConfirm?.();
        }
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleKeyDown = (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !holding) {
      startHold(e);
    }
  };

  const handleKeyUp = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      stopHold();
    }
  };

  return (
    <button
      type="button"
      className={`hold-confirm-btn ${holding ? 'is-holding' : ''} ${busy ? 'is-progressing' : ''} ${className}`.trim()}
      disabled={disabled || busy}
      title={title || 'Press and hold to confirm'}
      aria-label={typeof children === 'string' ? `${children} (press and hold)` : 'Press and hold to confirm'}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={stopHold}
      style={{ '--hold-pct': `${Math.round(progress * 100)}%` }}
    >
      <span className="hold-confirm-fill" aria-hidden="true" />
      <span className="hold-confirm-label">
        {busy ? busyLabel : holding ? holdLabel : children}
      </span>
    </button>
  );
}

/**
 * Skeleton Handoff components — matching layout shimmer placeholders before real data fades in.
 */
export function BoardSkeleton() {
  return (
    <div className="kanban-board skeleton-grid" aria-busy="true" aria-label="Loading Kanban board">
      {['col-todo', 'col-doing', 'col-review', 'col-done'].map((colCls) => (
        <div key={colCls} className={`kanban-column ${colCls}`}>
          <div className="column-header">
            <div className="skel skel-pill" style={{ width: '82px' }} />
            <div className="skel skel-pill" style={{ width: '34px' }} />
          </div>
          {[0, 1].map((idx) => (
            <div key={idx} className="task-card skeleton-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                <div className="skel skel-pill" style={{ width: '56px' }} />
                <div className="skel skel-pill" style={{ width: '92px' }} />
              </div>
              <div className="skel skel-line" style={{ width: '86%' }} />
              <div className="skel skel-line short" style={{ width: '64%' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                <div className="skel skel-pill" style={{ width: '84px' }} />
                <div className="skel skel-pill" style={{ width: '54px' }} />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function ProjectsSkeleton() {
  return (
    <div className="projects-grid skeleton-grid" aria-busy="true" aria-label="Loading projects">
      {[0, 1, 2].map((i) => (
        <div key={i} className="project-card skeleton-card">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div className="skel skel-line" style={{ width: '62%', height: '18px' }} />
              <div className="skel skel-pill" style={{ width: '54px' }} />
            </div>
            <div className="skel skel-line short" style={{ width: '88%' }} />
          </div>
          <div>
            <div className="skel skel-line" style={{ width: '100%', height: '8px', marginBottom: '14px' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div className="skel skel-pill" style={{ width: '105px' }} />
              <div className="skel skel-pill" style={{ width: '112px', height: '30px' }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="skeleton-grid" aria-busy="true" aria-label="Loading analytics">
      <div className="stats-summary-grid">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="stat-metric-card skeleton-card">
            <div className="skel skel-line short" style={{ width: '60%', height: '11px' }} />
            <div className="skel skel-line" style={{ width: '44%', height: '28px', marginTop: '10px' }} />
          </div>
        ))}
      </div>
      <div className="surface-card skeleton-card">
        <div className="skel skel-line" style={{ width: '240px', height: '18px', marginBottom: '16px' }} />
        {[0, 1, 2].map((r) => (
          <div key={r} className="skel skel-line" style={{ width: '100%', height: '38px', marginBottom: '10px' }} />
        ))}
      </div>
    </div>
  );
}
