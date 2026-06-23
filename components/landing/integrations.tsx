'use client';

import React from 'react';

// Exact brand colors matching the ecosystem
const INPUTS = [
  { name: 'Gmail', color: '#EA4335', action: 'Read & draft emails' },
  { name: 'Google Calendar', color: '#4285F4', action: 'Events & scheduling' },
  { name: 'Zoom / Fireflies', color: '#2D8CFF', action: 'Meeting transcripts' },
  { name: 'Slack', color: '#E01E5A', action: 'Messages & channels' },
];

const OUTPUTS = [
  { name: '→ Draft email', color: '#EA4335' },
  { name: '→ Create event', color: '#4285F4' },
  { name: '→ Save to Notion', color: '#2b2118' },
  { name: '→ Post to Slack', color: '#E01E5A' },
];

export function Integrations() {
  return (
    <section
      id="integrations"
      style={{
        background: 'var(--landing-bg-alt, #f3ece3)',
        padding: '120px 24px',
        borderTop: '1px solid var(--landing-border, #e8dccb)',
      }}
    >
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 72, maxWidth: 600 }}>
          <p
            style={{
              fontSize: 11,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--landing-accent, #d97706)',
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                width: 16,
                height: 1,
                background: 'var(--landing-accent, #d97706)',
              }}
            />
            Ecosystem
          </p>
          <h2
            style={{
              fontSize: 52,
              fontWeight: 800,
              color: 'var(--landing-text, #2b2118)',
              letterSpacing: '-0.04em',
              lineHeight: 1.0,
              marginBottom: 20,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            One memory layer.<br />
            Every tool connected.
          </h2>
          <p
            style={{
              fontSize: 17,
              color: 'var(--landing-text-secondary, #6b5b4b)',
              lineHeight: 1.65,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            Every input feeds one unified memory. Every action executes across your stack.
          </p>
        </div>

        {/* Column labels */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 200px 1fr',
            gap: 0,
            marginBottom: 24,
            alignItems: 'center',
          }}
        >
          <div
            style={{
              fontSize: 10,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: 'var(--landing-text-muted, #9b8a7a)',
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 500,
            }}
          >
            INPUTS
          </div>
          <div
            style={{
              fontSize: 10,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: 'var(--landing-accent, #d97706)',
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            ENGRAM BRAIN
          </div>
          <div
            style={{
              fontSize: 10,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: 'var(--landing-text-muted, #9b8a7a)',
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 500,
              textAlign: 'right',
            }}
          >
            OUTPUTS
          </div>
        </div>

        {/* 3-column grid: inputs | brain | outputs */}
        <div
          className="integrations-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 200px 1fr',
            gap: 0,
            alignItems: 'center',
            position: 'relative',
          }}
        >
          {/* Left — Input integrations */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {INPUTS.map((item, i) => {
              // Alternate tilt for orbital feel: even indices tilt up, odd tilt down
              const tilt = i % 2 === 0 ? 'rotate(-1deg)' : 'rotate(1deg)';
              return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 16,
                  padding: '16px 24px',
                  background: 'var(--landing-card, #fffdf9)',
                  border: '1px solid var(--landing-border, #e8dccb)',
                  borderRight: 'none',
                  borderRadius: '14px 0 0 14px',
                  transform: tilt,
                  transition: 'border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease, transform 0.3s ease',
                  cursor: 'default',
                  position: 'relative',
                  boxShadow: 'var(--landing-shadow, 0 30px 80px rgba(90,55,20,0.06))',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(217,119,6,0.3)';
                  (e.currentTarget as HTMLDivElement).style.background = 'rgba(217,119,6,0.04)';
                  (e.currentTarget as HTMLDivElement).style.boxShadow = '0 40px 90px rgba(90,55,20,0.15)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--landing-border, #e8dccb)';
                  (e.currentTarget as HTMLDivElement).style.background = 'var(--landing-card, #fffdf9)';
                  (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--landing-shadow, 0 30px 80px rgba(90,55,20,0.06))';
                }}
              >
                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: 'var(--landing-text, #2b2118)',
                      fontFamily: 'Inter, sans-serif',
                      marginBottom: 2,
                    }}
                  >
                    {item.name}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--landing-text-muted, #9b8a7a)',
                      fontFamily: "'JetBrains Mono', monospace",
                      letterSpacing: '0.02em',
                    }}
                  >
                    {item.action}
                  </div>
                </div>
                <div
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: item.color,
                    flexShrink: 0,
                    boxShadow: `0 0 0 4px ${item.color}22`,
                  }}
                />

                {/* Animated connector dot */}
                <div
                  style={{
                    position: 'absolute',
                    right: -6,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: item.color,
                    opacity: 0.7,
                    boxShadow: `0 0 0 3px ${item.color}33`,
                    animation: `dataFlowLeft 2s ease-in-out ${i * 0.3}s infinite`,
                  }}
                />
              </div>
            );
          })}
          </div>

          {/* Center — Brain node with orbital rings */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              padding: '60px 0',
            }}
          >
            {/* Orbital ring 1 — inner */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: 160,
                height: 160,
                borderRadius: '50%',
                border: '1px solid rgba(217,119,6,0.08)',
                pointerEvents: 'none',
                animation: 'orbitSpin 12s linear infinite',
              }}
            />
            {/* Orbital ring 2 — outer */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: 220,
                height: 220,
                borderRadius: '50%',
                border: '1px solid rgba(217,119,6,0.05)',
                pointerEvents: 'none',
                animation: 'orbitSpin 20s linear infinite reverse',
              }}
            />
            {/* Orbital ring 3 — dashed accent */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: 280,
                height: 280,
                borderRadius: '50%',
                border: '1px dashed rgba(217,119,6,0.06)',
                pointerEvents: 'none',
                animation: 'orbitSpin 30s linear infinite',
              }}
            />

            {/* Horizontal connector beam */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                height: 2,
                background: 'linear-gradient(90deg, rgba(217,119,6,0.08), rgba(217,119,6,0.25), rgba(217,119,6,0.08))',
                pointerEvents: 'none',
              }}
            />

            {/* Animated data flow lines */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                height: 2,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(90deg, transparent 0%, rgba(217,119,6,0.5) 50%, transparent 100%)',
                  animation: 'dataStream 2.5s linear infinite',
                }}
              />
            </div>

            {/* Large E node - 95px */}
            <div
              style={{
                width: 95,
                height: 95,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #d97706, #b45309)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 2,
                animation: 'brainPulse 3s ease-in-out infinite',
                cursor: 'default',
                boxShadow: '0 8px 32px rgba(217,119,6,0.3)',
              }}
            >
              <span
                style={{
                  fontSize: 32,
                  fontWeight: 800,
                  color: '#ffffff',
                  fontFamily: 'Inter, sans-serif',
                  lineHeight: 1,
                  letterSpacing: '-0.02em',
                }}
              >
                E
              </span>
            </div>

            <div
              style={{
                fontSize: 9,
                letterSpacing: '0.2em',
                color: 'var(--landing-text-muted, #9b8a7a)',
                textTransform: 'uppercase',
                position: 'relative',
                zIndex: 2,
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 500,
                marginTop: 16,
              }}
            >
              ENGRAM
            </div>
          </div>

          {/* Right — Output actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {OUTPUTS.map((item, i) => {
              // Alternate tilt mirrored from inputs
              const tilt = i % 2 === 0 ? 'rotate(1deg)' : 'rotate(-1deg)';
              return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '16px 24px',
                  background: 'var(--landing-card, #fffdf9)',
                  border: '1px solid var(--landing-border, #e8dccb)',
                  borderLeft: 'none',
                  borderRadius: '0 14px 14px 0',
                  transform: tilt,
                  transition: 'border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease, transform 0.3s ease',
                  cursor: 'default',
                  position: 'relative',
                  boxShadow: 'var(--landing-shadow, 0 30px 80px rgba(90,55,20,0.06))',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(217,119,6,0.3)';
                  (e.currentTarget as HTMLDivElement).style.background = 'rgba(217,119,6,0.04)';
                  (e.currentTarget as HTMLDivElement).style.boxShadow = '0 40px 90px rgba(90,55,20,0.15)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--landing-border, #e8dccb)';
                  (e.currentTarget as HTMLDivElement).style.background = 'var(--landing-card, #fffdf9)';
                  (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--landing-shadow, 0 30px 80px rgba(90,55,20,0.06))';
                }}
              >
                <div
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: item.color,
                    flexShrink: 0,
                    boxShadow: `0 0 0 4px ${item.color}22`,
                  }}
                />
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: 'var(--landing-text, #2b2118)',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  {item.name}
                </div>

                {/* Animated connector dot */}
                <div
                  style={{
                    position: 'absolute',
                    left: -6,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: 'var(--landing-accent, #d97706)',
                    opacity: 0.7,
                    boxShadow: '0 0 0 3px rgba(217,119,6,0.2)',
                    animation: `dataFlowRight 2s ease-in-out ${i * 0.3}s infinite`,
                  }}
                />
              </div>
            );
          })}
          </div>
        </div>

        {/* Bottom Corsair badge */}
        <div style={{ marginTop: 64, display: 'flex', justifyContent: 'center' }}>
          <a
            href="https://corsair.dev"
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '12px 24px',
              border: '1px solid rgba(217,119,6,0.2)',
              borderRadius: 100,
              background: 'rgba(217,119,6,0.04)',
              fontSize: 11,
              color: 'rgba(217,119,6,0.7)',
              letterSpacing: '0.08em',
              textDecoration: 'none',
              transition: 'border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease',
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 500,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(217,119,6,0.4)';
              (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(217,119,6,0.06)';
              (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 8px 24px rgba(217,119,6,0.12)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(217,119,6,0.2)';
              (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(217,119,6,0.04)';
              (e.currentTarget as HTMLAnchorElement).style.boxShadow = 'none';
            }}
          >
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: '#d97706',
                boxShadow: '0 0 0 6px rgba(217,119,6,0.12)',
                animation: 'pulse2 2s ease-in-out infinite',
              }}
            />
            powered by corsair.dev
          </a>
        </div>
      </div>

      <style>{`
        @keyframes orbitSpin {
          0% { transform: translate(-50%, -50%) rotate(0deg); }
          100% { transform: translate(-50%, -50%) rotate(360deg); }
        }
        @keyframes brainPulse {
          0%, 100% { box-shadow: 0 0 0 10px rgba(217,119,6,0.08), 0 0 0 20px rgba(217,119,6,0.04), 0 8px 32px rgba(217,119,6,0.3); }
          50% { box-shadow: 0 0 0 18px rgba(217,119,6,0.12), 0 0 0 36px rgba(217,119,6,0.04), 0 12px 48px rgba(217,119,6,0.35); }
        }
        @keyframes dataStream {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes dataFlowLeft {
          0%, 100% { transform: translateY(-50%) translateX(0); opacity: 0.6; }
          50% { transform: translateY(-50%) translateX(24px); opacity: 1; }
        }
        @keyframes dataFlowRight {
          0%, 100% { transform: translateY(-50%) translateX(0); opacity: 0.6; }
          50% { transform: translateY(-50%) translateX(-24px); opacity: 1; }
        }
        @keyframes pulse2 {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        @media (max-width: 768px) {
          .integrations-grid {
            grid-template-columns: 1fr !important;
            gap: 32px !important;
          }
        }
      `}</style>
    </section>
  );
}

export default Integrations;
