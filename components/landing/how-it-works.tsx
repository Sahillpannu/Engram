'use client';

import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { SectionHeader } from './section-header';

const STEPS = [
  {
    num: '01',
    icon: '⚡',
    title: 'Signal Arrives',
    body: 'Email, calendar event, or Zoom meeting ends.',
  },
  {
    num: '02',
    icon: '🗄',
    title: 'Ingested & Embedded',
    body: 'Chunked into 500-token segments. Embedded via text-embedding-3-small. Stored in Qdrant.',
  },
  {
    num: '03',
    icon: '💬',
    title: 'You Ask',
    body: 'Natural language instruction. No commands. No forms.',
  },
  {
    num: '04',
    icon: '🔍',
    title: 'Memory + APIs Searched',
    body: 'Semantic search across all your history + live API calls simultaneously.',
  },
  {
    num: '05',
    icon: '✓',
    title: 'Action Taken',
    body: "Draft sent. Event created. Notion page saved. You're done.",
  },
];

// Maps active step index to breadcrumb word index
const CRUMB_MAP: Record<number, number> = { 0: 0, 1: 1, 2: 1, 3: 2, 4: 3 };
const CRUMB_WORDS = ['Signal', 'Memory', 'Reasoning', 'Action'];

const CARD: React.CSSProperties = {
  background: 'var(--landing-card, #fffdf9)',
  border: '1px solid var(--landing-border, #e8dccb)',
  borderRadius: 24,
  padding: 28,
  flex: 1,
  position: 'relative',
  transition: 'border-color 0.4s ease, background 0.4s ease, box-shadow 0.4s ease, transform 0.3s ease, opacity 0.4s ease',
  boxShadow: 'var(--landing-shadow, 0 30px 80px rgba(90,55,20,0.06))',
};

// ── Sakura petals ─────────────────────────────────────────────────────────────
const DESKTOP_COUNT = 15;
const MOBILE_COUNT = 8;
// Asymmetrical teardrop — sakura-petal silhouette with soft cleft at tip
const PETAL_PATH = 'M7,12 C2,12 1,7 3,4 C4,2 6,1 7,1 C8,1 10,2 11,4 C13,7 12,12 7,12 Z';
const PETAL_COLOR = '#d8a9b0';

type Petal = {
  id: number;
  size: number;
  left: string;
  delay: number;
  fallDuration: number;
  opacity: number;
  d1: number; d2: number; d3: number; d4: number; // horizontal drift at each quarter
  s1: number; s2: number; s3: number; s4: number; // rotation at each quarter
};

function generatePetals(count: number): Petal[] {
  const petals: Petal[] = [];
  for (let i = 0; i < count; i++) {
    petals.push({
      id: i,
      size: 8 + Math.random() * 10,             // 8–18px
      left: `${Math.random() * 100}%`,
      delay: Math.random() * 20,
      fallDuration: 18 + Math.random() * 22,     // 18–40s
      opacity: 0.15 + Math.random() * 0.2,       // 0.15–0.35
      d1: -20 + Math.random() * 40,
      d2: -25 + Math.random() * 50,
      d3: -20 + Math.random() * 40,
      d4: -15 + Math.random() * 30,
      s1: Math.random() * 360,
      s2: Math.random() * 360,
      s3: Math.random() * 360,
      s4: Math.random() * 360,
    });
  }
  return petals;
}

export function HowItWorks() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hasAppeared, setHasAppeared] = useState(false);
  const [entered, setEntered] = useState<number[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [petalCount, setPetalCount] = useState(DESKTOP_COUNT);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cycleStartRef = useRef(false);
  const petals = useMemo(() => generatePetals(petalCount), [petalCount]);

  // Detect reduced motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Responsive petal count
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    setPetalCount(mq.matches ? MOBILE_COUNT : DESKTOP_COUNT);
    const handler = (e: MediaQueryListEvent) =>
      setPetalCount(e.matches ? MOBILE_COUNT : DESKTOP_COUNT);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // IntersectionObserver: start cards on first entry, pause/resume petals
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          if (!cycleStartRef.current) {
            cycleStartRef.current = true;
            setHasAppeared(true);
            // Stagger entrance: one card every 100ms
            for (let i = 0; i < STEPS.length; i++) {
              const delay = i * 100;
              setTimeout(() => setEntered((prev) => [...prev, i]), delay);
            }
            // Start auto-cycle after all cards have entered
            const totalDelay = STEPS.length * 100 + 400;
            setTimeout(() => {
              if (!reducedMotion) setActiveIdx(0);
            }, totalDelay);
          }
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reducedMotion]);

  // Pause/resume petals via animation-play-state
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const layer = el.querySelector('.sakura-layer') as HTMLElement | null;
    if (!layer) return;
    if (paused || !visible) {
      layer.dataset.paused = 'true';
    } else {
      delete layer.dataset.paused;
    }
  }, [paused, visible]);

  // Auto-cycle timer
  useEffect(() => {
    if (activeIdx === null || hovered || reducedMotion) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setActiveIdx((prev) => (prev !== null ? (prev + 1) % STEPS.length : 0));
    }, 2800);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [activeIdx, hovered, reducedMotion]);

  // Show first step statically under reduced motion
  const displayIdx = reducedMotion ? 2 : activeIdx; // middle step when static

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      style={{
        background: 'var(--landing-bg, #faf6f0)',
        padding: '120px 24px',
        borderTop: '1px solid var(--landing-border, #e8dccb)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Ambient warm glow behind the row */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '55%',
          transform: 'translate(-50%, -50%)',
          width: 800,
          height: 400,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(217,119,6,0.04) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Sakura petals — decorative atmosphere */}
      {hasAppeared && !reducedMotion && (
        <div className="sakura-layer" aria-hidden="true">
          {petals.map((p) => (
            <div
              key={p.id}
              className="sakura-petal"
              style={{
                position: 'absolute',
                left: p.left,
                top: '-40px',
                width: p.size,
                height: p.size * 1.35,
                opacity: p.opacity,
                '--petal-opacity': p.opacity,
                '--d1': `${p.d1}px`,
                '--d2': `${p.d2}px`,
                '--d3': `${p.d3}px`,
                '--d4': `${p.d4}px`,
                '--s1': `${p.s1}deg`,
                '--s2': `${p.s2}deg`,
                '--s3': `${p.s3}deg`,
                '--s4': `${p.s4}deg`,
                animation: `petalFall ${p.fallDuration}s ease-in-out ${p.delay}s infinite`,
              } as React.CSSProperties}
            >
              <svg viewBox="0 0 14 14" width={p.size} height={p.size * 1.35}>
                <path d={PETAL_PATH} fill={PETAL_COLOR} />
              </svg>
            </div>
          ))}
        </div>
      )}

      <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <SectionHeader
          label="Architecture"
          title={<>How Engram Thinks</>}
          subtitle="Signal in. Memory grows. Intelligence emerges."
          align="left"
        />

        {/* Pipeline breadcrumb — tighter to cards */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
            gap: 8,
          }}
        >
          {CRUMB_WORDS.map((word, i) => {
            const isActive = !reducedMotion && activeIdx !== null && CRUMB_MAP[activeIdx] === i;
            return (
              <React.Fragment key={word}>
                {i > 0 && (
                  <span
                    style={{
                      fontSize: 10,
                      color: isActive ? 'rgba(217,119,6,0.4)' : 'var(--landing-text-muted, #9b8a7a)',
                      transition: 'color 0.4s ease',
                    }}
                  >
                    →
                  </span>
                )}
                <span
                  style={{
                    fontSize: 11,
                    fontFamily: "'JetBrains Mono', monospace",
                    letterSpacing: '0.05em',
                    color: isActive ? 'var(--landing-accent, #d97706)' : 'var(--landing-text-muted, #9b8a7a)',
                    fontWeight: isActive ? 600 : 400,
                    transition: 'color 0.4s ease, font-weight 0.4s ease',
                  }}
                >
                  {word}
                </span>
              </React.Fragment>
            );
          })}
        </div>

        {/* Stepper — 5 cards in a row */}
        <div
          className="stepper-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 0,
            alignItems: 'stretch',
          }}
        >
          {STEPS.map((step, idx) => {
            const isLast = idx === STEPS.length - 1;
            const isPrevActive = idx > 0 && activeIdx !== null && activeIdx >= idx;
            const isCurActive = activeIdx === idx;
            const isFilled = activeIdx !== null && activeIdx > idx;
            const hasEntered = entered.includes(idx) || reducedMotion;

            return (
              <div
                key={step.num}
                className="step-column"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  opacity: hasEntered ? 1 : 0,
                  transform: hasEntered ? 'translateY(0)' : 'translateY(20px)',
                  transition: `opacity 0.5s ease, transform 0.5s ease`,
                  transitionDelay: `${idx * 100}ms`,
                }}
              >
                {/* Connector line between cards */}
                {!isLast && (
                  <div
                    className="connector-line"
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 24,
                      height: 2,
                      zIndex: 1,
                      overflow: 'hidden',
                      borderRadius: 1,
                      background: isFilled
                        ? 'var(--landing-accent, #d97706)'
                        : isCurActive
                        ? 'rgba(217,119,6,0.4)'
                        : 'var(--landing-border-soft, rgba(160,110,60,0.15))',
                      transition: 'background 0.5s ease',
                    }}
                  >
                    {/* Traveling dot on the active card's outgoing connector */}
                    {isCurActive && !reducedMotion && (
                      <div
                        style={{
                          position: 'absolute',
                          right: -4,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: 'var(--landing-accent, #d97706)',
                          animation: 'travelDot 2.8s ease-in-out infinite',
                        }}
                      />
                    )}
                  </div>
                )}

                {/* Card */}
                <div
                  style={{
                    ...CARD,
                    marginRight: isLast ? 0 : 12,
                    marginLeft: idx === 0 ? 0 : 12,
                    background: isCurActive
                      ? 'linear-gradient(160deg, #fffdf9 0%, #f6ede2 100%)'
                      : 'var(--landing-card, #fffdf9)',
                    borderColor: isCurActive
                      ? 'rgba(217,119,6,0.35)'
                      : 'var(--landing-border, #e8dccb)',
                    boxShadow: isCurActive
                      ? '0 0 0 1px rgba(217,119,6,0.15), var(--landing-shadow, 0 30px 80px rgba(90,55,20,0.14))'
                      : 'var(--landing-shadow, 0 30px 80px rgba(90,55,20,0.06))',
                    opacity: activeIdx === null ? 1 : isCurActive ? 1 : 0.6,
                    cursor: 'default',
                  }}
                  onMouseEnter={() => setHovered(true)}
                  onMouseLeave={() => setHovered(false)}
                >
                  {/* Step number badge */}
                  <div
                    style={{
                      display: 'inline-flex',
                      width: 'fit-content',
                      background: isCurActive
                        ? 'var(--landing-accent, #d97706)'
                        : 'var(--landing-bg-alt, #f3ece3)',
                      border: isCurActive
                        ? '1px solid rgba(217,119,6,0.5)'
                        : '1px solid var(--landing-border, #e8dccb)',
                      borderRadius: 6,
                      padding: '3px 10px',
                      fontSize: 10,
                      fontFamily: "'JetBrains Mono', monospace",
                      color: isCurActive ? '#ffffff' : 'var(--landing-text-muted, #9b8a7a)',
                      marginBottom: 20,
                      fontWeight: 600,
                      letterSpacing: '0.05em',
                      transition: 'all 0.4s ease',
                      boxShadow: isCurActive ? '0 2px 8px rgba(217,119,6,0.25)' : 'none',
                    }}
                  >
                    {step.num}
                  </div>

                  {/* Icon square with depth */}
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: isCurActive
                        ? 'linear-gradient(135deg, #d97706, #b45309)'
                        : 'linear-gradient(135deg, var(--landing-bg-alt, #f3ece3), #e8dccb)',
                      border: isCurActive
                        ? '1px solid rgba(217,119,6,0.5)'
                        : '1px solid var(--landing-border, #e8dccb)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                      marginBottom: 16,
                      transition: 'all 0.4s ease',
                      boxShadow: isCurActive
                        ? '0 0 20px rgba(217,119,6,0.2), inset 0 1px 0 rgba(255,255,255,0.2)'
                        : 'inset 0 1px 0 rgba(255,255,255,0.4)',
                    }}
                  >
                    <span
                      style={{
                        filter: isCurActive ? 'grayscale(0) brightness(1)' : 'grayscale(0.5) opacity(0.7)',
                        transition: 'filter 0.4s ease',
                      }}
                    >
                      {step.icon}
                    </span>
                  </div>

                  {/* Title */}
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: isCurActive ? 'var(--landing-accent, #d97706)' : 'var(--landing-text, #2b2118)',
                      marginBottom: 10,
                      letterSpacing: '-0.01em',
                      fontFamily: 'Inter, sans-serif',
                      lineHeight: 1.4,
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: 4,
                      transition: 'color 0.4s ease',
                    }}
                  >
                    {step.title}
                    {isCurActive && !reducedMotion && (
                      <span
                        style={{
                          animation: 'blink 1s step-end infinite',
                          fontSize: 12,
                        }}
                      >
                        |
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div
                    style={{
                      fontSize: 13,
                      color: isCurActive ? 'var(--landing-text, #2b2118)' : 'var(--landing-text-secondary, #6b5b4b)',
                      lineHeight: 1.6,
                      fontFamily: 'Inter, sans-serif',
                      transition: 'color 0.4s ease',
                    }}
                  >
                    {step.body}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes travelDot {
          0% { right: -4px; opacity: 1; }
          50% { right: calc(100% + 4px); opacity: 0.4; }
          51% { right: calc(100% + 4px); opacity: 1; }
          100% { right: -4px; opacity: 1; }
        }
        @keyframes petalFall {
          0%   { transform: translate3d(0, -5vh, 0) rotate(0deg);   opacity: 0; }
          5%   { opacity: var(--petal-opacity, 0.25); }
          25%  { transform: translate3d(var(--d1, 12px), 25vh, 0)  rotate(var(--s1, 90deg)); }
          50%  { transform: translate3d(var(--d2, -10px), 50vh, 0) rotate(var(--s2, 180deg)); }
          75%  { transform: translate3d(var(--d3, 8px), 75vh, 0)   rotate(var(--s3, 270deg)); }
          85%  { opacity: var(--petal-opacity, 0.25); }
          100% { transform: translate3d(var(--d4, -6px), 105vh, 0) rotate(var(--s4, 360deg)); opacity: 0; }
        }
        .sakura-layer {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
        }
        .sakura-layer[data-paused] .sakura-petal {
          animation-play-state: paused !important;
        }
        @media (prefers-reduced-motion: reduce) {
          .sakura-layer { display: none !important; }
        }
        @media (max-width: 768px) {
          .stepper-grid {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
          .connector-line {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
}

export default HowItWorks;
