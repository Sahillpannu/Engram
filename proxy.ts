import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET ?? 'fallback_super_secret_key_for_hackathon';

async function verifyHS256(token: string, secret: string): Promise<any> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [headerB64, payloadB64, signatureB64] = parts;
    
    // Verify signature using Web Crypto API (natively supported in Edge runtime)
    const encoder = new TextEncoder();
    const data = encoder.encode(`${headerB64}.${payloadB64}`);
    
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    
    const signature = base64UrlDecode(signatureB64);
    const isValid = await crypto.subtle.verify(
      'HMAC',
      key,
      signature as any,
      data
    );
    
    if (!isValid) return null;
    
    // Decode payload
    const payloadJson = new TextDecoder().decode(base64UrlDecode(payloadB64));
    return JSON.parse(payloadJson);
  } catch (err) {
    console.error('[PROXY] Token decode/verification error:', err);
    return null;
  }
}

function base64UrlDecode(str: string): Uint8Array {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Exclude webhooks
  const isWebhook = pathname.startsWith('/api/corsair/webhook') || pathname.startsWith('/api/webhooks');
  if (isWebhook) {
    return NextResponse.next();
  }

  const isDashboardRoute = pathname.startsWith('/dashboard');
  const isApiProtectedRoute = 
    pathname.startsWith('/api/corsair') ||
    pathname.startsWith('/api/integrations') ||
    pathname.startsWith('/api/agent');

  if (isDashboardRoute || isApiProtectedRoute) {
    const token = request.cookies.get('token')?.value;
    
    if (!token) {
      if (isApiProtectedRoute) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    const decoded = await verifyHS256(token, JWT_SECRET);
    if (!decoded) {
      if (isApiProtectedRoute) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    // Check if user has premium access (demo user or active/trial subscription)
    const isActive = 
      decoded.isDemoUser || 
      decoded.id === 'demo-user' || 
      decoded.email?.toLowerCase() === 'hiteshdhayal@gmail.com' ||
      decoded.subscriptionStatus === 'active' || 
      decoded.subscriptionStatus === 'trial';

    if (!isActive) {
      if (isApiProtectedRoute) {
        return NextResponse.json({ error: 'Subscription required' }, { status: 403 });
      }
      return NextResponse.redirect(new URL('/pricing?reason=subscription_required', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/api/corsair/:path*',
    '/api/integrations/:path*',
    '/api/agent/:path*',
  ],
};
