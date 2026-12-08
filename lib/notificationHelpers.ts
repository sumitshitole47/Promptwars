import { getUpcomingDeadlines } from "@/lib/complianceEngine";
import { getLocalizedRule, TRANSLATIONS } from "@/lib/i18n";
import { COMPLIANCE_RULES } from "@/lib/rulesData";
import type {
  BusinessProfile,
  CircularAlertInput,
  EvaluatedRule,
  NotificationPreferences,
  OwnerAlert,
  SupportedLanguage,
} from "@/types/compliance";

const SEVERITY_RANK: Record<OwnerAlert["severity"], number> = {
  critical: 0,
  high: 1,
  medium: 2,
};

const KIND_RANK: Record<OwnerAlert["kind"], number> = {
  overdue: 0,
  circular: 1,
  deadline: 2,
};

/** Default Owner Notification Center preferences used prior to localStorage customization. */
export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  enableDeadlines: true,
  enableCirculars: true,
  leadDays: 15,
  channel: "both",
  dismissedIds: [],
};

/**
 * Pure, deterministic alert computation for overdue obligations,
 * upcoming statutory deadlines within `prefs.leadDays`, and direct-match circulars.
 * Never calls `new Date()` internally so SSR hydration and tests stay deterministic.
 *
 * @param profile - Active workshop profile.
 * @param evaluatedRules - Pre-evaluated rules for the active workshop.
 * @param circularAlerts - Triaged circulars queued for owner alerting.
 * @param prefs - Owner notification lead-window, toggle, and dismissal preferences.
 * @param referenceDate - Deterministic reference date (e.g. IST calendar date).
 * @returns Sorted array of active `OwnerAlert` items ordered by severity, kind, and urgency.
 */
export function computeOwnerAlerts(
  profile: BusinessProfile,
  evaluatedRules: EvaluatedRule[],
  circularAlerts: CircularAlertInput[],
  prefs: NotificationPreferences,
  referenceDate: Date
): OwnerAlert[] {
  void profile;
  const alerts: OwnerAlert[] = [];
  const dismissedSet = new Set(prefs.dismissedIds);
  const hasValidDate =
    referenceDate instanceof Date && !Number.isNaN(referenceDate.getTime());

  const applicableEvaluated = evaluatedRules.filter((item) => item.applies);

  if (prefs.enableDeadlines) {
    const deadlineDaysByRuleId = new Map<string, number>();
    if (hasValidDate) {
      const upcoming = getUpcomingDeadlines(
        applicableEvaluated.map((item) => item.rule),
        referenceDate,
        prefs.leadDays
      );
      for (const item of upcoming) {
        deadlineDaysByRuleId.set(item.rule.id, item.daysRemaining);
      }
    }

    for (const item of applicableEvaluated) {
      const daysUntilDue = deadlineDaysByRuleId.get(item.rule.id) ?? null;

      if (item.status === "overdue") {
        const id = `overdue:${item.rule.id}`;
        if (!dismissedSet.has(id)) {
          alerts.push({
            id,
            kind: "overdue",
            severity: "critical",
            ruleId: item.rule.id,
            daysUntilDue,
            titleKey: "overdue",
            ruleName: item.rule.name,
          });
        }
      }

      if (
        item.status !== "compliant" &&
        daysUntilDue !== null &&
        daysUntilDue <= prefs.leadDays
      ) {
        const id = `deadline:${item.rule.id}`;
        if (!dismissedSet.has(id)) {
          alerts.push({
            id,
            kind: "deadline",
            severity: daysUntilDue <= 7 ? "high" : "medium",
            ruleId: item.rule.id,
            daysUntilDue,
            titleKey:
              daysUntilDue === 0 ? "deadlineDueToday" : "deadlineUpcoming",
            ruleName: item.rule.name,
          });
        }
      }
    }
  }

  if (prefs.enableCirculars) {
    const applicableRuleIds = new Set(
      applicableEvaluated.map((item) => item.rule.id)
    );
    for (const circular of circularAlerts) {
      const activeMatchedIds = circular.matchedApplicableRuleIds.filter(
        (ruleId) => applicableRuleIds.has(ruleId)
      );
      if (activeMatchedIds.length === 0) {
        continue;
      }
      const id = `circular:${circular.id}`;
      if (dismissedSet.has(id)) {
        continue;
      }
      alerts.push({
        id,
        kind: "circular",
        severity: circular.impactLevel === "high" ? "critical" : "high",
        titleKey: "circularImpact",
        circularTitle: circular.title,
        circularSummary: circular.summary,
      });
    }
  }

  return alerts.sort((a, b) => {
    const sevDiff = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
    if (sevDiff !== 0) return sevDiff;

    const kindDiff = KIND_RANK[a.kind] - KIND_RANK[b.kind];
    if (kindDiff !== 0) return kindDiff;

    const daysA = a.daysUntilDue ?? Number.MAX_SAFE_INTEGER;
    const daysB = b.daysUntilDue ?? Number.MAX_SAFE_INTEGER;
    if (daysA !== daysB) return daysA - daysB;

    return a.id.localeCompare(b.id);
  });
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n?|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function sanitizeUidToken(value: string): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "workshop";
}

function formatUtcTimestamp(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  const ss = String(date.getUTCSeconds()).padStart(2, "0");
  return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

function getNextUtcDayCompact(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + 1));
  const y = next.getUTCFullYear();
  const m = String(next.getUTCMonth() + 1).padStart(2, "0");
  const d = String(next.getUTCDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

/**
 * Generates an RFC 5545 compliant `.ics` calendar string containing one `VEVENT`
 * per applicable rule that has a recurring statutory due date, with a 3-day `VALARM`.
 *
 * @param profile - Active workshop profile used for event summary and location metadata.
 * @param evaluatedRules - Pre-evaluated rules filtered to applicable rules with due dates.
 * @param referenceDate - Reference instant used for `DTSTAMP` and 366-day lookahead.
 * @returns CRLF-delimited RFC 5545 `VCALENDAR` string.
 */
export function generateComplianceIcs(
  profile: BusinessProfile,
  evaluatedRules: EvaluatedRule[],
  referenceDate: Date
): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NiyamSetu AI//Maharashtra MSME Compliance Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  const hasValidDate =
    referenceDate instanceof Date && !Number.isNaN(referenceDate.getTime());

  if (hasValidDate) {
    const applicableRules = evaluatedRules
      .filter((item) => item.applies && item.rule.deadline !== null)
      .map((item) => item.rule);

    const upcoming = getUpcomingDeadlines(applicableRules, referenceDate, 366);
    const dtStamp = formatUtcTimestamp(referenceDate);
    const workshopUidToken = sanitizeUidToken(profile.name);

    for (const item of upcoming) {
      const dueCompact = item.nextDueDate.replace(/-/g, "");
      const endCompact = getNextUtcDayCompact(item.nextDueDate);
      const uid = `${sanitizeUidToken(item.rule.id)}-${dueCompact}-${workshopUidToken}@niyamsetu.ai`;
      const summary = `${item.rule.name} — ${profile.name}`;
      const descriptionLines = [
        `Workshop: ${profile.name}`,
        `Location: ${profile.location}`,
        `Rule: ${item.rule.name}`,
        `Legal Basis: ${item.rule.legalBasis}`,
        `Verification Status: ${item.rule.verificationStatus}`,
        `Verification Note: ${item.rule.verifyNote}`,
        ...(item.rule.sourceUrl ? [`Official Source: ${item.rule.sourceUrl}`] : []),
        "Indicative compliance reminder generated by NiyamSetu AI. Verify statutory dates with a CA/legal advisor.",
      ];
      const alarmDescription = `Reminder: ${item.rule.name} due on ${item.nextDueDate} for ${profile.name}`;

      lines.push(
        "BEGIN:VEVENT",
        `UID:${uid}`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART;VALUE=DATE:${dueCompact}`,
        `DTEND;VALUE=DATE:${endCompact}`,
        `SUMMARY:${escapeIcsText(summary)}`,
        `LOCATION:${escapeIcsText(profile.location)}`,
        `DESCRIPTION:${escapeIcsText(descriptionLines.join("\n"))}`,
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        `DESCRIPTION:${escapeIcsText(alarmDescription)}`,
        "TRIGGER:-P3D",
        "END:VALARM",
        "END:VEVENT"
      );
    }
  }

  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

/**
 * Resolves a localized rule display name for an alert using its `ruleId`, falling back cleanly.
 *
 * @param alert - Owner alert entry optionally carrying `ruleId` and fallback `ruleName`.
 * @param lang - Target UI language (`en`, `hi`, or `mr`).
 * @returns Localized rule name string.
 */
export function resolveAlertRuleName(
  alert: OwnerAlert,
  lang: SupportedLanguage
): string {
  if (alert.ruleId) {
    const found = COMPLIANCE_RULES.find((r) => r.id === alert.ruleId);
    if (found) {
      return getLocalizedRule(found, lang).name;
    }
  }
  return alert.ruleName ?? alert.ruleId ?? "";
}

/**
 * Generates a localized plain-text alert digest for WhatsApp / Email preview.
 *
 * @param profile - Active workshop profile (including optional proprietor, Udyam, and alert contact).
 * @param alerts - Active sorted owner alerts from `computeOwnerAlerts`.
 * @param lang - Target localization language (`en`, `hi`, or `mr`).
 * @returns Formatted plain-text alert digest with preview disclaimer.
 */
export function buildAlertDigestPreview(
  profile: BusinessProfile,
  alerts: OwnerAlert[],
  lang: SupportedLanguage
): string {
  const t = TRANSLATIONS[lang];
  const proprietor = profile.proprietorName?.trim();
  const contact = profile.alertContact?.trim();
  const udyam = profile.udyamNumber?.trim();

  const greeting =
    lang === "hi"
      ? proprietor
        ? `नमस्ते ${proprietor} जी,`
        : "नमस्ते कार्यशाला स्वामी,"
      : lang === "mr"
        ? proprietor
          ? `नमस्कार ${proprietor},`
          : "नमस्कार कारखाना मालक,"
        : proprietor
          ? `Dear ${proprietor},`
          : "Dear Workshop Owner,";

  const headerLine =
    lang === "hi"
      ? `नियमसेतु AI अनुपालन अलर्ट सारांश — ${profile.name} (${profile.location})`
      : lang === "mr"
        ? `नियमसेतू AI अनुपालन सूचना सारांश — ${profile.name} (${profile.location})`
        : `NiyamSetu AI Compliance Alert Digest — ${profile.name} (${profile.location})`;

  const lines: string[] = [headerLine];
  if (udyam) {
    lines.push(`${t.dashboard.actionPlanUdyamLabel}: ${udyam}`);
  }
  if (contact) {
    lines.push(`${t.notifications.contactLabel}: ${contact}`);
  }
  lines.push("", greeting);

  if (alerts.length === 0) {
    lines.push(
      lang === "hi"
        ? `${profile.name} के लिए अभी कोई अतिदेय नियम, आगामी समय-सीमा या परिपत्र अलर्ट लंबित नहीं है।`
        : lang === "mr"
          ? `${profile.name} साठी सध्या कोणताही मुदतबाह्य नियम, येणारी अंतिम तारीख किंवा परिपत्रक सूचना प्रलंबित नाही.`
          : `All clear for ${profile.name} — no overdue rules, upcoming deadlines, or circular alerts require attention right now.`
    );
    lines.push("", t.notifications.digestPreviewDisclaimer);
    return lines.join("\n");
  }

  const overdueAlerts = alerts.filter((a) => a.kind === "overdue");
  const deadlineAlerts = alerts.filter((a) => a.kind === "deadline");
  const circularAlerts = alerts.filter((a) => a.kind === "circular");

  if (overdueAlerts.length > 0) {
    const title =
      lang === "hi"
        ? `तत्काल / अतिदेय (${overdueAlerts.length}):`
        : lang === "mr"
          ? `तातडीचे / मुदतबाह्य (${overdueAlerts.length}):`
          : `Urgent Overdue (${overdueAlerts.length}):`;
    lines.push("", title);
    for (const alert of overdueAlerts) {
      lines.push(`- ${resolveAlertRuleName(alert, lang)}`);
    }
  }

  if (deadlineAlerts.length > 0) {
    const title =
      lang === "hi"
        ? `आगामी समय-सीमाएं (${deadlineAlerts.length}):`
        : lang === "mr"
          ? `येणाऱ्या अंतिम तारखा (${deadlineAlerts.length}):`
          : `Upcoming Deadlines (${deadlineAlerts.length}):`;
    lines.push("", title);
    for (const alert of deadlineAlerts) {
      const ruleName = resolveAlertRuleName(alert, lang);
      const dueText =
        alert.daysUntilDue === 0
          ? t.notifications.alertDueToday
          : `${t.notifications.alertDueInDaysPrefix} ${alert.daysUntilDue} ${t.notifications.alertDueInDaysSuffix}`;
      lines.push(`- ${ruleName} (${dueText})`);
    }
  }

  if (circularAlerts.length > 0) {
    const title =
      lang === "hi"
        ? `परिपत्र प्रभाव अलर्ट (${circularAlerts.length}):`
        : lang === "mr"
          ? `परिपत्रक परिणाम सूचना (${circularAlerts.length}):`
          : `Circular Impact Alerts (${circularAlerts.length}):`;
    lines.push("", title);
    for (const alert of circularAlerts) {
      const summary = alert.circularSummary?.[lang] ?? "";
      const head = alert.circularTitle ?? t.notifications.alertKindLabels.circular;
      lines.push(summary ? `- ${head}: ${summary}` : `- ${head}`);
    }
  }

  lines.push("", t.notifications.digestPreviewDisclaimer);
  return lines.join("\n");
}
