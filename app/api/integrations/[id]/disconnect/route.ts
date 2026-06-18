import { NextRequest, NextResponse } from "next/server"
import { getIntegrationById } from "@/lib/integrations/registry"
import { requirePremiumAccess } from "@/lib/auth"
import { db } from "@/lib/db"
import { userIntegrations } from "@/lib/schema"
import { eq, and, inArray } from "drizzle-orm"

/**
 * POST /api/integrations/[id]/disconnect
 *
 * Records a disconnect for the given integration. For Google integrations,
 * removes user_integrations DB rows so the user can reconnect cleanly.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    const payload = await requirePremiumAccess(req)

    const integration = getIntegrationById(id)

    if (!integration) {
      return NextResponse.json({ error: "Integration not found" }, { status: 404 })
    }

    // Gmail and Calendar share one Google OAuth flow — clear both on disconnect.
    if (id === "gmail" || id === "google_calendar") {
      await db
        .delete(userIntegrations)
        .where(
          and(
            eq(userIntegrations.userId, payload.id),
            inArray(userIntegrations.provider, ["gmail", "googlecalendar"])
          )
        )
    }

    console.log(`[integrations/${id}/disconnect] Disconnect recorded for ${integration.name}`)

    return NextResponse.json({
      success: true,
      provider: id,
      message: `${integration.name} disconnected. Re-connect any time to restore access.`,
    })
  } catch (error: any) {
    console.error(`[integrations/${id}/disconnect] Error:`, error)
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
    return NextResponse.json(
      { error: "Failed to process disconnect" },
      { status: 500 }
    )
  }
}
