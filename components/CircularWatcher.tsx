"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Compass,
  ListChecks,
  Loader2,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
} from "lucide-react";
import { evaluateCompliance } from "@/lib/complianceEngine";
import {
  getLocalizedRule,
  getLocalizedSampleCircular,
  LANGUAGE_OPTIONS,
  localizeValidationError,
  TRANSLATIONS,
} from "@/lib/i18n";
import {
  buildCircularImpactBrief,
  type ProfileDriver,
} from "@/lib/insightHelpers";
import { SAMPLE_CIRCULARS } from "@/lib/rulesData";
import { validateCircularText } from "@/lib/validators";
import type {
  BusinessProfile,
  SupportedLanguage,
  TriageResult,
} from "@/types/compliance";

/** Payload emitted to parent workspace state after triaging a circular. */
export interface CircularTriageCallbackPayload {
  id: string;
  title: string;
  result: TriageResult;
  isSample: boolean;
}

/** Props accepted by `CircularWatcher`. */
export interface CircularWatcherProps {
  profile: BusinessProfile;
  language: SupportedLanguage;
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

  const evaluatedRules = useMemo(() => {
    const ev = evaluateCompliance(profile);
    return [...ev.applicable, ...ev.exempt];
  }, [profile]);

  const evaluatedById = useMemo(
    () => new Map(evaluatedRules.map((item) => [item.rule.id, item])),
    [evaluatedRules]
  );

  const impactBrief = useMemo(() => {
    if (!result) return null;
    return buildCircularImpactBrief(result, profile, evaluatedRules);
  }, [result, profile, evaluatedRules]);

  function formatDriverValue(driver: ProfileDriver): string {
    if (typeof driver.value === "boolean") {
      return driver.value ? t.profile.yes : t.profile.no;
    }
    if (driver.key === "turnoverLakhs") {
      return `₹${driver.value}${t.simulator.lakhShort}`;
    }
    if (driver.key === "pollutionCategory") {
      const cat = String(driver.value) as keyof typeof t.profile.pollutionShort;
      return t.profile.pollutionShort[cat] ?? String(driver.value);
    }
    return String(driver.value);
  }

  async function runTriage(
    payload: { circularId?: string; circularText?: string },
    targetKey: string,
    title: string
  ) {
    setApiError(null);
    setClientError(null);
    setLoadingTarget(targetKey);

    try {
      const response = await fetch("/api/triage-circular", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, profile }),
      });

      const data = (await response.json()) as TriageResult & { error?: string };
      if (!response.ok) {
        setApiError(
          data.error
            ? localizeValidationError(data.error, language)
            : `${t.circulars.requestFailed} (${response.status}).`
        );
        return;
      }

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
    } catch {
      setApiError(t.circulars.networkError);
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
      <section
        aria-labelledby="sample-circulars-heading"
        className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6"
      >
        <div className="flex items-center gap-2">
          <BellRing
            className="h-5 w-5 shrink-0 text-indigo-600"
            aria-hidden="true"
          />
          <h3
            id="sample-circulars-heading"
            className="text-lg leading-snug font-bold text-slate-900"
          >
            {t.circulars.samplesTitle}
          </h3>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          {t.circulars.samplesSubtitle}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {SAMPLE_CIRCULARS.map((circular) => {
            const loadingThis = loadingTarget === circular.id;
            const localizedCircular = getLocalizedSampleCircular(
              circular,
              language
            );
            return (
              <article
                key={circular.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 transition hover:border-slate-300 hover:bg-white hover:shadow-xs"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] leading-snug font-semibold text-amber-900">
                      {t.circulars.sampleBadge}
                    </span>
                    <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                      {circular.date}
                    </span>
                  </div>
                  <h4 className="mt-2.5 text-sm leading-snug font-bold text-slate-900">
                    {localizedCircular.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {localizedCircular.body}
                  </p>
                </div>

                <div className="mt-3.5 pt-1">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() =>
                      handleAnalyzeSample(circular.id, localizedCircular.title)
                    }
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs leading-snug font-semibold text-white shadow-2xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                  >
                    {loadingThis ? (
                      <>
                        <Loader2
                          className="h-3.5 w-3.5 shrink-0 animate-spin"
                          aria-hidden="true"
                        />
                        <span>{t.circulars.analyzing}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{t.circulars.analyzeImpact}</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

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
                  <div className="mt-5 rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/50 via-white to-slate-50/70 p-4 sm:p-5">
                    {/* 1. Workshop Fit Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 pb-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                          <ShieldCheck
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        </span>
                        <h4 className="text-xs leading-snug font-bold tracking-wide text-indigo-950 uppercase">
                          {t.circulars.briefTitle}
                        </h4>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-0.5 text-xs leading-snug font-bold ${
                          impactBrief.applicabilityStatus === "direct-match"
                            ? "border-emerald-200 bg-emerald-100 text-emerald-900"
                            : impactBrief.applicabilityStatus ===
                                "threshold-watch"
                              ? "border-amber-200 bg-amber-100 text-amber-900"
                              : "border-slate-300 bg-slate-200/80 text-slate-800"
                        }`}
                      >
                        {t.circulars.briefFitLabel}:{" "}
                        {
                          t.circulars.briefFitStatuses[
                            impactBrief.applicabilityStatus
                          ]
                        }
                      </span>
                    </div>

                    <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-2">
                      {/* 2. Profile Drivers */}
                      <div className="rounded-xl border border-indigo-100 bg-white p-3.5 shadow-2xs">
                        <p className="flex items-center gap-1.5 text-[11px] leading-snug font-bold tracking-wide text-slate-600 uppercase">
                          <Users
                            className="h-3.5 w-3.5 shrink-0 text-indigo-600"
                            aria-hidden="true"
                          />
                          <span>{t.circulars.briefDriversLabel}</span>
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {impactBrief.profileDrivers.map((driver) => (
                            <span
                              key={driver.key}
                              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs leading-snug font-medium text-slate-800 tabular-nums"
                            >
                              <span className="text-slate-600">
                                {t.circulars.briefDriverLabels[driver.key]}:
                              </span>{" "}
                              <span className="font-semibold text-slate-900">
                                {formatDriverValue(driver)}
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* 3. Rule Breakdown */}
                      <div className="rounded-xl border border-indigo-100 bg-white p-3.5 shadow-2xs">
                        <p className="flex items-center gap-1.5 text-[11px] leading-snug font-bold tracking-wide text-slate-600 uppercase">
                          <ListChecks
                            className="h-3.5 w-3.5 shrink-0 text-indigo-600"
                            aria-hidden="true"
                          />
                          <span>{t.circulars.briefBreakdownLabel}</span>
                        </p>
                        <p className="mt-2.5 flex flex-wrap items-center gap-2 text-sm font-bold text-slate-800 tabular-nums">
                          <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs text-emerald-800">
                            {impactBrief.matchedApplicableCount}{" "}
                            {t.circulars.briefApplicableUnit}
                          </span>
                          <span className="text-slate-500">/</span>
                          <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs text-slate-700">
                            {impactBrief.matchedExemptCount}{" "}
                            {t.circulars.briefExemptUnit}
                          </span>
                        </p>
                      </div>

                      {/* 4. First Concrete Step (Highlighted Callout) */}
                      <div className="rounded-xl border border-indigo-200 border-l-4 border-l-indigo-600 bg-indigo-50/70 p-3.5 shadow-2xs md:col-span-2">
                        <p className="flex items-center gap-1.5 text-[11px] leading-snug font-bold tracking-wide text-indigo-900 uppercase">
                          <Compass
                            className="h-3.5 w-3.5 shrink-0 text-indigo-700"
                            aria-hidden="true"
                          />
                          <span>{t.circulars.briefFirstStepLabel}</span>
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed font-medium text-slate-800">
                          {t.circulars.briefFirstSteps[impactBrief.firstStepKey]}
                        </p>
                      </div>

                      {/* 5. Verification & CA Note */}
                      <div
                        className={`rounded-xl border p-3.5 shadow-2xs md:col-span-2 ${
                          impactBrief.caReviewNeeded
                            ? "border-amber-200 bg-amber-50/75"
                            : "border-emerald-200 bg-emerald-50/60"
                        }`}
                      >
                        <p className="flex items-center gap-1.5 text-[11px] leading-snug font-bold tracking-wide text-slate-700 uppercase">
                          {impactBrief.caReviewNeeded ? (
                            <AlertTriangle
                              className="h-3.5 w-3.5 shrink-0 text-amber-800"
                              aria-hidden="true"
                            />
                          ) : (
                            <CheckCircle2
                              className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                              aria-hidden="true"
                            />
                          )}
                          <span>{t.circulars.briefCaLabel}</span>
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-800">
                          {impactBrief.caReviewNeeded
                            ? t.circulars.briefCaRecommended
                            : t.circulars.briefCaOptional}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            );
          })()}
      </div>
    </div>
  );
}
