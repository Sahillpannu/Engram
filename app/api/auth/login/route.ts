// app/api/auth/login/route.ts
// POST /api/auth/login

import { NextRequest, NextResponse } from 'next/server';
import { login } from '@/lib/auth';
import { provisionTenant } from '@/lib/corsair';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    const result = await login(email, password);

    // Fire-and-forget: provision the Corsair tenant for this user.
    // Errors are caught inside provisionTenant and never break the auth flow.
    provisionTenant(result.user.name, result.user.email, result.user.id).catch((err) => {
      console.error('[auth/login] provisionTenant failed:', err);
    });

    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    const status =
      message === 'Invalid credentials' ? 401
      : message === 'Email and password are required' ? 400
      : 500;
    console.error('Login error:', error);
    return NextResponse.json({ error: message }, { status });
  }
}
