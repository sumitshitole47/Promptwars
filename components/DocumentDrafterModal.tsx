"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Printer, RefreshCw, X } from "lucide-react";
import { DraftPreviewBody } from "@/components/drafter/DraftPreviewBody";
import { useCopyFeedback } from "@/hooks/useCopyFeedback";
import { ClientApiError, isDraftResponse, postJson } from "@/lib/clientApi";
import { isPointerOutsideDialog } from "@/lib/dialogUtils";
import {
  getLocalizedRule,
  localizeValidationError,
  TRANSLATIONS,
} from "@/lib/i18n";
import type {
  BusinessProfile,
  ComplianceRule,
  DraftDocumentResult,
  SupportedLanguage,
} from "@/types/compliance";

/** Props accepted by `DocumentDrafterModal`. */
export interface DocumentDrafterModalProps {
  rule: ComplianceRule | null;
  profile: BusinessProfile;
  language: SupportedLanguage;
  onClose: () => void;
}

/** Options for fetching a pre-filled statutory draft via `/api/draft-document`. */
export interface DraftFetchOptions {
  targetRule: ComplianceRule;
  targetLanguage: SupportedLanguage;
  activeProfile: BusinessProfile;
  networkErrorMsg: string;
  requestFailedMsg: string;
  signal?: AbortSignal;
}

function sanitizeFilename(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "statutory-draft";
}

/**
 * Native `<dialog>` modal that fetches and displays a pre-filled multilingual statutory draft
 * with checkable missing fields, Copy, `.txt` Download, Print (`#printable-draft`), and
 * on-demand language regeneration.
 *
 * @param props - Active rule to draft, workshop profile, language, and close handler.
 * @returns Native modal `<dialog>` element.
 */
export function DocumentDrafterModal({
  rule,
  profile,
  language,
  onClose,
}: DocumentDrafterModalProps) {
  const t = TRANSLATIONS[language];
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const wasOpenRef = useRef(false);
  const lastFetchedRuleIdRef = useRef<string | null>(null);
  const latestContextRef = useRef({
    profile,
    language,
    networkError: t.modal.networkError,
    requestFailed: t.modal.requestFailed,
  });

  const { copied, copy: copyDraft, reset: resetCopy } = useCopyFeedback();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DraftDocumentResult | null>(null);
  const [checkedFields, setCheckedFields] = useState<Record<string, boolean>>(
    {}
  );
  const [trackedRuleId, setTrackedRuleId] = useState<string | null>(null);

  const currentRuleId = rule?.id ?? null;
  if (currentRuleId !== trackedRuleId) {
    setTrackedRuleId(currentRuleId);
    setResult(null);
    setError(null);
    setCheckedFields({});
  }

  useEffect(() => {
    latestContextRef.current = {
      profile,
      language,
      networkError: t.modal.networkError,
      requestFailed: t.modal.requestFailed,
    };
  }, [profile, language, t.modal.networkError, t.modal.requestFailed]);

  const startDraftFetch = useCallback(
    async ({
      targetRule,
      targetLanguage,
      activeProfile,
      networkErrorMsg,
      requestFailedMsg,
      signal,
    }: DraftFetchOptions) => {
      setLoading(true);
      setError(null);
      resetCopy();

      try {
        const data = await postJson(
          "/api/draft-document",
          {
            ruleId: targetRule.id,
            profile: activeProfile,
            language: targetLanguage,
          },
          isDraftResponse,
          signal
        );

        setResult(data);
        setCheckedFields({});
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        if (err instanceof ClientApiError) {
          setError(
            err.serverMessage
              ? localizeValidationError(err.serverMessage, targetLanguage)
              : `${requestFailedMsg} (${err.status}).`
          );
          return;
        }
        setError(networkErrorMsg);
      } finally {
        setLoading(false);
      }
    },
    [resetCopy]
  );

  // Manage native <dialog> open/close lifecycle & trigger exactly one fetch per open rule.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!rule) {
      wasOpenRef.current = false;
      lastFetchedRuleIdRef.current = null;
      if (dialog.open) {
        dialog.close();
      }
      return;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    if (wasOpenRef.current && lastFetchedRuleIdRef.current === rule.id) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      wasOpenRef.current = true;
      lastFetchedRuleIdRef.current = rule.id;
      const ctx = latestContextRef.current;
      void startDraftFetch({
        targetRule: rule,
        targetLanguage: ctx.language,
        activeProfile: ctx.profile,
        networkErrorMsg: ctx.networkError,
        requestFailedMsg: ctx.requestFailed,
        signal: controller.signal,
      });
    }, 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [rule, startDraftFetch]);

  function handleCopy() {
    if (!result) return;
    void copyDraft(`${result.documentText}\n\n---\n${result.disclaimer}`);
  }

  function handleDownload() {
    if (!result || !rule) return;
    const content = `${result.documentText}\n\n---\n${result.disclaimer}\n`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${sanitizeFilename(rule.id)}-${result.language}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function handlePrint() {
    window.print();
  }

  function toggleField(field: string) {
    setCheckedFields((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="drafter-modal-title"
      onClose={() => onClose()}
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
      className="m-auto w-[min(94vw,56rem)] max-w-4xl rounded-2xl border border-slate-200/90 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-900/50 backdrop:backdrop-blur-xs"
    >
      {rule &&
        (() => {
          const localizedRule = getLocalizedRule(rule, language);
          return (
            <div className="flex max-h-[88vh] flex-col print:max-h-none">
              {/* Modal Header (hidden on print) */}
              <div className="no-print flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50/75 px-5 py-4 sm:px-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1
                      id="drafter-modal-title"
                      className="text-base leading-snug font-bold text-slate-900 sm:text-lg"
                    >
                      {localizedRule.name}
                    </h1>
                    {result && (
                      <>
                        <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs leading-snug font-semibold text-indigo-800">
                          {t.modal.languageBadgePrefix}{" "}
                          {t.modal.languageNames[result.language]}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs leading-snug font-semibold ${
                            result.source === "ai"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                              : "border-amber-200 bg-amber-50 text-amber-900"
                          }`}
                        >
                          {t.modal.sources[result.source]}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-snug text-slate-600">
                    {localizedRule.documentType}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.modal.close}
                  className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-2xs transition hover:bg-slate-100 hover:text-slate-900 sm:min-h-9 sm:min-w-9 sm:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6 print:overflow-visible print:p-0">
                {loading && (
                  <div className="no-print space-y-3 py-6" aria-busy="true">
                    <p className="text-sm font-semibold text-slate-800">
                      {t.modal.loadingTitle}
                    </p>
                    <p className="text-xs text-slate-600">
                      {t.modal.loadingSubtitle}
                    </p>
                    <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                    <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
                    <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200" />
                    <div className="h-32 w-full animate-pulse rounded-xl bg-slate-100" />
                  </div>
                )}

                {!loading && error && (
                  <div
                    role="alert"
                    className="no-print rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
                  >
                    <p className="font-bold">{t.modal.errorTitle}</p>
                    <p className="mt-1 text-xs leading-relaxed">{error}</p>
                    <button
                      type="button"
                      onClick={() =>
                        void startDraftFetch({
                          targetRule: rule,
                          targetLanguage: language,
                          activeProfile: profile,
                          networkErrorMsg: t.modal.networkError,
                          requestFailedMsg: t.modal.requestFailed,
                        })
                      }
                      className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-800 sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 focus-visible:ring-2 focus-visible:ring-rose-700/30"
                    >
                      <RefreshCw
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t.modal.retry}</span>
                    </button>
                  </div>
                )}

                <div aria-live="polite">
                  {!loading && result && (
                    <DraftPreviewBody
                      result={result}
                      language={language}
                      checkedFields={checkedFields}
                      onToggleField={toggleField}
                      onRegenerateInLanguage={() =>
                        void startDraftFetch({
                          targetRule: rule,
                          targetLanguage: language,
                          activeProfile: profile,
                          networkErrorMsg: t.modal.networkError,
                          requestFailedMsg: t.modal.requestFailed,
                        })
                      }
                    />
                  )}
                </div>
              </div>

              {/* Modal Footer Actions (hidden on print) */}
              <div className="no-print flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6">
                <div className="flex flex-wrap items-center gap-2">
                  {result && (
                    <>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs leading-snug font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-100 sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                      >
                        {copied ? (
                          <>
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                              aria-hidden="true"
                            />
                            <span aria-live="polite">{t.modal.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{t.modal.copy}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleDownload}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs leading-snug font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-100 sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                      >
                        <Download
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{t.modal.download}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handlePrint}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs leading-snug font-semibold text-white shadow-xs transition hover:bg-indigo-700 sm:min-h-9 sm:rounded-lg sm:px-3.5 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                      >
                        <Printer
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{t.modal.print}</span>
                      </button>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs leading-snug font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-100 hover:text-slate-900 sm:min-h-9 sm:rounded-lg sm:px-3.5 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                >
                  {t.modal.close}
                </button>
              </div>
            </div>
          );
        })()}
    </dialog>
  );
}
