"use client";

import type { RefObject } from "react";
import {
  AlertCircle,
  ArrowDown,
  PencilLine,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { localizeValidationError, TRANSLATIONS } from "@/lib/i18n";
import type { PollutionCategory, SupportedLanguage } from "@/types/compliance";

/** Mutable string/boolean draft model backing the 3-section workshop onboarding form. */
export interface ProfileFormDraft {
  name: string;
  proprietorName: string;
  location: string;
  sector: string;
  udyamNumber: string;
  workers: string;
  contractWorkers: string;
  femaleWorkers: string;
  annualTurnoverLakhs: string;
  pollutionCategory: PollutionCategory;
  usesPower: boolean;
  isHazardous: boolean;
  alertContact: string;
}

/** Props accepted by `CustomWorkshopForm`. */
export interface CustomWorkshopFormProps {
  draft: ProfileFormDraft;
  language: SupportedLanguage;
  validationErrors: string[];
  nameInputRef: RefObject<HTMLInputElement | null>;
  onFieldChange: (patch: Partial<ProfileFormDraft>) => void;
  onStartFresh: () => void;
  onCustomizeActivePreset: () => void;
  onApplyAndView: () => void;
}

const INPUT_CLASS =
  "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 transition focus:border-indigo-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/25";

const POLLUTION_OPTIONS: PollutionCategory[] = [
  "white",
  "green",
  "orange",
  "red",
];

/**
 * Renders the expandable 3-section custom MSME workshop onboarding form with live validation
 * feedback, Start Fresh / Customize Active Preset quick actions, and Apply & View Dashboard CTA.
 *
 * @param props - Form draft values, localization language, validation errors, ref, and handlers.
 * @returns Expandable workshop profile editor panel.
 */
export function CustomWorkshopForm({
  draft,
  language,
  validationErrors,
  nameInputRef,
  onFieldChange,
  onStartFresh,
  onCustomizeActivePreset,
  onApplyAndView,
}: CustomWorkshopFormProps) {
  const t = TRANSLATIONS[language];

  return (
    <div
      id="profile-editor-panel"
      className="mt-4 space-y-5 border-t border-slate-200 pt-4"
    >
      {/* Quick Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-indigo-100 bg-indigo-50/45 px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-950">
          <SlidersHorizontal
            className="h-4 w-4 shrink-0 text-indigo-600"
            aria-hidden="true"
          />
          <span>{t.profile.customCardTitle}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onStartFresh}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs leading-snug font-semibold text-white shadow-2xs transition hover:bg-indigo-700 sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.profile.startFresh}</span>
          </button>
          <button
            type="button"
            onClick={onCustomizeActivePreset}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs leading-snug font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-50 sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
          >
            <PencilLine
              className="h-3.5 w-3.5 shrink-0 text-indigo-600"
              aria-hidden="true"
            />
            <span>{t.profile.customizeActivePreset}</span>
          </button>
        </div>
      </div>

      {validationErrors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
        >
          <div className="flex items-center gap-1.5 font-semibold">
            <AlertCircle
              className="h-4 w-4 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            {t.profile.validationHeading}
          </div>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
            {validationErrors.map((err) => (
              <li key={err}>{localizeValidationError(err, language)}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-4">
        {/* Section A — Workshop Identity */}
        <fieldset className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-4">
          <legend className="px-2 text-xs leading-snug font-bold tracking-wide text-indigo-900 uppercase">
            {t.profile.sectionA}
          </legend>

          <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1 block text-xs leading-snug font-semibold text-slate-700"
              >
                {t.profile.fields.name}
              </label>
              <input
                ref={nameInputRef}
                id="profile-name"
                name="name"
                type="text"
                required
                value={draft.name}
                maxLength={100}
                autoComplete="organization"
                onChange={(e) => onFieldChange({ name: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
                <label
                  htmlFor="profile-proprietor"
                  className="text-xs leading-snug font-semibold text-slate-700"
                >
                  {t.profile.fields.proprietorName}
                </label>
                <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] leading-none font-semibold text-slate-700">
                  {t.profile.optionalBadge}
                </span>
              </div>
              <input
                id="profile-proprietor"
                name="proprietorName"
                type="text"
                value={draft.proprietorName}
                maxLength={100}
                autoComplete="name"
                aria-describedby="profile-proprietor-hint"
                onChange={(e) =>
                  onFieldChange({ proprietorName: e.target.value })
                }
                className={INPUT_CLASS}
              />
              <p
                id="profile-proprietor-hint"
                className="mt-1 text-[11px] leading-snug text-slate-600"
              >
                {t.profile.hints.proprietorName}
              </p>
            </div>

            <div>
              <label
                htmlFor="profile-location"
                className="mb-1 block text-xs leading-snug font-semibold text-slate-700"
              >
                {t.profile.fields.location}
              </label>
              <input
                id="profile-location"
                name="location"
                type="text"
                required
                value={draft.location}
                maxLength={120}
                onChange={(e) => onFieldChange({ location: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="profile-sector"
                className="mb-1 block text-xs leading-snug font-semibold text-slate-700"
              >
                {t.profile.fields.sector}
              </label>
              <select
                id="profile-sector"
                name="sector"
                value={draft.sector}
                onChange={(e) => onFieldChange({ sector: e.target.value })}
                className={INPUT_CLASS}
              >
                {t.profile.sectorSuggestions.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
                {!t.profile.sectorSuggestions.some(
                  (s) => s.value === draft.sector
                ) && <option value={draft.sector}>{draft.sector}</option>}
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-2">
              <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
                <label
                  htmlFor="profile-udyam"
                  className="text-xs leading-snug font-semibold text-slate-700"
                >
                  {t.profile.fields.udyamNumber}
                </label>
                <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] leading-none font-semibold text-slate-700">
                  {t.profile.optionalBadge}
                </span>
              </div>
              <input
                id="profile-udyam"
                name="udyamNumber"
                type="text"
                value={draft.udyamNumber}
                maxLength={40}
                spellCheck={false}
                autoCapitalize="characters"
                aria-describedby="profile-udyam-hint"
                onChange={(e) => onFieldChange({ udyamNumber: e.target.value })}
                className={`${INPUT_CLASS} font-mono`}
              />
              <p
                id="profile-udyam-hint"
                className="mt-1 text-[11px] leading-snug text-slate-600"
              >
                {t.profile.hints.udyamNumber}
              </p>
            </div>
          </div>
        </fieldset>

        {/* Section B — Workforce & Annual Scale */}
        <fieldset className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-4">
          <legend className="px-2 text-xs leading-snug font-bold tracking-wide text-indigo-900 uppercase">
            {t.profile.sectionB}
          </legend>

          <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="profile-workers"
                className="mb-1 block text-xs leading-snug font-semibold text-slate-700"
              >
                {t.profile.fields.workers}
              </label>
              <input
                id="profile-workers"
                name="workers"
                type="number"
                required
                min={0}
                max={5000}
                step={1}
                inputMode="numeric"
                value={draft.workers}
                onChange={(e) => onFieldChange({ workers: e.target.value })}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>

            <div>
              <label
                htmlFor="profile-contract-workers"
                className="mb-1 block text-xs leading-snug font-semibold text-slate-700"
              >
                {t.profile.fields.contractWorkers}
              </label>
              <input
                id="profile-contract-workers"
                name="contractWorkers"
                type="number"
                required
                min={0}
                max={5000}
                step={1}
                inputMode="numeric"
                value={draft.contractWorkers}
                onChange={(e) =>
                  onFieldChange({ contractWorkers: e.target.value })
                }
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>

            <div>
              <label
                htmlFor="profile-female-workers"
                className="mb-1 block text-xs leading-snug font-semibold text-slate-700"
              >
                {t.profile.fields.femaleWorkers}
              </label>
              <input
                id="profile-female-workers"
                name="femaleWorkers"
                type="number"
                required
                min={0}
                max={5000}
                step={1}
                inputMode="numeric"
                value={draft.femaleWorkers}
                onChange={(e) =>
                  onFieldChange({ femaleWorkers: e.target.value })
                }
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>

            <div>
              <label
                htmlFor="profile-turnover"
                className="mb-1 block text-xs leading-snug font-semibold text-slate-700"
              >
                {t.profile.fields.annualTurnoverLakhs}
              </label>
              <input
                id="profile-turnover"
                name="annualTurnoverLakhs"
                type="number"
                required
                min={0}
                max={1000000}
                step={1}
                inputMode="decimal"
                value={draft.annualTurnoverLakhs}
                onChange={(e) =>
                  onFieldChange({ annualTurnoverLakhs: e.target.value })
                }
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>
        </fieldset>

        {/* Section C — Operations, Environment & Alerts */}
        <fieldset className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-4">
          <legend className="px-2 text-xs leading-snug font-bold tracking-wide text-indigo-900 uppercase">
            {t.profile.sectionC}
          </legend>

          <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="profile-pollution"
                className="mb-1 block text-xs leading-snug font-semibold text-slate-700"
              >
                {t.profile.fields.pollutionCategory}
              </label>
              <select
                id="profile-pollution"
                name="pollutionCategory"
                value={draft.pollutionCategory}
                onChange={(e) =>
                  onFieldChange({
                    pollutionCategory: e.target.value as PollutionCategory,
                  })
                }
                className={INPUT_CLASS}
              >
                {POLLUTION_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.profile.pollutionLabels[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
                <label
                  htmlFor="profile-alert-contact"
                  className="text-xs leading-snug font-semibold text-slate-700"
                >
                  {t.profile.fields.alertContact}
                </label>
                <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] leading-none font-semibold text-slate-700">
                  {t.profile.optionalBadge}
                </span>
              </div>
              <input
                id="profile-alert-contact"
                name="alertContact"
                type="text"
                value={draft.alertContact}
                maxLength={100}
                autoComplete="email"
                aria-describedby="profile-alert-contact-hint"
                onChange={(e) =>
                  onFieldChange({ alertContact: e.target.value })
                }
                className={INPUT_CLASS}
              />
              <p
                id="profile-alert-contact-hint"
                className="mt-1 text-[11px] leading-snug text-slate-600"
              >
                {t.profile.hints.alertContact}
              </p>
            </div>

            <div className="flex flex-col justify-center gap-1.5 pt-1">
              <div className="flex min-h-11 items-center gap-2.5 sm:min-h-9">
                <input
                  id="profile-uses-power"
                  name="usesPower"
                  type="checkbox"
                  checked={draft.usesPower}
                  onChange={(e) =>
                    onFieldChange({ usesPower: e.target.checked })
                  }
                  className="h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 accent-indigo-600 sm:h-4 sm:w-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                />
                <label
                  htmlFor="profile-uses-power"
                  className="inline-flex min-h-11 cursor-pointer items-center text-xs leading-snug font-medium text-slate-800 sm:min-h-8"
                >
                  <span>
                    {t.profile.fields.usesPower}{" "}
                    <span className="font-semibold text-slate-700">
                      ({draft.usesPower ? t.profile.yes : t.profile.no})
                    </span>
                  </span>
                </label>
              </div>

              <div className="flex min-h-11 items-center gap-2.5 sm:min-h-9">
                <input
                  id="profile-is-hazardous"
                  name="isHazardous"
                  type="checkbox"
                  checked={draft.isHazardous}
                  onChange={(e) =>
                    onFieldChange({ isHazardous: e.target.checked })
                  }
                  className="h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 accent-indigo-600 sm:h-4 sm:w-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                />
                <label
                  htmlFor="profile-is-hazardous"
                  className="inline-flex min-h-11 cursor-pointer items-center text-xs leading-snug font-medium text-slate-800 sm:min-h-8"
                >
                  <span>
                    {t.profile.fields.isHazardous}{" "}
                    <span className="font-semibold text-slate-700">
                      ({draft.isHazardous ? t.profile.yes : t.profile.no})
                    </span>
                  </span>
                </label>
              </div>
            </div>
          </div>
        </fieldset>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 pt-3">
        <button
          type="button"
          onClick={onApplyAndView}
          disabled={validationErrors.length > 0}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs leading-snug font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
        >
          <span>{t.profile.applyAndViewDashboard}</span>
          <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
