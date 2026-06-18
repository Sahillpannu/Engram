import { NextRequest, NextResponse } from "next/server"
import { corsairInstance, getTenantIdFromPayload } from "@/lib/corsair"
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
    const tenantId = getTenantIdFromPayload(payload.name, payload.email)

    const integration = getIntegrationById(id)

    if (!integration) {
      return NextResponse.json({ error: "Integration not found" }, { status: 404 })
    }

    // Check DB + Corsair for Google integrations (gmail and google_calendar)
    if (id === "gmail" || id === "google_calendar") {
      const providerKey = id === "gmail" ? "gmail" : "googlecalendar"
      const probeCommand =
        id === "gmail"
          ? "gmail.db.messages.search"
          : "googlecalendar.api.events.getMany"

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

      const dbRow = userConn[0]
      if (!dbRow || dbRow.tenantId !== tenantId) {
        return NextResponse.json({
          connected: false,
          provider: id,
        })
      }

      try {
        const t = corsairInstance.tenant(tenantId)
        const result = (await t.run(probeCommand, { limit: 1 })) as {
          success?: boolean
          signInLink?: string
        }

        if (result && result.success !== false) {
          return NextResponse.json({
            connected: true,
            provider: id,
            lastSynced: dbRow.connectedAt?.toISOString() || new Date().toISOString(),
          })
        }

        return NextResponse.json({
          connected: false,
          provider: id,
          connectUrl: result?.signInLink,
        })
      } catch {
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
      const result = (await t.run(integration.probeCommand, { limit: 1 })) as {
        success?: boolean
        signInLink?: string
      }

      let hasCredentials = false
      try {
        const credResult = await (corsairInstance as any).plugins.credentials.get(
          id,
          tenantId,
          "access_token"
        )
        if (credResult && credResult.value) {
          hasCredentials = true
        }
      } catch {
        hasCredentials = false
      }

      const isConnected = hasCredentials && result && result.success !== false

      return NextResponse.json({
        connected: isConnected,
        provider: id,
        lastSynced: isConnected ? new Date().toISOString() : undefined,
        connectUrl: isConnected ? undefined : result?.signInLink,
      })
    } catch {
      return NextResponse.json({
        connected: false,
        provider: id,
      })
    }
  } catch (error: any) {
    console.error(`[integrations/${id}/status] Error:`, error)
    if (
      error.message === "Subscription required" ||
      error.message === "No token provided" ||
      error.message === "Invalid or expired token"
    ) {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === "Subscription required" ? 403 : 401 }
      )
    }
    return NextResponse.json({
      connected: false,
      provider: id,
    })
  }
}
