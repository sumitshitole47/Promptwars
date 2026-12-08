"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Clock,
  Copy,
  Download,
  MessageCircle,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import {
  getLocalizedDistanceNote,
  getLocalizedRule,
  TRANSLATIONS,
} from "@/lib/i18n";
import type {
  ReadinessActionPlan as ReadinessActionPlanData,
  ThresholdCliff,
} from "@/lib/insightHelpers";
import { COMPLIANCE_RULES } from "@/lib/rulesData";
import type { BusinessProfile, SupportedLanguage } from "@/types/compliance";

/** Props accepted by `ReadinessActionPlan`. */
export interface ReadinessActionPlanProps {
  profile: BusinessProfile;
  language: SupportedLanguage;
  actionPlan: ReadinessActionPlanData;
  cliffs: ThresholdCliff[];
}

/**
 * Renders the collapsible Readiness Summary & Action Plan export panel grouped by
 * Overdue, Pending, and Next Growth Cliffs, with Copy, `.txt` Download, and Share on WhatsApp.
 *
 * @param props - Active profile, language, action plan buckets, and upcoming threshold cliffs.
 * @returns Accessible readiness summary panel section.
 */
export function ReadinessActionPlan({
  profile,
  language,
  actionPlan,
  cliffs,
}: ReadinessActionPlanProps) {
  const t = TRANSLATIONS[language];
  const [actionPlanCopied, setActionPlanCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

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

  return (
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
              {actionPlan.needsCheckCount}{" "}
              {t.dashboard.actionPlanNeedsCheckCount}
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] leading-snug font-semibold text-slate-700 tabular-nums">
              {t.dashboard.actionPlanCompliantTitle}:{" "}
              {actionPlan.compliant.length}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {t.dashboard.actionPlanSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          <button
            type="button"
            onClick={() => void handleCopyActionPlan()}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs leading-snug font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-100 sm:min-h-9 sm:rounded-lg sm:px-3.5 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
          >
            {actionPlanCopied ? (
              <>
                <Check
                  className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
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
            <MessageCircle
              className="h-3.5 w-3.5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span>{t.dashboard.shareWhatsApp}</span>
          </a>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Overdue */}
        <div className="rounded-xl border border-rose-200 bg-white p-4 shadow-2xs">
          <h4 className="flex items-center gap-1.5 text-xs leading-snug font-bold tracking-wide text-rose-900 uppercase tabular-nums">
            <ShieldAlert
              className="h-3.5 w-3.5 shrink-0 text-rose-700"
              aria-hidden="true"
            />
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
                const dist = getLocalizedDistanceNote(item, profile, language);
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
            <Clock
              className="h-3.5 w-3.5 shrink-0 text-amber-800"
              aria-hidden="true"
            />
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
            <TrendingUp
              className="h-3.5 w-3.5 shrink-0 text-indigo-700"
              aria-hidden="true"
            />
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
  );
}
