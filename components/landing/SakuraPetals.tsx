'use client';

import { useState, useEffect } from 'react';
import './sakura.css';

/* ------------------------------------------------------------------ */
/*  Petal shapes — two subtle variants for organic variety             */
/* ------------------------------------------------------------------ */
const PATHS = [
  // wider teardrop
  'M12 2 C14 4 17 8 17 13 C17 17 14 20 12 21 C10 20 7 17 7 13 C7 8 10 4 12 2 Z',
  // narrower elongated
  'M12 3 C13.5 4.5 16 8 16 13 C16 17 13.5 19.5 12 20 C10.5 19.5 8 17 8 13 C8 8 10.5 4.5 12 3 Z',
];

const COLORS = [
  '#f4a35e',
  '#e8923f',
  '#d97706',
  '#f59e0b',
  '#f0b27a',
  '#e09850',
  '#f2c08a',
  '#dc8a3a',
];

/* ------------------------------------------------------------------ */
/*  Helper — seeded-ish random range                                   */
/* ------------------------------------------------------------------ */
const rand = (min: number, max: number) => Math.random() * (max - min) + min;

/* ------------------------------------------------------------------ */
/*  Petal config                                                       */
/* ------------------------------------------------------------------ */
interface Petal {
  id: number;
  variant: 0 | 1;
  size: number;
  startX: number;
  startY: number;
  fallDuration: number;
  swayDuration: number;
  swayAmount: number;
  rotateDuration: number;
  delay: number;
  opacity: number;
  color: string;
}

function createPetals(count: number): Petal[] {
  const petals: Petal[] = [];
  for (let i = 0; i < count; i++) {
    petals.push({
      id: i,
      variant: (i % 2) as 0 | 1,
      size: rand(8, 18),
      startX: rand(0, 100),
      startY: rand(-20, -5),
      fallDuration: rand(10, 20),
      swayDuration: rand(3, 6),
      swayAmount: rand(20, 60),
      rotateDuration: rand(4, 10),
      delay: rand(0, 12),
      opacity: rand(0.12, 0.3),
      color: COLORS[i % COLORS.length],
    });
  }
  return petals;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function SakuraPetals() {
  const [mounted, setMounted] = useState(false);
  const [petals, setPetals] = useState<Petal[]>([]);
  const [visible, setVisible] = useState(false);

  /* ── Mount guard — no random values during SSR ── */
  useEffect(() => {
    const isDesktop = window.innerWidth >= 768;
    setPetals(createPetals(isDesktop ? 16 : 8));
    setMounted(true);
  }, []);

  /* ── Scroll gating via IntersectionObserver on #hero ── */
  useEffect(() => {
    if (!mounted) return;
    const hero = document.getElementById('hero');
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(!entry.isIntersecting);
      },
      { threshold: 0 },
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, [mounted]);

  /* ── Tab-visibility pause ── */
  useEffect(() => {
    if (!mounted) return;
    const container = document.querySelector<HTMLElement>('.sakura-container');

    const handleVisibility = () => {
      if (!container) return;
      container.dataset.paused = document.hidden ? 'true' : 'false';
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibility);
  }, [mounted]);

  /* ── Nothing during SSR — matches server null to client null ── */
  if (!mounted) return null;

  return (
    <div
      className={`sakura-container${visible ? ' is-visible' : ''}`}
      aria-hidden="true"
      data-paused="false"
    >
      {petals.map((p) => (
        <div
          key={p.id}
          className="sakura-petal"
          style={{
            left: `${p.startX}%`,
            top: `${p.startY}vh`,
            width: p.size,
            height: p.size,
            '--fall-duration': `${p.fallDuration}s`,
            '--sway-duration': `${p.swayDuration}s`,
            '--sway-amount': `${p.swayAmount}px`,
            '--spin-duration': `${p.rotateDuration}s`,
            '--delay': `${p.delay}s`,
          } as React.CSSProperties}
        >
          <svg
            viewBox="0 0 24 24"
            fill={p.color}
            width="100%"
            height="100%"
            style={{ opacity: p.opacity }}
            aria-hidden="true"
          >
            <path d={PATHS[p.variant]} />
          </svg>
        </div>
      ))}
    </div>
  );
}
