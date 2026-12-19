/**
 * Lightweight sliding-window in-memory rate limiter for Next.js API routes.
 * Protects credential unlock, magic-link recovery, checkout verification, and report retrieval
 * against brute-force or enumeration bursts within each server instance.
 *
 * For horizontally scaled multi-region deployments, back this interface with Upstash Redis / KV.
 */

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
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
    };
  }

  active.push(now);
  buckets.set(key, active);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - active.length),
    retryAfterSec: 0,
  };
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
