"use client";

import { IndianRupee, Info, ShieldAlert } from "lucide-react";
import { TRANSLATIONS } from "@/lib/i18n";
import type { EvaluationResult, SupportedLanguage } from "@/types/compliance";

/** Props accepted by `KpiSummaryStrip`. */
export interface KpiSummaryStripProps {
  evaluation: EvaluationResult;
  language: SupportedLanguage;
}

const INR_FORMATTER = new Intl.NumberFormat("en-IN");

/**
 * Displays the three top-level KPI summary cards (Compliance Risk Score, Indicative Penalty Exposure,
 * and Applicable vs. Exempt rule counts) plus the onboarding hint when all applicable rules start Pending.
 *
 * @param props - Active compliance evaluation result and UI language.
 * @returns KPI summary card grid and optional pending-status hint.
 */
export function KpiSummaryStrip({
  evaluation,
  language,
}: KpiSummaryStripProps) {
  const t = TRANSLATIONS[language];
  const riskScore = evaluation.riskScore;
  const allApplicablePending =
    evaluation.applicable.length > 0 &&
    evaluation.applicable.every((item) => item.status === "pending");

  const riskMeta =
    riskScore <= 30
      ? {
          label: t.dashboard.kpiRiskLow,
          badgeClass:
            "border border-emerald-200 bg-emerald-100 text-emerald-900",
          barClass: "bg-emerald-600",
          accentBorder: "border-l-emerald-600",
        }
      : riskScore <= 65
        ? {
            label: t.dashboard.kpiRiskMedium,
            badgeClass: "border border-amber-200 bg-amber-100 text-amber-900",
            barClass: "bg-amber-700",
            accentBorder: "border-l-amber-700",
          }
        : {
            label: t.dashboard.kpiRiskHigh,
            badgeClass: "border border-rose-200 bg-rose-100 text-rose-900",
            barClass: "bg-rose-600",
            accentBorder: "border-l-rose-600",
          };

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div
          className={`rounded-2xl border border-slate-200/80 border-l-4 ${riskMeta.accentBorder} bg-white p-5 shadow-sm transition-shadow hover:shadow-md`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs leading-snug font-semibold tracking-wide text-slate-600 uppercase">
              {t.dashboard.kpiRiskTitle}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs leading-snug font-semibold ${riskMeta.badgeClass}`}
            >
              {riskMeta.label}
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-4xl">
              {riskScore}
            </span>
            <span className="text-sm font-semibold text-slate-600 tabular-nums">
              / 100
            </span>
          </div>
          <div
            className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/60"
            role="progressbar"
            aria-valuenow={riskScore}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t.dashboard.kpiRiskTitle}
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${riskMeta.barClass}`}
              style={{ width: `${riskScore}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 border-l-4 border-l-slate-700 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs leading-snug font-semibold tracking-wide text-slate-600 uppercase">
              {t.dashboard.kpiPenaltyTitle}
            </span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <IndianRupee className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-4xl">
            ₹{INR_FORMATTER.format(evaluation.penaltyExposureRs)}
          </p>
          <p className="mt-2.5 text-xs leading-snug font-medium text-slate-600">
            {t.dashboard.kpiPenaltyNote}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 border-l-4 border-l-indigo-600 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs leading-snug font-semibold tracking-wide text-slate-600 uppercase">
              {t.dashboard.kpiRulesTitle}
            </span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-baseline gap-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold tracking-tight text-indigo-700 tabular-nums sm:text-4xl">
                {evaluation.applicable.length}
              </span>
              <span className="text-xs leading-snug font-semibold text-slate-700">
                {t.dashboard.kpiApplicableLabel}
              </span>
            </div>
            <div className="h-6 w-px bg-slate-200" aria-hidden="true" />
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold tracking-tight text-slate-600 tabular-nums sm:text-4xl">
                {evaluation.exempt.length}
              </span>
              <span className="text-xs leading-snug font-semibold text-slate-600">
                {t.dashboard.kpiExemptLabel}
              </span>
            </div>
          </div>
          <p className="mt-2.5 text-xs leading-snug text-slate-600 tabular-nums">
            {evaluation.applicable.length + evaluation.exempt.length}{" "}
            {t.dashboard.totalRulesTracked}
          </p>
        </div>
      </div>

      {allApplicablePending && (
        <p className="flex items-start gap-2 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-indigo-950">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700"
            aria-hidden="true"
          />
          <span>{t.dashboard.pendingScoreHint}</span>
        </p>
      )}
    </>
  );
}
