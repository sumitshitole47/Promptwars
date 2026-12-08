"use client";

import {
  type DialogHTMLAttributes,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Bell, CalendarPlus, Send, X } from "lucide-react";
import { NotificationAlertList } from "@/components/notifications/NotificationAlertList";
import { NotificationDigestPanel } from "@/components/notifications/NotificationDigestPanel";
import { useCopyFeedback } from "@/hooks/useCopyFeedback";
import { isPointerOutsideDialog } from "@/lib/dialogUtils";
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

  const { copied: digestCopied, copy: copyDigest } = useCopyFeedback();
  const [actionStatus, setActionStatus] = useState<{
    tone: "success" | "warning" | "neutral";
    message: string;
  } | null>(null);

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
        pressedOutsideRef.current = isPointerOutsideDialog(
          dialog,
          e.clientX,
          e.clientY
        );
      }}
      onPointerUp={(e) => {
        if ("closedBy" in HTMLDialogElement.prototype) {
          pressedOutsideRef.current = false;
          return;
        }
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (
          pressedOutsideRef.current &&
          isPointerOutsideDialog(dialog, e.clientX, e.clientY)
        ) {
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
            <NotificationAlertList
              alerts={alerts}
              dismissedCount={prefs.dismissedIds.length}
              language={language}
              getAlertHeadline={getAlertHeadline}
              getAlertDetail={getAlertDetail}
              onDismissAlert={onDismissAlert}
              onRestoreDismissed={onRestoreDismissed}
              onNavigateTab={onNavigateTab}
              onClose={onClose}
            />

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
            <NotificationDigestPanel
              profile={profile}
              prefs={prefs}
              language={language}
              digestPreview={digestPreview}
              digestCopied={digestCopied}
              onUpdatePrefs={onUpdatePrefs}
              onCopyDigest={() => void copyDigest(digestPreview)}
            />
          </div>
        </div>
      )}
    </dialog>
  );
}
