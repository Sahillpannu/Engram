// app/api/auth/google/route.ts
// POST /api/auth/google

import { NextRequest, NextResponse } from 'next/server';
import { googleLogin } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();
    const result = await googleLogin(token);
    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Invalid Google token';
    console.error('Google Auth error:', error);
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
