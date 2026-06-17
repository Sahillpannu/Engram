'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { z } from 'zod';
import { useGoogleLogin } from '@react-oauth/google';

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(1, "Password cannot be empty."),
});

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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

      // Successful login — send new users through onboarding first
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
    }
  });

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'row',
      background: '#fff',
      position: 'relative',
      overflow: 'hidden',
      fontFamily: 'Inter, system-ui, sans-serif'
    }}>
      {/* Left side: Video */}
      <div style={{
        flex: 1,
        position: 'relative',
        display: 'flex',
        borderRight: '6px solid #000',
        zIndex: 2,
        background: '#000',
        overflow: 'hidden'
      }}>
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
            objectFit: 'contain',
            zIndex: 0
          }}
        >
          <source src="/login_page.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Right side: Login Form */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        position: 'relative',
        background: '#000'
      }}>

        <div style={{
          width: '100%',
          maxWidth: '440px',
          background: '#ffffff',
          border: '4px solid #c9a84c',
          boxShadow: '8px 8px 0px #c9a84c',
          borderRadius: '8px',
          padding: '48px 40px',
          zIndex: 1,
          position: 'relative'
        }}>
          <h1 style={{
            color: '#000',
            fontSize: '36px',
            fontWeight: 900,
            marginBottom: '12px',
            textAlign: 'center',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em'
          }}>Log In</h1>
          <p style={{
            color: '#000',
            fontWeight: 600,
            textAlign: 'center',
            marginBottom: '40px',
            fontSize: '15px'
          }}>Welcome back to the system</p>

          {error && (
            <div style={{
              background: '#ff6b6b',
              border: '3px solid #000',
              boxShadow: '4px 4px 0px #000',
              color: '#000',
              padding: '12px',
              fontWeight: 700,
              marginBottom: '24px',
              fontSize: '14px',
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          <button
            onClick={() => handleGoogleLogin()}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              background: '#fff',
              border: '3px solid #000',
              boxShadow: '4px 4px 0px #000',
              color: '#000',
              padding: '14px',
              fontSize: '16px',
              fontWeight: 800,
              cursor: 'pointer',
              marginBottom: '32px',
              borderRadius: '4px',
              transition: 'all 0.1s ease-in-out',
            }}
            onMouseDown={(e) => {
              (e.currentTarget.style.transform = 'translate(4px, 4px)');
              (e.currentTarget.style.boxShadow = '0px 0px 0px #000');
            }}
            onMouseUp={(e) => {
              (e.currentTarget.style.transform = 'translate(0px, 0px)');
              (e.currentTarget.style.boxShadow = '4px 4px 0px #000');
            }}
            onMouseLeave={(e) => {
              (e.currentTarget.style.transform = 'translate(0px, 0px)');
              (e.currentTarget.style.boxShadow = '4px 4px 0px #000');
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: '32px',
            color: '#000',
            fontSize: '14px',
            fontWeight: 900,
            textTransform: 'uppercase'
          }}>
            <div style={{ flex: 1, height: '3px', background: '#000' }} />
            <span style={{ padding: '0 16px' }}>Or Email</span>
            <div style={{ flex: 1, height: '3px', background: '#000' }} />
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', color: '#000', fontSize: '15px', fontWeight: 800, marginBottom: '8px' }}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  width: '100%',
                  background: '#fff',
                  border: '3px solid #000',
                  padding: '14px 16px',
                  color: '#000',
                  outline: 'none',
                  borderRadius: '4px',
                  fontWeight: 600,
                  fontSize: '15px',
                  transition: 'box-shadow 0.2s',
                }}
                onFocus={(e) => (e.target.style.boxShadow = '4px 4px 0px #000')}
                onBlur={(e) => (e.target.style.boxShadow = 'none')}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label style={{ color: '#000', fontSize: '15px', fontWeight: 800 }}>Password</label>
                <Link href="/forgot-password" style={{ color: '#000', fontSize: '14px', fontWeight: 700, textDecoration: 'underline' }}>
                  Forgot?
                </Link>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  width: '100%',
                  background: '#fff',
                  border: '3px solid #000',
                  padding: '14px 16px',
                  color: '#000',
                  outline: 'none',
                  borderRadius: '4px',
                  fontWeight: 600,
                  fontSize: '15px',
                  transition: 'box-shadow 0.2s',
                }}
                onFocus={(e) => (e.target.style.boxShadow = '4px 4px 0px #000')}
                onBlur={(e) => (e.target.style.boxShadow = 'none')}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                background: '#c9a84c',
                color: '#000',
                border: '3px solid #000',
                boxShadow: '6px 6px 0px #000',
                padding: '16px',
                fontSize: '18px',
                fontWeight: 900,
                cursor: loading ? 'not-allowed' : 'pointer',
                marginTop: '16px',
                borderRadius: '4px',
                transition: 'all 0.1s ease-in-out',
                textTransform: 'uppercase',
                opacity: loading ? 0.7 : 1
              }}
              onMouseDown={(e) => {
                if(!loading) {
                  e.currentTarget.style.transform = 'translate(6px, 6px)';
                  e.currentTarget.style.boxShadow = '0px 0px 0px #000';
                }
              }}
              onMouseUp={(e) => {
                if(!loading) {
                  e.currentTarget.style.transform = 'translate(0px, 0px)';
                  e.currentTarget.style.boxShadow = '6px 6px 0px #000';
                }
              }}
              onMouseLeave={(e) => {
                if(!loading) {
                  e.currentTarget.style.transform = 'translate(0px, 0px)';
                  e.currentTarget.style.boxShadow = '6px 6px 0px #000';
                }
              }}
            >
              {loading ? 'Logging In...' : 'Log In'}
            </button>
          </form>

          <p style={{
            textAlign: 'center',
            color: '#000',
            fontSize: '15px',
            fontWeight: 700,
            marginTop: '40px',
            marginBottom: '0'
          }}>
            Don&apos;t have an account?{' '}
            <Link href="/signup" style={{ color: '#000', textDecoration: 'underline', fontWeight: 900 }}>
              Sign up
            </Link>
          </p>

          <div style={{
            marginTop: '32px',
            padding: '20px',
            backgroundColor: '#f9f9f9',
            border: '2px dashed #c9a84c',
            borderRadius: '6px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#000', margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              ⚡ Try Engram AI Demo
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', color: '#444' }}>
              <div><strong>Username:</strong> <code style={{ backgroundColor: '#eaeaea', padding: '2px 6px', borderRadius: '3px' }}>chaicode</code></div>
              <div><strong>Password:</strong> <code style={{ backgroundColor: '#eaeaea', padding: '2px 6px', borderRadius: '3px' }}>hitesh_will_win</code></div>
            </div>
            <button
              type="button"
              onClick={async () => {
                setLoading(true);
                setError('');
                try {
                  const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: 'chaicode', password: 'hitesh_will_win' }),
                  });
                  const data = await res.json();
                  if (!res.ok) throw new Error(data.error || 'Failed to login as Demo');
                  localStorage.setItem('token', data.token);
                  document.cookie = `token=${data.token}; path=/; max-age=86400; SameSite=Lax`;
                  router.push('/dashboard');
                } catch (err: any) {
                  setError(err.message || 'Failed to login as Demo');
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              style={{
                background: '#000',
                color: '#fff',
                border: '2px solid #000',
                padding: '10px 14px',
                fontSize: '13px',
                fontWeight: 800,
                cursor: loading ? 'not-allowed' : 'pointer',
                borderRadius: '4px',
                transition: 'all 0.15s ease',
                textTransform: 'uppercase'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#222'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#000'; }}
            >
              Login as Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
