import { describe, expect, it } from "vitest";
import { evaluateCompliance } from "@/lib/complianceEngine";
import {
  buildCircularImpactBrief,
  buildReadinessActionPlan,
  computeThresholdRadar,
} from "@/lib/insightHelpers";
import { COMPLIANCE_RULES, WORKSHOP_PRESETS } from "@/lib/rulesData";
import type {
  BusinessProfile,
  ComplianceRule,
  ComplianceStatus,
  SupportedLanguage,
  TriageResult,
} from "@/types/compliance";

const PRESET_A = WORKSHOP_PRESETS[0].profile; // 8 workers, 35L turnover, power, non-hazardous
const PRESET_B = WORKSHOP_PRESETS[1].profile; // 22 workers, 200L turnover
const PRESET_C = WORKSHOP_PRESETS[2].profile; // 48 workers, 600L turnover

describe("computeThresholdRadar", () => {
  it("computes exact positive deltas and grouped cliffs for Preset A", () => {
    const cliffs = computeThresholdRadar(PRESET_A, COMPLIANCE_RULES);

    expect(cliffs).toHaveLength(4);

    // Smallest relative distance first: turnover 35 -> 40 (5/35 = 14.3%), workers 8 -> 10 (2/8 = 25%), 8 -> 20 (12/8 = 150%), 8 -> 50 (42/8 = 525%)
    expect(cliffs[0]).toEqual({
      metric: "turnoverLakhs",
      currentValue: 35,
      targetValue: 40,
      delta: 5,
      ruleIds: ["gst-registration"],
    });

    expect(cliffs[1]).toEqual({
      metric: "workers",
      currentValue: 8,
      targetValue: 10,
      delta: 2,
      ruleIds: [
        "osh-establishment-reg",
        "esic-registration",
        "posh-internal-committee",
      ],
    });

    expect(cliffs[2]).toEqual({
      metric: "workers",
      currentValue: 8,
      targetValue: 20,
      delta: 12,
      ruleIds: [
        "osh-factory-licence",
        "epf-registration",
        "grievance-redressal-committee",
      ],
    });

    expect(cliffs[3]).toEqual({
      metric: "workers",
      currentValue: 8,
      targetValue: 50,
      delta: 42,
      ruleIds: ["creche-facility"],
    });
  });

  it("excludes already-triggered rules including hazardous ESIC and respects non-power factory threshold", () => {
    const nonPowerHazardous: BusinessProfile = {
      ...PRESET_A,
      workers: 8,
      usesPower: false,
      isHazardous: true,
    };

    const cliffs = computeThresholdRadar(nonPowerHazardous, COMPLIANCE_RULES);

    const workers10 = cliffs.find(
      (c) => c.metric === "workers" && c.targetValue === 10
    );
    expect(workers10?.ruleIds).toEqual([
      "osh-establishment-reg",
      "posh-internal-committee",
    ]);
    // esic-registration already applies because isHazardous = true
    expect(
      cliffs.some((c) => c.ruleIds.includes("esic-registration"))
    ).toBe(false);

    const workers20 = cliffs.find(
      (c) => c.metric === "workers" && c.targetValue === 20
    );
    expect(workers20?.ruleIds).toEqual([
      "epf-registration",
      "grievance-redressal-committee",
    ]);

    const workers40 = cliffs.find(
      (c) => c.metric === "workers" && c.targetValue === 40
    );
    expect(workers40).toEqual({
      metric: "workers",
      currentValue: 8,
      targetValue: 40,
      delta: 32,
      ruleIds: ["osh-factory-licence"],
    });
  });

  it("handles exact boundary on strict >40L turnover rule with positive delta", () => {
    const atForty: BusinessProfile = {
      ...PRESET_A,
      annualTurnoverLakhs: 40,
    };
    const cliffs = computeThresholdRadar(atForty, COMPLIANCE_RULES);
    const gstCliff = cliffs.find((c) =>
      c.ruleIds.includes("gst-registration")
    );
    expect(gstCliff).toEqual({
      metric: "turnoverLakhs",
      currentValue: 40,
      targetValue: 41,
      delta: 1,
      ruleIds: ["gst-registration"],
    });
  });

  it("surfaces +2 workers (48 -> 50) cliff for Preset C and returns empty cliffs when all numeric thresholds are crossed", () => {
    const presetCCliffs = computeThresholdRadar(PRESET_C, COMPLIANCE_RULES);
    expect(presetCCliffs).toEqual([
      {
        metric: "workers",
        currentValue: 48,
        targetValue: 50,
        delta: 2,
        ruleIds: ["creche-facility"],
      },
    ]);

    const presetBCliffs = computeThresholdRadar(PRESET_B, COMPLIANCE_RULES);
    expect(presetBCliffs.map((c) => c.ruleIds)).toEqual([
      ["creche-facility"],
      ["osh-contract-labour-licence"],
    ]);

    const fullyScaled: BusinessProfile = {
      ...PRESET_C,
      workers: 60,
      contractWorkers: 60,
      annualTurnoverLakhs: 600,
    };
    expect(computeThresholdRadar(fullyScaled, COMPLIANCE_RULES)).toEqual([]);
  });

  it("limits output to at most 4 upcoming cliffs", () => {
    const tinyShop: BusinessProfile = {
      ...PRESET_A,
      workers: 0,
      annualTurnoverLakhs: 10,
    };
    const extraContractRule: ComplianceRule = {
      ...COMPLIANCE_RULES[0],
      id: "test-contract-rule",
      trigger: { metric: "contractWorkers", min: 5 },
    };
    const cliffs = computeThresholdRadar(tinyShop, [
      ...COMPLIANCE_RULES,
      extraContractRule,
    ]);
    expect(cliffs).toHaveLength(4);
  });
});

describe("buildReadinessActionPlan", () => {
  it("groups overdue, pending, and compliant applicable rules and localizes plainText with CA disclaimer", () => {
    const statusMap: Record<string, ComplianceStatus> = {
      "code-on-wages": "overdue",
      "maharashtra-profession-tax": "compliant",
      "udyam-msme-registration": "pending",
      "mpcb-consent-to-operate": "overdue",
      // Exempt rule status must not leak into applicable counts
      "gst-registration": "overdue",
    };

    const evaluation = evaluateCompliance(PRESET_A, statusMap);
    const evaluatedRules = [...evaluation.applicable, ...evaluation.exempt];
    const cliffs = computeThresholdRadar(PRESET_A, COMPLIANCE_RULES);

    const languages: SupportedLanguage[] = ["en", "hi", "mr"];
    for (const lang of languages) {
      const plan = buildReadinessActionPlan(
        PRESET_A,
        evaluatedRules,
        cliffs,
        lang
      );

      expect(plan.overdue.map((i) => i.rule.id)).toEqual([
        "code-on-wages",
        "mpcb-consent-to-operate",
      ]);
      expect(plan.pending.map((i) => i.rule.id)).toEqual([
        "maharashtra-labour-welfare-fund",
        "udyam-msme-registration",
      ]);
      expect(plan.compliant.map((i) => i.rule.id)).toEqual([
        "maharashtra-profession-tax",
      ]);

      // Preset A has 5 applicable rules, all of which are currently marked needs-check
      expect(plan.verifiedCount).toBe(0);
      expect(plan.needsCheckCount).toBe(5);

      expect(plan.plainText).toContain(PRESET_A.name);
      expect(plan.plainText).toContain(PRESET_A.location);
      expect(plan.plainText).toContain("CA/");
      expect(plan.plainText).toContain("gst-registration".includes("gst") ? "GST" : "");
      expect(plan.plainText.length).toBeGreaterThan(200);
    }
  });

  it("counts verified vs needs-check applicable rules for Preset B", () => {
    const evaluation = evaluateCompliance(PRESET_B, {});
    const plan = buildReadinessActionPlan(
      PRESET_B,
      [...evaluation.applicable, ...evaluation.exempt],
      [],
      "en"
    );

    expect(plan.verifiedCount).toBe(5);
    expect(plan.needsCheckCount).toBe(7);
    expect(plan.plainText).toContain(
      "Verify with a CA/legal advisor before filing."
    );
  });

  it("formats singular worker/contract cliffs, proprietor/udyam metadata, and empty buckets", () => {
    const profileWithMeta: BusinessProfile = {
      ...PRESET_A,
      workers: 9,
      contractWorkers: 49,
      proprietorName: "Vikram Shinde",
      udyamNumber: "UDYAM-MH-26-0011999",
    };

    const evalAllCompliant = evaluateCompliance(
      profileWithMeta,
      Object.fromEntries(COMPLIANCE_RULES.map((r) => [r.id, "compliant" as const]))
    );
    const cliffs = computeThresholdRadar(profileWithMeta, COMPLIANCE_RULES);

    const plan = buildReadinessActionPlan(
      profileWithMeta,
      [...evalAllCompliant.applicable, ...evalAllCompliant.exempt],
      cliffs,
      "en"
    );

    expect(plan.overdue).toHaveLength(0);
    expect(plan.pending).toHaveLength(0);
    expect(plan.plainText).toContain("Vikram Shinde");
    expect(plan.plainText).toContain("UDYAM-MH-26-0011999");
    expect(plan.plainText).toContain("+1 worker");
    expect(plan.plainText).toContain("+1 contract worker");
    expect(plan.plainText).toContain("No rules marked overdue.");
    expect(plan.plainText).toContain("No pending rules.");
  });
});

describe("buildCircularImpactBrief", () => {
  const presetAEvaluation = evaluateCompliance(PRESET_A, {});
  const presetARules = [
    ...presetAEvaluation.applicable,
    ...presetAEvaluation.exempt,
  ];

  it("returns direct-match when at least one affected rule applies to the workshop", () => {
    const triage: TriageResult = {
      impactLevel: "high",
      affectedRuleIds: ["code-on-wages", "epf-registration"],
      summary: { en: "Summary", hi: "सारांश", mr: "सारांश" },
      source: "precomputed",
    };

    const brief = buildCircularImpactBrief(triage, PRESET_A, presetARules);

    expect(brief.applicabilityStatus).toBe("direct-match");
    expect(brief.matchedApplicableCount).toBe(1);
    expect(brief.matchedExemptCount).toBe(1);
    expect(brief.firstStepKey).toBe("draft-and-verify");
    expect(brief.caReviewNeeded).toBe(true);
    expect(brief.profileDrivers).toEqual([{ key: "workers", value: 8 }]);
  });

  it("returns threshold-watch when matched rules are all currently exempt", () => {
    const triage: TriageResult = {
      impactLevel: "medium",
      affectedRuleIds: ["gst-registration"],
      summary: { en: "Summary", hi: "सारांश", mr: "सारांश" },
      source: "precomputed",
    };

    const brief = buildCircularImpactBrief(triage, PRESET_A, presetARules);

    expect(brief.applicabilityStatus).toBe("threshold-watch");
    expect(brief.matchedApplicableCount).toBe(0);
    expect(brief.matchedExemptCount).toBe(1);
    expect(brief.firstStepKey).toBe("monitor-threshold");
    expect(brief.caReviewNeeded).toBe(true); // gst-registration is needs-check
    expect(brief.profileDrivers).toEqual([
      { key: "turnoverLakhs", value: 35 },
    ]);
  });

  it("sets caReviewNeeded to false for medium impact when all matched rules are verified", () => {
    const triage: TriageResult = {
      impactLevel: "medium",
      affectedRuleIds: ["osh-factory-licence"],
      summary: { en: "Summary", hi: "सारांश", mr: "सारांश" },
      source: "keyword",
    };

    const brief = buildCircularImpactBrief(triage, PRESET_A, presetARules);

    expect(brief.applicabilityStatus).toBe("threshold-watch");
    expect(brief.caReviewNeeded).toBe(false);
    expect(brief.profileDrivers).toEqual([
      { key: "workers", value: 8 },
      { key: "usesPower", value: true },
    ]);
  });

  it("returns not-applicable with workshop scope drivers when no rules match", () => {
    const triage: TriageResult = {
      impactLevel: "none",
      affectedRuleIds: [],
      summary: { en: "None", hi: "कोई नहीं", mr: "नाही" },
      source: "keyword",
    };

    const brief = buildCircularImpactBrief(triage, PRESET_A, presetARules);

    expect(brief.applicabilityStatus).toBe("not-applicable");
    expect(brief.matchedApplicableCount).toBe(0);
    expect(brief.matchedExemptCount).toBe(0);
    expect(brief.firstStepKey).toBe("no-action-ca-check");
    expect(brief.caReviewNeeded).toBe(false);
    expect(brief.profileDrivers).toEqual([
      { key: "location", value: PRESET_A.location },
      { key: "sector", value: PRESET_A.sector },
      { key: "workers", value: PRESET_A.workers },
    ]);
  });

  it("extracts femaleWorkers, contractWorkers, pollutionCategory, and always drivers accurately", () => {
    const fullTriage: TriageResult = {
      impactLevel: "high",
      affectedRuleIds: [
        "grievance-redressal-committee",
        "osh-contract-labour-licence",
        "mpcb-consent-to-operate",
        "maharashtra-profession-tax",
      ],
      summary: { en: "All drivers", hi: "सभी कारक", mr: "सर्व घटक" },
      source: "ai",
    };

    const brief = buildCircularImpactBrief(fullTriage, PRESET_A, presetARules);
    expect(brief.profileDrivers).toEqual(
      expect.arrayContaining([
        { key: "workers", value: PRESET_A.workers },
        { key: "femaleWorkers", value: PRESET_A.femaleWorkers },
        { key: "contractWorkers", value: PRESET_A.contractWorkers },
        { key: "pollutionCategory", value: PRESET_A.pollutionCategory },
        { key: "location", value: PRESET_A.location },
      ])
    );
  });
});
