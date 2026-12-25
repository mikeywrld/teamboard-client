import React, { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import {
  HoldConfirmButton,
  MagneticButton,
  ProjectsSkeleton
} from '../components/MotionControls.jsx';

export function ProjectsPage({ onOpenProject }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Create Project Form
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [creating, setCreating] = useState(false);

  // Join Project Form
  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);

  const loadProjects = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await api.listProjects();
      setProjects(list || []);
    } catch (err) {
      setError(err.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setCreating(true);
    try {
      const created = await api.createProject({ name: newName, description: newDesc });
      setProjects((prev) => [created, ...prev]);
      setNewName('');
      setNewDesc('');
      setNotice(`Created project "${created.name}" with Join Code ${created.joinCode}`);
    } catch (err) {
      setError(err.message || 'Could not create project');
    } finally {
      setCreating(false);
    }
  };

  const handleJoinProject = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setJoining(true);
    try {
      const joined = await api.joinProject(joinCode.trim());
      await loadProjects();
      setJoinCode('');
      if (joined.membershipStatus === 'pending') {
        setNotice(
          `Join request sent to "${joined.name}" (${joined.joinCode}). Waiting for the project owner to approve.`
        );
      } else {
        setNotice(`Joined project "${joined.name}" (${joined.joinCode})`);
      }
    } catch (err) {
      setError(err.message || 'Could not join project with that code');
    } finally {
      setJoining(false);
    }
  };

  const handleDeleteProject = async (project) => {
    setError('');
    setNotice('');
    try {
      await api.deleteProject(project.id);
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      setNotice(`Deleted project "${project.name}"`);
    } catch (err) {
      setError(err.message || 'Failed to delete project');
    }
  };

  return (
    <main className="page-container">
      <div style={{ marginBottom: '20px' }}>
        <p className="eyebrow">Workspace Overview</p>
        <h1 style={{ margin: '0 0 6px', fontSize: '28px' }}>My Projects</h1>
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>
          Create a new project for your team or enter a join code shared by your team lead.
        </p>
      </div>

      {error && (
        <div className="alert-banner alert-error" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="alert-banner alert-success" role="status">
          {notice}
        </div>
      )}

      <div className="projects-Split">
        <section className="surface-card" aria-labelledby="create-project-heading">
          <h2 id="create-project-heading" style={{ margin: '0 0 12px', fontSize: '18px' }}>
            Create New Project
          </h2>
          <form onSubmit={handleCreateProject}>
            <div className="form-group">
              <label htmlFor="project-name-input">Project Name *</label>
              <input
                id="project-name-input"
                className="form-control"
                type="text"
                required
                maxLength={120}
                placeholder="e.g., Web Development Group 04"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="project-desc-input">Description (optional)</label>
              <input
                id="project-desc-input"
                className="form-control"
                type="text"
                placeholder="Short summary of project goals and deadlines"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
              />
            </div>

            <MagneticButton
              type="submit"
              className="btn btn-primary"
              loading={creating}
              loadingText="Creating…"
            >
              + Create Project
            </MagneticButton>
          </form>
        </section>

        <section className="surface-card" aria-labelledby="join-project-heading">
          <h2 id="join-project-heading" style={{ margin: '0 0 12px', fontSize: '18px' }}>
            Join with Invite Code
          </h2>
          <form onSubmit={handleJoinProject}>
            <div className="form-group">
              <label htmlFor="join-code-input">Project Join Code *</label>
              <input
                id="join-code-input"
                className="form-control"
                type="text"
                required
                placeholder="e.g., TB-A8K2M9"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
              />
            </div>
            <p style={{ margin: '0 0 14px', fontSize: '13px', color: 'var(--text-muted)' }}>
              Enter the unique invite code shared by your project owner to join their board.
            </p>
            <MagneticButton
              type="submit"
              className="btn btn-secondary"
              loading={joining}
              loadingText="Joining…"
            >
              Join with Code →
            </MagneticButton>
          </form>
        </section>
      </div>

      <section aria-labelledby="project-list-heading">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '14px'
          }}
        >
          <h2 id="project-list-heading" style={{ margin: 0, fontSize: '20px' }}>
            Active Projects ({projects.length})
          </h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={loadProjects}>
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <ProjectsSkeleton />
        ) : projects.length === 0 ? (
          <div className="surface-card handoff-reveal" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <h3 style={{ margin: '0 0 8px' }}>Create or join your first project</h3>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              Use the forms above to start a new project board or join an existing team with a code.
            </p>
          </div>
        ) : (
          <div className="projects-grid handoff-reveal">
            {projects.map((p) => {
              const pct =
                p.taskCount > 0 ? Math.round(((p.doneCount || 0) / p.taskCount) * 100) : 0;
              const isPending = p.membershipStatus === 'pending';
              return (
                <article key={p.id} className="project-card">
                  <div>
                    <div className="project-card-header">
                      <h3 style={{ margin: 0, fontSize: '18px' }}>{p.name}</h3>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {isPending ? (
                          <span
                            className="role-badge"
                            style={{ background: 'var(--warning-bg)', color: 'var(--warning)' }}
                          >
                            Pending Approval
                          </span>
                        ) : (
                          <span className={`role-badge ${p.role}`}>{p.role}</span>
                        )}
                        {p.role === 'owner' && p.pendingCount > 0 && (
                          <span
                            className="role-badge"
                            style={{ background: 'var(--warning-bg)', color: 'var(--warning)' }}
                            title="Pending join requests waiting for your approval"
                          >
                            🔔 {p.pendingCount} pending
                          </span>
                        )}
                      </div>
                    </div>
                    {p.description && (
                      <p
                        style={{
                          margin: '8px 0 0',
                          fontSize: '13.5px',
                          color: 'var(--text-muted)'
                        }}
                      >
                        {p.description}
                      </p>
                    )}
                  </div>

                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '12.5px',
                        color: 'var(--text-muted)',
                        marginBottom: '6px'
                      }}
                    >
                      <span>👥 {p.memberCount || 1} members</span>
                      <span>
                        ✓ {p.doneCount || 0}/{p.taskCount || 0} tasks done ({pct}%)
                      </span>
                    </div>
                    <div className="progress-track" aria-label={`Completion ${pct}%`}>
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: '14px',
                        gap: '8px'
                      }}
                    >
                      <span className="join-code-pill" title="Project Join Code">
                        Code: {p.joinCode}
                      </span>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {p.role === 'owner' && (
                          <HoldConfirmButton
                            className="btn btn-danger btn-sm"
                            holdLabel="Hold…"
                            busyLabel="Deleting…"
                            onConfirm={() => handleDeleteProject(p)}
                            title="Press and hold to delete project"
                          >
                            Hold to Delete
                          </HoldConfirmButton>
                        )}
                        {isPending ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled
                            title="Waiting for project owner to approve your join request"
                          >
                            ⏳ Awaiting Owner
                          </button>
                        ) : (
                          <MagneticButton
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => onOpenProject(p)}
                          >
                            Open Board →
                          </MagneticButton>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
