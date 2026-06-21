'use client';

import '@/components/landing/landing.css';
import React from 'react';
import { useRouter } from 'next/navigation';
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

function LandingContent() {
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

export default function Home() {
  const router = useRouter();
  const [isCheckingSession, setIsCheckingSession] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    const checkSession = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        if (active) setIsCheckingSession(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          document.cookie = `token=${token}; path=/; max-age=86400; SameSite=Lax`;
          router.replace('/dashboard');
          return;
        }
      } catch {
        // Ignore network errors and continue to landing page
      }

      localStorage.removeItem('token');
      document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      if (active) setIsCheckingSession(false);
    };

    checkSession();
    return () => { active = false; };
  }, [router]);

  if (isCheckingSession) {
    return null;
  }

  return <LandingContent />;
}
