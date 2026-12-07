export type SupportedLanguage = "en" | "hi" | "mr";

export type ComplianceStatus = "compliant" | "pending" | "overdue";

export type VerificationStatus = "verified" | "needs-check";

export type RuleCategory =
  | "labour"
  | "tax"
  | "safety"
  | "environment"
  | "licence";

export type PollutionCategory = "white" | "green" | "orange" | "red";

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
}

export type RuleTriggerMetric =
  | "always"
  | "workers"
  | "contractWorkers"
  | "turnoverLakhs"
  | "pollutionRank";

export interface RuleTrigger {
  metric: RuleTriggerMetric;
  min: number;
  minIfNoPower?: number;
  /** Default is "gte" (>=). Use "gt" (>) for strict exceed thresholds like GST > 40L. */
  operator?: "gte" | "gt";
  /** When true, the rule also triggers regardless of headcount if profile.isHazardous is true. */
  orHazardous?: boolean;
}

export interface RuleDeadline {
  dueDay: number;
  dueMonths: number[];
}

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

export interface EvaluatedRule {
  rule: ComplianceRule;
  applies: boolean;
  status: ComplianceStatus;
  distanceNote: string;
}

export interface EvaluationResult {
  applicable: EvaluatedRule[];
  exempt: EvaluatedRule[];
  riskScore: number;
  penaltyExposureRs: number;
}

export interface UpcomingDeadline {
  rule: ComplianceRule;
  nextDueDate: string;
  daysRemaining: number;
}

export interface TriageResult {
  impactLevel: "high" | "medium" | "none";
  affectedRuleIds: string[];
  summary: Record<SupportedLanguage, string>;
  source: "ai" | "keyword" | "precomputed";
}

export interface CircularNotification {
  id: string;
  title: string;
  date: string;
  body: string;
  isSample: true;
  precomputedTriage: TriageResult;
}

export interface DraftDocumentResult {
  documentText: string;
  missingFields: string[];
  disclaimer: string;
  language: SupportedLanguage;
  source: "ai" | "fallback";
}

export interface WorkshopPreset {
  id: string;
  label: string;
  description: string;
  profile: BusinessProfile;
}
