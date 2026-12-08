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

interface KeywordRuleMatcher {
  ruleId: string;
  matches: (text: string) => boolean;
}

const KEYWORD_RULE_MATCHERS: KeywordRuleMatcher[] = [
  {
    ruleId: "esic-registration",
    matches: (text) =>
      /\b(?:esic|esi\s+(?:act|scheme|registration|coverage|contribution|hospital|benefit|card|portal|compliance)|employees?(?:'s|s)?\s+state\s+insurance)\b/i.test(
        text
      ) ||
      (/\bhazardous\b/i.test(text) &&
        /\b(?:insurance|medical|worker|employee|esic|esi|social\s+security|coverage)\b/i.test(
          text
        )) ||
      /(?:ईएसआईसी|ईएसआयसी|ई\.?\s*एस\.?\s*आई\.?\s*सी|कर्मचारी\s+राज्य\s+बीमा|कर्मचारी\s+राज्य\s+विमा)/u.test(
        text
      ),
  },
  {
    ruleId: "epf-registration",
    matches: (text) =>
      /\b(?:epfo?|provident\s+fund|50%\s+(?:basic\s+)?wage|employees?(?:'s|s)?\s+pf)\b/i.test(
        text
      ) ||
      (/\bpf\b/i.test(text) &&
        /\b(?:provident|epf|epfo|ecr|uan|contribution|pension|wage|worker|employee|fund|deduction|filing|return)\b/i.test(
          text
        )) ||
      /(?:ईपीएफ|ईपीएफओ|भविष्य\s+निधि|भविष्य\s+निर्वाह\s+निधी|पीएफ|पी\.?\s*एफ\.?)/u.test(
        text
      ),
  },
  {
    ruleId: "code-on-wages",
    matches: (text) =>
      /\b(?:code\s+on\s+wages|minimum\s+wages?|wages?\s+(?:act|code|rules?|register|slip|payment|ceiling|revision|deduction)|unpaid\s+wages|monthly\s+wages?|payslips?|wage\s*slips?|appointment\s+letters?|salary\s+(?:slip|register|structure|payment)|statutory\s+bonus|payment\s+of\s+bonus|bonus\s+(?:act|calculation|payment)|gratuity|full\s+and\s+final|f&f(?:\s+settlement)?)\b/i.test(
        text
      ) ||
      /(?:वेतन\s+संहिता|न्यूनतम\s+वेतन|किमान\s+वेतन|वेतन\s+पर्ची|पगार\s+स्लिप|पगार\s+नोंदवही|वेतन\s+रजिस्टर|नियुक्ति\s+पत्र|नेमणूक\s+पत्र|मजुरी|वेतन\s+भुगतान|पगार\s+वाटप)/u.test(
        text
      ),
  },
  {
    ruleId: "mpcb-consent-to-operate",
    matches: (text) =>
      /\b(?:mpcb|maharashtra\s+pollution\s+control\s+board|consent\s+to\s+operate|consent\s+to\s+establish|ecogateway)\b/i.test(
        text
      ) ||
      (/\b(?:pollution|effluent|emission)\b/i.test(text) &&
        /\b(?:consent|cto|cte|mpcb|factory|workshop|industrial|midc|category|red|orange|green|board|renewal|clearance)\b/i.test(
          text
        )) ||
      /(?:एमपीसीबी|प्रदूषण\s*(?:नियंत्रण|बोर्ड|मंडळ|सहमती|संमती|श्रेणी|नियम|मानक)|कंसेंट\s+टू\s+ऑपरेट|कन्सेंट\s+टू\s+ऑपरेट|संचालन\s+सहमति|संचालन\s+संमती|इकोगेटवे)/u.test(
        text
      ),
  },
  {
    ruleId: "gst-registration",
    matches: (text) =>
      /\b(?:gstr?(?:-?\d+[a-z]?)?|gstin|cgst|sgst|igst|goods\s+and\s+services\s+tax)\b/i.test(
        text
      ) ||
      /(?:जीएसटी|जीएसटीआर|माल\s+एवं\s+सेवा\s+कर|वस्तू\s+(?:व|आणि)\s+सेवा\s+कर)/u.test(
        text
      ),
  },
  {
    ruleId: "osh-establishment-reg",
    matches: (text) =>
      /\b(?:establishment\s+reg(?:istration)?|electronic\s+establishment|electronic\s+reg(?:istration)?|shram\s+suvidha|labour\s+identification\s+number|osh\s+code\s+section\s*3)\b/i.test(
        text
      ) ||
      (/\blin\b/i.test(text) &&
        /\b(?:shram|establishment|osh|labour|registration)\b/i.test(text)) ||
      /(?:इलेक्ट्रॉनिक\s+प्रतिष्ठान\s+पंजीकरण|इलेक्ट्रॉनिक\s+आस्थापना\s+नोंदणी|प्रतिष्ठान\s+पंजीकरण|आस्थापना\s+नोंदणी|श्रम\s+सुविधा)/u.test(
        text
      ),
  },
  {
    ruleId: "osh-contract-labour-licence",
    matches: (text) =>
      /\b(?:contract\s+(?:labour|worker)s?|clra|principal\s+employer|contractor\s+licen[cs]e|chapter\s+xi)\b/i.test(
        text
      ) ||
      /(?:ठेका\s*(?:कामगार|श्रमिक|मजदूर|नियम|लाइसेंस|परवाना)|कंत्राटी\s*(?:कामगार|श्रमिक|मजूर|नियम|परवाना)|ठेकेदार\s*(?:परवाना|लाइसेंस))/u.test(
        text
      ),
  },
  {
    ruleId: "creche-facility",
    matches: (text) =>
      /\b(?:cr[eè]che|maternity\s+benefit|nursing\s+breaks?|child\s*care\s+facility)\b/i.test(
        text
      ) ||
      (/\bsection\s+67\b/i.test(text) &&
        /\b(?:social\s+security|creche|crèche|child|maternity)\b/i.test(
          text
        )) ||
      /(?:पाळणाघर|क्रेच|शिशुगृह|पालनाघर|मातृत्व\s+लाभ)/u.test(text),
  },
  {
    ruleId: "grievance-redressal-committee",
    matches: (text) =>
      /\b(?:grievance\s+redressal(?:\s+committee)?|grc|industrial\s+relations\s+code|standing\s+orders?)\b/i.test(
        text
      ) ||
      /(?:शिकायत\s+निवारण\s+समिति|तक्रार\s+निवारण\s+समिती|औद्योगिक\s+संबंध\s+संहिता|जीआरसी)/u.test(
        text
      ),
  },
  {
    ruleId: "osh-factory-licence",
    matches: (text) =>
      /\b(?:factory\s+licen[cs]e|factories\s+act|dish\s+maharashtra|factory\s+layout\s+plan|osh\s+code\s+factory|20\/40\s+(?:worker|limit))\b/i.test(
        text
      ) ||
      (/\b(?:osh\s+code|safety\s+officer)\b/i.test(text) &&
        /\b(?:factory|factories|licence|license|layout|manufacturing|20\/40)\b/i.test(
          text
        )) ||
      /(?:कारखाना\s*(?:परवाना|लाइसेंस|अधिनियम)|फॅक्टरी\s*(?:परवाना|लायसन्स)|फैक्ट्री\s*लाइसेंस|कारखाना\s+लेआउट)/u.test(
        text
      ),
  },
  {
    ruleId: "maharashtra-profession-tax",
    matches: (text) =>
      /\b(?:profession(?:al)?\s+tax|ptec|ptrc|mahagst)\b/i.test(text) ||
      /(?:व्यवसाय\s+कर|प्रोफेशन\s+टॅक्स|पीटीईसी|पीटीआरसी|महाजीएसटी)/u.test(
        text
      ),
  },
  {
    ruleId: "maharashtra-labour-welfare-fund",
    matches: (text) =>
      /\b(?:mlwf|mlwb|maharashtra\s+labour\s+welfare|labour\s+welfare\s+fund|form\s+a-?1)\b/i.test(
        text
      ) ||
      /(?:श्रम\s+कल्याण\s+निधि|कामगार\s+कल्याण\s+निधी|एमएलडब्ल्यूएफ|फॉर्म\s*ए-?1|फ़ॉर्म\s*A-?1)/u.test(
        text
      ),
  },
  {
    ruleId: "posh-internal-committee",
    matches: (text) =>
      /\b(?:posh|sexual\s+harassment|internal\s+committee|she-?box)\b/i.test(
        text
      ) ||
      /(?:पोश|पीओएसएच|लैंगिक\s+छळ|यौन\s+उत्पीड़न|आंतरिक\s+समिति|अंतर्गत\s+समिती|शी-बॉक्स)/u.test(
        text
      ),
  },
  {
    ruleId: "udyam-msme-registration",
    matches: (text) =>
      /\b(?:udyam|treds|udyog\s+aadhaar)\b/i.test(text) ||
      /(?:उद्यम|ट्रेड्स|उद्योग\s+आधार)/u.test(text),
  },
];

/**
 * Performs deterministic multilingual (English, Hindi, Marathi) keyword fallback triage when Gemini is unavailable.
 *
 * @param text - Sanitized circular or notice text to scan for statutory keywords.
 * @param profile - Optional workshop profile used to calibrate `impactLevel` (`high` vs `medium`).
 * @returns Schema-valid `TriageResult` with `source: "keyword"` and trilingual summaries.
 */
export function keywordTriage(
  text: string,
  profile?: BusinessProfile
): TriageResult {
  const normalized = text.trim();
  const matchedRules: ComplianceRule[] = [];
  const seen = new Set<string>();

  if (normalized) {
    for (const entry of KEYWORD_RULE_MATCHERS) {
      if (entry.matches(normalized) && !seen.has(entry.ruleId)) {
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
