"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
} from "lucide-react";
import {
  getLocalizedDistanceNote,
  getLocalizedRule,
  TRANSLATIONS,
} from "@/lib/i18n";
import type {
  BusinessProfile,
  ComplianceRule,
  ComplianceStatus,
  EvaluatedRule,
  RuleCategory,
  SupportedLanguage,
} from "@/types/compliance";

/** Props accepted by `ComplianceRuleCard`. */
export interface ComplianceRuleCardProps {
  item: EvaluatedRule;
  profile: BusinessProfile;
  currentStatus: ComplianceStatus;
  language: SupportedLanguage;
  onStatusChange: (ruleId: string, status: ComplianceStatus) => void;
  onDraftClick: (rule: ComplianceRule) => void;
}

const STATUS_OPTIONS: ComplianceStatus[] = ["compliant", "pending", "overdue"];

const CATEGORY_COLORS: Record<RuleCategory, string> = {
  labour: "bg-sky-50 text-sky-800 border-sky-200",
  tax: "bg-violet-50 text-violet-800 border-violet-200",
  safety: "bg-rose-50 text-rose-800 border-rose-200",
  environment: "bg-emerald-50 text-emerald-800 border-emerald-200",
  licence: "bg-indigo-50 text-indigo-800 border-indigo-200",
};

/**
 * Renders a single statutory compliance rule card with verification badges, threshold distance note,
 * official source link, interactive status controls, and a Draft Paperwork trigger when applicable.
 *
 * @param props - Evaluated rule entry, active profile, status override, language, and handlers.
 * @returns Styled rule `<article>` card.
 */
export function ComplianceRuleCard({
  item,
  profile,
  currentStatus,
  language,
  onStatusChange,
  onDraftClick,
}: ComplianceRuleCardProps) {
  const t = TRANSLATIONS[language];
  const { rule, applies } = item;
  const localizedRule = getLocalizedRule(rule, language);
  const localizedDistanceNote = getLocalizedDistanceNote(
    item,
    profile,
    language
  );

  return (
    <article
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
            {rule.verificationStatus === "verified" && rule.lastVerified ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs leading-snug font-semibold text-emerald-800 tabular-nums">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {rule.verifyNote.toLowerCase().includes("secondary")
                    ? t.dashboard.verifiedSecondaryPrefix
                    : t.dashboard.verifiedPrefix}{" "}
                  ({rule.lastVerified})
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs leading-snug font-semibold text-amber-900">
                <AlertTriangle
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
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

        <h3 className="mt-3 text-base leading-snug font-bold text-slate-900">
          {localizedRule.name}
        </h3>
        <p className="mt-0.5 text-xs leading-snug font-medium text-slate-600">
          {rule.legalBasis}
        </p>

        {rule.replacesAct && (
          <p className="mt-2.5 inline-block rounded-md border border-slate-200/80 bg-slate-100/80 px-2.5 py-1 text-xs leading-snug text-slate-700">
            <span className="font-semibold">{t.dashboard.replacesPrefix}</span>{" "}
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
              className="inline-flex min-h-11 items-center gap-1.5 rounded text-xs leading-snug font-semibold text-indigo-700 hover:text-indigo-900 hover:underline sm:min-h-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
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
}
