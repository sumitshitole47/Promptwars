"use client";

import { Bell, Factory, Globe, ShieldCheck } from "lucide-react";
import { LANGUAGE_OPTIONS, TRANSLATIONS } from "@/lib/i18n";
import type { SupportedLanguage } from "@/types/compliance";

/** Props accepted by `Header`. */
export interface HeaderProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  alertCount: number;
  hasCriticalAlerts: boolean;
  onOpenNotifications: () => void;
}

/**
 * Sticky top navigation header displaying the NiyamSetu AI brand title (`<h1>`),
 * Industries vertical badge, EN/HI/MR language toggle, and Notification Center bell trigger.
 *
 * @param props - Active language, alert badge state, and event callbacks.
 * @returns Sticky `<header>` landmark.
 */
export function Header({
  language,
  onLanguageChange,
  alertCount,
  hasCriticalAlerts,
  onOpenNotifications,
}: HeaderProps) {
  const t = TRANSLATIONS[language];
  const bellLabel =
    alertCount > 0
      ? `${t.notifications.bellAriaLabel} (${alertCount})`
      : t.notifications.bellAriaLabel;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 shadow-xs backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-start gap-3 sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-700/20">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight leading-snug text-slate-900 sm:text-2xl">
                {t.header.brand}
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs leading-snug font-semibold text-indigo-800">
                <Factory className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.header.badge}</span>
              </span>
            </div>
            <p className="mt-0.5 text-sm leading-snug text-slate-600">
              {t.header.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:shrink-0 sm:justify-end">
          <span className="inline-flex items-center gap-1.5 text-xs leading-snug font-medium text-slate-600">
            <Globe className="h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
            <span id="language-switcher-label">{t.header.languageLabel}</span>
          </span>
          <div
            role="group"
            aria-labelledby="language-switcher-label"
            className="inline-flex rounded-xl border border-slate-200/90 bg-slate-100 p-1 shadow-2xs"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const isActive = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  aria-pressed={isActive}
                  className={`inline-flex min-h-11 items-center justify-center rounded-lg px-3.5 py-2 text-xs leading-snug font-semibold transition sm:min-h-9 sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30 ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-700 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={bellLabel}
            className="relative inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 text-xs leading-snug font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 sm:min-h-9 sm:min-w-9 sm:px-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
          >
            <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">
              {t.notifications.bellLabel}
            </span>
            {alertCount > 0 && (
              <span
                className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] leading-none font-bold text-white tabular-nums ${
                  hasCriticalAlerts ? "bg-rose-600" : "bg-indigo-600"
                }`}
              >
                {alertCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
