// app/api/payment/verify/route.ts
// POST /api/payment/verify

import { NextRequest, NextResponse } from 'next/server';
import { verifyPayment } from '@/lib/razorpay';
import { extractBearerToken, verifyJwt } from '@/lib/auth';
import { db } from '@/lib/db';
import { users } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET ?? 'fallback_super_secret_key_for_hackathon';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('Authorization');
    const token = extractBearerToken(authHeader);
    const decoded = verifyJwt(token);

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      await request.json();

    const isAuthentic = verifyPayment(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (isAuthentic) {
      console.log(
        `[PAYMENT VERIFIED] Order: ${razorpay_order_id}, Payment: ${razorpay_payment_id}`
      );

      // Update subscription status in Neon Database
      await db
        .update(users)
        .set({ subscriptionStatus: 'active' })
        .where(eq(users.id, decoded.id));

      console.log(`[SUBSCRIPTION ACTIVATED] User ID: ${decoded.id}`);

      // Generate a fresh JWT with updated active status
      const renewedToken = jwt.sign(
        {
          id: decoded.id,
          email: decoded.email,
          name: decoded.name,
          isDemoUser: false,
          subscriptionStatus: 'active',
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      return NextResponse.json(
        {
          success: true,
          token: renewedToken,
          message: 'Payment verified and subscription activated successfully',
        },
        { status: 200 }
      );
    } else {
      console.error('[PAYMENT FAILED] Signature verification failed');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    const status = message === 'Missing payment details' || message === 'No token provided' ? 400 : 500;
    console.error('Verify Payment Error:', error);
    return NextResponse.json({ error: message }, { status });
  }
}
