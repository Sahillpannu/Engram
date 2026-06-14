// app/api/payment/verify/route.ts
// POST /api/payment/verify

import { NextRequest, NextResponse } from 'next/server';
import { verifyPayment } from '@/lib/razorpay';

export async function POST(request: NextRequest) {
  try {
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
      return NextResponse.json(
        { success: true, message: 'Payment verified successfully' },
        { status: 200 }
      );
    } else {
      console.error('[PAYMENT FAILED] Signature verification failed');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    const status = message === 'Missing payment details' ? 400 : 500;
    console.error('Verify Payment Error:', error);
    return NextResponse.json({ error: message }, { status });
  }
}
