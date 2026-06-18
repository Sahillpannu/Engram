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
      id="features"
      style={{
        background: '#0b0b0f',
        padding: '120px 24px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        {/* Header — left aligned for variety */}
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
              fontWeight: 500,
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
            ECOSYSTEM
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
            Connected to everything.<br />Controlled by you.
          </h2>
          <p
            style={{
              fontSize: 16,
              color: 'rgba(255,255,255,0.4)',
              lineHeight: 1.65,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            Integrate with your company stack in seconds. Every action is tracked, logged, and
            searchable.
          </p>
        </div>

        {/* 3-column grid: inputs | brain | outputs */}
        <div
          className="integrations-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 180px 1fr',
            gap: 0,
            alignItems: 'center',
          }}
        >
          {/* Left — Input integrations */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {INPUTS.map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 14,
                  padding: '14px 20px',
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: 14,
                  transition: 'border-color 0.2s ease',
                  cursor: 'default',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor =
                    'rgba(255,255,255,0.15)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor =
                    'rgba(255,255,255,0.07)';
                }}
              >
                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: '#fff',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    {item.name}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: 'rgba(255,255,255,0.3)',
                      marginTop: 2,
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    {item.action}
                  </div>
                </div>
                <div
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    background: item.color,
                    flexShrink: 0,
                  }}
                />
              </div>
            ))}
          </div>

          {/* Center — Brain node */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              position: 'relative',
              padding: '40px 0',
            }}
          >
            {/* Horizontal gold connector line */}
            <div
              className="connector-line"
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: '50%',
                height: 1,
                background:
                  'linear-gradient(90deg, rgba(201,168,76,0.5), rgba(201,168,76,0.9), rgba(201,168,76,0.5))',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
              }}
            />

            {/* E node */}
            <div
              style={{
                width: 80,
                height: 80,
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
                  fontSize: 26,
                  fontWeight: 800,
                  color: '#050508',
                  fontFamily: 'Inter, sans-serif',
                  lineHeight: 1,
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
                fontFamily: 'Inter, sans-serif',
                textAlign: 'center',
              }}
            >
              ENGRAM
            </div>
          </div>

          {/* Right — Output actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {OUTPUTS.map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '14px 20px',
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: 14,
                  transition: 'border-color 0.2s ease',
                  cursor: 'default',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor =
                    'rgba(255,255,255,0.15)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor =
                    'rgba(255,255,255,0.07)';
                }}
              >
                <div
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    background: item.color,
                    flexShrink: 0,
                  }}
                />
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: 'rgba(255,255,255,0.7)',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  {item.name}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Corsair badge */}
        <div style={{ marginTop: 56, display: 'flex', justifyContent: 'center' }}>
          <a
            href="https://corsair.dev"
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 22px',
              border: '1px solid rgba(201,168,76,0.25)',
              borderRadius: 100,
              background: 'rgba(201,168,76,0.05)',
              fontSize: 12,
              color: 'rgba(201,168,76,0.8)',
              letterSpacing: '0.08em',
              textDecoration: 'none',
              transition: 'border-color 0.15s ease, background 0.15s ease',
              fontFamily: 'Inter, sans-serif',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.borderColor =
                'rgba(201,168,76,0.5)';
              (e.currentTarget as HTMLAnchorElement).style.background =
                'rgba(201,168,76,0.1)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.borderColor =
                'rgba(201,168,76,0.25)';
              (e.currentTarget as HTMLAnchorElement).style.background =
                'rgba(201,168,76,0.05)';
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
          0%, 100% { box-shadow: 0 0 0 8px rgba(201,168,76,0.08), 0 0 0 16px rgba(201,168,76,0.04); }
          50% { box-shadow: 0 0 0 16px rgba(201,168,76,0.12), 0 0 0 32px rgba(201,168,76,0.04); }
        }
        @keyframes pulse2 {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        @media (max-width: 768px) {
          .integrations-grid {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
          }
          .connector-line {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
}

export default Integrations;
