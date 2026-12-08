import {
  PRESET_TRANSLATIONS,
  SAMPLE_CIRCULAR_TRANSLATIONS,
  type LocalizedCircularCopy,
} from "@/lib/locales/content";
import { RULE_TRANSLATIONS, type LocalizedRuleCopy } from "@/lib/locales/rules";
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  VALIDATION_ERROR_TRANSLATIONS,
  type TranslationBundle,
} from "@/lib/locales/ui";
import type {
  BusinessProfile,
  CircularNotification,
  ComplianceRule,
  EvaluatedRule,
  SupportedLanguage,
  WorkshopPreset,
} from "@/types/compliance";

export {
  LANGUAGE_OPTIONS,
  PRESET_TRANSLATIONS,
  RULE_TRANSLATIONS,
  SAMPLE_CIRCULAR_TRANSLATIONS,
  TRANSLATIONS,
  VALIDATION_ERROR_TRANSLATIONS,
};
export type { LocalizedCircularCopy, LocalizedRuleCopy, TranslationBundle };

const MONTH_ABBR: Record<SupportedLanguage, string[]> = {
  en: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
  hi: [
    "जन",
    "फ़र",
    "मार्च",
    "अप्रैल",
    "मई",
    "जून",
    "जुला",
    "अग",
    "सित",
    "अक्तू",
    "नव",
    "दिस",
  ],
  mr: [
    "जाने",
    "फेब्रु",
    "मार्च",
    "एप्रिल",
    "मे",
    "जून",
    "जुलै",
    "ऑग",
    "सप्टें",
    "ऑक्टो",
    "नोव्हें",
    "डिसें",
  ],
};

/**
 * Returns the complete UI copy bundle for the requested language, falling back to English.
 *
 * @param lang - Target UI language (`en`, `hi`, or `mr`).
 * @returns Localized UI translation bundle.
 */
export function getUiCopy(lang: SupportedLanguage): TranslationBundle {
  return TRANSLATIONS[lang] ?? TRANSLATIONS.en;
}

/**
 * Returns localized statutory rule copy (`name`, `plainExplanation`, `documentType`, `verifyNote`).
 *
 * @param rule - Base English `ComplianceRule` entry.
 * @param lang - Requested UI language (`en`, `hi`, or `mr`).
 * @returns Localized rule copy object.
 */
export function getRuleTranslation(
  rule: ComplianceRule,
  lang: SupportedLanguage
): LocalizedRuleCopy {
  if (lang !== "en") {
    const entry = RULE_TRANSLATIONS[rule.id]?.[lang];
    if (entry) {
      return entry;
    }
  }
  return {
    name: rule.name,
    plainExplanation: rule.plainExplanation,
    documentType: rule.documentType,
    verifyNote: rule.verifyNote,
  };
}

/**
 * Backwards-compatible alias for `getRuleTranslation` used across dashboard and export helpers.
 *
 * @param rule - Base English `ComplianceRule` entry.
 * @param lang - Requested UI language (`en`, `hi`, or `mr`).
 * @returns Localized rule copy object.
 */
export function getLocalizedRule(
  rule: ComplianceRule,
  lang: SupportedLanguage
): LocalizedRuleCopy {
  return getRuleTranslation(rule, lang);
}

/**
 * Translates an evaluated rule's threshold distance note into English, Hindi, or Marathi.
 *
 * @param evaluated - Evaluated rule record with English `distanceNote`.
 * @param profile - Active workshop profile providing current worker/turnover counts.
 * @param lang - Requested UI language (`en`, `hi`, or `mr`).
 * @returns Localized human-readable applicability/threshold distance note.
 */
export function getLocalizedDistanceNote(
  evaluated: EvaluatedRule,
  profile: BusinessProfile,
  lang: SupportedLanguage
): string {
  if (lang === "en") {
    return evaluated.distanceNote;
  }

  const { rule, applies } = evaluated;
  const { trigger } = rule;
  const isHi = lang === "hi";

  if (trigger.metric === "always") {
    return isHi
      ? "महाराष्ट्र की सभी कार्यशालाओं पर लागू"
      : "महाराष्ट्रातील सर्व कारखान्यांसाठी लागू";
  }

  if (trigger.metric === "workers") {
    const threshold =
      !profile.usesPower && trigger.minIfNoPower !== undefined
        ? trigger.minIfNoPower
        : trigger.min;

    const powerSuffix =
      !profile.usesPower && trigger.minIfNoPower !== undefined
        ? isHi
          ? " (बिना बिजली)"
          : " (विजेविना)"
        : profile.usesPower && trigger.minIfNoPower !== undefined
          ? isHi
            ? " (बिजली सहित)"
            : " (वीज वापरासह)"
          : "";

    if (applies) {
      if (
        trigger.orHazardous &&
        profile.isHazardous &&
        profile.workers < threshold
      ) {
        return isHi
          ? "तत्काल लागू (खतरनाक प्रक्रिया)"
          : "तात्काळ लागू (धोकादायक प्रक्रिया)";
      }
      if (rule.id === "posh-internal-committee" && profile.femaleWorkers > 0) {
        return isHi
          ? `लागू (${profile.workers} कर्मचारी >= ${threshold}; ${profile.femaleWorkers} महिला कर्मचारियों के साथ प्राथमिकता)`
          : `लागू (${profile.workers} कामगार >= ${threshold}; ${profile.femaleWorkers} महिला कामगारांमुळे प्राधान्य)`;
      }
      return isHi
        ? `लागू (${profile.workers} कर्मचारी >= ${threshold}${powerSuffix})`
        : `लागू (${profile.workers} कामगार >= ${threshold}${powerSuffix})`;
    }

    const remaining = Math.max(1, threshold - profile.workers);
    const hazardousNote = trigger.orHazardous
      ? isHi
        ? " या खतरनाक प्रक्रिया पर"
        : " किंवा धोकादायक प्रक्रियेवर"
      : "";
    return isHi
      ? `${threshold} कर्मचारियों${powerSuffix}${hazardousNote} लागू होता है (आपके पास ${profile.workers} हैं — ${remaining} और जुड़ने पर लागू होगा)`
      : `${threshold} कामगारांवर${powerSuffix}${hazardousNote} लागू होते (सध्या ${profile.workers} आहेत — आणखी ${remaining} वाढल्यास लागू होईल)`;
  }

  if (trigger.metric === "contractWorkers") {
    if (applies) {
      return isHi
        ? `लागू (${profile.contractWorkers} ठेका कर्मचारी >= ${trigger.min})`
        : `लागू (${profile.contractWorkers} कंत्राटी कामगार >= ${trigger.min})`;
    }
    const remaining = Math.max(1, trigger.min - profile.contractWorkers);
    return isHi
      ? `${trigger.min} ठेका कर्मचारियों पर लागू होता है (आपके पास ${profile.contractWorkers} हैं — ${remaining} और पर लागू होगा)`
      : `${trigger.min} कंत्राटी कामगारांवर लागू होते (सध्या ${profile.contractWorkers} आहेत — आणखी ${remaining} वाढल्यास लागू होईल)`;
  }

  if (trigger.metric === "turnoverLakhs") {
    const isStrictGt = trigger.operator === "gt";
    if (applies) {
      const symbol = isStrictGt ? ">" : ">=";
      return isHi
        ? `लागू (टर्नओवर ₹${profile.annualTurnoverLakhs} लाख ${symbol} ₹${trigger.min} लाख)`
        : `लागू (उलाढाल ₹${profile.annualTurnoverLakhs} लाख ${symbol} ₹${trigger.min} लाख)`;
    }
    if (isStrictGt) {
      const gap = Math.max(0, trigger.min - profile.annualTurnoverLakhs);
      if (gap === 0) {
        return isHi
          ? `₹${trigger.min} लाख से अधिक टर्नओवर पर लागू होता है (आप ₹${profile.annualTurnoverLakhs} लाख पर हैं — थोड़ा भी बढ़ने पर लागू होगा)`
          : `₹${trigger.min} लाखांपेक्षा जास्त उलाढालीवर लागू होते (तुम्ही ₹${profile.annualTurnoverLakhs} लाखांवर आहात — किंचित वाढल्यास लागू होईल)`;
      }
      return isHi
        ? `₹${trigger.min} लाख से अधिक टर्नओवर पर लागू होता है (आप ₹${profile.annualTurnoverLakhs} लाख पर हैं — ₹${gap} लाख+ बढ़ने पर लागू होगा)`
        : `₹${trigger.min} लाखांपेक्षा जास्त उलाढालीवर लागू होते (तुम्ही ₹${profile.annualTurnoverLakhs} लाखांवर आहात — ₹${gap} लाख+ वाढल्यास लागू होईल)`;
    }
    const gap = Math.max(1, trigger.min - profile.annualTurnoverLakhs);
    return isHi
      ? `₹${trigger.min} लाख टर्नओवर पर लागू होता है (आप ₹${profile.annualTurnoverLakhs} लाख पर हैं — ₹${gap} लाख और बढ़ने पर लागू होगा)`
      : `₹${trigger.min} लाख उलाढालीवर लागू होते (तुम्ही ₹${profile.annualTurnoverLakhs} लाखांवर आहात — आणखी ₹${gap} लाख वाढल्यास लागू होईल)`;
  }

  // pollutionRank
  const catLabel =
    TRANSLATIONS[lang].profile.pollutionShort[profile.pollutionCategory];
  if (applies) {
    return isHi
      ? `लागू (${catLabel} प्रदूषण श्रेणी)`
      : `लागू (${catLabel} प्रदूषण श्रेणी)`;
  }
  return isHi
    ? "छूट प्राप्त (व्हाइट श्रेणी; ग्रीन श्रेणी और उससे ऊपर लागू)"
    : "सूट (व्हाईट श्रेणी; ग्रीन श्रेणीपासून पुढे लागू)";
}

/**
 * Returns localized title and body text for a preloaded sample circular.
 *
 * @param circular - Sample circular definition.
 * @param lang - Requested UI language (`en`, `hi`, or `mr`).
 * @returns Localized circular title and body.
 */
export function getLocalizedSampleCircular(
  circular: CircularNotification,
  lang: SupportedLanguage
): LocalizedCircularCopy {
  if (lang !== "en") {
    const entry = SAMPLE_CIRCULAR_TRANSLATIONS[circular.id]?.[lang];
    if (entry) {
      return entry;
    }
  }
  return {
    title: circular.title,
    body: circular.body,
  };
}

/**
 * Returns localized label and description for a workshop preset card.
 *
 * @param preset - Workshop preset definition.
 * @param lang - Requested UI language (`en`, `hi`, or `mr`).
 * @returns Localized preset label and description.
 */
export function getLocalizedPreset(
  preset: WorkshopPreset,
  lang: SupportedLanguage
): { label: string; description: string } {
  if (lang !== "en") {
    const entry = PRESET_TRANSLATIONS[preset.id]?.[lang];
    if (entry) {
      return entry;
    }
  }
  return {
    label: preset.label,
    description: preset.description,
  };
}

/**
 * Formats an ISO `YYYY-MM-DD` due date string using localized short month names.
 *
 * @param isoDate - ISO calendar date string (`YYYY-MM-DD`).
 * @param lang - Target UI language (`en`, `hi`, or `mr`).
 * @returns Human-readable date string (e.g., `"15 Dec 2026"`), or original input if malformed.
 */
export function formatDueDate(
  isoDate: string,
  lang: SupportedLanguage
): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const [year, monthStr, dayStr] = parts;
  const monthIdx = Number(monthStr) - 1;
  const dayNum = Number(dayStr);
  const monthName = MONTH_ABBR[lang]?.[monthIdx];
  if (!monthName || !Number.isFinite(dayNum)) {
    return isoDate;
  }
  return `${dayNum} ${monthName} ${year}`;
}

/**
 * Translates a canonical English validation error message from `lib/validators.ts` into `hi` or `mr`.
 *
 * @param message - English validation error string.
 * @param lang - Target UI language (`en`, `hi`, or `mr`).
 * @returns Localized validation error message, falling back to `message` if unmapped.
 */
export function localizeValidationError(
  message: string,
  lang: SupportedLanguage
): string {
  if (lang === "en") {
    return message;
  }
  return VALIDATION_ERROR_TRANSLATIONS[message]?.[lang] ?? message;
}
