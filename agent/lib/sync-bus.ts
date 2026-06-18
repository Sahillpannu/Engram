/** In-process pub/sub for webhook → SSE push (agent-side no-op when frontend is separate). */

type SyncListener = (event: { type: string; tenantId: string; payload?: unknown }) => void;

const listeners = new Map<string, Set<SyncListener>>();

export function subscribeSync(tenantId: string, listener: SyncListener): () => void {
  if (!listeners.has(tenantId)) listeners.set(tenantId, new Set());
  listeners.get(tenantId)!.add(listener);
  return () => listeners.get(tenantId)?.delete(listener);
}

export function publishSync(
  tenantId: string,
  type: string,
  payload?: unknown
): void {
  listeners.get(tenantId)?.forEach((fn) => {
    try {
      fn({ type, tenantId, payload });
    } catch {
      /* ignore listener errors */
    }
  });
}
