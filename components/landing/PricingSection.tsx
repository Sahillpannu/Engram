'use client';

import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    desc: 'Everything you need to get started.',
    features: ['100 AI requests/day', 'Basic memory', 'Gmail access', 'Daily briefing'],
    cta: 'Start free',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: 'per month',
    desc: 'For people who rely on Engram every day.',
    features: [
      'Unlimited AI requests',
      'Advanced memory',
      'Priority access',
      'Calendar + meeting sync',
      'Export & privacy controls',
    ],
    cta: 'Get Pro',
    highlight: true,
  },
];

export function PricingSection() {
  const router = useRouter();

  return (
    <section id="pricing" className="landing-section">
      <div className="landing-container">
        <div className="landing-pricing-header landing-fade">
          <p
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: 'var(--landing-accent, #d97706)',
              marginBottom: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: '#d97706',
                boxShadow: '0 0 0 6px rgba(217,119,6,0.12)',
                display: 'inline-block',
              }}
            />
            2,400+ engineers already using Engram
          </p>
          <h2 className="landing-h2">Simple, honest pricing.</h2>
          <p className="landing-body">Start free. Upgrade when you need more. No hidden fees.</p>
        </div>

        <div className="landing-pricing-grid">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`landing-price-card landing-fade ${
                plan.highlight ? 'landing-price-card--pro' : 'landing-price-card--free'
              }`}
            >
              {plan.highlight && <div className="landing-price-badge">Recommended</div>}
              <div>
                <p className="landing-price-name">{plan.name}</p>
                <div className="landing-price-amount">
                  <span className="landing-price-value">{plan.price}</span>
                  <span className="landing-price-period">/{plan.period}</span>
                </div>
                <p className="landing-price-desc">{plan.desc}</p>
              </div>
              <ul className="landing-price-features">
                {plan.features.map((f) => (
                  <li key={f} className="landing-price-feature">
                    <Check size={14} strokeWidth={2.5} color={plan.highlight ? 'rgba(255,255,255,0.5)' : '#d97706'} style={{ flexShrink: 0, marginTop: 2 }} />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => router.push(plan.highlight ? '/pricing' : '/signup')}
                className={`landing-btn ${plan.highlight ? 'landing-btn--light' : 'landing-btn--dark'}`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PricingSection;
