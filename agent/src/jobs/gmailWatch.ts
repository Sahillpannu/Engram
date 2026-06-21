import cron from "node-cron";
import { corsairRun } from "../lib/corsair.js";

type GmailWatchState = {
  tenantId: string;
  expirationMs: number | null;
  historyId: string | null;
  lastRenewedAt: number | null;
  lastError: string | null;
  updatedAt: number;
};

const watchStateByTenant: Record<string, GmailWatchState> = {};
const RENEW_BEFORE_MS = 24 * 60 * 60 * 1000; // 24h before expiry

function parseExpirationMs(value: unknown): number | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function getGmailWatchStatus(tenantId: string): GmailWatchState {
  return (
    watchStateByTenant[tenantId] ?? {
      tenantId,
      expirationMs: null,
      historyId: null,
      lastRenewedAt: null,
      lastError: "No watch status recorded yet",
      updatedAt: Date.now(),
    }
  );
}

export async function renewGmailWatchForTenant(
  tenantId: string,
  topicName: string,
  reason: "startup" | "scheduled" | "manual" = "manual"
): Promise<GmailWatchState> {
  const now = Date.now();
  const prev = watchStateByTenant[tenantId];

  try {
    const response = (await corsairRun(tenantId, "gmail.api.users.watch", {
      userId: "me",
      topicName,
      labelIds: ["INBOX"],
      labelFilterAction: "include",
    })) as Record<string, unknown>;

    const expirationMs = parseExpirationMs(response.expiration);
    const historyId =
      response.historyId === undefined || response.historyId === null
        ? null
        : String(response.historyId);

    const next: GmailWatchState = {
      tenantId,
      expirationMs,
      historyId,
      lastRenewedAt: now,
      lastError: null,
      updatedAt: now,
    };
    watchStateByTenant[tenantId] = next;

    console.log(
      `[GmailWatch] Renewed (${reason}) tenant=${tenantId} expiration=${
        expirationMs ? new Date(expirationMs).toISOString() : "unknown"
      } historyId=${historyId ?? "unknown"}`
    );

    return next;
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    const next: GmailWatchState = {
      tenantId,
      expirationMs: prev?.expirationMs ?? null,
      historyId: prev?.historyId ?? null,
      lastRenewedAt: prev?.lastRenewedAt ?? null,
      lastError: errMsg,
      updatedAt: now,
    };
    watchStateByTenant[tenantId] = next;
    console.error(`[GmailWatch] Renew failed (${reason}) tenant=${tenantId}: ${errMsg}`);
    return next;
  }
}

async function renewIfNeeded(tenantId: string, topicName: string): Promise<void> {
  const state = watchStateByTenant[tenantId];
  if (!state?.expirationMs) {
    await renewGmailWatchForTenant(tenantId, topicName, "startup");
    return;
  }
  const expiresInMs = state.expirationMs - Date.now();
  if (expiresInMs <= RENEW_BEFORE_MS) {
    await renewGmailWatchForTenant(tenantId, topicName, "scheduled");
  }
}

export function scheduleGmailWatchRenewal(tenantIds: string[]): void {
  const topicName = process.env.GMAIL_PUBSUB_TOPIC;
  if (!topicName) {
    console.warn("[GmailWatch] GMAIL_PUBSUB_TOPIC missing. Auto-renew is disabled.");
    return;
  }

  const uniqueTenants = Array.from(new Set(tenantIds.filter(Boolean)));
  if (uniqueTenants.length === 0) {
    console.warn("[GmailWatch] No tenants configured for watch renewal.");
    return;
  }

  for (const tenantId of uniqueTenants) {
    renewIfNeeded(tenantId, topicName).catch((err) => {
      console.error(`[GmailWatch] Startup renew check failed tenant=${tenantId}:`, err);
    });
  }

  // Every 6 hours: check watch status and renew if expiry is near.
  cron.schedule("0 */6 * * *", async () => {
    console.log(`[GmailWatch] Scheduled renewal run for ${uniqueTenants.length} tenant(s)`);
    for (const tenantId of uniqueTenants) {
      await renewIfNeeded(tenantId, topicName);
    }
  });
}
