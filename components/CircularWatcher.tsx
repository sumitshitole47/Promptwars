"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { evaluateCompliance, isRuleApplicable } from "@/lib/complianceEngine";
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
import { COMPLIANCE_RULES, SAMPLE_CIRCULARS } from "@/lib/rulesData";
import { validateCircularText } from "@/lib/validators";
import type {
  BusinessProfile,
  SupportedLanguage,
  TriageResult,
} from "@/types/compliance";

interface CircularWatcherProps {
  profile: BusinessProfile;
  language: SupportedLanguage;
}

const MAX_CIRCULAR_CHARS = 4000;

export function CircularWatcher({ profile, language }: CircularWatcherProps) {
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

  return (
    <div className="space-y-6">
      {/* 5 Preloaded Sample Circulars */}
      <section
        aria-labelledby="sample-circulars-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="flex items-center gap-2">
          <BellRing className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h2
            id="sample-circulars-heading"
            className="text-lg font-bold text-slate-900"
          >
            {t.circulars.samplesTitle}
          </h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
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
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                      {t.circulars.sampleBadge}
                    </span>
                    <span className="font-mono text-xs text-slate-500">
                      {circular.date}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900">
                    {localizedCircular.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {localizedCircular.body}
                  </p>
                </div>

                <div className="mt-3 pt-2">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() =>
                      handleAnalyzeSample(circular.id, localizedCircular.title)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    {loadingThis ? (
                      <>
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                        {t.circulars.analyzing}
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.circulars.analyzeImpact}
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
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
      >
        <h2
          id="custom-circular-heading"
          className="text-base font-bold text-slate-900"
        >
          {t.circulars.customTitle}
        </h2>

        <div className="mt-3">
          <label
            htmlFor="custom-circular-textarea"
            className="sr-only"
          >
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
            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
          />

          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span
              id="circular-char-counter"
              className={`text-xs font-medium ${
                customText.length > MAX_CIRCULAR_CHARS - 200
                  ? "text-amber-700"
                  : "text-slate-500"
              }`}
            >
              {customText.length} {t.circulars.charCountSuffix}
            </span>

            <button
              type="button"
              disabled={isLoading}
              onClick={handleAnalyzeCustom}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {loadingTarget === "custom" ? (
                <>
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                  {t.circulars.analyzing}
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.circulars.analyzeCircular}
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
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <div>
            <p className="font-semibold">{t.circulars.errorHeading}</p>
            <p className="mt-0.5 text-xs">{apiError}</p>
          </div>
        </div>
      )}

      {/* Triage Result Panel */}
      {result && (
        <section
          aria-live="polite"
          aria-labelledby="triage-result-heading"
          className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs sm:p-6"
        >
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-indigo-700 uppercase">
                {t.circulars.resultTitle}
              </p>
              <h3
                id="triage-result-heading"
                className="mt-0.5 text-base font-bold text-slate-900"
              >
                {resultTitle}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold ${impactStyles[result.impactLevel]}`}
              >
                {t.circulars.impactLevels[result.impactLevel]}
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                {t.circulars.sources[result.source]}
              </span>
            </div>
          </div>

          {/* Affected Rules mapped to readable names + applicability */}
          <div className="mt-4">
            <h4 className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
              {t.circulars.affectedRulesLabel}
            </h4>
            {result.affectedRuleIds.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600">
                {t.circulars.noRulesMatched}
              </p>
            ) : (
              <ul className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {result.affectedRuleIds.map((ruleId) => {
                  const rule = COMPLIANCE_RULES.find((r) => r.id === ruleId);
                  if (!rule) return null;
                  const localizedRule = getLocalizedRule(rule, language);
                  const applicable = isRuleApplicable(rule, profile);
                  return (
                    <li
                      key={rule.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${
                        applicable
                          ? "border-indigo-200 bg-indigo-50/50"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900">
                          {localizedRule.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-600">
                          {rule.legalBasis}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          applicable
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {applicable && (
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        )}
                        {applicable
                          ? t.circulars.applicableForWorkshop
                          : t.circulars.exemptForWorkshop}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Summary with inline EN / हिं / मरा quick-toggle */}
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                {t.circulars.summaryTitle}
              </h4>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-slate-500">
                  {t.circulars.quickLangLabel}
                </span>
                <div
                  role="group"
                  aria-label={t.circulars.quickLangLabel}
                  className="inline-flex rounded-md border border-slate-200 bg-white p-0.5"
                >
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const selected = activeSummaryLang === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => setSummaryLangOverride(opt.code)}
                        aria-pressed={selected}
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                          selected
                            ? "bg-indigo-600 text-white"
                            : "text-slate-700 hover:bg-slate-100"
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
            <div className="mt-5 rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck
                    className="h-4 w-4 text-indigo-700"
                    aria-hidden="true"
                  />
                  <h4 className="text-xs font-bold tracking-wide text-indigo-950 uppercase">
                    {t.circulars.briefTitle}
                  </h4>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    impactBrief.applicabilityStatus === "direct-match"
                      ? "bg-emerald-100 text-emerald-900"
                      : impactBrief.applicabilityStatus === "threshold-watch"
                        ? "bg-amber-100 text-amber-900"
                        : "bg-slate-200 text-slate-800"
                  }`}
                >
                  {t.circulars.briefFitLabel}:{" "}
                  {t.circulars.briefFitStatuses[impactBrief.applicabilityStatus]}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* 2. Profile Drivers */}
                <div className="rounded-lg border border-indigo-100 bg-white p-3">
                  <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                    {t.circulars.briefDriversLabel}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {impactBrief.profileDrivers.map((driver) => (
                      <span
                        key={driver.key}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-800"
                      >
                        <span className="text-slate-500">
                          {t.circulars.briefDriverLabels[driver.key]}:
                        </span>{" "}
                        <span className="font-semibold">
                          {formatDriverValue(driver)}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* 3. Rule Breakdown */}
                <div className="rounded-lg border border-indigo-100 bg-white p-3">
                  <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                    {t.circulars.briefBreakdownLabel}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-slate-800">
                    <span className="text-emerald-700">
                      {impactBrief.matchedApplicableCount}{" "}
                      {t.circulars.briefApplicableUnit}
                    </span>
                    <span className="mx-1.5 text-slate-400">/</span>
                    <span className="text-slate-600">
                      {impactBrief.matchedExemptCount}{" "}
                      {t.circulars.briefExemptUnit}
                    </span>
                  </p>
                </div>

                {/* 4. First Concrete Step */}
                <div className="rounded-lg border border-indigo-100 bg-white p-3">
                  <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                    {t.circulars.briefFirstStepLabel}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-800">
                    {t.circulars.briefFirstSteps[impactBrief.firstStepKey]}
                  </p>
                </div>

                {/* 5. Verification & CA Note */}
                <div
                  className={`rounded-lg border p-3 ${
                    impactBrief.caReviewNeeded
                      ? "border-amber-200 bg-amber-50/70"
                      : "border-emerald-200 bg-emerald-50/50"
                  }`}
                >
                  <p className="text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
                    {t.circulars.briefCaLabel}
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
      )}
    </div>
  );
}
