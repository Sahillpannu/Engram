// app/api/waitlist/route.ts
// POST /api/waitlist

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    console.log(`[API] Waitlist registration received: ${email}`);

    return NextResponse.json(
      {
        success: true,
        message: 'Successfully registered on the waitlist.',
        email,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    console.error('Waitlist registration error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
