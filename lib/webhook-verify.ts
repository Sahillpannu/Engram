import crypto from "crypto";

/**
 * Verify Corsair webhook HMAC signature.
 * Set CORSAIR_WEBHOOK_SECRET in env (same secret configured in Corsair dashboard).
 */
export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret = process.env.CORSAIR_WEBHOOK_SECRET
): boolean {
  if (!secret) {
    // Dev fallback: allow unsigned webhooks locally with warning
    if (process.env.NODE_ENV === "development") return true;
    return false;
  }

  if (!signatureHeader) return false;

  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const provided = signatureHeader.replace(/^sha256=/, "").trim();

  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
  } catch {
    return expected === provided;
  }
}

export function getWebhookEventId(
  plugin: string,
  type: string,
  id: string,
  tenantId: string
): string {
  return `${tenantId}:${plugin}:${type}:${id}`;
}
