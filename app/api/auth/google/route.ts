// app/api/auth/google/route.ts
// POST /api/auth/google

import { NextRequest, NextResponse } from 'next/server';
import { googleLogin } from '@/lib/auth';
import { provisionTenant } from '@/lib/corsair';

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();
    const result = await googleLogin(token);

    // Fire-and-forget: provision the Corsair tenant for this Google user.
    // Errors are caught inside provisionTenant and never break the auth flow.
    provisionTenant(result.user.name, result.user.email, result.user.id).catch((err) => {
      console.error('[auth/google] provisionTenant failed:', err);
    });

    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Invalid Google token';
    console.error('Google Auth error:', error);
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
