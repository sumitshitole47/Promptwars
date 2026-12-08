"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Copy,
  Download,
  ExternalLink,
  FileText,
  IndianRupee,
  ShieldAlert,
} from "lucide-react";
import { getUpcomingDeadlines } from "@/lib/complianceEngine";
import {
  formatDueDate,
  getLocalizedDistanceNote,
  getLocalizedRule,
  TRANSLATIONS,
} from "@/lib/i18n";
import {
  buildReadinessActionPlan,
  computeThresholdRadar,
  type ThresholdCliff,
} from "@/lib/insightHelpers";
import { COMPLIANCE_RULES } from "@/lib/rulesData";
import type {
  BusinessProfile,
  ComplianceRule,
  ComplianceStatus,
  EvaluationResult,
  RuleCategory,
  SupportedLanguage,
} from "@/types/compliance";

interface ComplianceDashboardProps {
  profile: BusinessProfile;
  evaluation: EvaluationResult;
  statusMap: Record<string, ComplianceStatus>;
  language: SupportedLanguage;
  referenceDate: Date | null;
  onStatusChange: (ruleId: string, status: ComplianceStatus) => void;
  onDraftClick: (rule: ComplianceRule) => void;
}

type StatusFilter = "all" | "applicable" | "exempt";

const INR_FORMATTER = new Intl.NumberFormat("en-IN");

const STATUS_OPTIONS: ComplianceStatus[] = ["compliant", "pending", "overdue"];

const CATEGORY_COLORS: Record<RuleCategory, string> = {
  labour: "bg-sky-50 text-sky-800 border-sky-200",
  tax: "bg-violet-50 text-violet-800 border-violet-200",
  safety: "bg-rose-50 text-rose-800 border-rose-200",
  environment: "bg-emerald-50 text-emerald-800 border-emerald-200",
  licence: "bg-indigo-50 text-indigo-800 border-indigo-200",
};

export function ComplianceDashboard({
  profile,
  evaluation,
  statusMap,
  language,
  referenceDate,
  onStatusChange,
  onDraftClick,
}: ComplianceDashboardProps) {
  const t = TRANSLATIONS[language];
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<RuleCategory | "all">(
    "all"
  );
  const [showActionPlan, setShowActionPlan] = useState(false);
  const [actionPlanCopied, setActionPlanCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const cliffs = useMemo(
    () => computeThresholdRadar(profile, COMPLIANCE_RULES),
    [profile]
  );

  const actionPlan = useMemo(
    () =>
      buildReadinessActionPlan(
        profile,
        [...evaluation.applicable, ...evaluation.exempt],
        cliffs,
        language
      ),
    [profile, evaluation.applicable, evaluation.exempt, cliffs, language]
  );

  async function handleCopyActionPlan() {
    try {
      await navigator.clipboard.writeText(actionPlan.plainText);
      setActionPlanCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setActionPlanCopied(false);
      }, 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  function handleDownloadActionPlan() {
    const cleanName = profile.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const filename = `niyamsetu-action-plan-${cleanName || "workshop"}.txt`;
    const blob = new Blob([actionPlan.plainText], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function formatCliffLabel(cliff: ThresholdCliff): string {
    const ruleNames = cliff.ruleIds
      .map((id) => {
        const found = COMPLIANCE_RULES.find((r) => r.id === id);
        return found ? getLocalizedRule(found, language).name : id;
      })
      .join(", ");
    if (cliff.metric === "turnoverLakhs") {
      const unit = t.simulator.lakhShort;
      return `+₹${cliff.delta}${unit} (₹${cliff.currentValue}${unit} → ₹${cliff.targetValue}${unit}) — ${ruleNames}`;
    }
    const unit =
      cliff.metric === "contractWorkers"
        ? cliff.delta === 1
          ? t.simulator.radarContractWorkerSingular
          : t.simulator.radarContractWorkerPlural
        : cliff.delta === 1
          ? t.simulator.radarWorkerSingular
          : t.simulator.radarWorkerPlural;
    return `+${cliff.delta} ${unit} (${cliff.currentValue} → ${cliff.targetValue}) — ${ruleNames}`;
  }

  const availableCategories = useMemo(() => {
    const seen = new Set<RuleCategory>();
    for (const rule of COMPLIANCE_RULES) {
      seen.add(rule.category);
    }
    return Array.from(seen);
  }, []);

  const upcomingDeadlines = useMemo(() => {
    if (!referenceDate) return null;
    return getUpcomingDeadlines(
      evaluation.applicable.map((item) => item.rule),
      referenceDate,
      45
    );
  }, [evaluation.applicable, referenceDate]);

  const combinedRules = useMemo(() => {
    const list =
      statusFilter === "applicable"
        ? evaluation.applicable
        : statusFilter === "exempt"
          ? evaluation.exempt
          : [...evaluation.applicable, ...evaluation.exempt];

    if (categoryFilter === "all") return list;
    return list.filter((item) => item.rule.category === categoryFilter);
  }, [evaluation.applicable, evaluation.exempt, statusFilter, categoryFilter]);

  const riskScore = evaluation.riskScore;
  const riskMeta =
    riskScore <= 30
      ? {
          label: t.dashboard.kpiRiskLow,
          badgeClass: "bg-emerald-100 text-emerald-800",
          barClass: "bg-emerald-600",
        }
      : riskScore <= 65
        ? {
            label: t.dashboard.kpiRiskMedium,
            badgeClass: "bg-amber-100 text-amber-800",
            barClass: "bg-amber-500",
          }
        : {
            label: t.dashboard.kpiRiskHigh,
            badgeClass: "bg-rose-100 text-rose-800",
            barClass: "bg-rose-600",
          };

  return (
    <div className="space-y-6">
      {/* 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
              {t.dashboard.kpiRiskTitle}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${riskMeta.badgeClass}`}
            >
              {riskMeta.label}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold tracking-tight text-slate-900">
              {riskScore}
            </span>
            <span className="text-sm font-medium text-slate-500">/ 100</span>
          </div>
          <div
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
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

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
              {t.dashboard.kpiPenaltyTitle}
            </span>
            <IndianRupee className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            ₹{INR_FORMATTER.format(evaluation.penaltyExposureRs)}
          </p>
          <p className="mt-2 text-xs font-medium text-slate-500">
            {t.dashboard.kpiPenaltyNote}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
              {t.dashboard.kpiRulesTitle}
            </span>
            <ShieldAlert className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-4">
            <div>
              <span className="text-3xl font-bold tracking-tight text-indigo-700">
                {evaluation.applicable.length}
              </span>
              <span className="ml-1.5 text-xs font-semibold text-slate-600">
                {t.dashboard.kpiApplicableLabel}
              </span>
            </div>
            <div className="h-6 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <span className="text-3xl font-bold tracking-tight text-slate-500">
                {evaluation.exempt.length}
              </span>
              <span className="ml-1.5 text-xs font-semibold text-slate-500">
                {t.dashboard.kpiExemptLabel}
              </span>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {evaluation.applicable.length + evaluation.exempt.length}{" "}
            {t.dashboard.totalRulesTracked}
          </p>
        </div>
      </div>

      {/* Upcoming Deadlines Strip */}
      <section
        aria-labelledby="upcoming-deadlines-heading"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
      >
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          <h3
            id="upcoming-deadlines-heading"
            className="text-sm font-semibold text-slate-900"
          >
            {t.dashboard.deadlinesTitle}
          </h3>
        </div>

        {upcomingDeadlines === null ? (
          <div className="mt-3 flex gap-3 overflow-hidden" aria-busy="true">
            <div className="h-14 flex-1 animate-pulse rounded-xl bg-slate-100" />
            <div className="hidden h-14 flex-1 animate-pulse rounded-xl bg-slate-100 sm:block" />
            <div className="hidden h-14 flex-1 animate-pulse rounded-xl bg-slate-100 lg:block" />
            <span className="sr-only">{t.dashboard.deadlinesLoading}</span>
          </div>
        ) : upcomingDeadlines.length === 0 ? (
          <p className="mt-2.5 text-sm text-slate-600">
            {t.dashboard.deadlinesEmpty}
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {upcomingDeadlines.map((item) => {
              const urgent = item.daysRemaining <= 7;
              const localizedRule = getLocalizedRule(item.rule, language);
              return (
                <div
                  key={item.rule.id}
                  className={`rounded-xl border p-3 ${
                    urgent
                      ? "border-amber-300 bg-amber-50/70"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <p className="line-clamp-1 text-xs font-bold text-slate-900">
                    {localizedRule.name}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-700">
                      {t.dashboard.dueOn}{" "}
                      {formatDueDate(item.nextDueDate, language)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${
                        urgent
                          ? "bg-amber-200/80 text-amber-950"
                          : "bg-slate-200 text-slate-800"
                      }`}
                    >
                      {item.daysRemaining === 0
                        ? t.dashboard.dueToday
                        : `${item.daysRemaining} ${t.dashboard.daysLeft}`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Filter Tabs & Category Pills */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label={t.dashboard.filterApplicabilityAria}
          className="inline-flex flex-wrap gap-1.5"
        >
          {(
            [
              {
                key: "all",
                label: `${t.dashboard.filterAll} (${evaluation.applicable.length + evaluation.exempt.length})`,
              },
              {
                key: "applicable",
                label: `${t.dashboard.filterApplicable} (${evaluation.applicable.length})`,
              },
              {
                key: "exempt",
                label: `${t.dashboard.filterExempt} (${evaluation.exempt.length})`,
              },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                aria-pressed={active}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label={t.dashboard.filterCategoryAria}
            className="flex flex-wrap gap-1.5"
          >
            <button
              type="button"
              onClick={() => setCategoryFilter("all")}
              aria-pressed={categoryFilter === "all"}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                categoryFilter === "all"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {t.dashboard.allCategories}
            </button>
            {availableCategories.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {t.dashboard.categories[cat]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowActionPlan((prev) => !prev)}
            aria-expanded={showActionPlan}
            aria-controls="readiness-action-plan-panel"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
              showActionPlan
                ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            <span>{t.dashboard.actionPlanButton}</span>
            {showActionPlan ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Readiness Summary & Action Plan Export */}
      {showActionPlan && (
        <section
          id="readiness-action-plan-panel"
          aria-labelledby="readiness-action-plan-heading"
          className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs sm:p-6"
        >
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="readiness-action-plan-heading"
                  className="text-base font-bold text-slate-900"
                >
                  {t.dashboard.actionPlanTitle}
                </h3>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                  {actionPlan.verifiedCount} {t.dashboard.actionPlanVerifiedCount}
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                  {actionPlan.needsCheckCount} {t.dashboard.actionPlanNeedsCheckCount}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  {t.dashboard.actionPlanCompliantTitle}: {actionPlan.compliant.length}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {t.dashboard.actionPlanSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyActionPlan}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                {actionPlanCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    {t.dashboard.actionPlanCopied}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.dashboard.actionPlanCopy}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadActionPlan}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {t.dashboard.actionPlanDownload}
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Overdue */}
            <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4">
              <h4 className="text-xs font-bold tracking-wide text-rose-900 uppercase">
                {t.dashboard.actionPlanOverdueTitle} ({actionPlan.overdue.length})
              </h4>
              {actionPlan.overdue.length === 0 ? (
                <p className="mt-2 text-xs text-slate-600">
                  {t.dashboard.actionPlanNoneOverdue}
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {actionPlan.overdue.map((item) => {
                    const localized = getLocalizedRule(item.rule, language);
                    const dist = getLocalizedDistanceNote(
                      item,
                      profile,
                      language
                    );
                    return (
                      <li
                        key={item.rule.id}
                        className="rounded-lg border border-rose-200/80 bg-white p-2.5 text-xs"
                      >
                        <p className="font-bold text-slate-900">
                          {localized.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-600">
                          {item.rule.legalBasis}
                        </p>
                        <p className="mt-1 text-[11px] text-rose-800">{dist}</p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Pending */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
              <h4 className="text-xs font-bold tracking-wide text-amber-900 uppercase">
                {t.dashboard.actionPlanPendingTitle} ({actionPlan.pending.length})
              </h4>
              {actionPlan.pending.length === 0 ? (
                <p className="mt-2 text-xs text-slate-600">
                  {t.dashboard.actionPlanNonePending}
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {actionPlan.pending.map((item) => {
                    const localized = getLocalizedRule(item.rule, language);
                    return (
                      <li
                        key={item.rule.id}
                        className="rounded-lg border border-amber-200/80 bg-white p-2.5 text-xs"
                      >
                        <p className="font-bold text-slate-900">
                          {localized.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-600">
                          {localized.verifyNote}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Next Growth Cliffs */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
              <h4 className="text-xs font-bold tracking-wide text-indigo-900 uppercase">
                {t.dashboard.actionPlanCliffsTitle} ({cliffs.length})
              </h4>
              {cliffs.length === 0 ? (
                <p className="mt-2 text-xs text-slate-600">
                  {t.dashboard.actionPlanNoCliffs}
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {cliffs.map((cliff) => (
                    <li
                      key={`${cliff.metric}-${cliff.targetValue}`}
                      className="rounded-lg border border-indigo-200/80 bg-white p-2.5 text-xs font-medium text-slate-800"
                    >
                      {formatCliffLabel(cliff)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
            {t.dashboard.actionPlanDisclaimer}
          </p>
        </section>
      )}

      {/* Rule Cards */}
      {combinedRules.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          {t.dashboard.emptyRules}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {combinedRules.map((item) => {
            const { rule, applies } = item;
            const localizedRule = getLocalizedRule(rule, language);
            const localizedDistanceNote = getLocalizedDistanceNote(
              item,
              profile,
              language
            );
            const currentStatus: ComplianceStatus =
              statusMap[rule.id] ?? item.status;

            return (
              <article
                key={rule.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition ${
                  applies ? "border-slate-200" : "border-slate-200/80 bg-slate-50/50"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CATEGORY_COLORS[rule.category]}`}
                      >
                        {t.dashboard.categories[rule.category]}
                      </span>
                      {rule.verificationStatus === "verified" &&
                      rule.lastVerified ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {rule.verifyNote.toLowerCase().includes("secondary")
                            ? t.dashboard.verifiedSecondaryPrefix
                            : t.dashboard.verifiedPrefix}{" "}
                          ({rule.lastVerified})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.dashboard.needsVerification}
                        </span>
                      )}
                    </div>

                    {!applies && (
                      <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {t.dashboard.exemptBadge}
                      </span>
                    )}
                  </div>

                  <h4 className="mt-3 text-base font-bold text-slate-900">
                    {localizedRule.name}
                  </h4>
                  <p className="mt-0.5 text-xs font-medium text-slate-600">
                    {rule.legalBasis}
                  </p>

                  {rule.replacesAct && (
                    <p className="mt-2 inline-block rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">
                      <span className="font-semibold">
                        {t.dashboard.replacesPrefix}
                      </span>{" "}
                      {rule.replacesAct}
                    </p>
                  )}

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                    {localizedRule.plainExplanation}
                  </p>

                  {rule.verificationStatus === "needs-check" && (
                    <p className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-950">
                      {localizedRule.verifyNote}
                    </p>
                  )}

                  <p className="mt-2.5 text-xs font-medium text-slate-600">
                    {localizedDistanceNote}
                  </p>
                </div>

                <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    {rule.sourceUrl && (
                      <a
                        href={rule.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                      >
                        {t.dashboard.officialSource}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  {applies && (
                    <div className="flex flex-wrap items-center gap-2">
                      <div
                        role="group"
                        aria-label={`${t.dashboard.statusLabel}: ${localizedRule.name}`}
                        className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
                      >
                        {STATUS_OPTIONS.map((st) => {
                          const selected = currentStatus === st;
                          const selectedStyle =
                            st === "compliant"
                              ? "bg-emerald-600 text-white"
                              : st === "pending"
                                ? "bg-amber-500 text-white"
                                : "bg-rose-600 text-white";
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => onStatusChange(rule.id, st)}
                              aria-pressed={selected}
                              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                                selected
                                  ? selectedStyle
                                  : "text-slate-700 hover:bg-white"
                              }`}
                            >
                              {t.dashboard.statuses[st]}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => onDraftClick(rule)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.dashboard.draftPaperwork}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
