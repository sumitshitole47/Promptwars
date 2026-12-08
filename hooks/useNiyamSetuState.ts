"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CircularTriageCallbackPayload } from "@/components/CircularWatcher";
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
  ComplianceStatus,
  EvaluatedRule,
  EvaluationResult,
  NotificationPreferences,
  OwnerAlert,
  SupportedLanguage,
  TriageResult,
  WorkshopPreset,
} from "@/types/compliance";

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

/** Return contract exposed by `useNiyamSetuState` for the workspace orchestrator. */
export interface UseNiyamSetuStateResult {
  profile: BusinessProfile;
  statusMap: Record<string, ComplianceStatus>;
  language: SupportedLanguage;
  referenceDate: Date | null;
  notifPrefs: NotificationPreferences;
  evaluation: EvaluationResult;
  evaluatedRules: EvaluatedRule[];
  ownerAlerts: OwnerAlert[];
  hasCriticalAlerts: boolean;
  setProfile: (profile: BusinessProfile) => void;
  setLanguage: (language: SupportedLanguage) => void;
  handleSelectPreset: (preset: WorkshopPreset) => void;
  handleStatusChange: (ruleId: string, status: ComplianceStatus) => void;
  handleResetDemo: () => void;
  handleTriageComplete: (payload: CircularTriageCallbackPayload) => void;
  handleUpdateNotifPrefs: (patch: Partial<NotificationPreferences>) => void;
  handleDismissAlert: (alertId: string) => void;
  handleRestoreDismissed: () => void;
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

/**
 * Manages hydration-safe `localStorage` persistence (`niyamsetu_state_v1`, `niyamsetu_notifications_v1`),
 * active workshop profile and status toggles, IST reference date initialization, compliance evaluation,
 * and Owner Notification Center alerts.
 *
 * @returns Reactive workspace state, memoized evaluations, and update handlers.
 */
export function useNiyamSetuState(): UseNiyamSetuStateResult {
  const [profile, setProfile] = useState<BusinessProfile>(DEFAULT_PROFILE);
  const [statusMap, setStatusMap] = useState<Record<string, ComplianceStatus>>(
    {}
  );
  const [language, setLanguage] = useState<SupportedLanguage>("en");
  const [referenceDate, setReferenceDate] = useState<Date | null>(null);
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>(
    DEFAULT_NOTIFICATION_PREFS
  );
  const [analyzedCirculars, setAnalyzedCirculars] = useState<
    SessionCircularTriage[]
  >([]);

  const hasHydratedRef = useRef(false);

  // Hydrate persisted state and IST reference date strictly on client mount.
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

  // Persist core workspace state only after initial hydration completes.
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

  // Persist notification preferences separately.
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

  // Keep <html lang="..."> aligned with active language.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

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

  return {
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
  };
}
