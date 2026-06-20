'use client';

import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

export function CTASection() {
  const router = useRouter();

  return (
    <section className="landing-cta">
      <div className="landing-container--narrow landing-fade">
        <h2 className="landing-h2" style={{ marginBottom: '2rem' }}>
          Never forget anything important again.
        </h2>
        <button
          type="button"
          onClick={() => router.push('/signup')}
          className="landing-btn landing-btn--dark landing-btn--inline"
        >
          Start using Engram free
          <ArrowRight size={16} strokeWidth={1.75} />
        </button>
        <p className="landing-cta-note">No credit card required</p>
      </div>
    </section>
  );
}

export default CTASection;
