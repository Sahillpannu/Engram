'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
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
          background: #050505;
        }

        /* Left panel */
        .login-left {
          flex: 0 0 65%;
          position: relative;
          overflow: hidden;
        }

        .login-left-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: brightness(0.55);
          display: block;
        }

        .login-left-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to right,
            rgba(0, 0, 0, 0.25) 0%,
            rgba(5, 5, 5, 0.45) 100%
          );
          pointer-events: none;
        }

        /* Right panel */
        .login-right {
          flex: 0 0 35%;
          background: #050505;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 70px;
          position: relative;
          opacity: 0;
          transform: translateX(20px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }

        .login-right.visible {
          opacity: 1;
          transform: translateX(0);
        }

        .login-form-container {
          width: 100%;
          max-width: 400px;
        }

        /* Heading */
        .login-heading {
          font-size: 52px;
          font-weight: 300;
          color: #ffffff;
          letter-spacing: -1.5px;
          margin: 0 0 10px 0;
          line-height: 1.1;
          text-shadow: 0 0 40px rgba(255,255,255,0.08);
        }

        .login-subtitle {
          color: #aaa;
          font-size: 16px;
          font-weight: 400;
          margin: 0 0 60px 0;
          line-height: 1.5;
        }

        /* Error banner */
        .login-error {
          background: rgba(220, 53, 69, 0.12);
          border: 1px solid rgba(220, 53, 69, 0.35);
          color: #ff6b6b;
          padding: 12px 16px;
          font-size: 14px;
          margin-bottom: 24px;
          border-radius: 2px;
        }

        /* Google button */
        .google-btn {
          width: 100%;
          height: 56px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          background: #111111;
          border: 1px solid #2a2a2a;
          color: #ddd;
          font-size: 15px;
          font-weight: 400;
          cursor: pointer;
          border-radius: 8px;
          transition: background 0.25s ease, border-color 0.25s ease;
          font-family: 'Inter', system-ui, sans-serif;
          margin-bottom: 24px;
        }

        .google-btn:hover {
          background: #161616;
          border-color: #2a2a2a;
          color: #fff;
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
          background: #1a1a1a;
        }

        .login-divider-text {
          color: #444;
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          white-space: nowrap;
        }

        /* Field group */
        .field-group {
          margin-bottom: 32px;
        }

        .field-label {
          display: block;
          color: #999;
          font-size: 14px;
          font-weight: 400;
          margin-bottom: 12px;
          letter-spacing: 0.02em;
        }

        .field-input {
          width: 100%;
          height: 56px;
          background: #111111;
          border: 1px solid #2a2a2a;
          border-radius: 8px;
          color: #ffffff;
          padding: 0 18px;
          font-size: 15px;
          font-weight: 400;
          font-family: 'Inter', system-ui, sans-serif;
          outline: none;
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
          box-sizing: border-box;
        }

        .field-input::placeholder {
          color: #444;
        }

        .field-input.focused {
          border-color: #156DFF;
          box-shadow: 0 0 20px rgba(21, 109, 255, 0.25);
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
          border: 1px solid #333;
          background: transparent;
          accent-color: #156DFF;
          cursor: pointer;
        }

        .remember-text {
          color: #777;
          font-size: 14px;
        }

        .forgot-link {
          color: #156DFF;
          font-size: 14px;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .forgot-link:hover {
          color: #4d92ff;
        }

        /* Primary button */
        .sign-in-btn {
          width: 100%;
          height: 56px;
          background: #156DFF;
          border: none;
          border-radius: 8px;
          color: #ffffff;
          font-size: 15px;
          font-weight: 400;
          font-family: 'Inter', system-ui, sans-serif;
          cursor: pointer;
          margin-top: 35px;
          transition: background 0.25s ease, opacity 0.2s ease;
          letter-spacing: 0.01em;
        }

        .sign-in-btn:hover:not(:disabled) {
          background: #0E5AE0;
        }

        .sign-in-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* Bottom link */
        .signup-link-row {
          margin-top: 70px;
          text-align: center;
        }

        .signup-link-text {
          color: #666;
          font-size: 14px;
        }

        .signup-link {
          color: #156DFF;
          text-decoration: none;
          font-size: 14px;
          transition: color 0.2s ease;
        }

        .signup-link:hover {
          color: #4d92ff;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .login-left {
            display: none;
          }

          .login-right {
            flex: 1;
            padding: 0 24px;
          }

          .login-heading {
            font-size: 36px;
          }
        }
      `}</style>

      <div className="login-page-root">
        {/* Left image panel */}
        <div className="login-left">
          <img
            src="/login-page.png"
            alt="Engram AI Platform"
            className="login-left-img"
          />
          <div className="login-left-overlay" />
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
