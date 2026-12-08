import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Page Not Found — NiyamSetu AI",
  description:
    "The requested page could not be found. Return to the NiyamSetu AI Maharashtra MSME compliance workspace.",
};

/**
 * Root Next.js App Router 404 fallback page providing direct navigation back to the workspace.
 *
 * @returns Accessible 404 recovery view with a link back to `/`.
 */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono text-xs font-bold text-indigo-800">
            404 • Not Found
          </span>
        </div>

        <h1 className="mt-4 text-xl leading-snug font-bold text-slate-900 sm:text-2xl">
          This page could not be found
        </h1>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
          The URL you opened does not match an active route in NiyamSetu AI.
          Return to the main compliance workspace to review Maharashtra MSME
          rules, simulate growth cliffs, or triage circulars.
        </p>

        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm leading-snug font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Back to NiyamSetu AI</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
