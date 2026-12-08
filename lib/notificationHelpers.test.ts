import { describe, expect, it } from "vitest";
import { evaluateCompliance } from "@/lib/complianceEngine";
import {
  buildAlertDigestPreview,
  computeOwnerAlerts,
  DEFAULT_NOTIFICATION_PREFS,
  generateComplianceIcs,
  resolveAlertRuleName,
} from "@/lib/notificationHelpers";
import { WORKSHOP_PRESETS } from "@/lib/rulesData";
import type {
  BusinessProfile,
  CircularAlertInput,
  ComplianceStatus,
  NotificationPreferences,
  SupportedLanguage,
} from "@/types/compliance";

const PRESET_A = WORKSHOP_PRESETS[0].profile; // 8 workers, 35L turnover
const PRESET_B = WORKSHOP_PRESETS[1].profile; // 22 workers, 200L turnover

describe("computeOwnerAlerts", () => {
  const refDate = new Date("2026-12-01T00:00:00Z");

  it("generates overdue and deadline alerts across 7, 15, and 30 day lead windows and ignores compliant rules", () => {
    const statusMap: Record<string, ComplianceStatus> = {
      "osh-establishment-reg": "overdue", // applicable to Preset B, deadline: null
      "code-on-wages": "compliant", // due 7th (6 days), compliant -> ignored
      "esic-registration": "pending", // due 15th (14 days)
      "epf-registration": "compliant", // due 15th, compliant -> ignored
      "gst-registration": "pending", // due 20th (19 days)
      // Also mark an exempt-for-Preset-A rule status in a later test; Preset B applies all of these
    };

    const evaluation = evaluateCompliance(PRESET_B, statusMap);
    const evaluatedRules = [...evaluation.applicable, ...evaluation.exempt];

    // 7-day lead window: only overdue osh-establishment-reg (no deadline within 7d pending)
    const alerts7 = computeOwnerAlerts(
      PRESET_B,
      evaluatedRules,
      [],
      { ...DEFAULT_NOTIFICATION_PREFS, leadDays: 7 },
      refDate
    );
    expect(alerts7.map((a) => [a.id, a.severity])).toEqual([
      ["overdue:osh-establishment-reg", "critical"],
    ]);

    // 15-day lead window: adds esic-registration (14 days -> medium)
    const alerts15 = computeOwnerAlerts(
      PRESET_B,
      evaluatedRules,
      [],
      { ...DEFAULT_NOTIFICATION_PREFS, leadDays: 15 },
      refDate
    );
    expect(alerts15.map((a) => [a.id, a.severity])).toEqual([
      ["overdue:osh-establishment-reg", "critical"],
      ["deadline:esic-registration", "medium"],
    ]);

    // 30-day lead window: adds gst-registration (19 days -> medium) and osh-factory-licence (Dec 31 = 30 days -> medium)
    const alerts30 = computeOwnerAlerts(
      PRESET_B,
      evaluatedRules,
      [],
      { ...DEFAULT_NOTIFICATION_PREFS, leadDays: 30 },
      refDate
    );
    expect(alerts30.map((a) => [a.id, a.severity])).toEqual([
      ["overdue:osh-establishment-reg", "critical"],
      ["deadline:esic-registration", "medium"],
      ["deadline:gst-registration", "medium"],
      ["deadline:osh-factory-licence", "medium"],
    ]);
  });

  it("marks deadlines <= 7 days as high severity, ignores exempt rules, and filters dismissedIds", () => {
    const statusMap: Record<string, ComplianceStatus> = {
      "code-on-wages": "pending", // due Dec 7 -> 6 days away (high)
      "gst-registration": "overdue", // EXEMPT for Preset A -> must NOT trigger alert
    };

    const evaluation = evaluateCompliance(PRESET_A, statusMap);
    const evaluatedRules = [...evaluation.applicable, ...evaluation.exempt];

    const alerts = computeOwnerAlerts(
      PRESET_A,
      evaluatedRules,
      [],
      { ...DEFAULT_NOTIFICATION_PREFS, leadDays: 7 },
      refDate
    );

    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toMatchObject({
      id: "deadline:code-on-wages",
      kind: "deadline",
      severity: "high",
      ruleId: "code-on-wages",
      daysUntilDue: 6,
    });

    const afterDismiss = computeOwnerAlerts(
      PRESET_A,
      evaluatedRules,
      [],
      {
        ...DEFAULT_NOTIFICATION_PREFS,
        leadDays: 7,
        dismissedIds: ["deadline:code-on-wages"],
      },
      refDate
    );
    expect(afterDismiss).toEqual([]);
  });

  it("generates circular impact alerts only when matchedApplicableRuleIds is non-empty and sorts by severity", () => {
    const evaluation = evaluateCompliance(PRESET_A, {
      "code-on-wages": "compliant",
    });
    const evaluatedRules = [...evaluation.applicable, ...evaluation.exempt];

    const circularInputs: CircularAlertInput[] = [
      {
        id: "circ-exempt",
        title: "GST Notice",
        impactLevel: "high",
        matchedApplicableRuleIds: [], // does NOT apply to workshop
        summary: { en: "Exempt", hi: "छूट", mr: "सूट" },
      },
      {
        id: "circ-medium",
        title: "MPCB CTO Reminder",
        impactLevel: "medium",
        matchedApplicableRuleIds: ["mpcb-consent-to-operate"],
        summary: {
          en: "Renew MPCB consent early.",
          hi: "MPCB सहमति का नवीनीकरण करें।",
          mr: "MPCB संमतीचे नूतनीकरण करा.",
        },
      },
      {
        id: "circ-high",
        title: "Wage Slip Enforcement",
        impactLevel: "high",
        matchedApplicableRuleIds: ["code-on-wages"],
        summary: {
          en: "Issue wage slips by the 7th.",
          hi: "7 तारीख तक वेतन पर्ची दें।",
          mr: "७ तारखेपर्यंत पगार स्लिप द्या.",
        },
      },
    ];

    const alerts = computeOwnerAlerts(
      PRESET_A,
      evaluatedRules,
      circularInputs,
      { ...DEFAULT_NOTIFICATION_PREFS, enableDeadlines: false },
      refDate
    );

    expect(alerts.map((a) => [a.id, a.severity])).toEqual([
      ["circular:circ-high", "critical"],
      ["circular:circ-medium", "high"],
    ]);

    const disabledCirculars = computeOwnerAlerts(
      PRESET_A,
      evaluatedRules,
      circularInputs,
      {
        ...DEFAULT_NOTIFICATION_PREFS,
        enableDeadlines: false,
        enableCirculars: false,
      } satisfies NotificationPreferences,
      refDate
    );
    expect(disabledCirculars).toEqual([]);

    const dismissedHighCircular = computeOwnerAlerts(
      PRESET_A,
      evaluatedRules,
      circularInputs,
      {
        ...DEFAULT_NOTIFICATION_PREFS,
        enableDeadlines: false,
        dismissedIds: ["circular:circ-high"],
      },
      refDate
    );
    expect(dismissedHighCircular.map((a) => a.id)).toEqual([
      "circular:circ-medium",
    ]);
  });

  it("drops stale circular alerts whose matchedApplicableRuleIds are exempt in the active workshop", () => {
    // Circular matched gst-registration & epf-registration when evaluated on Preset B,
    // then user switches to Preset A where both rules are exempt.
    const presetAEval = evaluateCompliance(PRESET_A, {});
    const presetAEvaluated = [...presetAEval.applicable, ...presetAEval.exempt];

    const staleFromPresetB: CircularAlertInput[] = [
      {
        id: "stale-gst-epf",
        title: "GST & EPF Update",
        impactLevel: "high",
        matchedApplicableRuleIds: ["gst-registration", "epf-registration"],
        summary: { en: "Applies at higher scale", hi: "सारांश", mr: "सारांश" },
      },
    ];

    const alerts = computeOwnerAlerts(
      PRESET_A,
      presetAEvaluated,
      staleFromPresetB,
      { ...DEFAULT_NOTIFICATION_PREFS, enableDeadlines: false },
      refDate
    );

    expect(alerts).toEqual([]);
  });
});

describe("generateComplianceIcs", () => {
  it("outputs valid RFC 5545 VCALENDAR with VEVENT and 3-day VALARM for applicable dated rules", () => {
    const customProfile: BusinessProfile = {
      ...PRESET_A,
      name: "Apex; Precision, Works",
      location: "Bhosari MIDC, Pune",
    };

    const evaluation = evaluateCompliance(customProfile, {});
    const evaluatedRules = [...evaluation.applicable, ...evaluation.exempt];
    const refDate = new Date("2026-12-01T10:30:00Z");

    const ics = generateComplianceIcs(customProfile, evaluatedRules, refDate);

    expect(ics).toContain("BEGIN:VCALENDAR\r\n");
    expect(ics).toContain("VERSION:2.0\r\n");
    expect(ics).toContain("END:VCALENDAR\r\n");
    expect(ics).toContain("BEGIN:VEVENT\r\n");
    expect(ics).toContain("END:VEVENT\r\n");
    expect(ics).toContain("BEGIN:VALARM\r\n");
    expect(ics).toContain("TRIGGER:-P3D\r\n");
    expect(ics).toContain("END:VALARM\r\n");

    // Preset A has 2 applicable rules with deadlines: code-on-wages (Dec 7) & MLWF (Jan 15)
    const eventCount = ics.match(/BEGIN:VEVENT/g)?.length ?? 0;
    expect(eventCount).toBe(2);
    expect(ics).toContain("DTSTART;VALUE=DATE:20261207");
    expect(ics).toContain("DTSTART;VALUE=DATE:20270115");

    // Exempt rules like gst-registration must not appear
    expect(ics).not.toContain("gst-registration");

    // Escaped special RFC 5545 punctuation in summary/location
    expect(ics).toContain("Apex\\; Precision\\, Works");
    expect(ics).toContain("Bhosari MIDC\\, Pune");
    expect(ics).toContain("Code on Wages & Wage Registers");
  });

  it("handles invalid referenceDate cleanly without throwing", () => {
    const evaluation = evaluateCompliance(PRESET_A, {});
    const ics = generateComplianceIcs(
      PRESET_A,
      [...evaluation.applicable, ...evaluation.exempt],
      new Date("invalid")
    );
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("END:VCALENDAR");
    expect(ics).not.toContain("BEGIN:VEVENT");

    // Non-ASCII / punctuation-only workshop name falls back to safe "workshop" UID token
    const symbolicProfile: BusinessProfile = {
      ...PRESET_A,
      name: "---",
    };
    const symbolicIcs = generateComplianceIcs(
      symbolicProfile,
      [...evaluation.applicable, ...evaluation.exempt],
      new Date("2026-12-01T10:30:00Z")
    );
    expect(symbolicIcs).toContain("-workshop@niyamsetu.ai");
  });
});

describe("buildAlertDigestPreview", () => {
  it("generates localized digests across en, hi, and mr including proprietor name and production preview note", () => {
    const customProfile: BusinessProfile = {
      ...PRESET_B,
      proprietorName: "Rajesh Patil",
      udyamNumber: "UDYAM-MH-26-0098765",
      alertContact: "+91 98220 11223",
    };

    const evaluation = evaluateCompliance(customProfile, {
      "osh-establishment-reg": "overdue",
      "code-on-wages": "pending",
    });
    const evaluatedRules = [...evaluation.applicable, ...evaluation.exempt];
    const alerts = computeOwnerAlerts(
      customProfile,
      evaluatedRules,
      [
        {
          id: "sample-wage-ceiling",
          title: "Wage Circular",
          impactLevel: "high",
          matchedApplicableRuleIds: ["code-on-wages"],
          summary: {
            en: "Align basic + DA to 50%.",
            hi: "मूल वेतन + DA 50% रखें।",
            mr: "मूळ वेतन + DA ५०% ठेवा.",
          },
        },
      ],
      DEFAULT_NOTIFICATION_PREFS,
      new Date("2026-12-01T00:00:00Z")
    );

    const languages: SupportedLanguage[] = ["en", "hi", "mr"];
    for (const lang of languages) {
      const digest = buildAlertDigestPreview(customProfile, alerts, lang);
      expect(digest.trim().length).toBeGreaterThan(80);
      expect(digest).toContain("Rajesh Patil");
      expect(digest).toContain(customProfile.name);
      expect(digest).toContain("UDYAM-MH-26-0098765");
      expect(digest).toContain("WhatsApp/Email");

      const emptyDigest = buildAlertDigestPreview(PRESET_A, [], lang);
      expect(emptyDigest).toContain(PRESET_A.name);
      expect(emptyDigest).toContain("WhatsApp/Email");
    }

    // Cover due-today (daysUntilDue === 0) and resolveAlertRuleName fallback
    const dueTodayAlerts = computeOwnerAlerts(
      PRESET_A,
      evaluatedRules,
      [],
      DEFAULT_NOTIFICATION_PREFS,
      new Date("2026-12-07T00:00:00Z")
    );
    expect(dueTodayAlerts.some((a) => a.daysUntilDue === 0)).toBe(true);
    for (const lang of languages) {
      const todayDigest = buildAlertDigestPreview(
        PRESET_A,
        dueTodayAlerts,
        lang
      );
      expect(todayDigest.length).toBeGreaterThan(50);
    }

    expect(
      resolveAlertRuleName(
        {
          id: "overdue:custom",
          kind: "overdue",
          severity: "critical",
          ruleId: "unknown-rule",
          ruleName: "Fallback Rule Name",
          titleKey: "overdue",
        },
        "en"
      )
    ).toBe("Fallback Rule Name");
    expect(
      resolveAlertRuleName(
        {
          id: "overdue:bare",
          kind: "overdue",
          severity: "critical",
          titleKey: "overdue",
        },
        "en"
      )
    ).toBe("");
  });
});
