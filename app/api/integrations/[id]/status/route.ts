import { NextRequest, NextResponse } from "next/server"
import { corsairInstance } from "@/lib/corsair"
import { getIntegrationById } from "@/lib/integrations/registry"
import { requirePremiumAccess } from "@/lib/auth"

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
      const result = await t.run(integration.probeCommand, { limit: 1 })

      return NextResponse.json({
        connected: result.success === true,
        provider: id,
        lastSynced: result.success ? new Date().toISOString() : undefined,
        // Pass the Corsair re-auth link when not connected so the UI can use it.
        connectUrl: result.success ? undefined : (result as { signInLink?: string }).signInLink,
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
