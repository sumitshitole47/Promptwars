import { NextResponse } from "next/server";
import { classifyAiError } from "@/lib/aiHelpers";

// Server-only utility module for Next.js API Route Handlers.

/**
 * Per-attempt timeout (12s) for Gemini API requests so `12s + 700ms retry + 12s = 24.7s`
 * stays strictly within the serverless `maxDuration = 30` budget.
 */
export const AI_ATTEMPT_TIMEOUT_MS = 12_000;

/**
 * Creates a standardized JSON error `NextResponse` with the specified HTTP status code.
 *
 * @param status - HTTP error status code (e.g. `400`, `413`, `415`).
 * @param error - Safe human-readable error message without sensitive internals.
 * @returns JSON `NextResponse` carrying `{ error }`.
 */
export function jsonError(status: number, error: string): NextResponse {
  return NextResponse.json({ error }, { status });
}

/**
 * Verifies that an incoming request declares an `application/json` `Content-Type` header.
 *
 * @param request - Incoming HTTP `Request` object.
 * @returns `null` when valid, or an HTTP `415` JSON error `NextResponse` otherwise.
 */
export function validateJsonContentType(
  request: Request
): NextResponse | null {
  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  if (!contentType.includes("application/json")) {
    return jsonError(415, "Content-Type must be application/json.");
  }
  return null;
}

/**
 * Logs a normalized, secret-free warning when an API route falls back to deterministic logic.
 *
 * @param routeTag - Short route identifier (e.g. `"triage-circular"` or `"draft-document"`).
 * @param err - Caught upstream SDK or timeout error.
 * @returns Nothing.
 */
export function logAiFallbackError(routeTag: string, err: unknown): void {
  const reason = classifyAiError(err);
  const status =
    typeof err === "object" &&
    err !== null &&
    "status" in err &&
    typeof err.status === "number"
      ? err.status
      : "none";
  console.warn(`[${routeTag}] fallback:`, reason, "status:", status);
}
