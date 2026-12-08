"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { CircularImpactBrief } from "@/components/circular/CircularImpactBrief";
import { SampleCircularGrid } from "@/components/circular/SampleCircularGrid";
import { ClientApiError, isTriageResponse, postJson } from "@/lib/clientApi";
import {
  getLocalizedRule,
  LANGUAGE_OPTIONS,
  localizeValidationError,
  TRANSLATIONS,
} from "@/lib/i18n";
import { buildCircularImpactBrief } from "@/lib/insightHelpers";
import { validateCircularText } from "@/lib/validators";
import type {
  BusinessProfile,
  CircularTriageCallbackPayload,
  EvaluatedRule,
  SupportedLanguage,
  TriageResult,
} from "@/types/compliance";

export type { CircularTriageCallbackPayload } from "@/types/compliance";

/** Props accepted by `CircularWatcher`. */
export interface CircularWatcherProps {
  profile: BusinessProfile;
  language: SupportedLanguage;
  evaluatedRules: EvaluatedRule[];
  onTriageComplete?: (payload: CircularTriageCallbackPayload) => void;
}

const MAX_CIRCULAR_CHARS = 4000;

function hashCircularText(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/**
 * Regulatory Change-Watcher tab panel displaying 5 preloaded illustrative circulars,
 * a custom circular input form, AI/fallback triage summaries in EN/HI/MR, and a
 * deterministic 5-Point Glass-Box Circular Impact Brief.
 *
 * @param props - Active workshop profile, UI language, and triage completion callback.
 * @returns Circular Watcher tab panel view.
 */
export function CircularWatcher({
  profile,
  language,
  evaluatedRules,
  onTriageComplete,
}: CircularWatcherProps) {
  const t = TRANSLATIONS[language];

  const [customText, setCustomText] = useState("");
  const [clientError, setClientError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loadingTarget, setLoadingTarget] = useState<string | null>(null);
  const [result, setResult] = useState<TriageResult | null>(null);
  const [resultTitle, setResultTitle] = useState<string>("");
  const [summaryLangOverride, setSummaryLangOverride] =
    useState<SupportedLanguage | null>(null);

  const activeSummaryLang = summaryLangOverride ?? language;
  const isLoading = loadingTarget !== null;

  const evaluatedById = useMemo(
    () => new Map(evaluatedRules.map((item) => [item.rule.id, item])),
    [evaluatedRules]
  );

  const impactBrief = useMemo(() => {
    if (!result) return null;
    return buildCircularImpactBrief(result, profile, evaluatedRules);
  }, [result, profile, evaluatedRules]);

  async function runTriage(
    payload: { circularId?: string; circularText?: string },
    targetKey: string,
    title: string
  ) {
    setApiError(null);
    setClientError(null);
    setLoadingTarget(targetKey);

    try {
      const data = await postJson(
        "/api/triage-circular",
        { ...payload, profile },
        isTriageResponse
      );

      setResult(data);
      setResultTitle(title);
      setSummaryLangOverride(null);

      if (onTriageComplete) {
        const applicableSet = new Set(
          evaluatedRules
            .filter((item) => item.applies)
            .map((item) => item.rule.id)
        );
        const hasDirectMatch = data.affectedRuleIds.some((id) =>
          applicableSet.has(id)
        );
        if (hasDirectMatch) {
          const entryId = payload.circularId
            ? payload.circularId
            : `custom-${hashCircularText(payload.circularText ?? title)}`;
          onTriageComplete({
            id: entryId,
            title,
            result: data,
            isSample: Boolean(payload.circularId),
          });
        }
      }
    } catch (err) {
      if (err instanceof ClientApiError) {
        setApiError(
          err.serverMessage
            ? localizeValidationError(err.serverMessage, language)
            : `${t.circulars.requestFailed} (${err.status}).`
        );
      } else {
        setApiError(t.circulars.networkError);
      }
    } finally {
      setLoadingTarget(null);
    }
  }

  function handleAnalyzeSample(circularId: string, title: string) {
    void runTriage({ circularId }, circularId, title);
  }

  function handleAnalyzeCustom() {
    const validation = validateCircularText(customText);
    if (!validation.ok) {
      setClientError(localizeValidationError(validation.error, language));
      return;
    }
    void runTriage(
      { circularText: validation.value },
      "custom",
      t.circulars.customResultTitle
    );
  }

  const impactStyles: Record<TriageResult["impactLevel"], string> = {
    high: "border-rose-200 bg-rose-100 text-rose-900",
    medium: "border-amber-200 bg-amber-100 text-amber-900",
    none: "border-slate-200 bg-slate-100 text-slate-800",
  };

  const sourceMeta: Record<
    TriageResult["source"],
    { className: string; icon: typeof Sparkles }
  > = {
    ai: {
      className: "border-indigo-200 bg-indigo-50 text-indigo-800",
      icon: Sparkles,
    },
    precomputed: {
      className: "border-emerald-200 bg-emerald-50 text-emerald-800",
      icon: CheckCircle2,
    },
    keyword: {
      className: "border-amber-200 bg-amber-50 text-amber-900",
      icon: SlidersHorizontal,
    },
  };

  return (
    <div className="space-y-6">
      <h2 id="circular-watcher-heading" className="sr-only">
        {t.tabs.circulars}
      </h2>

      {/* 5 Preloaded Sample Circulars */}
      <SampleCircularGrid
        language={language}
        loadingTarget={loadingTarget}
        isLoading={isLoading}
        onAnalyzeSample={handleAnalyzeSample}
      />

      {/* Custom Notification Textarea */}
      <section
        aria-labelledby="custom-circular-heading"
        className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6"
      >
        <h3
          id="custom-circular-heading"
          className="text-base leading-snug font-bold text-slate-900"
        >
          {t.circulars.customTitle}
        </h3>

        <div className="mt-3">
          <label htmlFor="custom-circular-textarea" className="sr-only">
            {t.circulars.customTitle}
          </label>
          <textarea
            id="custom-circular-textarea"
            rows={4}
            maxLength={MAX_CIRCULAR_CHARS}
            value={customText}
            onChange={(e) => {
              setCustomText(e.target.value);
              if (clientError) setClientError(null);
            }}
            placeholder={t.circulars.customPlaceholder}
            aria-describedby="circular-char-counter"
            aria-invalid={clientError ? "true" : undefined}
            className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-500 transition focus:border-indigo-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/25"
          />

          <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <span
              id="circular-char-counter"
              className={`text-xs font-medium tabular-nums ${
                customText.length > MAX_CIRCULAR_CHARS - 200
                  ? "font-semibold text-amber-800"
                  : "text-slate-600"
              }`}
            >
              {customText.length} {t.circulars.charCountSuffix}
            </span>

            <button
              type="button"
              disabled={isLoading}
              onClick={handleAnalyzeCustom}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs leading-snug font-semibold text-white shadow-2xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
            >
              {loadingTarget === "custom" ? (
                <>
                  <Loader2
                    className="h-3.5 w-3.5 shrink-0 animate-spin"
                    aria-hidden="true"
                  />
                  <span>{t.circulars.analyzing}</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.circulars.analyzeCircular}</span>
                </>
              )}
            </button>
          </div>

          {clientError && (
            <p
              role="alert"
              className="mt-2 text-xs font-medium text-rose-700"
            >
              {clientError}
            </p>
          )}
        </div>
      </section>

      {/* API Error Banner */}
      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">{t.circulars.errorHeading}</p>
            <p className="mt-0.5 text-xs leading-relaxed">{apiError}</p>
          </div>
        </div>
      )}

      {/* Triage Result Panel inside persistent aria-live container */}
      <div aria-live="polite">
        {result &&
          (() => {
            const SourceIcon = sourceMeta[result.source].icon;
            return (
              <section
                aria-labelledby="triage-result-heading"
                className="rounded-2xl border border-indigo-200/90 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs leading-snug font-semibold tracking-wide text-indigo-700 uppercase">
                      {t.circulars.resultTitle}
                    </p>
                    <h3
                      id="triage-result-heading"
                      className="mt-0.5 text-base leading-snug font-bold text-slate-900"
                    >
                      {resultTitle}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs leading-snug font-bold ${impactStyles[result.impactLevel]}`}
                    >
                      {t.circulars.impactLevels[result.impactLevel]}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs leading-snug font-semibold ${sourceMeta[result.source].className}`}
                    >
                      <SourceIcon
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t.circulars.sources[result.source]}</span>
                    </span>
                  </div>
                </div>

                {/* Affected Rules mapped to readable names + applicability */}
                <div className="mt-4">
                  <h4 className="text-xs leading-snug font-semibold tracking-wide text-slate-600 uppercase">
                    {t.circulars.affectedRulesLabel}
                  </h4>
                  {result.affectedRuleIds.length === 0 ? (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {t.circulars.noRulesMatched}
                    </p>
                  ) : (
                    <ul className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {result.affectedRuleIds.map((ruleId) => {
                        const evaluated = evaluatedById.get(ruleId);
                        if (!evaluated) return null;
                        const { rule, applies: applicable } = evaluated;
                        const localizedRule = getLocalizedRule(rule, language);
                        return (
                          <li
                            key={rule.id}
                            className={`flex flex-col gap-2 rounded-xl border px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between ${
                              applicable
                                ? "border-indigo-200 bg-indigo-50/50"
                                : "border-slate-200 bg-slate-50"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-xs leading-snug font-bold text-slate-900">
                                {localizedRule.name}
                              </p>
                              <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                                {rule.legalBasis}
                              </p>
                            </div>
                            <span
                              className={`inline-flex w-fit shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] leading-snug font-semibold ${
                                applicable
                                  ? "border-emerald-200 bg-emerald-100 text-emerald-900"
                                  : "border-slate-300/70 bg-slate-200/80 text-slate-700"
                              }`}
                            >
                              {applicable && (
                                <CheckCircle2
                                  className="h-3 w-3 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                              <span>
                                {applicable
                                  ? t.circulars.applicableForWorkshop
                                  : t.circulars.exemptForWorkshop}
                              </span>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* Summary with inline EN / हिं / मरा quick-toggle */}
                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/90 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs leading-snug font-semibold tracking-wide text-slate-700 uppercase">
                      {t.circulars.summaryTitle}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-slate-600">
                        {t.circulars.quickLangLabel}
                      </span>
                      <div
                        role="group"
                        aria-label={t.circulars.quickLangLabel}
                        className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs"
                      >
                        {LANGUAGE_OPTIONS.map((opt) => {
                          const selected = activeSummaryLang === opt.code;
                          return (
                            <button
                              key={opt.code}
                              type="button"
                              onClick={() => setSummaryLangOverride(opt.code)}
                              aria-pressed={selected}
                              className={`inline-flex min-h-11 items-center justify-center rounded-md px-3 py-1.5 text-xs leading-snug font-semibold transition sm:min-h-7 sm:px-2.5 sm:py-0.5 sm:text-[11px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30 ${
                                selected
                                  ? "bg-indigo-600 text-white"
                                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                              }`}
                            >
                              {opt.shortLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <p
                    lang={activeSummaryLang}
                    className="mt-2.5 text-sm leading-relaxed text-slate-800"
                  >
                    {result.summary[activeSummaryLang]}
                  </p>
                </div>

                {/* 5-Point Shop-Floor Glass-Box Impact Brief */}
                {impactBrief && (
                  <CircularImpactBrief
                    impactBrief={impactBrief}
                    language={language}
                  />
                )}
              </section>
            );
          })()}
      </div>
    </div>
  );
}
