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
        background: '#0a0a0a',
        padding: '24px',
      }}
    >
      {/* Full-width gold card */}
      <div
        style={{
          background: '#c9a84c',
          borderRadius: 24,
          padding: '80px 48px',
          maxWidth: 1200,
          margin: '0 auto',
          textAlign: 'center',
        }}
      >
        {/* Label */}
        <p
          style={{
            fontSize: 11,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'rgba(0,0,0,0.5)',
            marginBottom: 24,
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 600,
          }}
        >
          Early Access
        </p>

        {/* Headline */}
        <h2
          style={{
            fontSize: 52,
            fontWeight: 800,
            color: '#000000',
            letterSpacing: '-0.03em',
            lineHeight: 1.1,
            marginBottom: 20,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          Your second brain<br />
          starts learning today.
        </h2>

        {/* Subtitle */}
        <p
          style={{
            fontSize: 17,
            color: 'rgba(0,0,0,0.6)',
            marginBottom: 48,
            lineHeight: 1.6,
            maxWidth: 480,
            marginLeft: 'auto',
            marginRight: 'auto',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          Join engineers and founders building AI-native workflows.
        </p>

        {/* Form */}
        {!status || status !== 'success' ? (
          <form
            onSubmit={handleSubmit}
            style={{
              display: 'flex',
              gap: 12,
              justifyContent: 'center',
              marginBottom: 24,
              flexWrap: 'wrap',
              maxWidth: 520,
              margin: '0 auto 24px',
            }}
          >
            <input
              type="email"
              placeholder="your@company.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              style={{
                flex: 1,
                minWidth: 240,
                background: '#ffffff',
                border: status === 'error' ? '2px solid #dc2626' : 'none',
                borderRadius: 12,
                padding: '16px 22px',
                color: '#000000',
                fontSize: 15,
                outline: 'none',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 500,
              }}
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              style={{
                background: '#000000',
                color: '#ffffff',
                border: 'none',
                borderRadius: 12,
                padding: '16px 32px',
                fontSize: 15,
                fontWeight: 600,
                cursor: status === 'loading' ? 'wait' : 'pointer',
                whiteSpace: 'nowrap',
                fontFamily: 'Inter, sans-serif',
                transition: 'background 0.15s ease, transform 0.1s ease',
                letterSpacing: '-0.01em',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = '#1a1a1a';
                (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.02)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = '#000000';
                (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
              }}
            >
              {status === 'loading' ? 'Joining...' : 'Join the waitlist'}
            </button>
          </form>
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              marginBottom: 24,
              padding: '16px 28px',
              background: 'rgba(0,0,0,0.1)',
              borderRadius: 12,
              maxWidth: 'fit-content',
              margin: '0 auto 24px',
            }}
          >
            <span style={{ color: '#000000', fontSize: 18 }}>✓</span>
            <span
              style={{
                color: '#000000',
                fontSize: 15,
                fontFamily: 'Inter, sans-serif',
                fontWeight: 500,
              }}
            >
              You&apos;re on the list. We&apos;ll be in touch.
            </span>
          </div>
        )}

        {status === 'error' && (
          <p
            style={{
              fontSize: 13,
              color: '#dc2626',
              marginBottom: 16,
              fontFamily: 'Inter, sans-serif',
              fontWeight: 500,
            }}
          >
            Please enter a valid email address.
          </p>
        )}

        {/* Social proof signals */}
        <div
          style={{
            display: 'flex',
            gap: 28,
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          {[
            'No credit card',
            'Setup in 2 minutes',
            'Privacy first',
          ].map((item, i, arr) => (
            <React.Fragment key={item}>
              <span
                style={{
                  fontSize: 13,
                  color: 'rgba(0,0,0,0.5)',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span style={{ color: '#000000' }}>✓</span>
                {item}
              </span>
              {i < arr.length - 1 && (
                <span style={{ color: 'rgba(0,0,0,0.2)', fontSize: 13 }}>·</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Mobile responsive adjustments */}
      <style>{`
        @media (max-width: 768px) {
          section > div {
            padding: 56px 32px !important;
          }
          section > div h2 {
            font-size: 36px !important;
          }
          section > div form {
            flex-direction: column !important;
            align-items: stretch !important;
          }
          section > div form input,
          section > div form button {
            width: 100% !important;
          }
        }
      `}</style>
    </section>
  );
}

export default CTA;
