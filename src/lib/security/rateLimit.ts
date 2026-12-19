/**
 * Sliding-window rate limiter with optional Supabase persistent RPC backing.
 * Uses `public.check_rate_limit_persistent(p_key, p_max, p_window_sec)` when a client
 * is provided, cleanly falling back to in-memory buckets in local/offline environments.
 */

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
  source?: "memory" | "persistent";
}

export interface PersistentRateLimitClient {
  rpc: (
    fn: string,
    args: { p_key: string; p_max: number; p_window_sec: number }
  ) => PromiseLike<{
    data:
      | Array<{ allowed: boolean; remaining: number; retry_after_sec: number }>
      | { allowed: boolean; remaining: number; retry_after_sec: number }
      | null;
    error: unknown;
  }>;
}

const buckets = new Map<string, number[]>();
const MAX_BUCKETS = 10_000;

function pruneStaleBuckets(now: number, maxWindowMs: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [k, timestamps] of buckets.entries()) {
    const fresh = timestamps.filter((t) => now - t < maxWindowMs);
    if (fresh.length === 0) {
      buckets.delete(k);
    } else {
      buckets.set(k, fresh);
    }
  }
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  pruneStaleBuckets(now, windowMs);

  const existing = buckets.get(key) || [];
  const active = existing.filter((ts) => now - ts < windowMs);

  if (active.length >= maxRequests) {
    const oldestInWindow = active[0];
    const retryAfterMs = Math.max(1000, windowMs - (now - oldestInWindow));
    buckets.set(key, active);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.ceil(retryAfterMs / 1000),
      source: "memory",
    };
  }

  active.push(now);
  buckets.set(key, active);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - active.length),
    retryAfterSec: 0,
    source: "memory",
  };
}

export async function checkRateLimitPersistent(
  key: string,
  maxRequests: number,
  windowMs: number,
  client?: PersistentRateLimitClient | null
): Promise<RateLimitResult> {
  if (client) {
    try {
      const res = await client.rpc("check_rate_limit_persistent", {
        p_key: key,
        p_max: maxRequests,
        p_window_sec: Math.max(1, Math.ceil(windowMs / 1000)),
      });
      if (!res.error && res.data) {
        const row = Array.isArray(res.data) ? res.data[0] : res.data;
        if (row && typeof row.allowed === "boolean") {
          return {
            allowed: row.allowed,
            remaining: Number(row.remaining ?? 0),
            retryAfterSec: Number(row.retry_after_sec ?? 0),
            source: "persistent",
          };
        }
      }
    } catch {
      // Gracefully fall back to memory limiter if persistent store is unreachable
    }
  }
  return checkRateLimit(key, maxRequests, windowMs);
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

/**
 * Exposed strictly for deterministic unit tests.
 */
export function __resetRateLimitBuckets() {
  buckets.clear();
}
