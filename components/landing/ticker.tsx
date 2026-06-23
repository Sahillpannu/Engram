'use client';

import React from 'react';

const ITEMS = [
  { name: 'Gmail', color: '#EA4335' },
  { name: 'Calendar', color: '#4285F4' },
  { name: 'Slack', color: '#E01E5A' },
  { name: 'GitHub', color: '#24292f' },
  { name: 'Zoom', color: '#2D8CFF' },
  { name: 'Fireflies', color: '#FF6B35' },
  { name: 'Qdrant', color: '#DC244C' },
  { name: 'OpenAI', color: '#10a37f' },
  { name: 'Corsair', color: '#d97706' },
];

// 4x duplication for perfectly seamless loop
const DOUBLED = [...ITEMS, ...ITEMS, ...ITEMS, ...ITEMS];

export function Ticker() {
  return (
    <div
      style={{
        background: 'var(--landing-bg-alt, #f3ece3)',
        borderTop: '1px solid var(--landing-border-soft, rgba(160,110,60,0.15))',
        borderBottom: '1px solid var(--landing-border-soft, rgba(160,110,60,0.15))',
        overflow: 'hidden',
        padding: '24px 0',
        position: 'relative',
      }}
    >
      {/* Fade edges */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 2,
          background: 'linear-gradient(90deg, var(--landing-bg-alt, #f3ece3) 0%, transparent 60px, transparent calc(100% - 60px), var(--landing-bg-alt, #f3ece3) 100%)',
        }}
      />

      {/* Label row */}
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto 16px',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          position: 'relative',
          zIndex: 3,
        }}
      >
        <span
          style={{
            fontSize: 10,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: 'var(--landing-accent, #d97706)',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 600,
          }}
        >
          Connected Stack
        </span>
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#d97706',
            boxShadow: '0 0 0 6px rgba(217,119,6,0.12)',
            animation: 'pulseDot 2s ease-in-out infinite',
          }}
        />
      </div>

      {/* Scrolling ticker */}
      <div
        style={{
          display: 'flex',
          width: 'max-content',
          animation: 'marquee 35s linear infinite',
          willChange: 'transform',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {DOUBLED.map((item, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              marginRight: 64,
              whiteSpace: 'nowrap',
            }}
          >
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: item.color,
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontSize: 13,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--landing-text-secondary, #6b5b4b)',
                fontFamily: 'JetBrains Mono, monospace',
                fontWeight: 400,
              }}
            >
              {item.name}
            </span>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-25%); }
        }
        @keyframes pulseDot {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(217, 119, 6, 0.4); }
          50% { opacity: 0.8; box-shadow: 0 0 0 4px rgba(217, 119, 6, 0); }
        }
      `}</style>
    </div>
  );
}

export default Ticker;
