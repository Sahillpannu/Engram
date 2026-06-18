'use client';

import React, { useEffect, useState } from 'react';
import { SectionHeader } from './section-header';

// ─── Shared card style ───────────────────────────────────────────────────────
const CARD: React.CSSProperties = {
  background: 'rgba(255,255,255,0.025)',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: 20,
  padding: 32,
  overflow: 'hidden',
  position: 'relative',
  transition: 'border-color 0.2s ease',
};

const LABEL: React.CSSProperties = {
  fontSize: 11,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: '#c9a84c',
  marginBottom: 12,
  fontWeight: 500,
  fontFamily: 'Inter, sans-serif',
  display: 'flex',
  alignItems: 'center',
  gap: 6,
};

const CARD_TITLE: React.CSSProperties = {
  fontSize: 22,
  fontWeight: 600,
  color: '#ffffff',
  lineHeight: 1.2,
  marginBottom: 12,
  letterSpacing: '-0.02em',
  fontFamily: 'Inter, sans-serif',
};

const BODY: React.CSSProperties = {
  fontSize: 15,
  color: 'rgba(255,255,255,0.5)',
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
  { dot: '#ef4444', text: 'Urgent: API rate limit reached', time: '2m ago' },
  { dot: '#f59e0b', text: 'Re: Team sync agenda review', time: '14m ago' },
  { dot: '#22c55e', text: 'GitHub: 3 pull requests merged', time: '1h ago' },
];

// ─── Calendar slots ───────────────────────────────────────────────────────────
const CAL_ROW1 = [null, { t: '10:00', gold: true }, null, null, null];
const CAL_ROW2 = [null, null, { t: '14:30', gold: true }, null, { t: '16:00', gold: true }];
const CAL_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

// ─── Hover helper ─────────────────────────────────────────────────────────────
function hoverCard(e: React.MouseEvent, enter: boolean) {
  (e.currentTarget as HTMLDivElement).style.borderColor = enter
    ? 'rgba(255,255,255,0.15)'
    : 'rgba(255,255,255,0.07)';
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
    <section id="features" style={{ background: '#0b0b0f', padding: '120px 24px' }}>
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
          {/* Card 1 — Memory (2 cols × 2 rows) */}
          <div
            className="mobile-col-span-1"
            style={{ ...CARD, gridColumn: '1 / 3', gridRow: '1 / 3', padding: 40 }}
            onMouseEnter={(e) => hoverCard(e, true)}
            onMouseLeave={(e) => hoverCard(e, false)}
          >
            <div style={LABEL}>🧠 MEMORY</div>
            <div style={CARD_TITLE}>The brain that never forgets.</div>
            <p style={BODY}>
              Every email, meeting, and conversation embedded into Qdrant. Semantic search
              across your entire history. The longer you use Engram, the smarter it gets.
            </p>

            {/* Terminal window */}
            <div
              style={{
                marginTop: 32,
                background: 'rgba(0,0,0,0.55)',
                borderRadius: 14,
                padding: '20px 24px',
                border: '1px solid rgba(255,255,255,0.06)',
                minHeight: 150,
              }}
            >
              {/* Window chrome */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 16,
                }}
              >
                <div style={{ display: 'flex', gap: 6 }}>
                  {['#ff5f57', '#febc2e', '#28c840'].map((c, i) => (
                    <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
                  ))}
                </div>
                <span
                  style={{
                    fontSize: 11,
                    color: 'rgba(255,255,255,0.2)',
                    fontFamily: "'SF Mono','Fira Code',monospace",
                  }}
                >
                  memory.query
                </span>
              </div>

              {/* Lines */}
              {termLines.map((line, i) => (
                <div
                  key={i}
                  style={{
                    fontFamily: "'SF Mono','Fira Code','JetBrains Mono',monospace",
                    fontSize: 13,
                    marginBottom: 5,
                    lineHeight: 1.6,
                    color: line.startsWith('✓')
                      ? '#22c55e'
                      : line.startsWith('→')
                      ? '#c9a84c'
                      : 'rgba(255,255,255,0.6)',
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
                    width: 7,
                    height: 14,
                    background: '#c9a84c',
                    animation: 'blink 1s step-end infinite',
                    verticalAlign: 'text-bottom',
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
            <div style={LABEL}>✉ EMAIL</div>
            <div style={{ ...CARD_TITLE, fontSize: 18 }}>Inbox triage, automated.</div>
            <p style={{ ...BODY, fontSize: 14 }}>
              Every email scored by urgency. Replies drafted. Noise filtered.
            </p>

            <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {EMAIL_ROWS.map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 14px',
                    borderRadius: 10,
                    borderLeft: `2px solid ${item.dot}`,
                    paddingLeft: 12,
                    background: 'rgba(255,255,255,0.02)',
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
                      color: 'rgba(255,255,255,0.7)',
                      flex: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    {item.text}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      color: 'rgba(255,255,255,0.25)',
                      flexShrink: 0,
                      fontFamily: 'Inter, sans-serif',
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
            <div style={LABEL}>📅 SCHEDULING</div>
            <div style={{ ...CARD_TITLE, fontSize: 18 }}>Scheduling without back-and-forth.</div>
            <p style={{ ...BODY, fontSize: 14 }}>
              Paste a thread. Get three time slots. Draft invite ready.
            </p>

            <div style={{ marginTop: 18 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  gap: 5,
                  marginBottom: 5,
                }}
              >
                {CAL_DAYS.map((d) => (
                  <div
                    key={d}
                    style={{
                      fontSize: 9,
                      color: 'rgba(255,255,255,0.3)',
                      textAlign: 'center',
                      letterSpacing: '0.08em',
                      fontFamily: 'Inter, sans-serif',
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
                    gap: 5,
                    marginBottom: 5,
                  }}
                >
                  {row.map((s, ci) => (
                    <div
                      key={ci}
                      style={{
                        height: 40,
                        borderRadius: 8,
                        background: s?.gold ? '#c9a84c' : 'rgba(255,255,255,0.04)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 11,
                        fontWeight: 700,
                        fontFamily: 'Inter, sans-serif',
                        color: s?.gold ? '#000' : 'transparent',
                        border: s?.gold
                          ? '1px solid #c9a84c'
                          : '1px solid rgba(255,255,255,0.05)',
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
          {/* Card 5 — Meetings */}
          <div
            style={CARD}
            onMouseEnter={(e) => hoverCard(e, true)}
            onMouseLeave={(e) => hoverCard(e, false)}
          >
            <div style={LABEL}>▶ MEETINGS</div>
            <div style={{ ...CARD_TITLE, fontSize: 20 }}>Zoom ends. Engram acts.</div>
            <p style={BODY}>
              Transcript read, recap written, follow-ups drafted, decisions logged. Before you
              close the tab.
            </p>
            <div
              style={{
                marginTop: 24,
                padding: '14px 16px',
                background: 'rgba(0,0,0,0.4)',
                borderRadius: 10,
                fontFamily: "'SF Mono','Fira Code',monospace",
                fontSize: 12,
                color: 'rgba(255,255,255,0.4)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 10,
                  paddingBottom: 10,
                  borderBottom: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <span>zoom_transcript_921.txt</span>
                <span style={{ color: '#22c55e' }}>● processed</span>
              </div>
              <div style={{ color: '#22c55e', marginBottom: 4 }}>✓ Recap sent to #product-team</div>
              <div style={{ color: '#22c55e' }}>+ 2 action items synced to Notion</div>
            </div>
          </div>

          {/* Card 6 — Infrastructure */}
          <div
            style={CARD}
            onMouseEnter={(e) => hoverCard(e, true)}
            onMouseLeave={(e) => hoverCard(e, false)}
          >
            <div style={LABEL}>⬡ INFRASTRUCTURE</div>
            <div style={{ ...CARD_TITLE, fontSize: 20 }}>Your data. Isolated. Always.</div>
            <p style={BODY}>Every user gets their own Corsair tenant. Zero data leakage guaranteed.</p>

            {/* User rows */}
            <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column' }}>
              {[
                { init: 'H', initColor: '#c9a84c', email: 'hitesh@engram.ai' },
                { init: 'S', initColor: '#4285f4', email: 'sarah@company.com' },
                { init: 'A', initColor: '#22c55e', email: 'alex@startup.io' },
              ].map((u, i, arr) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 0',
                    borderBottom:
                      i < arr.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                  }}
                >
                  <div
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      background: u.initColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#050508',
                      flexShrink: 0,
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    {u.init}
                  </div>
                  <span
                    style={{
                      fontSize: 13,
                      color: 'rgba(255,255,255,0.6)',
                      flex: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    {u.email}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      color: '#22c55e',
                      background: 'rgba(34,197,94,0.1)',
                      border: '1px solid rgba(34,197,94,0.2)',
                      borderRadius: 100,
                      padding: '2px 8px',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 500,
                      flexShrink: 0,
                    }}
                  >
                    isolated
                  </span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 16, textAlign: 'center' }}>
              <span
                style={{
                  fontSize: 11,
                  color: '#c9a84c',
                  letterSpacing: '0.08em',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                ● powered by corsair.dev
              </span>
            </div>
          </div>

          {/* Card 4 — Agent */}
          <div
            style={CARD}
            onMouseEnter={(e) => hoverCard(e, true)}
            onMouseLeave={(e) => hoverCard(e, false)}
          >
            <div style={LABEL}>⌘ AGENT</div>
            <div style={{ ...CARD_TITLE, fontSize: 20 }}>One chat. Every tool.</div>
            <p style={BODY}>
              Type a command. Engram executes across Gmail, Calendar, Slack, and Drive
              simultaneously.
            </p>

            {/* Chat mockup */}
            <div
              style={{
                marginTop: 24,
                background: 'rgba(0,0,0,0.4)',
                borderRadius: 12,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  color: 'rgba(255,255,255,0.5)',
                  lineHeight: 1.5,
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                Summarize last week&apos;s Zoom calls and draft follow-up emails
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: '#c9a84c',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                Running across 4 meetings from Mon–Fri...
              </div>
              <div
                style={{
                  fontFamily: "'SF Mono','Fira Code',monospace",
                  fontSize: 11,
                  color: 'rgba(255,255,255,0.35)',
                  background: 'rgba(0,0,0,0.3)',
                  borderRadius: 8,
                  padding: '8px 12px',
                }}
              >
                <div>&gt; fireflies.db.transcripts.search</div>
                <div style={{ marginTop: 3 }}>&gt; gmail.api.drafts.create × 3</div>
              </div>
              <div style={{ fontSize: 13, color: '#22c55e', fontFamily: 'Inter, sans-serif' }}>
                ✓ Done. 3 draft emails created. 2 follow-ups flagged.
              </div>

              {/* Fake input bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 8,
                  padding: '10px 14px',
                  marginTop: 4,
                }}
              >
                <span
                  style={{
                    fontSize: 12,
                    color: 'rgba(255,255,255,0.2)',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  Ask Engram anything...
                </span>
                <span
                  style={{
                    fontSize: 12,
                    color: 'rgba(255,255,255,0.2)',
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
