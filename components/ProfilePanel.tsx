"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MapPin,
  PencilLine,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import {
  getLocalizedPreset,
  localizeValidationError,
  TRANSLATIONS,
} from "@/lib/i18n";
import { WORKSHOP_PRESETS } from "@/lib/rulesData";
import { sanitizeText, validateProfile } from "@/lib/validators";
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
  onApplyAndViewDashboard?: () => void;
}

interface ProfileFormDraft {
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

const STARTER_CUSTOM_PROFILE: BusinessProfile = {
  name: "My Manufacturing Workshop",
  location: "Pune MIDC, Maharashtra",
  sector: "metal-fabrication",
  workers: 10,
  contractWorkers: 0,
  femaleWorkers: 0,
  usesPower: true,
  isHazardous: false,
  annualTurnoverLakhs: 25,
  pollutionCategory: "green",
};

function toDraft(profile: BusinessProfile): ProfileFormDraft {
  return {
    name: profile.name,
    proprietorName: profile.proprietorName ?? "",
    location: profile.location,
    sector: profile.sector,
    udyamNumber: profile.udyamNumber ?? "",
    workers: String(profile.workers),
    contractWorkers: String(profile.contractWorkers),
    femaleWorkers: String(profile.femaleWorkers),
    annualTurnoverLakhs: String(profile.annualTurnoverLakhs),
    pollutionCategory: profile.pollutionCategory,
    usesPower: profile.usesPower,
    isHazardous: profile.isHazardous,
    alertContact: profile.alertContact ?? "",
  };
}

function parseNumberInput(value: string): number {
  if (value.trim() === "") return Number.NaN;
  return Number(value);
}

function profilesMatch(a: BusinessProfile, b: BusinessProfile): boolean {
  return (
    a.name === b.name &&
    (a.proprietorName ?? "") === (b.proprietorName ?? "") &&
    a.location === b.location &&
    a.sector === b.sector &&
    (a.udyamNumber ?? "") === (b.udyamNumber ?? "") &&
    a.workers === b.workers &&
    a.contractWorkers === b.contractWorkers &&
    a.femaleWorkers === b.femaleWorkers &&
    a.usesPower === b.usesPower &&
    a.isHazardous === b.isHazardous &&
    a.annualTurnoverLakhs === b.annualTurnoverLakhs &&
    a.pollutionCategory === b.pollutionCategory &&
    (a.alertContact ?? "") === (b.alertContact ?? "")
  );
}

const INPUT_CLASS =
  "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 transition focus:border-indigo-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/25";

export function ProfilePanel({
  profile,
  language,
  onProfileChange,
  onSelectPreset,
  onResetDemo,
  onApplyAndViewDashboard,
}: ProfilePanelProps) {
  const t = TRANSLATIONS[language];
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [lastPreset, setLastPreset] = useState<WorkshopPreset>(
    () =>
      WORKSHOP_PRESETS.find((p) => profilesMatch(profile, p.profile)) ??
      WORKSHOP_PRESETS[0]
  );
  const [draft, setDraft] = useState<ProfileFormDraft>(() => toDraft(profile));
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [trackedProfile, setTrackedProfile] = useState<BusinessProfile>(profile);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  // Sync draft when external profile changes (preset click, reset, or hydration)
  if (!profilesMatch(profile, trackedProfile)) {
    setTrackedProfile(profile);
    setDraft(toDraft(profile));
    setValidationErrors([]);
  }

  const matchedPreset = WORKSHOP_PRESETS.find((p) =>
    profilesMatch(profile, p.profile)
  );
  const isCustomActive = isCustomMode || !matchedPreset;

  function applyValidatedProfile(nextDraft: ProfileFormDraft) {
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
      const cleanProprietor = sanitizeText(nextDraft.proprietorName, 100);
      const cleanUdyam = sanitizeText(nextDraft.udyamNumber, 40);
      const cleanContact = sanitizeText(nextDraft.alertContact, 100);
      const nextProfile: BusinessProfile = {
        ...result.value,
        ...(cleanProprietor ? { proprietorName: cleanProprietor } : {}),
        ...(cleanUdyam ? { udyamNumber: cleanUdyam } : {}),
        ...(cleanContact ? { alertContact: cleanContact } : {}),
      };
      setValidationErrors([]);
      setTrackedProfile(nextProfile);
      onProfileChange(nextProfile);
    } else {
      setValidationErrors(result.errors);
    }
  }

  function handleFieldChange(patch: Partial<ProfileFormDraft>) {
    const nextDraft: ProfileFormDraft = { ...draft, ...patch };
    setDraft(nextDraft);
    applyValidatedProfile(nextDraft);
  }

  function handlePresetClick(preset: WorkshopPreset) {
    setIsCustomMode(false);
    setLastPreset(preset);
    onSelectPreset(preset);
  }

  function handleCustomCardClick() {
    setIsCustomMode(true);
    setIsExpanded(true);
  }

  function handleStartFresh() {
    setIsCustomMode(true);
    setIsExpanded(true);
    setTrackedProfile(STARTER_CUSTOM_PROFILE);
    setDraft(toDraft(STARTER_CUSTOM_PROFILE));
    setValidationErrors([]);
    onProfileChange(STARTER_CUSTOM_PROFILE);
    window.requestAnimationFrame(() => {
      nameInputRef.current?.focus();
    });
  }

  function handleCustomizeActivePreset() {
    const targetPreset = matchedPreset ?? lastPreset;
    setIsCustomMode(true);
    setIsExpanded(true);
    setTrackedProfile(targetPreset.profile);
    setDraft(toDraft(targetPreset.profile));
    setValidationErrors([]);
    onProfileChange(targetPreset.profile);
    window.requestAnimationFrame(() => {
      nameInputRef.current?.focus();
    });
  }

  function handleResetClick() {
    setIsCustomMode(false);
    setLastPreset(WORKSHOP_PRESETS[0]);
    onResetDemo();
  }

  function handleApplyAndView() {
    if (validationErrors.length > 0) {
      return;
    }
    setIsExpanded(false);
    if (onApplyAndViewDashboard) {
      onApplyAndViewDashboard();
    } else {
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById("workspace-tabs")?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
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
            onClick={handleResetClick}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs leading-snug font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 sm:min-h-9 sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.profile.resetDemo}</span>
          </button>
        </div>
      </div>

      {/* 3 MIDC Presets + Prominent 4th "My Custom Workshop" Card */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {WORKSHOP_PRESETS.map((preset) => {
          const isActive = !isCustomActive && matchedPreset?.id === preset.id;
          const localizedPreset = getLocalizedPreset(preset, language);
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePresetClick(preset)}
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
                      <CheckCircle2
                        className="h-3 w-3 shrink-0"
                        aria-hidden="true"
                      />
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
                  <MapPin
                    className="h-3 w-3 shrink-0 text-slate-600"
                    aria-hidden="true"
                  />
                  <span>{preset.profile.location}</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-slate-800 tabular-nums">
                  <Users
                    className="h-3 w-3 shrink-0 text-indigo-600"
                    aria-hidden="true"
                  />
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

        {/* 4th Card: Prominent My Custom Workshop */}
        <button
          type="button"
          onClick={handleCustomCardClick}
          aria-pressed={isCustomActive}
          className={`group flex min-h-11 min-w-0 flex-col justify-between rounded-xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30 ${
            isCustomActive
              ? "border-indigo-500 bg-indigo-50/45 ring-2 ring-indigo-500 shadow-xs"
              : "border-dashed border-indigo-300 bg-indigo-50/20 hover:border-indigo-400 hover:bg-indigo-50/45 hover:shadow-xs"
          }`}
        >
          <div className="w-full min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-1.5 text-sm leading-snug font-bold text-slate-900">
                <PencilLine
                  className="h-4 w-4 shrink-0 text-indigo-600"
                  aria-hidden="true"
                />
                <span>{t.profile.customCardTitle}</span>
              </span>
              {isCustomActive && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] leading-snug font-semibold text-white">
                  <CheckCircle2
                    className="h-3 w-3 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t.profile.activePresetBadge}</span>
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {t.profile.customCardDescription}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs leading-snug font-medium">
            {isCustomActive ? (
              <>
                <span className="inline-flex max-w-full items-center gap-1 rounded-md border border-indigo-200 bg-white px-2 py-0.5 font-semibold text-indigo-900">
                  <Building2
                    className="h-3 w-3 shrink-0 text-indigo-600"
                    aria-hidden="true"
                  />
                  <span className="truncate">{profile.name}</span>
                </span>
                <span className="inline-flex items-center rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-slate-800 tabular-nums">
                  {profile.workers} {t.profile.workersUnit}
                </span>
                <span className="inline-flex items-center rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-slate-800 tabular-nums">
                  ₹{profile.annualTurnoverLakhs} {t.profile.turnoverUnit}
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-white px-2.5 py-1 text-xs font-semibold text-indigo-700 group-hover:border-indigo-300 group-hover:text-indigo-800">
                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{t.profile.customCardCta}</span>
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Compact active summary strip when collapsed */}
      {!isExpanded && (
        <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs leading-snug text-slate-700">
          <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-slate-900">
            <Building2
              className="h-3.5 w-3.5 shrink-0 text-indigo-600"
              aria-hidden="true"
            />
            <span>{profile.name}</span>
          </span>
          {profile.proprietorName && (
            <>
              <span className="text-slate-600">•</span>
              <span className="font-medium text-slate-800">
                {profile.proprietorName}
              </span>
            </>
          )}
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
            <Zap
              className="h-3.5 w-3.5 shrink-0 text-amber-700"
              aria-hidden="true"
            />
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
          {profile.udyamNumber && (
            <>
              <span className="text-slate-600">•</span>
              <span className="font-mono text-[11px] font-medium text-slate-700">
                {profile.udyamNumber}
              </span>
            </>
          )}
          <span
            className={`ml-auto rounded-md border px-2 py-0.5 font-semibold ${pollutionChipStyles[profile.pollutionCategory]}`}
          >
            {t.profile.mpcbShort}:{" "}
            {t.profile.pollutionShort[profile.pollutionCategory]}
          </span>
        </div>
      )}

      {/* Expandable 3-section Custom Workshop / Profile Editor */}
      {isExpanded && (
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
                onClick={handleStartFresh}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs leading-snug font-semibold text-white shadow-2xs transition hover:bg-indigo-700 sm:min-h-9 sm:rounded-lg sm:px-3 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.profile.startFresh}</span>
              </button>
              <button
                type="button"
                onClick={handleCustomizeActivePreset}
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
                    onChange={(e) => handleFieldChange({ name: e.target.value })}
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
                      handleFieldChange({ proprietorName: e.target.value })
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
                    onChange={(e) =>
                      handleFieldChange({ location: e.target.value })
                    }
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
                    onChange={(e) =>
                      handleFieldChange({ sector: e.target.value })
                    }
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
                    onChange={(e) =>
                      handleFieldChange({ udyamNumber: e.target.value })
                    }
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
                    onChange={(e) =>
                      handleFieldChange({ workers: e.target.value })
                    }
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
                      handleFieldChange({ contractWorkers: e.target.value })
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
                      handleFieldChange({ femaleWorkers: e.target.value })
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
                      handleFieldChange({ annualTurnoverLakhs: e.target.value })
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
                      handleFieldChange({
                        pollutionCategory: e.target.value as PollutionCategory,
                      })
                    }
                    className={INPUT_CLASS}
                  >
                    {pollutionOptions.map((cat) => (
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
                      handleFieldChange({ alertContact: e.target.value })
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
                      name="isHazardous"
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
            </fieldset>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={handleApplyAndView}
              disabled={validationErrors.length > 0}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs leading-snug font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
            >
              <span>{t.profile.applyAndViewDashboard}</span>
              <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
