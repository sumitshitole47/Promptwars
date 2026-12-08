# NiyamSetu AI — Maharashtra MSME Compliance Co-Pilot

> Plain-language statutory compliance navigation, Growth Cliff simulation, multilingual circular triage, and pre-filled paperwork drafting for small manufacturing workshops in Maharashtra.

---

## 1. Project Title

**NiyamSetu AI — Maharashtra MSME Compliance Co-Pilot**

A glass-box hybrid compliance assistant designed for small manufacturing units (5–50 workers) in Maharashtra MIDC clusters, combining a deterministic statutory threshold engine with schema-validated Gemini AI in English, Hindi (`हिन्दी`), and Marathi (`मराठी`).

---

## 2. Chosen Vertical

**Industries** — Small Manufacturing MSMEs in Maharashtra MIDC clusters (e.g., Bhosari, Chakan, and Pimpri-Chinchwad MIDC).

---

## 3. Problem Identified

- **Heavy Regulatory Load:** According to **TeamLease RegTech, *"Decoding Compliance for Manufacturing MSMEs in India"* (June 2025)**, a small Indian manufacturing factory must track **1,450+ annual compliance obligations** across labour, tax, safety, and environmental laws—costing **~₹13–17 lakh/year** in compliance overhead—while navigating **9,300+ annual regulatory changes** (FY 2024–25), including India's **Four New Labour Codes** (effective Nov 2025 / Central Rules May 2026) that shifted factory, establishment, contract labour, and social security rules.
- **Enterprise Tools Don't Fit Small Workshops:** Existing enterprise RegTech platforms are built for large corporations with dedicated legal officers and compliance departments.
- **No Legal Team on the Shop Floor:** A 15-person lathe, packaging, or surface-coating workshop owner in Maharashtra has no in-house counsel, struggles with dense legal notifications in English, and lacks an easy way to see which threshold (direct headcount, contract workers, power usage, hazardous process, or turnover) triggers new obligations before hiring the next worker.

---

## 4. Target Audience & Persona

- **Primary Persona:** Proprietor / Managing Partner of a **5–50 worker manufacturing workshop** in Maharashtra MIDC industrial areas (metal fabrication, plastics & packaging, surface coating, food processing).
- **Real-World Context:**
  - Operates without a full-time legal or HR compliance officer.
  - Needs clear answers in **English, Hindi, or Marathi** rather than statutory jargon.
  - Needs to anticipate sudden compliance jumps ("growth cliffs") when scaling from 8 to 22+ workers, reaching 50+ direct/contract workers, or crossing ₹40 lakh turnover, and generate pre-filled review drafts to take to a Chartered Accountant (CA) or labour consultant.

---

## 5. Proposed Solution

NiyamSetu AI uses a **Glass-Box Hybrid Architecture** where deterministic code owns every statutory threshold and Gemini AI handles only language translation, circular impact triage, and draft generation:

```mermaid
flowchart LR
    UI["Client Workspace UI (EN / HI / MR, localStorage)"] --> Engine["Deterministic Rule Engine (lib/complianceEngine.ts, 14 Rules, IST Dates)"]
    UI --> Insights["Threshold Radar, Action Plan & Alerts (insightHelpers / notificationHelpers)"]
    UI -->|POST 20KB cap| API["Next.js API Routes (/api/triage-circular, /api/draft-document)"]
    API --> Validate["Input Sanitization & Best-Effort Rate Limiter (20 req/60s/IP)"]
    Validate -->|Sample or Rate-Limited or No Key| Fallback["Deterministic Fallback (keywordTriage / buildFallbackDraft)"]
    Validate -->|Wrap in UNTRUSTED_* Tags| Gemini["Gemini API (1x 503 Retry @ 700ms, 20s Timeout)"]
    Gemini -->|Valid JSON + Schema Check| Out["Validated JSON + Verbatim CA Disclaimer"]
    Gemini -->|Timeout / 429 / Invalid Schema| Fallback
```

1. **Deterministic Statutory Rule Engine & Readiness Export (`lib/complianceEngine.ts` + `lib/rulesData.ts` + `lib/insightHelpers.ts`):** Evaluates **14 core Maharashtra MSME rules** strictly via hardcoded TypeScript predicates and `Asia/Kolkata` IST calendar dates—zero LLM hallucination of legal limits or due dates—and generates a collapsible **Compliance Readiness Action Plan Export** (grouped into Overdue, Pending, and Next Growth Cliffs with one-click Copy, `.txt` download, and **Share on WhatsApp** link).
2. **Interactive "What-If Growth Cliff" Simulator & Threshold Radar (`components/GrowthSimulator.tsx`):** Features a **Growth Cliff Threshold Radar** surfacing upcoming headcount, contract-worker, and turnover milestones with one-click cliff simulation, alongside interactive sliders for direct workers, annual turnover (₹ lakhs), and contract workers to reveal newly triggered laws (including 50+ contract-labour licensing and 50+ worker crèche obligations) in real time.
3. **Multilingual Regulatory Change-Watcher & Glass-Box Brief (`components/CircularWatcher.tsx` + `/api/triage-circular`):** Analyzes 5 illustrative sample notifications (instant precomputed triage) or any custom pasted circular against the active workshop profile, returning impact level, affected rule IDs, plain-language summaries in **EN / HI / MR**, and a deterministic **5-Point Glass-Box Circular Impact Brief** (workshop fit, checked profile drivers, applicable vs. exempt rule breakdown, first concrete step, and CA verification note). Includes multilingual English/Hindi/Marathi `keywordTriage` with anti-false-positive context guards.
4. **Human-in-the-Loop Statutory Document Drafter (`components/DocumentDrafterModal.tsx` + `/api/draft-document`):** Produces pre-filled statutory cover letters, notices, and checklists (automatically pre-filling custom Proprietor/Signatory and Udyam/LIN numbers when provided and omitting them from `missingFields`), highlighted `[FILL: ...]` placeholders, a checkable missing-field verification list, one-click Copy, `.txt` download, and print-ready formatting (`window.print()`).
5. **Custom MSME Workshop Onboarding (`components/ProfilePanel.tsx`):** Provides a prominent 4th **"My Custom Workshop"** card alongside the 3 MIDC presets with **Start Fresh** and **Customize Active Preset** quick actions, a 3-section form, and an **"Apply & View Compliance Dashboard"** closure action that updates every view live.
6. **Owner Notification Center (`components/Header.tsx` + `components/NotificationCenter.tsx` + `lib/notificationHelpers.ts`):** Features a live Header Bell badge, a slide-over drawer surfacing overdue obligations, upcoming deadlines (`7 / 15 / 30`-day lead windows), and active-workshop-verified circular alerts, RFC 5545 **`.ics` Calendar Export** (with 3-day `VALARM` reminders), live **Browser Desktop Notification** testing (`window.Notification`), and a localized **WhatsApp / Email Alert Digest Preview** with **Share on WhatsApp**.

---

## 6. Approach & Logic

### Compliance Risk Score & Indicative Penalty Exposure Formulas

Computed purely inside `evaluateCompliance(profile, statusMap)` in [`lib/complianceEngine.ts`](lib/complianceEngine.ts):

- **Status Risk Factors (`STATUS_RISK_FACTOR`):**
  - `compliant` → `0`
  - `pending` (default when unset) → `0.5`
  - `overdue` → `1`
- **Compliance Risk Score (`0–100`):**
  ```ts
  riskScore =
    totalWeight === 0
      ? 0
      : Math.round((100 * sum(rule.weight * STATUS_RISK_FACTOR[status])) / sum(rule.weight))
  ```
  evaluated across all **applicable** rules (`0` when all applicable rules are `compliant` or none apply; `50` when all are `pending`; `100` when all are `overdue`).
- **Indicative Penalty Exposure (`₹`):**
  ```ts
  penaltyExposureRs = Math.round(sum(rule.indicativePenaltyRs * STATUS_RISK_FACTOR[status]))
  ```
  evaluated across all **applicable** rules to help workshop owners prioritize high-exposure items first.

### 14 Maharashtra MSME Statutory Rules (`lib/rulesData.ts`)

| # | Rule Name | Legal Basis | Replaces Act | Trigger Threshold | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | OSH Code Electronic Establishment Registration | OSH Code, 2020 (Section 3) | Shops & Establishments / Contract Labour / Factories registrations | `workers >= 10` | `Verified` *(secondary sources, 2026-12-07)* |
| 2 | OSH Code Factory Licence | OSH Code, 2020 (Section 2(1)(w)) | Factories Act, 1948 (earlier 10/20 limits) | `(usesPower && workers >= 20) \|\| (!usesPower && workers >= 40)` | `Verified` *(2026-12-07; MH OSH rules DRAFT)* |
| 3 | ESIC Employee State Insurance | Code on Social Security, 2020 | Employees' State Insurance Act, 1948 | `workers >= 10 \|\| isHazardous` | `Verified` *(2026-12-07)* |
| 4 | EPF & Miscellaneous Provisions | Code on Social Security, 2020 | Employees' Provident Funds & MP Act, 1952 | `workers >= 20` | `Verified` *(2026-12-07)* |
| 5 | Code on Wages & Wage Registers | Code on Wages, 2019 & Maharashtra Wage Rules | Payment of Wages Act, 1936 & Minimum Wages Act, 1948 | `workers >= 1` | `Needs Verification` |
| 6 | Grievance Redressal Committee (GRC) | Industrial Relations Code, 2020 & Central IR Rules | Industrial Disputes Act, 1947 (Section 9C) | `workers >= 20` | `Verified` *(secondary sources, 2026-12-07)* |
| 7 | Maharashtra Labour Welfare Fund (MLWF) | MLWF Act, 1953 (2024 Amendment) | — | `workers >= 5` | `Needs Verification` |
| 8 | Maharashtra Profession Tax (PTEC & PTRC) | Maharashtra State Tax on Professions Act, 1975 | — | Always applies to Maharashtra entities | `Needs Verification` |
| 9 | GST Registration & GSTR-3B Filing | CGST Act, 2017 (Sec 22) & Notif. 10/2019-CT | Maharashtra VAT & Central Excise | `annualTurnoverLakhs > 40` *(intra-state goods)* | `Needs Verification` |
| 10 | POSH Act Internal Committee (IC) | POSH Act, 2013 (Section 4) | — | `workers >= 10` | `Needs Verification` |
| 11 | Udyam MSME Registration | MSMED Act, 2006 (1 Apr 2025 Limits) | Udyog Aadhaar Memorandum (UAM) | Always applies *(MSME benefits)* | `Needs Verification` |
| 12 | MPCB Consent to Operate (CTO) | Water Act, 1974 & Air Act, 1981 | — | `pollutionCategory` is `green`, `orange`, or `red` | `Needs Verification` |
| 13 | OSH Code Contract Labour Licence | OSH Code, 2020 (Chapter XI) | Contract Labour (Regulation & Abolition) Act, 1970 | `contractWorkers >= 50` | `Needs Verification` |
| 14 | Crèche Facility / Shared Crèche | Code on Social Security, 2020 (Section 67) | Maternity Benefit Act, 1961 (Section 11A) | `workers >= 50` | `Verified` *(2026-12-07)* |

### Security, Rate Limiting & Responsible AI Pipeline

- **Server-Only Key Isolation:** `process.env.GEMINI_API_KEY` is read exclusively inside server-only [`lib/aiHelpers.ts`](lib/aiHelpers.ts) (called only by `app/api/triage-circular/route.ts` and `app/api/draft-document/route.ts`), never inside `"use client"` components.
- **Security Response Headers (`next.config.ts`):** Every route sends `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **Best-Effort Per-Instance Rate Limiting (`lib/rateLimit.ts`):** Limits each client IP to `20` requests per `60_000 ms` per API route with periodic expired-entry pruning. When exceeded, the API returns HTTP `200` with the deterministic fallback (`keywordTriage` or `buildFallbackDraft`) plus a `Retry-After` header so the UI stays usable while protecting Gemini quota. *(Note: on serverless deployments such as Vercel, this in-memory fixed window is per-instance best-effort rather than globally synchronized across isolates.)*
- **Payload & Input Hardening:** `parseJsonBodyWithLimit` enforces a `20 KB` body cap (HTTP `413` on oversized bodies, `400` on invalid JSON); `validateCircularText` caps circular input at `4,000` characters and strips ASCII control characters; `validateProfile` validates strict integer bounds, non-negative finite turnover, `femaleWorkers <= workers`, enum values, and optional `proprietorName` (100 chars), `udyamNumber` (40 chars), and `alertContact` (100 chars).
- **Anti-Prompt-Injection Delimiters:** `wrapUntrusted` strips closing `</UNTRUSTED_*>` tags case-insensitively in a fixed-point loop before wrapping untrusted profile and circular inputs inside `<UNTRUSTED_PROFILE_DATA>` and `<UNTRUSTED_CIRCULAR_TEXT>` blocks.
- **JSON Output Validation & Transient 503 Retry:** Both API routes request `responseMimeType: "application/json"`, perform a single `700ms` retry on transient HTTP `503` (`overloaded`) errors via `generateWith503Retry`, and run strict server-side JSON validation (`validateTriageOutput` normalizes `impactLevel`, drops invented rule IDs, caps summaries at `1,200` chars/language; `validateDraftOutput` caps drafts at `6,000` chars and `missingFields` at `20` items).
- **Mandatory Legal Disclaimer:** `/api/draft-document` always attaches the server-enforced constant `DRAFT_DISCLAIMER` (`"AI-assisted draft. Verify with a CA/legal advisor before filing."`).
- **Deterministic Fallbacks:** Sample circulars return instant `precomputed` results; custom circulars fall back cleanly to multilingual `keywordTriage` (and drafts fall back to `buildFallbackDraft` in [`lib/draftTemplates.ts`](lib/draftTemplates.ts)) if the API key is absent, rate-limited, overloaded, timed out (`20s` `AbortSignal`), or returns invalid output—logging only non-sensitive `[route] fallback: <reason>` diagnostics.

---

## 7. Technology Stack

Verified against [`package.json`](package.json):

| Layer | Technology / Package | Version |
| :--- | :--- | :--- |
| Framework | Next.js (`next`, App Router with `cacheComponents` & `partialPrefetching`) | `16.5.0` |
| UI Runtime | React (`react`, `react-dom`) | `19.3.1` |
| Language | TypeScript (`typescript`) | `^5` |
| Styling | Tailwind CSS (`tailwindcss`, `@tailwindcss/turbopack`) | `4.3.3` |
| AI SDK | Google Gen AI SDK (`@google/genai`) | `^3.7.0` |
| Icons | Lucide React (`lucide-react`) | `^1.88.0` |
| Testing | Vitest (`vitest`) | `^3.2.7` |
| Linting | ESLint (`eslint`, `eslint-config-next`) | `^10` / `16.5.0` |
| Hosting | Vercel (Serverless API Routes, `maxDuration = 30`) | — |

---

## 8. Deployment Instructions (Running Locally)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/sumitshitole47/Promptwars.git
   cd Promptwars
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment variables:**
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and set your Google AI Studio key (and optional model override):
   ```env
   GEMINI_API_KEY=your_api_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
   *(If `GEMINI_API_KEY` is omitted, the app still runs cleanly using deterministic `keywordTriage` and `buildFallbackDraft` fallbacks.)*
4. **Run the automated test suite:**
   ```bash
   npm test
   ```
5. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.
6. **Verify production build:**
   ```bash
   npm run build
   ```

---

## 9. How It Works

### 5 Core Workflows & Multilingual Switching

1. **One-Click MIDC Presets & "My Custom Workshop" Onboarding (`components/ProfilePanel.tsx`):** Load any of 3 realistic Maharashtra workshop presets (*Bhosari Small Lathe — 8 workers*, *Chakan Packaging Unit — 22 workers*, *PCMC Surface Coating — 48 workers*) or click the 4th **"My Custom Workshop"** card to enter your own MSME identity (including optional Proprietor Name, Udyam/LIN, and Alert Contact), headcount, contract workers, turnover, power/hazardous flags, and MPCB category. Click **Apply & View Compliance Dashboard** when done; changes persist automatically in `localStorage` without login.
2. **Compliance Matrix, Status Tracking & Readiness Action Plan (`components/ComplianceDashboard.tsx`):** View live **Compliance Risk Score (0–100)** (with an onboarding hint when all applicable rules remain `Pending`), **Indicative Penalty Exposure (₹)**, **Applicable vs. Exempt rule counts**, and **Upcoming Deadlines** (next 45 days in IST, flagging `Date unverified` on `needs-check` rules). Filter by applicability or category, inspect threshold distance notes and official source links, toggle rule status (`Compliant` / `Pending` / `Overdue`), and open the **Compliance Action Plan** drawer to copy, download `.txt`, or **Share on WhatsApp**.
3. **Growth Cliff Threshold Radar & What-If Simulator (`components/GrowthSimulator.tsx`):** Inspect upcoming **Growth Cliff Threshold Radar** cards (such as Preset C's `+2 workers (48 → 50)` crèche milestone) and click **Simulate Cliff** to jump straight to any milestone, or drag sliders for direct workers, annual turnover, and contract workers (triggering `OSH Code Contract Labour Licence` at 50+) to preview newly triggered laws and added penalty exposure.
4. **Circular Watcher, 5-Point Glass-Box Brief & Statutory Document Drafter (`components/CircularWatcher.tsx`, `components/DocumentDrafterModal.tsx`):** Click any of the 5 illustrative sample circulars or paste custom circular text (English, Hindi, or Marathi) for AI impact triage paired with a **5-Point Glass-Box Circular Impact Brief**; click **Draft Paperwork** on any rule to generate a pre-filled draft in **English, हिन्दी, or मराठी** with supplied Proprietor/Udyam details auto-filled, a checkable missing-field checklist, **Copy**, **Download `.txt`**, and **Print**.
5. **Owner Notification Center, `.ics` Export & Live Browser Alerts (`components/Header.tsx`, `components/NotificationCenter.tsx`):** Click the Header **Bell** badge to inspect active overdue rules, upcoming deadlines within your configured `7 / 15 / 30`-day lead window, and active-workshop-verified circular alerts. Export `niyamsetu-deadlines.ics` directly into Google Calendar or Outlook, trigger a **Send Test Browser Alert**, copy a localized **WhatsApp / Email Alert Digest Preview**, or open **Share on WhatsApp**.

### Sample Input → Output Examples

- **Example 1 — Preset A Growth Cliff Simulation (`8 → 22 workers`):**
  - *Input:* Active preset **Shree Ganesh Precision Works** (`workers: 8`, `usesPower: true`, `isHazardous: false`, `annualTurnoverLakhs: 35`, `pollutionCategory: "green"`). Move the simulated Workers slider from `8` to `22` (turnover unchanged at `₹35L`).
  - *Output:* `simulateGrowthDiff` flags **6 newly triggered rules** — `OSH Code Electronic Establishment Registration` (10+), `ESIC Employee State Insurance` (10+), `POSH Act Internal Committee (IC)` (10+), `OSH Code Factory Licence` (20+ with power), `EPF & Miscellaneous Provisions` (20+), and `Grievance Redressal Committee (GRC)` (20+) — while `GST Registration` (`₹35L <= ₹40L`) and `Crèche Facility` (`< 50`) remain exempt.
- **Example 2 — Custom Non-Manufacturing Circular AI Triage:**
  - *Input:* Paste `"Annual scholarship renewal circular for aided secondary schools and charitable education trusts in Pune district."` into **Circular Watcher** (`POST /api/triage-circular`).
  - *Output:* Returns `impactLevel: "none"` (**No Direct Impact**), `affectedRuleIds: []`, and a plain-language English/Hindi/Marathi explanation confirming no Maharashtra manufacturing compliance rules apply.

---

## 10. Live Application Link

**Live URL:** [https://niyamsetu-five.vercel.app](https://niyamsetu-five.vercel.app)

- **Zero Login Friction:** No sign-up or login wall—click any of the **3 MIDC Workshop Presets** or **"My Custom Workshop"** at the top to test all dashboards, Growth Cliff sliders, Circular Watcher triages, Notification Center `.ics` exports, and Document Drafting immediately.

---

## 11. Assumptions & Limitations

- **Focused 14-Rule Scope & Verification Status:** Covers 14 high-impact Maharashtra MSME rules rather than all 1,450+ statutory filings. Rules explicitly distinguish `Verified` (6 rules with `2026-12-07` citations; 2 via secondary Labour Department sources) from `Needs Verification` (`needs-check`, requiring CA confirmation against official Code/Act PDFs and state rules).
- **Indicative Penalty Estimates:** Displayed penalty exposure amounts (`₹`) are indicative risk-prioritization estimates, not exact statutory compounding or interest calculations.
- **Illustrative Circular Feed:** The Circular Watcher ships with 5 clearly labelled `ILLUSTRATIVE SAMPLE` notifications plus a custom circular paste box rather than live automated scraping of government portals.
- **Human-in-the-Loop Drafting:** All generated documents are AI- or template-assisted drafts containing `[FILL: ...]` markers and carry the mandatory notice to verify with a CA or legal advisor before official filing.
- **Client-Side Notifications & Best-Effort Rate Limiting:** Automated background WhatsApp/Email dispatch and live government portal polling are planned for production; current notifications operate client-side (`localStorage`-persisted preferences) with RFC 5545 `.ics` calendar export, native browser desktop notification tests, and `wa.me` share links. Server-side rate limiting (`20 req/60s` per IP per route) is in-memory per instance.
- **Planned Next Phase:** Direct field validation, usability testing, and willingness-to-pay / pricing discovery with real Bhosari, Chakan, and Pimpri-Chinchwad MIDC workshop owners.

---

## 12. Testing & Verification Evidence

- **Automated Vitest Suite (`69/69` passing tests across 7 files):**
  - [`lib/complianceEngine.test.ts`](lib/complianceEngine.test.ts) (`22 tests`): Verifies all 14 rules and metadata integrity (`6 verified`, `8 needs-check`), worker boundary thresholds (`0, 1, 4, 5, 9, 10, 19, 20, 49, 50`), contract-worker boundary (`49 vs 50`), Factory Licence power/no-power boundaries (`19 vs 20`, `39 vs 40`), hazardous ESIC override (`1 worker`), strict GST turnover boundary (`40 vs 41` lakhs), MPCB category gating, Risk Score (`0 / 50 / 100`), Growth Cliff diffs, pure UTC `getUpcomingDeadlines` wraparound, `Asia/Kolkata` IST calendar date helper (`getIstReferenceDate`), `validateProfile` optional field preservation, and multilingual `keywordTriage` (EN/HI/MR + false-positive rejection).
  - [`lib/insightHelpers.test.ts`](lib/insightHelpers.test.ts) (`11 tests`): Verifies `computeThresholdRadar` delta/grouping/boundary logic (including Preset C's `+2 workers (48 -> 50)` crèche cliff) and 4-cliff cap, `buildReadinessActionPlan` status grouping, verified vs. needs-check counts, and multilingual plain-text export, and `buildCircularImpactBrief` applicability statuses, profile drivers, first-step guidance, and CA review flags.
  - [`lib/notificationHelpers.test.ts`](lib/notificationHelpers.test.ts) (`7 tests`): Verifies `computeOwnerAlerts` across `7 / 15 / 30`-day lead windows, compliant/exempt filtering, stale circular alert filtering on workshop switch, `dismissedIds`, direct-match circular alerts, severity sorting, RFC 5545 `generateComplianceIcs` (`VEVENT`, `VALARM`, punctuation escaping, invalid date handling), and localized `buildAlertDigestPreview` across `en`, `hi`, and `mr`.
  - [`lib/aiHelpers.test.ts`](lib/aiHelpers.test.ts) (`13 tests`): Verifies `extractJson`, fixed-point anti-injection tag stripping in `wrapUntrusted`, error classification (`rate-limit`, `overloaded`, `auth`, `timeout`, `unknown`), `generateWith503Retry` single `700ms` retry behavior, `validateTriageOutput`, `validateDraftOutput`, and deterministic `buildFallbackDraft` coverage across all 14 rules × 3 languages (including Proprietor/Udyam pre-filling).
  - [`lib/i18n.test.ts`](lib/i18n.test.ts) (`5 tests`): Verifies complete `en` / `hi` / `mr` translations for all 14 rules, 5 sample circulars, 3 presets, Custom Workshop onboarding, Owner Notification Center, Phase 7 UX labels, localized distance notes, due date formatting, and validation errors.
  - [`lib/rateLimit.test.ts`](lib/rateLimit.test.ts) (`2 tests`): Verifies fixed-window 20 req/60s allowance, block with `retryAfterSeconds`, window reset with fake timers, and safe client IP extraction.
  - [`app/api/routes.test.ts`](app/api/routes.test.ts) (`9 tests`): Zero-network integration tests directly invoking `POST` handlers for `/api/triage-circular` and `/api/draft-document` across `413` oversized body, `400` validation failures, precomputed sample triage, keyword/fallback output without API keys, prompt-injection resilience, custom `proprietorName`/`udyamNumber` pre-filling, and `200` rate-limit fallback with `Retry-After` header.
- **Static & Production Checks:** `npm test`, `npm run lint`, `npx tsc --noEmit`, and `npm run build` all pass with zero errors and zero warnings.
