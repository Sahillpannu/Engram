// app/api/auth/provision-tenant/route.ts
// POST /api/auth/provision-tenant
//
// Idempotently provisions a Corsair tenant for the authenticated user.
// Called by the dashboard on load as a safety net for existing users
// who signed up before automatic tenant provisioning was added.

import { NextRequest, NextResponse } from 'next/server'
import { verifyJwt, extractBearerToken } from '@/lib/auth'
import { provisionTenant, getTenantIdFromPayload } from '@/lib/corsair'

export async function POST(request: NextRequest) {
  try {
    // Authenticate the request
    const authHeader = request.headers.get('Authorization')
    const token = extractBearerToken(authHeader)
    const payload = verifyJwt(token)

    // Provision (or verify) the tenant for this user
    const tenantId = await provisionTenant(payload.name, payload.email, payload.id)

    return NextResponse.json({ success: true, tenantId })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    const status =
      message === 'No token provided' || message === 'Invalid or expired token' ? 401 : 500
    console.error('[provision-tenant] Error:', error)
    return NextResponse.json({ error: message }, { status })
  }
}

// GET variant — convenient for quick checks / debugging
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('Authorization')
    const token = extractBearerToken(authHeader)
    const payload = verifyJwt(token)

    const tenantId = getTenantIdFromPayload(payload.name, payload.email)

    return NextResponse.json({ tenantId })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 401 })
  }
}
