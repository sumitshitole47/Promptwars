import { COMPLIANCE_RULES, POLLUTION_RANK } from "@/lib/rulesData";
import type {
  BusinessProfile,
  ComplianceRule,
  ComplianceStatus,
  EvaluatedRule,
  EvaluationResult,
  UpcomingDeadline,
} from "@/types/compliance";

const STATUS_RISK_FACTOR: Record<ComplianceStatus, number> = {
  compliant: 0,
  pending: 0.5,
  overdue: 1,
};

function getEffectiveThreshold(
  rule: ComplianceRule,
  profile: BusinessProfile
): number {
  if (
    rule.trigger.metric === "workers" &&
    !profile.usesPower &&
    rule.trigger.minIfNoPower !== undefined
  ) {
    return rule.trigger.minIfNoPower;
  }
  return rule.trigger.min;
}

function meetsThreshold(
  value: number,
  threshold: number,
  operator: "gte" | "gt" = "gte"
): boolean {
  return operator === "gt" ? value > threshold : value >= threshold;
}

/**
 * Determines whether a statutory rule applies to the given workshop profile.
 *
 * @param rule - Statutory compliance rule containing the deterministic trigger.
 * @param profile - Active workshop profile attributes.
 * @returns `true` if the rule threshold is met for the profile; otherwise `false`.
 */
export function isRuleApplicable(
  rule: ComplianceRule,
  profile: BusinessProfile
): boolean {
  const { trigger } = rule;

  switch (trigger.metric) {
    case "always":
      return true;
    case "workers": {
      if (trigger.orHazardous && profile.isHazardous) {
        return true;
      }
      const threshold = getEffectiveThreshold(rule, profile);
      return meetsThreshold(profile.workers, threshold, trigger.operator);
    }
    case "contractWorkers":
      return meetsThreshold(
        profile.contractWorkers,
        trigger.min,
        trigger.operator
      );
    case "turnoverLakhs":
      return meetsThreshold(
        profile.annualTurnoverLakhs,
        trigger.min,
        trigger.operator
      );
    case "pollutionRank":
      return meetsThreshold(
        POLLUTION_RANK[profile.pollutionCategory],
        trigger.min,
        trigger.operator
      );
  }
}

function buildDistanceNote(
  rule: ComplianceRule,
  profile: BusinessProfile,
  applies: boolean
): string {
  const { trigger } = rule;

  if (trigger.metric === "always") {
    return "Applies to all Maharashtra workshops";
  }

  if (trigger.metric === "workers") {
    const threshold = getEffectiveThreshold(rule, profile);
    const powerSuffix =
      !profile.usesPower && trigger.minIfNoPower !== undefined
        ? " (no power)"
        : profile.usesPower && trigger.minIfNoPower !== undefined
          ? " (with power)"
          : "";

    if (applies) {
      if (trigger.orHazardous && profile.isHazardous && profile.workers < threshold) {
        return "Applies immediately (hazardous process)";
      }
      if (rule.id === "posh-internal-committee" && profile.femaleWorkers > 0) {
        return `Applies (${profile.workers} workers >= ${threshold}; priority with ${profile.femaleWorkers} female workers)`;
      }
      return `Applies (${profile.workers} workers >= ${threshold}${powerSuffix})`;
    }

    const remaining = Math.max(1, threshold - profile.workers);
    const workerWord = remaining === 1 ? "worker" : "workers";
    const hazardousNote = trigger.orHazardous ? " or hazardous process" : "";
    return `Applies at ${threshold} workers${powerSuffix}${hazardousNote} (you have ${profile.workers} — ${remaining} more ${workerWord} triggers this)`;
  }

  if (trigger.metric === "contractWorkers") {
    if (applies) {
      return `Applies (${profile.contractWorkers} contract workers >= ${trigger.min})`;
    }
    const remaining = Math.max(1, trigger.min - profile.contractWorkers);
    return `Applies at ${trigger.min} contract workers (you have ${profile.contractWorkers} — ${remaining} more triggers this)`;
  }

  if (trigger.metric === "turnoverLakhs") {
    const isStrictGt = trigger.operator === "gt";
    if (applies) {
      const symbol = isStrictGt ? ">" : ">=";
      return `Applies (turnover Rs. ${profile.annualTurnoverLakhs}L ${symbol} Rs. ${trigger.min}L)`;
    }
    if (isStrictGt) {
      const gap = Math.max(0, trigger.min - profile.annualTurnoverLakhs);
      const hint =
        gap === 0
          ? "any increase above Rs. 40L triggers this"
          : `Rs. ${gap}L+ more triggers this`;
      return `Applies above Rs. ${trigger.min}L turnover (you are at Rs. ${profile.annualTurnoverLakhs}L — ${hint})`;
    }
    const gap = Math.max(1, trigger.min - profile.annualTurnoverLakhs);
    return `Applies at Rs. ${trigger.min}L turnover (you are at Rs. ${profile.annualTurnoverLakhs}L — Rs. ${gap}L more triggers this)`;
  }

  // pollutionRank
  if (applies) {
    return `Applies (${profile.pollutionCategory.toUpperCase()} pollution category)`;
  }
  return `Exempt (White category; applies from Green category and above)`;
}

/**
 * Risk Score Formula (0–100):
 *   riskScore = Math.round(100 * sum(weight * factor) / sum(weight))
 * evaluated across all APPLICABLE rules, where status factor is:
 *   - "compliant": 0
 *   - "pending":   0.5 (default when status is missing)
 *   - "overdue":   1
 * Returns 0 when no rules apply.
 *
 * @param profile - Active workshop profile attributes.
 * @param statusMap - Map of rule IDs to user-reported compliance statuses.
 * @param rules - Statutory rules catalog to evaluate (defaults to `COMPLIANCE_RULES`).
 * @returns Partitioned applicable/exempt rules, weighted risk score (0–100), and indicative penalty total (₹).
 */
export function evaluateCompliance(
  profile: BusinessProfile,
  statusMap: Record<string, ComplianceStatus> = {},
  rules: ComplianceRule[] = COMPLIANCE_RULES
): EvaluationResult {
  const applicable: EvaluatedRule[] = [];
  const exempt: EvaluatedRule[] = [];

  let weightedRiskSum = 0;
  let totalWeight = 0;
  let penaltyExposureRs = 0;

  for (const rule of rules) {
    const applies = isRuleApplicable(rule, profile);
    const status: ComplianceStatus = statusMap[rule.id] ?? "pending";
    const distanceNote = buildDistanceNote(rule, profile, applies);

    const evaluated: EvaluatedRule = {
      rule,
      applies,
      status,
      distanceNote,
    };

    if (applies) {
      applicable.push(evaluated);
      const factor = STATUS_RISK_FACTOR[status];
      weightedRiskSum += rule.weight * factor;
      totalWeight += rule.weight;
      penaltyExposureRs += rule.indicativePenaltyRs * factor;
    } else {
      exempt.push(evaluated);
    }
  }

  const riskScore =
    totalWeight === 0 ? 0 : Math.round((100 * weightedRiskSum) / totalWeight);

  return {
    applicable,
    exempt,
    riskScore,
    penaltyExposureRs: Math.round(penaltyExposureRs),
  };
}

/**
 * Simulates scaling headcount, turnover, or contract workers to find newly triggered obligations.
 *
 * @param currentProfile - Baseline workshop profile.
 * @param simulatedWorkers - Hypothetical direct worker count.
 * @param simulatedTurnoverLakhs - Hypothetical annual turnover in Rs. lakhs.
 * @param simulatedContractWorkers - Hypothetical contract worker count (defaults to current profile value).
 * @param rules - Statutory rules catalog to compare against (defaults to `COMPLIANCE_RULES`).
 * @returns Rules that do not apply to `currentProfile` but become applicable under simulated values.
 */
export function simulateGrowthDiff(
  currentProfile: BusinessProfile,
  simulatedWorkers: number,
  simulatedTurnoverLakhs: number,
  simulatedContractWorkers: number = currentProfile.contractWorkers,
  rules: ComplianceRule[] = COMPLIANCE_RULES
): ComplianceRule[] {
  const simulatedProfile: BusinessProfile = {
    ...currentProfile,
    workers: simulatedWorkers,
    annualTurnoverLakhs: simulatedTurnoverLakhs,
    contractWorkers: simulatedContractWorkers,
  };

  return rules.filter(
    (rule) =>
      !isRuleApplicable(rule, currentProfile) &&
      isRuleApplicable(rule, simulatedProfile)
  );
}

function getDaysInUtcMonth(year: number, month1Based: number): number {
  // Day 0 of the next month gives the last day of month1Based (1..12).
  return new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
}

function formatIsoUtcDate(year: number, month1Based: number, day: number): string {
  const m = String(month1Based).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

/**
 * Converts a UTC/system instant into a UTC midnight `Date` matching the calendar date in `Asia/Kolkata` (IST).
 *
 * @param instant - Reference instant to project into IST calendar date (defaults to current time).
 * @returns UTC midnight `Date` corresponding to the `Asia/Kolkata` calendar date.
 */
export function getIstReferenceDate(instant: Date = new Date()): Date {
  const safeInstant =
    instant instanceof Date && !Number.isNaN(instant.getTime())
      ? instant
      : new Date();

  const istDateStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(safeInstant);

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(istDateStr);
  if (!match) {
    return new Date(
      Date.UTC(
        safeInstant.getUTCFullYear(),
        safeInstant.getUTCMonth(),
        safeInstant.getUTCDate()
      )
    );
  }

  const [, yearStr, monthStr, dayStr] = match;
  return new Date(
    Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr))
  );
}

/**
 * Computes upcoming recurring statutory deadlines within `daysAhead` of `now`, sorted soonest-first.
 * Pure function: never calls `new Date()` internally so tests and SSR stay deterministic.
 *
 * @param rules - Rules to inspect for recurring deadlines.
 * @param now - Reference date (treated by its UTC calendar year/month/day).
 * @param daysAhead - Inclusive lookahead window in days (defaults to 30).
 * @returns Sorted list of upcoming deadlines falling within `[0, daysAhead]` days.
 */
export function getUpcomingDeadlines(
  rules: ComplianceRule[],
  now: Date,
  daysAhead = 30
): UpcomingDeadline[] {
  if (!(now instanceof Date) || Number.isNaN(now.getTime()) || daysAhead < 0) {
    return [];
  }

  const startMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const msPerDay = 86_400_000;
  const currentYear = now.getUTCFullYear();

  const upcoming: UpcomingDeadline[] = [];

  for (const rule of rules) {
    if (!rule.deadline) continue;
    const { dueDay, dueMonths } = rule.deadline;
    if (dueMonths.length === 0) continue;

    let bestDiffDays: number | null = null;
    let bestDateStr = "";

    for (const year of [currentYear, currentYear + 1]) {
      for (const month of dueMonths) {
        if (month < 1 || month > 12) continue;
        const clampedDay = Math.min(
          Math.max(1, dueDay),
          getDaysInUtcMonth(year, month)
        );
        const candidateMs = Date.UTC(year, month - 1, clampedDay);
        const diffDays = Math.round((candidateMs - startMs) / msPerDay);

        if (diffDays >= 0 && diffDays <= daysAhead) {
          if (bestDiffDays === null || diffDays < bestDiffDays) {
            bestDiffDays = diffDays;
            bestDateStr = formatIsoUtcDate(year, month, clampedDay);
          }
        }
      }
    }

    if (bestDiffDays !== null) {
      upcoming.push({
        rule,
        nextDueDate: bestDateStr,
        daysRemaining: bestDiffDays,
      });
    }
  }

  return upcoming.sort((a, b) => a.daysRemaining - b.daysRemaining);
}

export { keywordTriage } from "./keywordTriage";
