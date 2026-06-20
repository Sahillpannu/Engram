'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { z } from 'zod';
import { useGoogleLogin } from '@react-oauth/google';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password cannot be empty.'),
});

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const validation = loginSchema.safeParse({ email, password });
      if (!validation.success) {
        throw new Error(validation.error.issues[0].message);
      }

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to login');
      }

      localStorage.setItem('token', data.token);
      document.cookie = `token=${data.token}; path=/; max-age=86400; SameSite=Lax`;
      router.push('/onboarding');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch('/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: tokenResponse.access_token }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to login with Google');
        }

        localStorage.setItem('token', data.token);
        document.cookie = `token=${data.token}; path=/; max-age=86400; SameSite=Lax`;
        router.push('/onboarding');
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      setError('Google Login was unsuccessful');
    },
  });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap');

        .login-page-root {
          display: flex;
          height: 100vh;
          width: 100%;
          overflow: hidden;
          font-family: 'Inter', system-ui, sans-serif;
          position: relative;
          isolation: isolate;
          background-image: linear-gradient(145deg, rgba(255,248,238,0.22) 0%, rgba(250,246,240,0.2) 100%);
        }

        .login-page-root::before {
          content: '';
          position: absolute;
          inset: 0;
          z-index: 0;
          background-image: url('/login-washi-bg.png');
          background-size: cover;
          background-position: center;
          transform: scaleX(-1);
          transform-origin: center;
          opacity: 0.62;
          pointer-events: none;
        }

        /* Left panel */
        .login-left {
          flex: 0 0 60%;
          position: relative;
          z-index: 1;
          overflow: hidden;
          background-image:
            radial-gradient(1200px 500px at 80% 0%, rgba(217,119,6,0.06), transparent 65%),
            radial-gradient(700px 420px at 10% 100%, rgba(245,158,11,0.07), transparent 70%),
            linear-gradient(to right, rgba(250,246,240,0.00) 0%, rgba(250,246,240,0.12) 100%);
          background-size: auto, auto, auto;
          background-position: center, center, center;
        }

        .paper-grain {
          position: absolute;
          inset: 0;
          background-image:
            radial-gradient(rgba(120,80,45,0.06) 0.4px, transparent 0.4px),
            radial-gradient(rgba(120,80,45,0.035) 0.5px, transparent 0.5px);
          background-size: 3px 3px, 5px 5px;
          background-position: 0 0, 1px 1px;
          opacity: 0.1;
          pointer-events: none;
        }

        .login-left-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to right, rgba(250,246,240,0.00) 0%, rgba(250,246,240,0.12) 100%);
          pointer-events: none;
        }

        .left-content {
          position: relative;
          z-index: 2;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 72px 72px 72px 84px;
          color: #2b2118;
        }

        .left-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          width: fit-content;
          margin-bottom: 26px;
          padding: 6px 12px;
          border-radius: 999px;
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #9b8a7a;
          border: 1px solid #e8dccb;
          background: rgba(255, 253, 249, 0.7);
          backdrop-filter: blur(2px);
        }

        .left-badge-dot {
          width: 6px;
          height: 6px;
          border-radius: 999px;
          background: #d97706;
          box-shadow: 0 0 0 6px rgba(217,119,6,0.12);
        }

        .left-title {
          font-size: clamp(44px, 5vw, 72px);
          line-height: 1.04;
          letter-spacing: -0.03em;
          font-weight: 700;
          margin: 0 0 18px 0;
          max-width: 740px;
          color: #2b2118;
        }

        .left-title-accent {
          color: #d97706;
        }

        .left-sub {
          font-size: 17px;
          line-height: 1.7;
          color: #6b5b4b;
          max-width: 540px;
          margin: 0 0 36px 0;
        }

        .left-journal-card {
          max-width: 520px;
          border-radius: 24px;
          border: 1px solid #e8dccb;
          background: #fffdf9;
          box-shadow: 0 30px 80px rgba(90, 55, 20, 0.12);
          padding: 24px 24px 20px;
        }

        .left-journal-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .left-journal-label {
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.14em;
          color: #9b8a7a;
          font-weight: 600;
        }

        .left-journal-date {
          font-size: 11px;
          color: #9b8a7a;
          font-family: 'JetBrains Mono', monospace;
        }

        .left-journal-line {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 0;
          border-top: 1px solid rgba(160, 110, 60, 0.15);
          font-size: 14px;
          color: #6b5b4b;
        }

        .left-journal-line:first-of-type {
          border-top: 0;
        }

        .left-journal-dot {
          width: 6px;
          height: 6px;
          border-radius: 999px;
          background: #f59e0b;
          flex-shrink: 0;
        }

        /* Right panel */
        .login-right {
          flex: 0 0 40%;
          z-index: 1;
          background: rgba(243, 236, 227, 0.22);
          backdrop-filter: blur(0.5px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 48px;
          position: relative;
          opacity: 0;
          transform: translateX(20px);
          transition: opacity 0.5s ease, transform 0.5s ease;
        }

        .login-right.visible {
          opacity: 1;
          transform: translateX(0);
        }

        .login-form-container {
          width: 100%;
          max-width: 430px;
          background: #fffdf9;
          border: 1px solid #e8dccb;
          border-radius: 24px;
          box-shadow: 0 30px 80px rgba(90, 55, 20, 0.12);
          padding: 34px 34px 30px;
        }

        /* Heading */
        .login-heading {
          font-size: 44px;
          font-weight: 700;
          color: #2b2118;
          letter-spacing: -0.03em;
          margin: 0 0 8px 0;
          line-height: 1.05;
        }

        .login-subtitle {
          color: #6b5b4b;
          font-size: 15px;
          font-weight: 400;
          margin: 0 0 30px 0;
          line-height: 1.5;
        }

        /* Error banner */
        .login-error {
          background: rgba(185, 28, 28, 0.07);
          border: 1px solid rgba(185, 28, 28, 0.22);
          color: #9f2a20;
          padding: 12px 16px;
          font-size: 14px;
          margin-bottom: 24px;
          border-radius: 12px;
        }

        /* Google button */
        .google-btn {
          width: 100%;
          height: 56px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          background: #fffdf9;
          border: 1px solid #e8dccb;
          color: #2b2118;
          font-size: 15px;
          font-weight: 500;
          cursor: pointer;
          border-radius: 14px;
          transition: background 0.25s ease, border-color 0.25s ease;
          font-family: 'Inter', system-ui, sans-serif;
          margin-bottom: 24px;
        }

        .google-btn:hover {
          background: rgba(217,119,6,0.06);
          border-color: rgba(217,119,6,0.28);
        }

        /* Divider */
        .login-divider {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 32px;
        }

        .login-divider-line {
          flex: 1;
          height: 1px;
          background: #e8dccb;
        }

        .login-divider-text {
          color: #9b8a7a;
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          white-space: nowrap;
        }

        /* Field group */
        .field-group {
          margin-bottom: 24px;
        }

        .field-label {
          display: block;
          color: #6b5b4b;
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 10px;
          letter-spacing: 0.02em;
        }

        .field-input {
          width: 100%;
          height: 56px;
          background: #fffdf9;
          border: 1px solid #e8dccb;
          border-radius: 14px;
          color: #2b2118;
          padding: 0 18px;
          font-size: 15px;
          font-weight: 400;
          font-family: 'Inter', system-ui, sans-serif;
          outline: none;
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
          box-sizing: border-box;
        }

        .field-input::placeholder {
          color: #9b8a7a;
        }

        .field-input.focused {
          border-color: rgba(217,119,6,0.45);
          box-shadow: 0 0 0 4px rgba(217,119,6,0.12);
        }

        /* Remember me row */
        .remember-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0;
        }

        .remember-left {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }

        .remember-checkbox {
          width: 15px;
          height: 15px;
          border: 1px solid #cdb79f;
          background: transparent;
          accent-color: #d97706;
          cursor: pointer;
        }

        .remember-text {
          color: #6b5b4b;
          font-size: 14px;
        }

        .forgot-link {
          color: #d97706;
          font-size: 14px;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .forgot-link:hover {
          color: #b45309;
        }

        /* Primary button */
        .sign-in-btn {
          width: 100%;
          height: 56px;
          background: #d97706;
          border: none;
          border-radius: 9999px;
          color: #ffffff;
          font-size: 15px;
          font-weight: 600;
          font-family: 'Inter', system-ui, sans-serif;
          cursor: pointer;
          margin-top: 26px;
          transition: background 0.25s ease, opacity 0.2s ease, transform 0.25s ease;
          letter-spacing: 0.01em;
        }

        .sign-in-btn:hover:not(:disabled) {
          background: #b45309;
          transform: translateY(-2px);
        }

        .sign-in-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* Bottom link */
        .signup-link-row {
          margin-top: 30px;
          text-align: center;
        }

        .signup-link-text {
          color: #6b5b4b;
          font-size: 14px;
        }

        .signup-link {
          color: #d97706;
          text-decoration: none;
          font-size: 14px;
          transition: color 0.2s ease;
        }

        .signup-link:hover {
          color: #b45309;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .login-left {
            display: none;
          }

          .login-right {
            flex: 1;
            padding: 0 24px;
          }

          .login-form-container {
            max-width: 480px;
          }
        }

        @media (max-width: 768px) {
          .login-heading {
            font-size: 36px;
          }

          .login-form-container {
            padding: 28px 22px 24px;
            border-radius: 20px;
          }
        }

        @media (prefers-color-scheme: dark) {
          .login-page-root {
            background-image: linear-gradient(140deg, rgba(23,19,16,0.48) 0%, rgba(28,22,18,0.52) 100%);
          }

          .login-page-root::before {
            opacity: 0.46;
          }

          .login-left {
            background-image:
              radial-gradient(1000px 500px at 80% 0%, rgba(245,158,11,0.14), transparent 60%),
              linear-gradient(to right, rgba(18,15,13,0.08) 0%, rgba(18,15,13,0.38) 100%);
            background-size: auto, auto;
            background-position: center, center;
          }

          .left-title {
            color: #ecd7be;
          }

          .left-sub {
            color: #bca892;
          }

          .left-badge {
            color: #c3ad96;
            border-color: #3a2f27;
            background: rgba(36,29,24,0.7);
          }

          .left-journal-card {
            background: #241d18;
            border-color: #3a2f27;
            box-shadow: 0 28px 70px rgba(0,0,0,0.35);
          }

          .left-journal-label,
          .left-journal-date {
            color: #a58f78;
          }

          .left-journal-line {
            border-color: #3a2f27;
            color: #c7b199;
          }

          .login-right {
            background: rgba(28,22,18,0.38);
            backdrop-filter: blur(1px);
          }

          .login-form-container {
            background: #241d18;
            border-color: #3a2f27;
            box-shadow: 0 28px 70px rgba(0,0,0,0.35);
          }

          .login-heading {
            color: #ecd7be;
          }

          .login-subtitle,
          .remember-text,
          .signup-link-text,
          .field-label {
            color: #bca892;
          }

          .login-divider-line {
            background: #3a2f27;
          }

          .login-divider-text {
            color: #9f8b78;
          }

          .field-input,
          .google-btn {
            background: #241d18;
            border-color: #3a2f27;
            color: #ecd7be;
          }

          .field-input::placeholder {
            color: #8f7d6e;
          }
        }
      `}</style>

      <div className="login-page-root">
        {/* Left story panel */}
        <div className="login-left">
          <div className="paper-grain" />
          <div className="login-left-overlay" />
          <div className="left-content">
            <div className="left-badge">
              <span className="left-badge-dot" />
              Engram Memory Journal
            </div>
            <h2 className="left-title">
              Your memories,<br />
              quietly <span className="left-title-accent">remembered</span>.
            </h2>
            <p className="left-sub">
              Open your personal memory journal powered by AI. Meetings, emails, and thoughts — all
              captured with calm clarity, ready whenever you need them.
            </p>
            <div className="left-journal-card">
              <div className="left-journal-top">
                <span className="left-journal-label">Today&apos;s memory brief</span>
                <span className="left-journal-date">Jun 20</span>
              </div>
              <div className="left-journal-line">
                <span className="left-journal-dot" />
                Investor follow-up draft ready for review
              </div>
              <div className="left-journal-line">
                <span className="left-journal-dot" />
                Board notes connected to calendar context
              </div>
              <div className="left-journal-line">
                <span className="left-journal-dot" />
                Three key decisions remembered from last week
              </div>
            </div>
          </div>
        </div>

        {/* Right auth panel */}
        <div className={`login-right ${mounted ? 'visible' : ''}`}>
          <div className="login-form-container">
            <h1 className="login-heading">Welcome Back</h1>
            <p className="login-subtitle">Sign in to your Engram AI workspace</p>

            {/* Error */}
            {error && (
              <div className="login-error">{error}</div>
            )}

            {/* Google Sign In */}
            <button
              type="button"
              className="google-btn"
              onClick={() => handleGoogleLogin()}
              disabled={loading}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Continue with Google
            </button>

            {/* Divider */}
            <div className="login-divider">
              <div className="login-divider-line" />
              <span className="login-divider-text">or</span>
              <div className="login-divider-line" />
            </div>

            {/* Form */}
            <form onSubmit={handleLogin}>
              {/* Email */}
              <div className="field-group">
                <label className="field-label" htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@company.com"
                  className={`field-input ${emailFocused ? 'focused' : ''}`}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                />
              </div>

              {/* Password */}
              <div className="field-group" style={{ marginBottom: 0 }}>
                <label className="field-label" htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••••••"
                  className={`field-input ${passwordFocused ? 'focused' : ''}`}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                />
              </div>

              {/* Remember me + Forgot */}
              <div className="remember-row" style={{ marginTop: '18px' }}>
                <label className="remember-left">
                  <input
                    type="checkbox"
                    className="remember-checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="remember-text">Remember me</span>
                </label>
                <Link href="/forgot-password" className="forgot-link">
                  Forgot password?
                </Link>
              </div>

              {/* Sign in button */}
              <button
                type="submit"
                className="sign-in-btn"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* Sign up link */}
            <div className="signup-link-row">
              <span className="signup-link-text">Don&apos;t have an account?&nbsp;</span>
              <Link href="/signup" className="signup-link">Sign up</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
