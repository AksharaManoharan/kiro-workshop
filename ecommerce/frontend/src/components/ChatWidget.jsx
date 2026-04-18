import React, { useState, useRef, useEffect } from 'react';

const CHATBOT_URL = 'http://localhost:8000/chat';

const styles = {
  floatBtn: {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    background: '#e94560',
    color: 'white',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  panel: {
    position: 'fixed',
    bottom: '90px',
    right: '24px',
    width: '360px',
    height: '480px',
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 1000,
    overflow: 'hidden',
    fontFamily: 'inherit',
  },
  header: {
    background: '#1a1a2e',
    color: 'white',
    padding: '0.9rem 1.2rem',
    fontWeight: 700,
    fontSize: '1rem',
    flexShrink: 0,
  },
  messageList: {
    flex: 1,
    overflowY: 'auto',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.6rem',
  },
  userMsg: {
    alignSelf: 'flex-end',
    background: '#1a1a2e',
    color: 'white',
    borderRadius: '12px',
    padding: '0.5rem 0.9rem',
    maxWidth: '80%',
    fontSize: '0.9rem',
    wordBreak: 'break-word',
  },
  assistantMsg: {
    alignSelf: 'flex-start',
    background: '#f0f0f0',
    color: '#222',
    borderRadius: '12px',
    padding: '0.5rem 0.9rem',
    maxWidth: '80%',
    fontSize: '0.9rem',
    wordBreak: 'break-word',
  },
  loadingMsg: {
    alignSelf: 'flex-start',
    background: '#e0e0e0',
    color: '#888',
    borderRadius: '12px',
    padding: '0.5rem 0.9rem',
    fontSize: '0.9rem',
  },
  inputRow: {
    display: 'flex',
    borderTop: '1px solid #eee',
    padding: '0.6rem',
    gap: '0.5rem',
    flexShrink: 0,
  },
  textarea: {
    flex: 1,
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '0.5rem 0.7rem',
    fontSize: '0.9rem',
    resize: 'none',
    fontFamily: 'inherit',
    outline: 'none',
    lineHeight: 1.4,
  },
  sendBtn: {
    background: '#e94560',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    padding: '0 1rem',
    fontWeight: 600,
    fontSize: '0.9rem',
    cursor: 'pointer',
    flexShrink: 0,
  },
  sendBtnDisabled: {
    background: '#ccc',
    cursor: 'not-allowed',
  },
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', text }]);
    setLoading(true);

    try {
      const res = await fetch(CHATBOT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, session_id: sessionId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages(prev => [...prev, { role: 'assistant', text: data.error || 'Something went wrong.' }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', text: data.reply }]);
        setSessionId(data.session_id);
        window.dispatchEvent(new CustomEvent('cart-updated'));
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Could not reach the assistant. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {open && (
        <div style={styles.panel}>
          <div style={styles.header}>🛍️ Shopping Assistant</div>
          <div style={styles.messageList}>
            {messages.map((msg, i) => (
              <div key={i} style={msg.role === 'user' ? styles.userMsg : styles.assistantMsg}>
                {msg.text}
              </div>
            ))}
            {loading && <div style={styles.loadingMsg}>...</div>}
            <div ref={bottomRef} />
          </div>
          <div style={styles.inputRow}>
            <textarea
              rows={1}
              style={styles.textarea}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about products or your cart..."
              disabled={loading}
            />
            <button
              style={{ ...styles.sendBtn, ...(loading ? styles.sendBtnDisabled : {}) }}
              onClick={sendMessage}
              disabled={loading}
            >
              Send
            </button>
          </div>
        </div>
      )}
      <button style={styles.floatBtn} onClick={() => setOpen(o => !o)} aria-label="Toggle chat">
        {open ? '✕' : '💬'}
      </button>
    </>
  );
}
