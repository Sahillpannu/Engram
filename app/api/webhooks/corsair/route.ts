import { NextResponse } from "next/server";
import { processWebhook } from "corsair";
import { corsairInstance as corsair } from "@/lib/corsair";

export async function POST(req: Request) {
  const timestamp = new Date().toISOString();
  const url = new URL(req.url);
  const tenantId = url.searchParams.get("tenantId");
  if (!tenantId) {
    return NextResponse.json({ error: "Missing tenantId" }, { status: 400 });
  }

  console.log(`[Corsair Webhook] [${timestamp}] Incoming webhook request for tenantId: ${tenantId}`);
  
  // Log request headers
  const headers = Object.fromEntries(req.headers.entries());
  console.log(`[Corsair Webhook] Headers:`, JSON.stringify(headers, null, 2));

  try {
    const body = await req.json();

    const result = await processWebhook(
      corsair,
      headers,
      body,
      {
        tenantId
      }
    );

    if (result.plugin) {
      console.log(
        `[Corsair Webhook] Handled by ${result.plugin}.${result.action}`
      );
    } else {
      console.log("[Corsair Webhook] No plugin matched");
    }

    const responseHeaders = {
      "Content-Type": "application/json",
      ...(result as any).responseHeaders
    };

    return new NextResponse(JSON.stringify(result.response || { success: true }), {
      status: (result as any).statusCode || 200,
      headers: responseHeaders
    });

  } catch (error: any) {
    console.error(`[Corsair Webhook] Processing failed`);
    console.error(`[Corsair Webhook] Error stack:`, error.stack || error);

    return NextResponse.json(
      {
        success: false,
        error: "Webhook processing failed"
      },
      { status: 500 }
    );
  }
}
