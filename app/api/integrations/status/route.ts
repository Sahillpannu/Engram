// app/api/integrations/status/route.ts
// GET /api/integrations/status
//
// Returns the connection status for the two core integrations required by
// onboarding: gmail and googlecalendar.
// Used by the /onboarding page to show which services are already connected.

import { NextRequest, NextResponse } from "next/server"
import { corsairInstance, getTenantIdFromPayload } from "@/lib/corsair"
import { verifyJwt, extractBearerToken } from "@/lib/auth"

export async function GET(req: NextRequest) {
  // Try to extract JWT — if missing/invalid we still respond with false statuses
  // so the onboarding page can render gracefully without crashing.
  let tenantId = "default"
  try {
    const authHeader = req.headers.get("Authorization")
    const token = extractBearerToken(authHeader)
    const payload = verifyJwt(token)
    tenantId = getTenantIdFromPayload(payload.name, payload.email)
  } catch {
    return NextResponse.json({ gmail: false, googlecalendar: false })
  }

  const t = corsairInstance.tenant(tenantId)

  // Probe both integrations concurrently using their registered probe commands.
  const [gmailResult, calendarResult] = await Promise.allSettled([
    t.run("gmail.db.messages.search", { limit: 1 }),
    t.run("googlecalendar.api.events.getMany", { limit: 1 }),
  ])

  return NextResponse.json({
    gmail: gmailResult.status === "fulfilled",
    googlecalendar: calendarResult.status === "fulfilled",
  })
}
