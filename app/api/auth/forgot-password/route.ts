// app/api/auth/forgot-password/route.ts
// POST /api/auth/forgot-password

import { NextRequest, NextResponse } from 'next/server';
import { forgotPassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    const result = forgotPassword(email);
    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    const status = message === 'Email is required' ? 400 : 500;
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: message }, { status });
  }
}
