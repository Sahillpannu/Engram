/**
 * Corsair OAuth helpers for the hosted SDK (@corsair-dev/app).
 *
 * On hosted Corsair, `plugins.oauth.authorizeUrl` is the equivalent of
 * generateOAuthUrl — Corsair builds the provider URL, manages OAuth state,
 * exchanges the authorization code, stores encrypted credentials, and
 * handles token refresh. The app receives the user back at `returnTo`.
 *
 * Neon `user_integrations` rows are written only after Corsair confirms
 * the tenant is connected (finalizeGoogleWorkspaceConnection).
 */

import { cookies } from "next/headers"
import { corsairInstance } from "./corsair"
import { persistGoogleIntegrations } from "./user-persistence"

export type GoogleOAuthPlugin = "gmail" | "googlecalendar"

export const GOOGLE_WORKSPACE_PLUGINS: GoogleOAuthPlugin[] = ["gmail", "googlecalendar"]

const OAUTH_CTX_COOKIE = "corsair_oauth_ctx"

export type OAuthContext = {
  userId: string
  tenantId: string
  returnTo: string
}

export function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
}

export function getOAuthReturnPath(): string {
  return "/api/integrations/google/callback"
}

export async function ensureCorsairTenantExists(tenantId: string): Promise<void> {
  try {
    await corsairInstance.tenant(tenantId).get()
  } catch {
    await corsairInstance.tenants.create(tenantId)
  }
}

/**
 * Hosted equivalent of generateOAuthUrl(corsair, plugin, { tenantId, redirectUri }).
 * `redirectUri` is the URL Corsair redirects to after storing credentials.
 */
export async function generateOAuthUrl(
  tenantId: string,
  plugin: GoogleOAuthPlugin,
  redirectUri: string
): Promise<{ url: string; state: string }> {
  await ensureCorsairTenantExists(tenantId)
  const { authorizeUrl, state } = await corsairInstance
    .tenant(tenantId)
    .plugins.oauth.authorizeUrl(plugin, redirectUri)
  return { url: authorizeUrl, state }
}

export async function verifyPluginConnected(
  tenantId: string,
  plugin: GoogleOAuthPlugin
): Promise<boolean> {
  const probe =
    plugin === "gmail"
      ? { command: "gmail.api.messages.list" as const, params: { userId: "me", maxResults: 1 } }
      : {
          command: "googlecalendar.api.events.getMany" as const,
          params: { limit: 1 },
        }

  try {
    const result = (await corsairInstance
      .tenant(tenantId)
      .run(probe.command, probe.params)) as {
      success?: boolean
      signInLink?: string
    }
    const connected = result?.success === true
    // #region agent log
    fetch("http://127.0.0.1:7726/ingest/d4b9be98-e243-4672-ba35-e9673ce72f1a", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "10b2f7" },
      body: JSON.stringify({
        sessionId: "10b2f7",
        runId: "post-fix",
        hypothesisId: "H1-H3",
        location: "lib/corsair-oauth.ts:verifyPluginConnected",
        message: "probe result",
        data: {
          tenantId,
          plugin,
          probeCommand: probe.command,
          success: result?.success,
          hasSignInLink: Boolean(result?.signInLink),
          resultKeys: result ? Object.keys(result) : [],
          connected,
        },
        timestamp: Date.now(),
      }),
    }).catch(() => {})
    // #endregion
    return connected
  } catch (err) {
    // #region agent log
    fetch("http://127.0.0.1:7726/ingest/d4b9be98-e243-4672-ba35-e9673ce72f1a", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "10b2f7" },
      body: JSON.stringify({
        sessionId: "10b2f7",
        runId: "post-fix",
        hypothesisId: "H3",
        location: "lib/corsair-oauth.ts:verifyPluginConnected:catch",
        message: "probe threw",
        data: {
          tenantId,
          plugin,
          probeCommand: probe.command,
          error: err instanceof Error ? err.message : String(err),
        },
        timestamp: Date.now(),
      }),
    }).catch(() => {})
    // #endregion
    return false
  }
}

export async function verifyGoogleWorkspaceConnected(tenantId: string): Promise<{
  gmail: boolean
  googlecalendar: boolean
  both: boolean
}> {
  const [gmail, googlecalendar] = await Promise.all([
    verifyPluginConnected(tenantId, "gmail"),
    verifyPluginConnected(tenantId, "googlecalendar"),
  ])
  return { gmail, googlecalendar, both: gmail && googlecalendar }
}

export async function setOAuthContext(ctx: OAuthContext): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(OAUTH_CTX_COOKIE, JSON.stringify(ctx), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 15,
    path: "/",
  })
}

export async function getOAuthContext(): Promise<OAuthContext | null> {
  const cookieStore = await cookies()
  const raw = cookieStore.get(OAUTH_CTX_COOKIE)?.value
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as OAuthContext
    if (!parsed.userId || !parsed.tenantId || !parsed.returnTo) return null
    return parsed
  } catch {
    return null
  }
}

export async function clearOAuthContext(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(OAUTH_CTX_COOKIE)
}

/**
 * After Corsair OAuth completes, verify credentials exist and persist Neon state.
 * Hosted Corsair already ran the equivalent of processOAuthCallback server-side.
 */
export async function finalizeGoogleWorkspaceConnection(
  userId: string,
  tenantId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const status = await verifyGoogleWorkspaceConnected(tenantId)
  if (!status.gmail) {
    return { ok: false, error: "gmail_not_connected" }
  }
  if (!status.googlecalendar) {
    return { ok: false, error: "googlecalendar_not_connected" }
  }
  return persistGoogleIntegrations(userId, tenantId)
}

export function buildOAuthReturnUrl(returnTo: string): string {
  const appUrl = getAppUrl()
  const separator = getOAuthReturnPath().includes("?") ? "&" : "?"
  return `${appUrl}${getOAuthReturnPath()}${separator}returnTo=${encodeURIComponent(returnTo)}`
}

export async function startGoogleWorkspaceOAuth(
  userId: string,
  tenantId: string,
  returnTo: string
): Promise<{ url: string; state: string; plugin: GoogleOAuthPlugin }> {
  const status = await verifyGoogleWorkspaceConnected(tenantId)

  let plugin: GoogleOAuthPlugin = "gmail"
  if (status.gmail && !status.googlecalendar) {
    plugin = "googlecalendar"
  } else if (status.both) {
    throw new Error("Google Workspace is already connected")
  }

  // #region agent log
  fetch("http://127.0.0.1:7726/ingest/d4b9be98-e243-4672-ba35-e9673ce72f1a", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "10b2f7" },
    body: JSON.stringify({
      sessionId: "10b2f7",
      runId: "post-fix",
      hypothesisId: "H4-H5",
      location: "lib/corsair-oauth.ts:startGoogleWorkspaceOAuth",
      message: "plugin selection",
      data: { userId, tenantId, status, chosenPlugin: plugin },
      timestamp: Date.now(),
    }),
  }).catch(() => {})
  // #endregion

  await setOAuthContext({ userId, tenantId, returnTo })
  const redirectUri = buildOAuthReturnUrl(returnTo)
  const { url, state } = await generateOAuthUrl(tenantId, plugin, redirectUri)
  return { url, state, plugin }
}
