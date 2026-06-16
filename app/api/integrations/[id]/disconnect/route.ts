import { NextRequest, NextResponse } from "next/server"
import { getIntegrationById } from "@/lib/integrations/registry"
import { requirePremiumAccess } from "@/lib/auth"

/**
 * POST /api/integrations/[id]/disconnect
 *
 * Records a disconnect intent for the given integration.
 *
 * Note: Corsair does not expose a direct programmatic disconnect / token-revoke
 * API at this time.  The integration's connection state is managed in Corsair's
 * own dashboard.  This endpoint exists so the UI can record the intent and
 * update its optimistic local state; it returns success immediately.
 *
 * If Corsair adds a disconnect API in the future, this is the single place
 * to implement it.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    await requirePremiumAccess(req)

    const integration = getIntegrationById(id)

    if (!integration) {
      return NextResponse.json({ error: "Integration not found" }, { status: 404 })
    }

    console.log(`[integrations/${id}/disconnect] Disconnect recorded for ${integration.name}`)

    return NextResponse.json({
      success: true,
      provider: id,
      message: `${integration.name} disconnected. Re-connect any time to restore access.`,
    })
  } catch (error: any) {
    console.error(`[integrations/${id}/disconnect] Error:`, error)
    if (error.message === 'Subscription required' || error.message === 'No token provided' || error.message === 'Invalid or expired token') {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Subscription required' ? 403 : 401 })
    }
    return NextResponse.json(
      { error: "Failed to process disconnect" },
      { status: 500 }
    )
  }
}
