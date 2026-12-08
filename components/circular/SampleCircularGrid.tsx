"use client";

import { BellRing, Loader2, Sparkles } from "lucide-react";
import { getLocalizedSampleCircular, TRANSLATIONS } from "@/lib/i18n";
import { SAMPLE_CIRCULARS } from "@/lib/rulesData";
import type { SupportedLanguage } from "@/types/compliance";

/** Props accepted by `SampleCircularGrid`. */
export interface SampleCircularGridProps {
  /** Active UI language for localized circular copy and button labels. */
  language: SupportedLanguage;
  /** Currently loading circular ID (or `"custom"`), or `null` when idle. */
  loadingTarget: string | null;
  /** Whether any triage request is currently in flight. */
  isLoading: boolean;
  /** Handler invoked when the user clicks "Analyze Impact" on a sample circular. */
  onAnalyzeSample: (circularId: string, title: string) => void;
}

/**
 * Pure presentational grid displaying the 5 preloaded illustrative government
 * circulars with localized copy and one-click impact triage triggers.
 *
 * @param props - Language, loading state, and sample analysis handler.
 * @returns Sample circulars watchlist section.
 */
export function SampleCircularGrid({
  language,
  loadingTarget,
  isLoading,
  onAnalyzeSample,
}: SampleCircularGridProps) {
  const t = TRANSLATIONS[language];

  return (
    <section
      aria-labelledby="sample-circulars-heading"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6"
    >
      <div className="flex items-center gap-2">
        <BellRing
          className="h-5 w-5 shrink-0 text-indigo-600"
          aria-hidden="true"
        />
        <h3
          id="sample-circulars-heading"
          className="text-lg leading-snug font-bold text-slate-900"
        >
          {t.circulars.samplesTitle}
        </h3>
      </div>
      <p className="mt-1 text-sm leading-relaxed text-slate-600">
        {t.circulars.samplesSubtitle}
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {SAMPLE_CIRCULARS.map((circular) => {
          const loadingThis = loadingTarget === circular.id;
          const localizedCircular = getLocalizedSampleCircular(
            circular,
            language
          );
          return (
            <article
              key={circular.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 transition hover:border-slate-300 hover:bg-white hover:shadow-xs"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] leading-snug font-semibold text-amber-900">
                    {t.circulars.sampleBadge}
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                    {circular.date}
                  </span>
                </div>
                <h4 className="mt-2.5 text-sm leading-snug font-bold text-slate-900">
                  {localizedCircular.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {localizedCircular.body}
                </p>
              </div>

              <div className="mt-3.5 pt-1">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() =>
                    onAnalyzeSample(circular.id, localizedCircular.title)
                  }
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs leading-snug font-semibold text-white shadow-2xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                >
                  {loadingThis ? (
                    <>
                      <Loader2
                        className="h-3.5 w-3.5 shrink-0 animate-spin"
                        aria-hidden="true"
                      />
                      <span>{t.circulars.analyzing}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t.circulars.analyzeImpact}</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
