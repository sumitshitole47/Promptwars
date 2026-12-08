"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BellRing, LayoutDashboard, TrendingUp } from "lucide-react";
import { CircularWatcher } from "@/components/CircularWatcher";
import { ComplianceDashboard } from "@/components/ComplianceDashboard";
import { DocumentDrafterModal } from "@/components/DocumentDrafterModal";
import { GrowthSimulator } from "@/components/GrowthSimulator";
import { Header } from "@/components/Header";
import { ProfilePanel } from "@/components/ProfilePanel";
import { evaluateCompliance } from "@/lib/complianceEngine";
import { TRANSLATIONS } from "@/lib/i18n";
import { WORKSHOP_PRESETS } from "@/lib/rulesData";
import { validateProfile } from "@/lib/validators";
import type {
  BusinessProfile,
  ComplianceRule,
  ComplianceStatus,
  SupportedLanguage,
  WorkshopPreset,
} from "@/types/compliance";

type ActiveTab = "dashboard" | "simulator" | "circulars";

interface PersistedState {
  profile: BusinessProfile;
  statusMap: Record<string, ComplianceStatus>;
  language: SupportedLanguage;
}

const STORAGE_KEY = "niyamsetu_state_v1";
const DEFAULT_PROFILE: BusinessProfile = WORKSHOP_PRESETS[0].profile;
const VALID_LANGUAGES = new Set<SupportedLanguage>(["en", "hi", "mr"]);
const VALID_STATUSES = new Set<ComplianceStatus>([
  "compliant",
  "pending",
  "overdue",
]);

function sanitizeStatusMap(raw: unknown): Record<string, ComplianceStatus> {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return {};
  }
  const clean: Record<string, ComplianceStatus> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (
      typeof key === "string" &&
      typeof value === "string" &&
      VALID_STATUSES.has(value as ComplianceStatus)
    ) {
      clean[key] = value as ComplianceStatus;
    }
  }
  return clean;
}

export function NiyamSetuApp() {
  const [profile, setProfile] = useState<BusinessProfile>(DEFAULT_PROFILE);
  const [statusMap, setStatusMap] = useState<Record<string, ComplianceStatus>>(
    {}
  );
  const [language, setLanguage] = useState<SupportedLanguage>("en");
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [referenceDate, setReferenceDate] = useState<Date | null>(null);
  const [draftingRule, setDraftingRule] = useState<ComplianceRule | null>(null);

  const hasHydratedRef = useRef(false);

  // Hydrate persisted state and reference date strictly on client mount
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setReferenceDate(new Date());

      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          const profileCheck = validateProfile(parsed.profile);
          if (profileCheck.ok) {
            setProfile(profileCheck.value);
          }
          if (parsed.statusMap !== undefined) {
            setStatusMap(sanitizeStatusMap(parsed.statusMap));
          }
          if (
            typeof parsed.language === "string" &&
            VALID_LANGUAGES.has(parsed.language)
          ) {
            setLanguage(parsed.language);
          }
        }
      } catch {
        // Ignore corrupted localStorage and continue with Preset A defaults
      } finally {
        hasHydratedRef.current = true;
      }
    });

    return () => {
      active = false;
    };
  }, []);

  // Persist changes only after initial hydration completes
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      const payload: PersistedState = {
        profile,
        statusMap,
        language,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [profile, statusMap, language]);

  // Keep <html lang="..."> aligned with active language
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = TRANSLATIONS[language];

  const evaluation = useMemo(
    () => evaluateCompliance(profile, statusMap),
    [profile, statusMap]
  );

  function handleSelectPreset(preset: WorkshopPreset) {
    setProfile(preset.profile);
  }

  function handleStatusChange(ruleId: string, status: ComplianceStatus) {
    setStatusMap((prev) => ({
      ...prev,
      [ruleId]: status,
    }));
  }

  function handleResetDemo() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setProfile(DEFAULT_PROFILE);
    setStatusMap({});
  }

  const tabs: Array<{
    id: ActiveTab;
    label: string;
    icon: typeof LayoutDashboard;
  }> = [
    {
      id: "dashboard",
      label: t.tabs.dashboard,
      icon: LayoutDashboard,
    },
    {
      id: "simulator",
      label: t.tabs.simulator,
      icon: TrendingUp,
    },
    {
      id: "circulars",
      label: t.tabs.circulars,
      icon: BellRing,
    },
  ];

  return (
    <>
      <div className="no-print flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <Header language={language} onLanguageChange={setLanguage} />

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <ProfilePanel
            profile={profile}
            language={language}
            onProfileChange={setProfile}
            onSelectPreset={handleSelectPreset}
            onResetDemo={handleResetDemo}
          />

          {/* Workspace Tabs */}
          <div
            role="tablist"
            aria-label={t.tabs.tablistAria}
            className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`tabpanel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex min-h-11 min-w-0 flex-1 basis-[10rem] items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-center text-sm leading-snug font-semibold transition sm:basis-auto sm:flex-initial focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30 ${
                    selected
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-sm after:absolute after:inset-x-4 after:bottom-1 after:border-b-2 after:border-indigo-100"
                      : "border-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Panels */}
          {activeTab === "dashboard" && (
            <div
              id="tabpanel-dashboard"
              role="tabpanel"
              aria-labelledby="tab-dashboard"
            >
              <ComplianceDashboard
                profile={profile}
                evaluation={evaluation}
                statusMap={statusMap}
                language={language}
                referenceDate={referenceDate}
                onStatusChange={handleStatusChange}
                onDraftClick={setDraftingRule}
              />
            </div>
          )}

          {activeTab === "simulator" && (
            <div
              id="tabpanel-simulator"
              role="tabpanel"
              aria-labelledby="tab-simulator"
            >
              <GrowthSimulator profile={profile} language={language} />
            </div>
          )}

          {activeTab === "circulars" && (
            <div
              id="tabpanel-circulars"
              role="tabpanel"
              aria-labelledby="tab-circulars"
            >
              <CircularWatcher profile={profile} language={language} />
            </div>
          )}
        </main>
      </div>

      <DocumentDrafterModal
        rule={draftingRule}
        profile={profile}
        language={language}
        onClose={() => setDraftingRule(null)}
      />
    </>
  );
}
