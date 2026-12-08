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
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  IndianRupee,
  Info,
  MessageCircle,
  ShieldAlert,
  TrendingUp,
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
  const allApplicablePending =
    evaluation.applicable.length > 0 &&
    evaluation.applicable.every((item) => item.status === "pending");
  const riskMeta =
    riskScore <= 30
      ? {
          label: t.dashboard.kpiRiskLow,
          badgeClass: "border border-emerald-200 bg-emerald-100 text-emerald-900",
          barClass: "bg-emerald-600",
          accentBorder: "border-l-emerald-600",
          iconBg: "bg-emerald-50 text-emerald-700",
        }
      : riskScore <= 65
        ? {
            label: t.dashboard.kpiRiskMedium,
            badgeClass: "border border-amber-200 bg-amber-100 text-amber-900",
            barClass: "bg-amber-700",
            accentBorder: "border-l-amber-700",
            iconBg: "bg-amber-50 text-amber-800",
          }
        : {
            label: t.dashboard.kpiRiskHigh,
            badgeClass: "border border-rose-200 bg-rose-100 text-rose-900",
            barClass: "bg-rose-600",
            accentBorder: "border-l-rose-600",
            iconBg: "bg-rose-50 text-rose-700",
          };

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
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

      {/* Upcoming Deadlines Strip */}
      <section
        aria-labelledby="upcoming-deadlines-heading"
        className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5"
      >
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
          <h3
            id="upcoming-deadlines-heading"
            className="text-sm leading-snug font-semibold text-slate-900"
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
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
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
                  className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                    urgent
                      ? "border-amber-300 bg-amber-50/70"
                      : "border-slate-200/90 bg-slate-50/80"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-2 text-xs leading-snug font-bold text-slate-900">
                      {localizedRule.name}
                    </p>
                    {item.rule.verificationStatus === "needs-check" && (
                      <span className="shrink-0 rounded-full border border-amber-300 bg-amber-100/90 px-2 py-0.5 text-[10px] leading-tight font-semibold text-amber-950">
                        {t.dashboard.dateUnverified}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-xs">
                    <span className="font-mono text-slate-700 tabular-nums">
                      {t.dashboard.dueOn}{" "}
                      {formatDueDate(item.nextDueDate, language)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] leading-snug font-semibold tabular-nums ${
                        urgent
                          ? "border border-amber-300 bg-amber-100 text-amber-950"
                          : "bg-slate-200/90 text-slate-800"
                      }`}
                    >
                      {urgent && (
                        <AlertTriangle className="h-3 w-3 shrink-0 text-amber-800" aria-hidden="true" />
                      )}
                      <span>
                        {item.daysRemaining === 0
                          ? t.dashboard.dueToday
                          : `${item.daysRemaining} ${t.dashboard.daysLeft}`}
                      </span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Filter Tabs & Category Pills */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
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
                className={`inline-flex min-h-11 items-center justify-center rounded-xl px-3.5 py-2 text-xs leading-snug font-semibold tabular-nums transition sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30 ${
                  active
                    ? "bg-indigo-600 text-white shadow-2xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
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
              className={`inline-flex min-h-11 items-center justify-center rounded-full border px-3.5 py-2 text-xs leading-snug font-medium transition sm:min-h-8 sm:px-3 sm:py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30 ${
                categoryFilter === "all"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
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
                  className={`inline-flex min-h-11 items-center justify-center rounded-full border px-3.5 py-2 text-xs leading-snug font-medium transition sm:min-h-8 sm:px-3 sm:py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30 ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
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
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs leading-snug font-semibold shadow-2xs transition sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30 ${
              showActionPlan
                ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5 shrink-0 text-indigo-600" aria-hidden="true" />
            <span>{t.dashboard.actionPlanButton}</span>
            {showActionPlan ? (
              <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Readiness Summary & Action Plan Export */}
      {showActionPlan && (
        <section
          id="readiness-action-plan-panel"
          aria-labelledby="readiness-action-plan-heading"
          className="rounded-2xl border border-indigo-200/70 bg-slate-50/90 p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-col gap-3 border-b border-indigo-200/60 pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="readiness-action-plan-heading"
                  className="text-base leading-snug font-bold text-slate-900"
                >
                  {t.dashboard.actionPlanTitle}
                </h3>
                <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-[11px] leading-snug font-semibold text-emerald-900 tabular-nums">
                  {actionPlan.verifiedCount} {t.dashboard.actionPlanVerifiedCount}
                </span>
                <span className="rounded-full border border-amber-200 bg-amber-100 px-2.5 py-0.5 text-[11px] leading-snug font-semibold text-amber-900 tabular-nums">
                  {actionPlan.needsCheckCount} {t.dashboard.actionPlanNeedsCheckCount}
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] leading-snug font-semibold text-slate-700 tabular-nums">
                  {t.dashboard.actionPlanCompliantTitle}: {actionPlan.compliant.length}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {t.dashboard.actionPlanSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              <button
                type="button"
                onClick={handleCopyActionPlan}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs leading-snug font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-100 sm:min-h-9 sm:rounded-lg sm:px-3.5 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
              >
                {actionPlanCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                    <span>{t.dashboard.actionPlanCopied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.dashboard.actionPlanCopy}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadActionPlan}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs leading-snug font-semibold text-white shadow-xs transition hover:bg-indigo-700 sm:min-h-9 sm:rounded-lg sm:px-3.5 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.dashboard.actionPlanDownload}</span>
              </button>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(actionPlan.plainText.slice(0, 1500))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs leading-snug font-semibold text-emerald-900 shadow-2xs transition hover:bg-emerald-100 sm:min-h-9 sm:rounded-lg sm:px-3.5 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700/30"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>{t.dashboard.shareWhatsApp}</span>
              </a>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Overdue */}
            <div className="rounded-xl border border-rose-200 bg-white p-4 shadow-2xs">
              <h4 className="flex items-center gap-1.5 text-xs leading-snug font-bold tracking-wide text-rose-900 uppercase tabular-nums">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-rose-700" aria-hidden="true" />
                <span>
                  {t.dashboard.actionPlanOverdueTitle} ({actionPlan.overdue.length})
                </span>
              </h4>
              {actionPlan.overdue.length === 0 ? (
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {t.dashboard.actionPlanNoneOverdue}
                </p>
              ) : (
                <ul className="mt-2.5 space-y-2">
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
                        className="rounded-lg border border-rose-200/80 bg-rose-50/40 p-2.5 text-xs"
                      >
                        <p className="leading-snug font-bold text-slate-900">
                          {localized.name}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                          {item.rule.legalBasis}
                        </p>
                        <p className="mt-1 text-[11px] leading-snug text-rose-800">
                          {dist}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Pending */}
            <div className="rounded-xl border border-amber-200 bg-white p-4 shadow-2xs">
              <h4 className="flex items-center gap-1.5 text-xs leading-snug font-bold tracking-wide text-amber-900 uppercase tabular-nums">
                <Clock className="h-3.5 w-3.5 shrink-0 text-amber-800" aria-hidden="true" />
                <span>
                  {t.dashboard.actionPlanPendingTitle} ({actionPlan.pending.length})
                </span>
              </h4>
              {actionPlan.pending.length === 0 ? (
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {t.dashboard.actionPlanNonePending}
                </p>
              ) : (
                <ul className="mt-2.5 space-y-2">
                  {actionPlan.pending.map((item) => {
                    const localized = getLocalizedRule(item.rule, language);
                    return (
                      <li
                        key={item.rule.id}
                        className="rounded-lg border border-amber-200/80 bg-amber-50/40 p-2.5 text-xs"
                      >
                        <p className="leading-snug font-bold text-slate-900">
                          {localized.name}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                          {localized.verifyNote}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Next Growth Cliffs */}
            <div className="rounded-xl border border-indigo-200 bg-white p-4 shadow-2xs">
              <h4 className="flex items-center gap-1.5 text-xs leading-snug font-bold tracking-wide text-indigo-900 uppercase tabular-nums">
                <TrendingUp className="h-3.5 w-3.5 shrink-0 text-indigo-700" aria-hidden="true" />
                <span>
                  {t.dashboard.actionPlanCliffsTitle} ({cliffs.length})
                </span>
              </h4>
              {cliffs.length === 0 ? (
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {t.dashboard.actionPlanNoCliffs}
                </p>
              ) : (
                <ul className="mt-2.5 space-y-2">
                  {cliffs.map((cliff) => (
                    <li
                      key={`${cliff.metric}-${cliff.targetValue}`}
                      className="rounded-lg border border-indigo-200/80 bg-indigo-50/40 p-2.5 text-xs leading-snug font-medium text-slate-800 tabular-nums"
                    >
                      {formatCliffLabel(cliff)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <p className="mt-4 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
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
                className={`flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition-shadow hover:shadow-md ${
                  applies
                    ? "border-slate-200/80 bg-white"
                    : "border-slate-200/80 bg-slate-50/75"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs leading-snug font-semibold ${CATEGORY_COLORS[rule.category]}`}
                      >
                        {t.dashboard.categories[rule.category]}
                      </span>
                      {rule.verificationStatus === "verified" &&
                      rule.lastVerified ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs leading-snug font-semibold text-emerald-800 tabular-nums">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {rule.verifyNote.toLowerCase().includes("secondary")
                              ? t.dashboard.verifiedSecondaryPrefix
                              : t.dashboard.verifiedPrefix}{" "}
                            ({rule.lastVerified})
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs leading-snug font-semibold text-amber-900">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{t.dashboard.needsVerification}</span>
                        </span>
                      )}
                    </div>

                    {!applies && (
                      <span className="shrink-0 rounded-full border border-slate-300/70 bg-slate-200/80 px-2.5 py-0.5 text-xs leading-snug font-semibold text-slate-700">
                        {t.dashboard.exemptBadge}
                      </span>
                    )}
                  </div>

                  <h4 className="mt-3 text-base leading-snug font-bold text-slate-900">
                    {localizedRule.name}
                  </h4>
                  <p className="mt-0.5 text-xs leading-snug font-medium text-slate-600">
                    {rule.legalBasis}
                  </p>

                  {rule.replacesAct && (
                    <p className="mt-2.5 inline-block rounded-md border border-slate-200/80 bg-slate-100/80 px-2.5 py-1 text-xs leading-snug text-slate-700">
                      <span className="font-semibold">
                        {t.dashboard.replacesPrefix}
                      </span>{" "}
                      {rule.replacesAct}
                    </p>
                  )}

                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    {localizedRule.plainExplanation}
                  </p>

                  {rule.verificationStatus === "needs-check" && (
                    <p className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50/75 px-3 py-2 text-xs leading-relaxed text-amber-950">
                      {localizedRule.verifyNote}
                    </p>
                  )}

                  <p className="mt-2.5 text-xs leading-snug font-medium text-slate-600 tabular-nums">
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
                        className="inline-flex min-h-11 items-center gap-1.5 text-xs leading-snug font-semibold text-indigo-700 hover:text-indigo-900 hover:underline sm:min-h-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30 rounded"
                      >
                        <span>{t.dashboard.officialSource}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  {applies && (
                    <div className="flex flex-wrap items-center gap-2">
                      <div
                        role="group"
                        aria-label={`${t.dashboard.statusLabel}: ${localizedRule.name}`}
                        className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-100 p-0.5 sm:flex-nowrap sm:rounded-lg"
                      >
                        {STATUS_OPTIONS.map((st) => {
                          const selected = currentStatus === st;
                          const selectedStyle =
                            st === "compliant"
                              ? "bg-emerald-700 text-white shadow-2xs"
                              : st === "pending"
                                ? "bg-amber-700 text-white shadow-2xs"
                                : "bg-rose-600 text-white shadow-2xs";
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => onStatusChange(rule.id, st)}
                              aria-pressed={selected}
                              className={`inline-flex min-h-11 items-center justify-center rounded-lg px-3 py-2 text-xs leading-snug font-semibold transition sm:min-h-8 sm:rounded-md sm:px-2.5 sm:py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30 ${
                                selected
                                  ? selectedStyle
                                  : "text-slate-700 hover:bg-white hover:text-slate-900"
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
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs leading-snug font-semibold text-white shadow-2xs transition hover:bg-indigo-700 sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{t.dashboard.draftPaperwork}</span>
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
