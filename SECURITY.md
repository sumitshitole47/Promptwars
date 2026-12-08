# Security Policy & Threat Model — NiyamSetu AI

## 1. Security Architecture & Guardrails

NiyamSetu AI follows a **Glass-Box Hybrid Architecture** where deterministic TypeScript rules enforce statutory thresholds on the server and client, while Gemini AI runs strictly inside server-side Next.js Route Handlers (`app/api/triage-circular/route.ts` and `app/api/draft-document/route.ts`).

- **Server-Only Key Isolation:** `process.env.GEMINI_API_KEY` is read exclusively in [`lib/aiHelpers.ts`](lib/aiHelpers.ts). It is never imported by any `"use client"` component or bundled into `.next/static/chunks`.
- **Git Secret Protection:** [`.gitignore`](.gitignore) excludes `.env*` (keeping only placeholder [`.env.example`](.env.example)), `GEMINI.md`, `.agents/`, `*.pdf`, `node_modules/`, `.next/`, and `/coverage`.
- **No Raw HTML Injection:** Zero uses of `dangerouslySetInnerHTML`, `innerHTML`, `eval(`, or `new Function` exist in the codebase. Draft `[FILL: ...]` highlights are rendered as safe React JSX `<mark>` elements in [`components/DocumentDrafterModal.tsx`](components/DocumentDrafterModal.tsx).
- **Safe External Navigation:** All `target="_blank"` anchors (official statutory reference links and `wa.me` share links) include `rel="noopener noreferrer"`.

---

## 2. Threat Model & Mitigations

| Threat | Mitigation | Primary Files |
| :--- | :--- | :--- |
| **API Key Leakage** | `GEMINI_API_KEY` read only inside server `getAiClient()`, never imported in `"use client"` components; `.env*` gitignored. | [`lib/aiHelpers.ts`](lib/aiHelpers.ts), [`.gitignore`](.gitignore) |
| **Prompt Injection** | Untrusted profile and circular inputs have closing `</UNTRUSTED_*>` tags stripped in a fixed-point loop (`wrapUntrusted`) and are strictly delimited as data. | [`lib/aiHelpers.ts`](lib/aiHelpers.ts), [`app/api/triage-circular/route.ts`](app/api/triage-circular/route.ts), [`app/api/draft-document/route.ts`](app/api/draft-document/route.ts) |
| **Hallucinated Legal Rules / Numbers** | Statutory thresholds, penalties, and deadlines are hardcoded in TypeScript; `validateTriageOutput` drops any rule ID not present in `COMPLIANCE_RULES`. | [`lib/complianceEngine.ts`](lib/complianceEngine.ts), [`lib/rulesData.ts`](lib/rulesData.ts), [`lib/aiHelpers.ts`](lib/aiHelpers.ts) |
| **Oversized Payloads & Malformed Input** | `parseJsonBodyWithLimit` enforces a `20 KB` cap (`413` on oversized, `400` on invalid JSON); `validateCircularText` caps at `4,000` chars; `validateProfile` bounds integers/enums/strings. | [`lib/aiHelpers.ts`](lib/aiHelpers.ts), [`lib/validators.ts`](lib/validators.ts) |
| **Burst Abuse & Quota Exhaustion** | In-memory fixed-window limiter (`20` req / `60_000 ms` per IP per route, periodic expired-entry cleanup) returns HTTP `200` deterministic fallback + `Retry-After` header when exceeded. *(Per-instance best-effort on serverless.)* | [`lib/rateLimit.ts`](lib/rateLimit.ts), [`app/api/triage-circular/route.ts`](app/api/triage-circular/route.ts), [`app/api/draft-document/route.ts`](app/api/draft-document/route.ts) |
| **Upstream AI Outages (503 / 429 / Timeout)** | `20s` `AbortSignal.timeout`, single `700ms` retry on HTTP `503` via `generateWith503Retry`, and automatic fallback to `keywordTriage` or `buildFallbackDraft`. | [`lib/aiHelpers.ts`](lib/aiHelpers.ts), [`lib/complianceEngine.ts`](lib/complianceEngine.ts), [`lib/draftTemplates.ts`](lib/draftTemplates.ts) |
| **XSS & Unsafe DOM Output** | React escaping across all views, `sanitizeText` control-character stripping, and zero `dangerouslySetInnerHTML` / `innerHTML`. | [`lib/validators.ts`](lib/validators.ts), [`components/DocumentDrafterModal.tsx`](components/DocumentDrafterModal.tsx) |
| **MIME Sniffing, Clickjacking & Sensor Access** | Response headers on `/(.*)` set `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`. | [`next.config.ts`](next.config.ts) |
| **Sensitive Data in Server Logs** | `console.warn` logs only route tag + normalized `AiErrorCategory` / HTTP status code—never API keys, IP addresses, or user circular/profile text. | [`lib/aiHelpers.ts`](lib/aiHelpers.ts), [`app/api/triage-circular/route.ts`](app/api/triage-circular/route.ts), [`app/api/draft-document/route.ts`](app/api/draft-document/route.ts) |

---

## 3. Security Verification Evidence

- **`git grep -n "dangerouslySetInnerHTML"`:** `0` matches across the entire repository.
- **`npm audit --omit=dev`:** `0` vulnerabilities across all production runtime dependencies (`@google/genai`, `lucide-react`, `next`, `react`, `react-dom`). *(Dev-only tooling dependencies such as `eslint-config-next` transitive packages carry standard upstream dev-time advisories that are never shipped in production bundles.)*
- **API Route Security Tests ([`app/api/routes.test.ts`](app/api/routes.test.ts)):** Explicitly verify `413` oversized body rejection, `400` input validation, `wrapUntrusted` prompt-injection resilience, verbatim `DRAFT_DISCLAIMER` enforcement, zero leakage of user input in `console.warn`, and `Retry-After` rate-limit fallback behavior.

---

## 4. Responsible AI Notice & Reporting

- All AI-generated or template-assisted statutory drafts include the server-enforced notice: `"AI-assisted draft. Verify with a CA/legal advisor before filing."`
- To report a security issue or inaccurate statutory rule citation, open a GitHub issue on [`sumitshitole47/Promptwars`](https://github.com/sumitshitole47/Promptwars) without posting private keys or sensitive factory documents.
