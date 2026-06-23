'use client';

import { useState } from 'react';
import { Search, Mail, Calendar, FileText, Check } from 'lucide-react';

const QUERIES = [
  'What did Rahul say about the investor deck?',
  'When is the product review meeting?',
  "Summarize last week's client emails",
];

const ANSWERS: Record<number, { sources: { icon: typeof Mail; label: string }[]; answer: string }> = {
  0: {
    sources: [
      { icon: Mail, label: 'Gmail' },
      { icon: Calendar, label: 'Meeting notes' },
      { icon: FileText, label: 'Documents' },
    ],
    answer:
      'Rahul suggested delaying the launch by two weeks because the onboarding flow needs more polish before investor demos. He mentioned slides 8 and 12 specifically.',
  },
  1: {
    sources: [
      { icon: Calendar, label: 'Google Calendar' },
      { icon: Mail, label: 'Gmail' },
    ],
    answer:
      'Product review is scheduled for Wednesday at 2:00 PM with the design team. Sarah sent the agenda yesterday.',
  },
  2: {
    sources: [
      { icon: Mail, label: 'Gmail' },
      { icon: FileText, label: 'Documents' },
    ],
    answer:
      'Three client threads need follow-up: Acme proposal (pending signature), Beta Corp onboarding (waiting on docs), and Nova Inc pricing discussion.',
  },
};

const BULLETS = [
  {
    label: 'Semantic search',
    detail: 'Find anything across emails, docs, and meetings using natural language — no keywords needed.',
  },
  {
    label: 'Source citations',
    detail: 'Every answer links back to the exact email, calendar event, or document it came from.',
  },
  {
    label: 'Cross-application understanding',
    detail: 'Engram connects context across Gmail, Calendar, Slack, and Zoom in a single query.',
  },
  {
    label: 'Personalized memory',
    detail: 'Your searches are informed by your past conversations, preferences, and decisions.',
  },
];

export function MemorySearchDemo() {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <section id="features" className="landing-section">
      <div className="landing-container landing-split">
        <div className="landing-split-copy landing-fade">
          <p className="landing-eyebrow">Memory Search</p>
          <h2 className="landing-h2">Remember anything instantly.</h2>
          <p className="landing-body">
            Ask questions the way you naturally think. Engram searches years of emails, meetings, and
            documents in seconds.
          </p>

          {/* Interactive tag chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 24 }}>
            {BULLETS.map((item, i) => (
              <button
                key={item.label}
                onClick={() => setSelected(selected === i ? null : i)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 14px',
                  borderRadius: 9999,
                  border: selected === i
                    ? '1px solid var(--landing-accent, #d97706)'
                    : '1px solid var(--landing-border, #e8dccb)',
                  background: selected === i
                    ? 'rgba(217,119,6,0.08)'
                    : 'var(--landing-card, #fffdf9)',
                  color: selected === i
                    ? 'var(--landing-accent, #d97706)'
                    : 'var(--landing-text-secondary, #6b5b4b)',
                  fontSize: 13,
                  fontWeight: selected === i ? 600 : 400,
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  outline: 'none',
                }}
                onMouseEnter={(e) => {
                  if (selected !== i) {
                    e.currentTarget.style.borderColor = 'rgba(217,119,6,0.25)';
                    e.currentTarget.style.background = 'rgba(217,119,6,0.03)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selected !== i) {
                    e.currentTarget.style.borderColor = 'var(--landing-border, #e8dccb)';
                    e.currentTarget.style.background = 'var(--landing-card, #fffdf9)';
                  }
                }}
              >
                <Check size={12} strokeWidth={2.5} color={selected === i ? '#d97706' : '#c4b4a2'} />
                {item.label}
              </button>
            ))}
          </div>

          {/* Expanded detail card */}
          {selected !== null && (
            <div
              style={{
                marginTop: 16,
                padding: '14px 18px',
                background: 'var(--landing-card, #fffdf9)',
                border: '1px solid var(--landing-border, #e8dccb)',
                borderRadius: 14,
                fontSize: 13,
                lineHeight: 1.6,
                color: 'var(--landing-text-secondary, #6b5b4b)',
                fontFamily: 'Inter, sans-serif',
                boxShadow: 'var(--landing-shadow, 0 30px 80px rgba(90,55,20,0.08))',
              }}
            >
              {BULLETS[selected].detail}
            </div>
          )}
        </div>

        <div className="landing-split-visual landing-fade">
          <div className="landing-card landing-card--muted">
            <div className="landing-search-bar">
              <Search size={16} color="#6B7280" strokeWidth={1.75} />
              <span className="landing-search-input">
                {selected !== null ? QUERIES[selected] : 'Try selecting a search type...'}
              </span>
              <kbd className="landing-kbd">⌘K</kbd>
            </div>

            <div className="landing-card-body--lg" style={{ minHeight: 200 }}>
              {selected !== null && (
                <div>
                  <div>
                    <p className="landing-answer-label">Found in</p>
                    <div className="landing-source-tags">
                      {ANSWERS[selected].sources.map(({ icon: Icon, label }) => (
                        <span key={label} className="landing-source-tag">
                          <Icon size={12} color="#6B7280" strokeWidth={1.75} />
                          {label}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="landing-answer-box" style={{ marginTop: 16 }}>
                    <p className="landing-answer-label">Answer</p>
                    <p className="landing-answer-text">{ANSWERS[selected].answer}</p>
                  </div>
                </div>
              )}

              {selected === null && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2.5rem 0', gap: 12 }}>
                  <Search size={28} color="#C4B4A2" strokeWidth={1.5} />
                  <p style={{ color: '#9B8A7A', fontSize: 14, margin: 0, fontFamily: 'Inter, sans-serif' }}>
                    Select a search type to see results
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MemorySearchDemo;
