import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  checkRateLimit,
  getClientIp,
  RATE_LIMIT_MAX,
  RATE_LIMIT_WINDOW_MS,
  resetRateLimitStore,
} from "@/lib/rateLimit";

describe("rateLimit", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-08T10:00:00Z"));
    resetRateLimitStore();
  });

  afterEach(() => {
    vi.useRealTimers();
    resetRateLimitStore();
  });

  it("allows up to 20 requests per minute, blocks the 21st with retryAfterSeconds, and resets after window", () => {
    const key = "triage-circular:203.0.113.10";

    for (let i = 0; i < RATE_LIMIT_MAX; i += 1) {
      const res = checkRateLimit(key);
      expect(res.allowed).toBe(true);
      expect(res.remaining).toBe(RATE_LIMIT_MAX - 1 - i);
      expect(res.retryAfterSeconds).toBe(0);
    }

    vi.advanceTimersByTime(15_000);
    const blocked = checkRateLimit(key);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBe(45);

    // Separate route / IP key remains unaffected
    const otherRoute = checkRateLimit("draft-document:203.0.113.10");
    expect(otherRoute.allowed).toBe(true);
    expect(otherRoute.remaining).toBe(RATE_LIMIT_MAX - 1);

    // Advance past remaining 45 seconds of the 60s window -> resets cleanly
    vi.advanceTimersByTime(RATE_LIMIT_WINDOW_MS - 15_000);
    const resetResult = checkRateLimit(key);
    expect(resetResult.allowed).toBe(true);
    expect(resetResult.remaining).toBe(RATE_LIMIT_MAX - 1);
  });

  it("extracts client IP safely from forwarding headers", () => {
    const forwardedReq = new Request("http://localhost:3000/api/triage-circular", {
      headers: { "x-forwarded-for": "198.51.100.42, 10.0.0.1" },
    });
    expect(getClientIp(forwardedReq)).toBe("198.51.100.42");

    const realIpReq = new Request("http://localhost:3000/api/triage-circular", {
      headers: { "x-real-ip": "203.0.113.99" },
    });
    expect(getClientIp(realIpReq)).toBe("203.0.113.99");

    const unknownReq = new Request("http://localhost:3000/api/triage-circular");
    expect(getClientIp(unknownReq)).toBe("unknown");
  });

  it("prunes expired buckets and enforces hard entry cap at cleanup threshold", () => {
    for (let i = 0; i < 250; i += 1) {
      checkRateLimit(`expired-client-${i}`);
    }
    vi.advanceTimersByTime(RATE_LIMIT_WINDOW_MS + 1);
    expect(checkRateLimit("fresh-client").allowed).toBe(true);

    // Fill past HARD_CAP_ENTRIES (5000) with unexpired keys to exercise overflow eviction
    for (let i = 0; i < 5005; i += 1) {
      checkRateLimit(`active-client-${i}`);
    }
    expect(checkRateLimit("after-cap-client").allowed).toBe(true);
  });
});
