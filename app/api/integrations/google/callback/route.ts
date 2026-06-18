// app/api/integrations/google/callback/route.ts
// GET /api/integrations/google/callback
//
// OAuth callback: exchanges the authorization code for tokens, then stores
// them in Corsair for the user's tenant so that gmail / googlecalendar
// plugins can make authenticated API calls.

import { NextRequest, NextResponse } from "next/server"
import { corsairInstance } from "@/lib/corsair"
import { db } from "@/lib/db"
import { userIntegrations, users } from "@/lib/schema"
import { eq } from "drizzle-orm"

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const code = searchParams.get("code")
  const stateStr = searchParams.get("state")
  const error = searchParams.get("error")

  // Google declined (user cancelled consent screen)
  if (error) {
    console.warn(`[google/callback] OAuth error from Google: ${error}`)
    return NextResponse.redirect(`${APP_URL}/onboarding?error=${encodeURIComponent(error)}`)
  }

  if (!code || !stateStr) {
    console.error("[google/callback] Missing code or state")
    return NextResponse.redirect(`${APP_URL}/onboarding?error=missing_params`)
  }

  let tenantId = ""
  let userId = ""
  let returnTo = "/onboarding"
  try {
    if (stateStr.startsWith("{")) {
      const parsed = JSON.parse(stateStr)
      tenantId = parsed.tenantId
      userId = parsed.userId
      if (typeof parsed.returnTo === "string" && parsed.returnTo.startsWith("/")) {
        returnTo = parsed.returnTo
      }
    } else {
      tenantId = stateStr
    }
  } catch {
    tenantId = stateStr
  }

  if (!tenantId) {
    console.error("[google/callback] Missing tenantId")
    return NextResponse.redirect(`${APP_URL}/onboarding?error=missing_tenant`)
  }

  // ── Step 1: Exchange code for tokens ──────────────────────────────────────
  const clientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  const redirectUri = `${APP_URL}/api/integrations/google/callback`

  if (!clientId || !clientSecret) {
    console.error("[google/callback] Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET")
    return NextResponse.redirect(`${APP_URL}/onboarding?error=oauth_not_configured`)
  }

  let tokens: {
    access_token?: string
    refresh_token?: string
    expires_in?: number
    token_type?: string
    error?: string
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    })
    tokens = await tokenRes.json()
  } catch (fetchErr) {
    console.error("[google/callback] Token exchange network error:", fetchErr)
    return NextResponse.redirect(`${APP_URL}/onboarding?error=token_exchange_failed`)
  }

  if (!tokens.access_token) {
    console.error("[google/callback] Token exchange failed:", tokens)
    return NextResponse.redirect(
      `${APP_URL}/onboarding?error=${encodeURIComponent(tokens.error || "token_exchange_failed")}`
    )
  }

  console.log("[google/callback] Tokens received:", {
    hasAccess: !!tokens.access_token,
    hasRefresh: !!tokens.refresh_token,
    tenantId,
  })

  // ── Step 2: Store tokens in Corsair ──────────────────────────────────────
  // Ensure the tenant exists first.
  try {
    await corsairInstance.tenant(tenantId).get()
  } catch {
    try {
      await corsairInstance.tenants.create(tenantId)
      console.log(`[google/callback] Created Corsair tenant: ${tenantId}`)
    } catch (createErr) {
      console.error(`[google/callback] Failed to create tenant ${tenantId}:`, createErr)
      // Continue anyway — tenant may already exist but .get() failed for another reason
    }
  }

  const tenant = corsairInstance.tenant(tenantId)
  const { access_token, refresh_token } = tokens

  // Try every known Corsair token-storage API shape. We log each attempt so
  // we can see in server logs which one Corsair actually accepts.
  const storageAttempts: Array<() => Promise<void>> = [
    // Shape 1: plugin.credentials.set (most common in newer SDKs)
    async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const t = tenant as any
      await t.gmail.credentials.set({
        access_token,
        refresh_token,
      })
      await t.googlecalendar.credentials.set({
        access_token,
        refresh_token,
      })
    },
    // Shape 2: t.run with keys commands (object arg)
    async () => {
      await tenant.run("gmail.keys.set_access_token", { access_token })
      if (refresh_token) await tenant.run("gmail.keys.set_refresh_token", { refresh_token })
      await tenant.run("googlecalendar.keys.set_access_token", { access_token })
      if (refresh_token) await tenant.run("googlecalendar.keys.set_refresh_token", { refresh_token })
    },
    // Shape 3: plugin credential upsert via credentials object
    async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const t = tenant as any
      if (typeof t.credentials?.set === "function") {
        await t.credentials.set("gmail", { access_token, refresh_token })
        await t.credentials.set("googlecalendar", { access_token, refresh_token })
      } else {
        throw new Error("credentials.set not available")
      }
    },

  ]

  let storedSuccessfully = false
  for (let i = 0; i < storageAttempts.length; i++) {
    try {
      await storageAttempts[i]()
      console.log(`[google/callback] ✅ Credentials stored via strategy ${i + 1} for tenant: ${tenantId}`)
      storedSuccessfully = true
      break
    } catch (stratErr) {
      console.warn(`[google/callback] Strategy ${i + 1} failed:`, stratErr instanceof Error ? stratErr.message : stratErr)
    }
  }

  if (!storedSuccessfully) {
    console.error(`[google/callback] ❌ All Corsair credential storage strategies failed for tenant: ${tenantId}`)
    // Don't block the user — redirect to onboarding anyway so they can see what happened
  }

  // ── Step 3.5: Save integrations connection state to database ──────────────
  if (storedSuccessfully) {
    // Resolve userId if not passed in state (fallback)
    if (!userId && tokens.access_token) {
      try {
        const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        })
        if (userInfoRes.ok) {
          const googleUser = await userInfoRes.json()
          const email = googleUser.email
          if (email) {
            const userRows = await db.select().from(users).where(eq(users.email, email)).limit(1)
            if (userRows.length > 0) {
              userId = userRows[0].id
            }
          }
        }
      } catch (e) {
        console.error("[google/callback] Fallback user lookup failed:", e)
      }
    }

    if (userId) {
      try {
        await db.insert(userIntegrations).values([
          { userId, provider: "gmail", tenantId },
          { userId, provider: "googlecalendar", tenantId }
        ]).onConflictDoNothing()
        console.log(`[google/callback] Successfully marked gmail and googlecalendar connected in DB for user: ${userId}`)
      } catch (dbErr) {
        console.error("[google/callback] Failed to insert integrations into DB:", dbErr)
      }
    } else {
      console.warn("[google/callback] Could not resolve userId, integrations status NOT saved in DB")
    }
  }

  // ── Step 3: Fire-and-forget RAG sync ─────────────────────────────────────
  const agentUrl = process.env.AGENT_URL
  if (agentUrl && storedSuccessfully) {
    fetch(`${agentUrl}/rag/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId }),
    }).catch((e) => console.error("[google/callback] RAG sync trigger failed:", e))
  }

  // ── Step 4: Redirect back to the page that initiated OAuth ───────────────
  const separator = returnTo.includes("?") ? "&" : "?"
  return NextResponse.redirect(`${APP_URL}${returnTo}${separator}connected=google`)
}
