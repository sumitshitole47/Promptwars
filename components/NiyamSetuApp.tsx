"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { BellRing, LayoutDashboard, TrendingUp } from "lucide-react";
import { CircularWatcher } from "@/components/CircularWatcher";
import { ComplianceDashboard } from "@/components/ComplianceDashboard";
import { GrowthSimulator } from "@/components/GrowthSimulator";
import { Header } from "@/components/Header";
import { NotificationCenter } from "@/components/NotificationCenter";
import { ProfilePanel } from "@/components/ProfilePanel";
import { useNiyamSetuState } from "@/hooks/useNiyamSetuState";
import { TRANSLATIONS } from "@/lib/i18n";
import type { ComplianceRule } from "@/types/compliance";

const DocumentDrafterModal = dynamic(
  () =>
    import("@/components/DocumentDrafterModal").then(
      (mod) => mod.DocumentDrafterModal
    ),
  { ssr: false }
);

type ActiveTab = "dashboard" | "simulator" | "circulars";

/**
 * Top-level client workspace orchestrator coordinating workshop profile selection,
 * compliance tabs, notification drawer, and the lazy-loaded statutory document drafter.
 *
 * @returns Rendered NiyamSetu AI workspace shell.
 */
export function NiyamSetuApp() {
  const {
    profile,
    statusMap,
    language,
    referenceDate,
    notifPrefs,
    evaluation,
    evaluatedRules,
    ownerAlerts,
    hasCriticalAlerts,
    setProfile,
    setLanguage,
    handleSelectPreset,
    handleStatusChange,
    handleResetDemo,
    handleTriageComplete,
    handleUpdateNotifPrefs,
    handleDismissAlert,
    handleRestoreDismissed,
  } = useNiyamSetuState();

  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [draftingRule, setDraftingRule] = useState<ComplianceRule | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const workspaceTabsRef = useRef<HTMLDivElement | null>(null);

  const t = TRANSLATIONS[language];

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
                evaluatedRules={evaluatedRules}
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
