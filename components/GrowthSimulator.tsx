"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { simulateGrowthDiff } from "@/lib/complianceEngine";
import { getLocalizedRule, TRANSLATIONS } from "@/lib/i18n";
import {
  computeThresholdRadar,
  type ThresholdCliff,
} from "@/lib/insightHelpers";
import { COMPLIANCE_RULES } from "@/lib/rulesData";
import type { BusinessProfile, SupportedLanguage } from "@/types/compliance";

/** Props accepted by `GrowthSimulator`. */
export interface GrowthSimulatorProps {
  profile: BusinessProfile;
  language: SupportedLanguage;
}

const INR_FORMATTER = new Intl.NumberFormat("en-IN");

/**
 * Interactive "What-If Growth Cliff" simulator and Threshold Radar comparing the active
 * workshop profile against simulated direct workers, contract workers, and annual turnover.
 *
 * @param props - Active workshop profile and UI language.
 * @returns Growth Cliff Simulator tab panel section.
 */
export function GrowthSimulator({ profile, language }: GrowthSimulatorProps) {
  const t = TRANSLATIONS[language];

  const [trackedBase, setTrackedBase] = useState({
    workers: profile.workers,
    turnover: profile.annualTurnoverLakhs,
    contract: profile.contractWorkers,
  });
  const [simWorkers, setSimWorkers] = useState<number>(profile.workers);
  const [simTurnover, setSimTurnover] = useState<number>(
    profile.annualTurnoverLakhs
  );
  const [simContractWorkers, setSimContractWorkers] = useState<number>(
    profile.contractWorkers
  );

  // Re-baseline sliders when the active workshop profile changes
  if (
    trackedBase.workers !== profile.workers ||
    trackedBase.turnover !== profile.annualTurnoverLakhs ||
    trackedBase.contract !== profile.contractWorkers
  ) {
    setTrackedBase({
      workers: profile.workers,
      turnover: profile.annualTurnoverLakhs,
      contract: profile.contractWorkers,
    });
    setSimWorkers(profile.workers);
    setSimTurnover(profile.annualTurnoverLakhs);
    setSimContractWorkers(profile.contractWorkers);
  }

  const workersMax = Math.max(100, profile.workers);
  const turnoverMax = Math.max(1000, profile.annualTurnoverLakhs);
  const contractMax = Math.max(100, profile.contractWorkers);

  const newlyTriggered = useMemo(
    () =>
      simulateGrowthDiff(
        profile,
        simWorkers,
        simTurnover,
        simContractWorkers
      ),
    [profile, simWorkers, simTurnover, simContractWorkers]
  );

  const cliffs = useMemo(
    () => computeThresholdRadar(profile, COMPLIANCE_RULES),
    [profile]
  );

  function handleReset() {
    setSimWorkers(profile.workers);
    setSimTurnover(profile.annualTurnoverLakhs);
    setSimContractWorkers(profile.contractWorkers);
  }

  function handleSimulateCliff(cliff: ThresholdCliff) {
    if (cliff.metric === "workers") {
      setSimWorkers(Math.min(workersMax, cliff.targetValue));
      return;
    }
    if (cliff.metric === "contractWorkers") {
      setSimContractWorkers(Math.min(contractMax, cliff.targetValue));
      return;
    }
    const hasStrictGt = cliff.ruleIds.some((id) => {
      const rule = COMPLIANCE_RULES.find((r) => r.id === id);
      return (
        rule?.trigger.operator === "gt" && cliff.targetValue <= rule.trigger.min
      );
    });
    const targetTurnover = hasStrictGt
      ? cliff.targetValue + 1
      : cliff.targetValue;
    setSimTurnover(Math.min(turnoverMax, targetTurnover));
  }

  function formatCliffJump(cliff: ThresholdCliff): {
    deltaBadge: string;
    rangeText: string;
  } {
    if (cliff.metric === "turnoverLakhs") {
      const unit = t.simulator.lakhShort;
      return {
        deltaBadge: `+₹${cliff.delta}${unit}`,
        rangeText: `₹${cliff.currentValue}${unit} → ₹${cliff.targetValue}${unit}`,
      };
    }
    if (cliff.metric === "contractWorkers") {
      const unit =
        cliff.delta === 1
          ? t.simulator.radarContractWorkerSingular
          : t.simulator.radarContractWorkerPlural;
      return {
        deltaBadge: `+${cliff.delta} ${unit}`,
        rangeText: `${cliff.currentValue} → ${cliff.targetValue}`,
      };
    }
    const unit =
      cliff.delta === 1
        ? t.simulator.radarWorkerSingular
        : t.simulator.radarWorkerPlural;
    return {
      deltaBadge: `+${cliff.delta} ${unit}`,
      rangeText: `${cliff.currentValue} → ${cliff.targetValue}`,
    };
  }

  return (
    <div className="space-y-6">
      <h2 id="growth-simulator-heading" className="sr-only">
        {t.tabs.simulator}
      </h2>

      {/* Next Regulatory Cliffs (Threshold Radar) */}
      <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-b from-indigo-50/45 via-white to-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
            <Target className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="text-base leading-snug font-bold text-slate-900">
              {t.simulator.radarTitle}
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              {t.simulator.radarSubtitle}
            </p>
          </div>
        </div>

        {cliffs.length === 0 ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/75 p-4">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs leading-snug font-bold text-emerald-950">
                {t.simulator.radarAllCrossedTitle}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-emerald-800">
                {t.simulator.radarAllCrossedBody}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {cliffs.map((cliff) => {
              const { deltaBadge, rangeText } = formatCliffJump(cliff);
              const localizedRuleNames = cliff.ruleIds.map((id) => {
                const found = COMPLIANCE_RULES.find((r) => r.id === id);
                return {
                  id,
                  name: found ? getLocalizedRule(found, language).name : id,
                };
              });

              return (
                <article
                  key={`${cliff.metric}-${cliff.targetValue}`}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs transition hover:border-indigo-300 hover:shadow-sm"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs leading-snug font-bold text-indigo-800 tabular-nums">
                          {deltaBadge}
                        </span>
                        <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-800 tabular-nums">
                          {rangeText}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSimulateCliff(cliff)}
                        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs leading-snug font-semibold text-white shadow-2xs transition hover:bg-indigo-700 sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                      >
                        <span>{t.simulator.radarSimulateButton}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs leading-snug font-semibold text-slate-700">
                        {t.simulator.radarTriggersLabel}:
                      </span>
                      {localizedRuleNames.map((item) => (
                        <span
                          key={item.id}
                          className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] leading-snug font-semibold text-amber-900"
                        >
                          {item.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <TrendingUp
                className="h-5 w-5 shrink-0 text-indigo-600"
                aria-hidden="true"
              />
              <h3 className="text-lg leading-snug font-bold text-slate-900">
                {t.simulator.title}
              </h3>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {t.simulator.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs leading-snug font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-50 sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.simulator.resetSliders}</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Workers Slider */}
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/90 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="sim-workers-slider"
                className="min-w-0 text-xs leading-snug font-semibold text-slate-800"
              >
                {t.simulator.workersLabel}
              </label>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-900 tabular-nums shadow-2xs">
                <span className="text-slate-600">{profile.workers}</span>
                <ArrowRight
                  className="h-3 w-3 text-slate-500"
                  aria-hidden="true"
                />
                <span className="font-bold text-indigo-700">{simWorkers}</span>
              </span>
            </div>
            <input
              id="sim-workers-slider"
              type="range"
              min={0}
              max={workersMax}
              step={1}
              value={simWorkers}
              onChange={(e) => setSimWorkers(Number(e.target.value))}
              className="mt-3 min-h-11 w-full cursor-pointer rounded-lg accent-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
            />
            <div className="mt-1 flex justify-between text-[11px] font-medium text-slate-600 tabular-nums">
              <span>0</span>
              <span>
                {t.simulator.currentLabel}: {profile.workers}
              </span>
              <span>{workersMax}</span>
            </div>
          </div>

          {/* Turnover Slider */}
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/90 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="sim-turnover-slider"
                className="min-w-0 text-xs leading-snug font-semibold text-slate-800"
              >
                {t.simulator.turnoverLabel}
              </label>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-900 tabular-nums shadow-2xs">
                <span className="text-slate-600">
                  ₹{profile.annualTurnoverLakhs} {t.simulator.lakhShort}
                </span>
                <ArrowRight
                  className="h-3 w-3 text-slate-500"
                  aria-hidden="true"
                />
                <span className="font-bold text-indigo-700">
                  ₹{simTurnover} {t.simulator.lakhShort}
                </span>
              </span>
            </div>
            <input
              id="sim-turnover-slider"
              type="range"
              min={0}
              max={turnoverMax}
              step={1}
              value={simTurnover}
              onChange={(e) => setSimTurnover(Number(e.target.value))}
              className="mt-3 min-h-11 w-full cursor-pointer rounded-lg accent-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
            />
            <div className="mt-1 flex justify-between text-[11px] font-medium text-slate-600 tabular-nums">
              <span>₹0 {t.simulator.lakhShort}</span>
              <span>
                {t.simulator.currentLabel}: ₹{profile.annualTurnoverLakhs}{" "}
                {t.simulator.lakhShort}
              </span>
              <span>
                ₹{turnoverMax} {t.simulator.lakhShort}
              </span>
            </div>
          </div>

          {/* Contract Workers Slider */}
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/90 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="sim-contract-slider"
                className="min-w-0 text-xs leading-snug font-semibold text-slate-800"
              >
                {t.simulator.contractWorkersLabel}
              </label>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-900 tabular-nums shadow-2xs">
                <span className="text-slate-600">
                  {profile.contractWorkers}
                </span>
                <ArrowRight
                  className="h-3 w-3 text-slate-500"
                  aria-hidden="true"
                />
                <span className="font-bold text-indigo-700">
                  {simContractWorkers}
                </span>
              </span>
            </div>
            <input
              id="sim-contract-slider"
              type="range"
              min={0}
              max={contractMax}
              step={1}
              value={simContractWorkers}
              onChange={(e) => setSimContractWorkers(Number(e.target.value))}
              className="mt-3 min-h-11 w-full cursor-pointer rounded-lg accent-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
            />
            <div className="mt-1 flex justify-between text-[11px] font-medium text-slate-600 tabular-nums">
              <span>0</span>
              <span>
                {t.simulator.currentLabel}: {profile.contractWorkers}
              </span>
              <span>{contractMax}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Newly Triggered Rules Output */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base leading-snug font-bold text-slate-900">
            {t.simulator.newlyTriggeredTitle}
          </h3>
          <span
            className={`rounded-full border px-3 py-1 text-xs leading-snug font-semibold tabular-nums ${
              newlyTriggered.length > 0
                ? "border-amber-200 bg-amber-100 text-amber-900"
                : "border-emerald-200 bg-emerald-100 text-emerald-900"
            }`}
          >
            {newlyTriggered.length} {t.simulator.newlyTriggeredCount}
          </span>
        </div>

        {newlyTriggered.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <Sparkles
              className="mx-auto h-6 w-6 text-slate-500"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm leading-snug font-semibold text-slate-800">
              {t.simulator.emptyTitle}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {t.simulator.emptyBody}
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {newlyTriggered.map((rule) => {
              const localizedRule = getLocalizedRule(rule, language);
              return (
                <article
                  key={rule.id}
                  className="rounded-xl border-2 border-amber-300 border-l-4 border-l-rose-600 bg-amber-50/40 p-4 shadow-2xs transition-shadow hover:shadow-md"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm leading-snug font-bold text-slate-900">
                        {localizedRule.name}
                      </h4>
                      <p className="mt-0.5 text-xs leading-snug font-medium text-slate-600">
                        {rule.legalBasis}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-rose-200 bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-900 tabular-nums">
                      ₹{INR_FORMATTER.format(rule.indicativePenaltyRs)}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                    {localizedRule.plainExplanation}
                  </p>
                  <p className="mt-2.5 text-[11px] font-semibold text-slate-700 tabular-nums">
                    {t.simulator.indicativePenalty}: ₹
                    {INR_FORMATTER.format(rule.indicativePenaltyRs)}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
