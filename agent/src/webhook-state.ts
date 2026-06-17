const lastWebhookTime: Record<string, number> = {};

export function updateWebhookTime(tenantId: string) {
  lastWebhookTime[tenantId] = Date.now();
}

export function getWebhookTime(tenantId: string) {
  return lastWebhookTime[tenantId] ?? 0;
}
