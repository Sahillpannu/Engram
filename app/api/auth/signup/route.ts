// app/api/auth/signup/route.ts
// POST /api/auth/signup

import { NextRequest, NextResponse } from 'next/server';
import { signup } from '@/lib/auth';
import { provisionTenant } from '@/lib/corsair';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json();
    const result = await signup(email, password, name);

    // Fire-and-forget: provision the Corsair tenant for this new user.
    // Errors are caught inside provisionTenant and never break the auth flow.
    provisionTenant(result.user.name, result.user.email, result.user.id).catch((err) => {
      console.error('[auth/signup] provisionTenant failed:', err);
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    const status = message === 'User already exists' || message === 'Email and password are required' ? 400 : 500;
    console.error('Signup error:', error);
    return NextResponse.json({ error: message }, { status });
  }
}
