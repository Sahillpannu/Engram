'use client';

import React from 'react';

const BADGES = [
  { dot: '#c9a84c', text: 'powered by corsair.dev', href: 'https://corsair.dev' },
  { dot: '#22c55e', text: 'Deployed on Vercel', href: 'https://vercel.com' },
  { dot: '#DC244C', text: 'Memory by Qdrant', href: 'https://qdrant.tech' },
];

export function Footer() {
  return (
    <footer
      style={{
        background: '#0b0b0f',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        padding: '24px',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        {/* Left */}
        <span
          style={{
            fontSize: 11,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.25)',
            fontFamily: 'JetBrains Mono, monospace',
          }}
        >
          ENGRAM · AI INFRASTRUCTURE
        </span>

        {/* Center */}
        <span
          style={{
            fontSize: 11,
            color: 'rgba(255,255,255,0.2)',
          }}
        >
          Built for Corsair Hackathon 2026
        </span>

        {/* Right */}
        <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
          {BADGES.map((b, i) => (
            <a
              key={i}
              href={b.href}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11,
                color: 'rgba(255,255,255,0.25)',
                textDecoration: 'none',
                transition: 'color 0.15s',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.55)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.25)';
              }}
            >
              <span
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: b.dot,
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
              {b.text}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
