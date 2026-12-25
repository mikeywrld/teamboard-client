import React, { useState } from 'react';
import { HoldConfirmButton, MagneticButton } from './MotionControls.jsx';

export function MemberList({
  project,
  members = [],
  pendingMembers = [],
  isOwner = false,
  onApproveMember,
  onRemoveMember
}) {
  const [copied, setCopied] = useState(false);
  const [busyUserId, setBusyUserId] = useState(null);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(project.joinCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (_e) {
      setCopied(false);
    }
  };

  const runAction = async (userId, fn) => {
    setBusyUserId(userId);
    try {
      await fn?.(userId);
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      {isOwner && pendingMembers.length > 0 && (
        <section
          className="surface-card handoff-reveal"
          aria-labelledby="pending-members-heading"
          style={{
            background: 'linear-gradient(180deg, #ffffff 0%, #fffbeb 100%)',
            borderColor: '#fcd34d',
            borderTop: '4px solid #f59e0b'
          }}
        >
          <div style={{ marginBottom: '14px' }}>
            <h2 id="pending-members-heading" style={{ margin: '0 0 4px', fontSize: '18px' }}>
              ⏳ Pending Join Requests ({pendingMembers.length})
            </h2>
            <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--text-muted)' }}>
              Verify teammates who entered your invite code before granting access to the board.
            </p>
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Requested At</th>
                  <th>Owner Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingMembers.map((m) => (
                  <tr key={m.userId}>
                    <td style={{ fontWeight: 700 }}>{m.name}</td>
                    <td>{m.email}</td>
                    <td>{new Date(m.joinedAt).toLocaleString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <MagneticButton
                          type="button"
                          className="btn btn-primary btn-sm"
                          loading={busyUserId === m.userId}
                          loadingText="Approving…"
                          onClick={() => runAction(m.userId, onApproveMember)}
                        >
                          ✓ Approve
                        </MagneticButton>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={busyUserId === m.userId}
                          onClick={() => runAction(m.userId, onRemoveMember)}
                        >
                          ✕ Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="surface-card" aria-labelledby="members-heading">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '18px'
          }}
        >
          <div>
            <h2 id="members-heading" style={{ margin: '0 0 4px', fontSize: '20px' }}>
              Project Members ({members.length})
            </h2>
            <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--text-muted)' }}>
              Share the invite code below. New join requests require owner approval before opening the board.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="join-code-pill">Join Code: {project.joinCode}</span>
            <button
              type="button"
              className={`btn btn-secondary btn-sm toggle-squash ${copied ? 'is-toggled' : ''}`}
              onClick={handleCopyCode}
            >
              {copied ? '✓ Copied!' : 'Copy Code'}
            </button>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Member Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined At</th>
                {isOwner && <th>Manage</th>}
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.userId}>
                  <td style={{ fontWeight: 700 }}>{m.name}</td>
                  <td>{m.email}</td>
                  <td>
                    <span className={`role-badge ${m.role}`}>{m.role}</span>
                  </td>
                  <td>{new Date(m.joinedAt).toLocaleString()}</td>
                  {isOwner && (
                    <td>
                      {m.role !== 'owner' ? (
                        <HoldConfirmButton
                          className="btn btn-danger btn-sm"
                          holdLabel="Hold…"
                          busyLabel="Removing…"
                          busy={busyUserId === m.userId}
                          onConfirm={() => runAction(m.userId, onRemoveMember)}
                          title="Press and hold to remove member"
                        >
                          Hold to Remove
                        </HoldConfirmButton>
                      ) : (
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Owner</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
