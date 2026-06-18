#!/usr/bin/env tsx
/**
 * Fireflies Webhook Registration Script
 *
 * This script registers the Fireflies webhook endpoint with your Fireflies account.
 * Fireflies will POST webhook events to your agent server when meetings are recorded.
 *
 * Prerequisites:
 * 1. Set FIREFLIES_API_KEY in your .env file (get from https://app.fireflies.ai/settings/integrations)
 * 2. Set AGENT_PUBLIC_URL to a publicly accessible URL (use ngrok for local dev: ngrok http 8000)
 * 3. Ensure the agent server is running (pnpm dev in agent/ directory)
 *
 * Usage:
 *   pnpm tsx scripts/setup-fireflies-webhook.ts
 *
 * Webhook Events Registered:
 *   - transcriptionComplete: Fires when a meeting transcript is ready
 *   - inMeeting: Fires when Fireflies bot joins a meeting
 *   - transcriptProcessing: Fires when transcription begins
 *
 * Webhook URL Format:
 *   {AGENT_PUBLIC_URL}/webhooks?tenantId={tenantId}
 *
 * The webhook handler is in agent/src/main.ts at POST /webhooks
 * The actual transcript ingestion happens in agent/src/ingestion/meetings.ts
 */

import "dotenv/config";

const FIREFLIES_API_KEY = process.env.FIREFLIES_API_KEY;
const AGENT_PUBLIC_URL = process.env.AGENT_PUBLIC_URL || "http://localhost:8000";

// List of tenants to register webhooks for
// For multi-tenant setup, you might want to iterate over all tenants
const TENANTS = process.env.KNOWN_TENANTS?.split(",") || ["hitesh"];

const WEBHOOK_EVENTS = [
  "transcriptionComplete",
  "inMeeting",
  "transcriptProcessing",
  "newMeeting",
];

async function registerWebhook(tenantId: string): Promise<boolean> {
  const webhookUrl = `${AGENT_PUBLIC_URL}/webhooks?tenantId=${tenantId}`;

  console.log(`\n[${tenantId}] Registering Fireflies webhook...`);
  console.log(`[${tenantId}] Webhook URL: ${webhookUrl}`);

  const query = `
    mutation AddWebhook($webhook_url: String!, $event_types: [String!]!) {
      addWebhook(webhook_url: $webhook_url, event_types: $event_types) {
        success
        message
        webhook {
          id
          url
          event_types
        }
      }
    }
  `;

  try {
    const res = await fetch("https://api.fireflies.ai/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${FIREFLIES_API_KEY}`,
      },
      body: JSON.stringify({
        query,
        variables: {
          webhook_url: webhookUrl,
          event_types: WEBHOOK_EVENTS,
        },
      }),
    });

    if (!res.ok) {
      console.error(`[${tenantId}] HTTP Error: ${res.status}`);
      return false;
    }

    const data = await res.json();

    if (data?.data?.addWebhook?.success) {
      console.log(`[${tenantId}] ✅ Webhook registered successfully!`);
      console.log(`[${tenantId}] Webhook ID: ${data.data.addWebhook.webhook.id}`);
      console.log(`[${tenantId}] Events: ${data.data.addWebhook.webhook.event_types.join(", ")}`);
      return true;
    } else {
      console.error(`[${tenantId}] ❌ Failed to register webhook:`);
      console.error(data?.errors || data?.data?.addWebhook?.message);
      return false;
    }
  } catch (err: any) {
    console.error(`[${tenantId}] ❌ Error registering webhook:`, err.message);
    return false;
  }
}

async function listExistingWebhooks(): Promise<void> {
  console.log("\n📋 Listing existing Fireflies webhooks...");

  const query = `
    query GetWebhooks {
      webhooks {
        id
        url
        event_types
        created_at
      }
    }
  `;

  try {
    const res = await fetch("https://api.fireflies.ai/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${FIREFLIES_API_KEY}`,
      },
      body: JSON.stringify({ query }),
    });

    if (!res.ok) {
      console.error(`HTTP Error: ${res.status}`);
      return;
    }

    const data = await res.json();
    const webhooks = data?.data?.webhooks || [];

    if (webhooks.length === 0) {
      console.log("No existing webhooks found.");
    } else {
      console.log(`\nFound ${webhooks.length} webhook(s):`);
      webhooks.forEach((wh: any, i: number) => {
        console.log(`\n${i + 1}. ID: ${wh.id}`);
        console.log(`   URL: ${wh.url}`);
        console.log(`   Events: ${wh.event_types?.join(", ") || "N/A"}`);
        console.log(`   Created: ${wh.created_at}`);
      });
    }
  } catch (err: any) {
    console.error("Error listing webhooks:", err.message);
  }
}

async function main() {
  console.log("🔥 Fireflies Webhook Registration Script");
  console.log("=========================================\n");

  // Validate environment
  if (!FIREFLIES_API_KEY) {
    console.error("❌ FIREFLIES_API_KEY is not set in .env file");
    console.error("   Get your API key from: https://app.fireflies.ai/settings/integrations");
    process.exit(1);
  }

  if (AGENT_PUBLIC_URL.includes("localhost")) {
    console.warn("⚠️  AGENT_PUBLIC_URL is set to localhost");
    console.warn("   Fireflies cannot reach localhost directly.");
    console.warn("   Use ngrok for local development:");
    console.warn("     1. Run: ngrok http 8000");
    console.warn("     2. Copy the https URL (e.g., https://abc123.ngrok.io)");
    console.warn("     3. Set AGENT_PUBLIC_URL=https://abc123.ngrok.io in .env");
    console.warn("   Continuing anyway for testing purposes...\n");
  }

  // List existing webhooks first
  await listExistingWebhooks();

  // Register webhooks for each tenant
  console.log("\n🚀 Registering new webhooks...");
  console.log(`Tenants: ${TENANTS.join(", ")}`);
  console.log(`Events: ${WEBHOOK_EVENTS.join(", ")}`);

  let successCount = 0;
  for (const tenantId of TENANTS) {
    const success = await registerWebhook(tenantId);
    if (success) successCount++;
  }

  console.log("\n=========================================");
  console.log(`✅ Successfully registered ${successCount}/${TENANTS.length} webhooks`);
  console.log("\nNext steps:");
  console.log("  1. Ensure the agent server is running (pnpm dev in agent/)");
  console.log("  2. Schedule a Zoom meeting via the Engram agent");
  console.log("  3. Join the meeting and wait for it to end");
  console.log("  4. The transcript will automatically appear in the Meetings tab");
  console.log("\nTroubleshooting:");
  console.log("  - Check agent logs for webhook POST /webhooks logs");
  console.log("  - Verify FIREFLIES_API_KEY is valid");
  console.log("  - Ensure AGENT_PUBLIC_URL is publicly accessible");
}

main().catch(console.error);
