"use client";

import { AlertTriangle, RefreshCw, RotateCcw } from "lucide-react";

/**
 * Root Next.js App Router error boundary displaying a safe, accessible recovery screen
 * without leaking internal stack traces or sensitive error details.
 *
 * @param props - Route segment error object and Next.js recovery callback.
 * @returns Accessible slate/indigo error recovery view.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: unknown;
  reset: () => void;
}) {
  const errorDigest =
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.trim().length > 0
      ? error.digest.trim()
      : null;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center px-4 py-12 sm:px-6">
      <div
        role="alert"
        className="w-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-800">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs leading-snug font-semibold tracking-wide text-indigo-700 uppercase">
              NiyamSetu AI
            </p>
            <h1 className="mt-1 text-xl leading-snug font-bold text-slate-900 sm:text-2xl">
              Something went wrong while loading the workspace
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-700">
          An unexpected rendering error interrupted this view. Your saved
          workshop profile and compliance statuses stored in this browser remain
          intact.
        </p>

        {errorDigest && (
          <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700">
            Reference ID: {errorDigest}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm leading-snug font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Try Again</span>
          </button>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm leading-snug font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
          >
            <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Reload Page</span>
          </button>
        </div>
      </div>
    </main>
  );
}
