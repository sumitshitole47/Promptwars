"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  ClipboardList,
} from "lucide-react";
import { ComplianceRuleCard } from "@/components/dashboard/ComplianceRuleCard";
import { KpiSummaryStrip } from "@/components/dashboard/KpiSummaryStrip";
import { ReadinessActionPlan } from "@/components/dashboard/ReadinessActionPlan";
import { getUpcomingDeadlines } from "@/lib/complianceEngine";
import { formatDueDate, getLocalizedRule, TRANSLATIONS } from "@/lib/i18n";
import {
  buildReadinessActionPlan,
  computeThresholdRadar,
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

/** Props accepted by `ComplianceDashboard`. */
export interface ComplianceDashboardProps {
  profile: BusinessProfile;
  evaluation: EvaluationResult;
  statusMap: Record<string, ComplianceStatus>;
  language: SupportedLanguage;
  referenceDate: Date | null;
  onStatusChange: (ruleId: string, status: ComplianceStatus) => void;
  onDraftClick: (rule: ComplianceRule) => void;
}

type StatusFilter = "all" | "applicable" | "exempt";

/**
 * Main compliance workspace dashboard showing KPI summary cards, upcoming 45-day IST deadlines,
 * applicability/category filters, collapsible Readiness Action Plan export, and evaluated rule cards.
 *
 * @param props - Active profile, evaluation breakdown, status map, language, IST date, and callbacks.
 * @returns Compliance dashboard tab panel view.
 */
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

  return (
    <div className="space-y-6">
      <h2 id="compliance-dashboard-heading" className="sr-only">
        {t.tabs.dashboard}
      </h2>

      {/* KPI Summary Cards */}
      <KpiSummaryStrip evaluation={evaluation} language={language} />

      {/* Upcoming Deadlines Strip */}
      <section
        aria-labelledby="upcoming-deadlines-heading"
        className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5"
      >
        <div className="flex items-center gap-2">
          <CalendarClock
            className="h-4 w-4 shrink-0 text-indigo-600"
            aria-hidden="true"
          />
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
                        <AlertTriangle
                          className="h-3 w-3 shrink-0 text-amber-800"
                          aria-hidden="true"
                        />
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
            <ClipboardList
              className="h-3.5 w-3.5 shrink-0 text-indigo-600"
              aria-hidden="true"
            />
            <span>{t.dashboard.actionPlanButton}</span>
            {showActionPlan ? (
              <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Readiness Summary & Action Plan Export */}
      {showActionPlan && (
        <ReadinessActionPlan
          profile={profile}
          language={language}
          actionPlan={actionPlan}
          cliffs={cliffs}
        />
      )}

      {/* Rule Cards */}
      {combinedRules.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          {t.dashboard.emptyRules}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {combinedRules.map((item) => (
            <ComplianceRuleCard
              key={item.rule.id}
              item={item}
              profile={profile}
              currentStatus={statusMap[item.rule.id] ?? item.status}
              language={language}
              onStatusChange={onStatusChange}
              onDraftClick={onDraftClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}
