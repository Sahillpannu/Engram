'use client';

import '@/components/landing/landing.css';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { useLandingReveal } from '@/hooks/useLandingReveal';
import HeroSection from '@/components/HeroSection';
import { TrustStrip } from '@/components/landing/TrustStrip';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { MemorySearchDemo } from '@/components/landing/MemorySearchDemo';
import { DailyBriefingDemo } from '@/components/landing/DailyBriefingDemo';
import { AIAssistantDemo } from '@/components/landing/AIAssistantDemo';
import { IntegrationsGrid } from '@/components/landing/IntegrationsGrid';
import { PrivacySection } from '@/components/landing/PrivacySection';
import { CTASection } from '@/components/landing/CTASection';
import { Footer } from '@/components/landing/footer';

export default function Home() {
  useScrollReveal();
  useLandingReveal();

  return (
    <main style={{ minHeight: '100vh' }}>
      <HeroSection />
      <div className="landing-below-hero">
        <TrustStrip />
        <HowItWorks />
        <MemorySearchDemo />
        <DailyBriefingDemo />
        <AIAssistantDemo />
        <IntegrationsGrid />
        <PrivacySection />
        <CTASection />
        <Footer />
      </div>
    </main>
  );
}
