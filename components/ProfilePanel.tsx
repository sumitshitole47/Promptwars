"use client";

import { useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MapPin,
  RotateCcw,
  Users,
  Zap,
} from "lucide-react";
import {
  getLocalizedPreset,
  localizeValidationError,
  TRANSLATIONS,
} from "@/lib/i18n";
import { WORKSHOP_PRESETS } from "@/lib/rulesData";
import { validateProfile } from "@/lib/validators";
import type {
  BusinessProfile,
  PollutionCategory,
  SupportedLanguage,
  WorkshopPreset,
} from "@/types/compliance";

interface ProfilePanelProps {
  profile: BusinessProfile;
  language: SupportedLanguage;
  onProfileChange: (nextProfile: BusinessProfile) => void;
  onSelectPreset: (preset: WorkshopPreset) => void;
  onResetDemo: () => void;
}

interface ProfileFormDraft {
  name: string;
  location: string;
  sector: string;
  workers: string;
  contractWorkers: string;
  femaleWorkers: string;
  annualTurnoverLakhs: string;
  pollutionCategory: PollutionCategory;
  usesPower: boolean;
  isHazardous: boolean;
}

function toDraft(profile: BusinessProfile): ProfileFormDraft {
  return {
    name: profile.name,
    location: profile.location,
    sector: profile.sector,
    workers: String(profile.workers),
    contractWorkers: String(profile.contractWorkers),
    femaleWorkers: String(profile.femaleWorkers),
    annualTurnoverLakhs: String(profile.annualTurnoverLakhs),
    pollutionCategory: profile.pollutionCategory,
    usesPower: profile.usesPower,
    isHazardous: profile.isHazardous,
  };
}

function parseNumberInput(value: string): number {
  if (value.trim() === "") return Number.NaN;
  return Number(value);
}

function profilesMatch(a: BusinessProfile, b: BusinessProfile): boolean {
  return (
    a.name === b.name &&
    a.location === b.location &&
    a.sector === b.sector &&
    a.workers === b.workers &&
    a.contractWorkers === b.contractWorkers &&
    a.femaleWorkers === b.femaleWorkers &&
    a.usesPower === b.usesPower &&
    a.isHazardous === b.isHazardous &&
    a.annualTurnoverLakhs === b.annualTurnoverLakhs &&
    a.pollutionCategory === b.pollutionCategory
  );
}

export function ProfilePanel({
  profile,
  language,
  onProfileChange,
  onSelectPreset,
  onResetDemo,
}: ProfilePanelProps) {
  const t = TRANSLATIONS[language];
  const [isExpanded, setIsExpanded] = useState(false);
  const [draft, setDraft] = useState<ProfileFormDraft>(() => toDraft(profile));
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [trackedProfile, setTrackedProfile] = useState<BusinessProfile>(profile);

  // Sync draft when external profile changes (preset click, reset, or hydration)
  if (!profilesMatch(profile, trackedProfile)) {
    setTrackedProfile(profile);
    setDraft(toDraft(profile));
    setValidationErrors([]);
  }

  function handleFieldChange(patch: Partial<ProfileFormDraft>) {
    const nextDraft: ProfileFormDraft = { ...draft, ...patch };
    setDraft(nextDraft);

    const candidate = {
      name: nextDraft.name,
      location: nextDraft.location,
      sector: nextDraft.sector,
      workers: parseNumberInput(nextDraft.workers),
      contractWorkers: parseNumberInput(nextDraft.contractWorkers),
      femaleWorkers: parseNumberInput(nextDraft.femaleWorkers),
      usesPower: nextDraft.usesPower,
      isHazardous: nextDraft.isHazardous,
      annualTurnoverLakhs: parseNumberInput(nextDraft.annualTurnoverLakhs),
      pollutionCategory: nextDraft.pollutionCategory,
    };

    const result = validateProfile(candidate);
    if (result.ok) {
      setValidationErrors([]);
      setTrackedProfile(result.value);
      onProfileChange(result.value);
    } else {
      setValidationErrors(result.errors);
    }
  }

  const pollutionOptions: PollutionCategory[] = [
    "white",
    "green",
    "orange",
    "red",
  ];

  const pollutionChipStyles: Record<PollutionCategory, string> = {
    white: "border-slate-200 bg-white text-slate-700",
    green: "border-emerald-200 bg-emerald-50 text-emerald-800",
    orange: "border-amber-200 bg-amber-50 text-amber-900",
    red: "border-rose-200 bg-rose-50 text-rose-800",
  };

  return (
    <section
      aria-labelledby="workshop-profile-heading"
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2
          id="workshop-profile-heading"
          className="text-sm leading-snug font-semibold tracking-wide text-slate-700 uppercase"
        >
          {t.profile.presetsTitle}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            aria-controls="profile-editor-panel"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs leading-snug font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-50 sm:min-h-9 sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.profile.editButtonHide}</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.profile.editButtonShow}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs leading-snug font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 sm:min-h-9 sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.profile.resetDemo}</span>
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        {WORKSHOP_PRESETS.map((preset) => {
          const isActive = profilesMatch(profile, preset.profile);
          const localizedPreset = getLocalizedPreset(preset, language);
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              aria-pressed={isActive}
              className={`group flex min-h-11 min-w-0 flex-col justify-between rounded-xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30 ${
                isActive
                  ? "border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500 shadow-xs"
                  : "border-slate-200/90 bg-slate-50/60 hover:border-slate-300 hover:bg-white hover:shadow-xs"
              }`}
            >
              <div className="w-full min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span className="min-w-0 text-sm leading-snug font-bold text-slate-900">
                    {preset.profile.name}
                  </span>
                  {isActive && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] leading-snug font-semibold text-white">
                      <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{t.profile.activePresetBadge}</span>
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {localizedPreset.description}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs leading-snug font-medium text-slate-700">
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-slate-700">
                  <MapPin className="h-3 w-3 shrink-0 text-slate-600" aria-hidden="true" />
                  <span>{preset.profile.location}</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-slate-800 tabular-nums">
                  <Users className="h-3 w-3 shrink-0 text-indigo-600" aria-hidden="true" />
                  <span>
                    {preset.profile.workers} {t.profile.workersUnit}
                  </span>
                </span>
                <span className="inline-flex items-center rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-slate-800 tabular-nums">
                  ₹{preset.profile.annualTurnoverLakhs} {t.profile.turnoverUnit}
                </span>
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 font-semibold ${pollutionChipStyles[preset.profile.pollutionCategory]}`}
                >
                  {t.profile.mpcbShort}:{" "}
                  {t.profile.pollutionShort[preset.profile.pollutionCategory]}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Compact active summary strip when collapsed */}
      {!isExpanded && (
        <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs leading-snug text-slate-700">
          <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-slate-900">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-indigo-600" aria-hidden="true" />
            <span>{profile.name}</span>
          </span>
          <span className="text-slate-600">•</span>
          <span>{profile.location}</span>
          <span className="text-slate-600">•</span>
          <span className="tabular-nums">
            {profile.workers} {t.profile.workersUnit} ({profile.contractWorkers}{" "}
            {t.profile.fields.contractWorkers}, {profile.femaleWorkers}{" "}
            {t.profile.fields.femaleWorkers})
          </span>
          <span className="text-slate-600">•</span>
          <span className="font-semibold text-slate-900 tabular-nums">
            ₹{profile.annualTurnoverLakhs} {t.profile.turnoverUnit}
          </span>
          <span className="text-slate-600">•</span>
          <span className="inline-flex items-center gap-1">
            <Zap className="h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
            <span>
              {profile.usesPower
                ? t.profile.summaryPowerYes
                : t.profile.summaryPowerNo}
            </span>
          </span>
          <span className="text-slate-600">•</span>
          <span>
            {profile.isHazardous
              ? t.profile.summaryHazardousYes
              : t.profile.summaryHazardousNo}
          </span>
          <span
            className={`ml-auto rounded-md border px-2 py-0.5 font-semibold ${pollutionChipStyles[profile.pollutionCategory]}`}
          >
            {t.profile.mpcbShort}:{" "}
            {t.profile.pollutionShort[profile.pollutionCategory]}
          </span>
        </div>
      )}

      {/* Expandable profile editor */}
      {isExpanded && (
        <div
          id="profile-editor-panel"
          className="mt-4 border-t border-slate-200 pt-4"
        >
          {validationErrors.length > 0 && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
            >
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                {t.profile.validationHeading}
              </div>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
                {validationErrors.map((err) => (
                  <li key={err}>{localizeValidationError(err, language)}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                {t.profile.fields.name}
              </label>
              <input
                id="profile-name"
                type="text"
                value={draft.name}
                maxLength={100}
                onChange={(e) => handleFieldChange({ name: e.target.value })}
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-indigo-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/25"
              />
            </div>

            <div>
              <label
                htmlFor="profile-location"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                {t.profile.fields.location}
              </label>
              <input
                id="profile-location"
                type="text"
                value={draft.location}
                maxLength={120}
                onChange={(e) => handleFieldChange({ location: e.target.value })}
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-indigo-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/25"
              />
            </div>

            <div>
              <label
                htmlFor="profile-sector"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                {t.profile.fields.sector}
              </label>
              <select
                id="profile-sector"
                value={draft.sector}
                onChange={(e) => handleFieldChange({ sector: e.target.value })}
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-indigo-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/25"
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

            <div>
              <label
                htmlFor="profile-workers"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                {t.profile.fields.workers}
              </label>
              <input
                id="profile-workers"
                type="number"
                min={0}
                max={5000}
                step={1}
                value={draft.workers}
                onChange={(e) => handleFieldChange({ workers: e.target.value })}
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums transition focus:border-indigo-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/25"
              />
            </div>

            <div>
              <label
                htmlFor="profile-contract-workers"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                {t.profile.fields.contractWorkers}
              </label>
              <input
                id="profile-contract-workers"
                type="number"
                min={0}
                max={5000}
                step={1}
                value={draft.contractWorkers}
                onChange={(e) =>
                  handleFieldChange({ contractWorkers: e.target.value })
                }
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums transition focus:border-indigo-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/25"
              />
            </div>

            <div>
              <label
                htmlFor="profile-female-workers"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                {t.profile.fields.femaleWorkers}
              </label>
              <input
                id="profile-female-workers"
                type="number"
                min={0}
                max={5000}
                step={1}
                value={draft.femaleWorkers}
                onChange={(e) =>
                  handleFieldChange({ femaleWorkers: e.target.value })
                }
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums transition focus:border-indigo-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/25"
              />
            </div>

            <div>
              <label
                htmlFor="profile-turnover"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                {t.profile.fields.annualTurnoverLakhs}
              </label>
              <input
                id="profile-turnover"
                type="number"
                min={0}
                max={1000000}
                step={1}
                value={draft.annualTurnoverLakhs}
                onChange={(e) =>
                  handleFieldChange({ annualTurnoverLakhs: e.target.value })
                }
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums transition focus:border-indigo-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/25"
              />
            </div>

            <div>
              <label
                htmlFor="profile-pollution"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                {t.profile.fields.pollutionCategory}
              </label>
              <select
                id="profile-pollution"
                value={draft.pollutionCategory}
                onChange={(e) =>
                  handleFieldChange({
                    pollutionCategory: e.target.value as PollutionCategory,
                  })
                }
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-indigo-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/25"
              >
                {pollutionOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.profile.pollutionLabels[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-center gap-1.5 pt-1">
              <div className="flex min-h-11 items-center gap-2.5 sm:min-h-9">
                <input
                  id="profile-uses-power"
                  type="checkbox"
                  checked={draft.usesPower}
                  onChange={(e) =>
                    handleFieldChange({ usesPower: e.target.checked })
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
                  type="checkbox"
                  checked={draft.isHazardous}
                  onChange={(e) =>
                    handleFieldChange({ isHazardous: e.target.checked })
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
        </div>
      )}
    </section>
  );
}
