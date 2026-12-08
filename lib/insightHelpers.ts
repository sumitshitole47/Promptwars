import { isRuleApplicable } from "@/lib/complianceEngine";
import {
  getLocalizedDistanceNote,
  getLocalizedRule,
  TRANSLATIONS,
} from "@/lib/i18n";
import type {
  BusinessProfile,
  ComplianceRule,
  EvaluatedRule,
  SupportedLanguage,
  TriageResult,
} from "@/types/compliance";

export type ThresholdRadarMetric =
  | "workers"
  | "contractWorkers"
  | "turnoverLakhs";

export interface ThresholdCliff {
  metric: ThresholdRadarMetric;
  currentValue: number;
  targetValue: number;
  delta: number;
  ruleIds: string[];
}

export interface ReadinessActionPlan {
  overdue: EvaluatedRule[];
  pending: EvaluatedRule[];
  compliant: EvaluatedRule[];
  verifiedCount: number;
  needsCheckCount: number;
  plainText: string;
}

export type CircularApplicabilityStatus =
  | "direct-match"
  | "threshold-watch"
  | "not-applicable";

export type CircularFirstStepKey =
  | "draft-and-verify"
  | "monitor-threshold"
  | "no-action-ca-check";

export type ProfileDriverKey =
  | "workers"
  | "contractWorkers"
  | "femaleWorkers"
  | "turnoverLakhs"
  | "pollutionCategory"
  | "usesPower"
  | "isHazardous"
  | "location"
  | "sector";

export interface ProfileDriver {
  key: ProfileDriverKey;
  value: string | number | boolean;
}

export interface CircularImpactBrief {
  applicabilityStatus: CircularApplicabilityStatus;
  profileDrivers: ProfileDriver[];
  matchedApplicableCount: number;
  matchedExemptCount: number;
  firstStepKey: CircularFirstStepKey;
  caReviewNeeded: boolean;
}

const METRIC_ORDER: Record<ThresholdRadarMetric, number> = {
  workers: 0,
  contractWorkers: 1,
  turnoverLakhs: 2,
};

function getNumericThresholdTarget(
  rule: ComplianceRule,
  profile: BusinessProfile
): { metric: ThresholdRadarMetric; currentValue: number; targetValue: number } | null {
  const { trigger } = rule;

  if (trigger.metric === "workers") {
    const threshold =
      !profile.usesPower && trigger.minIfNoPower !== undefined
        ? trigger.minIfNoPower
        : trigger.min;
    const currentValue = profile.workers;
    const targetValue =
      trigger.operator === "gt" && currentValue >= threshold
        ? Math.floor(currentValue) + 1
        : threshold;
    return { metric: "workers", currentValue, targetValue };
  }

  if (trigger.metric === "contractWorkers") {
    const currentValue = profile.contractWorkers;
    const targetValue =
      trigger.operator === "gt" && currentValue >= trigger.min
        ? Math.floor(currentValue) + 1
        : trigger.min;
    return { metric: "contractWorkers", currentValue, targetValue };
  }

  if (trigger.metric === "turnoverLakhs") {
    const currentValue = profile.annualTurnoverLakhs;
    const targetValue =
      trigger.operator === "gt" && currentValue >= trigger.min
        ? Math.floor(currentValue) + 1
        : trigger.min;
    return { metric: "turnoverLakhs", currentValue, targetValue };
  }

  return null;
}

export function computeThresholdRadar(
  profile: BusinessProfile,
  rules: ComplianceRule[]
): ThresholdCliff[] {
  const grouped = new Map<string, ThresholdCliff>();

  for (const rule of rules) {
    if (isRuleApplicable(rule, profile)) {
      continue;
    }

    const numeric = getNumericThresholdTarget(rule, profile);
    if (!numeric) {
      continue;
    }

    const delta = Number((numeric.targetValue - numeric.currentValue).toFixed(2));
    if (delta <= 0) {
      continue;
    }

    const groupKey = `${numeric.metric}:${numeric.targetValue}`;
    const existing = grouped.get(groupKey);
    if (existing) {
      if (!existing.ruleIds.includes(rule.id)) {
        existing.ruleIds.push(rule.id);
      }
    } else {
      grouped.set(groupKey, {
        metric: numeric.metric,
        currentValue: numeric.currentValue,
        targetValue: numeric.targetValue,
        delta,
        ruleIds: [rule.id],
      });
    }
  }

  const cliffs = Array.from(grouped.values());
  cliffs.sort((a, b) => {
    const relA = a.delta / Math.max(1, a.currentValue);
    const relB = b.delta / Math.max(1, b.currentValue);
    if (Math.abs(relA - relB) > 1e-9) {
      return relA - relB;
    }
    if (a.delta !== b.delta) {
      return a.delta - b.delta;
    }
    if (METRIC_ORDER[a.metric] !== METRIC_ORDER[b.metric]) {
      return METRIC_ORDER[a.metric] - METRIC_ORDER[b.metric];
    }
    return a.targetValue - b.targetValue;
  });

  return cliffs.slice(0, 4);
}

function formatCliffLine(
  cliff: ThresholdCliff,
  ruleNameById: Map<string, string>,
  lang: SupportedLanguage
): string {
  const t = TRANSLATIONS[lang];
  const ruleNames = cliff.ruleIds
    .map((id) => ruleNameById.get(id) ?? id)
    .join(", ");

  if (cliff.metric === "turnoverLakhs") {
    const unit = t.simulator.lakhShort;
    return `- +₹${cliff.delta}${unit} (₹${cliff.currentValue}${unit} -> ₹${cliff.targetValue}${unit}) ${t.simulator.radarTurnoverUnit} -> ${t.simulator.radarTriggersLabel}: ${ruleNames}`;
  }

  if (cliff.metric === "contractWorkers") {
    const unit =
      cliff.delta === 1
        ? t.simulator.radarContractWorkerSingular
        : t.simulator.radarContractWorkerPlural;
    return `- +${cliff.delta} ${unit} (${cliff.currentValue} -> ${cliff.targetValue}) -> ${t.simulator.radarTriggersLabel}: ${ruleNames}`;
  }

  const unit =
    cliff.delta === 1
      ? t.simulator.radarWorkerSingular
      : t.simulator.radarWorkerPlural;
  return `- +${cliff.delta} ${unit} (${cliff.currentValue} -> ${cliff.targetValue}) -> ${t.simulator.radarTriggersLabel}: ${ruleNames}`;
}

export function buildReadinessActionPlan(
  profile: BusinessProfile,
  evaluatedRules: EvaluatedRule[],
  cliffs: ThresholdCliff[],
  lang: SupportedLanguage
): ReadinessActionPlan {
  const t = TRANSLATIONS[lang];
  const applicableRules = evaluatedRules.filter((item) => item.applies);

  const overdue: EvaluatedRule[] = [];
  const pending: EvaluatedRule[] = [];
  const compliant: EvaluatedRule[] = [];
  let verifiedCount = 0;
  let needsCheckCount = 0;

  const ruleNameById = new Map<string, string>();
  for (const item of evaluatedRules) {
    ruleNameById.set(item.rule.id, getLocalizedRule(item.rule, lang).name);
  }

  for (const item of applicableRules) {
    if (item.rule.verificationStatus === "verified") {
      verifiedCount += 1;
    } else {
      needsCheckCount += 1;
    }

    if (item.status === "overdue") {
      overdue.push(item);
    } else if (item.status === "pending") {
      pending.push(item);
    } else {
      compliant.push(item);
    }
  }

  const pollutionLabel = t.profile.pollutionShort[profile.pollutionCategory];
  const proprietor = profile.proprietorName?.trim();
  const udyam = profile.udyamNumber?.trim();
  const lines: string[] = [
    t.dashboard.actionPlanReportHeader,
    "==================================================",
    `${t.dashboard.actionPlanWorkshopLabel}: ${profile.name}`,
    ...(proprietor
      ? [`${t.dashboard.actionPlanProprietorLabel}: ${proprietor}`]
      : []),
    ...(udyam ? [`${t.dashboard.actionPlanUdyamLabel}: ${udyam}`] : []),
    `${t.dashboard.actionPlanLocationLabel}: ${profile.location} | ${t.profile.mpcbShort}: ${pollutionLabel}`,
    `${t.dashboard.actionPlanWorkforceLabel}: ${profile.workers} ${t.profile.workersUnit} (${t.profile.fields.contractWorkers}: ${profile.contractWorkers}, ${t.profile.fields.femaleWorkers}: ${profile.femaleWorkers})`,
    `${t.dashboard.actionPlanTurnoverLabel}: ₹${profile.annualTurnoverLakhs} ${t.simulator.lakhShort}`,
    `${t.dashboard.actionPlanStatusSummaryLabel}: ${overdue.length} ${t.dashboard.statuses.overdue}, ${pending.length} ${t.dashboard.statuses.pending}, ${compliant.length} ${t.dashboard.statuses.compliant} (${verifiedCount} ${t.dashboard.actionPlanVerifiedCount}, ${needsCheckCount} ${t.dashboard.actionPlanNeedsCheckCount})`,
    "",
    `1. ${t.dashboard.actionPlanOverdueTitle.toUpperCase()} (${overdue.length})`,
  ];

  if (overdue.length === 0) {
    lines.push(`- ${t.dashboard.actionPlanNoneOverdue}`);
  } else {
    for (const item of overdue) {
      const localized = getLocalizedRule(item.rule, lang);
      const distance = getLocalizedDistanceNote(item, profile, lang);
      lines.push(
        `- ${localized.name} [${item.rule.legalBasis}] — ${distance}`
      );
    }
  }

  lines.push("", `2. ${t.dashboard.actionPlanPendingTitle.toUpperCase()} (${pending.length})`);

  if (pending.length === 0) {
    lines.push(`- ${t.dashboard.actionPlanNonePending}`);
  } else {
    for (const item of pending) {
      const localized = getLocalizedRule(item.rule, lang);
      lines.push(
        `- ${localized.name} [${item.rule.legalBasis}] — ${localized.verifyNote}`
      );
    }
  }

  lines.push("", `3. ${t.dashboard.actionPlanCliffsTitle.toUpperCase()} (${cliffs.length})`);

  if (cliffs.length === 0) {
    lines.push(`- ${t.dashboard.actionPlanNoCliffs}`);
  } else {
    for (const cliff of cliffs) {
      lines.push(formatCliffLine(cliff, ruleNameById, lang));
    }
  }

  lines.push("", `---`, t.dashboard.actionPlanDisclaimer);

  return {
    overdue,
    pending,
    compliant,
    verifiedCount,
    needsCheckCount,
    plainText: lines.join("\n"),
  };
}

export function buildCircularImpactBrief(
  triageResult: TriageResult,
  profile: BusinessProfile,
  evaluatedRules: EvaluatedRule[]
): CircularImpactBrief {
  const affectedSet = new Set(triageResult.affectedRuleIds);
  const matchedEvaluated = evaluatedRules.filter((item) =>
    affectedSet.has(item.rule.id)
  );

  const matchedApplicableCount = matchedEvaluated.filter(
    (item) => item.applies
  ).length;
  const matchedExemptCount = matchedEvaluated.filter(
    (item) => !item.applies
  ).length;

  let applicabilityStatus: CircularApplicabilityStatus;
  if (
    matchedEvaluated.length === 0 ||
    (triageResult.impactLevel === "none" && matchedApplicableCount === 0)
  ) {
    applicabilityStatus = "not-applicable";
  } else if (matchedApplicableCount > 0) {
    applicabilityStatus = "direct-match";
  } else {
    applicabilityStatus = "threshold-watch";
  }

  const driversMap = new Map<ProfileDriverKey, ProfileDriver>();
  const addDriver = (
    key: ProfileDriverKey,
    value: string | number | boolean
  ) => {
    if (!driversMap.has(key)) {
      driversMap.set(key, { key, value });
    }
  };

  if (applicabilityStatus === "not-applicable") {
    addDriver("location", profile.location);
    addDriver("sector", profile.sector);
    addDriver("workers", profile.workers);
  } else {
    for (const { rule } of matchedEvaluated) {
      const { trigger } = rule;
      if (trigger.metric === "workers") {
        addDriver("workers", profile.workers);
        if (trigger.minIfNoPower !== undefined) {
          addDriver("usesPower", profile.usesPower);
        }
        if (trigger.orHazardous) {
          addDriver("isHazardous", profile.isHazardous);
        }
        if (
          rule.id === "posh-internal-committee" ||
          rule.id === "grievance-redressal-committee"
        ) {
          addDriver("femaleWorkers", profile.femaleWorkers);
        }
      } else if (trigger.metric === "contractWorkers") {
        addDriver("contractWorkers", profile.contractWorkers);
      } else if (trigger.metric === "turnoverLakhs") {
        addDriver("turnoverLakhs", profile.annualTurnoverLakhs);
      } else if (trigger.metric === "pollutionRank") {
        addDriver("pollutionCategory", profile.pollutionCategory);
      } else if (trigger.metric === "always") {
        addDriver("location", profile.location);
        addDriver("workers", profile.workers);
      }
    }
  }

  const firstStepKey: CircularFirstStepKey =
    applicabilityStatus === "direct-match"
      ? "draft-and-verify"
      : applicabilityStatus === "threshold-watch"
        ? "monitor-threshold"
        : "no-action-ca-check";

  const caReviewNeeded =
    triageResult.impactLevel === "high" ||
    matchedEvaluated.some(
      (item) => item.rule.verificationStatus === "needs-check"
    );

  return {
    applicabilityStatus,
    profileDrivers: Array.from(driversMap.values()),
    matchedApplicableCount,
    matchedExemptCount,
    firstStepKey,
    caReviewNeeded,
  };
}
