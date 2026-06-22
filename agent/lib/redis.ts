/**
 * agent/lib/redis.ts
 *
 * Redis cache layer for the Hono agent process.
 *
 * Used exclusively by the Gmail Pub/Sub webhook handler to invalidate
 * the inbox list cache when new messages arrive.
 *
 * All operations are fail-open: if Redis is unavailable the webhook
 * handler continues normally without invalidating the cache.
 */

import Redis from "ioredis";

let _redis: Redis | null = null;
let _initFailed = false;

export function getRedis(): Redis | null {
  if (_initFailed) return null;
  if (!process.env.REDIS_URL) return null;

  if (!_redis) {
    try {
      _redis = new Redis(process.env.REDIS_URL, {
        maxRetriesPerRequest: 1,
        enableReadyCheck: false,
        lazyConnect: true,
        connectTimeout: 3000,
      });

      _redis.on("error", (err: Error) => {
        console.warn("[Redis] connection error, cache disabled:", err.message);
        _redis = null;
        _initFailed = true;
      });

      _redis.on("connect", () => {
        console.log("[Redis] connected");
        _initFailed = false;
      });
    } catch (err) {
      console.warn("[Redis] failed to initialise client:", (err as Error).message);
      _redis = null;
      _initFailed = true;
    }
  }

  return _redis;
}

/**
 * Retrieve a cached value. Returns null on miss or any error.
 */
export async function cacheGet(key: string): Promise<string | null> {
  try {
    const value = await getRedis()?.get(key) ?? null;
    if (value !== null) {
      console.log(`[Cache HIT]  key="${key}" bytes=${value.length}`);
    } else {
      console.log(`[Cache MISS] key="${key}"`);
    }
    return value;
  } catch {
    return null;
  }
}

/**
 * Store a value with a TTL (seconds). Fails silently if Redis is unavailable.
 */
export async function cacheSet(
  key: string,
  value: string,
  ttlSeconds: number
): Promise<void> {
  try {
    await getRedis()?.setex(key, ttlSeconds, value);
    console.log(`[Cache SET]  key="${key}" ttl=${ttlSeconds}s bytes=${value.length}`);
  } catch {
    /* fail-open */
  }
}

/**
 * Delete all keys matching a glob pattern using non-blocking SCAN.
 * Fails silently if Redis is unavailable.
 */
export async function cacheDelete(pattern: string): Promise<void> {
  try {
    const r = getRedis();
    if (!r) return;

    let cursor = "0";
    const toDelete: string[] = [];

    do {
      const [nextCursor, keys] = await r.scan(cursor, "MATCH", pattern, "COUNT", 100);
      cursor = nextCursor;
      toDelete.push(...keys);
    } while (cursor !== "0");

    if (toDelete.length > 0) {
      await r.del(...toDelete);
      console.log(`[Cache] Invalidated ${toDelete.length} key(s) matching "${pattern}"`);
    }
  } catch {
    /* fail-open */
  }
}

/** Glob pattern to invalidate ALL inbox list pages for a tenant's userId. */
export function emailListPattern(userId: string): string {
  return `emails:list:${userId}:*`;
}
