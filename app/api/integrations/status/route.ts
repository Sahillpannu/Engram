// app/api/integrations/status/route.ts
// GET /api/integrations/status
//
// Returns the connection status for the two core integrations required by
// onboarding: gmail and googlecalendar.
// Used by the /onboarding page to show which services are already connected.

import { NextRequest, NextResponse } from "next/server"
import { verifyJwt, extractBearerToken } from "@/lib/auth"
import { getTenantIdFromPayload } from "@/lib/corsair"
import { verifyGoogleWorkspaceConnected } from "@/lib/corsair-oauth"
import { db } from "@/lib/db"
import { userIntegrations } from "@/lib/schema"
import { eq } from "drizzle-orm"

export async function GET(req: NextRequest) {
  // Try to extract JWT — if missing/invalid we still respond with false statuses
  // so the onboarding page can render gracefully without crashing.
  let userId = ""
  let email = ""
  let name: string | undefined
  try {
    const authHeader = req.headers.get("Authorization")
    const token = extractBearerToken(authHeader)
    const payload = verifyJwt(token)
    userId = payload.id
    email = payload.email
    name = payload.name
  } catch {
    return NextResponse.json({ gmail: false, googlecalendar: false })
  }

  try {
    const integrations = await db
      .select()
      .from(userIntegrations)
      .where(eq(userIntegrations.userId, userId))

    const providers = integrations.map(i => i.provider)
    const dbGmail = providers.includes("gmail")
    const dbCalendar = providers.includes("googlecalendar")

    const tenantId = getTenantIdFromPayload(name, email)
    const corsairStatus = await verifyGoogleWorkspaceConnected(tenantId)

    return NextResponse.json({
      gmail: dbGmail || corsairStatus.gmail,
      googlecalendar: dbCalendar || corsairStatus.googlecalendar,
    })
  } catch (error) {
    console.error("[api/integrations/status] DB error:", error)
    return NextResponse.json({ gmail: false, googlecalendar: false })
  }
}
