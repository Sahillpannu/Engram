/**
 * Corsair API client helper.
 *
 * All Corsair tool calls route through a single authenticated endpoint.
 * The operation string uses dot-notation: "gmail.db.messages.search", etc.
 */

import "dotenv/config";
import { createClient } from "@corsair-dev/app";
import { createCorsair } from "corsair";
import { zoom } from "@corsair-dev/zoom";
import { fireflies } from "@corsair-dev/fireflies";
import { ingestMeetingTranscript } from "../ingestion/meetings.js";

const CORSAIR_API_KEY = process.env.CORSAIR_API_KEY!;
const CORSAIR_INSTANCE_ID = process.env.CORSAIR_INSTANCE_ID!;

if (!CORSAIR_API_KEY) {
  throw new Error("CORSAIR_API_KEY is not set");
}
if (!CORSAIR_INSTANCE_ID) {
  throw new Error("CORSAIR_INSTANCE_ID is not set");
}

export const corsair = createClient({
  apiKey: CORSAIR_API_KEY,
});

export const corsairInstance = corsair.instance(CORSAIR_INSTANCE_ID);

export const localCorsair = createCorsair({
  multiTenancy: true,
  kek: CORSAIR_API_KEY || "fallback_kek_for_hackathon",
  plugins: [
    zoom(),
    fireflies({
      webhookHooks: {
        transcriptions: {
          transcriptionComplete: {
            after: async (ctx, response: any) => {
              const payload = response?.data || response;
              const { meetingId, clientReferenceId } = payload || {};
              console.log(`[Webhook] fireflies.transcriptionComplete: meetingId=${meetingId}, clientReferenceId=${clientReferenceId}`);
              if (clientReferenceId && meetingId) {
                try {
                  await ingestMeetingTranscript(clientReferenceId, meetingId);
                } catch (err) {
                  console.error(`[Webhook] Failed to ingest meeting ${meetingId}:`, err);
                }
              }
            }
          }
        },
        meetings: {
          inMeeting: {
            after: async (ctx, response: any) => {
              console.log("[Webhook] fireflies.inMeeting: Bot has joined the meeting.");
            }
          }
        }
      }
    })
  ]
});

export async function corsairRun(
  tenantId: string,
  operation: string,
  params: Record<string, unknown>
): Promise<unknown> {
  const resolvedTenantId = tenantId;

  // Pre-execution request logging
  console.log("[Corsair]");
  console.log(`Executing ${operation}`);
  console.log(`Tenant: ${resolvedTenantId}`);
  console.log(`Instance: ${CORSAIR_INSTANCE_ID}`);
  console.log(`SDK Method: tenant.run("${operation}", ${JSON.stringify(params)})`);

  const t = corsairInstance.tenant(resolvedTenantId);
  const result = await t.run(operation, params);

  if (!result.success) {
    throw new Error(`Corsair operation "${operation}" failed: Auth missing (signInLink: ${(result as { signInLink: string }).signInLink})`);
  }

  return result.data;
}
