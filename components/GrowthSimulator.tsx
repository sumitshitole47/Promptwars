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

interface GrowthSimulatorProps {
  profile: BusinessProfile;
  language: SupportedLanguage;
}

const INR_FORMATTER = new Intl.NumberFormat("en-IN");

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
    <section
      aria-labelledby="growth-simulator-heading"
      className="space-y-6"
    >
      {/* Next Regulatory Cliffs (Threshold Radar) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2">
          <Target className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h3 className="text-base font-bold text-slate-900">
            {t.simulator.radarTitle}
          </h3>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          {t.simulator.radarSubtitle}
        </p>

        {cliffs.length === 0 ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-bold text-emerald-950">
                {t.simulator.radarAllCrossedTitle}
              </p>
              <p className="mt-0.5 text-xs text-emerald-800">
                {t.simulator.radarAllCrossedBody}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {cliffs.map((cliff) => {
              const { deltaBadge, rangeText } = formatCliffJump(cliff);
              const ruleNames = cliff.ruleIds
                .map((id) => {
                  const found = COMPLIANCE_RULES.find((r) => r.id === id);
                  return found ? getLocalizedRule(found, language).name : id;
                })
                .join(", ");

              return (
                <article
                  key={`${cliff.metric}-${cliff.targetValue}`}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                          {deltaBadge}
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-700">
                          ({rangeText})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSimulateCliff(cliff)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                      >
                        {t.simulator.radarSimulateButton}
                      </button>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">
                      <span className="font-semibold text-slate-900">
                        {t.simulator.radarTriggersLabel}:
                      </span>{" "}
                      {ruleNames}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp
                className="h-5 w-5 text-indigo-600"
                aria-hidden="true"
              />
              <h2
                id="growth-simulator-heading"
                className="text-lg font-bold text-slate-900"
              >
                {t.simulator.title}
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {t.simulator.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {t.simulator.resetSliders}
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Workers Slider */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sim-workers-slider"
                className="text-xs font-semibold text-slate-800"
              >
                {t.simulator.workersLabel}
              </label>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-900 ring-1 ring-slate-200">
                <span className="text-slate-500">{profile.workers}</span>
                <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                <span className="text-indigo-700">{simWorkers}</span>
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
              className="mt-4 h-2 w-full cursor-pointer accent-indigo-600"
            />
            <div className="mt-2 flex justify-between text-[11px] font-medium text-slate-500">
              <span>0</span>
              <span>
                {t.simulator.currentLabel}: {profile.workers}
              </span>
              <span>{workersMax}</span>
            </div>
          </div>

          {/* Turnover Slider */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sim-turnover-slider"
                className="text-xs font-semibold text-slate-800"
              >
                {t.simulator.turnoverLabel}
              </label>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-900 ring-1 ring-slate-200">
                <span className="text-slate-500">
                  ₹{profile.annualTurnoverLakhs} {t.simulator.lakhShort}
                </span>
                <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                <span className="text-indigo-700">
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
              className="mt-4 h-2 w-full cursor-pointer accent-indigo-600"
            />
            <div className="mt-2 flex justify-between text-[11px] font-medium text-slate-500">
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
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sim-contract-slider"
                className="text-xs font-semibold text-slate-800"
              >
                {t.simulator.contractWorkersLabel}
              </label>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-900 ring-1 ring-slate-200">
                <span className="text-slate-500">
                  {profile.contractWorkers}
                </span>
                <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                <span className="text-indigo-700">{simContractWorkers}</span>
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
              className="mt-4 h-2 w-full cursor-pointer accent-indigo-600"
            />
            <div className="mt-2 flex justify-between text-[11px] font-medium text-slate-500">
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
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">
            {t.simulator.newlyTriggeredTitle}
          </h3>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              newlyTriggered.length > 0
                ? "bg-amber-100 text-amber-900"
                : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {newlyTriggered.length} {t.simulator.newlyTriggeredCount}
          </span>
        </div>

        {newlyTriggered.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <Sparkles
              className="mx-auto h-6 w-6 text-slate-400"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-semibold text-slate-800">
              {t.simulator.emptyTitle}
            </p>
            <p className="mt-1 text-xs text-slate-600">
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
                  className="rounded-xl border border-amber-200 bg-amber-50/40 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        {localizedRule.name}
                      </h4>
                      <p className="mt-0.5 text-xs font-medium text-slate-600">
                        {rule.legalBasis}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                      ₹{INR_FORMATTER.format(rule.indicativePenaltyRs)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    {localizedRule.plainExplanation}
                  </p>
                  <p className="mt-2 text-[11px] font-medium text-slate-500">
                    {t.simulator.indicativePenalty}: ₹
                    {INR_FORMATTER.format(rule.indicativePenaltyRs)}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
