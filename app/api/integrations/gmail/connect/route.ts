// app/api/integrations/gmail/connect/route.ts
// POST /api/integrations/gmail/connect
//
// Starts the official Corsair OAuth flow for Gmail + Google Calendar.
// Corsair generates the provider URL, exchanges tokens, and stores credentials.

import { NextRequest, NextResponse } from "next/server"
import { requirePremiumAccess } from "@/lib/auth"
import { getTenantIdFromPayload, provisionTenant } from "@/lib/corsair"
import { startGoogleWorkspaceOAuth } from "@/lib/corsair-oauth"

export async function POST(req: NextRequest) {
  try {
    const payload = await requirePremiumAccess(req)
    const tenantId = getTenantIdFromPayload(payload.name, payload.email)

    let returnTo = "/onboarding"
    try {
      const body = await req.json().catch(() => ({}))
      if (body?.returnTo && typeof body.returnTo === "string" && body.returnTo.startsWith("/")) {
        returnTo = body.returnTo
      }
    } catch {
      // use default returnTo
    }

    await provisionTenant(payload.name, payload.email, payload.id)

    // #region agent log
    fetch("http://127.0.0.1:7726/ingest/d4b9be98-e243-4672-ba35-e9673ce72f1a", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "10b2f7" },
      body: JSON.stringify({
        sessionId: "10b2f7",
        runId: "post-fix",
        hypothesisId: "H4",
        location: "app/api/integrations/gmail/connect/route.ts:POST",
        message: "connect route entry",
        data: {
          userId: payload.id,
          tenantId,
          emailPrefix: payload.email?.split("@")[0] ?? null,
          returnTo,
        },
        timestamp: Date.now(),
      }),
    }).catch(() => {})
    // #endregion

    const { url, state, plugin } = await startGoogleWorkspaceOAuth(
      payload.id,
      tenantId,
      returnTo
    )

    console.log(`[gmail/connect] Corsair OAuth started for plugin=${plugin}, tenant=${tenantId}`)

    return NextResponse.json({
      success: true,
      connectUrl: url,
      authUrl: url,
      provider: "gmail",
      plugin,
      state,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to generate connect link"
    console.error("[gmail/connect] Error:", error)

    if (message === "Google Workspace is already connected") {
      return NextResponse.json({ error: message, alreadyConnected: true }, { status: 409 })
    }

    const status =
      message === "No token provided" || message === "Invalid or expired token" ? 401 : 500
    return NextResponse.json({ error: message }, { status })
  }
}
