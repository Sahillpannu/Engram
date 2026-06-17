import { NextRequest, NextResponse } from "next/server"
import { corsairInstance } from "@/lib/corsair"
import { getIntegrationById } from "@/lib/integrations/registry"
import { requirePremiumAccess } from "@/lib/auth"
import { db } from "@/lib/db"
import { userIntegrations } from "@/lib/schema"
import { eq, and } from "drizzle-orm"

/**
 * GET /api/integrations/[id]/status
 *
 * Checks whether the authenticated user's Corsair tenant has already connected
 * this integration by running a lightweight probe command.
 *
 * Response shape:
 *   { connected: boolean, provider: string, comingSoon?: boolean, lastSynced?: string }
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    const payload = await requirePremiumAccess(req)
    
    // Derive tenant ID identically to the frontend dashboard page to avoid mismatching.
    const name = payload.name;
    const email = payload.email;
    let tenantId = "default";
    if (name) {
      const firstWord = name.trim().split(/\s+/)[0].toLowerCase();
      if (firstWord) tenantId = firstWord;
    } else if (email) {
      const prefix = email.split('@')[0].toLowerCase();
      if (prefix) tenantId = prefix;
    }

    const integration = getIntegrationById(id)

    if (!integration) {
      return NextResponse.json({ error: "Integration not found" }, { status: 404 })
    }

    // Check DB for Google integrations (gmail and google_calendar)
    if (id === "gmail" || id === "google_calendar") {
      const providerKey = id === "gmail" ? "gmail" : "googlecalendar"
      const userConn = await db
        .select()
        .from(userIntegrations)
        .where(
          and(
            eq(userIntegrations.userId, payload.id),
            eq(userIntegrations.provider, providerKey)
          )
        )
        .limit(1)

      if (userConn.length > 0) {
        return NextResponse.json({
          connected: true,
          provider: id,
          lastSynced: userConn[0].connectedAt?.toISOString() || new Date().toISOString(),
        })
      } else {
        return NextResponse.json({
          connected: false,
          provider: id,
        })
      }
    }

    // Integrations without a Corsair plugin can never be connected.
    if (!integration.corsairPluginId || !integration.probeCommand) {
      return NextResponse.json({
        connected: false,
        comingSoon: true,
        provider: id,
      })
    }

    const t = corsairInstance.tenant(tenantId)

    try {
      const result = await t.run(integration.probeCommand, { limit: 1 }) as any

      let hasCredentials = false;
      try {
        const credResult = await (corsairInstance as any).plugins.credentials.get(id, tenantId, "access_token");
        if (credResult && credResult.value) {
          hasCredentials = true;
        }
      } catch {
        hasCredentials = false;
      }

      const isConnected = hasCredentials && result && result.success !== false;

      return NextResponse.json({
        connected: isConnected,
        provider: id,
        lastSynced: isConnected ? new Date().toISOString() : undefined,
        // Pass the Corsair re-auth link when not connected so the UI can use it.
        connectUrl: isConnected ? undefined : result?.signInLink,
      })
    } catch {
      // Probe threw (e.g. tenant has no connection record yet).
      return NextResponse.json({
        connected: false,
        provider: id,
      })
    }
  } catch (error: any) {
    console.error(`[integrations/${id}/status] Error:`, error)
    if (error.message === 'Subscription required' || error.message === 'No token provided' || error.message === 'Invalid or expired token') {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Subscription required' ? 403 : 401 })
    }
    return NextResponse.json({
      connected: false,
      provider: id,
    })
  }
}
