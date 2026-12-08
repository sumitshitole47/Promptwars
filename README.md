# NiyamSetu AI — Maharashtra MSME Compliance Co-Pilot

> Plain-language statutory compliance navigation, Growth Cliff simulation, multilingual circular triage, and pre-filled paperwork drafting for small manufacturing workshops in Maharashtra.

---

## 1. Project Title

**NiyamSetu AI — Maharashtra MSME Compliance Co-Pilot**

A glass-box hybrid compliance assistant designed for small manufacturing units (5–50 workers) in Maharashtra MIDC clusters, combining a deterministic statutory threshold engine with schema-constrained Gemini AI in English, Hindi (`हिन्दी`), and Marathi (`मराठी`).

---

## 2. Chosen Vertical

**Industries** — Small Manufacturing MSMEs in Maharashtra MIDC clusters (e.g., Bhosari, Chakan, and Pimpri-Chinchwad MIDC).

---

## 3. Problem Identified

- **Heavy Regulatory Load:** A small Indian manufacturing factory must track **1,450+ annual compliance obligations** across labour, tax, safety, and environmental laws—costing **~₹13–17 lakh/year** in compliance overhead—while navigating **9,300+ annual regulatory changes**, including India's **Four New Labour Codes** (effective Nov 2025 / Central Rules May 2026) that shifted factory, establishment, wage, and social security rules.
- **Enterprise Tools Don't Fit Small Workshops:** Existing RegTech platforms (such as TeamLease RegTech or Avantis) are built for large enterprises with dedicated legal officers and compliance departments.
- **No Legal Team on the Shop Floor:** A 15-person lathe, packaging, or surface-coating workshop owner in Maharashtra has no in-house counsel, struggles with dense legal notifications in English, and lacks an easy way to see which threshold (headcount, power usage, hazardous process, or turnover) triggers new obligations before hiring the next worker.

---

## 4. Target Audience & Persona

- **Primary Persona:** Proprietor / Managing Partner of a **5–50 worker manufacturing workshop** in Maharashtra MIDC industrial areas (metal fabrication, plastics & packaging, surface coating, food processing).
- **Real-World Context:**
  - Operates without a full-time legal or HR compliance officer.
  - Needs clear answers in **English, Hindi, or Marathi** rather than statutory jargon.
  - Needs to anticipate sudden compliance jumps ("growth cliffs") when scaling from 8 to 22+ workers or crossing ₹40 lakh turnover, and generate pre-filled review drafts to take to a Chartered Accountant (CA) or labour consultant.

---

## 5. Proposed Solution

NiyamSetu AI uses a **Glass-Box Hybrid Architecture** where deterministic code owns every statutory threshold and Gemini AI handles only language translation, circular impact triage, and draft generation:

1. **Deterministic Statutory Rule Engine & Readiness Export (`lib/complianceEngine.ts` + `lib/rulesData.ts` + `lib/insightHelpers.ts`):** Evaluates 12 core Maharashtra MSME rules strictly via hardcoded TypeScript predicates—zero LLM hallucination of legal limits or due dates—and generates a collapsible **Compliance Readiness Action Plan Export** (grouped into Overdue, Pending, and Next Growth Cliffs with one-click Copy and `.txt` download).
2. **Interactive "What-If Growth Cliff" Simulator & Threshold Radar (`components/GrowthSimulator.tsx`):** Features a **Growth Cliff Threshold Radar** surfacing upcoming headcount and turnover milestones with one-click cliff simulation, alongside interactive sliders for direct workers, annual turnover (₹ lakhs), and contract workers to reveal newly triggered laws and added indicative penalty exposure in real time before a workshop scales.
3. **Multilingual Regulatory Change-Watcher & Glass-Box Brief (`components/CircularWatcher.tsx` + `/api/triage-circular`):** Analyzes 5 illustrative sample notifications (instant precomputed triage) or any custom pasted circular against the active workshop profile, returning impact level, affected rule IDs, plain-language summaries in **EN / HI / MR**, and a deterministic **5-Point Glass-Box Circular Impact Brief** (workshop fit, checked profile drivers, applicable vs. exempt rule breakdown, first concrete step, and CA verification note).
4. **Human-in-the-Loop Statutory Document Drafter (`components/DocumentDrafterModal.tsx` + `/api/draft-document`):** Produces pre-filled statutory cover letters, notices, and checklists with highlighted `[FILL: ...]` placeholders, a checkable missing-field verification list, one-click Copy, `.txt` download, and print-ready formatting (`window.print()`).
5. **Custom MSME Workshop Onboarding (`components/ProfilePanel.tsx`):** Provides a prominent 4th **"My Custom Workshop"** card alongside the 3 MIDC presets with **Start Fresh** and **Customize Active Preset** quick actions and a 3-section form (Workshop Identity including optional Proprietor/Signatory & Udyam/LIN, Workforce & Scale, and Operations/Environment/Alert Contact) that updates every view live.
6. **Owner Notification Center (`components/Header.tsx` + `components/NotificationCenter.tsx` + `lib/notificationHelpers.ts`):** Features a live Header Bell badge (rose for critical alerts, indigo for medium alerts), a slide-over drawer surfacing overdue obligations, upcoming deadlines (`7 / 15 / 30`-day lead windows), and direct-match Circular Watcher alerts, RFC 5545 **`.ics` Calendar Export** (with 3-day `VALARM` reminders), live **Browser Desktop Notification** testing (`window.Notification`), and a localized **WhatsApp / Email Alert Digest Preview**.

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

### 12 Maharashtra MSME Statutory Rules (`lib/rulesData.ts`)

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

### Security & Responsible AI Pipeline

- **Server-Only Key Isolation:** `process.env.GEMINI_API_KEY` is read exclusively inside server-only [`lib/aiHelpers.ts`](lib/aiHelpers.ts) (called only by `app/api/triage-circular/route.ts` and `app/api/draft-document/route.ts`), never inside `"use client"` components.
- **Payload & Input Hardening:** `parseJsonBodyWithLimit` enforces a `20 KB` body cap; `validateCircularText` caps circular input at `4,000` characters and strips ASCII control characters; `validateProfile` validates strict integer bounds, non-negative finite turnover, `femaleWorkers <= workers`, and enum values.
- **Anti-Prompt-Injection Delimiters:** `wrapUntrusted` strips closing `</UNTRUSTED_*>` tags case-insensitively in a fixed-point loop before wrapping untrusted profile and circular inputs inside `<UNTRUSTED_PROFILE_DATA>` and `<UNTRUSTED_CIRCULAR_TEXT>` blocks.
- **Schema-Constrained Gemini Output + Validation:** `/api/triage-circular` passes `responseMimeType: "application/json"` and an explicit `responseSchema` (`Type.OBJECT`, enum `["high", "medium", "none"]`, `ARRAY` of `STRING`, `{ en, hi, mr }` summary). Server-side `validateTriageOutput` normalizes `impactLevel` (mapping `"low"` → `"none"`), drops any invented rule IDs not in `COMPLIANCE_RULES`, and caps summaries at `1,200` characters per language; `validateDraftOutput` caps drafts at `6,000` characters and `missingFields` at `20` items.
- **Mandatory Legal Disclaimer:** `/api/draft-document` always attaches the server-enforced constant `DRAFT_DISCLAIMER` (`"AI-assisted draft. Verify with a CA/legal advisor before filing."`).
- **Deterministic Fallbacks:** Sample circulars return instant `precomputed` results; custom circulars fall back cleanly to `keywordTriage` (and drafts fall back to `buildFallbackDraft` in [`lib/draftTemplates.ts`](lib/draftTemplates.ts)) if the API key is absent, rate-limited (429), timed out (20s `AbortSignal`), or returns invalid output—with non-sensitive `[triage-circular] fallback: <reason>` diagnostics logged server-side.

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
   GEMINI_MODEL=gemini-4-hydrogen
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

1. **One-Click MIDC Presets & "My Custom Workshop" Onboarding (`components/ProfilePanel.tsx`):** Load any of 3 realistic Maharashtra workshop presets (*Bhosari Small Lathe — 8 workers*, *Chakan Packaging Unit — 22 workers*, *PCMC Surface Coating — 48 workers*) or click the 4th **"My Custom Workshop"** card to enter your own MSME identity (including optional Proprietor Name, Udyam/LIN, and Alert Contact), headcount, turnover, power/hazardous flags, and MPCB category. Use **Start Fresh** or **Customize Active Preset** inside the 3-section editor; changes persist automatically in `localStorage` without login.
2. **Compliance Matrix, Status Tracking & Readiness Action Plan (`components/ComplianceDashboard.tsx`):** View live **Compliance Risk Score (0–100)**, **Indicative Penalty Exposure (₹)**, **Applicable vs. Exempt rule counts**, and **Upcoming Deadlines** (next 45 days). Filter by applicability (`All` / `Applicable` / `Exempt`) or category, inspect threshold distance notes and official source links, toggle rule status (`Compliant` / `Pending` / `Overdue`), and open the **Compliance Readiness Action Plan Export** drawer to copy or download a prioritized `.txt` checklist.
3. **Growth Cliff Threshold Radar & What-If Simulator (`components/GrowthSimulator.tsx`):** Inspect upcoming **Growth Cliff Threshold Radar** cards and click **Simulate Cliff** to jump straight to any milestone, or drag sliders for direct workers, annual turnover, and contract workers to preview every newly triggered law and added penalty exposure before expanding.
4. **Circular Watcher, 5-Point Glass-Box Brief & Statutory Document Drafter (`components/CircularWatcher.tsx`, `components/DocumentDrafterModal.tsx`):** Click any of the 5 illustrative sample circulars or paste custom circular text for AI impact triage paired with a **5-Point Glass-Box Circular Impact Brief** (direct matches automatically surface in the Owner Notification Center); click **Draft Paperwork** on any rule to generate a pre-filled draft in **English, हिन्दी, or मराठी** with a checkable missing-field checklist, **Copy**, **Download `.txt`**, and **Print**. Use the header toggle (`EN` / `हिंदी` / `मराठी`) at any time to switch the entire interface and explanations.
5. **Owner Notification Center, `.ics` Export & Live Browser Alerts (`components/Header.tsx`, `components/NotificationCenter.tsx`):** Click the Header **Bell** badge to inspect active overdue rules, upcoming deadlines within your configured `7 / 15 / 30`-day lead window, and direct-match circular alerts (with per-alert Dismiss / Restore). Export `niyamsetu-deadlines.ics` directly into Google Calendar or Outlook, trigger a **Send Test Browser Alert** via the native `Notification` API, or copy a localized **WhatsApp / Email Alert Digest Preview**.

### Sample Input → Output Examples

- **Example 1 — Preset A Growth Cliff Simulation (`8 → 22 workers`):**
  - *Input:* Active preset **Shree Ganesh Precision Works** (`workers: 8`, `usesPower: true`, `isHazardous: false`, `annualTurnoverLakhs: 35`, `pollutionCategory: "green"`). Move the simulated Workers slider from `8` to `22` (turnover unchanged at `₹35L`).
  - *Output:* `simulateGrowthDiff` flags **6 newly triggered rules** — `OSH Code Electronic Establishment Registration` (10+), `ESIC Employee State Insurance` (10+), `POSH Act Internal Committee (IC)` (10+), `OSH Code Factory Licence` (20+ with power), `EPF & Miscellaneous Provisions` (20+), and `Grievance Redressal Committee (GRC)` (20+) — while `GST Registration` remains exempt (`₹35L <= ₹40L`).
- **Example 2 — Custom Non-Manufacturing Circular AI Triage:**
  - *Input:* Paste `"Annual scholarship renewal circular for aided secondary schools and charitable education trusts in Pune district."` into **Circular Watcher** (`POST /api/triage-circular`).
  - *Output:* Returns `impactLevel: "none"` (**No Direct Impact**), `affectedRuleIds: []`, and a plain-language English/Hindi/Marathi explanation confirming no Maharashtra manufacturing compliance rules apply.

---

## 10. Live Application Link

**Live URL:** [https://niyamsetu-five.vercel.app](https://niyamsetu-five.vercel.app)

- **Zero Login Friction:** No sign-up or login wall—click any of the **3 MIDC Workshop Presets** or **"My Custom Workshop"** at the top to test all dashboards, Growth Cliff sliders, Circular Watcher triages, Notification Center `.ics` exports, and Document Drafting immediately.

---

## 11. Assumptions & Limitations

- **Focused 12-Rule Scope & Verification Status:** Covers 12 high-impact Maharashtra MSME rules rather than all 1,450+ statutory filings. Rules explicitly distinguish `Verified` (5 rules with `2026-12-07` citations; 2 via secondary Labour Department sources) from `Needs Verification` (`needs-check`, requiring CA confirmation against official Code/Act PDFs and state rules).
- **Indicative Penalty Estimates:** Displayed penalty exposure amounts (`₹`) are indicative risk-prioritization estimates, not exact statutory compounding or interest calculations.
- **Illustrative Circular Feed:** The Circular Watcher ships with 5 clearly labelled `ILLUSTRATIVE SAMPLE` notifications plus a custom circular paste box rather than live automated scraping of government portals.
- **Human-in-the-Loop Drafting:** All generated documents are AI- or template-assisted drafts containing `[FILL: ...]` markers and carry the mandatory notice to verify with a CA or legal advisor before official filing.
- **Client-Side Notifications & Planned Automated Dispatch:** Automated background WhatsApp/Email dispatch and live government portal polling are planned for production; current notifications operate client-side (`localStorage`-persisted preferences) with real RFC 5545 `.ics` calendar export, native browser desktop notification tests, and localized WhatsApp/Email digest previews.
- **Planned Next Phase:** Direct field validation, usability testing, and willingness-to-pay / pricing discovery with real Bhosari, Chakan, and Pimpri-Chinchwad MIDC workshop owners.

---

## 12. Testing & Verification Evidence

- **Automated Vitest Suite (`48/48` passing tests across 5 files):**
  - [`lib/complianceEngine.test.ts`](lib/complianceEngine.test.ts) (`16 tests`): Verifies all 12 rules and metadata integrity, worker boundary thresholds (`0, 1, 4, 5, 9, 10, 19, 20`), Factory Licence power/no-power boundaries (`19 vs 20`, `39 vs 40`), hazardous ESIC override (`1 worker`), strict GST turnover boundary (`40 vs 41` lakhs), MPCB category gating, Risk Score (`0 / 50 / 100`), Growth Cliff diffs, pure UTC `getUpcomingDeadlines` wraparound, input validators, and `keywordTriage`.
  - [`lib/insightHelpers.test.ts`](lib/insightHelpers.test.ts) (`11 tests`): Verifies `computeThresholdRadar` delta/grouping/boundary logic and 4-cliff cap, `buildReadinessActionPlan` status grouping, verified vs. needs-check counts, and multilingual plain-text export, and `buildCircularImpactBrief` applicability statuses, profile drivers, first-step guidance, and CA review flags.
  - [`lib/notificationHelpers.test.ts`](lib/notificationHelpers.test.ts) (`6 tests`): Verifies `computeOwnerAlerts` across `7 / 15 / 30`-day lead windows, compliant/exempt filtering, `dismissedIds`, direct-match circular alerts, severity sorting, RFC 5545 `generateComplianceIcs` (`VEVENT`, `VALARM`, punctuation escaping, invalid date handling), and localized `buildAlertDigestPreview` across `en`, `hi`, and `mr`.
  - [`lib/aiHelpers.test.ts`](lib/aiHelpers.test.ts) (`10 tests`): Verifies `extractJson`, fixed-point anti-injection tag stripping in `wrapUntrusted`, error classification (`rate-limit`, `auth`, `timeout`, `unknown`), `validateTriageOutput` (`impactLevel` case/whitespace normalization, `"low"` → `"none"` mapping, unknown rule filtering, `1,200`-char summary cap), `validateDraftOutput` caps, and deterministic `buildFallbackDraft` coverage across all 12 rules × 3 languages.
  - [`lib/i18n.test.ts`](lib/i18n.test.ts) (`5 tests`): Verifies complete `en` / `hi` / `mr` translations for all 12 rules, 5 sample circulars, 3 presets, Custom Workshop onboarding, Owner Notification Center strings, localized distance notes, due date formatting, and validation errors.
- **Static & Production Checks:** `npm test`, `npm run lint`, `npx tsc --noEmit`, and `npm run build` all pass with zero errors and zero warnings.
