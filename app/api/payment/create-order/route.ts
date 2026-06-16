// app/api/payment/create-order/route.ts
// POST /api/payment/create-order

import { NextRequest, NextResponse } from 'next/server';
import { createOrder } from '@/lib/razorpay';
import { extractBearerToken, verifyJwt } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('Authorization');
    const token = extractBearerToken(authHeader);
    verifyJwt(token);

    const { amount, currency, planName } = await request.json();
    const order = await createOrder(amount, currency, planName);
    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    const status = message === 'Amount is required' ? 400 : 500;
    console.error('Create Order Error:', error);
    return NextResponse.json({ error: message }, { status });
  }
}
