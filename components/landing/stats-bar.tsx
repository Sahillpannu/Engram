'use client';

import React, { useEffect, useRef, useState } from 'react';

const STATS_RAW = [
  { value: 20, prefix: '', suffix: '', unit: 'tools', label: 'Registered agent capabilities' },
  { value: 1536, prefix: '', suffix: '', unit: 'dims', label: 'OpenAI embedding dimensions' },
  { value: 100, prefix: '<', suffix: '', unit: 'ms', label: 'Average retrieval time' },
  { value: 100, prefix: '', suffix: '', unit: '%', label: 'Tenant data isolation' },
];

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function AnimatedStat({ raw, prefix }: { raw: typeof STATS_RAW[number]; prefix: string }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1500;
          const start = performance.now();
          const target = raw.value;

          function tick(now: number) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = easeOutCubic(progress);
            setDisplay(Math.round(eased * target));
            if (progress < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [raw.value]);

  // Reset on mount so animation re-triggers if component remounts
  useEffect(() => {
    started.current = false;
    setDisplay(0);
  }, []);

  return (
    <span ref={ref} style={{ fontSize: 72, fontWeight: 800, color: 'var(--landing-text, #2b2118)', letterSpacing: '-0.04em', lineHeight: 1, fontFamily: 'Inter, sans-serif' }}>
      {prefix}{display}{raw.suffix}
    </span>
  );
}

export function StatsBar() {
  return (
    <section
      style={{
        background: 'var(--landing-bg, #faf6f0)',
        borderTop: '1px solid var(--landing-border-soft, rgba(160,110,60,0.15))',
        borderBottom: '1px solid var(--landing-border-soft, rgba(160,110,60,0.15))',
        position: 'relative',
      }}
    >
      {/* Subtle dot texture background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            radial-gradient(circle, rgba(217,119,6,0.04) 1px, transparent 1px)
          `,
          backgroundSize: '32px 32px',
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
        {STATS_RAW.map((s, i) => (
          <div
            key={i}
            className="stats-item"
            style={{
              padding: '64px 32px',
              textAlign: 'center',
              borderRight:
                i < 3 ? '1px solid var(--landing-border-soft, rgba(160,110,60,0.15))' : 'none',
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
              <AnimatedStat raw={s} prefix={s.prefix} />
              <span
                style={{
                  fontSize: 18,
                  color: 'var(--landing-accent, #d97706)',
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
                color: 'var(--landing-text-muted, #9b8a7a)',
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
            border-bottom: 1px solid var(--landing-border-soft, rgba(160,110,60,0.15)) !important;
          }
          .stats-item:nth-child(even) {
            border-right: none !important;
          }
          .stats-item:nth-child(odd) {
            border-right: 1px solid var(--landing-border-soft, rgba(160,110,60,0.15)) !important;
          }
          .stats-item:nth-last-child(-n+2) {
            border-bottom: none !important;
          }
        }
        @media (max-width: 480px) {
          .stats-grid {
            grid-template-columns: 1fr !important;
          }
          .stats-item {
            border-right: none !important;
            border-bottom: 1px solid var(--landing-border-soft, rgba(160,110,60,0.15)) !important;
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
