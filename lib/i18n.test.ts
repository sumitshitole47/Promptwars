import { describe, expect, it } from "vitest";
import { evaluateCompliance } from "@/lib/complianceEngine";
import {
  formatDueDate,
  getLocalizedDistanceNote,
  getLocalizedPreset,
  getLocalizedRule,
  getLocalizedSampleCircular,
  getRuleTranslation,
  getUiCopy,
  localizeValidationError,
  RULE_TRANSLATIONS,
  SAMPLE_CIRCULAR_TRANSLATIONS,
  TRANSLATIONS,
  VALIDATION_ERROR_TRANSLATIONS,
} from "@/lib/i18n";
import {
  COMPLIANCE_RULES,
  SAMPLE_CIRCULARS,
  WORKSHOP_PRESETS,
} from "@/lib/rulesData";
import type { SupportedLanguage } from "@/types/compliance";

const LANGUAGES: SupportedLanguage[] = ["en", "hi", "mr"];

describe("i18n completeness and pure display helpers", () => {
  it("provides non-empty hi and mr translations for all compliance rules", () => {
    expect(COMPLIANCE_RULES).toHaveLength(14);

    for (const rule of COMPLIANCE_RULES) {
      const entry = RULE_TRANSLATIONS[rule.id];
      expect(entry, `Missing RULE_TRANSLATIONS entry for ${rule.id}`).toBeDefined();

      for (const lang of ["hi", "mr"] as const) {
        const copy = entry[lang];
        expect(copy.name.trim().length).toBeGreaterThan(0);
        expect(copy.plainExplanation.trim().length).toBeGreaterThan(0);
        expect(copy.documentType.trim().length).toBeGreaterThan(0);
        expect(copy.verifyNote.trim().length).toBeGreaterThan(0);
      }

      const enCopy = getLocalizedRule(rule, "en");
      expect(enCopy.name).toBe(rule.name);
      expect(enCopy.plainExplanation).toBe(rule.plainExplanation);
      expect(enCopy.documentType).toBe(rule.documentType);
      expect(enCopy.verifyNote).toBe(rule.verifyNote);
    }
  });

  it("provides non-empty hi and mr translations for all 5 sample circulars", () => {
    expect(SAMPLE_CIRCULARS).toHaveLength(5);

    for (const circular of SAMPLE_CIRCULARS) {
      const entry = SAMPLE_CIRCULAR_TRANSLATIONS[circular.id];
      expect(
        entry,
        `Missing SAMPLE_CIRCULAR_TRANSLATIONS entry for ${circular.id}`
      ).toBeDefined();

      for (const lang of ["hi", "mr"] as const) {
        const localized = getLocalizedSampleCircular(circular, lang);
        expect(localized.title.trim().length).toBeGreaterThan(0);
        expect(localized.body.trim().length).toBeGreaterThan(0);
        expect(localized.title).not.toBe(circular.title);
      }

      const enCircular = getLocalizedSampleCircular(circular, "en");
      expect(enCircular.title).toBe(circular.title);
      expect(enCircular.body).toBe(circular.body);
    }
  });

  it("provides localized preset labels and descriptions for all 3 presets", () => {
    for (const preset of WORKSHOP_PRESETS) {
      for (const lang of LANGUAGES) {
        const localized = getLocalizedPreset(preset, lang);
        expect(localized.label.trim().length).toBeGreaterThan(0);
        expect(localized.description.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("returns non-empty localized distance notes for applicable and exempt rules across presets", () => {
    for (const preset of WORKSHOP_PRESETS) {
      const evaluation = evaluateCompliance(preset.profile, {});
      const allEvaluated = [...evaluation.applicable, ...evaluation.exempt];
      expect(allEvaluated).toHaveLength(COMPLIANCE_RULES.length);

      for (const item of allEvaluated) {
        for (const lang of LANGUAGES) {
          const note = getLocalizedDistanceNote(item, preset.profile, lang);
          expect(note.trim().length).toBeGreaterThan(0);
          if (lang === "en") {
            expect(note).toBe(item.distanceNote);
          }
        }
      }
    }
  });

  it("formats due dates and validation errors cleanly across languages", () => {
    expect(formatDueDate("2026-12-15", "en")).toBe("15 Dec 2026");
    expect(formatDueDate("2026-12-15", "hi")).toContain("2026");
    expect(formatDueDate("2026-12-15", "mr")).toContain("2026");

    const sampleErr = "Circular text cannot be empty.";
    expect(localizeValidationError(sampleErr, "en")).toBe(sampleErr);
    expect(localizeValidationError(sampleErr, "hi")).not.toBe(sampleErr);
    expect(localizeValidationError(sampleErr, "mr")).not.toBe(sampleErr);

    // Assert every validation error string (including optional profile fields) translates to hi & mr
    const requiredValidationMessages = [
      ...Object.keys(VALIDATION_ERROR_TRANSLATIONS),
      "Proprietor name must be a string.",
      "Udyam / LIN number must be a string.",
      "Alert contact must be a string.",
    ];
    for (const msg of requiredValidationMessages) {
      expect(localizeValidationError(msg, "hi").trim().length).toBeGreaterThan(0);
      expect(localizeValidationError(msg, "hi")).not.toBe(msg);
      expect(localizeValidationError(msg, "mr").trim().length).toBeGreaterThan(0);
      expect(localizeValidationError(msg, "mr")).not.toBe(msg);
    }

    expect(formatDueDate("malformed", "en")).toBe("malformed");
    expect(formatDueDate("2026-13-01", "hi")).toBe("2026-13-01");

    expect(getUiCopy("hi")).toBe(TRANSLATIONS.hi);
    expect(getUiCopy("unknown" as SupportedLanguage)).toBe(TRANSLATIONS.en);

    const customRule = { ...COMPLIANCE_RULES[0], id: "unmapped-rule" };
    expect(getRuleTranslation(customRule, "hi").name).toBe(customRule.name);
    expect(getLocalizedRule(customRule, "mr").name).toBe(customRule.name);

    for (const lang of LANGUAGES) {
      expect(TRANSLATIONS[lang].modal.checklistTitle.trim().length).toBeGreaterThan(0);
      expect(TRANSLATIONS[lang].circulars.customResultTitle.trim().length).toBeGreaterThan(0);

      // Phase 4.5 translation coverage: Threshold Radar, Action Plan Export, and Glass-Box Brief
      const { simulator, dashboard, circulars } = TRANSLATIONS[lang];
      expect(simulator.radarTitle.trim().length).toBeGreaterThan(0);
      expect(simulator.radarSubtitle.trim().length).toBeGreaterThan(0);
      expect(simulator.radarSimulateButton.trim().length).toBeGreaterThan(0);
      expect(simulator.radarAllCrossedTitle.trim().length).toBeGreaterThan(0);
      expect(simulator.radarAllCrossedBody.trim().length).toBeGreaterThan(0);
      expect(simulator.radarTriggersLabel.trim().length).toBeGreaterThan(0);

      expect(dashboard.verifiedPrefix.trim().length).toBeGreaterThan(0);
      expect(dashboard.verifiedSecondaryPrefix.trim().length).toBeGreaterThan(0);
      expect(dashboard.actionPlanButton.trim().length).toBeGreaterThan(0);
      expect(dashboard.actionPlanTitle.trim().length).toBeGreaterThan(0);
      expect(dashboard.actionPlanSubtitle.trim().length).toBeGreaterThan(0);
      expect(dashboard.actionPlanCopy.trim().length).toBeGreaterThan(0);
      expect(dashboard.actionPlanCopied.trim().length).toBeGreaterThan(0);
      expect(dashboard.actionPlanDownload.trim().length).toBeGreaterThan(0);
      expect(dashboard.actionPlanDisclaimer.trim().length).toBeGreaterThan(0);
      expect(dashboard.actionPlanReportHeader.trim().length).toBeGreaterThan(0);

      expect(circulars.briefTitle.trim().length).toBeGreaterThan(0);
      expect(circulars.briefFitLabel.trim().length).toBeGreaterThan(0);
      expect(circulars.briefFitStatuses["direct-match"].trim().length).toBeGreaterThan(0);
      expect(circulars.briefFitStatuses["threshold-watch"].trim().length).toBeGreaterThan(0);
      expect(circulars.briefFitStatuses["not-applicable"].trim().length).toBeGreaterThan(0);
      expect(circulars.briefDriversLabel.trim().length).toBeGreaterThan(0);
      expect(circulars.briefBreakdownLabel.trim().length).toBeGreaterThan(0);
      expect(circulars.briefFirstStepLabel.trim().length).toBeGreaterThan(0);
      expect(circulars.briefFirstSteps["draft-and-verify"].trim().length).toBeGreaterThan(0);
      expect(circulars.briefFirstSteps["monitor-threshold"].trim().length).toBeGreaterThan(0);
      expect(circulars.briefFirstSteps["no-action-ca-check"].trim().length).toBeGreaterThan(0);
      expect(circulars.briefCaLabel.trim().length).toBeGreaterThan(0);
      expect(circulars.briefCaRecommended.trim().length).toBeGreaterThan(0);
      expect(circulars.briefCaOptional.trim().length).toBeGreaterThan(0);
      expect(Object.keys(circulars.briefDriverLabels)).toHaveLength(9);
      for (const label of Object.values(circulars.briefDriverLabels)) {
        expect(label.trim().length).toBeGreaterThan(0);
      }

      // Phase 6 translation coverage: My Custom Workshop & Owner Notification Center
      const { profile, notifications } = TRANSLATIONS[lang];
      expect(profile.customCardTitle.trim().length).toBeGreaterThan(0);
      expect(profile.customCardDescription.trim().length).toBeGreaterThan(0);
      expect(profile.customCardCta.trim().length).toBeGreaterThan(0);
      expect(profile.startFresh.trim().length).toBeGreaterThan(0);
      expect(profile.customizeActivePreset.trim().length).toBeGreaterThan(0);
      expect(profile.sectionA.trim().length).toBeGreaterThan(0);
      expect(profile.sectionB.trim().length).toBeGreaterThan(0);
      expect(profile.sectionC.trim().length).toBeGreaterThan(0);
      expect(profile.optionalBadge.trim().length).toBeGreaterThan(0);
      expect(profile.fields.proprietorName.trim().length).toBeGreaterThan(0);
      expect(profile.fields.udyamNumber.trim().length).toBeGreaterThan(0);
      expect(profile.fields.alertContact.trim().length).toBeGreaterThan(0);
      expect(profile.hints.proprietorName.trim().length).toBeGreaterThan(0);
      expect(profile.hints.udyamNumber.trim().length).toBeGreaterThan(0);
      expect(profile.hints.alertContact.trim().length).toBeGreaterThan(0);
      expect(dashboard.actionPlanProprietorLabel.trim().length).toBeGreaterThan(0);
      expect(dashboard.actionPlanUdyamLabel.trim().length).toBeGreaterThan(0);

      expect(notifications.bellLabel.trim().length).toBeGreaterThan(0);
      expect(notifications.bellAriaLabel.trim().length).toBeGreaterThan(0);
      expect(notifications.title.trim().length).toBeGreaterThan(0);
      expect(notifications.subtitle.trim().length).toBeGreaterThan(0);
      expect(notifications.close.trim().length).toBeGreaterThan(0);
      expect(notifications.liveAlertsTitle.trim().length).toBeGreaterThan(0);
      expect(notifications.restoreDismissed.trim().length).toBeGreaterThan(0);
      expect(notifications.dismiss.trim().length).toBeGreaterThan(0);
      expect(notifications.emptyAlertsTitle.trim().length).toBeGreaterThan(0);
      expect(notifications.emptyAlertsBody.trim().length).toBeGreaterThan(0);
      expect(notifications.actionsTitle.trim().length).toBeGreaterThan(0);
      expect(notifications.downloadIcs.trim().length).toBeGreaterThan(0);
      expect(notifications.icsDownloaded.trim().length).toBeGreaterThan(0);
      expect(notifications.icsEmpty.trim().length).toBeGreaterThan(0);
      expect(notifications.sendTestAlert.trim().length).toBeGreaterThan(0);
      expect(notifications.browserAlertSent.trim().length).toBeGreaterThan(0);
      expect(notifications.browserAlertBlocked.trim().length).toBeGreaterThan(0);
      expect(notifications.browserAlertUnsupported.trim().length).toBeGreaterThan(0);
      expect(notifications.prefsTitle.trim().length).toBeGreaterThan(0);
      expect(notifications.enableDeadlines.trim().length).toBeGreaterThan(0);
      expect(notifications.enableCirculars.trim().length).toBeGreaterThan(0);
      expect(notifications.leadWindowLabel.trim().length).toBeGreaterThan(0);
      expect(notifications.channelLabel.trim().length).toBeGreaterThan(0);
      expect(notifications.previewBadge.trim().length).toBeGreaterThan(0);
      expect(notifications.digestTitle.trim().length).toBeGreaterThan(0);
      expect(notifications.copyDigest.trim().length).toBeGreaterThan(0);
      expect(notifications.copied.trim().length).toBeGreaterThan(0);
      expect(notifications.digestPreviewDisclaimer.trim().length).toBeGreaterThan(0);
      for (const label of Object.values(notifications.severityLabels)) {
        expect(label.trim().length).toBeGreaterThan(0);
      }
      for (const label of Object.values(notifications.alertKindLabels)) {
        expect(label.trim().length).toBeGreaterThan(0);
      }
      for (const label of Object.values(notifications.leadDaysOptions)) {
        expect(label.trim().length).toBeGreaterThan(0);
      }
      for (const label of Object.values(notifications.channelOptions)) {
        expect(label.trim().length).toBeGreaterThan(0);
      }

      // Phase 7 translation coverage: UX polish & accessibility keys
      expect(TRANSLATIONS[lang].header.skipToMain.trim().length).toBeGreaterThan(0);
      expect(profile.applyAndViewDashboard.trim().length).toBeGreaterThan(0);
      expect(dashboard.pendingScoreHint.trim().length).toBeGreaterThan(0);
      expect(dashboard.dateUnverified.trim().length).toBeGreaterThan(0);
      expect(dashboard.shareWhatsApp.trim().length).toBeGreaterThan(0);
      expect(notifications.shareWhatsApp.trim().length).toBeGreaterThan(0);
    }
  });

  it("localizes edge threshold distance notes across white, non-power, hazardous, contract, and turnover variants", () => {
    const edgeProfile = {
      ...WORKSHOP_PRESETS[0].profile,
      workers: 1,
      contractWorkers: 50,
      femaleWorkers: 0,
      usesPower: false,
      isHazardous: true,
      annualTurnoverLakhs: 40,
      pollutionCategory: "white" as const,
    };

    const gteTurnoverRule = {
      ...COMPLIANCE_RULES.find((r) => r.id === "gst-registration")!,
      id: "custom-gte-turnover",
      trigger: { metric: "turnoverLakhs" as const, min: 50, operator: "gte" as const },
    };

    const evalEdge = evaluateCompliance(edgeProfile, {}, [
      ...COMPLIANCE_RULES,
      gteTurnoverRule,
    ]);
    const allEdge = [...evalEdge.applicable, ...evalEdge.exempt];

    for (const item of allEdge) {
      for (const lang of LANGUAGES) {
        const note = getLocalizedDistanceNote(item, edgeProfile, lang);
        expect(note.trim().length).toBeGreaterThan(0);
      }
    }

    // Non-power 40+ applicable factory licence & POSH with 0 female workers
    const nonPower40 = {
      ...edgeProfile,
      workers: 40,
      contractWorkers: 10,
      femaleWorkers: 0,
      annualTurnoverLakhs: 60,
    };
    const eval40 = evaluateCompliance(nonPower40, {}, [
      ...COMPLIANCE_RULES,
      gteTurnoverRule,
    ]);
    for (const item of [...eval40.applicable, ...eval40.exempt]) {
      for (const lang of ["hi", "mr"] as const) {
        expect(getLocalizedDistanceNote(item, nonPower40, lang).length).toBeGreaterThan(0);
      }
    }
  });
});
