import { NextRequest, NextResponse } from "next/server"
import { corsairInstance } from "@/lib/corsair"
import { getIntegrationById } from "@/lib/integrations/registry"
import { requirePremiumAccess } from "@/lib/auth"

// The Corsair SDK uses a strict literal union for plugin IDs.
// We cast our registry strings to satisfy it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CorsairPluginId = Parameters<typeof corsairInstance.plugins.upsert>[0];

/**
 * POST /api/integrations/[id]/connect
 *
 * Generates a Corsair connect link for a single plugin and returns the URL
 * for the client to redirect to.  The userId (tenant) is derived from the
 * verified JWT so we never trust client-supplied identity.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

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

    if (!integration.corsairPluginId) {
      return NextResponse.json({
        connected: false,
        comingSoon: true,
        provider: id,
        message: `${integration.name} is not yet available — it will be added soon.`,
      })
    }

    // Ensure the Corsair tenant exists for this user.
    try {
      await corsairInstance.tenant(tenantId).get()
    } catch {
      await corsairInstance.tenants.create(tenantId)
      console.log(`[integrations/${id}/connect] Tenant created: ${tenantId}`)
    }

    const t = corsairInstance.tenant(tenantId)

    const { url, expiresAt } = await t.connectLink.create({
      plugins: [integration.corsairPluginId as CorsairPluginId],
      ttlMs: 7 * 24 * 60 * 60 * 1000, // 7 days
    })



    return NextResponse.json({
      success: true,
      connectUrl: url,
      expiresAt,
      provider: id,
    })
  } catch (error: any) {
    const { id } = await params.catch(() => ({ id: "unknown" }))
    console.error(`[integrations/${id}/connect] Error:`, error)
    if (error.message === 'Subscription required' || error.message === 'No token provided' || error.message === 'Invalid or expired token') {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Subscription required' ? 403 : 401 })
    }
    return NextResponse.json(
      { error: "Failed to generate connect link" },
      { status: 500 }
    )
  }
}
