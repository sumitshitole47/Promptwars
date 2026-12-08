"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { BellRing, LayoutDashboard, TrendingUp } from "lucide-react";
import {
  CircularWatcher,
  type CircularTriageCallbackPayload,
} from "@/components/CircularWatcher";
import { ComplianceDashboard } from "@/components/ComplianceDashboard";
import { GrowthSimulator } from "@/components/GrowthSimulator";
import { Header } from "@/components/Header";
import { NotificationCenter } from "@/components/NotificationCenter";
import { ProfilePanel } from "@/components/ProfilePanel";

const DocumentDrafterModal = dynamic(
  () =>
    import("@/components/DocumentDrafterModal").then(
      (mod) => mod.DocumentDrafterModal
    ),
  { ssr: false }
);
import {
  evaluateCompliance,
  getIstReferenceDate,
} from "@/lib/complianceEngine";
import { getLocalizedSampleCircular, TRANSLATIONS } from "@/lib/i18n";
import {
  computeOwnerAlerts,
  DEFAULT_NOTIFICATION_PREFS,
} from "@/lib/notificationHelpers";
import { SAMPLE_CIRCULARS, WORKSHOP_PRESETS } from "@/lib/rulesData";
import { validateProfile } from "@/lib/validators";
import type {
  BusinessProfile,
  CircularAlertInput,
  ComplianceRule,
  ComplianceStatus,
  NotificationPreferences,
  SupportedLanguage,
  TriageResult,
  WorkshopPreset,
} from "@/types/compliance";

type ActiveTab = "dashboard" | "simulator" | "circulars";

interface PersistedState {
  profile: BusinessProfile;
  statusMap: Record<string, ComplianceStatus>;
  language: SupportedLanguage;
}

interface SessionCircularTriage {
  id: string;
  title: string;
  isSample: boolean;
  result: TriageResult;
}

const STORAGE_KEY = "niyamsetu_state_v1";
const NOTIFICATIONS_STORAGE_KEY = "niyamsetu_notifications_v1";
const DEFAULT_PROFILE: BusinessProfile = WORKSHOP_PRESETS[0].profile;
const VALID_LANGUAGES = new Set<SupportedLanguage>(["en", "hi", "mr"]);
const VALID_STATUSES = new Set<ComplianceStatus>([
  "compliant",
  "pending",
  "overdue",
]);
const VALID_LEAD_DAYS = new Set<7 | 15 | 30>([7, 15, 30]);
const VALID_CHANNELS = new Set<NotificationPreferences["channel"]>([
  "whatsapp",
  "email",
  "both",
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

function sanitizeNotificationPrefs(raw: unknown): NotificationPreferences {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return DEFAULT_NOTIFICATION_PREFS;
  }
  const obj = raw as Record<string, unknown>;
  const enableDeadlines =
    typeof obj.enableDeadlines === "boolean"
      ? obj.enableDeadlines
      : DEFAULT_NOTIFICATION_PREFS.enableDeadlines;
  const enableCirculars =
    typeof obj.enableCirculars === "boolean"
      ? obj.enableCirculars
      : DEFAULT_NOTIFICATION_PREFS.enableCirculars;
  const leadDays = VALID_LEAD_DAYS.has(obj.leadDays as 7 | 15 | 30)
    ? (obj.leadDays as 7 | 15 | 30)
    : DEFAULT_NOTIFICATION_PREFS.leadDays;
  const channel = VALID_CHANNELS.has(
    obj.channel as NotificationPreferences["channel"]
  )
    ? (obj.channel as NotificationPreferences["channel"])
    : DEFAULT_NOTIFICATION_PREFS.channel;
  const dismissedIds = Array.isArray(obj.dismissedIds)
    ? obj.dismissedIds
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
        .slice(0, 200)
    : [];

  return {
    enableDeadlines,
    enableCirculars,
    leadDays,
    channel,
    dismissedIds,
  };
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
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>(
    DEFAULT_NOTIFICATION_PREFS
  );
  const [analyzedCirculars, setAnalyzedCirculars] = useState<
    SessionCircularTriage[]
  >([]);

  const hasHydratedRef = useRef(false);
  const workspaceTabsRef = useRef<HTMLDivElement | null>(null);

  // Hydrate persisted state and IST reference date strictly on client mount
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setReferenceDate(getIstReferenceDate(new Date()));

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
      }

      try {
        const rawNotif = window.localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
        if (rawNotif) {
          setNotifPrefs(sanitizeNotificationPrefs(JSON.parse(rawNotif)));
        }
      } catch {
        // Ignore corrupted notification preferences
      } finally {
        hasHydratedRef.current = true;
      }
    });

    return () => {
      active = false;
    };
  }, []);

  // Persist core workspace state only after initial hydration completes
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

  // Persist notification preferences separately
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      window.localStorage.setItem(
        NOTIFICATIONS_STORAGE_KEY,
        JSON.stringify(notifPrefs)
      );
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [notifPrefs]);

  // Keep <html lang="..."> aligned with active language
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = TRANSLATIONS[language];

  const evaluation = useMemo(
    () => evaluateCompliance(profile, statusMap),
    [profile, statusMap]
  );

  const evaluatedRules = useMemo(
    () => [...evaluation.applicable, ...evaluation.exempt],
    [evaluation.applicable, evaluation.exempt]
  );

  const circularAlerts = useMemo<CircularAlertInput[]>(() => {
    const applicableSet = new Set(
      evaluation.applicable.map((item) => item.rule.id)
    );
    return analyzedCirculars.map((entry) => {
      const matchedApplicableRuleIds = entry.result.affectedRuleIds.filter(
        (id) => applicableSet.has(id)
      );
      let resolvedTitle = entry.title;
      if (entry.isSample) {
        const sample = SAMPLE_CIRCULARS.find((c) => c.id === entry.id);
        if (sample) {
          resolvedTitle = getLocalizedSampleCircular(sample, language).title;
        }
      } else if (entry.id.startsWith("custom-")) {
        resolvedTitle = TRANSLATIONS[language].circulars.customResultTitle;
      }
      return {
        id: entry.id,
        title: resolvedTitle,
        impactLevel: entry.result.impactLevel,
        matchedApplicableRuleIds,
        summary: entry.result.summary,
      };
    });
  }, [analyzedCirculars, evaluation.applicable, language]);

  const ownerAlerts = useMemo(() => {
    if (!referenceDate) return [];
    return computeOwnerAlerts(
      profile,
      evaluatedRules,
      circularAlerts,
      notifPrefs,
      referenceDate
    );
  }, [profile, evaluatedRules, circularAlerts, notifPrefs, referenceDate]);

  const hasCriticalAlerts = useMemo(
    () => ownerAlerts.some((alert) => alert.severity === "critical"),
    [ownerAlerts]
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
      window.localStorage.removeItem(NOTIFICATIONS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setProfile(DEFAULT_PROFILE);
    setStatusMap({});
    setNotifPrefs(DEFAULT_NOTIFICATION_PREFS);
    setAnalyzedCirculars([]);
  }

  function handleTriageComplete(payload: CircularTriageCallbackPayload) {
    setAnalyzedCirculars((prev) => [
      {
        id: payload.id,
        title: payload.title,
        isSample: payload.isSample,
        result: payload.result,
      },
      ...prev.filter((item) => item.id !== payload.id),
    ]);
    const alertId = `circular:${payload.id}`;
    setNotifPrefs((prev) =>
      prev.dismissedIds.includes(alertId)
        ? {
            ...prev,
            dismissedIds: prev.dismissedIds.filter((id) => id !== alertId),
          }
        : prev
    );
  }

  function handleUpdateNotifPrefs(patch: Partial<NotificationPreferences>) {
    setNotifPrefs((prev) => ({
      ...prev,
      ...patch,
    }));
  }

  function handleDismissAlert(alertId: string) {
    setNotifPrefs((prev) =>
      prev.dismissedIds.includes(alertId)
        ? prev
        : {
            ...prev,
            dismissedIds: [...prev.dismissedIds, alertId],
          }
    );
  }

  function handleRestoreDismissed() {
    setNotifPrefs((prev) => ({
      ...prev,
      dismissedIds: [],
    }));
  }

  function handleApplyAndViewDashboard() {
    setActiveTab("dashboard");
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.requestAnimationFrame(() => {
      workspaceTabsRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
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
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-indigo-600 focus:px-4 focus:py-2.5 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-indigo-900"
        >
          {t.header.skipToMain}
        </a>

        <Header
          language={language}
          onLanguageChange={setLanguage}
          alertCount={ownerAlerts.length}
          hasCriticalAlerts={hasCriticalAlerts}
          onOpenNotifications={() => setNotificationsOpen(true)}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 outline-none sm:px-6 lg:px-8"
        >
          <ProfilePanel
            profile={profile}
            language={language}
            onProfileChange={setProfile}
            onSelectPreset={handleSelectPreset}
            onResetDemo={handleResetDemo}
            onApplyAndViewDashboard={handleApplyAndViewDashboard}
          />

          {/* Workspace Tabs */}
          <div
            id="workspace-tabs"
            ref={workspaceTabsRef}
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
              <CircularWatcher
                profile={profile}
                language={language}
                onTriageComplete={handleTriageComplete}
              />
            </div>
          )}
        </main>
      </div>

      <NotificationCenter
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        profile={profile}
        evaluatedRules={evaluatedRules}
        alerts={ownerAlerts}
        prefs={notifPrefs}
        language={language}
        referenceDate={referenceDate}
        onUpdatePrefs={handleUpdateNotifPrefs}
        onDismissAlert={handleDismissAlert}
        onRestoreDismissed={handleRestoreDismissed}
        onNavigateTab={setActiveTab}
      />

      {draftingRule !== null && (
        <DocumentDrafterModal
          rule={draftingRule}
          profile={profile}
          language={language}
          onClose={() => setDraftingRule(null)}
        />
      )}
    </>
  );
}
