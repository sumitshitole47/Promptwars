"use client";

import { Factory, Globe, ShieldCheck } from "lucide-react";
import { LANGUAGE_OPTIONS, TRANSLATIONS } from "@/lib/i18n";
import type { SupportedLanguage } from "@/types/compliance";

interface HeaderProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
}

export function Header({ language, onLanguageChange }: HeaderProps) {
  const t = TRANSLATIONS[language];

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-start gap-3 sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {t.header.brand}
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
                <Factory className="h-3.5 w-3.5" aria-hidden="true" />
                {t.header.badge}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-600">{t.header.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Globe className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span id="language-switcher-label">{t.header.languageLabel}</span>
          </span>
          <div
            role="group"
            aria-labelledby="language-switcher-label"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const isActive = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  aria-pressed={isActive}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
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
        </div>
      </div>
    </header>
  );
}
