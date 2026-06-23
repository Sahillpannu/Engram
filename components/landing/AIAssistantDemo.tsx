'use client';

import { useEffect, useState } from 'react';
import { Sparkles, Send, Maximize2, MoreHorizontal } from 'lucide-react';

const FEATURES = ['Draft emails', 'Summarize meetings', 'Retrieve memories', 'Plan your day'];

const MESSAGES = [
  {
    role: 'user' as const,
    text: 'Draft a follow-up to Sarah about the investor deck and find time for a review call this week.',
  },
  {
    role: 'assistant' as const,
    text: "I found your thread with Sarah from Tuesday. Here's a draft reply — I also found a 30-min slot Wednesday at 2 PM.",
  },
];

export function AIAssistantDemo() {
  const [shown, setShown] = useState(1);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    if (shown < MESSAGES.length) {
      t = setTimeout(() => {
        setTyping(true);
        setTimeout(() => {
          setTyping(false);
          setShown((s) => s + 1);
        }, 600);
      }, 1200);
    } else {
      t = setTimeout(() => setShown(1), 3500);
    }
    return () => clearTimeout(t);
  }, [shown]);

  return (
    <section className="landing-section">
      <div className="landing-container landing-split">
        <div className="landing-split-copy landing-fade">
          <p className="landing-eyebrow">AI Assistant</p>
          <h2 className="landing-h2">Your personal AI chief of staff.</h2>
          <p className="landing-body" style={{ marginBottom: 0 }}>
            A professional workspace assistant that understands your context — not a generic chatbot.
          </p>
          <div className="landing-feature-grid">
            {FEATURES.map((item) => (
              <div key={item} className="landing-feature-pill">
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="landing-split-visual landing-fade">
          {/* 3D perspective wrapper */}
          <div
            style={{
              perspective: '1200px',
              marginBottom: 16,
            }}
          >
            <div
              style={{
                transform: 'rotateY(-2deg) rotateX(2deg)',
                transformStyle: 'preserve-3d',
                transition: 'transform 0.4s ease',
                boxShadow: '0 40px 80px rgba(90,55,20,0.18), 0 80px 160px rgba(90,55,20,0.1)',
                borderRadius: 24,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'rotateY(-1deg) rotateX(1deg)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'rotateY(-2deg) rotateX(2deg)';
              }}
            >
              <div className="landing-card landing-card--muted landing-chat" style={{ border: '1px solid var(--landing-border, #e8dccb)' }}>
                <div className="landing-card-header landing-card-header--white">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 6,
                        background: '#D97706',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      E
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#2B2118' }}>Engram Assistant</span>
                  </div>
                  <span
                    style={{
                      fontSize: 10,
                      color: '#D97706',
                      background: 'rgba(245,158,11,0.12)',
                      border: '1px solid rgba(217,119,6,0.25)',
                      padding: '2px 8px',
                      borderRadius: 999,
                    }}
                  >
                    Online
                  </span>
                </div>

                <div className="landing-chat-messages">
                  {MESSAGES.slice(0, shown).map((msg, i) => (
                    <div
                      key={i}
                      className={`landing-chat-row ${msg.role === 'user' ? 'landing-chat-row--user' : 'landing-chat-row--assistant'}`}
                    >
                      {msg.role === 'assistant' && (
                        <div className="landing-chat-avatar">
                          <Sparkles size={14} color="#111111" strokeWidth={1.75} />
                        </div>
                      )}
                      <div
                        className={`landing-chat-bubble ${
                          msg.role === 'user' ? 'landing-chat-bubble--user' : 'landing-chat-bubble--assistant'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {typing && (
                    <div className="landing-chat-row landing-chat-row--assistant">
                      <div className="landing-chat-avatar">
                        <Sparkles size={14} color="#111111" strokeWidth={1.75} />
                      </div>
                      <div className="landing-typing-dots">
                        <span className="landing-typing-dot" />
                        <span className="landing-typing-dot" />
                        <span className="landing-typing-dot" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="landing-chat-input-row">
                  <div className="landing-chat-input">
                    <input readOnly placeholder="Ask Engram anything..." />
                    <button type="button" className="landing-chat-send" aria-label="Send">
                      <Send size={14} color="#ffffff" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating toolbar strip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '8px 18px',
                background: 'var(--landing-card, #fffdf9)',
                border: '1px solid var(--landing-border, #e8dccb)',
                borderRadius: 9999,
                boxShadow: '0 8px 24px rgba(90,55,20,0.1)',
              }}
            >
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: '#22c55e',
                  boxShadow: '0 0 0 4px rgba(34,197,94,0.15)',
                }}
              />
              <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--landing-text-secondary, #6b5b4b)', fontFamily: 'Inter, sans-serif' }}>
                2 active tasks
              </span>
              <span style={{ width: 1, height: 12, background: 'var(--landing-border, #e8dccb)' }} />
              <Maximize2 size={12} color="var(--landing-text-muted, #9b8a7a)" strokeWidth={1.75} />
              <MoreHorizontal size={12} color="var(--landing-text-muted, #9b8a7a)" strokeWidth={1.75} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AIAssistantDemo;
