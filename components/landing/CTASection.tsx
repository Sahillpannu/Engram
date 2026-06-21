'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, LogIn } from 'lucide-react';

const loadRazorpayScript = () => {
  return new Promise<boolean>((resolve) => {
    if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export function CTASection() {
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = React.useState<string | null>(null);

  React.useEffect(() => {
    loadRazorpayScript();
  }, []);

  const plans = [
    {
      name: 'Individual',
      priceLabel: '₹999',
      priceINR: 999,
      features: ['Basic AI Assistant', 'Up to 100 meetings/month', 'Email summarization', 'Standard support'],
      popular: false,
    },
    {
      name: 'Team',
      priceLabel: '₹2,499',
      priceINR: 2499,
      features: ['Advanced AI Assistant', 'Unlimited meetings', 'Team collaboration tools', 'Priority support'],
      popular: true,
    },
    {
      name: 'Enterprise',
      priceLabel: '₹9,999',
      priceINR: 9999,
      features: ['Custom AI models', 'Dedicated account manager', 'On-premise deployment', '24/7 SLA support'],
      popular: false,
    },
  ] as const;

  const handleSubscribe = async (planName: string, priceINR: number) => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please log in first before purchasing a subscription.');
      router.push('/login');
      return;
    }

    setLoadingPlan(planName);
    try {
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount: priceINR, currency: 'INR', planName }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || 'Failed to create order');
      }

      const RazorpayCtor = (window as unknown as { Razorpay?: new (opts: unknown) => { open: () => void } }).Razorpay;
      if (!RazorpayCtor) {
        throw new Error('Razorpay checkout failed to load. Please refresh and try again.');
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'YOUR_RAZORPAY_KEY_ID',
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'Engram AI',
        description: `Subscription for ${planName} Plan`,
        order_id: orderData.order.id,
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const verifyRes = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });

          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            throw new Error(verifyData.error || 'Payment verification failed');
          }

          localStorage.setItem('token', verifyData.token);
          document.cookie = `token=${verifyData.token}; path=/; max-age=86400; SameSite=Lax`;
          alert(`Successfully subscribed to ${planName} Plan!`);
          router.push('/dashboard');
        },
        theme: { color: '#d97706' },
      };

      const payment = new RazorpayCtor(options);
      payment.open();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <section id="pricing" className="landing-section landing-section--alt">
      <div className="landing-container">
        <div className="landing-pricing-header landing-fade">
          <p className="landing-eyebrow">Get Started</p>
          <h2 className="landing-h2">Login or pick your plan</h2>
          <p className="landing-body">If you already have an account, jump back in. New users can subscribe directly from here.</p>
        </div>

        <div className="landing-card landing-fade" style={{ marginBottom: '24px', padding: '24px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--landing-text)', marginBottom: '4px' }}>
                Already using Engram?
              </div>
              <div style={{ fontSize: '14px', color: 'var(--landing-text-secondary)' }}>
                Continue to your workspace and pick up where you left off.
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => router.push('/login')}
                className="landing-btn landing-btn--dark"
                style={{ width: 'auto', display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 18px' }}
              >
                <LogIn size={15} />
                Login
              </button>
              <button
                type="button"
                onClick={() => router.push('/signup')}
                className="landing-btn landing-btn--light"
                style={{ width: 'auto', padding: '10px 18px' }}
              >
                Create account
              </button>
            </div>
          </div>
        </div>

        <div className="landing-pricing-grid landing-fade">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`landing-price-card ${plan.popular ? 'landing-price-card--pro' : 'landing-price-card--free'}`}
            >
              {plan.popular && <div className="landing-price-badge">Most Popular</div>}
              <div>
                <p className="landing-price-name">{plan.name}</p>
                <div className="landing-price-amount">
                  <span className="landing-price-value">{plan.priceLabel}</span>
                  <span className="landing-price-period">/ month</span>
                </div>
              </div>
              <ul className="landing-price-features">
                {plan.features.map((feature) => (
                  <li key={feature} className="landing-price-feature">
                    <span className="landing-price-feature-dot" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => handleSubscribe(plan.name, plan.priceINR)}
                disabled={loadingPlan === plan.name}
                className={plan.popular ? 'landing-btn landing-btn--dark' : 'landing-btn landing-btn--light'}
              >
                {loadingPlan === plan.name ? 'Processing...' : `Subscribe ${plan.name}`}
              </button>
            </div>
          ))}
        </div>

        <div className="landing-container--narrow landing-fade" style={{ textAlign: 'center', marginTop: '28px' }}>
          <button
            type="button"
            onClick={() => router.push('/signup')}
            className="landing-btn landing-btn--dark landing-btn--inline"
          >
            Start using Engram free
            <ArrowRight size={16} strokeWidth={1.75} />
          </button>
          <p className="landing-cta-note">No credit card required for free onboarding</p>
        </div>
      </div>
    </section>
  );
}

export default CTASection;
