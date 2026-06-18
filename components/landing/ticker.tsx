'use client';

import React from 'react';

const ITEMS = [
  { name: 'Gmail', color: '#EA4335' },
  { name: 'Google Calendar', color: '#4285F4' },
  { name: 'Slack', color: '#E01E5A' },
  { name: 'Notion', color: '#ffffff' },
  { name: 'GitHub', color: '#f0f6fc' },
  { name: 'Zoom', color: '#2D8CFF' },
  { name: 'Fireflies', color: '#FF6B35' },
  { name: 'Qdrant', color: '#DC244C' },
  { name: 'OpenAI', color: '#10a37f' },
  { name: 'Corsair', color: '#c9a84c' },
];

// 4× duplication for perfectly seamless loop
const DOUBLED = [...ITEMS, ...ITEMS, ...ITEMS, ...ITEMS];

export function Ticker() {
  return (
    <div
      style={{
        background: '#0b0b0f',
        borderTop: '1px solid rgba(201,168,76,0.15)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        overflow: 'hidden',
        padding: '16px 0',
      }}
    >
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
              gap: 8,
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
                fontSize: 11,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.35)',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 500,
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
      `}</style>
    </div>
  );
}

export default Ticker;
