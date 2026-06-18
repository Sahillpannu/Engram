// app/api/auth/me/route.ts
// GET /api/auth/me

import { NextRequest, NextResponse } from 'next/server';
import { verifyJwt, extractBearerToken } from '@/lib/auth';
import { db } from '@/lib/db';
import { users } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { DEMO_USER_EMAIL, ensureDemoUserInDb } from '@/lib/user-persistence';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('Authorization');
    const token = extractBearerToken(authHeader);
    const decoded = verifyJwt(token);

    if (decoded.isDemoUser || decoded.id === 'demo-user') {
      const demoUser = await ensureDemoUserInDb();
      return NextResponse.json({
        user: {
          id: demoUser.id,
          email: demoUser.email,
          name: demoUser.name,
          isDemoUser: true,
          subscriptionStatus: 'active',
        },
      });
    }

    console.log(`[AUTH] Fetching profile from Neon: userId=${decoded.id}`);

    const rows = await db.select().from(users).where(eq(users.id, decoded.id)).limit(1);
    const user = rows[0];

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const isHitesh = user.email.toLowerCase() === 'hiteshdhayal@gmail.com';
    const isDemo = user.email === DEMO_USER_EMAIL;
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name || decoded.name || '',
        isDemoUser: isDemo,
        subscriptionStatus: isHitesh || isDemo ? 'active' : (user.subscriptionStatus || 'inactive'),
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
