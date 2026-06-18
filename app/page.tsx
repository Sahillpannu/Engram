'use client';

import { useScrollReveal } from '@/hooks/useScrollReveal';
import HeroSection from '@/components/HeroSection';
import { Ticker } from '@/components/landing/ticker';
import { FeaturesBento } from '@/components/landing/features-bento';
import { HowItWorks } from '@/components/landing/how-it-works';
import { StatsBar } from '@/components/landing/stats-bar';
import { Integrations } from '@/components/landing/integrations';
import { CTA } from '@/components/landing/cta';
import { Footer } from '@/components/landing/footer';

export default function Home() {
  useScrollReveal();

  return (
    <main style={{ background: '#0a0a0a', minHeight: '100vh' }}>
      <HeroSection />
      <Ticker />
      <FeaturesBento />
      <HowItWorks />
      <StatsBar />
      <Integrations />
      <CTA />
      <Footer />
    </main>
  );
}
