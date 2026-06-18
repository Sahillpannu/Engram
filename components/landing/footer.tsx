'use client';

import React from 'react';

const TECH_BADGES = [
  { name: 'Qdrant', description: 'Memory powered by', href: 'https://qdrant.tech' },
  { name: 'Corsair', description: 'Agents powered by', href: 'https://corsair.dev' },
  { name: 'OpenAI', description: 'Built with', href: 'https://openai.com' },
];

const FOOTER_LINKS = [
  { label: 'GitHub', href: 'https://github.com/hiteshdhayal/engram-ai' },
  { label: 'Login', href: '/login' },
  { label: 'Pricing', href: '/pricing' },
];

export function Footer() {
  return (
    <footer
      style={{
        background: '#0a0a0a',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        padding: '64px 24px 32px',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Top section - Company info */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: 40,
            marginBottom: 48,
            paddingBottom: 40,
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          {/* Left - Brand */}
          <div style={{ maxWidth: 320 }}>
            <div
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: '#ffffff',
                letterSpacing: '-0.02em',
                fontFamily: 'Inter, sans-serif',
                marginBottom: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: '#c9a84c',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 14,
                  color: '#000000',
                  fontWeight: 800,
                }}
              >
                E
              </span>
              ENGRAM
            </div>
            <p
              style={{
                fontSize: 14,
                color: 'rgba(255,255,255,0.4)',
                lineHeight: 1.6,
                fontFamily: 'Inter, sans-serif',
              }}
            >
              Your AI that remembers.<br />
              Your AI that acts.
            </p>
          </div>

          {/* Right - Links */}
          <div style={{ display: 'flex', gap: 48 }}>
            <div>
              <div
                style={{
                  fontSize: 11,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'rgba(255,255,255,0.3)',
                  marginBottom: 16,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 500,
                }}
              >
                Product
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {FOOTER_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target={link.href.startsWith('http') ? '_blank' : undefined}
                    rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                    style={{
                      fontSize: 14,
                      color: 'rgba(255,255,255,0.5)',
                      textDecoration: 'none',
                      fontFamily: 'Inter, sans-serif',
                      transition: 'color 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.85)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.5)';
                    }}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: 11,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'rgba(255,255,255,0.3)',
                  marginBottom: 16,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 500,
                }}
              >
                Technology
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {TECH_BADGES.map((badge) => (
                  <a
                    key={badge.name}
                    href={badge.href}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      fontSize: 14,
                      color: 'rgba(255,255,255,0.5)',
                      textDecoration: 'none',
                      fontFamily: 'Inter, sans-serif',
                      transition: 'color 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.85)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.5)';
                    }}
                  >
                    {badge.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom section */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 20,
          }}
        >
          {/* Left - Copyright */}
          <span
            style={{
              fontSize: 12,
              color: 'rgba(255,255,255,0.25)',
              fontFamily: "'JetBrains Mono', monospace",
              letterSpacing: '0.02em',
            }}
          >
            © 2026 Engram AI. All rights reserved.
          </span>

          {/* Center - Tech badges */}
          <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
            {TECH_BADGES.map((badge) => (
              <a
                key={badge.name}
                href={badge.href}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11,
                  color: 'rgba(255,255,255,0.3)',
                  textDecoration: 'none',
                  transition: 'color 0.15s ease',
                  fontFamily: "'JetBrains Mono', monospace",
                  letterSpacing: '0.02em',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.6)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.3)';
                }}
              >
                <span
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: '50%',
                    background: '#c9a84c',
                    display: 'inline-block',
                    flexShrink: 0,
                  }}
                />
                {badge.description} {badge.name}
              </a>
            ))}
          </div>

          {/* Right - Status */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 11,
              color: 'rgba(255,255,255,0.3)',
              fontFamily: "'JetBrains Mono', monospace",
              letterSpacing: '0.02em',
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: '#22c55e',
                animation: 'pulseDot 2s ease-in-out infinite',
              }}
            />
            All systems operational
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulseDot {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.4); }
          50% { opacity: 0.8; box-shadow: 0 0 0 4px rgba(34, 197, 94, 0); }
        }
        @media (max-width: 768px) {
          footer > div > div:first-child {
            flex-direction: column !important;
            gap: 32px !important;
          }
          footer > div > div:last-child {
            flex-direction: column !important;
            text-align: center !important;
            gap: 16px !important;
          }
        }
      `}</style>
    </footer>
  );
}

export default Footer;
