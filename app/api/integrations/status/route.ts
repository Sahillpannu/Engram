// app/api/integrations/status/route.ts
// GET /api/integrations/status
//
// Returns the connection status for the two core integrations required by
// onboarding: gmail and googlecalendar.
// Used by the /onboarding page to show which services are already connected.

import { NextRequest, NextResponse } from "next/server"
import { verifyJwt, extractBearerToken } from "@/lib/auth"
import { db } from "@/lib/db"
import { userIntegrations } from "@/lib/schema"
import { eq } from "drizzle-orm"

export async function GET(req: NextRequest) {
  // Try to extract JWT — if missing/invalid we still respond with false statuses
  // so the onboarding page can render gracefully without crashing.
  let userId = ""
  try {
    const authHeader = req.headers.get("Authorization")
    const token = extractBearerToken(authHeader)
    const payload = verifyJwt(token)
    userId = payload.id
  } catch {
    return NextResponse.json({ gmail: false, googlecalendar: false })
  }

  try {
    // Check DB for connected integrations
    const integrations = await db
      .select()
      .from(userIntegrations)
      .where(eq(userIntegrations.userId, userId))

    const providers = integrations.map(i => i.provider)

    return NextResponse.json({
      gmail: providers.includes("gmail"),
      googlecalendar: providers.includes("googlecalendar")
    })
  } catch (error) {
    console.error("[api/integrations/status] DB error:", error)
    return NextResponse.json({ gmail: false, googlecalendar: false })
  }
}
