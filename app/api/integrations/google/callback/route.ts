// app/api/integrations/google/callback/route.ts
// GET /api/integrations/google/callback
//
// Corsair OAuth return handler. Corsair has already exchanged the authorization
// code and stored encrypted credentials when the user lands here via `returnTo`.
// This route verifies Corsair connectivity, chains Calendar if needed, then
// persists Neon user_integrations only after Corsair confirms success.

import { NextRequest, NextResponse } from "next/server"
import {
  buildOAuthReturnUrl,
  clearOAuthContext,
  finalizeGoogleWorkspaceConnection,
  generateOAuthUrl,
  getAppUrl,
  getOAuthContext,
  verifyGoogleWorkspaceConnected,
} from "@/lib/corsair-oauth"

const APP_URL = getAppUrl()

function redirectWithError(returnTo: string, error: string) {
  const separator = returnTo.includes("?") ? "&" : "?"
  return NextResponse.redirect(`${APP_URL}${returnTo}${separator}error=${encodeURIComponent(error)}`)
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const oauthError = searchParams.get("error")
  const returnToParam = searchParams.get("returnTo") || "/onboarding"
  const returnTo = returnToParam.startsWith("/") ? returnToParam : "/onboarding"

  if (oauthError) {
    console.warn(`[google/callback] OAuth error: ${oauthError}`)
    await clearOAuthContext()
    return redirectWithError(returnTo, oauthError)
  }

  const ctx = await getOAuthContext()
  if (!ctx) {
    console.error("[google/callback] Missing OAuth context cookie")
    return redirectWithError(returnTo, "oauth_session_expired")
  }

  const { userId, tenantId } = ctx
  const status = await verifyGoogleWorkspaceConnected(tenantId)

  if (!status.gmail) {
    console.error(`[google/callback] Gmail not connected in Corsair for tenant: ${tenantId}`)
    await clearOAuthContext()
    return redirectWithError(returnTo, "gmail_not_connected")
  }

  if (!status.googlecalendar) {
    console.log(`[google/callback] Gmail connected — starting Calendar OAuth for tenant: ${tenantId}`)
    try {
      const redirectUri = buildOAuthReturnUrl(returnTo)
      const { url } = await generateOAuthUrl(tenantId, "googlecalendar", redirectUri)
      return NextResponse.redirect(url)
    } catch (chainErr) {
      console.error("[google/callback] Failed to start Calendar OAuth:", chainErr)
      await clearOAuthContext()
      return redirectWithError(returnTo, "calendar_oauth_failed")
    }
  }

  const persistResult = await finalizeGoogleWorkspaceConnection(userId, tenantId)
  await clearOAuthContext()

  if (!persistResult.ok) {
    console.error("[google/callback] Neon persistence failed:", persistResult.error)
    return redirectWithError(returnTo, persistResult.error)
  }

  console.log(
    `[google/callback] Google Workspace connected in Corsair + Neon for user=${userId}, tenant=${tenantId}`
  )

  const agentUrl = process.env.AGENT_URL
  if (agentUrl) {
    fetch(`${agentUrl}/gmail-watch/${tenantId}/renew`, {
      method: "POST",
    }).catch((e) => console.error("[google/callback] Gmail watch renew trigger failed:", e))

    fetch(`${agentUrl}/rag/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId }),
    }).catch((e) => console.error("[google/callback] RAG sync trigger failed:", e))
  }

  const separator = returnTo.includes("?") ? "&" : "?"
  return NextResponse.redirect(`${APP_URL}${returnTo}${separator}connected=google`)
}
