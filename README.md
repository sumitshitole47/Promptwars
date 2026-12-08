# NiyamSetu AI — Maharashtra MSME Compliance Co-Pilot

> Plain-language statutory compliance navigation, Growth Cliff simulation, multilingual circular triage, and pre-filled paperwork drafting for small manufacturing workshops in Maharashtra.

---

## Evaluation Map

| Criterion | What Was Done | Where |
| :--- | :--- | :--- |
| **Code Quality** | Strict TypeScript (`noEmit` clean), ESLint clean (`0` errors/warnings, zero lint suppressions), repo-wide JSDoc across `types/`, `lib/`, `hooks/`, `components/`, and `app/`, modular `lib/locales/*`, `lib/apiUtils.ts`, `lib/keywordTriage.ts`, `lib/dialogUtils.ts`, `lib/clientApi.ts`, `hooks/useNiyamSetuState.ts`, `hooks/useCopyFeedback.ts`, `components/dashboard/*`, `components/profile/*`, `components/circular/*`, `components/notifications/*`, `components/drafter/*`, root `app/error.tsx` & `app/not-found.tsx`, zero type-escape hatches or `console.log`, and hydration-safe `localStorage` + IST date init inside `useEffect`. | [`types/compliance.ts`](types/compliance.ts), [`lib/`](lib), [`hooks/`](hooks), [`components/`](components), [`app/`](app) |
| **Security** | Server-only `GEMINI_API_KEY`, `415` `application/json` enforcement (`validateJsonContentType`), `20 KB` payload cap (`413`), `4,000`-char circular cap, `wrapUntrusted` fixed-point tag stripping, per-IP in-memory rate limiter (`20 req/60s`), `12s/attempt` timeout (`<= 24.7s` worst-case inside `maxDuration = 30`), security headers (`X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`), zero `dangerouslySetInnerHTML`, `0` prod vulnerabilities (`npm audit --omit=dev`). | [`SECURITY.md`](SECURITY.md), [`lib/apiUtils.ts`](lib/apiUtils.ts), [`lib/aiHelpers.ts`](lib/aiHelpers.ts), [`lib/rateLimit.ts`](lib/rateLimit.ts), [`lib/validators.ts`](lib/validators.ts), [`next.config.ts`](next.config.ts) |
| **Efficiency** | `DocumentDrafterModal` lazy-loaded on demand via `next/dynamic` (`12.7 KB` split chunk), `useMemo` across compliance evaluation, cliffs, action plan, alerts, and rule lookups (`evaluatedById`), `AbortSignal.timeout(12_000)` + single `700ms` 503 retry (`<= 24.7s < 30s`), and lightweight repo footprint (`< 10 MB`). | [`components/NiyamSetuApp.tsx`](components/NiyamSetuApp.tsx), [`components/CircularWatcher.tsx`](components/CircularWatcher.tsx), [`components/ComplianceDashboard.tsx`](components/ComplianceDashboard.tsx), [`lib/apiUtils.ts`](lib/apiUtils.ts) |
| **Testing** | `92/92` passing Vitest tests across `8` suites (`98.93%` statements and `96.45%` branches in `lib/`, `100%` functions in `lib/`), fake-timer consecutive `503` retry & rate-limit pruning tests, zero-network API route integration suite (`415`, `413`, `400`, `200`), and 5-step live E2E smoke script (`npm run smoke`). | [`lib/*.test.ts`](lib), [`app/api/routes.test.ts`](app/api/routes.test.ts), [`scripts/smoke.mjs`](scripts/smoke.mjs) |
| **Accessibility** | Skip-to-main-content link, dynamic `<html lang>` sync (`en`/`hi`/`mr`), clean `h1 -> h2 -> h3 -> h4` heading outline across every tab panel, `aria-label` on all icon-only buttons, `<label htmlFor>` on every form control, `role="alert"` on errors, persistent `aria-live="polite"` on AI/draft output, native `<dialog>` keyboard/Escape handling, `prefers-reduced-motion` support, and `focus-visible` rings. | [`components/NiyamSetuApp.tsx`](components/NiyamSetuApp.tsx), [`components/ComplianceDashboard.tsx`](components/ComplianceDashboard.tsx), [`components/GrowthSimulator.tsx`](components/GrowthSimulator.tsx), [`components/CircularWatcher.tsx`](components/CircularWatcher.tsx), [`components/DocumentDrafterModal.tsx`](components/DocumentDrafterModal.tsx), [`app/globals.css`](app/globals.css) |
| **Problem Alignment** | Built specifically for 5–50 worker Maharashtra MIDC workshops navigating India's New Labour Codes and TeamLease RegTech's 1,450+ annual obligations: 14 grounded rules (`6 Verified`, `8 Needs Verification`), trilingual `EN / HI / MR` UI + AI drafts, Growth Cliff simulator, `.ics` & WhatsApp readiness exports. | [`lib/rulesData.ts`](lib/rulesData.ts), [`lib/complianceEngine.ts`](lib/complianceEngine.ts), [`lib/locales/`](lib/locales), [`components/GrowthSimulator.tsx`](components/GrowthSimulator.tsx) |

---

## Try It in 60 Seconds

Open the live app at **[https://niyamsetu-five.vercel.app](https://niyamsetu-five.vercel.app)** (zero login required):

1. **Load a Workshop (`10s`):** Click **Shree Ganesh Precision Works** *(Bhosari, 8 workers)* or click **My Custom Workshop** to enter custom headcount, Proprietor Name, and Udyam/LIN.
2. **Inspect Risk & Action Plan (`15s`):** Review the **Compliance Risk Score**, toggle a rule from `Pending` to `Overdue`, then click **Compliance Action Plan** to copy, download `.txt`, or **Share on WhatsApp**.
3. **Preview a Growth Cliff (`10s`):** Switch to **Growth Cliff Simulator**, click **Simulate Cliff** on the `+2 workers (8 → 10)` card (or slide **Contract Workers** to `50+`), and inspect newly triggered laws.
4. **Triage a Circular & Draft Paperwork (`15s`):** Open **Circular Watcher**, click **Analyze Impact** on a sample notice (or paste custom Hindi/Marathi/English text), switch back to **Compliance Dashboard**, and click **Draft Paperwork** on any applicable rule for a pre-filled bilingual/trilingual draft.
5. **Test Alerts & Calendar Export (`10s`):** Click the top-right **Alerts** bell to inspect overdue/upcoming IST reminders, download `niyamsetu-deadlines.ics`, or preview the localized WhatsApp/Email digest.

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
- **No Legal Counsel on the Shop Floor:** A 15-person lathe, packaging, or surface-coating workshop owner in Maharashtra has no in-house counsel, struggles with dense legal notifications in English, and lacks an easy way to see which threshold (direct headcount, contract workers, power usage, hazardous process, or turnover) triggers new obligations before hiring the next worker.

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
    Client["Client UI (EN / HI / MR, useNiyamSetuState)"] --> Engine["Deterministic Engine (complianceEngine.ts, 14 Rules, IST)"]
    Client -->|"POST application/json, 20KB cap"| Routes["API Routes (/api/triage-circular, /api/draft-document)"]
    Routes -->|"415 Check + Rate Limit (20/60s)"| Helpers["apiUtils.ts & aiHelpers.ts (wrapUntrusted, 503 Retry, Schema Check)"]
    Routes -->|"Sample Circular"| Precomputed["Precomputed Triage"]
    Helpers -->|"GEMINI_API_KEY set"| Gemini["Gemini API (12s/attempt Timeout, <= 24.7s Budget)"]
    Gemini -->|"Valid JSON"| Output["Validated Response + Verbatim CA Disclaimer"]
    Helpers -->|"No Key / 429 / 503 / Timeout / Bad JSON"| Fallback["Deterministic Fallback (keywordTriage / buildFallbackDraft)"]
    Fallback --> Output
```

1. **Deterministic Statutory Rule Engine & Readiness Export (`lib/complianceEngine.ts` + `lib/rulesData.ts` + `lib/insightHelpers.ts`):** Evaluates **14 core Maharashtra MSME rules** strictly via hardcoded TypeScript predicates and `Asia/Kolkata` IST calendar dates—zero LLM hallucination of legal limits or due dates—and powers modular dashboard cards (`components/dashboard/*`) with a collapsible **Compliance Readiness Action Plan Export** (grouped into Overdue, Pending, and Next Growth Cliffs with one-click Copy, `.txt` download, and **Share on WhatsApp** link).
2. **Interactive "What-If Growth Cliff" Simulator & Threshold Radar (`components/GrowthSimulator.tsx`):** Features a **Growth Cliff Threshold Radar** surfacing upcoming headcount, contract-worker, and turnover milestones with one-click cliff simulation, alongside interactive sliders for direct workers, annual turnover (₹ lakhs), and contract workers to reveal newly triggered laws (including 50+ contract-labour licensing and 50+ worker crèche obligations) in real time.
3. **Multilingual Regulatory Change-Watcher & Glass-Box Brief (`components/CircularWatcher.tsx` + `/api/triage-circular`):** Analyzes 5 illustrative sample notifications (instant precomputed triage) or any custom pasted circular against the active workshop profile, returning impact level, affected rule IDs, plain-language summaries in **EN / HI / MR**, and a deterministic **5-Point Glass-Box Circular Impact Brief** (workshop fit, checked profile drivers, applicable vs. exempt rule breakdown, first concrete step, and CA verification note). Includes multilingual English/Hindi/Marathi `keywordTriage` with anti-false-positive context guards.
4. **Human-in-the-Loop Statutory Document Drafter (`components/DocumentDrafterModal.tsx` + `/api/draft-document`):** Lazy-loaded via `next/dynamic`, producing pre-filled statutory cover letters, notices, and checklists (automatically pre-filling custom Proprietor/Signatory and Udyam/LIN numbers when provided and omitting them from `missingFields`), highlighted `[FILL: ...]` placeholders, a checkable missing-field verification list, one-click Copy, `.txt` download, and print-ready formatting (`window.print()`).
5. **Custom MSME Workshop Onboarding (`components/ProfilePanel.tsx` + `components/profile/CustomWorkshopForm.tsx`):** Provides a prominent 4th **"My Custom Workshop"** card alongside the 3 MIDC presets with **Start Fresh** and **Customize Active Preset** quick actions, a 3-section form, and an **"Apply & View Compliance Dashboard"** closure action that updates every view live via `hooks/useNiyamSetuState.ts`.
6. **Owner Notification Center (`components/Header.tsx` + `components/NotificationCenter.tsx` + `lib/notificationHelpers.ts`):** Features a live Header Bell badge, a slide-over drawer surfacing overdue obligations, upcoming deadlines (`7 / 15 / 30`-day lead windows), and active-workshop-verified circular alerts, RFC 5545 **`.ics` Calendar Export** (with 3-day `VALARM` reminders), live **Browser Desktop Notification** testing (`window.Notification`), and a localized **WhatsApp / Email Alert Digest Preview** with **Share on WhatsApp**.
7. **Modular Localization & App Router Resilience (`lib/locales/*` + `lib/i18n.ts` + `app/error.tsx` + `app/not-found.tsx`):** Splits UI chrome (`ui.ts`), rule translations (`rules.ts`), and sample circular/preset copy (`content.ts`) behind a clean `lib/i18n.ts` helper/barrel, backed by accessible Next.js App Router error-boundary (`error.tsx`) and 404 (`not-found.tsx`) recovery views.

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

### Security, Threat Table & Responsible AI Pipeline

Full details in [`SECURITY.md`](SECURITY.md). Static scan checks: `git grep -n "dangerouslySetInnerHTML"` returns `0` matches across source files; `npm audit --omit=dev` reports `0 vulnerabilities`.

| Threat | Mitigation | File |
| :--- | :--- | :--- |
| **API Key Leakage** | `GEMINI_API_KEY` read only inside server `getAiClient()`, never imported in `"use client"` code; `.env*` gitignored. | [`lib/aiHelpers.ts`](lib/aiHelpers.ts), [`.gitignore`](.gitignore) |
| **Prompt Injection** | `wrapUntrusted` strips closing `</UNTRUSTED_*>` tags in a fixed-point loop and isolates user text inside `<UNTRUSTED_*>` tags. | [`lib/aiHelpers.ts`](lib/aiHelpers.ts) |
| **Non-JSON / Oversized / Bad Input** | `415` `application/json` enforcement, `20 KB` body cap (`413`), `4,000`-char circular cap, strict integer/enum/length bounds (`400`). | [`lib/apiUtils.ts`](lib/apiUtils.ts), [`lib/aiHelpers.ts`](lib/aiHelpers.ts), [`lib/validators.ts`](lib/validators.ts) |
| **Rate-Limit / Quota Exhaustion** | Per-IP fixed-window limiter (`20 req / 60s` per route, best-effort per instance) falls back to HTTP `200` + `Retry-After`. | [`lib/rateLimit.ts`](lib/rateLimit.ts) |
| **Upstream AI 503 / Bad JSON / Timeout** | `12s/attempt` `AbortSignal.timeout` (`<= 24.7s` worst-case with single `700ms` HTTP `503` retry inside `maxDuration = 30`), schema validation + `keywordTriage`/`buildFallbackDraft`. | [`lib/apiUtils.ts`](lib/apiUtils.ts), [`lib/aiHelpers.ts`](lib/aiHelpers.ts), [`app/api/triage-circular/route.ts`](app/api/triage-circular/route.ts), [`app/api/draft-document/route.ts`](app/api/draft-document/route.ts) |
| **XSS / Clickjacking / Sensor Abuse** | Zero `dangerouslySetInnerHTML`, `rel="noopener noreferrer"` on external links, `nosniff`, `DENY`, `strict-origin-when-cross-origin`, `Permissions-Policy`. | [`next.config.ts`](next.config.ts), [`components/DocumentDrafterModal.tsx`](components/DocumentDrafterModal.tsx) |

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
| Testing & Coverage | Vitest (`vitest`, `@vitest/coverage-v8`) | `^3.2.7` / `3.2.7` |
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
4. **Run full verification (`typecheck`, `lint`, `test`, `coverage`):**
   ```bash
   npm run check
   npm run coverage
   ```
5. **Verify production build & live E2E smoke test:**
   ```bash
   npm run build
   npm run start
   # In a second terminal:
   npm run smoke -- http://127.0.0.1:3000
   ```
   *(Note: Local non-Vercel builds print Next.js's informational notice for `experimental.turbopackPluginRuntimeStrategy = 'forceWorkerThreads'`, which is disabled automatically when `VERCEL` is set.)*

---

## 9. How It Works

### 5 Core Workflows & Multilingual Switching

1. **One-Click MIDC Presets & "My Custom Workshop" Onboarding (`components/ProfilePanel.tsx`, `components/profile/CustomWorkshopForm.tsx`, `hooks/useNiyamSetuState.ts`):** Load any of 3 realistic Maharashtra workshop presets (*Bhosari Small Lathe — 8 workers*, *Chakan Packaging Unit — 22 workers*, *PCMC Surface Coating — 48 workers*) or click the 4th **"My Custom Workshop"** card to enter custom MSME details (including optional Proprietor Name, Udyam/LIN, and Alert Contact), headcount, contract workers, turnover, power/hazardous flags, and MPCB category. Click **Apply & View Compliance Dashboard** when done; changes persist automatically in `localStorage` without login.
2. **Compliance Matrix, Status Tracking & Readiness Action Plan (`components/ComplianceDashboard.tsx`, `components/dashboard/*`):** View live **Compliance Risk Score (0–100)** (with an onboarding hint when all applicable rules remain `Pending`), **Indicative Penalty Exposure (₹)**, **Applicable vs. Exempt rule counts**, and **Upcoming Deadlines** (next 45 days in IST, flagging `Date unverified` on `needs-check` rules). Filter by applicability or category, inspect threshold distance notes and official source links, toggle rule status (`Compliant` / `Pending` / `Overdue`), and open the **Compliance Action Plan** drawer to copy, download `.txt`, or **Share on WhatsApp**.
3. **Growth Cliff Threshold Radar & What-If Simulator (`components/GrowthSimulator.tsx`):** Inspect upcoming **Growth Cliff Threshold Radar** cards (such as Preset C's `+2 workers (48 → 50)` crèche milestone) and click **Simulate Cliff** to jump straight to any milestone, or drag sliders for direct workers, annual turnover, and contract workers (triggering `OSH Code Contract Labour Licence` at 50+) to preview newly triggered laws and added penalty exposure.
4. **Circular Watcher, 5-Point Glass-Box Brief & Statutory Document Drafter (`components/CircularWatcher.tsx`, `components/circular/*`, `components/DocumentDrafterModal.tsx`, `components/drafter/*`):** Click any of the 5 illustrative sample circulars or paste custom circular text (English, Hindi, or Marathi) for AI impact triage paired with a **5-Point Glass-Box Circular Impact Brief**; click **Draft Paperwork** on any rule to lazy-load the drafter and generate a pre-filled draft in **English, हिन्दी, or मराठी** with supplied Proprietor/Udyam details auto-filled, a checkable missing-field checklist, **Copy**, **Download `.txt`**, and **Print**.
5. **Owner Notification Center, `.ics` Export & Live Browser Alerts (`components/Header.tsx`, `components/NotificationCenter.tsx`, `components/notifications/*`):** Click the Header **Bell** badge to inspect active overdue rules, upcoming deadlines within the configured `7 / 15 / 30`-day lead window, and active-workshop-verified circular alerts. Export `niyamsetu-deadlines.ics` directly into Google Calendar or Outlook, trigger a **Send Test Browser Alert**, copy a localized **WhatsApp / Email Alert Digest Preview**, or open **Share on WhatsApp**.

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

## 12. Testing, Coverage & Build Evidence

### Test Matrix (`92/92` passing across `8` suites)

| Test Suite | Tests | Scope Verified |
| :--- | :--- | :--- |
| [`lib/complianceEngine.test.ts`](lib/complianceEngine.test.ts) | `24` | All 14 rules & metadata (`6 verified`, `8 needs-check`), boundary thresholds (`0, 1, 4, 5, 9, 10, 19, 20, 49, 50`), contract workers (`49 vs 50`), power/no-power Factory Licence (`19/20`, `39/40`), hazardous ESIC (`1 worker`), strict GST (`40 vs 41L`), MPCB gating, Risk Score (`0/50/100`), Growth Cliff diffs, pure UTC deadlines + Feb clamping, IST date helper, `validateProfile` bounds & optional fields, multilingual EN/HI/MR `keywordTriage` + false-positive rejection |
| [`lib/aiHelpers.test.ts`](lib/aiHelpers.test.ts) | `16` | `extractJson`, `getAiClient`, `parseJsonBodyWithLimit` (`413` / `400`), fixed-point `wrapUntrusted` tag stripping, `classifyAiError` (`rate-limit`, `overloaded`, `auth`, `timeout`, nested causes, `unknown`), fake-timer consecutive `503` retry (`700ms` 1x retry + `"overloaded"` classification), `validateTriageOutput`, `validateDraftOutput`, `buildFallbackDraft` across 14 rules × 3 languages + unknown rule & Proprietor/Udyam pre-fill |
| [`lib/insightHelpers.test.ts`](lib/insightHelpers.test.ts) | `13` | `computeThresholdRadar` deltas/grouping/4-cliff cap (including Preset C `+2 workers (48 -> 50)`), `buildReadinessActionPlan` buckets/empty states/singular cliffs/exports, `buildCircularImpactBrief` fit/drivers (`workers`, `femaleWorkers`, `contractWorkers`, `pollutionCategory`, `location`, `sector`, `usesPower`, `isHazardous`, `turnoverLakhs`)/steps/CA flags |
| [`app/api/routes.test.ts`](app/api/routes.test.ts) | `12` | Direct `POST` handler integration tests (zero network calls): `AI_ATTEMPT_TIMEOUT_MS` (`12s/attempt`), `415` non-JSON `Content-Type`, `413` oversized (`>20 KB`), `400` bad JSON/fields/optional fields/ruleId/language, `precomputed` sample triage, keyword/fallback output without keys, prompt-injection safety & zero-secret logging, custom `proprietorName`/`udyamNumber` pre-fill, `200` rate-limit fallback + `Retry-After` |
| [`lib/clientApi.test.ts`](lib/clientApi.test.ts) | `11` | `isPointerOutsideDialog` backdrop bounds, runtime `isTriageResponse` / `isDraftResponse` schema guards, and `postJson` typed response parsing, HTTP error extraction, invalid JSON handling, and `502` schema-mismatch rejection |
| [`lib/notificationHelpers.test.ts`](lib/notificationHelpers.test.ts) | `7` | `computeOwnerAlerts` across `7/15/30`-day windows, exempt/compliant exclusion, stale circular alert filtering on workshop switch, `dismissedIds` (deadlines & circulars), RFC 5545 `.ics` export (`VEVENT`, `VALARM`, escaping, UID fallback), `resolveAlertRuleName`, localized `EN/HI/MR` digests including due-today |
| [`lib/i18n.test.ts`](lib/i18n.test.ts) | `6` | Complete `EN/HI/MR` coverage across `getUiCopy`, `getRuleTranslation`, 14 rules, 5 sample circulars, 3 presets, Custom Workshop onboarding, Owner Notification Center, Phase 7 accessibility/UX labels, all 21 `VALIDATION_ERROR_TRANSLATIONS` strings, localized distance notes across edge profiles, and due-date formatting |
| [`lib/rateLimit.test.ts`](lib/rateLimit.test.ts) | `3` | Fixed-window `20 req / 60s` allowance, `retryAfterSeconds` blocking, fake-timer window reset, forwarding header IP extraction, expired-entry pruning at cleanup threshold, and `5000`-entry hard-cap eviction |
| [`scripts/smoke.mjs`](scripts/smoke.mjs) | `5 checks` | Live HTTP E2E verification (`npm run smoke`): `GET /` (`200`), sample triage (`precomputed`), custom triage (schema-valid `200`), oversized payload (`413`), invalid `ruleId` (`400`) |

### Coverage Summary (`npm run coverage` — `@vitest/coverage-v8`)

- **`lib/` Business Logic, Locales & Helpers:** **`98.93%` Statements | `96.45%` Branches | `100%` Functions | `98.93%` Lines**
  - `lib/locales/*` (`ui.ts`, `rules.ts`, `content.ts`): `100%` | `clientApi.ts`: `100%` | `dialogUtils.ts`: `100%` | `rulesData.ts`: `100%` | `validators.ts`: `100%` | `rateLimit.ts`: `100%` | `i18n.ts`: `100%` (`99%` branches) | `draftTemplates.ts`: `100%` (`95.45%` branches) | `notificationHelpers.ts`: `100%` (`94.17%` branches) | `apiUtils.ts`: `100%` (`88.88%` branches) | `aiHelpers.ts`: `98.98%` (`98.5%` branches) | `keywordTriage.ts`: `98.24%` (`97.1%` branches) | `complianceEngine.ts`: `96.95%` (`98.95%` branches) | `insightHelpers.ts`: `95.25%` (`86.31%` branches)
- **API Route Handlers (offline fallback path in tests):** `app/api/triage-circular/route.ts` `50.4%` (`80.95%` branches), `app/api/draft-document/route.ts` `44.51%` (`80.95%` branches).
- **Whole Repository (all files including unmounted `.tsx` UI components, hooks, config, `types/`, and `scripts/`):** `48.92%` Statements | `95.56%` Branches | `97.22%` Functions | `48.92%` Lines.

### Build & Footprint (`npm run build` — Next.js 16.5.0 Turbopack)

- **Routes Built:** `/` (Static), `/_not-found` (Static), `/api/draft-document` (Dynamic), `/api/triage-circular` (Dynamic).
- **Uncompressed Client Static Output (`.next/static`):** `862.9 KB` JS (`883,559` bytes across `16` chunks), `52.8 KB` CSS (`54,025` bytes), `143 KB` WOFF2 fonts (`146,464` bytes).
- **Repository Footprint:** Tracked files + `.git` directory remains well under the `10 MB` hackathon limit.
- **Quality Gate:** `npm run check` (`tsc --noEmit` + `eslint` + `vitest run`), `npm run coverage`, `npm run build`, and `npm run smoke` all pass with zero errors.
- **Lighthouse (live, mobile and desktop, 2026-12-08):** Performance 100, Accessibility 100, Best Practices 100, SEO 100.
