import { GoogleGenAI } from "@google/genai";
import { sanitizeText } from "@/lib/validators";
import type { SupportedLanguage, TriageResult } from "@/types/compliance";

// Server-only module: never import from "use client" components.
/** Active Gemini model name configured via `GEMINI_MODEL`, defaulting to `gemini-3.5-flash-lite`. */
export const MODEL_NAME =
  process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

/** Normalized error category returned by `classifyAiError` without leaking raw secrets or stack details. */
export type AiErrorCategory =
  | "rate-limit"
  | "overloaded"
  | "auth"
  | "timeout"
  | "unknown";

const ALLOWED_IMPACT_LEVELS = new Set<TriageResult["impactLevel"]>([
  "high",
  "medium",
  "none",
]);

const SUPPORTED_LANGUAGES: SupportedLanguage[] = ["en", "hi", "mr"];
const MAX_SUMMARY_LENGTH = 1200;
const MAX_DRAFT_LENGTH = 6000;
const MAX_MISSING_FIELDS = 20;
const MAX_MISSING_FIELD_LENGTH = 100;
const DEFAULT_MAX_BODY_BYTES = 20 * 1024;

/**
 * Reads and parses a JSON object request body while enforcing a byte-size ceiling.
 *
 * @param request - Incoming HTTP `Request`.
 * @param maxBytes - Maximum permitted UTF-8 body size in bytes (defaults to 20 KB).
 * @returns Parsed JSON plain object, or an error descriptor with status `400` or `413`.
 */
export async function parseJsonBodyWithLimit(
  request: Request,
  maxBytes = DEFAULT_MAX_BODY_BYTES
): Promise<
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; error: string; status: 400 | 413 }
> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      return {
        ok: false,
        error: "Request body exceeds 20 KB limit.",
        status: 413,
      };
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return { ok: false, error: "Unable to read request body.", status: 400 };
  }

  if (Buffer.byteLength(rawBody, "utf8") > maxBytes) {
    return {
      ok: false,
      error: "Request body exceeds 20 KB limit.",
      status: 413,
    };
  }

  if (!rawBody.trim()) {
    return { ok: false, error: "Request body cannot be empty.", status: 400 };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return { ok: false, error: "Invalid JSON request body.", status: 400 };
  }

  if (!isPlainObject(parsed)) {
    return {
      ok: false,
      error: "Request body must be a JSON object.",
      status: 400,
    };
  }

  return { ok: true, data: parsed };
}

/**
 * Instantiates a server-side `GoogleGenAI` client when `GEMINI_API_KEY` is configured.
 *
 * @returns Configured `GoogleGenAI` instance, or `null` if `GEMINI_API_KEY` is unset/empty.
 */
export function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Wraps untrusted user text inside XML-style delimiters after stripping any injected closing tags in a fixed-point loop.
 *
 * @param tag - Delimiter tag name (e.g., `"UNTRUSTED_CIRCULAR_TEXT"`).
 * @param text - Raw untrusted string data.
 * @returns Tag-delimited payload safe for inclusion as data inside LLM prompts.
 */
export function wrapUntrusted(tag: string, text: string): string {
  const safeTag = tag.trim() || "UNTRUSTED_DATA";
  const closingTagPattern = new RegExp(
    `</\\s*${escapeRegExp(safeTag)}\\s*>`,
    "gi"
  );

  let cleaned = text;
  // Loop until fixed point so nested sequences like "</</TAG>TAG>" cannot survive.
  let previous: string;
  do {
    previous = cleaned;
    cleaned = cleaned.replace(closingTagPattern, "");
  } while (cleaned !== previous);

  return `<${safeTag}>\n${cleaned.trim()}\n</${safeTag}>`;
}

/**
 * Parses JSON from raw model output, stripping optional Markdown code fences if present.
 *
 * @param raw - Raw text returned by the Gemini API.
 * @returns Parsed JSON value, or `null` if empty or invalid JSON.
 */
export function extractJson(raw: string): unknown | null {
  if (typeof raw !== "string") {
    return null;
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!unfenced) {
    return null;
  }

  try {
    return JSON.parse(unfenced) as unknown;
  } catch {
    return null;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readNumericStatus(obj: Record<string, unknown>): number | null {
  for (const key of ["status", "statusCode"]) {
    const val = obj[key];
    if (typeof val === "number" && Number.isFinite(val)) {
      return val;
    }
  }
  return null;
}

/**
 * Classifies an upstream AI SDK or fetch error into a safe diagnostic category without logging secrets.
 *
 * @param err - Caught error object or status payload.
 * @returns Normalized `AiErrorCategory` (`rate-limit`, `overloaded`, `auth`, `timeout`, or `unknown`).
 */
export function classifyAiError(err: unknown): AiErrorCategory {
  if (err === null || err === undefined) {
    return "unknown";
  }

  const messages: string[] = [];
  const statuses: number[] = [];
  const codes: string[] = [];

  const inspect = (node: unknown, depth = 0): void => {
    if (depth > 3 || node === null || node === undefined) return;
    if (typeof node === "string") {
      messages.push(node);
      return;
    }
    if (node instanceof Error) {
      messages.push(node.name, node.message);
    }
    if (typeof node === "object") {
      const record = node as Record<string, unknown>;
      const status = readNumericStatus(record);
      if (status !== null) statuses.push(status);
      if (typeof record.code === "string") codes.push(record.code);
      if (typeof record.name === "string") codes.push(record.name);
      if (typeof record.message === "string") messages.push(record.message);
      if (record.error) inspect(record.error, depth + 1);
      if (record.cause) inspect(record.cause, depth + 1);
    }
  };

  inspect(err);

  const combinedMsg = messages.join(" ").toUpperCase();
  const combinedCodes = codes.join(" ").toUpperCase();

  if (
    statuses.includes(429) ||
    combinedMsg.includes("429") ||
    combinedMsg.includes("RESOURCE_EXHAUSTED") ||
    combinedMsg.includes("RATE LIMIT") ||
    combinedCodes.includes("RESOURCE_EXHAUSTED")
  ) {
    return "rate-limit";
  }

  if (
    statuses.includes(401) ||
    statuses.includes(403) ||
    combinedMsg.includes("401") ||
    combinedMsg.includes("403") ||
    combinedMsg.includes("API KEY") ||
    combinedMsg.includes("API_KEY") ||
    combinedMsg.includes("UNAUTHENTICATED") ||
    combinedMsg.includes("PERMISSION_DENIED")
  ) {
    return "auth";
  }

  if (
    statuses.includes(408) ||
    statuses.includes(504) ||
    combinedCodes.includes("ABORTERROR") ||
    combinedCodes.includes("TIMEOUTERROR") ||
    combinedCodes.includes("ETIMEDOUT") ||
    combinedCodes.includes("UND_ERR_CONNECT_TIMEOUT") ||
    combinedMsg.includes("TIMEOUT") ||
    combinedMsg.includes("TIMED OUT") ||
    combinedMsg.includes("DEADLINE_EXCEEDED") ||
    combinedMsg.includes("ABORTED")
  ) {
    return "timeout";
  }

  if (
    statuses.includes(503) ||
    combinedMsg.includes("503") ||
    combinedMsg.includes("UNAVAILABLE") ||
    combinedMsg.includes("OVERLOADED") ||
    combinedCodes.includes("UNAVAILABLE")
  ) {
    return "overloaded";
  }

  return "unknown";
}

/**
 * Executes an async AI call with a single retry after `retryDelayMs` when transient HTTP 503 (`overloaded`) occurs.
 *
 * @param runAttempt - Callback invoking the underlying model call.
 * @param retryDelayMs - Delay before the single retry attempt in milliseconds (defaults to `700`).
 * @returns Resolved result of the first or retried attempt.
 */
export async function generateWith503Retry<T>(
  runAttempt: () => Promise<T>,
  retryDelayMs = 700
): Promise<T> {
  try {
    return await runAttempt();
  } catch (err) {
    if (classifyAiError(err) !== "overloaded") {
      throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
    return await runAttempt();
  }
}

/**
 * Validates and sanitizes parsed JSON from `/api/triage-circular` against known statutory rule IDs.
 *
 * @param raw - Unknown parsed JSON payload from Gemini.
 * @param knownRuleIds - Authoritative list of rule IDs from `COMPLIANCE_RULES`.
 * @returns Validated `TriageResult` with `source: "ai"`, or `null` if schema validation fails.
 */
export function validateTriageOutput(
  raw: unknown,
  knownRuleIds: string[]
): TriageResult | null {
  if (!isPlainObject(raw)) {
    return null;
  }

  if (typeof raw.impactLevel !== "string") {
    return null;
  }

  let normalizedImpact = String(raw.impactLevel).toLowerCase().trim();
  if (normalizedImpact === "low") {
    normalizedImpact = "none";
  }

  if (
    !ALLOWED_IMPACT_LEVELS.has(
      normalizedImpact as TriageResult["impactLevel"]
    )
  ) {
    return null;
  }

  if (!Array.isArray(raw.affectedRuleIds)) {
    return null;
  }

  const knownSet = new Set(knownRuleIds);
  const affectedRuleIds: string[] = [];
  const seen = new Set<string>();
  for (const item of raw.affectedRuleIds) {
    if (typeof item === "string" && knownSet.has(item) && !seen.has(item)) {
      seen.add(item);
      affectedRuleIds.push(item);
    }
  }

  if (!isPlainObject(raw.summary)) {
    return null;
  }

  const summary = {} as Record<SupportedLanguage, string>;
  for (const lang of SUPPORTED_LANGUAGES) {
    const val = raw.summary[lang];
    if (typeof val !== "string") {
      return null;
    }
    const clean = sanitizeText(val, MAX_SUMMARY_LENGTH);
    if (!clean) {
      return null;
    }
    summary[lang] = clean;
  }

  return {
    impactLevel: normalizedImpact as TriageResult["impactLevel"],
    affectedRuleIds,
    summary,
    source: "ai",
  };
}

/**
 * Validates and sanitizes parsed JSON from `/api/draft-document`, enforcing text and checklist item caps.
 *
 * @param raw - Unknown parsed JSON payload from Gemini.
 * @returns Sanitized `documentText` and `missingFields`, or `null` if invalid.
 */
export function validateDraftOutput(
  raw: unknown
): { documentText: string; missingFields: string[] } | null {
  if (!isPlainObject(raw)) {
    return null;
  }

  if (typeof raw.documentText !== "string") {
    return null;
  }

  const documentText = sanitizeText(raw.documentText, MAX_DRAFT_LENGTH);
  if (!documentText) {
    return null;
  }

  let missingFields: string[] = [];
  if (raw.missingFields !== undefined) {
    if (!Array.isArray(raw.missingFields)) {
      return null;
    }
    const seen = new Set<string>();
    const cleaned: string[] = [];
    for (const item of raw.missingFields) {
      if (typeof item !== "string") continue;
      const cleanField = sanitizeText(item, MAX_MISSING_FIELD_LENGTH);
      if (cleanField && !seen.has(cleanField)) {
        seen.add(cleanField);
        cleaned.push(cleanField);
        if (cleaned.length >= MAX_MISSING_FIELDS) break;
      }
    }
    missingFields = cleaned;
  }

  return { documentText, missingFields };
}
