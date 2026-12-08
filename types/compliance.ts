/** Supported UI and AI output languages: English (`en`), Hindi (`hi`), and Marathi (`mr`). */
export type SupportedLanguage = "en" | "hi" | "mr";

/** Workshop-reported compliance status for an individual statutory rule. */
export type ComplianceStatus = "compliant" | "pending" | "overdue";

/** Citation verification state indicating whether statutory details are verified or need CA confirmation. */
export type VerificationStatus = "verified" | "needs-check";

/** Regulatory domain category for grouping and filtering statutory compliance rules. */
export type RuleCategory =
  | "labour"
  | "tax"
  | "safety"
  | "environment"
  | "licence";

/** Maharashtra Pollution Control Board (MPCB) industry pollution classification tier. */
export type PollutionCategory = "white" | "green" | "orange" | "red";

/** MSME manufacturing workshop profile used by the deterministic compliance engine and drafter. */
export interface BusinessProfile {
  name: string;
  location: string;
  sector: string;
  workers: number;
  contractWorkers: number;
  femaleWorkers: number;
  usesPower: boolean;
  isHazardous: boolean;
  annualTurnoverLakhs: number;
  pollutionCategory: PollutionCategory;
  proprietorName?: string;
  udyamNumber?: string;
  alertContact?: string;
}

/** Workshop attribute evaluated to determine whether a compliance rule is triggered. */
export type RuleTriggerMetric =
  | "always"
  | "workers"
  | "contractWorkers"
  | "turnoverLakhs"
  | "pollutionRank";

/** Deterministic threshold specification governing rule applicability. */
export interface RuleTrigger {
  metric: RuleTriggerMetric;
  min: number;
  minIfNoPower?: number;
  /** Default is "gte" (>=). Use "gt" (>) for strict exceed thresholds like GST > 40L. */
  operator?: "gte" | "gt";
  /** When true, the rule also triggers regardless of headcount if profile.isHazardous is true. */
  orHazardous?: boolean;
}

/** Recurring calendar due-date pattern (day of month across specified calendar months 1–12). */
export interface RuleDeadline {
  dueDay: number;
  dueMonths: number[];
}

/** Statutory compliance rule definition with deterministic trigger, penalty estimate, and source metadata. */
export interface ComplianceRule {
  id: string;
  name: string;
  category: RuleCategory;
  legalBasis: string;
  replacesAct: string | null;
  plainExplanation: string;
  documentType: string;
  weight: 1 | 2 | 3 | 4 | 5;
  trigger: RuleTrigger;
  indicativePenaltyRs: number;
  deadline: RuleDeadline | null;
  verificationStatus: VerificationStatus;
  sourceUrl: string | null;
  lastVerified: string | null;
  verifyNote: string;
}

/** Single compliance rule paired with its evaluated applicability, status, and threshold distance note. */
export interface EvaluatedRule {
  rule: ComplianceRule;
  applies: boolean;
  status: ComplianceStatus;
  distanceNote: string;
}

/** Aggregate result of evaluating all statutory rules against a business profile and status map. */
export interface EvaluationResult {
  applicable: EvaluatedRule[];
  exempt: EvaluatedRule[];
  riskScore: number;
  penaltyExposureRs: number;
}

/** Upcoming recurring statutory deadline relative to a reference date. */
export interface UpcomingDeadline {
  rule: ComplianceRule;
  nextDueDate: string;
  daysRemaining: number;
}

/** Structured circular impact triage output returned by precomputed samples, Gemini AI, or keyword fallback. */
export interface TriageResult {
  impactLevel: "high" | "medium" | "none";
  affectedRuleIds: string[];
  summary: Record<SupportedLanguage, string>;
  source: "ai" | "keyword" | "precomputed";
}

/** Payload emitted to parent workspace state after triaging a circular. */
export interface CircularTriageCallbackPayload {
  id: string;
  title: string;
  result: TriageResult;
  isSample: boolean;
}

/** Preloaded illustrative government circular paired with its precomputed multilingual triage result. */
export interface CircularNotification {
  id: string;
  title: string;
  date: string;
  body: string;
  isSample: true;
  precomputedTriage: TriageResult;
}

/** Generated statutory draft document result with checklist items and mandatory CA disclaimer. */
export interface DraftDocumentResult {
  documentText: string;
  missingFields: string[];
  disclaimer: string;
  language: SupportedLanguage;
  source: "ai" | "fallback";
}

/** Pre-configured Maharashtra MIDC workshop persona for one-click evaluation. */
export interface WorkshopPreset {
  id: string;
  label: string;
  description: string;
  profile: BusinessProfile;
}

/** User-configured Owner Notification Center preferences persisted in localStorage. */
export interface NotificationPreferences {
  enableDeadlines: boolean;
  enableCirculars: boolean;
  leadDays: 7 | 15 | 30;
  channel: "whatsapp" | "email" | "both";
  dismissedIds: string[];
}

/** Circular triage payload tracked by the Owner Notification Center for live applicability alerts. */
export interface CircularAlertInput {
  id: string;
  title: string;
  impactLevel: "high" | "medium" | "none";
  matchedApplicableRuleIds: string[];
  summary: { en: string; hi: string; mr: string };
}

/** Prioritized alert item rendered inside the Owner Notification Center and alert digest. */
export interface OwnerAlert {
  id: string;
  kind: "overdue" | "deadline" | "circular";
  severity: "critical" | "high" | "medium";
  ruleId?: string;
  daysUntilDue?: number | null;
  titleKey: string;
  ruleName?: string;
  circularTitle?: string;
  circularSummary?: { en: string; hi: string; mr: string };
}
