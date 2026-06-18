'use client';

import React, { useState } from 'react';

export function CTA() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setStatus('error');
      return;
    }
    setStatus('loading');
    setTimeout(() => {
      setStatus('success');
      setEmail('');
    }, 1200);
  };

  return (
    <section
      style={{
        background: '#0b0b0f',
        padding: '120px 24px',
        /* Radial glow behind section */
        backgroundImage:
          'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(201,168,76,0.06) 0%, transparent 70%)',
      }}
    >
      <div style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
        {/* Label */}
        <p
          style={{
            fontSize: 11,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: '#c9a84c',
            marginBottom: 20,
            fontFamily: 'Inter, sans-serif',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <span
            style={{ display: 'inline-block', width: 16, height: 1, background: '#c9a84c' }}
          />
          EARLY ACCESS
        </p>

        {/* Headline */}
        <h2
          style={{
            fontSize: 60,
            fontWeight: 800,
            color: '#fff',
            letterSpacing: '-0.04em',
            lineHeight: 1.0,
            marginBottom: 20,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          Wake up smarter than when you went to sleep.
        </h2>

        {/* Subtitle */}
        <p
          style={{
            fontSize: 17,
            color: 'rgba(255,255,255,0.4)',
            marginBottom: 48,
            lineHeight: 1.65,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          Built for Corsair Hackathon 2026. Join the waitlist for early access.
        </p>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            gap: 12,
            marginBottom: 16,
            flexWrap: 'wrap',
          }}
        >
          <input
            id="cta-email"
            type="email"
            placeholder="your@company.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === 'error') setStatus('idle');
            }}
            disabled={status === 'loading' || status === 'success'}
            style={{
              flex: 1,
              minWidth: 220,
              background: 'rgba(255,255,255,0.04)',
              border:
                status === 'error'
                  ? '1px solid rgba(239,68,68,0.5)'
                  : '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12,
              padding: '14px 18px',
              color: '#fff',
              fontSize: 15,
              outline: 'none',
              fontFamily: 'Inter, sans-serif',
              transition: 'border-color 0.15s ease',
            }}
            onFocus={(e) => {
              if (status !== 'error')
                (e.currentTarget as HTMLInputElement).style.borderColor =
                  'rgba(201,168,76,0.5)';
            }}
            onBlur={(e) => {
              if (status !== 'error')
                (e.currentTarget as HTMLInputElement).style.borderColor =
                  'rgba(255,255,255,0.1)';
            }}
          />
          <button
            type="submit"
            disabled={status === 'loading' || status === 'success'}
            style={{
              background: status === 'success' ? '#22c55e' : '#c9a84c',
              color: '#050508',
              border: 'none',
              borderRadius: 12,
              padding: '14px 32px',
              fontSize: 15,
              fontWeight: 700,
              cursor: status === 'loading' ? 'wait' : 'pointer',
              whiteSpace: 'nowrap',
              fontFamily: 'Inter, sans-serif',
              transition: 'background 0.15s ease, transform 0.1s ease',
              letterSpacing: '-0.01em',
            }}
            onMouseEnter={(e) => {
              if (status === 'idle')
                (e.currentTarget as HTMLButtonElement).style.background = '#b59542';
            }}
            onMouseLeave={(e) => {
              if (status === 'idle')
                (e.currentTarget as HTMLButtonElement).style.background = '#c9a84c';
            }}
          >
            {status === 'loading'
              ? 'Joining...'
              : status === 'success'
              ? "You're on the list ✓"
              : 'Join the waitlist'}
          </button>
        </form>

        {status === 'error' && (
          <p
            style={{
              fontSize: 13,
              color: '#ef4444',
              marginBottom: 10,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            Please enter a valid email address.
          </p>
        )}

        {/* Social proof signals */}
        <div
          style={{
            display: 'flex',
            gap: 20,
            justifyContent: 'center',
            flexWrap: 'wrap',
            marginBottom: 40,
          }}
        >
          {['No credit card', 'Setup in 2 minutes', 'Built on Corsair'].map((item, i, arr) => (
            <React.Fragment key={item}>
              <span
                style={{
                  fontSize: 12,
                  color: 'rgba(255,255,255,0.3)',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                ✓ {item}
              </span>
              {i < arr.length - 1 && (
                <span style={{ color: 'rgba(255,255,255,0.1)', fontSize: 12 }}>·</span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Secondary links */}
        <div
          style={{
            display: 'flex',
            gap: 32,
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          {[
            { label: 'View on GitHub →', href: 'https://github.com/hiteshdhayal/engram-ai' },
            { label: 'Login to Engram →', href: '/login' },
          ].map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.href.startsWith('http') ? '_blank' : undefined}
              rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
              style={{
                fontSize: 13,
                color: 'rgba(255,255,255,0.4)',
                textDecoration: 'none',
                borderBottom: '1px solid transparent',
                paddingBottom: 1,
                transition: 'color 0.15s ease, border-color 0.15s ease',
                fontFamily: 'Inter, sans-serif',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.85)';
                (e.currentTarget as HTMLAnchorElement).style.borderBottomColor =
                  'rgba(255,255,255,0.3)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.4)';
                (e.currentTarget as HTMLAnchorElement).style.borderBottomColor = 'transparent';
              }}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CTA;
