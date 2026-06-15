import { NextRequest, NextResponse } from "next/server"
import { corsairInstance } from "@/lib/corsair"

export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json()
    
    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      )
    }

    const inst = corsairInstance

    let tenant
    try {
      tenant = await inst.tenant(userId).get()
      console.log("Tenant already exists:", userId)
    } catch {
      tenant = await inst.tenants.create(userId)
      console.log("New tenant created:", userId)
    }

    return NextResponse.json({ 
      success: true, 
      tenantId: tenant.id 
    })
  } catch (error) {
    console.error("Failed to create tenant:", error)
    return NextResponse.json(
      { error: "Failed to create tenant" },
      { status: 500 }
    )
  }
}
