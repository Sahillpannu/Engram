'use client';

import React from 'react';

const ITEMS = [
  { name: 'Gmail', color: '#EA4335' },
  { name: 'Calendar', color: '#4285F4' },
  { name: 'Slack', color: '#E01E5A' },
  { name: 'GitHub', color: '#f0f6fc' },
  { name: 'Zoom', color: '#2D8CFF' },
  { name: 'Fireflies', color: '#FF6B35' },
  { name: 'Qdrant', color: '#DC244C' },
  { name: 'OpenAI', color: '#10a37f' },
  { name: 'Corsair', color: '#c9a84c' },
];

// 4x duplication for perfectly seamless loop
const DOUBLED = [...ITEMS, ...ITEMS, ...ITEMS, ...ITEMS];

export function Ticker() {
  return (
    <div
      style={{
        background: '#0a0a0a',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        overflow: 'hidden',
        padding: '24px 0',
      }}
    >
      {/* Label row */}
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto 16px',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <span
          style={{
            fontSize: 11,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: '#c9a84c',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 500,
          }}
        >
          Connected Stack
        </span>
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#22c55e',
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
                color: 'rgba(255,255,255,0.5)',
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
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.4); }
          50% { opacity: 0.8; box-shadow: 0 0 0 4px rgba(34, 197, 94, 0); }
        }
      `}</style>
    </div>
  );
}

export default Ticker;
