'use client';

import '@/components/landing/landing.css';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { useLandingReveal } from '@/hooks/useLandingReveal';
import HeroSection from '@/components/HeroSection';
import { TrustStrip } from '@/components/landing/TrustStrip';
import { StatsBar } from '@/components/landing/stats-bar';
import { Ticker } from '@/components/landing/ticker';
import { FeaturesBento } from '@/components/landing/features-bento';
import { HowItWorks } from '@/components/landing/how-it-works';
import { MemorySearchDemo } from '@/components/landing/MemorySearchDemo';
import { DailyBriefingDemo } from '@/components/landing/DailyBriefingDemo';
import { AIAssistantDemo } from '@/components/landing/AIAssistantDemo';
import { Integrations } from '@/components/landing/integrations';
import { PrivacySection } from '@/components/landing/PrivacySection';
import { CTA } from '@/components/landing/cta';
import { Footer } from '@/components/landing/footer';
import SakuraPetals from '@/components/landing/SakuraPetals';

export default function Home() {
  useScrollReveal();
  useLandingReveal();

  return (
    <main style={{ minHeight: '100vh' }}>
      <HeroSection />
      <SakuraPetals />
      <div className="landing-below-hero">
        <TrustStrip />
        <StatsBar />
        <Ticker />
        <HowItWorks />
        <FeaturesBento />
        <MemorySearchDemo />
        <DailyBriefingDemo />
        <AIAssistantDemo />
        <Integrations />
        <PrivacySection />
        <CTA />
        <Footer />
      </div>
    </main>
  );
}
