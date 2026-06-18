'use client';

import React from 'react';

const STATS = [
  { value: '20', unit: ' tools', label: 'Registered agent capabilities' },
  { value: '1,536', unit: ' dims', label: 'OpenAI embedding dimensions' },
  { value: '<100', unit: 'ms', label: 'Average retrieval time' },
  { value: '100', unit: '%', label: 'Data isolation per tenant' },
];

export function StatsBar() {
  return (
    <section
      style={{
        background: '#0b0b0f',
        borderTop: '1px solid rgba(201,168,76,0.2)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 40px)',
      }}
    >
      <div
        className="stats-grid"
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
        }}
      >
        {STATS.map((s, i) => (
          <div
            key={i}
            className="stats-item"
            style={{
              padding: '40px 32px',
              textAlign: 'center',
              borderRight:
                i < 3 ? '1px solid rgba(255,255,255,0.06)' : 'none',
            }}
          >
            <div
              style={{
                fontSize: 60,
                fontWeight: 800,
                color: '#ffffff',
                letterSpacing: '-0.04em',
                lineHeight: 1,
                fontFamily: 'Inter, sans-serif',
              }}
            >
              {s.value}
              <span
                style={{
                  fontSize: 24,
                  color: '#c9a84c',
                  fontWeight: 700,
                }}
              >
                {s.unit}
              </span>
            </div>
            <div
              style={{
                fontSize: 12,
                color: 'rgba(255,255,255,0.3)',
                marginTop: 10,
                lineHeight: 1.5,
                fontFamily: 'Inter, sans-serif',
              }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </div>
      <style>{`
        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: 1fr 1fr !important;
          }
          .stats-item {
            border-bottom: 1px solid rgba(255,255,255,0.06);
          }
          .stats-item:nth-child(even) {
            border-right: none !important;
          }
          .stats-item:nth-child(odd) {
            border-right: 1px solid rgba(255,255,255,0.06) !important;
          }
          .stats-item:nth-last-child(-n+2) {
            border-bottom: none;
          }
        }
        @media (max-width: 480px) {
          .stats-grid {
            grid-template-columns: 1fr !important;
          }
          .stats-item {
            border-right: none !important;
            border-bottom: 1px solid rgba(255,255,255,0.06) !important;
          }
          .stats-item:last-child {
            border-bottom: none !important;
          }
        }
      `}</style>
    </section>
  );
}

export default StatsBar;
