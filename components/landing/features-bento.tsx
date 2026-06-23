'use client';

import React, { useEffect, useState } from 'react';
import { SectionHeader } from './section-header';

// ─── Shared card style ───────────────────────────────────────────────────────
const CARD: React.CSSProperties = {
  background: 'var(--landing-card, #fffdf9)',
  border: '1px solid var(--landing-border, #e8dccb)',
  borderRadius: 24,
  padding: 36,
  overflow: 'hidden',
  position: 'relative',
  transition: 'border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease',
  boxShadow: 'var(--landing-shadow, 0 30px 80px rgba(90,55,20,0.12))',
};

const LABEL: React.CSSProperties = {
  fontSize: 11,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: 'var(--landing-accent, #d97706)',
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
  color: 'var(--landing-text, #2b2118)',
  lineHeight: 1.2,
  marginBottom: 12,
  letterSpacing: '-0.02em',
  fontFamily: 'Inter, sans-serif',
};

const BODY: React.CSSProperties = {
  fontSize: 15,
  color: 'var(--landing-text-secondary, #6b5b4b)',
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
  const el = e.currentTarget as HTMLDivElement;
  el.style.borderColor = enter
    ? 'rgba(217,119,6,0.35)'
    : 'var(--landing-border, #e8dccb)';
  el.style.boxShadow = enter
    ? '0 40px 90px rgba(90,55,20,0.15)'
    : 'var(--landing-shadow, 0 30px 80px rgba(90,55,20,0.12))';
  if (enter) el.style.transform = 'translateY(-4px)';
  else el.style.transform = 'translateY(0)';
}

export function FeaturesBento() {
  // Preload first line so the terminal is never empty
  const [termLines, setTermLines] = useState<string[]>([TERM_LINES[0]]);

  // ── Terminal animation: always has at least one visible line ──────────────
  useEffect(() => {
    let i = 1; // start from index 1 — index 0 is in the initial state
    const timer = setInterval(() => {
      setTermLines((prev) => {
        if (i < TERM_LINES.length) {
          const next = [...prev, TERM_LINES[i]];
          i++;
          return next;
        }
        clearInterval(timer);
        // Wait ~2x the interval, then restart from the first line (never empty)
        setTimeout(() => {
          setTermLines([TERM_LINES[0]]);
          i = 1;
        }, 2200);
        return prev;
      });
    }, 650);
    return () => clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section id="features" style={{ background: 'var(--landing-bg-alt, #f3ece3)', padding: '120px 24px' }}>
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
          {/* Card 1 — Memory (2 cols × 2 rows) - Hero Card with amber atmosphere */}
          <div
            className="mobile-col-span-1"
            style={{
              ...CARD,
              gridColumn: '1 / 3',
              gridRow: '1 / 3',
              padding: 40,
              background: 'linear-gradient(180deg, rgba(217,119,6,0.08) 0%, rgba(217,119,6,0.02) 30%, var(--landing-card, #fffdf9) 60%)',
              borderColor: 'rgba(217,119,6,0.2)',
              boxShadow: '0 0 0 1px rgba(217,119,6,0.08), var(--landing-shadow, 0 30px 80px rgba(90,55,20,0.15))',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(217,119,6,0.35)';
              (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 0 1px rgba(217,119,6,0.12), 0 40px 90px rgba(90,55,20,0.2)';
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(217,119,6,0.2)';
              (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 0 1px rgba(217,119,6,0.08), var(--landing-shadow, 0 30px 80px rgba(90,55,20,0.15))';
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
            }}
          >
            <div style={LABEL}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#d97706', boxShadow: '0 0 0 6px rgba(217,119,6,0.12)' }} />
              Memory
            </div>
            <div style={CARD_TITLE}>The brain that never forgets.</div>
            <p style={BODY}>
              Every email, meeting, and conversation embedded into Qdrant. Semantic search
              across your entire history. The longer you use Engram, the smarter it gets.
            </p>

            {/* Terminal window - Code block on warm paper */}
            <div
              style={{
                marginTop: 36,
                background: 'var(--landing-bg-alt, #f3ece3)',
                borderRadius: 16,
                padding: '22px 24px',
                border: '1px solid var(--landing-border, #e8dccb)',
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
                  borderBottom: '1px solid var(--landing-border, #e8dccb)',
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
                    color: 'var(--landing-text-muted, #9b8a7a)',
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
                      ? 'var(--landing-accent, #d97706)'
                      : 'var(--landing-text, #2b2118)',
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
                    background: 'var(--landing-accent, #d97706)',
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
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#d97706', boxShadow: '0 0 0 6px rgba(217,119,6,0.12)' }} />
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
                    background: item.urgent ? 'rgba(239,68,68,0.05)' : 'var(--landing-bg-alt, #f3ece3)',
                    border: item.urgent ? '1px solid rgba(239,68,68,0.15)' : '1px solid var(--landing-border-soft, rgba(160,110,60,0.15))',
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
                      color: item.urgent ? 'var(--landing-text, #2b2118)' : 'var(--landing-text-secondary, #6b5b4b)',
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
                      color: 'var(--landing-text-muted, #9b8a7a)',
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
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#d97706', boxShadow: '0 0 0 6px rgba(217,119,6,0.12)' }} />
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
                      color: 'var(--landing-text-muted, #9b8a7a)',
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
                        background: s?.gold ? '#d97706' : 'var(--landing-bg-alt, #f3ece3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 10,
                        fontWeight: 700,
                        fontFamily: "'JetBrains Mono', monospace",
                        color: s?.gold ? '#ffffff' : 'transparent',
                        border: s?.gold
                          ? '1px solid #d97706'
                          : '1px solid var(--landing-border-soft, rgba(160,110,60,0.15))',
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
          {/* Card 5 — Meetings - activity log pattern */}
          <div
            style={CARD}
            onMouseEnter={(e) => hoverCard(e, true)}
            onMouseLeave={(e) => hoverCard(e, false)}
          >
            <div style={LABEL}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#d97706', boxShadow: '0 0 0 6px rgba(217,119,6,0.12)' }} />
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
                padding: '16px 18px',
                background: 'var(--landing-bg-alt, #f3ece3)',
                borderRadius: 16,
                border: '1px solid var(--landing-border, #e8dccb)',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 14,
                  paddingBottom: 12,
                  borderBottom: '1px solid var(--landing-border, #e8dccb)',
                }}
              >
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: 'var(--landing-text, #2b2118)', letterSpacing: '0.02em', fontWeight: 500 }}>
                  zoom_transcript_921.txt
                </span>
                <span style={{ fontSize: 10, color: '#22c55e', fontFamily: "'JetBrains Mono', monospace", fontWeight: 500 }}>● completed</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { label: 'Summary generated', pill: 'done', time: '12s ago' },
                  { label: 'Action items synced', pill: 'synced', time: '1m ago' },
                  { label: 'Tasks created', pill: 'created', time: '2m ago' },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    {/* Icon chip */}
                    <div
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 6,
                        background: 'rgba(34,197,94,0.1)',
                        border: '1px solid rgba(34,197,94,0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ fontSize: 10, color: '#22c55e' }}>✓</span>
                    </div>
                    {/* Action label */}
                    <span
                      style={{
                        flex: 1,
                        fontSize: 12,
                        fontFamily: "'JetBrains Mono', monospace",
                        color: 'var(--landing-text, #2b2118)',
                      }}
                    >
                      {item.label}
                    </span>
                    {/* Status pill */}
                    <span
                      style={{
                        fontSize: 9,
                        color: '#22c55e',
                        background: 'rgba(34,197,94,0.08)',
                        border: '1px solid rgba(34,197,94,0.15)',
                        borderRadius: 100,
                        padding: '2px 8px',
                        fontFamily: "'JetBrains Mono', monospace",
                        fontWeight: 500,
                        flexShrink: 0,
                      }}
                    >
                      {item.pill}
                    </span>
                    {/* Timestamp */}
                    <span
                      style={{
                        fontSize: 9,
                        color: 'var(--landing-text-muted, #9b8a7a)',
                        fontFamily: "'JetBrains Mono', monospace",
                        flexShrink: 0,
                        minWidth: 42,
                        textAlign: 'right',
                      }}
                    >
                      {item.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 6 — Infrastructure - avatar grid */}
          <div
            style={CARD}
            onMouseEnter={(e) => hoverCard(e, true)}
            onMouseLeave={(e) => hoverCard(e, false)}
          >
            <div style={LABEL}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#d97706', boxShadow: '0 0 0 6px rgba(217,119,6,0.12)' }} />
              Infrastructure
            </div>
            <div style={{ ...CARD_TITLE, fontSize: 20 }}>Your data. Isolated. Always.</div>
            <p style={BODY}>
              Every user gets an isolated memory space. Zero data leakage guaranteed.
            </p>

            {/* Avatar grid */}
            <div
              style={{
                marginTop: 28,
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 12,
              }}
            >
              {[
                { init: 'H', color: '#d97706' },
                { init: 'S', color: '#4285f4' },
                { init: 'A', color: '#22c55e' },
              ].map((u) => (
                <div
                  key={u.init}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                    padding: '16px 12px',
                    background: 'var(--landing-bg-alt, #f3ece3)',
                    borderRadius: 14,
                    border: '1px solid var(--landing-border-soft, rgba(160,110,60,0.15))',
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background: u.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 15,
                      fontWeight: 700,
                      color: '#ffffff',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    {u.init}
                  </div>
                  <span
                    style={{
                      fontSize: 9,
                      color: '#22c55e',
                      background: 'rgba(34,197,94,0.08)',
                      border: '1px solid rgba(34,197,94,0.15)',
                      borderRadius: 100,
                      padding: '2px 8px',
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 500,
                    }}
                  >
                    isolated
                  </span>
                </div>
              ))}
              {/* Placeholder cell */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                  padding: '16px 12px',
                  borderRadius: 14,
                  border: '1px dashed var(--landing-border-soft, rgba(160,110,60,0.25))',
                  background: 'transparent',
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    border: '1px dashed var(--landing-border, #e8dccb)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: 15,
                    fontWeight: 500,
                    color: 'var(--landing-text-muted, #9b8a7a)',
                  }}
                >
                  +
                </div>
                <span
                  style={{
                    fontSize: 9,
                    color: 'var(--landing-text-muted, #9b8a7a)',
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                >
                  connect
                </span>
              </div>
            </div>

            <div style={{ marginTop: 18, textAlign: 'center' }}>
              <span
                style={{
                  fontSize: 10,
                  color: 'var(--landing-text-muted, #9b8a7a)',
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
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#d97706', boxShadow: '0 0 0 6px rgba(217,119,6,0.12)' }} />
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
                background: 'var(--landing-bg-alt, #f3ece3)',
                borderRadius: 16,
                padding: 18,
                border: '1px solid var(--landing-border, #e8dccb)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  color: 'var(--landing-text, #2b2118)',
                  lineHeight: 1.5,
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                Summarize last week&apos;s Zoom calls and draft follow-up emails
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--landing-accent, #d97706)',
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
                  color: 'var(--landing-text-secondary, #6b5b4b)',
                  background: 'var(--landing-card, #fffdf9)',
                  borderRadius: 8,
                  padding: '10px 14px',
                  letterSpacing: '0.02em',
                  border: '1px solid var(--landing-border-soft, rgba(160,110,60,0.15))',
                }}
              >
                <div>&gt; fireflies.db.transcripts.search</div>
                <div style={{ marginTop: 4 }}>&gt; gmail.api.drafts.create × 3</div>
              </div>
              {/* Activity log at bottom */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  padding: '10px 12px',
                  background: 'var(--landing-card, #fffdf9)',
                  borderRadius: 8,
                  border: '1px solid var(--landing-border-soft, rgba(160,110,60,0.15))',
                }}
              >
                {[
                  { label: '3 draft emails created', pill: 'sent', time: 'now' },
                  { label: '2 follow-ups flagged', pill: 'flagged', time: 'now' },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <div
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 5,
                        background: 'rgba(34,197,94,0.1)',
                        border: '1px solid rgba(34,197,94,0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ fontSize: 9, color: '#22c55e' }}>✓</span>
                    </div>
                    <span
                      style={{
                        flex: 1,
                        fontSize: 11,
                        fontFamily: "'JetBrains Mono', monospace",
                        color: 'var(--landing-text, #2b2118)',
                      }}
                    >
                      {item.label}
                    </span>
                    <span
                      style={{
                        fontSize: 8,
                        color: item.pill === 'sent' ? '#22c55e' : '#f59e0b',
                        background: item.pill === 'sent' ? 'rgba(34,197,94,0.08)' : 'rgba(245,158,11,0.08)',
                        border: item.pill === 'sent' ? '1px solid rgba(34,197,94,0.15)' : '1px solid rgba(245,158,11,0.15)',
                        borderRadius: 100,
                        padding: '1px 6px',
                        fontFamily: "'JetBrains Mono', monospace",
                        fontWeight: 500,
                      }}
                    >
                      {item.pill}
                    </span>
                    <span
                      style={{
                        fontSize: 8,
                        color: 'var(--landing-text-muted, #9b8a7a)',
                        fontFamily: "'JetBrains Mono', monospace",
                      }}
                    >
                      {item.time}
                    </span>
                  </div>
                ))}
              </div>

              {/* Fake input bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'var(--landing-card, #fffdf9)',
                  border: '1px solid var(--landing-border, #e8dccb)',
                  borderRadius: 8,
                  padding: '10px 14px',
                  marginTop: 4,
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    color: 'var(--landing-text-muted, #9b8a7a)',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  Ask Engram anything...
                </span>
                <span
                  style={{
                    fontSize: 11,
                    color: 'var(--landing-text-muted, #9b8a7a)',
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
