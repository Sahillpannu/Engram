/** Exponential backoff fetch with optional retry callback for Sonner toasts. */

export async function fetchWithRetry<T>(
  fn: () => Promise<T>,
  opts: { maxAttempts?: number; baseDelayMs?: number } = {}
): Promise<T> {
  const maxAttempts = opts.maxAttempts ?? 3;
  const baseDelayMs = opts.baseDelayMs ?? 500;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, baseDelayMs * Math.pow(2, attempt - 1)));
      }
    }
  }

  throw lastError;
}

export async function corsairRunWithRetry<T>(
  run: () => Promise<T>,
  opts: { maxAttempts?: number } = {}
): Promise<T> {
  return fetchWithRetry(run, { maxAttempts: opts.maxAttempts ?? 3, baseDelayMs: 800 });
}
