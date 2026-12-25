import React, { useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { MagneticButton } from './MotionControls.jsx';

const QUICK_PROMPTS = [
  'Báo cáo tiến độ hôm nay',
  'Việc nào cần làm gấp?',
  'Đóng góp từng thành viên',
  'Tóm tắt hoạt động gần đây'
];

export function AssistantWidget({ project }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [modeBadge, setModeBadge] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi! I'm your TeamBoard Assistant for "${project.name}". Ask me for a progress report, urgent tasks, or team contribution summary.`
    }
  ]);

  const listRef = useRef(null);

  useEffect(() => {
    setMessages([
      {
        id: `welcome-${project.id}`,
        role: 'assistant',
        text: `Hi! I'm your TeamBoard Assistant for "${project.name}". Ask me for a progress report, urgent tasks, or team contribution summary.`
      }
    ]);
    setModeBadge('');
  }, [project.id, project.name]);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  const sendMessage = async (textToSend) => {
    const cleanText = String(textToSend || '').trim();
    if (!cleanText || sending) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: cleanText };
    const historyForApi = messages
      .filter((m) => m.id !== 'welcome' && !String(m.id).startsWith('welcome-'))
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await api.askAssistant(project.id, {
        message: cleanText,
        history: historyForApi
      });
      setModeBadge(res.mode === 'gemini' ? 'Gemini AI' : 'Live Data');
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: `Sorry, I couldn't fetch project insights right now (${err.message}). Please try again.`
        }
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="assistant-root">
      {open && (
        <section
          className="assistant-panel"
          role="dialog"
          aria-label="TeamBoard Assistant"
        >
          <div className="assistant-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <strong>TeamBoard Assistant</strong>
                {modeBadge && <span className="assistant-mode-pill">{modeBadge}</span>}
              </div>
              <div style={{ fontSize: '11.5px', color: '#cbd5e1' }}>
                Progress reports &amp; priority tasks
              </div>
            </div>
            <button
              type="button"
              className="assistant-close-btn"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
            >
              ✕
            </button>
          </div>

          <div className="assistant-chips" aria-label="Quick prompts">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="assistant-chip"
                disabled={sending}
                onClick={() => sendMessage(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="assistant-messages" ref={listRef} aria-live="polite">
            {messages.map((m) => (
              <div key={m.id} className={`assistant-bubble ${m.role}`}>
                {m.text}
              </div>
            ))}
            {sending && (
              <div className="assistant-bubble assistant" style={{ opacity: 0.75 }}>
                Analyzing live board data…
              </div>
            )}
          </div>

          <form className="assistant-form" onSubmit={handleSubmit}>
            <label htmlFor="assistant-input" className="skip-link">
              Ask TeamBoard Assistant
            </label>
            <input
              id="assistant-input"
              className="form-control"
              type="text"
              placeholder="Ask about progress, deadlines, or tasks…"
              value={input}
              disabled={sending}
              onChange={(e) => setInput(e.target.value)}
            />
            <MagneticButton
              type="submit"
              className="btn btn-primary btn-sm"
              loading={sending}
              loadingText="Thinking…"
              disabled={!input.trim()}
            >
              Send
            </MagneticButton>
          </form>
        </section>
      )}

      <MagneticButton
        type="button"
        className={`assistant-fab toggle-squash ${open ? 'is-toggled' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Toggle TeamBoard Assistant"
      >
        <span aria-hidden="true">✦</span>
        <span>{open ? 'Hide Assistant' : 'Assistant'}</span>
      </MagneticButton>
    </div>
  );
}
