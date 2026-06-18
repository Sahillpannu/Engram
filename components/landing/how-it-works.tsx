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
  background: '#121212',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 16,
  padding: 28,
  flex: 1,
  position: 'relative',
  transition: 'border-color 0.25s ease, background 0.25s ease',
};

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      style={{
        background: '#0a0a0a',
        padding: '120px 24px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <SectionHeader
          label="Architecture"
          title={<>How Engram Thinks</>}
          subtitle="Signal in. Memory grows. Intelligence emerges."
          align="left"
        />

        {/* Pipeline visualization */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 40,
            gap: 8,
          }}
        >
          <span
            style={{
              fontSize: 11,
              color: 'rgba(255,255,255,0.35)',
              fontFamily: "'JetBrains Mono', monospace",
              letterSpacing: '0.05em',
            }}
          >
            Signal
          </span>
          <span style={{ color: 'rgba(255,255,255,0.15)' }}>→</span>
          <span
            style={{
              fontSize: 11,
              color: '#c9a84c',
              fontFamily: "'JetBrains Mono', monospace",
              letterSpacing: '0.05em',
              fontWeight: 500,
            }}
          >
            Memory
          </span>
          <span style={{ color: 'rgba(255,255,255,0.15)' }}>→</span>
          <span
            style={{
              fontSize: 11,
              color: '#c9a84c',
              fontFamily: "'JetBrains Mono', monospace",
              letterSpacing: '0.05em',
              fontWeight: 500,
            }}
          >
            Reasoning
          </span>
          <span style={{ color: 'rgba(255,255,255,0.15)' }}>→</span>
          <span
            style={{
              fontSize: 11,
              color: '#c9a84c',
              fontFamily: "'JetBrains Mono', monospace",
              letterSpacing: '0.05em',
              fontWeight: 500,
            }}
          >
            Action
          </span>
        </div>

        {/* Stepper — 5 cards in a row with connector lines */}
        <div
          className="stepper-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 0,
            alignItems: 'stretch',
          }}
        >
          {STEPS.map((step, idx) => {
            const isLast = idx === STEPS.length - 1;
            return (
              <div
                key={step.num}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                }}
              >
                {/* Connector line between cards */}
                {!isLast && (
                  <div
                    className="connector-line"
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 24,
                      height: 2,
                      background: step.active
                        ? 'rgba(201,168,76,0.4)'
                        : 'rgba(255,255,255,0.06)',
                      zIndex: 1,
                    }}
                  />
                )}

                {/* Card */}
                <div
                  style={{
                    ...CARD,
                    marginRight: isLast ? 0 : 12,
                    marginLeft: idx === 0 ? 0 : 12,
                    background: step.active
                      ? 'rgba(201,168,76,0.05)'
                      : '#121212',
                    borderColor: step.active
                      ? 'rgba(201,168,76,0.35)'
                      : 'rgba(255,255,255,0.08)',
                  }}
                  onMouseEnter={(e) => {
                    if (!step.active) {
                      (e.currentTarget as HTMLDivElement).style.borderColor =
                        'rgba(255,255,255,0.15)';
                      (e.currentTarget as HTMLDivElement).style.background =
                        'rgba(255,255,255,0.02)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!step.active) {
                      (e.currentTarget as HTMLDivElement).style.borderColor =
                        'rgba(255,255,255,0.08)';
                      (e.currentTarget as HTMLDivElement).style.background = '#121212';
                    }
                  }}
                >
                  {/* Step number pill */}
                  <div
                    style={{
                      display: 'inline-flex',
                      width: 'fit-content',
                      background: step.active
                        ? 'rgba(201,168,76,0.12)'
                        : 'rgba(255,255,255,0.04)',
                      border: step.active
                        ? '1px solid rgba(201,168,76,0.25)'
                        : '1px solid rgba(255,255,255,0.06)',
                      borderRadius: 6,
                      padding: '4px 10px',
                      fontSize: 10,
                      fontFamily: "'JetBrains Mono', monospace",
                      color: step.active ? '#c9a84c' : 'rgba(255,255,255,0.4)',
                      marginBottom: 20,
                      fontWeight: 500,
                      letterSpacing: '0.05em',
                    }}
                  >
                    {step.num}
                  </div>

                  {/* Icon circle */}
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: step.active
                        ? '#c9a84c'
                        : 'rgba(255,255,255,0.04)',
                      border: step.active
                        ? '1px solid rgba(201,168,76,0.5)'
                        : '1px solid rgba(255,255,255,0.06)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                      marginBottom: 16,
                    }}
                  >
                    <span style={{ filter: step.active ? 'grayscale(0)' : 'grayscale(0.5)' }}>
                      {step.icon}
                    </span>
                  </div>

                  {/* Title */}
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: step.active ? '#c9a84c' : '#fff',
                      marginBottom: 10,
                      letterSpacing: '-0.01em',
                      fontFamily: 'Inter, sans-serif',
                      lineHeight: 1.4,
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: 4,
                    }}
                  >
                    {step.title}
                    {step.active && (
                      <span
                        style={{
                          animation: 'blink 1s step-end infinite',
                          fontSize: 12,
                        }}
                      >
                        |
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div
                    style={{
                      fontSize: 13,
                      color: 'rgba(255,255,255,0.45)',
                      lineHeight: 1.6,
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
            gap: 16px !important;
          }
          .connector-line {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
}

export default HowItWorks;
