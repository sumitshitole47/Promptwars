import { COMPLIANCE_RULES, POLLUTION_RANK } from "@/lib/rulesData";
import type {
  BusinessProfile,
  ComplianceRule,
  ComplianceStatus,
  EvaluatedRule,
  EvaluationResult,
  TriageResult,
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

const KEYWORD_RULE_PATTERNS: Array<{ ruleId: string; pattern: RegExp }> = [
  {
    ruleId: "esic-registration",
    pattern:
      /\b(esic?|employee(?:s'?|s)?\s+state\s+insurance|medical\s+benefit|hazardous)\b/i,
  },
  {
    ruleId: "epf-registration",
    pattern: /\b(epfo?|pf|provident(?:\s+fund)?|50%\s+wage)\b/i,
  },
  {
    ruleId: "code-on-wages",
    pattern:
      /\b(wages?|salar(?:y|ies)|payslip|appointment\s+letter|minimum\s+wage|bonus|gratuity|f&f|full\s+and\s+final)\b/i,
  },
  {
    ruleId: "mpcb-consent-to-operate",
    pattern:
      /\b(mpcb|pollution|consent\s+to\s+operate|cto|effluent|emission|ecogateway)\b/i,
  },
  {
    ruleId: "gst-registration",
    pattern: /\b(gstr?(?:-?\d+[a-z]?)?|cgst|turnover|40\s*lakh)\b/i,
  },
  {
    ruleId: "osh-establishment-reg",
    pattern:
      /\b(establishment\s+reg(?:istration)?|electronic\s+reg(?:istration)?|contract\s+(?:labour|worker)s?|lin)\b/i,
  },
  {
    ruleId: "grievance-redressal-committee",
    pattern: /\b(grievance|grc|standing\s+orders?|industrial\s+relations)\b/i,
  },
  {
    ruleId: "osh-factory-licence",
    pattern: /\b(factor(?:y|ies)|osh|safety\s+officer|layout\s+plan)\b/i,
  },
  {
    ruleId: "maharashtra-profession-tax",
    pattern: /\b(profession(?:al)?\s+tax|ptec|ptrc|mahagst)\b/i,
  },
  {
    ruleId: "maharashtra-labour-welfare-fund",
    pattern: /\b(mlwf|mlwb|labour\s+welfare|welfare\s+fund|form\s+a-?1)\b/i,
  },
  {
    ruleId: "posh-internal-committee",
    pattern: /\b(posh|sexual\s+harassment|internal\s+committee|she-box)\b/i,
  },
  {
    ruleId: "udyam-msme-registration",
    pattern: /\b(udyam|msme|treds|udyog\s+aadhaar)\b/i,
  },
];

export function keywordTriage(
  text: string,
  profile?: BusinessProfile
): TriageResult {
  const normalized = text.trim();
  const matchedRules: ComplianceRule[] = [];
  const seen = new Set<string>();

  if (normalized) {
    for (const entry of KEYWORD_RULE_PATTERNS) {
      if (entry.pattern.test(normalized) && !seen.has(entry.ruleId)) {
        const rule = COMPLIANCE_RULES.find((r) => r.id === entry.ruleId);
        if (rule) {
          seen.add(entry.ruleId);
          matchedRules.push(rule);
        }
      }
    }
  }

  const affectedRuleIds = matchedRules.map((r) => r.id);

  let impactLevel: TriageResult["impactLevel"] = "none";
  let applicableCount = 0;

  if (matchedRules.length > 0) {
    if (profile) {
      applicableCount = matchedRules.filter((rule) =>
        isRuleApplicable(rule, profile)
      ).length;
      impactLevel = applicableCount > 0 ? "high" : "medium";
    } else {
      impactLevel = matchedRules.length >= 2 ? "high" : "medium";
    }
  }

  if (matchedRules.length === 0) {
    return {
      impactLevel: "none",
      affectedRuleIds: [],
      summary: {
        en: "No specific Maharashtra MSME compliance rules matched this circular text. Review manually with your CA if it introduces new obligations.",
        hi: "इस परिपत्र से कोई विशिष्ट महाराष्ट्र एमएसएमई अनुपालन नियम मेल नहीं खाया। यदि कोई नया दायित्व हो तो अपने सीए के साथ जांचें।",
        mr: "या परिपत्रकाशी कोणताही विशिष्ट महाराष्ट्र एमएसएमई अनुपालन नियम जुळला नाही. नवीन जबाबदारी असल्यास आपल्या सीए सोबत तपासा.",
      },
      source: "keyword",
    };
  }

  const ruleNames = matchedRules.map((r) => r.name).join(", ");
  const profileContextEn = profile
    ? applicableCount > 0
      ? ` (${applicableCount} currently apply to ${profile.name})`
      : ` (currently exempt for ${profile.name}, monitor threshold)`
    : "";
  const profileContextHi = profile
    ? applicableCount > 0
      ? ` (${applicableCount} नियम अभी ${profile.name} पर लागू होते हैं)`
      : ` (अभी ${profile.name} को छूट है, सीमा पर नजर रखें)`
    : "";
  const profileContextMr = profile
    ? applicableCount > 0
      ? ` (${applicableCount} नियम सध्या ${profile.name} साठी लागू आहेत)`
      : ` (सध्या ${profile.name} ला सूट आहे, मर्यादेवर लक्ष ठेवा)`
    : "";

  return {
    impactLevel,
    affectedRuleIds,
    summary: {
      en: `Matched compliance areas: ${ruleNames}${profileContextEn}.`,
      hi: `संबंधित अनुपालन नियम: ${ruleNames}${profileContextHi}।`,
      mr: `संबंधित अनुपालन नियम: ${ruleNames}${profileContextMr}.`,
    },
    source: "keyword",
  };
}
