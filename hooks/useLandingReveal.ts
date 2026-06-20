'use client';

import { useEffect } from 'react';

export function useLandingReveal() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    document.documentElement.classList.add('landing-js');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    const els = document.querySelectorAll('.landing-fade');
    els.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);
}
