import type {
  DraftDocumentResult,
  SupportedLanguage,
  TriageResult,
} from "@/types/compliance";

const SUPPORTED_LANGUAGES = new Set<SupportedLanguage>(["en", "hi", "mr"]);
const TRIAGE_IMPACTS = new Set<TriageResult["impactLevel"]>([
  "high",
  "medium",
  "none",
]);
const TRIAGE_SOURCES = new Set<TriageResult["source"]>([
  "ai",
  "keyword",
  "precomputed",
]);
const DRAFT_SOURCES = new Set<DraftDocumentResult["source"]>([
  "ai",
  "fallback",
]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

/**
 * Structured error thrown by `postJson` when an API route responds with a non-OK HTTP status
 * or an unexpected response schema.
 */
export class ClientApiError extends Error {
  readonly status: number;
  readonly serverMessage: string | null;

  /**
   * Constructs a `ClientApiError` instance.
   *
   * @param status - HTTP status code returned by the server (or `502` on schema mismatch).
   * @param serverMessage - Optional server-provided `error` string for localization.
   */
  constructor(status: number, serverMessage: string | null = null) {
    super(serverMessage ?? `Request failed (${status}).`);
    this.name = "ClientApiError";
    this.status = status;
    this.serverMessage = serverMessage;
  }
}

/**
 * Runtime type guard validating that an unknown JSON payload conforms to `TriageResult`.
 *
 * @param data - Unknown parsed JSON payload.
 * @returns `true` if `data` is a valid `TriageResult`.
 */
export function isTriageResponse(data: unknown): data is TriageResult {
  if (!isPlainRecord(data)) return false;
  if (
    typeof data.impactLevel !== "string" ||
    !TRIAGE_IMPACTS.has(data.impactLevel as TriageResult["impactLevel"])
  ) {
    return false;
  }
  if (!isStringArray(data.affectedRuleIds)) {
    return false;
  }
  if (
    typeof data.source !== "string" ||
    !TRIAGE_SOURCES.has(data.source as TriageResult["source"])
  ) {
    return false;
  }
  if (!isPlainRecord(data.summary)) {
    return false;
  }
  return (
    typeof data.summary.en === "string" &&
    typeof data.summary.hi === "string" &&
    typeof data.summary.mr === "string"
  );
}

/**
 * Runtime type guard validating that an unknown JSON payload conforms to `DraftDocumentResult`.
 *
 * @param data - Unknown parsed JSON payload.
 * @returns `true` if `data` is a valid `DraftDocumentResult`.
 */
export function isDraftResponse(data: unknown): data is DraftDocumentResult {
  if (!isPlainRecord(data)) return false;
  if (typeof data.documentText !== "string") return false;
  if (!isStringArray(data.missingFields)) return false;
  if (typeof data.disclaimer !== "string") return false;
  if (
    typeof data.language !== "string" ||
    !SUPPORTED_LANGUAGES.has(data.language as SupportedLanguage)
  ) {
    return false;
  }
  return (
    typeof data.source === "string" &&
    DRAFT_SOURCES.has(data.source as DraftDocumentResult["source"])
  );
}

/**
 * Sends a typed JSON `POST` request, parses the JSON response, and validates its runtime shape.
 * Throws `ClientApiError` on HTTP error responses or invalid response payloads, and lets
 * `AbortError` / network errors propagate cleanly to the caller.
 *
 * @param url - Relative API route path.
 * @param body - JSON-serializable request payload.
 * @param isValid - Runtime type guard verifying the response payload `T`.
 * @param signal - Optional `AbortSignal` to cancel the in-flight request.
 * @returns Validated response payload of type `T`.
 */
export async function postJson<T>(
  url: string,
  body: unknown,
  isValid: (data: unknown) => data is T,
  signal?: AbortSignal
): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });

  let parsed: unknown = null;
  try {
    parsed = await response.json();
  } catch {
    throw new ClientApiError(response.status, null);
  }

  if (!response.ok) {
    const serverMessage =
      isPlainRecord(parsed) &&
      typeof parsed.error === "string" &&
      parsed.error.trim().length > 0
        ? parsed.error
        : null;
    throw new ClientApiError(response.status, serverMessage);
  }

  if (!isValid(parsed)) {
    throw new ClientApiError(502, null);
  }

  return parsed;
}
