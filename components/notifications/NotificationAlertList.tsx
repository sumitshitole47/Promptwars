"use client";

import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CalendarClock,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { TRANSLATIONS } from "@/lib/i18n";
import type { OwnerAlert, SupportedLanguage } from "@/types/compliance";

/** Props accepted by `NotificationAlertList`. */
export interface NotificationAlertListProps {
  /** Active (non-dismissed) owner alerts. */
  alerts: OwnerAlert[];
  /** Count of previously dismissed alert IDs available to restore. */
  dismissedCount: number;
  /** Active UI language. */
  language: SupportedLanguage;
  /** Resolves a localized headline for a given owner alert. */
  getAlertHeadline: (alert: OwnerAlert) => string;
  /** Resolves a localized detail line for a given owner alert. */
  getAlertDetail: (alert: OwnerAlert) => string;
  /** Dismisses a single alert by ID. */
  onDismissAlert: (alertId: string) => void;
  /** Restores all dismissed alerts. */
  onRestoreDismissed: () => void;
  /** Switches the active workspace tab before closing the drawer. */
  onNavigateTab: (tab: "dashboard" | "circulars") => void;
  /** Closes the Notification Center drawer. */
  onClose: () => void;
}

const SEVERITY_STYLES: Record<OwnerAlert["severity"], string> = {
  critical: "border-rose-200 bg-rose-100 text-rose-900",
  high: "border-amber-200 bg-amber-100 text-amber-900",
  medium: "border-indigo-200 bg-indigo-100 text-indigo-900",
};

const CARD_BORDER_STYLES: Record<OwnerAlert["severity"], string> = {
  critical: "border-rose-200 bg-rose-50/35",
  high: "border-amber-200 bg-amber-50/35",
  medium: "border-indigo-200 bg-indigo-50/35",
};

/**
 * Pure presentational list of active owner compliance alerts inside the
 * Notification Center drawer, with empty-state recovery and restore-dismissed control.
 *
 * @param props - Alert items, localized formatters, and dismissal/navigation callbacks.
 * @returns Live owner alerts section.
 */
export function NotificationAlertList({
  alerts,
  dismissedCount,
  language,
  getAlertHeadline,
  getAlertDetail,
  onDismissAlert,
  onRestoreDismissed,
  onNavigateTab,
  onClose,
}: NotificationAlertListProps) {
  const t = TRANSLATIONS[language];

  return (
    <section aria-labelledby="live-owner-alerts-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="live-owner-alerts-heading"
          className="text-xs leading-snug font-bold tracking-wide text-slate-700 uppercase tabular-nums"
        >
          {t.notifications.liveAlertsTitle} ({alerts.length})
        </h2>
        {dismissedCount > 0 && (
          <button
            type="button"
            onClick={onRestoreDismissed}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs leading-snug font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 sm:min-h-8 sm:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {t.notifications.restoreDismissed} ({dismissedCount})
            </span>
          </button>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/75 p-4">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs leading-snug font-bold text-emerald-950">
              {t.notifications.emptyAlertsTitle}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-emerald-800">
              {t.notifications.emptyAlertsBody}
            </p>
          </div>
        </div>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {alerts.map((alert) => {
            const headline = getAlertHeadline(alert);
            const detail = getAlertDetail(alert);
            const KindIcon =
              alert.kind === "overdue"
                ? ShieldAlert
                : alert.kind === "circular"
                  ? BellRing
                  : CalendarClock;
            const targetTab =
              alert.kind === "circular" ? "circulars" : "dashboard";
            const ctaLabel =
              alert.kind === "circular"
                ? t.notifications.alertCircularCta
                : t.notifications.alertOverdueCta;

            return (
              <li
                key={alert.id}
                className={`flex flex-col gap-2.5 rounded-xl border p-3.5 sm:flex-row sm:items-start sm:justify-between ${CARD_BORDER_STYLES[alert.severity]}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab(targetTab);
                    onClose();
                  }}
                  className="min-w-0 flex-1 rounded-lg text-left transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] leading-snug font-bold ${SEVERITY_STYLES[alert.severity]}`}
                    >
                      {alert.severity === "critical" && (
                        <AlertTriangle
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {t.notifications.severityLabels[alert.severity]}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] leading-snug font-semibold text-slate-700">
                      <KindIcon
                        className="h-3 w-3 shrink-0 text-indigo-600"
                        aria-hidden="true"
                      />
                      <span>{t.notifications.alertKindLabels[alert.kind]}</span>
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-snug font-bold text-slate-900">
                    {headline}
                  </p>
                  {detail && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-700 tabular-nums">
                      {detail}
                    </p>
                  )}
                  <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] leading-snug font-semibold text-indigo-700">
                    <span>{ctaLabel}</span>
                    <ArrowRight
                      className="h-3 w-3 shrink-0"
                      aria-hidden="true"
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onDismissAlert(alert.id)}
                  aria-label={`${t.notifications.dismiss}: ${headline}`}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs leading-snug font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-100 hover:text-slate-900 sm:min-h-8 sm:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                >
                  {t.notifications.dismiss}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
