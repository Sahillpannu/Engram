'use client';

import React, { useEffect, useState } from 'react';
import { SectionHeader } from './section-header';

// ─── Shared card style ───────────────────────────────────────────────────────
const CARD: React.CSSProperties = {
  background: '#121212',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 18,
  padding: 36,
  overflow: 'hidden',
  position: 'relative',
  transition: 'border-color 0.25s ease',
};

const LABEL: React.CSSProperties = {
  fontSize: 11,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: '#c9a84c',
  marginBottom: 14,
  fontWeight: 600,
  fontFamily: 'Inter, sans-serif',
  display: 'flex',
  alignItems: 'center',
  gap: 8,
};

const CARD_TITLE: React.CSSProperties = {
  fontSize: 22,
  fontWeight: 700,
  color: '#ffffff',
  lineHeight: 1.2,
  marginBottom: 12,
  letterSpacing: '-0.02em',
  fontFamily: 'Inter, sans-serif',
};

const BODY: React.CSSProperties = {
  fontSize: 15,
  color: 'rgba(255,255,255,0.55)',
  lineHeight: 1.7,
  fontFamily: 'Inter, sans-serif',
};

// ─── Terminal lines ───────────────────────────────────────────────────────────
const TERM_LINES = [
  '> query_knowledge_base("Q2 planning decisions")',
  '✓ 847 vectors searched · 94ms',
  '→ Ship mobile by July 15 · Sarah owns design',
  '→ Budget approved: ₹12L · 3 action items pending',
];

// ─── Email rows ───────────────────────────────────────────────────────────────
const EMAIL_ROWS = [
  { dot: '#ef4444', text: 'Urgent: API rate limit reached', time: '2m ago', urgent: true },
  { dot: '#f59e0b', text: 'Re: Team sync agenda review', time: '14m ago', urgent: false },
  { dot: '#22c55e', text: 'GitHub: 3 pull requests merged', time: '1h ago', urgent: false },
];

// ─── Calendar slots ───────────────────────────────────────────────────────────
const CAL_ROW1 = [null, { t: '10:00', gold: true }, null, null, null];
const CAL_ROW2 = [null, null, { t: '14:30', gold: true }, null, { t: '16:00', gold: true }];
const CAL_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

// ─── Hover helper ─────────────────────────────────────────────────────────────
function hoverCard(e: React.MouseEvent, enter: boolean) {
  (e.currentTarget as HTMLDivElement).style.borderColor = enter
    ? 'rgba(255,255,255,0.18)'
    : 'rgba(255,255,255,0.08)';
}

export function FeaturesBento() {
  const [termLines, setTermLines] = useState<string[]>([]);

  // ── Fixed terminal animation: no duplication ──────────────────────────────
  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      setTermLines((prev) => {
        if (i < TERM_LINES.length) {
          const next = [...prev, TERM_LINES[i]];
          i++;
          return next;
        }
        clearInterval(timer);
        setTimeout(() => setTermLines([]), 2500);
        return prev;
      });
    }, 650);
    return () => clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section id="features" style={{ background: '#0a0a0a', padding: '120px 24px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>

        <SectionHeader
          label="Capabilities"
          title={<>Everything your team<br />does manually, automated.</>}
          subtitle="One instruction. Engram fires across every tool simultaneously."
          align="left"
        />

        {/* ── TOP ROW ──────────────────────────────────────────────────────── */}
        <div
          className="mobile-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gridTemplateRows: 'auto auto',
            gap: 20,
          }}
        >
          {/* Card 1 — Memory (2 cols × 2 rows) - Hero Card with gold atmosphere */}
          <div
            className="mobile-col-span-1"
            style={{
              ...CARD,
              gridColumn: '1 / 3',
              gridRow: '1 / 3',
              padding: 40,
              background: 'linear-gradient(180deg, rgba(201,168,76,0.06) 0%, #121212 40%)',
              borderColor: 'rgba(201,168,76,0.12)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(201,168,76,0.25)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(201,168,76,0.12)';
            }}
          >
            <div style={LABEL}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#c9a84c' }} />
              Memory
            </div>
            <div style={CARD_TITLE}>The brain that never forgets.</div>
            <p style={BODY}>
              Every email, meeting, and conversation embedded into Qdrant. Semantic search
              across your entire history. The longer you use Engram, the smarter it gets.
            </p>

            {/* Terminal window - Professional developer console */}
            <div
              style={{
                marginTop: 36,
                background: '#0a0a0a',
                borderRadius: 12,
                padding: '22px 24px',
                border: '1px solid rgba(255,255,255,0.06)',
                minHeight: 160,
              }}
            >
              {/* Window chrome */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 18,
                  paddingBottom: 14,
                  borderBottom: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <div style={{ display: 'flex', gap: 8 }}>
                  {['#ff5f57', '#febc2e', '#28c840'].map((c, i) => (
                    <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
                  ))}
                </div>
                <span
                  style={{
                    fontSize: 11,
                    color: 'rgba(255,255,255,0.25)',
                    fontFamily: "'JetBrains Mono', monospace",
                    letterSpacing: '0.05em',
                  }}
                >
                  memory.query — bash
                </span>
              </div>

              {/* Lines */}
              {termLines.map((line, i) => (
                <div
                  key={i}
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 13,
                    marginBottom: 6,
                    lineHeight: 1.7,
                    color: line.startsWith('✓')
                      ? '#22c55e'
                      : line.startsWith('→')
                      ? '#c9a84c'
                      : 'rgba(255,255,255,0.7)',
                    letterSpacing: '0.02em',
                  }}
                >
                  {line}
                </div>
              ))}

              {/* Blinking cursor */}
              {termLines.length < TERM_LINES.length && (
                <div
                  style={{
                    display: 'inline-block',
                    width: 8,
                    height: 16,
                    background: '#c9a84c',
                    animation: 'blink 1s step-end infinite',
                    verticalAlign: 'text-bottom',
                    marginTop: 4,
                  }}
                />
              )}
            </div>
          </div>

          {/* Card 2 — Email (col 3, row 1) */}
          <div
            style={{ ...CARD, gridColumn: '3', gridRow: '1' }}
            onMouseEnter={(e) => hoverCard(e, true)}
            onMouseLeave={(e) => hoverCard(e, false)}
          >
            <div style={LABEL}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#c9a84c' }} />
              Email
            </div>
            <div style={{ ...CARD_TITLE, fontSize: 18 }}>Inbox triage, automated.</div>
            <p style={{ ...BODY, fontSize: 14 }}>
              Every email scored by urgency. Replies drafted. Noise filtered.
            </p>

            <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {EMAIL_ROWS.map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: item.urgent ? 'rgba(239,68,68,0.06)' : 'rgba(255,255,255,0.03)',
                    border: item.urgent ? '1px solid rgba(239,68,68,0.15)' : '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <div
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: item.dot,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontSize: 12,
                      color: item.urgent ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.65)',
                      flex: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: item.urgent ? 500 : 400,
                    }}
                  >
                    {item.text}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      color: 'rgba(255,255,255,0.3)',
                      flexShrink: 0,
                      fontFamily: "'JetBrains Mono', monospace",
                    }}
                  >
                    {item.time}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 3 — Calendar (col 3, row 2) */}
          <div
            style={{ ...CARD, gridColumn: '3', gridRow: '2' }}
            onMouseEnter={(e) => hoverCard(e, true)}
            onMouseLeave={(e) => hoverCard(e, false)}
          >
            <div style={LABEL}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#c9a84c' }} />
              Scheduling
            </div>
            <div style={{ ...CARD_TITLE, fontSize: 18 }}>Scheduling without back-and-forth.</div>
            <p style={{ ...BODY, fontSize: 14 }}>
              Paste a thread. Get three time slots. Draft invite ready.
            </p>

            <div style={{ marginTop: 20 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  gap: 6,
                  marginBottom: 8,
                }}
              >
                {CAL_DAYS.map((d) => (
                  <div
                    key={d}
                    style={{
                      fontSize: 9,
                      color: 'rgba(255,255,255,0.35)',
                      textAlign: 'center',
                      letterSpacing: '0.1em',
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 500,
                    }}
                  >
                    {d}
                  </div>
                ))}
              </div>
              {[CAL_ROW1, CAL_ROW2].map((row, ri) => (
                <div
                  key={ri}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, 1fr)',
                    gap: 6,
                    marginBottom: 6,
                  }}
                >
                  {row.map((s, ci) => (
                    <div
                      key={ci}
                      style={{
                        height: 36,
                        borderRadius: 8,
                        background: s?.gold ? '#c9a84c' : 'rgba(255,255,255,0.03)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 10,
                        fontWeight: 700,
                        fontFamily: "'JetBrains Mono', monospace",
                        color: s?.gold ? '#000000' : 'transparent',
                        border: s?.gold
                          ? '1px solid #c9a84c'
                          : '1px solid rgba(255,255,255,0.04)',
                        letterSpacing: '0.02em',
                      }}
                    >
                      {s?.t ?? ''}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── BOTTOM ROW ──────────────────────────────────────────────────────── */}
        <div
          className="mobile-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 20,
            marginTop: 20,
          }}
        >
          {/* Card 5 — Meetings - CI/CD job feel */}
          <div
            style={CARD}
            onMouseEnter={(e) => hoverCard(e, true)}
            onMouseLeave={(e) => hoverCard(e, false)}
          >
            <div style={LABEL}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#c9a84c' }} />
              Meetings
            </div>
            <div style={{ ...CARD_TITLE, fontSize: 20 }}>Zoom ends. Engram acts.</div>
            <p style={BODY}>
              Transcript read, recap written, follow-ups drafted, decisions logged. Before you
              close the tab.
            </p>
            <div
              style={{
                marginTop: 28,
                padding: '18px 20px',
                background: '#0a0a0a',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.06)',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                color: 'rgba(255,255,255,0.5)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 14,
                  paddingBottom: 12,
                  borderBottom: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <span style={{ color: 'rgba(255,255,255,0.7)', letterSpacing: '0.02em' }}>
                  zoom_transcript_921.txt
                </span>
                <span style={{ color: '#22c55e', fontWeight: 500 }}>● completed</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ color: '#22c55e', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 10 }}>✓</span>
                  <span>Summary generated</span>
                </div>
                <div style={{ color: '#22c55e', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 10 }}>✓</span>
                  <span>Action items synced</span>
                </div>
                <div style={{ color: '#22c55e', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 10 }}>✓</span>
                  <span>Tasks created</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 6 — Infrastructure - Cloud infrastructure feel */}
          <div
            style={CARD}
            onMouseEnter={(e) => hoverCard(e, true)}
            onMouseLeave={(e) => hoverCard(e, false)}
          >
            <div style={LABEL}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#c9a84c' }} />
              Infrastructure
            </div>
            <div style={{ ...CARD_TITLE, fontSize: 20 }}>Your data. Isolated. Always.</div>
            <p style={BODY}>
              Every user gets an isolated memory space. Zero data leakage guaranteed.
            </p>

            {/* User containers */}
            <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { init: 'H', initColor: '#c9a84c', email: 'hitesh@engram.ai', status: 'active' },
                { init: 'S', initColor: '#4285f4', email: 'sarah@company.com', status: 'active' },
                { init: 'A', initColor: '#22c55e', email: 'alex@startup.io', status: 'active' },
              ].map((u, i, arr) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '12px 16px',
                    background: '#0a0a0a',
                    borderRadius: 10,
                    border: '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      background: u.initColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 13,
                      fontWeight: 700,
                      color: '#000000',
                      flexShrink: 0,
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    {u.init}
                  </div>
                  <span
                    style={{
                      fontSize: 12,
                      color: 'rgba(255,255,255,0.6)',
                      flex: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontFamily: "'JetBrains Mono', monospace",
                      letterSpacing: '0.02em',
                    }}
                  >
                    {u.email}
                  </span>
                  <span
                    style={{
                      fontSize: 9,
                      color: '#22c55e',
                      background: 'rgba(34,197,94,0.08)',
                      border: '1px solid rgba(34,197,94,0.15)',
                      borderRadius: 100,
                      padding: '3px 10px',
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 500,
                      flexShrink: 0,
                      letterSpacing: '0.05em',
                    }}
                  >
                    isolated
                  </span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 18, textAlign: 'center' }}>
              <span
                style={{
                  fontSize: 10,
                  color: 'rgba(255,255,255,0.3)',
                  letterSpacing: '0.1em',
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                powered by corsair.dev
              </span>
            </div>
          </div>

          {/* Card 4 — Agent */}
          <div
            style={CARD}
            onMouseEnter={(e) => hoverCard(e, true)}
            onMouseLeave={(e) => hoverCard(e, false)}
          >
            <div style={LABEL}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#c9a84c' }} />
              Agent
            </div>
            <div style={{ ...CARD_TITLE, fontSize: 20 }}>One chat. Every tool.</div>
            <p style={BODY}>
              Type a command. Engram executes across Gmail, Calendar, Slack, and Drive
              simultaneously.
            </p>

            {/* Chat mockup */}
            <div
              style={{
                marginTop: 28,
                background: '#0a0a0a',
                borderRadius: 12,
                padding: 18,
                border: '1px solid rgba(255,255,255,0.06)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  color: 'rgba(255,255,255,0.6)',
                  lineHeight: 1.5,
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                Summarize last week&apos;s Zoom calls and draft follow-up emails
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: '#c9a84c',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 500,
                }}
              >
                Running across 4 meetings from Mon–Fri...
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 11,
                  color: 'rgba(255,255,255,0.4)',
                  background: 'rgba(255,255,255,0.03)',
                  borderRadius: 8,
                  padding: '10px 14px',
                  letterSpacing: '0.02em',
                }}
              >
                <div>&gt; fireflies.db.transcripts.search</div>
                <div style={{ marginTop: 4 }}>&gt; gmail.api.drafts.create × 3</div>
              </div>
              <div style={{ fontSize: 12, color: '#22c55e', fontFamily: 'Inter, sans-serif', fontWeight: 500 }}>
                ✓ Done. 3 draft emails created. 2 follow-ups flagged.
              </div>

              {/* Fake input bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 8,
                  padding: '10px 14px',
                  marginTop: 4,
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    color: 'rgba(255,255,255,0.25)',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  Ask Engram anything...
                </span>
                <span
                  style={{
                    fontSize: 11,
                    color: 'rgba(255,255,255,0.2)',
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                >
                  ⏎
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @media (max-width: 768px) {
          .mobile-grid {
            grid-template-columns: 1fr !important;
            grid-template-rows: auto !important;
          }
          .mobile-col-span-1 {
            grid-column: 1 / -1 !important;
            grid-row: auto !important;
          }
        }
      `}</style>
    </section>
  );
}

export default FeaturesBento;
