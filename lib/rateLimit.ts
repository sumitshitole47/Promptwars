/** Maximum allowed requests per IP per route within `RATE_LIMIT_WINDOW_MS`. */
export const RATE_LIMIT_MAX = 20;
/** Fixed rate-limit window duration in milliseconds (60 seconds). */
export const RATE_LIMIT_WINDOW_MS = 60_000;

const CLEANUP_THRESHOLD = 250;
const HARD_CAP_ENTRIES = 5000;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

/** Result returned by `checkRateLimit` describing allowance, remaining quota, and retry delay. */
export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

function pruneExpiredEntries(now: number): void {
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now >= entry.resetAt) {
      rateLimitStore.delete(key);
    }
  }
  if (rateLimitStore.size > HARD_CAP_ENTRIES) {
    const overflow = rateLimitStore.size - HARD_CAP_ENTRIES;
    let removed = 0;
    for (const key of rateLimitStore.keys()) {
      rateLimitStore.delete(key);
      removed += 1;
      if (removed >= overflow) break;
    }
  }
}

/**
 * Extracts a sanitized client IP identifier from forwarding headers (`x-forwarded-for`, `x-real-ip`).
 *
 * @param request - Incoming HTTP `Request` object.
 * @returns First trimmed IP token (capped at 100 chars), or `"unknown"` when absent.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 100);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 100);
  return "unknown";
}

/**
 * Evaluates and updates the in-memory fixed-window rate limiter for a route+IP key.
 * Periodically prunes expired keys to bound memory usage.
 *
 * @param key - Composite rate-limit bucket key (e.g., `"triage-circular:198.51.100.5"`).
 * @param maxRequests - Maximum requests permitted in one window (defaults to `RATE_LIMIT_MAX`).
 * @param windowMs - Window length in milliseconds (defaults to `RATE_LIMIT_WINDOW_MS`).
 * @param now - Epoch timestamp in milliseconds (defaults to `Date.now()`).
 * @returns Rate-limit allowance decision, remaining quota, and `retryAfterSeconds`.
 */
export function checkRateLimit(
  key: string,
  maxRequests = RATE_LIMIT_MAX,
  windowMs = RATE_LIMIT_WINDOW_MS,
  now = Date.now()
): RateLimitResult {
  if (rateLimitStore.size >= CLEANUP_THRESHOLD) {
    pruneExpiredEntries(now);
  }

  const existing = rateLimitStore.get(key);
  if (!existing || now >= existing.resetAt) {
    rateLimitStore.set(key, {
      count: 1,
      resetAt: now + windowMs,
    });
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSeconds: 0,
    };
  }

  if (existing.count < maxRequests) {
    existing.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - existing.count),
      retryAfterSeconds: 0,
    };
  }

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((existing.resetAt - now) / 1000)
  );
  return {
    allowed: false,
    remaining: 0,
    retryAfterSeconds,
  };
}

/**
 * Clears all in-memory rate-limit entries (intended for deterministic unit tests).
 *
 * @returns Nothing.
 */
export function resetRateLimitStore(): void {
  rateLimitStore.clear();
}
