'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

export default function HeroSection() {
  const router = useRouter();
  return (
    <section
      id="hero"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '80px 24px 60px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
        }}
      >
        <source src="/background2.mp4" type="video/mp4" />
      </video>

      {/* Dark overlay — restores the cinematic dark tint over the video */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.55)',
        zIndex: 1,
      }} />

      {/* Content wrapper */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
        }}
      >
        {/* Eyebrow */}
        <p
          className="font-mono-custom reveal"
          style={{
            fontSize: 14,
            fontWeight: 600,
            letterSpacing: '0.3em',
            color: '#c9a84c',
            marginBottom: 48,
            textTransform: 'uppercase',
          }}
        >
          ENGRAM · AI INFRASTRUCTURE
        </p>

        {/* Gravitational lens animation replaced by background image */}
        {/* 
        <div className="reveal" style={{ animationDelay: '100ms' }}>
          <GravitationalLens scale={1} />
        </div> 
        */}

        {/* Headline */}
        <h1
          className="font-mono-custom reveal"
          style={{
            fontSize: 'clamp(56px, 9vw, 110px)',
            fontWeight: 700,
            letterSpacing: '-0.03em',
            textAlign: 'center',
            textTransform: 'uppercase',
            lineHeight: 1.05,
            marginTop: 40,
            color: 'rgba(255,255,255,0.92)',
            animationDelay: '200ms',
          }}
        >
          THE <span style={{
            filter: 'drop-shadow(0 0 12px rgba(201,168,76,0.8))',
          }}>
            BR
            <span
              style={{
                opacity: 0.38,
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 400,
                letterSpacing: '-0.01em',
                textDecoration: 'none',
              }}
            >
              (
            </span>
            AI
            <span
              style={{
                opacity: 0.38,
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 400,
                letterSpacing: '-0.01em',
                textDecoration: 'none',
              }}
            >
              )
            </span>
            N
          </span> YOUR<br />
          COMPANY NEVER HAD.
        </h1>

        {/* Subheadline */}
        <p
          className="reveal"
          style={{
            fontSize: 17,
            color: 'rgba(255,255,255,0.5)',
            maxWidth: 460,
            textAlign: 'center',
            lineHeight: 1.7,
            marginTop: 24,
            animationDelay: '300ms',
          }}
        >
          Every meeting, email, and document — understood, connected, and acted on.
          Automating work, one click at a time.
        </p>

        {/* CTA Row */}
        <div
          className="reveal"
          style={{
            display: 'flex',
            gap: 16,
            marginTop: 40,
            alignItems: 'center',
            flexWrap: 'wrap',
            justifyContent: 'center',
            animationDelay: '400ms',
          }}
        >
          <button
            id="hero-cta-login"
            onClick={() => router.push('/login')}
            style={{
              borderRadius: 999,
              border: '1px solid #c9a84c',
              color: '#c9a84c',
              background: 'transparent',
              padding: '12px 32px',
              fontSize: 15,
              fontFamily: 'Inter, sans-serif',
              cursor: 'pointer',
              transition: 'all 200ms ease',
              fontWeight: 500,
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLButtonElement).style.background = '#c9a84c';
              (e.target as HTMLButtonElement).style.color = '#050508';
              (e.target as HTMLButtonElement).style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.background = 'transparent';
              (e.target as HTMLButtonElement).style.color = '#c9a84c';
              (e.target as HTMLButtonElement).style.transform = 'scale(1)';
            }}
          >
            Login
          </button>

          <button
            id="hero-cta-pricing"
            onClick={() => {
              const pricing = document.getElementById('pricing');
              if (pricing) {
                pricing.scrollIntoView({ behavior: 'smooth', block: 'start' });
                return;
              }
              router.push('/#pricing');
            }}
            style={{
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.15)',
              color: 'rgba(255,255,255,0.80)',
              background: 'rgba(255,255,255,0.06)',
              padding: '12px 32px',
              fontSize: 15,
              fontFamily: 'Inter, sans-serif',
              cursor: 'pointer',
              transition: 'all 200ms ease',
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLButtonElement).style.background = 'rgba(255,255,255,0.10)';
              (e.target as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.25)';
              (e.target as HTMLButtonElement).style.color = 'white';
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.background = 'rgba(255,255,255,0.06)';
              (e.target as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.15)';
              (e.target as HTMLButtonElement).style.color = 'rgba(255,255,255,0.80)';
            }}
          >
            Pricing
          </button>

        </div>

        {/* Scroll indicator */}
        <div
          className="reveal"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginTop: 64,
            gap: 8,
            animationDelay: '500ms',
          }}
        >
          <div
            className="animate-scroll-line"
            style={{
              width: 1,
              height: 56,
              background: 'linear-gradient(to bottom, transparent, #c9a84c, transparent)',
              opacity: 0.4,
            }}
          />
          <span
            className="font-mono-custom"
            style={{
              fontSize: 10,
              color: 'rgba(255,255,255,0.4)',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
            }}
          >
            scroll
          </span>
        </div>
      </div>
    </section>
  );
}
