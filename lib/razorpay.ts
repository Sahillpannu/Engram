// lib/razorpay.ts
// Payment service — TypeScript port of backend/controllers/paymentController.js
// Razorpay order creation and HMAC-SHA256 payment verification.

import Razorpay from 'razorpay';
import crypto from 'crypto';

// ─────────────────────────────────────────────
// Singleton Razorpay instance
// ─────────────────────────────────────────────

declare global {
  // eslint-disable-next-line no-var
  var __razorpayInstance: Razorpay | undefined;
}

function getRazorpayInstance(): Razorpay {
  if (!globalThis.__razorpayInstance) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      throw new Error('Razorpay credentials are not configured in environment variables.');
    }

    globalThis.__razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }
  return globalThis.__razorpayInstance;
}

// ─────────────────────────────────────────────
// createOrder
// Amount is in INR (e.g. 999). Razorpay expects paise (×100).
// ─────────────────────────────────────────────

export async function createOrder(
  amount: number,
  currency: string = 'INR',
  planName: string = 'Unknown Plan'
) {
  if (!amount) {
    throw new Error('Amount is required');
  }

  const razorpay = getRazorpayInstance();

  const options = {
    amount: amount * 100,       // paise
    currency,
    receipt: `receipt_order_${Date.now()}`,
    notes: { planName },
  };

  const order = await razorpay.orders.create(options);

  if (!order) {
    throw new Error('Failed to create Razorpay order');
  }

  return order;
}

// ─────────────────────────────────────────────
// verifyPayment — HMAC-SHA256 signature check
// ─────────────────────────────────────────────

export function verifyPayment(
  razorpay_order_id: string,
  razorpay_payment_id: string,
  razorpay_signature: string
): boolean {
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new Error('Missing payment details');
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    throw new Error('Razorpay key secret is not configured.');
  }

  const body = `${razorpay_order_id}|${razorpay_payment_id}`;

  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(body)
    .digest('hex');

  return expectedSignature === razorpay_signature;
}
