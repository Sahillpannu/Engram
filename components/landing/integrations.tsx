'use client';

import React from 'react';

const INPUTS = [
  { name: 'Gmail', color: '#EA4335', action: 'Read & draft emails' },
  { name: 'Google Calendar', color: '#4285F4', action: 'Events & scheduling' },
  { name: 'Zoom / Fireflies', color: '#2D8CFF', action: 'Meeting transcripts' },
  { name: 'Slack', color: '#E01E5A', action: 'Messages & channels' },
];

const OUTPUTS = [
  { name: '→ Draft email', color: '#EA4335' },
  { name: '→ Create event', color: '#4285F4' },
  { name: '→ Save to Notion', color: '#ffffff' },
  { name: '→ Post to Slack', color: '#E01E5A' },
];

export function Integrations() {
  return (
    <section
      id="integrations"
      style={{
        background: '#0a0a0a',
        padding: '120px 24px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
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
              color: '#c9a84c',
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
                background: '#c9a84c',
              }}
            />
            Ecosystem
          </p>
          <h2
            style={{
              fontSize: 52,
              fontWeight: 800,
              color: '#fff',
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
              color: 'rgba(255,255,255,0.45)',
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
              color: 'rgba(255,255,255,0.35)',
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
              color: '#c9a84c',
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
              color: 'rgba(255,255,255,0.35)',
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
            {INPUTS.map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 16,
                  padding: '16px 24px',
                  background: '#121212',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRight: 'none',
                  borderRadius: '12px 0 0 12px',
                  transition: 'border-color 0.2s ease, background 0.2s ease',
                  cursor: 'default',
                  position: 'relative',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor =
                    'rgba(255,255,255,0.15)';
                  (e.currentTarget as HTMLDivElement).style.background =
                    'rgba(255,255,255,0.02)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor =
                    'rgba(255,255,255,0.08)';
                  (e.currentTarget as HTMLDivElement).style.background = '#121212';
                }}
              >
                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: '#fff',
                      fontFamily: 'Inter, sans-serif',
                      marginBottom: 2,
                    }}
                  >
                    {item.name}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: 'rgba(255,255,255,0.35)',
                      fontFamily: "'JetBrains Mono', monospace",
                      letterSpacing: '0.02em',
                    }}
                  >
                    {item.action}
                  </div>
                </div>
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: item.color,
                    flexShrink: 0,
                  }}
                />

                {/* Animated connector dot */}
                <div
                  style={{
                    position: 'absolute',
                    right: -6,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: item.color,
                    opacity: 0.6,
                    animation: `dataFlowLeft 2s ease-in-out ${i * 0.3}s infinite`,
                  }}
                />
              </div>
            ))}
          </div>

          {/* Center — Brain node with animated connectors */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              padding: '40px 0',
            }}
          >
            {/* Horizontal connector lines */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                height: 1,
                background: 'rgba(201,168,76,0.15)',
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
                height: 1,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(90deg, transparent 0%, rgba(201,168,76,0.4) 50%, transparent 100%)',
                  animation: 'dataStream 3s linear infinite',
                }}
              />
            </div>

            {/* Large E node - 95px */}
            <div
              style={{
                width: 95,
                height: 95,
                borderRadius: '50%',
                background: '#c9a84c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 2,
                animation: 'brainPulse 3s ease-in-out infinite',
                cursor: 'default',
              }}
            >
              <span
                style={{
                  fontSize: 32,
                  fontWeight: 800,
                  color: '#0a0a0a',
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
                color: 'rgba(255,255,255,0.3)',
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
            {OUTPUTS.map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '16px 24px',
                  background: '#121212',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderLeft: 'none',
                  borderRadius: '0 12px 12px 0',
                  transition: 'border-color 0.2s ease, background 0.2s ease',
                  cursor: 'default',
                  position: 'relative',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor =
                    'rgba(255,255,255,0.15)';
                  (e.currentTarget as HTMLDivElement).style.background =
                    'rgba(255,255,255,0.02)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor =
                    'rgba(255,255,255,0.08)';
                  (e.currentTarget as HTMLDivElement).style.background = '#121212';
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: item.color,
                    flexShrink: 0,
                  }}
                />
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: 'rgba(255,255,255,0.85)',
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
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: '#c9a84c',
                    opacity: 0.6,
                    animation: `dataFlowRight 2s ease-in-out ${i * 0.3}s infinite`,
                  }}
                />
              </div>
            ))}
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
              border: '1px solid rgba(201,168,76,0.2)',
              borderRadius: 100,
              background: 'rgba(201,168,76,0.03)',
              fontSize: 11,
              color: 'rgba(201,168,76,0.7)',
              letterSpacing: '0.08em',
              textDecoration: 'none',
              transition: 'border-color 0.15s ease, background 0.15s ease',
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 500,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.borderColor =
                'rgba(201,168,76,0.4)';
              (e.currentTarget as HTMLAnchorElement).style.background =
                'rgba(201,168,76,0.06)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.borderColor =
                'rgba(201,168,76,0.2)';
              (e.currentTarget as HTMLAnchorElement).style.background =
                'rgba(201,168,76,0.03)';
            }}
          >
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: '#c9a84c',
                animation: 'pulse2 2s ease-in-out infinite',
              }}
            />
            powered by corsair.dev
          </a>
        </div>
      </div>

      <style>{`
        @keyframes brainPulse {
          0%, 100% { box-shadow: 0 0 0 10px rgba(201,168,76,0.08), 0 0 0 20px rgba(201,168,76,0.04); }
          50% { box-shadow: 0 0 0 18px rgba(201,168,76,0.12), 0 0 0 36px rgba(201,168,76,0.04); }
        }
        @keyframes dataStream {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes dataFlowLeft {
          0%, 100% { transform: translateY(-50%) translateX(0); opacity: 0.6; }
          50% { transform: translateY(-50%) translateX(20px); opacity: 1; }
        }
        @keyframes dataFlowRight {
          0%, 100% { transform: translateY(-50%) translateX(0); opacity: 0.6; }
          50% { transform: translateY(-50%) translateX(-20px); opacity: 1; }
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
