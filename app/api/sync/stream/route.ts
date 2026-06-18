import { NextRequest } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";
import { getTenantIdFromPayload } from "@/lib/corsair";
import { subscribeSync } from "@/lib/sync-bus";

/** SSE stream — replaces client setInterval polling for webhook-driven updates. */
export async function GET(req: NextRequest) {
  let payload;
  try {
    payload = await requirePremiumAccess(req);
  } catch {
    return new Response("Unauthorized", { status: 403 });
  }

  const tenantId = getTenantIdFromPayload(payload.name, payload.email);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };

      send("connected", { tenantId, ts: Date.now() });

      const unsubscribe = subscribeSync(tenantId, (evt) => {
        send(evt.type, evt.payload ?? { tenantId: evt.tenantId });
      });

      const heartbeat = setInterval(() => {
        send("heartbeat", { ts: Date.now() });
      }, 25000);

      req.signal.addEventListener("abort", () => {
        clearInterval(heartbeat);
        unsubscribe();
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
