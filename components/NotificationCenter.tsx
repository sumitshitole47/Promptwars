"use client";

import {
  type DialogHTMLAttributes,
  type PointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  BellRing,
  CalendarClock,
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldAlert,
  X,
} from "lucide-react";
import { TRANSLATIONS } from "@/lib/i18n";
import {
  buildAlertDigestPreview,
  generateComplianceIcs,
  resolveAlertRuleName,
} from "@/lib/notificationHelpers";
import type {
  BusinessProfile,
  EvaluatedRule,
  NotificationPreferences,
  OwnerAlert,
  SupportedLanguage,
} from "@/types/compliance";

/** Props accepted by `NotificationCenter`. */
export interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  profile: BusinessProfile;
  evaluatedRules: EvaluatedRule[];
  alerts: OwnerAlert[];
  prefs: NotificationPreferences;
  language: SupportedLanguage;
  referenceDate: Date | null;
  onUpdatePrefs: (patch: Partial<NotificationPreferences>) => void;
  onDismissAlert: (alertId: string) => void;
  onRestoreDismissed: () => void;
  onNavigateTab: (tab: "dashboard" | "circulars") => void;
}

const LEAD_DAYS_OPTIONS: Array<7 | 15 | 30> = [7, 15, 30];
const CHANNEL_OPTIONS: Array<NotificationPreferences["channel"]> = [
  "whatsapp",
  "email",
  "both",
];

function isPointerOutsideDialog(
  e: PointerEvent<HTMLDialogElement>,
  dialog: HTMLDialogElement
): boolean {
  const rect = dialog.getBoundingClientRect();
  return (
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom
  );
}

/**
 * Native slide-over `<dialog>` drawer surfacing active overdue/deadline/circular alerts,
 * RFC 5545 `.ics` calendar reminder downloads, browser notification tests, lead-window preferences,
 * and localized WhatsApp/Email digest previews.
 *
 * @param props - Drawer visibility, active alerts, preferences, profile, and callbacks.
 * @returns Native modal `<dialog>` drawer.
 */
export function NotificationCenter({
  isOpen,
  onClose,
  profile,
  evaluatedRules,
  alerts,
  prefs,
  language,
  referenceDate,
  onUpdatePrefs,
  onDismissAlert,
  onRestoreDismissed,
  onNavigateTab,
}: NotificationCenterProps) {
  const t = TRANSLATIONS[language];
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const copyTimerRef = useRef<number | null>(null);

  const [digestCopied, setDigestCopied] = useState(false);
  const [actionStatus, setActionStatus] = useState<{
    tone: "success" | "warning" | "neutral";
    message: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const digestPreview = useMemo(
    () => buildAlertDigestPreview(profile, alerts, language),
    [profile, alerts, language]
  );

  function getAlertHeadline(alert: OwnerAlert): string {
    if (alert.kind === "circular") {
      return alert.circularTitle ?? t.notifications.alertKindLabels.circular;
    }
    return resolveAlertRuleName(alert, language);
  }

  function getAlertDetail(alert: OwnerAlert): string {
    if (alert.kind === "circular") {
      return alert.circularSummary?.[language] ?? "";
    }
    if (alert.daysUntilDue === null || alert.daysUntilDue === undefined) {
      return t.notifications.alertOverdueCta;
    }
    if (alert.daysUntilDue === 0) {
      return t.notifications.alertDueToday;
    }
    return `${t.notifications.alertDueInDaysPrefix} ${alert.daysUntilDue} ${t.notifications.alertDueInDaysSuffix}`;
  }

  function handleDownloadIcs() {
    const refDate = referenceDate ?? new Date();
    const icsContent = generateComplianceIcs(profile, evaluatedRules, refDate);
    if (!icsContent.includes("BEGIN:VEVENT")) {
      setActionStatus({
        tone: "neutral",
        message: t.notifications.icsEmpty,
      });
      return;
    }

    const blob = new Blob([icsContent], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "niyamsetu-deadlines.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setActionStatus({
      tone: "success",
      message: t.notifications.icsDownloaded,
    });
  }

  async function handleSendTestBrowserAlert() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setActionStatus({
        tone: "warning",
        message: t.notifications.browserAlertUnsupported,
      });
      return;
    }

    try {
      let permission = window.Notification.permission;
      if (permission === "default") {
        permission = await window.Notification.requestPermission();
      }

      if (permission !== "granted") {
        setActionStatus({
          tone: "warning",
          message: t.notifications.browserAlertBlocked,
        });
        return;
      }

      const topAlert = alerts[0];
      const title = topAlert
        ? `${t.header.brand}: ${t.notifications.alertKindLabels[topAlert.kind]}`
        : t.notifications.browserAlertAllClearTitle;
      const body = topAlert
        ? `${profile.name} — ${getAlertHeadline(topAlert)} (${getAlertDetail(topAlert)})`
        : `${t.notifications.browserAlertAllClearBody} ${profile.name}`;

      new window.Notification(title, {
        body,
        tag: "niyamsetu-owner-alert",
      });

      setActionStatus({
        tone: "success",
        message: t.notifications.browserAlertSent,
      });
    } catch {
      setActionStatus({
        tone: "warning",
        message: t.notifications.browserAlertUnsupported,
      });
    }
  }

  async function handleCopyDigest() {
    try {
      await navigator.clipboard.writeText(digestPreview);
      setDigestCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setDigestCopied(false);
      }, 2000);
    } catch {
      setDigestCopied(false);
    }
  }

  const severityStyles: Record<OwnerAlert["severity"], string> = {
    critical: "border-rose-200 bg-rose-100 text-rose-900",
    high: "border-amber-200 bg-amber-100 text-amber-900",
    medium: "border-indigo-200 bg-indigo-100 text-indigo-900",
  };

  const cardBorderStyles: Record<OwnerAlert["severity"], string> = {
    critical: "border-rose-200 bg-rose-50/35",
    high: "border-amber-200 bg-amber-50/35",
    medium: "border-indigo-200 bg-indigo-50/35",
  };

  const closedByProps = {
    closedby: "any",
  } as DialogHTMLAttributes<HTMLDialogElement>;

  return (
    <dialog
      ref={dialogRef}
      {...closedByProps}
      aria-labelledby="notification-center-title"
      onClose={() => {
        setActionStatus(null);
        onClose();
      }}
      onPointerDown={(e) => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        pressedOutsideRef.current = isPointerOutsideDialog(e, dialog);
      }}
      onPointerUp={(e) => {
        if ("closedBy" in HTMLDialogElement.prototype) {
          pressedOutsideRef.current = false;
          return;
        }
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (pressedOutsideRef.current && isPointerOutsideDialog(e, dialog)) {
          onClose();
        }
        pressedOutsideRef.current = false;
      }}
      className="no-print m-0 ml-auto h-dvh max-h-dvh w-[min(100vw,36rem)] max-w-none rounded-none border-l border-slate-200 bg-white p-0 text-slate-900 shadow-2xl sm:rounded-l-2xl"
    >
      {isOpen && (
        <div className="flex h-full flex-col">
          {/* Drawer Header */}
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-slate-50/85 px-5 py-4 sm:px-6">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                  <Bell className="h-4 w-4" aria-hidden="true" />
                </span>
                <h1
                  id="notification-center-title"
                  className="text-base leading-snug font-bold text-slate-900 sm:text-lg"
                >
                  {t.notifications.title}
                </h1>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {t.notifications.subtitle}{" "}
                <span className="font-semibold text-slate-800">
                  {profile.name}
                </span>
              </p>
            </div>

            <button
              type="button"
              autoFocus
              onClick={onClose}
              aria-label={t.notifications.close}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-2xs transition hover:bg-slate-100 hover:text-slate-900 sm:min-h-9 sm:min-w-9 sm:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
            {/* Section 1 — Live Owner Alerts */}
            <section aria-labelledby="live-owner-alerts-heading">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="live-owner-alerts-heading"
                  className="text-xs leading-snug font-bold tracking-wide text-slate-700 uppercase tabular-nums"
                >
                  {t.notifications.liveAlertsTitle} ({alerts.length})
                </h2>
                {prefs.dismissedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={onRestoreDismissed}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs leading-snug font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 sm:min-h-8 sm:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {t.notifications.restoreDismissed} (
                      {prefs.dismissedIds.length})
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
                        className={`flex flex-col gap-2.5 rounded-xl border p-3.5 sm:flex-row sm:items-start sm:justify-between ${cardBorderStyles[alert.severity]}`}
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
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] leading-snug font-bold ${severityStyles[alert.severity]}`}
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
                              <span>
                                {t.notifications.alertKindLabels[alert.kind]}
                              </span>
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

            {/* Section 2 — Real Actionable Export & Live Test */}
            <section
              aria-labelledby="notification-actions-heading"
              className="rounded-xl border border-slate-200/90 bg-slate-50/75 p-4"
            >
              <h2
                id="notification-actions-heading"
                className="text-xs leading-snug font-bold tracking-wide text-slate-700 uppercase"
              >
                {t.notifications.actionsTitle}
              </h2>

              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs leading-snug font-semibold text-white shadow-2xs transition hover:bg-indigo-700 sm:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                >
                  <CalendarPlus
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t.notifications.downloadIcs}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleSendTestBrowserAlert()}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs leading-snug font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-100 sm:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                >
                  <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.notifications.sendTestAlert}</span>
                </button>
              </div>

              {actionStatus && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`mt-3 rounded-lg border px-3 py-2 text-xs leading-relaxed font-medium ${
                    actionStatus.tone === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : actionStatus.tone === "warning"
                        ? "border-amber-200 bg-amber-50 text-amber-950"
                        : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  {actionStatus.message}
                </p>
              )}
            </section>

            {/* Section 3 — Preferences & WhatsApp/Email Digest Preview */}
            <section
              aria-labelledby="notification-prefs-heading"
              className="space-y-4 rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs"
            >
              <h2
                id="notification-prefs-heading"
                className="text-xs leading-snug font-bold tracking-wide text-slate-700 uppercase"
              >
                {t.notifications.prefsTitle}
              </h2>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="flex min-h-11 items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2">
                  <input
                    id="notif-enable-deadlines"
                    type="checkbox"
                    checked={prefs.enableDeadlines}
                    onChange={(e) =>
                      onUpdatePrefs({ enableDeadlines: e.target.checked })
                    }
                    className="h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 accent-indigo-600 sm:h-4 sm:w-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                  />
                  <label
                    htmlFor="notif-enable-deadlines"
                    className="inline-flex min-h-11 cursor-pointer items-center text-xs leading-snug font-semibold text-slate-800 sm:min-h-8"
                  >
                    {t.notifications.enableDeadlines}
                  </label>
                </div>

                <div className="flex min-h-11 items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2">
                  <input
                    id="notif-enable-circulars"
                    type="checkbox"
                    checked={prefs.enableCirculars}
                    onChange={(e) =>
                      onUpdatePrefs({ enableCirculars: e.target.checked })
                    }
                    className="h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 accent-indigo-600 sm:h-4 sm:w-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                  />
                  <label
                    htmlFor="notif-enable-circulars"
                    className="inline-flex min-h-11 cursor-pointer items-center text-xs leading-snug font-semibold text-slate-800 sm:min-h-8"
                  >
                    {t.notifications.enableCirculars}
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <span
                    id="lead-window-label"
                    className="mb-1.5 block text-xs leading-snug font-semibold text-slate-700"
                  >
                    {t.notifications.leadWindowLabel}
                  </span>
                  <div
                    role="group"
                    aria-labelledby="lead-window-label"
                    className="inline-flex w-full rounded-xl border border-slate-200 bg-slate-100 p-1"
                  >
                    {LEAD_DAYS_OPTIONS.map((days) => {
                      const active = prefs.leadDays === days;
                      return (
                        <button
                          key={days}
                          type="button"
                          onClick={() => onUpdatePrefs({ leadDays: days })}
                          aria-pressed={active}
                          className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-lg px-2 py-1.5 text-xs leading-snug font-semibold tabular-nums transition sm:min-h-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30 ${
                            active
                              ? "bg-indigo-600 text-white shadow-2xs"
                              : "text-slate-700 hover:bg-white hover:text-slate-900"
                          }`}
                        >
                          {t.notifications.leadDaysOptions[days]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span
                    id="notif-channel-label"
                    className="mb-1.5 block text-xs leading-snug font-semibold text-slate-700"
                  >
                    {t.notifications.channelLabel}
                  </span>
                  <div
                    role="group"
                    aria-labelledby="notif-channel-label"
                    className="inline-flex w-full rounded-xl border border-slate-200 bg-slate-100 p-1"
                  >
                    {CHANNEL_OPTIONS.map((ch) => {
                      const active = prefs.channel === ch;
                      return (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => onUpdatePrefs({ channel: ch })}
                          aria-pressed={active}
                          className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-lg px-2 py-1.5 text-xs leading-snug font-semibold transition sm:min-h-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30 ${
                            active
                              ? "bg-indigo-600 text-white shadow-2xs"
                              : "text-slate-700 hover:bg-white hover:text-slate-900"
                          }`}
                        >
                          {t.notifications.channelOptions[ch]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs leading-snug text-slate-700">
                <span className="font-semibold text-slate-800">
                  {t.notifications.contactLabel}:{" "}
                </span>
                <span>
                  {profile.alertContact?.trim()
                    ? profile.alertContact.trim()
                    : t.notifications.contactNotSet}
                </span>
              </div>

              {/* Digest Preview Box */}
              <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/35 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-xs leading-snug font-bold text-slate-900">
                      {t.notifications.digestTitle}
                    </h3>
                    <span className="mt-1 inline-block rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] leading-snug font-semibold text-amber-900">
                      {t.notifications.previewBadge}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyDigest()}
                      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs leading-snug font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-100 sm:min-h-8 sm:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                    >
                      {digestCopied ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                            aria-hidden="true"
                          />
                          <span aria-live="polite">{t.notifications.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{t.notifications.copyDigest}</span>
                        </>
                      )}
                    </button>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(digestPreview.slice(0, 1500))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs leading-snug font-semibold text-emerald-900 shadow-2xs transition hover:bg-emerald-100 sm:min-h-8 sm:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700/30"
                    >
                      <MessageCircle
                        className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                      <span>{t.notifications.shareWhatsApp}</span>
                    </a>
                  </div>
                </div>

                <pre
                  lang={language}
                  className="mt-3 max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white p-3 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-slate-800"
                >
                  {digestPreview}
                </pre>
              </div>
            </section>
          </div>
        </div>
      )}
    </dialog>
  );
}
