"use client";

import { Check, Copy, MessageCircle } from "lucide-react";
import { TRANSLATIONS } from "@/lib/i18n";
import type {
  BusinessProfile,
  NotificationPreferences,
  SupportedLanguage,
} from "@/types/compliance";

/** Props accepted by `NotificationDigestPanel`. */
export interface NotificationDigestPanelProps {
  /** Active workshop profile (used for alert contact display). */
  profile: BusinessProfile;
  /** Current owner notification preferences. */
  prefs: NotificationPreferences;
  /** Active UI language. */
  language: SupportedLanguage;
  /** Preformatted localized WhatsApp/Email digest message. */
  digestPreview: string;
  /** Whether the digest was recently copied to the clipboard. */
  digestCopied: boolean;
  /** Updates one or more notification preference fields. */
  onUpdatePrefs: (patch: Partial<NotificationPreferences>) => void;
  /** Copies the formatted digest text to the clipboard. */
  onCopyDigest: () => void;
}

const LEAD_DAYS_OPTIONS: Array<7 | 15 | 30> = [7, 15, 30];
const CHANNEL_OPTIONS: Array<NotificationPreferences["channel"]> = [
  "whatsapp",
  "email",
  "both",
];

/**
 * Pure presentational preferences and localized WhatsApp/Email digest preview
 * section inside the Notification Center drawer.
 *
 * @param props - Profile, preferences, digest text, copy state, and update callbacks.
 * @returns Preferences and digest preview section.
 */
export function NotificationDigestPanel({
  profile,
  prefs,
  language,
  digestPreview,
  digestCopied,
  onUpdatePrefs,
  onCopyDigest,
}: NotificationDigestPanelProps) {
  const t = TRANSLATIONS[language];

  return (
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
              onClick={onCopyDigest}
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
  );
}
