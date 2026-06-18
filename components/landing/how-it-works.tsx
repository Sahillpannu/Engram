'use client';

import React from 'react';
import { SectionHeader } from './section-header';

const STEPS = [
  {
    num: '01',
    icon: '⚡',
    title: 'Signal Arrives',
    body: 'Email, calendar event, or Zoom meeting ends.',
    active: false,
  },
  {
    num: '02',
    icon: '🗄',
    title: 'Ingested & Embedded',
    body: 'Chunked into 500-token segments. Embedded via text-embedding-3-small. Stored in Qdrant.',
    active: false,
  },
  {
    num: '03',
    icon: '💬',
    title: 'You Ask',
    body: 'Natural language instruction. No commands. No forms.',
    active: true,
  },
  {
    num: '04',
    icon: '🔍',
    title: 'Memory + APIs Searched',
    body: 'Semantic search across all your history + live API calls simultaneously.',
    active: false,
  },
  {
    num: '05',
    icon: '✓',
    title: 'Action Taken',
    body: "Draft sent. Event created. Notion page saved. You're done.",
    active: false,
  },
];

const CARD: React.CSSProperties = {
  background: 'rgba(255,255,255,0.025)',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: 20,
  padding: 32,
  flex: 1,
  position: 'relative',
  transition: 'border-color 0.2s ease',
};

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      style={{
        background: '#0b0b0f',
        padding: '120px 24px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <SectionHeader
          label="The Engine"
          title={<>Every input.<br />Processed in real-time.</>}
          subtitle="Signal in. Memory grows. Actions fire."
          align="left"
        />

        {/* Stepper — 5 cards in a row with arrow connectors */}
        <div
          className="stepper-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 16,
            alignItems: 'stretch',
          }}
        >
          {STEPS.map((step, idx) => {
            const isLast = idx === STEPS.length - 1;
            return (
              <div key={step.num} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {/* Number pill above card */}
                <div
                  style={{
                    display: 'inline-flex',
                    width: 'fit-content',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 6,
                    padding: '3px 10px',
                    fontSize: 11,
                    fontFamily: "'SF Mono','Fira Code','JetBrains Mono',monospace",
                    color: 'rgba(255,255,255,0.3)',
                  }}
                >
                  {step.num}
                </div>

                {/* Card */}
                <div
                  style={{
                    ...CARD,
                    background: step.active ? 'rgba(201,168,76,0.05)' : 'rgba(255,255,255,0.025)',
                    borderColor: step.active
                      ? 'rgba(201,168,76,0.35)'
                      : 'rgba(255,255,255,0.07)',
                  }}
                  onMouseEnter={(e) => {
                    if (!step.active)
                      (e.currentTarget as HTMLDivElement).style.borderColor =
                        'rgba(255,255,255,0.15)';
                  }}
                  onMouseLeave={(e) => {
                    if (!step.active)
                      (e.currentTarget as HTMLDivElement).style.borderColor =
                        'rgba(255,255,255,0.07)';
                  }}
                >
                  {/* Arrow connector to next card */}
                  {!isLast && (
                    <div
                      className="stepper-arrow"
                      style={{
                        position: 'absolute',
                        right: -20,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: 'rgba(255,255,255,0.15)',
                        fontSize: 16,
                        zIndex: 2,
                        pointerEvents: 'none',
                      }}
                    >
                      →
                    </div>
                  )}

                  {/* Icon circle */}
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: step.active
                        ? 'rgba(201,168,76,0.12)'
                        : 'rgba(255,255,255,0.04)',
                      border: step.active
                        ? '1px solid rgba(201,168,76,0.3)'
                        : '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 16,
                      marginBottom: 16,
                    }}
                  >
                    {step.icon}
                  </div>

                  {/* Title */}
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: step.active ? '#c9a84c' : '#fff',
                      marginBottom: 8,
                      letterSpacing: '-0.01em',
                      fontFamily: 'Inter, sans-serif',
                      lineHeight: 1.3,
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: 2,
                    }}
                  >
                    {step.title}
                    {step.active && (
                      <span style={{ animation: 'blink 1s step-end infinite' }}>|</span>
                    )}
                  </div>

                  {/* Body */}
                  <div
                    style={{
                      fontSize: 13,
                      color: 'rgba(255,255,255,0.4)',
                      lineHeight: 1.65,
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    {step.body}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @media (max-width: 768px) {
          .stepper-grid {
            grid-template-columns: 1fr !important;
          }
          .stepper-arrow {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
}

export default HowItWorks;
