'use client';

import React from 'react';

const STATS = [
  { value: '20', unit: 'tools', label: 'Registered agent capabilities' },
  { value: '1536', unit: 'dims', label: 'OpenAI embedding dimensions' },
  { value: '<100', unit: 'ms', label: 'Average retrieval time' },
  { value: '100', unit: '%', label: 'Tenant data isolation' },
];

export function StatsBar() {
  return (
    <section
      style={{
        background: '#0a0a0a',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        position: 'relative',
      }}
    >
      {/* Subtle grid texture background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            repeating-linear-gradient(0deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 60px),
            repeating-linear-gradient(90deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 60px)
          `,
          pointerEvents: 'none',
        }}
      />

      <div
        className="stats-grid"
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {STATS.map((s, i) => (
          <div
            key={i}
            className="stats-item"
            style={{
              padding: '64px 32px',
              textAlign: 'center',
              borderRight:
                i < 3 ? '1px solid rgba(255,255,255,0.06)' : 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
            }}
          >
            {/* Large number */}
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <span
                style={{
                  fontSize: 72,
                  fontWeight: 800,
                  color: '#ffffff',
                  letterSpacing: '-0.04em',
                  lineHeight: 1,
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                {s.value}
              </span>
              <span
                style={{
                  fontSize: 18,
                  color: '#c9a84c',
                  fontWeight: 600,
                  letterSpacing: '0.02em',
                  fontFamily: 'Inter, sans-serif',
                  textTransform: 'lowercase',
                }}
              >
                {s.unit}
              </span>
            </div>

            {/* Label */}
            <div
              style={{
                fontSize: 11,
                color: 'rgba(255,255,255,0.35)',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                lineHeight: 1.5,
                fontFamily: 'Inter, sans-serif',
                fontWeight: 500,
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
            padding: 48px 24px !important;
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
            padding: 40px 24px !important;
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
