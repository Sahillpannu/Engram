/**
 * lib/redis.ts
 *
 * Redis cache layer for the Next.js app.
 *
 * Design:
 *  - Singleton connection via REDIS_URL env var.
 *  - All operations are fail-open: if Redis is down or unavailable,
 *    the functions return null / no-op so the app falls through to Postgres/Corsair.
 *  - Log cache HITs and MISSes at debug level.
 *
 * Key schema:
 *  - Inbox list:  emails:list:{userId}:{category}:{page}  (TTL 120s)
 *  - Email body:  emails:body:{userId}:{messageId}         (TTL 1800s)
 */

import Redis from "ioredis";

let _redis: Redis | null = null;
let _initFailed = false;

function getRedis(): Redis | null {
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
        // Prevent repeated reconnect storms after a fatal error.
        // The module will stay disabled until the process restarts.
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
    const r = getRedis();
    if (!r) return null;
    const value = await r.get(key);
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
    const r = getRedis();
    if (!r) return;
    await r.setex(key, ttlSeconds, value);
    console.log(`[Cache SET]  key="${key}" ttl=${ttlSeconds}s bytes=${value.length}`);
  } catch {
    /* fail-open */
  }
}

/**
 * Delete all keys matching a glob pattern (e.g. "emails:list:user123:*").
 * Uses SCAN to avoid blocking the Redis server.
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

// ── Cache key helpers ──────────────────────────────────────────────────────────

/** Cache key for a paginated inbox list. */
export function emailListKey(userId: string, category: string, page: number): string {
  return `emails:list:${userId}:${category}:${page}`;
}

/** Glob pattern to invalidate ALL inbox pages for a user. */
export function emailListPattern(userId: string): string {
  return `emails:list:${userId}:*`;
}

/** Cache key for a single email body. */
export function emailBodyKey(userId: string, messageId: string): string {
  return `emails:body:${userId}:${messageId}`;
}

/** TTL constants (seconds). */
export const CACHE_TTL_LIST = 120;   // 2 minutes for inbox list
export const CACHE_TTL_BODY = 1800;  // 30 minutes for email body
