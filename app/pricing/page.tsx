'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

// Load Razorpay Script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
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

function PricingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get('reason');
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  useEffect(() => {
    loadRazorpayScript();
  }, []);

  const handleSubscribe = async (planName: string, priceINR: number) => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please log in first before purchasing a subscription.');
      router.push('/login');
      return;
    }

    setLoadingPlan(planName);
    try {
      // 1. Create order on backend
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ amount: priceINR, currency: 'INR', planName }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create order');
      }

      // 2. Open Razorpay Checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'YOUR_RAZORPAY_KEY_ID',
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'Engram AI',
        description: `Subscription for ${planName} Plan`,
        order_id: data.order.id,
        handler: async function (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
          // 3. Verify payment on backend
          const verifyRes = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });

          const verifyData = await verifyRes.json();
          if (verifyRes.ok) {
            // Update token in localStorage & cookies
            localStorage.setItem('token', verifyData.token);
            document.cookie = `token=${verifyData.token}; path=/; max-age=86400; SameSite=Lax`;
            alert(`Successfully subscribed to ${planName} Plan!`);
            router.push('/dashboard');
          } else {
            alert('Payment verification failed: ' + verifyData.error);
          }
        },
        prefill: {
          name: 'Demo User',
          email: 'demo@example.com',
          contact: '9999999999',
        },
        theme: {
          color: '#c9a84c',
        },
      };

      const paymentObject = new (window as unknown as { Razorpay: new (opts: unknown) => { open: () => void } }).Razorpay(options);
      paymentObject.open();

    } catch (error: unknown) {
      alert(error instanceof Error ? error.message : String(error));
    } finally {
      setLoadingPlan(null);
    }
  };

  const plans = [
    {
      name: 'Individual',
      price: '₹999',
      priceINR: 999,
      features: ['Basic AI Assistant', 'Up to 100 meetings/month', 'Email summarization', 'Standard Support'],
      popular: false,
    },
    {
      name: 'Team',
      price: '₹2,499',
      priceINR: 2499,
      features: ['Advanced AI Assistant', 'Unlimited meetings', 'Team collaboration tools', 'Priority Support'],
      popular: true,
    },
    {
      name: 'Enterprise',
      price: '₹9,999',
      priceINR: 9999,
      features: ['Custom AI Models', 'Dedicated Account Manager', 'On-premise deployment', '24/7 SLA Support'],
      popular: false,
    }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      position: 'relative',
      overflow: 'hidden',
      color: '#e0e0e0',
      fontFamily: 'Inter, sans-serif'
    }}>
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
          opacity: 0.4 // Darkened to not overpower the UI
        }}
      >
        <source src="/pricing-page.mp4" type="video/mp4" />
      </video>

      {/* Main Content Overlay */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        padding: '80px 24px',
        minHeight: '100vh',
        background: 'rgba(30, 31, 35, 0.6)' // Semi-transparent overlay to tie the video into the #1e1f23 theme
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <Link href="/" style={{ color: '#c9a84c', textDecoration: 'none', marginBottom: '24px', display: 'inline-block', fontWeight: 600 }}>
              &larr; Back to Home
            </Link>
            
            {reason === 'subscription_required' && (
              <div style={{
                background: 'rgba(201, 168, 76, 0.15)',
                border: '2px solid #c9a84c',
                borderRadius: '16px',
                padding: '20px 24px',
                marginBottom: '40px',
                textAlign: 'center',
                color: '#fff',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                maxWidth: '600px',
                margin: '0 auto 40px auto'
              }}>
                <h2 style={{ color: '#e8c968', margin: '0 0 8px 0', fontSize: '20px', fontWeight: 700 }}>
                  Premium Access Required
                </h2>
                <p style={{ margin: 0, fontSize: '14px', color: 'rgba(255,255,255,0.8)', lineHeight: '1.5' }}>
                  Your account does not have an active subscription. Please subscribe to one of our premium plans below to unlock full access to the dashboard and features.
                </p>
              </div>
            )}

            <h1 style={{ fontSize: '48px', fontWeight: 700, marginBottom: '16px', color: '#e0e0e0' }}>
              Simple, transparent <span style={{ color: '#c9a84c' }}>pricing</span>
            </h1>
            <p style={{ color: 'rgba(224,224,224,0.6)', fontSize: '18px', maxWidth: '600px', margin: '0 auto' }}>
              Choose the plan that fits your needs. Scale effortlessly as you grow.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '40px',
            alignItems: 'center'
          }}>
            {plans.map((plan) => (
              <div key={plan.name} style={{
                background: plan.popular ? 'rgba(201, 168, 76, 0.08)' : 'rgba(30, 31, 35, 0.4)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderRadius: '24px',
                padding: '40px 32px',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '16px 16px 32px rgba(0,0,0,0.5), -8px -8px 24px rgba(255,255,255,0.02)',
                border: plan.popular ? '1px solid rgba(201,168,76,0.3)' : '1px solid rgba(255,255,255,0.05)',
                transform: plan.popular ? 'scale(1.05)' : 'scale(1)',
                zIndex: plan.popular ? 2 : 1,
                transition: 'transform 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = plan.popular ? 'scale(1.08)' : 'scale(1.02)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = plan.popular ? 'scale(1.05)' : 'scale(1)';
              }}
              >
                {plan.popular && (
                  <div style={{
                    position: 'absolute',
                    top: '-16px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(201,168,76,0.9)',
                    backdropFilter: 'blur(10px)',
                    color: '#050508',
                    padding: '6px 20px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    boxShadow: '4px 4px 12px rgba(0,0,0,0.4), -2px -2px 6px rgba(255,255,255,0.2)'
                  }}>
                    Most Popular
                  </div>
                )}
                
                <h3 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '8px', color: plan.popular ? '#e8c968' : '#e0e0e0' }}>{plan.name}</h3>
                <div style={{ fontSize: '40px', fontWeight: 700, marginBottom: '24px', color: '#fff' }}>
                  {plan.price}<span style={{ fontSize: '16px', color: 'rgba(255,255,255,0.4)', fontWeight: 400 }}>/mo</span>
                </div>
                
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 40px 0', flex: 1 }}>
                  {plan.features.map((feat, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', color: 'rgba(255,255,255,0.85)' }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 6L9 17L4 12" stroke={plan.popular ? '#e8c968' : '#fff'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      {feat}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSubscribe(plan.name, plan.priceINR)}
                  disabled={loadingPlan === plan.name}
                  style={{
                    width: '100%',
                    padding: '16px',
                    borderRadius: '16px',
                    border: plan.popular ? 'none' : '1px solid rgba(255,255,255,0.05)',
                    background: plan.popular ? 'linear-gradient(135deg, #c9a84c 0%, #a68b3d 100%)' : 'rgba(255,255,255,0.05)',
                    color: plan.popular ? '#050508' : '#fff',
                    fontSize: '16px',
                    fontWeight: 800,
                    cursor: loadingPlan === plan.name ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s cubic-bezier(0.25, 0.8, 0.25, 1)',
                    boxShadow: plan.popular 
                      ? '6px 6px 16px rgba(0,0,0,0.4), -4px -4px 12px rgba(255,255,255,0.1)' 
                      : '6px 6px 16px rgba(0,0,0,0.3), -4px -4px 12px rgba(255,255,255,0.02)',
                    opacity: loadingPlan === plan.name ? 0.7 : 1
                  }}
                  onMouseDown={(e) => {
                    if (loadingPlan !== plan.name) {
                      e.currentTarget.style.boxShadow = plan.popular
                        ? 'inset 4px 4px 8px rgba(0,0,0,0.4), inset -4px -4px 8px rgba(255,255,255,0.2)'
                        : 'inset 4px 4px 8px rgba(0,0,0,0.5), inset -4px -4px 8px rgba(255,255,255,0.05)';
                    }
                  }}
                  onMouseUp={(e) => {
                    if (loadingPlan !== plan.name) {
                      e.currentTarget.style.boxShadow = plan.popular 
                      ? '6px 6px 16px rgba(0,0,0,0.4), -4px -4px 12px rgba(255,255,255,0.1)' 
                      : '6px 6px 16px rgba(0,0,0,0.3), -4px -4px 12px rgba(255,255,255,0.02)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (loadingPlan !== plan.name) {
                      e.currentTarget.style.boxShadow = plan.popular 
                      ? '6px 6px 16px rgba(0,0,0,0.4), -4px -4px 12px rgba(255,255,255,0.1)' 
                      : '6px 6px 16px rgba(0,0,0,0.3), -4px -4px 12px rgba(255,255,255,0.02)';
                    }
                  }}
                >
                  {loadingPlan === plan.name ? 'Processing...' : 'Subscribe'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense fallback={<div style={{ color: '#fff', textAlign: 'center', padding: '100px' }}>Loading...</div>}>
      <PricingContent />
    </Suspense>
  );
}
