import { describe, expect, it } from "vitest";
import { evaluateCompliance } from "@/lib/complianceEngine";
import {
  formatDueDate,
  getLocalizedDistanceNote,
  getLocalizedPreset,
  getLocalizedRule,
  getLocalizedSampleCircular,
  localizeValidationError,
  RULE_TRANSLATIONS,
  SAMPLE_CIRCULAR_TRANSLATIONS,
  TRANSLATIONS,
} from "@/lib/i18n";
import {
  COMPLIANCE_RULES,
  SAMPLE_CIRCULARS,
  WORKSHOP_PRESETS,
} from "@/lib/rulesData";
import type { SupportedLanguage } from "@/types/compliance";

const LANGUAGES: SupportedLanguage[] = ["en", "hi", "mr"];

describe("i18n completeness and pure display helpers", () => {
  it("provides non-empty hi and mr translations for all 12 compliance rules", () => {
    expect(COMPLIANCE_RULES).toHaveLength(12);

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
      expect(allEvaluated).toHaveLength(12);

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
    }
  });
});
