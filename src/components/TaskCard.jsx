import React, { useEffect, useRef, useState } from 'react';

const STATUS_ORDER = ['todo', 'doing', 'review', 'done'];
const STATUS_LABELS = {
  todo: 'To do',
  doing: 'Doing',
  review: 'Review',
  done: 'Done'
};

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function TaskCard({ task, isOwner = false, onSelectTask, onMoveStatus, movingTaskId }) {
  const currentIdx = STATUS_ORDER.indexOf(task.status);
  const prevStatus = currentIdx > 0 ? STATUS_ORDER[currentIdx - 1] : null;
  const nextStatus =
    currentIdx >= 0 && currentIdx < STATUS_ORDER.length - 1 ? STATUS_ORDER[currentIdx + 1] : null;

  const isBusy = movingTaskId === task.id;

  // Velocity Tilt state (subtle pointer velocity tilt, springs back smoothly)
  const [tilt, setTilt] = useState({ z: 0, y: 0, active: false });
  const lastXRef = useRef(null);
  const settleTimerRef = useRef(null);

  useEffect(
    () => () => {
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    },
    []
  );

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    if (lastXRef.current !== null) {
      const dx = e.clientX - lastXRef.current;
      if (Math.abs(dx) > 1) {
        const clampedZ = Math.max(-2.2, Math.min(2.2, dx * 0.14));
        const clampedY = Math.max(-4, Math.min(4, dx * 0.24));
        setTilt({ z: clampedZ, y: clampedY, active: true });
        if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
        settleTimerRef.current = setTimeout(() => {
          setTilt({ z: 0, y: 0, active: false });
        }, 120);
      }
    }
    lastXRef.current = e.clientX;
  };

  const handlePointerLeave = () => {
    lastXRef.current = null;
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    setTilt({ z: 0, y: 0, active: false });
  };

  const dueAlertClass =
    task.dueAlert === 'overdue'
      ? 'overdue-card'
      : task.dueAlert === 'due_soon'
        ? 'duesoon-card'
        : '';

  const renderDueBadge = () => {
    if (!task.dueDate) return null;
    if (task.dueAlert === 'overdue') {
      return (
        <span className="due-badge overdue" title="Overdue task">
          Overdue · {task.dueDate}
        </span>
      );
    }
    if (task.dueAlert === 'due_soon') {
      return (
        <span className="due-badge due_soon" title="Due within 48 hours">
          Due &lt; 48h · {task.dueDate}
        </span>
      );
    }
    if (task.dueAlert === 'completed') {
      return <span className="due-badge completed">✓ Done · {task.dueDate}</span>;
    }
    return <span className="due-badge normal">📅 {task.dueDate}</span>;
  };

  return (
    <article
      className={`task-card ${dueAlertClass} ${tilt.active ? 'is-tilting' : ''}`}
      draggable
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onDragStart={(e) => {
        handlePointerLeave();
        e.dataTransfer.setData('text/plain', String(task.id));
        e.dataTransfer.effectAllowed = 'move';
      }}
      style={{
        '--tilt-z': `${tilt.z.toFixed(2)}deg`,
        '--tilt-y': `${tilt.y.toFixed(2)}deg`
      }}
      aria-label={`Task: ${task.title}`}
    >
      <div className="task-card-top">
        <span className={`priority-badge ${task.priority}`}>{task.priority}</span>
        {renderDueBadge()}
      </div>

      <button
        type="button"
        className="task-title-btn"
        onClick={(e) => onSelectTask(task, e)}
      >
        {task.title}
      </button>

      {task.description && <p className="task-desc-snippet">{task.description}</p>}

      <div className="task-meta-row">
        {task.assignee ? (
          <span className="assignee-chip">
            <span className="assignee-avatar-sm" aria-hidden="true">
              {getInitials(task.assignee.name)}
            </span>
            {task.assignee.name}
          </span>
        ) : (
          <span>Unassigned</span>
        )}
        <span>💬 {task.commentCount || 0}</span>
      </div>

      <div className="task-actions-row">
        <div style={{ display: 'flex', gap: '4px' }}>
          {prevStatus && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={isBusy}
              onClick={() => onMoveStatus(task.id, prevStatus)}
              title={`Move back to ${STATUS_LABELS[prevStatus]}`}
            >
              ← {STATUS_LABELS[prevStatus]}
            </button>
          )}
          {nextStatus &&
            (nextStatus === 'done' && !isOwner ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled
                title="Only the project owner can verify and approve tasks into Done"
              >
                ⏳ Owner Review
              </button>
            ) : (
              <button
                type="button"
                className={`btn btn-primary btn-sm btn-progress-host ${isBusy ? 'is-progressing' : ''}`}
                disabled={isBusy}
                onClick={() => onMoveStatus(task.id, nextStatus)}
                title={
                  nextStatus === 'done'
                    ? 'Verify and approve task as Done'
                    : `Move to ${STATUS_LABELS[nextStatus]}`
                }
              >
                {isBusy && <span className="btn-progress-bar" aria-hidden="true" />}
                <span className="btn-progress-content">
                  {isBusy && <span className="btn-progress-spinner" aria-hidden="true" />}
                  <span>
                    {isBusy
                      ? 'Moving…'
                      : nextStatus === 'done'
                        ? '✓ Verify & Done'
                        : `${STATUS_LABELS[nextStatus]} →`}
                  </span>
                </span>
              </button>
            ))}
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={(e) => onSelectTask(task, e)}
        >
          Details
        </button>
      </div>
    </article>
  );
}
