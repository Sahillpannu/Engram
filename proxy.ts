// proxy.ts
// Global Next.js proxy (previously called middleware) — runs on every matched request.
// Currently a pass-through. JWT-protected routes validate tokens
// inside each API route handler via lib/auth.ts → verifyJwt().

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  // Apply proxy to API routes only (excluding Next.js internals)
  matcher: ['/api/:path*'],
};
