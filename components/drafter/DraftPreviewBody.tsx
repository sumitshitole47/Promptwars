"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { TRANSLATIONS } from "@/lib/i18n";
import type {
  DraftDocumentResult,
  SupportedLanguage,
} from "@/types/compliance";

/** Props accepted by `DraftPreviewBody`. */
export interface DraftPreviewBodyProps {
  /** Drafted statutory document payload returned by `/api/draft-document`. */
  result: DraftDocumentResult;
  /** Active UI language. */
  language: SupportedLanguage;
  /** Checked state map for missing-field checklist items. */
  checkedFields: Record<string, boolean>;
  /** Toggles a missing-field checklist item. */
  onToggleField: (field: string) => void;
  /** Regenerates the draft in the currently active UI language. */
  onRegenerateInLanguage: () => void;
}

function renderHighlightedText(text: string) {
  const parts = text.split(/(\[FILL:[^\]]*\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith("[FILL:") && part.endsWith("]")) {
      return (
        <mark
          key={idx}
          className="rounded bg-amber-100 px-1 py-0.5 font-semibold text-amber-950 ring-1 ring-amber-300 print:bg-transparent print:ring-0"
        >
          {part}
        </mark>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

/**
 * Pure presentational body for `DocumentDrafterModal` rendering the language-mismatch
 * regenerate banner, interactive missing-fields verification checklist, and the
 * `#printable-draft` statutory document preview with `[FILL: ...]` highlights.
 *
 * @param props - Draft result, UI language, checklist state, and callbacks.
 * @returns Draft preview body elements.
 */
export function DraftPreviewBody({
  result,
  language,
  checkedFields,
  onToggleField,
  onRegenerateInLanguage,
}: DraftPreviewBodyProps) {
  const t = TRANSLATIONS[language];

  return (
    <>
      {/* Language mismatch regenerate bar */}
      {result.language !== language && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-xs text-indigo-950">
          <span className="leading-snug">{t.modal.languageMismatchHint}</span>
          <button
            type="button"
            onClick={onRegenerateInLanguage}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 font-semibold text-white hover:bg-indigo-700 sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
          >
            <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.modal.regenerate}</span>
          </button>
        </div>
      )}

      {/* Missing Fields Verification Checklist (hidden on print) */}
      <div className="no-print rounded-xl border border-slate-200/90 bg-slate-50/90 p-4">
        <h2 className="text-xs leading-snug font-bold tracking-wide text-slate-800 uppercase">
          {t.modal.checklistTitle}
        </h2>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
          {t.modal.checklistSubtitle}
        </p>
        {result.missingFields.length === 0 ? (
          <p className="mt-2 text-xs text-slate-600">
            {t.modal.checklistEmpty}
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {result.missingFields.map((field, index) => {
              const checkboxId = `missing-field-${index}`;
              const checked = Boolean(checkedFields[field]);
              return (
                <label
                  key={field}
                  htmlFor={checkboxId}
                  className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs leading-snug transition sm:min-h-10 ${
                    checked
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900 line-through"
                      : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
                  }`}
                >
                  <input
                    id={checkboxId}
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleField(field)}
                    className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                  />
                  <span className="min-w-0">{field}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Printable Draft Container */}
      <div
        id="printable-draft"
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5"
      >
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
          <div className="flex items-start gap-2">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <div className="leading-relaxed">
              <span className="font-bold">{t.modal.disclaimerLabel}: </span>
              <span>{result.disclaimer}</span>
            </div>
          </div>
        </div>

        <pre
          lang={result.language}
          className="rounded-lg border border-slate-200/70 bg-slate-50/70 p-4 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-slate-900 sm:text-[13px] print:border-0 print:bg-white print:p-0"
        >
          {renderHighlightedText(result.documentText)}
        </pre>
      </div>
    </>
  );
}
