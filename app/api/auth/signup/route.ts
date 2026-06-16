// app/api/auth/signup/route.ts
// POST /api/auth/signup

import { NextRequest, NextResponse } from 'next/server';
import { signup } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json();
    const result = await signup(email, password, name);
    return NextResponse.json(result, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    const status = message === 'User already exists' || message === 'Email and password are required' ? 400 : 500;
    console.error('Signup error:', error);
    return NextResponse.json({ error: message }, { status });
  }
}
