// app/api/integrations/gmail/connect/route.ts
// POST /api/integrations/gmail/connect
//
// Builds a Google OAuth URL using our own Google Cloud project credentials
// and returns it so the client can redirect the user to Google's consent screen.
// Replaces the Corsair connectLink flow for Gmail + Calendar.

import { NextRequest, NextResponse } from "next/server"
import { requirePremiumAccess, extractBearerToken, verifyJwt } from "@/lib/auth"
import { getTenantIdFromPayload } from "@/lib/corsair"

const GOOGLE_SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/gmail.compose",
  "https://www.googleapis.com/auth/gmail.modify",
  "https://www.googleapis.com/auth/calendar",
  "https://www.googleapis.com/auth/calendar.events",
].join(" ")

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

    const clientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

    if (!clientId) {
      console.error("[gmail/connect] GOOGLE_CLIENT_ID is not set")
      return NextResponse.json({ error: "Google OAuth not configured" }, { status: 500 })
    }

    const redirectUri = `${appUrl}/api/integrations/google/callback`

    const stateObj = { tenantId, userId: payload.id, returnTo }
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: GOOGLE_SCOPES,
      access_type: "offline",
      prompt: "consent",
      state: JSON.stringify(stateObj), // pass tenantId and userId through the OAuth flow
    })

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`

    console.log(`[gmail/connect] Generated OAuth URL for tenant: ${tenantId}`)

    // Return as connectUrl so the existing onboarding frontend works without changes
    return NextResponse.json({
      success: true,
      connectUrl: authUrl,
      authUrl,
      provider: "gmail",
    })
  } catch (error: any) {
    console.error("[gmail/connect] Error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to generate connect link" },
      { status: error.message === "No token provided" || error.message === "Invalid or expired token" ? 401 : 500 }
    )
  }
}
