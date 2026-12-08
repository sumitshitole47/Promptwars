"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  ListChecks,
  ShieldCheck,
  Users,
} from "lucide-react";
import { TRANSLATIONS } from "@/lib/i18n";
import type {
  CircularImpactBrief as CircularImpactBriefData,
  ProfileDriver,
} from "@/lib/insightHelpers";
import type { SupportedLanguage } from "@/types/compliance";

/** Props accepted by `CircularImpactBrief`. */
export interface CircularImpactBriefProps {
  /** Deterministic 5-point impact brief computed from the active profile and triage result. */
  impactBrief: CircularImpactBriefData;
  /** Active UI language for localized labels and status copy. */
  language: SupportedLanguage;
}

/**
 * Pure presentational 5-Point Shop-Floor Glass-Box Impact Brief card showing
 * workshop fit status, profile drivers, applicable vs. exempt breakdown,
 * recommended first concrete step, and CA verification guidance.
 *
 * @param props - Deterministic impact brief data and active UI language.
 * @returns Glass-box circular impact brief card.
 */
export function CircularImpactBrief({
  impactBrief,
  language,
}: CircularImpactBriefProps) {
  const t = TRANSLATIONS[language];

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

  return (
    <div className="mt-5 rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/50 via-white to-slate-50/70 p-4 sm:p-5">
      {/* 1. Workshop Fit Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <h4 className="text-xs leading-snug font-bold tracking-wide text-indigo-950 uppercase">
            {t.circulars.briefTitle}
          </h4>
        </div>
        <span
          className={`rounded-full border px-3 py-0.5 text-xs leading-snug font-bold ${
            impactBrief.applicabilityStatus === "direct-match"
              ? "border-emerald-200 bg-emerald-100 text-emerald-900"
              : impactBrief.applicabilityStatus === "threshold-watch"
                ? "border-amber-200 bg-amber-100 text-amber-900"
                : "border-slate-300 bg-slate-200/80 text-slate-800"
          }`}
        >
          {t.circulars.briefFitLabel}:{" "}
          {t.circulars.briefFitStatuses[impactBrief.applicabilityStatus]}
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
              {impactBrief.matchedExemptCount} {t.circulars.briefExemptUnit}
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
  );
}
