import type {
  PollutionCategory,
  RuleCategory,
  SupportedLanguage,
  TriageResult,
} from "@/types/compliance";

/** Complete UI string catalog structure required for every supported language bundle. */
export interface TranslationBundle {
  header: {
    brand: string;
    subtitle: string;
    badge: string;
    languageLabel: string;
    skipToMain: string;
  };
  tabs: {
    tablistAria: string;
    dashboard: string;
    simulator: string;
    circulars: string;
  };
  profile: {
    presetsTitle: string;
    activePresetBadge: string;
    customCardTitle: string;
    customCardDescription: string;
    customCardCta: string;
    startFresh: string;
    customizeActivePreset: string;
    sectionA: string;
    sectionB: string;
    sectionC: string;
    optionalBadge: string;
    workersUnit: string;
    turnoverUnit: string;
    editButtonShow: string;
    editButtonHide: string;
    applyAndViewDashboard: string;
    resetDemo: string;
    summaryPowerYes: string;
    summaryPowerNo: string;
    summaryHazardousYes: string;
    summaryHazardousNo: string;
    mpcbShort: string;
    yes: string;
    no: string;
    validationHeading: string;
    fields: {
      name: string;
      proprietorName: string;
      location: string;
      sector: string;
      udyamNumber: string;
      workers: string;
      contractWorkers: string;
      femaleWorkers: string;
      annualTurnoverLakhs: string;
      pollutionCategory: string;
      usesPower: string;
      isHazardous: string;
      alertContact: string;
    };
    hints: {
      proprietorName: string;
      udyamNumber: string;
      alertContact: string;
    };
    pollutionLabels: Record<PollutionCategory, string>;
    pollutionShort: Record<PollutionCategory, string>;
    sectorSuggestions: Array<{ value: string; label: string }>;
  };
  dashboard: {
    kpiRiskTitle: string;
    kpiRiskLow: string;
    kpiRiskMedium: string;
    kpiRiskHigh: string;
    kpiPenaltyTitle: string;
    kpiPenaltyNote: string;
    kpiRulesTitle: string;
    kpiApplicableLabel: string;
    kpiExemptLabel: string;
    totalRulesTracked: string;
    pendingScoreHint: string;
    deadlinesTitle: string;
    deadlinesLoading: string;
    deadlinesEmpty: string;
    daysLeft: string;
    dueToday: string;
    dueOn: string;
    dateUnverified: string;
    filterApplicabilityAria: string;
    filterCategoryAria: string;
    filterAll: string;
    filterApplicable: string;
    filterExempt: string;
    allCategories: string;
    categories: Record<RuleCategory, string>;
    replacesPrefix: string;
    verifiedPrefix: string;
    verifiedSecondaryPrefix: string;
    needsVerification: string;
    officialSource: string;
    statusLabel: string;
    statuses: Record<"compliant" | "pending" | "overdue", string>;
    draftPaperwork: string;
    exemptBadge: string;
    emptyRules: string;
    actionPlanButton: string;
    actionPlanTitle: string;
    actionPlanSubtitle: string;
    actionPlanCopy: string;
    actionPlanCopied: string;
    actionPlanDownload: string;
    shareWhatsApp: string;
    actionPlanOverdueTitle: string;
    actionPlanPendingTitle: string;
    actionPlanCompliantTitle: string;
    actionPlanCliffsTitle: string;
    actionPlanVerifiedCount: string;
    actionPlanNeedsCheckCount: string;
    actionPlanNoneOverdue: string;
    actionPlanNonePending: string;
    actionPlanNoCliffs: string;
    actionPlanDisclaimer: string;
    actionPlanReportHeader: string;
    actionPlanWorkshopLabel: string;
    actionPlanProprietorLabel: string;
    actionPlanUdyamLabel: string;
    actionPlanLocationLabel: string;
    actionPlanWorkforceLabel: string;
    actionPlanTurnoverLabel: string;
    actionPlanStatusSummaryLabel: string;
    actionPlanBasisLabel: string;
  };
  simulator: {
    title: string;
    subtitle: string;
    resetSliders: string;
    workersLabel: string;
    turnoverLabel: string;
    contractWorkersLabel: string;
    lakhShort: string;
    currentLabel: string;
    simulatedLabel: string;
    newlyTriggeredTitle: string;
    newlyTriggeredCount: string;
    indicativePenalty: string;
    emptyTitle: string;
    emptyBody: string;
    radarTitle: string;
    radarSubtitle: string;
    radarSimulateButton: string;
    radarAllCrossedTitle: string;
    radarAllCrossedBody: string;
    radarTriggersLabel: string;
    radarWorkerSingular: string;
    radarWorkerPlural: string;
    radarContractWorkerSingular: string;
    radarContractWorkerPlural: string;
    radarTurnoverUnit: string;
  };
  circulars: {
    samplesTitle: string;
    samplesSubtitle: string;
    sampleBadge: string;
    analyzeImpact: string;
    analyzing: string;
    customTitle: string;
    customResultTitle: string;
    customPlaceholder: string;
    charCountSuffix: string;
    analyzeCircular: string;
    resultTitle: string;
    impactLevels: Record<TriageResult["impactLevel"], string>;
    sources: Record<TriageResult["source"], string>;
    affectedRulesLabel: string;
    noRulesMatched: string;
    applicableForWorkshop: string;
    exemptForWorkshop: string;
    summaryTitle: string;
    quickLangLabel: string;
    errorHeading: string;
    networkError: string;
    requestFailed: string;
    briefTitle: string;
    briefFitLabel: string;
    briefFitStatuses: Record<
      "direct-match" | "threshold-watch" | "not-applicable",
      string
    >;
    briefDriversLabel: string;
    briefBreakdownLabel: string;
    briefApplicableUnit: string;
    briefExemptUnit: string;
    briefFirstStepLabel: string;
    briefFirstSteps: Record<
      "draft-and-verify" | "monitor-threshold" | "no-action-ca-check",
      string
    >;
    briefCaLabel: string;
    briefCaRecommended: string;
    briefCaOptional: string;
    briefDriverLabels: Record<
      | "workers"
      | "contractWorkers"
      | "femaleWorkers"
      | "turnoverLakhs"
      | "pollutionCategory"
      | "usesPower"
      | "isHazardous"
      | "location"
      | "sector",
      string
    >;
  };
  modal: {
    loadingTitle: string;
    loadingSubtitle: string;
    errorTitle: string;
    retry: string;
    close: string;
    languageBadgePrefix: string;
    languageNames: Record<SupportedLanguage, string>;
    sources: {
      ai: string;
      fallback: string;
    };
    checklistTitle: string;
    checklistSubtitle: string;
    checklistEmpty: string;
    copy: string;
    copied: string;
    download: string;
    print: string;
    regenerate: string;
    languageMismatchHint: string;
    disclaimerLabel: string;
    networkError: string;
    requestFailed: string;
  };
  notifications: {
    bellLabel: string;
    bellAriaLabel: string;
    title: string;
    subtitle: string;
    close: string;
    liveAlertsTitle: string;
    restoreDismissed: string;
    dismiss: string;
    emptyAlertsTitle: string;
    emptyAlertsBody: string;
    severityLabels: Record<"critical" | "high" | "medium", string>;
    alertKindLabels: Record<"overdue" | "deadline" | "circular", string>;
    alertDueToday: string;
    alertDueInDaysPrefix: string;
    alertDueInDaysSuffix: string;
    alertOverdueCta: string;
    alertCircularCta: string;
    actionsTitle: string;
    downloadIcs: string;
    icsDownloaded: string;
    icsEmpty: string;
    sendTestAlert: string;
    browserAlertSent: string;
    browserAlertBlocked: string;
    browserAlertUnsupported: string;
    browserAlertAllClearTitle: string;
    browserAlertAllClearBody: string;
    prefsTitle: string;
    enableDeadlines: string;
    enableCirculars: string;
    leadWindowLabel: string;
    leadDaysOptions: Record<7 | 15 | 30, string>;
    channelLabel: string;
    channelOptions: Record<"whatsapp" | "email" | "both", string>;
    contactLabel: string;
    contactNotSet: string;
    previewBadge: string;
    digestTitle: string;
    copyDigest: string;
    copied: string;
    shareWhatsApp: string;
    digestPreviewDisclaimer: string;
  };
}

/** Full UI translation dictionaries keyed by `SupportedLanguage` (`en`, `hi`, `mr`). */
export const TRANSLATIONS: Record<SupportedLanguage, TranslationBundle> = {
  en: {
    header: {
      brand: "NiyamSetu AI",
      subtitle:
        "Plain-language compliance co-pilot for small manufacturing workshops",
      badge: "Industries • Maharashtra MSME",
      languageLabel: "Interface & AI Language",
      skipToMain: "Skip to main content",
    },
    tabs: {
      tablistAria: "Compliance workspace sections",
      dashboard: "Compliance Dashboard",
      simulator: "Growth Cliff Simulator",
      circulars: "Circular Watcher",
    },
    profile: {
      presetsTitle: "One-Click Maharashtra MIDC Workshop Presets",
      activePresetBadge: "Active",
      customCardTitle: "My Custom Workshop",
      customCardDescription: "Enter your own MSME details",
      customCardCta: "Custom Onboarding",
      startFresh: "Start Fresh",
      customizeActivePreset: "Customize Active Preset",
      sectionA: "Section A — Workshop Identity",
      sectionB: "Section B — Workforce & Annual Scale",
      sectionC: "Section C — Operations, Environment & Alerts",
      optionalBadge: "Optional",
      workersUnit: "workers",
      turnoverUnit: "L turnover",
      editButtonShow: "Edit Workshop Profile",
      editButtonHide: "Hide Profile Form",
      applyAndViewDashboard: "Apply & View Compliance Dashboard",
      resetDemo: "Reset Demo Data",
      summaryPowerYes: "Power-operated",
      summaryPowerNo: "Non-power",
      summaryHazardousYes: "Hazardous process",
      summaryHazardousNo: "Non-hazardous",
      mpcbShort: "MPCB",
      yes: "Yes",
      no: "No",
      validationHeading: "Fix these profile fields to update calculations:",
      fields: {
        name: "Workshop / Factory Name",
        proprietorName: "Proprietor / Authorized Signatory Name",
        location: "Location (MIDC / City)",
        sector: "Manufacturing Sector",
        udyamNumber: "Udyam / LIN Number",
        workers: "Direct Workers",
        contractWorkers: "Contract Workers",
        femaleWorkers: "Female Workers",
        annualTurnoverLakhs: "Annual Turnover (Rs. Lakhs)",
        pollutionCategory: "MPCB Pollution Category",
        usesPower: "Uses electrical / mechanical power",
        isHazardous:
          "Involves hazardous process (chemicals, coating, solvents)",
        alertContact: "Alert Contact (WhatsApp / Email)",
      },
      hints: {
        proprietorName:
          "Used to personalize draft letters, Action Plan export, and alert digests.",
        udyamNumber: "e.g. UDYAM-MH-26-0012345 or Shram Suvidha LIN",
        alertContact:
          "Phone or email shown in the Notification Center digest preview.",
      },
      pollutionLabels: {
        white: "White (Non-polluting)",
        green: "Green (Low pollution)",
        orange: "Orange (Moderate pollution)",
        red: "Red (High pollution)",
      },
      pollutionShort: {
        white: "White",
        green: "Green",
        orange: "Orange",
        red: "Red",
      },
      sectorSuggestions: [
        { value: "metal-fabrication", label: "Metal Fabrication & Lathe" },
        { value: "plastics-packaging", label: "Plastics & Packaging" },
        { value: "chemicals-coating", label: "Chemicals & Surface Coating" },
        { value: "food-processing", label: "Food Processing" },
        { value: "auto-components", label: "Auto Components & Machining" },
      ],
    },
    dashboard: {
      kpiRiskTitle: "Compliance Risk Score",
      kpiRiskLow: "Low Risk",
      kpiRiskMedium: "Medium Risk",
      kpiRiskHigh: "High Risk",
      kpiPenaltyTitle: "Indicative Penalty Exposure",
      kpiPenaltyNote: "Indicative estimate, not statutory",
      kpiRulesTitle: "Applicable vs Exempt Rules",
      kpiApplicableLabel: "Applicable",
      kpiExemptLabel: "Exempt",
      totalRulesTracked: "Maharashtra MSME statutory rules tracked",
      pendingScoreHint:
        "All rules start as Pending — update each rule's status to calculate your actual risk score.",
      deadlinesTitle: "Upcoming Deadlines (Next 45 Days)",
      deadlinesLoading: "Checking upcoming statutory dates...",
      deadlinesEmpty:
        "No recurring deadlines fall within the next 45 days for your applicable rules.",
      daysLeft: "days left",
      dueToday: "Due today",
      dueOn: "Due",
      dateUnverified: "Date unverified",
      filterApplicabilityAria: "Filter rules by applicability",
      filterCategoryAria: "Filter rules by category",
      filterAll: "All Rules",
      filterApplicable: "Applicable",
      filterExempt: "Exempt",
      allCategories: "All Categories",
      categories: {
        labour: "Labour",
        tax: "Tax",
        safety: "Safety",
        environment: "Environment",
        licence: "Licence",
      },
      replacesPrefix: "Replaces:",
      verifiedPrefix: "Verified",
      verifiedSecondaryPrefix: "Verified (secondary source)",
      needsVerification: "Needs Verification",
      officialSource: "Official Source",
      statusLabel: "Compliance status",
      statuses: {
        compliant: "Compliant",
        pending: "Pending",
        overdue: "Overdue",
      },
      draftPaperwork: "Draft Paperwork",
      exemptBadge: "Exempt",
      emptyRules: "No rules match the selected status and category filters.",
      actionPlanButton: "Compliance Action Plan",
      actionPlanTitle: "Readiness Summary & Action Plan",
      actionPlanSubtitle:
        "Prioritized shop-floor checklist based on your active workshop profile and compliance statuses.",
      actionPlanCopy: "Copy Action Plan",
      actionPlanCopied: "Copied!",
      actionPlanDownload: "Download .txt",
      shareWhatsApp: "Share on WhatsApp",
      actionPlanOverdueTitle: "Immediate / Overdue",
      actionPlanPendingTitle: "Action Required (Pending)",
      actionPlanCompliantTitle: "Compliant",
      actionPlanCliffsTitle: "Next Growth Cliffs",
      actionPlanVerifiedCount: "verified",
      actionPlanNeedsCheckCount: "needs check",
      actionPlanNoneOverdue: "No rules marked overdue.",
      actionPlanNonePending: "No pending rules.",
      actionPlanNoCliffs: "All tracked numeric thresholds already crossed.",
      actionPlanDisclaimer:
        "Indicative readiness plan only. Verify with a CA/legal advisor before filing.",
      actionPlanReportHeader: "NIYAMSETU AI — COMPLIANCE READINESS ACTION PLAN",
      actionPlanWorkshopLabel: "Workshop",
      actionPlanProprietorLabel: "Proprietor / Signatory",
      actionPlanUdyamLabel: "Udyam / LIN",
      actionPlanLocationLabel: "Location",
      actionPlanWorkforceLabel: "Workforce",
      actionPlanTurnoverLabel: "Annual Turnover",
      actionPlanStatusSummaryLabel: "Status Summary",
      actionPlanBasisLabel: "Basis",
    },
    simulator: {
      title: "What-If Growth Cliff Simulator",
      subtitle:
        "Preview which Maharashtra & Central statutory obligations trigger when you hire more workers or cross turnover thresholds.",
      resetSliders: "Reset Sliders",
      workersLabel: "Simulated Direct Workers",
      turnoverLabel: "Simulated Annual Turnover (Rs. Lakhs)",
      contractWorkersLabel: "Simulated Contract Workers",
      lakhShort: "L",
      currentLabel: "Current",
      simulatedLabel: "Simulated",
      newlyTriggeredTitle: "Newly Triggered Obligations",
      newlyTriggeredCount: "new rules triggered",
      indicativePenalty: "Indicative penalty exposure",
      emptyTitle: "No new compliance cliffs crossed",
      emptyBody:
        "Increase simulated workers or annual turnover above your current profile to see which new registrations and committees become mandatory.",
      radarTitle: "Next Regulatory Cliffs (Threshold Radar)",
      radarSubtitle:
        "Upcoming headcount and turnover milestones where new statutory rules activate.",
      radarSimulateButton: "Simulate Cliff",
      radarAllCrossedTitle: "All tracked numeric thresholds already crossed",
      radarAllCrossedBody:
        "Your current workshop profile already meets or exceeds all headcount and turnover thresholds tracked in NiyamSetu.",
      radarTriggersLabel: "Triggers",
      radarWorkerSingular: "worker",
      radarWorkerPlural: "workers",
      radarContractWorkerSingular: "contract worker",
      radarContractWorkerPlural: "contract workers",
      radarTurnoverUnit: "turnover",
    },
    circulars: {
      samplesTitle: "Preloaded Circular Watchlist",
      samplesSubtitle:
        "Test how government notifications impact your active workshop profile.",
      sampleBadge: "Illustrative Sample",
      analyzeImpact: "Analyze Impact",
      analyzing: "Analyzing...",
      customTitle: "Analyze Custom Circular or Notice Text",
      customResultTitle: "Custom Circular Analysis",
      customPlaceholder:
        "Paste a government circular, labour notice, GST update, or MPCB directive (up to 4,000 characters)...",
      charCountSuffix: "/ 4,000 characters",
      analyzeCircular: "Analyze Circular",
      resultTitle: "Impact Triage Result",
      impactLevels: {
        high: "High Impact",
        medium: "Medium Impact",
        none: "No Direct Impact",
      },
      sources: {
        ai: "AI Analysis",
        precomputed: "Pre-analyzed Sample",
        keyword: "Keyword Fallback",
      },
      affectedRulesLabel: "Affected Compliance Rules",
      noRulesMatched:
        "No specific Maharashtra MSME compliance rule matched this text.",
      applicableForWorkshop: "Applicable to your workshop",
      exemptForWorkshop: "Currently exempt for your workshop",
      summaryTitle: "Plain-Language Action Summary",
      quickLangLabel: "Summary language:",
      errorHeading: "Unable to analyze circular",
      networkError: "Network error while contacting the circular triage API.",
      requestFailed: "Request failed",
      briefTitle: "What This Means for Your Shop (Glass-Box Brief)",
      briefFitLabel: "Workshop Fit",
      briefFitStatuses: {
        "direct-match": "Direct Match",
        "threshold-watch": "Threshold Nearby",
        "not-applicable": "Not Applicable",
      },
      briefDriversLabel: "Profile Drivers Checked",
      briefBreakdownLabel: "Rule Breakdown",
      briefApplicableUnit: "applicable",
      briefExemptUnit: "exempt",
      briefFirstStepLabel: "First Concrete Step",
      briefFirstSteps: {
        "draft-and-verify":
          "Open the Compliance Dashboard to draft pre-filled paperwork for the matched applicable rules and verify statutory details before filing.",
        "monitor-threshold":
          "No immediate filing required today, but track these thresholds in the Growth Cliff Simulator before hiring or expanding turnover.",
        "no-action-ca-check":
          "No tracked Maharashtra MSME rule matched this notice; share it with your CA only if it introduces a sector-specific obligation.",
      },
      briefCaLabel: "Verification & CA Note",
      briefCaRecommended:
        "CA / legal verification recommended (high-impact notice or includes rules marked 'Needs Verification').",
      briefCaOptional:
        "All matched rules are baseline-verified, though periodic CA review is good practice.",
      briefDriverLabels: {
        workers: "Workers",
        contractWorkers: "Contract workers",
        femaleWorkers: "Female workers",
        turnoverLakhs: "Turnover",
        pollutionCategory: "MPCB category",
        usesPower: "Power",
        isHazardous: "Hazardous",
        location: "Location",
        sector: "Sector",
      },
    },
    modal: {
      loadingTitle: "Generating pre-filled statutory draft...",
      loadingSubtitle:
        "Pre-filling your workshop profile and checking missing fields.",
      errorTitle: "Could not generate draft",
      retry: "Retry",
      close: "Close",
      languageBadgePrefix: "Language:",
      languageNames: {
        en: "English",
        hi: "Hindi",
        mr: "Marathi",
      },
      sources: {
        ai: "AI-Assisted Draft",
        fallback: "Deterministic Fallback Template",
      },
      checklistTitle: "Fields to Verify Before Filing",
      checklistSubtitle:
        "Confirm these details before signing or uploading on government portals:",
      checklistEmpty:
        "No additional missing fields flagged — review all pre-filled values carefully.",
      copy: "Copy",
      copied: "Copied!",
      download: "Download .txt",
      print: "Print",
      regenerate: "Regenerate in Current Language",
      languageMismatchHint:
        "UI language changed while this draft was open. Regenerate to translate the draft.",
      disclaimerLabel: "Responsible AI Notice",
      networkError: "Network error while generating statutory draft.",
      requestFailed: "Request failed",
    },
    notifications: {
      bellLabel: "Alerts",
      bellAriaLabel: "Open Owner Notification Center",
      title: "Owner Notification Center",
      subtitle:
        "Live deadline reminders, circular alerts, calendar export, and digest preview for",
      close: "Close",
      liveAlertsTitle: "Live Owner Alerts",
      restoreDismissed: "Restore Dismissed",
      dismiss: "Dismiss",
      emptyAlertsTitle: "No active alerts right now",
      emptyAlertsBody:
        "No overdue rules, upcoming deadlines within your lead window, or matching circular impacts are active.",
      severityLabels: {
        critical: "Critical",
        high: "High",
        medium: "Medium",
      },
      alertKindLabels: {
        overdue: "Overdue",
        deadline: "Upcoming Deadline",
        circular: "Circular Impact",
      },
      alertDueToday: "Due today",
      alertDueInDaysPrefix: "Due in",
      alertDueInDaysSuffix: "days",
      alertOverdueCta: "Review on Dashboard",
      alertCircularCta: "Open Circular Watcher",
      actionsTitle: "Calendar Export & Live Browser Alert",
      downloadIcs: "Download Calendar Reminders (.ics)",
      icsDownloaded:
        "Downloaded niyamsetu-deadlines.ics — import into Google Calendar or Outlook.",
      icsEmpty:
        "No applicable rules with recurring due dates found to export.",
      sendTestAlert: "Send Test Browser Alert",
      browserAlertSent: "Desktop browser notification sent!",
      browserAlertBlocked:
        "Browser notifications are blocked in settings. Use the .ics calendar export or copy the alert digest below.",
      browserAlertUnsupported:
        "Desktop browser notifications are not supported on this device/browser. Use the .ics calendar export or copy the alert digest below.",
      browserAlertAllClearTitle: "NiyamSetu AI — All Clear",
      browserAlertAllClearBody: "No overdue or urgent deadlines right now for",
      prefsTitle: "Preferences & Alert Digest Preview",
      enableDeadlines: "Deadline Reminders",
      enableCirculars: "Circular Impact Alerts",
      leadWindowLabel: "Lead Window",
      leadDaysOptions: {
        7: "7 days",
        15: "15 days",
        30: "30 days",
      },
      channelLabel: "Preferred Channel",
      channelOptions: {
        whatsapp: "WhatsApp",
        email: "Email",
        both: "Both",
      },
      contactLabel: "Configured Contact",
      contactNotSet: "Not set (optional — add in Workshop Profile)",
      previewBadge: "Preview Mode — automated dispatch planned for production",
      digestTitle: "WhatsApp / Email Digest Preview",
      copyDigest: "Copy Digest",
      copied: "Copied!",
      shareWhatsApp: "Share on WhatsApp",
      digestPreviewDisclaimer:
        "Alert preview — automated WhatsApp/Email dispatch is planned for production.",
    },
  },
  hi: {
    header: {
      brand: "नियमसेतु AI (NiyamSetu AI)",
      subtitle: "छोटी विनिर्माण कार्यशालाओं के लिए सरल भाषा अनुपालन सह-पायलट",
      badge: "उद्योग • महाराष्ट्र एमएसएमई",
      languageLabel: "इंटरफ़ेस और AI भाषा",
      skipToMain: "मुख्य सामग्री पर जाएं",
    },
    tabs: {
      tablistAria: "अनुपालन कार्यक्षेत्र अनुभाग",
      dashboard: "अनुपालन डैशबोर्ड",
      simulator: "ग्रोथ क्लिफ़ सिम्युलेटर",
      circulars: "सर्कुलर वॉचर",
    },
    profile: {
      presetsTitle: "एक-क्लिक महाराष्ट्र MIDC कार्यशाला प्रीसेट",
      activePresetBadge: "सक्रिय",
      customCardTitle: "मेरी कस्टम कार्यशाला",
      customCardDescription: "अपनी खुद की MSME इकाई का विवरण दर्ज करें",
      customCardCta: "कस्टम विवरण",
      startFresh: "नए सिरे से शुरू करें",
      customizeActivePreset: "सक्रिय प्रीसेट संपादित करें",
      sectionA: "खंड A — कार्यशाला पहचान",
      sectionB: "खंड B — कार्यबल एवं वार्षिक स्तर",
      sectionC: "खंड C — संचालन, पर्यावरण एवं अलर्ट",
      optionalBadge: "वैकल्पिक",
      workersUnit: "कर्मचारी",
      turnoverUnit: "लाख टर्नओवर",
      editButtonShow: "कार्यशाला प्रोफ़ाइल संपादित करें",
      editButtonHide: "प्रोफ़ाइल फ़ॉर्म छिपाएं",
      applyAndViewDashboard: "लागू करें और अनुपालन डैशबोर्ड देखें",
      resetDemo: "डेमो डेटा रीसेट करें",
      summaryPowerYes: "बिजली से संचालित",
      summaryPowerNo: "बिना बिजली",
      summaryHazardousYes: "खतरनाक प्रक्रिया",
      summaryHazardousNo: "गैर-खतरनाक",
      mpcbShort: "MPCB",
      yes: "हाँ",
      no: "नहीं",
      validationHeading: "गणना अपडेट करने के लिए इन फ़ील्ड्स को ठीक करें:",
      fields: {
        name: "कार्यशाला / कारखाने का नाम",
        proprietorName: "स्वामी / अधिकृत हस्ताक्षरकर्ता का नाम",
        location: "स्थान (MIDC / शहर)",
        sector: "विनिर्माण क्षेत्र",
        udyamNumber: "उद्यम (Udyam) / LIN संख्या",
        workers: "सीधे कर्मचारी",
        contractWorkers: "ठेका कर्मचारी",
        femaleWorkers: "महिला कर्मचारी",
        annualTurnoverLakhs: "वार्षिक टर्नओवर (₹ लाख में)",
        pollutionCategory: "MPCB प्रदूषण श्रेणी",
        usesPower: "बिजली / यांत्रिक शक्ति का उपयोग होता है",
        isHazardous: "खतरनाक प्रक्रिया शामिल है (रसायन, कोटिंग, सॉल्वेंट)",
        alertContact: "अलर्ट संपर्क (WhatsApp / Email)",
      },
      hints: {
        proprietorName:
          "ड्राफ्ट पत्र, कार्य योजना और अलर्ट सारांश को व्यक्तिगत बनाने के लिए उपयोग होता है।",
        udyamNumber: "उदा. UDYAM-MH-26-0012345 या श्रम सुविधा LIN",
        alertContact:
          "नोटिफिकेशन सेंटर डाइजेस्ट पूर्वावलोकन में प्रदर्शित फ़ोन या ईमेल।",
      },
      pollutionLabels: {
        white: "व्हाइट (गैर-प्रदूषणकारी)",
        green: "ग्रीन (कम प्रदूषण)",
        orange: "ऑरेंज (मध्यम प्रदूषण)",
        red: "रेड (उच्च प्रदूषण)",
      },
      pollutionShort: {
        white: "व्हाइट",
        green: "ग्रीन",
        orange: "ऑरेंज",
        red: "रेड",
      },
      sectorSuggestions: [
        { value: "metal-fabrication", label: "मेटल फैब्रिकेशन एवं लेथ" },
        { value: "plastics-packaging", label: "प्लास्टिक एवं पैकेजिंग" },
        { value: "chemicals-coating", label: "रसायन एवं सरफेस कोटिंग" },
        { value: "food-processing", label: "खाद्य प्रसंस्करण" },
        { value: "auto-components", label: "ऑटो पार्ट्स एवं मशीनिंग" },
      ],
    },
    dashboard: {
      kpiRiskTitle: "अनुपालन जोखिम स्कोर",
      kpiRiskLow: "कम जोखिम",
      kpiRiskMedium: "मध्यम जोखिम",
      kpiRiskHigh: "उच्च जोखिम",
      kpiPenaltyTitle: "संकेतक जुर्माना जोखिम",
      kpiPenaltyNote: "केवल संकेतक अनुमान, वैधानिक नहीं",
      kpiRulesTitle: "लागू बनाम छूट प्राप्त नियम",
      kpiApplicableLabel: "लागू",
      kpiExemptLabel: "छूट प्राप्त",
      totalRulesTracked: "महाराष्ट्र एमएसएमई वैधानिक नियम ट्रैक किए गए",
      pendingScoreHint:
        "सभी नियम 'लंबित' स्थिति से शुरू होते हैं — अपना वास्तविक जोखिम स्कोर जानने के लिए प्रत्येक नियम की स्थिति अपडेट करें।",
      deadlinesTitle: "आगामी अंतिम तिथियां (अगले 45 दिन)",
      deadlinesLoading: "आगामी वैधानिक तिथियां जांची जा रही हैं...",
      deadlinesEmpty:
        "आपके लागू नियमों के लिए अगले 45 दिनों में कोई आवर्ती तिथि नहीं है।",
      daysLeft: "दिन शेष",
      dueToday: "आज अंतिम तिथि",
      dueOn: "अंतिम तिथि",
      dateUnverified: "तिथि असत्यापित",
      filterApplicabilityAria: "लागू होने के आधार पर नियम फ़िल्टर करें",
      filterCategoryAria: "श्रेणी के आधार पर नियम फ़िल्टर करें",
      filterAll: "सभी नियम",
      filterApplicable: "लागू",
      filterExempt: "छूट प्राप्त",
      allCategories: "सभी श्रेणियां",
      categories: {
        labour: "श्रम",
        tax: "कर",
        safety: "सुरक्षा",
        environment: "पर्यावरण",
        licence: "लाइसेंस",
      },
      replacesPrefix: "बदला गया कानून:",
      verifiedPrefix: "सत्यापित",
      verifiedSecondaryPrefix: "सत्यापित (द्वितीयक स्रोत)",
      needsVerification: "सत्यापन आवश्यक",
      officialSource: "आधिकारिक स्रोत",
      statusLabel: "अनुपालन स्थिति",
      statuses: {
        compliant: "अनुपालित",
        pending: "लंबित",
        overdue: "अतिदेय",
      },
      draftPaperwork: "दस्तावेज़ ड्राफ्ट करें",
      exemptBadge: "छूट प्राप्त",
      emptyRules: "चुने गए स्थिति और श्रेणी फ़िल्टर से कोई नियम मेल नहीं खाता।",
      actionPlanButton: "अनुपालन कार्य योजना",
      actionPlanTitle: "तत्परता सारांश एवं कार्य योजना",
      actionPlanSubtitle:
        "आपकी सक्रिय कार्यशाला प्रोफ़ाइल और अनुपालन स्थिति के आधार पर प्राथमिकता वाली कार्यसूची।",
      actionPlanCopy: "कार्य योजना कॉपी करें",
      actionPlanCopied: "कॉपी हो गया!",
      actionPlanDownload: ".txt डाउनलोड करें",
      shareWhatsApp: "WhatsApp पर साझा करें",
      actionPlanOverdueTitle: "तत्काल / अतिदेय",
      actionPlanPendingTitle: "कार्रवाई आवश्यक (लंबित)",
      actionPlanCompliantTitle: "अनुपालित",
      actionPlanCliffsTitle: "अगली ग्रोथ सीमाएं",
      actionPlanVerifiedCount: "सत्यापित",
      actionPlanNeedsCheckCount: "जांच आवश्यक",
      actionPlanNoneOverdue: "कोई नियम अतिदेय के रूप में चिह्नित नहीं है।",
      actionPlanNonePending: "कोई लंबित नियम नहीं है।",
      actionPlanNoCliffs:
        "सभी ट्रैक की गई संख्यात्मक सीमाएं पहले ही पार हो चुकी हैं।",
      actionPlanDisclaimer:
        "केवल संकेतक तत्परता योजना। दाखिल करने से पहले CA/कानूनी सलाहकार से सत्यापित करें। (Verify with a CA/legal advisor before filing.)",
      actionPlanReportHeader: "नियमसेतु AI — अनुपालन तत्परता कार्य योजना",
      actionPlanWorkshopLabel: "कार्यशाला",
      actionPlanProprietorLabel: "स्वामी / हस्ताक्षरकर्ता",
      actionPlanUdyamLabel: "उद्यम / LIN",
      actionPlanLocationLabel: "स्थान",
      actionPlanWorkforceLabel: "कार्यबल",
      actionPlanTurnoverLabel: "वार्षिक टर्नओवर",
      actionPlanStatusSummaryLabel: "स्थिति सारांश",
      actionPlanBasisLabel: "आधार",
    },
    simulator: {
      title: "क्या-होगा-अगर ग्रोथ क्लिफ़ सिम्युलेटर",
      subtitle:
        "देखें कि अधिक कर्मचारी रखने या टर्नओवर सीमा पार करने पर महाराष्ट्र और केंद्र के कौन से नए नियम लागू होते हैं।",
      resetSliders: "स्लाइडर रीसेट करें",
      workersLabel: "सिम्युलेटेड सीधे कर्मचारी",
      turnoverLabel: "सिम्युलेटेड वार्षिक टर्नओवर (₹ लाख)",
      contractWorkersLabel: "सिम्युलेटेड ठेका कर्मचारी",
      lakhShort: "लाख",
      currentLabel: "वर्तमान",
      simulatedLabel: "सिम्युलेटेड",
      newlyTriggeredTitle: "नए लागू होने वाले नियम",
      newlyTriggeredCount: "नए नियम लागू",
      indicativePenalty: "संकेतक जुर्माना जोखिम",
      emptyTitle: "कोई नई अनुपालन सीमा पार नहीं हुई",
      emptyBody:
        "यह देखने के लिए कि कौन से नए पंजीकरण अनिवार्य होते हैं, कर्मचारी या टर्नओवर स्लाइडर को वर्तमान स्तर से आगे बढ़ाएं।",
      radarTitle: "अगली नियामक सीमाएं (थ्रेशोल्ड रडार)",
      radarSubtitle:
        "आगामी कर्मचारी संख्या और टर्नओवर पड़ाव जिन पर नए वैधानिक नियम लागू होते हैं।",
      radarSimulateButton: "सीमा सिम्युलेट करें",
      radarAllCrossedTitle:
        "सभी ट्रैक की गई संख्यात्मक सीमाएं पहले ही पार हो चुकी हैं",
      radarAllCrossedBody:
        "आपकी वर्तमान कार्यशाला प्रोफ़ाइल नियमसेतु में ट्रैक की गई सभी कर्मचारी और टर्नओवर सीमाओं को पहले ही पूरा करती है।",
      radarTriggersLabel: "लागू नियम",
      radarWorkerSingular: "कर्मचारी",
      radarWorkerPlural: "कर्मचारी",
      radarContractWorkerSingular: "ठेका कर्मचारी",
      radarContractWorkerPlural: "ठेका कर्मचारी",
      radarTurnoverUnit: "टर्नओवर",
    },
    circulars: {
      samplesTitle: "प्रीलोडेड परिपत्र निगरानी सूची",
      samplesSubtitle:
        "जांचें कि सरकारी सूचनाएं आपकी सक्रिय कार्यशाला प्रोफ़ाइल को कैसे प्रभावित करती हैं।",
      sampleBadge: "उदाहरण नमूना",
      analyzeImpact: "प्रभाव जांचें",
      analyzing: "विश्लेषण हो रहा है...",
      customTitle: "कस्टम परिपत्र या नोटिस पाठ का विश्लेषण करें",
      customResultTitle: "कस्टम परिपत्र विश्लेषण",
      customPlaceholder:
        "सरकारी परिपत्र, श्रम नोटिस, GST अपडेट या MPCB निर्देश यहां पेस्ट करें (अधिकतम 4,000 अक्षर)...",
      charCountSuffix: "/ 4,000 अक्षर",
      analyzeCircular: "परिपत्र का विश्लेषण करें",
      resultTitle: "प्रभाव ट्राइएज परिणाम",
      impactLevels: {
        high: "उच्च प्रभाव",
        medium: "मध्यम प्रभाव",
        none: "कोई सीधा प्रभाव नहीं",
      },
      sources: {
        ai: "AI विश्लेषण",
        precomputed: "पूर्व-विश्लेषित नमूना",
        keyword: "कीवर्ड फ़ॉलबैक",
      },
      affectedRulesLabel: "प्रभावित अनुपालन नियम",
      noRulesMatched:
        "इस पाठ से कोई विशिष्ट महाराष्ट्र एमएसएमई नियम मेल नहीं खाया।",
      applicableForWorkshop: "आपकी कार्यशाला पर लागू",
      exemptForWorkshop: "आपकी कार्यशाला को अभी छूट",
      summaryTitle: "सरल भाषा में कार्रवाई सारांश",
      quickLangLabel: "सारांश भाषा:",
      errorHeading: "परिपत्र का विश्लेषण नहीं हो सका",
      networkError: "सर्कुलर ट्राइएज API से संपर्क करते समय नेटवर्क त्रुटी हुई।",
      requestFailed: "अनुरोध विफल रहा",
      briefTitle: "आपकी कार्यशाला के लिए इसका अर्थ (ग्लास-बॉक्स संक्षेप)",
      briefFitLabel: "कार्यशाला उपयुक्तता",
      briefFitStatuses: {
        "direct-match": "सीधा लागू",
        "threshold-watch": "सीमा के करीब",
        "not-applicable": "लागू नहीं",
      },
      briefDriversLabel: "जांचे गए प्रोफ़ाइल कारक",
      briefBreakdownLabel: "नियम विवरण",
      briefApplicableUnit: "लागू",
      briefExemptUnit: "छूट प्राप्त",
      briefFirstStepLabel: "पहला ठोस कदम",
      briefFirstSteps: {
        "draft-and-verify":
          "मिलान किए गए लागू नियमों के लिए पूर्व-भरे दस्तावेज़ तैयार करने हेतु अनुपालन डैशबोर्ड खोलें और दाखिल करने से पहले विवरण सत्यापित करें।",
        "monitor-threshold":
          "आज तत्काल फाइलिंग की आवश्यकता नहीं है, लेकिन भर्ती या टर्नओवर बढ़ाने से पहले ग्रोथ क्लिफ़ सिम्युलेटर में इन सीमाओं पर नजर रखें।",
        "no-action-ca-check":
          "इस सूचना से कोई ट्रैक किया गया महाराष्ट्र एमएसएमई नियम मेल नहीं खाया; क्षेत्र-विशिष्ट दायित्व होने पर ही अपने CA से साझा करें।",
      },
      briefCaLabel: "सत्यापन एवं CA सूचना",
      briefCaRecommended:
        "CA / कानूनी सत्यापन अनुशंसित (उच्च प्रभाव वाली सूचना या 'सत्यापन आवश्यक' नियम शामिल हैं)।",
      briefCaOptional:
        "सभी मिलान नियम आधारभूत रूप से सत्यापित हैं, फिर भी समय-समय पर CA समीक्षा उचित रहती है।",
      briefDriverLabels: {
        workers: "कर्मचारी",
        contractWorkers: "ठेका कर्मचारी",
        femaleWorkers: "महिला कर्मचारी",
        turnoverLakhs: "टर्नओवर",
        pollutionCategory: "MPCB श्रेणी",
        usesPower: "बिजली",
        isHazardous: "खतरनाक प्रक्रिया",
        location: "स्थान",
        sector: "क्षेत्र",
      },
    },
    modal: {
      loadingTitle: "पूर्व-भरा वैधानिक ड्राफ्ट तैयार हो रहा है...",
      loadingSubtitle:
        "कार्यशाला विवरण भरा जा रहा है और छूटे फ़ील्ड जांचे जा रहे हैं।",
      errorTitle: "ड्राफ्ट तैयार नहीं हो सका",
      retry: "पुनः प्रयास करें",
      close: "बंद करें",
      languageBadgePrefix: "भाषा:",
      languageNames: {
        en: "अंग्रेज़ी",
        hi: "हिन्दी",
        mr: "मराठी",
      },
      sources: {
        ai: "AI-सहायता प्राप्त ड्राफ्ट",
        fallback: "नियतात्मक फ़ॉलबैक टेम्पलेट",
      },
      checklistTitle: "दाखिल करने से पहले जांचने योग्य फ़ील्ड",
      checklistSubtitle:
        "सरकारी पोर्टल पर जमा करने से पहले इन विवरणों की पुष्टि करें:",
      checklistEmpty:
        "कोई अतिरिक्त छूटा फ़ील्ड नहीं मिला — पूर्व-भरे विवरण सावधानी से जांचें।",
      copy: "कॉपी करें",
      copied: "कॉपी हो गया!",
      download: ".txt डाउनलोड करें",
      print: "प्रिंट करें",
      regenerate: "वर्तमान भाषा में पुनः बनाएं",
      languageMismatchHint:
        "यह ड्राफ्ट खुले होने के दौरान भाषा बदली गई। अनुवाद के लिए पुनः बनाएं।",
      disclaimerLabel: "जिम्मेदार AI सूचना",
      networkError: "वैधानिक ड्राफ्ट तैयार करते समय नेटवर्क त्रुटि हुई।",
      requestFailed: "अनुरोध विफल रहा",
    },
    notifications: {
      bellLabel: "अलर्ट",
      bellAriaLabel: "स्वामी सूचना केंद्र खोलें",
      title: "स्वामी सूचना केंद्र (Notification Center)",
      subtitle:
        "तत्काल समय-सीमा अनुस्मारक, परिपत्र अलर्ट, कैलेंडर निर्यात और सारांश:",
      close: "बंद करें",
      liveAlertsTitle: "लाइव स्वामी अलर्ट",
      restoreDismissed: "खारिज अलर्ट वापस लाएं",
      dismiss: "खारिज करें",
      emptyAlertsTitle: "अभी कोई सक्रिय अलर्ट नहीं है",
      emptyAlertsBody:
        "कोई अतिदेय नियम, चुनी गई अवधि में आगामी अंतिम तिथि या मेल खाने वाला परिपत्र प्रभाव सक्रिय नहीं है।",
      severityLabels: {
        critical: "गंभीर",
        high: "उच्च",
        medium: "मध्यम",
      },
      alertKindLabels: {
        overdue: "अतिदेय",
        deadline: "आगामी अंतिम तिथि",
        circular: "परिपत्र प्रभाव",
      },
      alertDueToday: "आज अंतिम तिथि",
      alertDueInDaysPrefix: "शेष",
      alertDueInDaysSuffix: "दिन",
      alertOverdueCta: "डैशबोर्ड पर देखें",
      alertCircularCta: "सर्कुलर वॉचर खोलें",
      actionsTitle: "कैलेंडर निर्यात एवं लाइव ब्राउज़र अलर्ट",
      downloadIcs: "कैलेंडर अनुस्मारक डाउनलोड करें (.ics)",
      icsDownloaded:
        "niyamsetu-deadlines.ics डाउनलोड हो गया — Google Calendar या Outlook में इम्पोर्ट करें।",
      icsEmpty:
        "निर्यात करने के लिए आवर्ती अंतिम तिथि वाला कोई लागू नियम नहीं मिला।",
      sendTestAlert: "टेस्ट ब्राउज़र अलर्ट भेजें",
      browserAlertSent: "डेस्कटॉप ब्राउज़र सूचना भेजी गई!",
      browserAlertBlocked:
        "ब्राउज़र सेटिंग्स में सूचनाएं अवरुद्ध हैं। इसके बजाय .ics कैलेंडर निर्यात या नीचे दिया अलर्ट सारांश कॉपी करें।",
      browserAlertUnsupported:
        "इस डिवाइस/ब्राउज़र पर डेस्कटॉप सूचना समर्थित नहीं है। .ics कैलेंडर निर्यात या नीचे दिया अलर्ट सारांश उपयोग करें।",
      browserAlertAllClearTitle: "नियमसेतु AI — कोई लंबित अलर्ट नहीं",
      browserAlertAllClearBody:
        "इनके लिए अभी कोई अतिदेय या तत्काल समय-सीमा नहीं है:",
      prefsTitle: "प्राथमिकताएं एवं अलर्ट डाइजेस्ट पूर्वावलोकन",
      enableDeadlines: "समय-सीमा अनुस्मारक",
      enableCirculars: "परिपत्र प्रभाव अलर्ट",
      leadWindowLabel: "अग्रिम चेतावनी अवधि",
      leadDaysOptions: {
        7: "7 दिन",
        15: "15 दिन",
        30: "30 दिन",
      },
      channelLabel: "पसंदीदा माध्यम",
      channelOptions: {
        whatsapp: "WhatsApp",
        email: "ईमेल",
        both: "दोनों",
      },
      contactLabel: "दर्ज संपर्क",
      contactNotSet: "दर्ज नहीं (वैकल्पिक — कार्यशाला प्रोफ़ाइल में जोड़ें)",
      previewBadge:
        "पूर्वावलोकन मोड — उत्पादन (production) में स्वचालित भेजने की सुविधा प्रस्तावित",
      digestTitle: "WhatsApp / ईमेल डाइजेस्ट पूर्वावलोकन",
      copyDigest: "सारांश कॉपी करें",
      copied: "कॉपी हो गया!",
      shareWhatsApp: "WhatsApp पर साझा करें",
      digestPreviewDisclaimer:
        "अलर्ट पूर्वावलोकन — उत्पादन में स्वचालित WhatsApp/Email भेजने की सुविधा प्रस्तावित है।",
    },
  },
  mr: {
    header: {
      brand: "नियमसेतू AI (NiyamSetu AI)",
      subtitle: "लहान उत्पादन कारखान्यांसाठी सोप्या भाषेतील अनुपालन सह-पायलट",
      badge: "उद्योग • महाराष्ट्र एमएसएमई",
      languageLabel: "इंटरफेस आणि AI भाषा",
      skipToMain: "मुख्य मजकुरावर जा",
    },
    tabs: {
      tablistAria: "अनुपालन कार्यक्षेत्र विभाग",
      dashboard: "अनुपालन डॅशबोर्ड",
      simulator: "ग्रोथ क्लिफ सिम्युलेटर",
      circulars: "परिपत्रक वॉचर",
    },
    profile: {
      presetsTitle: "एक-क्लिक महाराष्ट्र MIDC कारखाना प्रीसेट",
      activePresetBadge: "सक्रिय",
      customCardTitle: "माझा कस्टम कारखाना",
      customCardDescription: "तुमच्या स्वतःच्या MSME युनिटचा तपशील भरा",
      customCardCta: "कस्टम नोंदणी",
      startFresh: "नव्याने सुरुवात करा",
      customizeActivePreset: "सक्रिय प्रीसेट सानुकूलित करा",
      sectionA: "विभाग A — कारखाना ओळख",
      sectionB: "विभाग B — मनुष्यबळ आणि वार्षिक उलाढाल",
      sectionC: "विभाग C — कामकाज, पर्यावरण आणि सूचना",
      optionalBadge: "ऐच्छिक",
      workersUnit: "कामगार",
      turnoverUnit: "लाख उलाढाल",
      editButtonShow: "कारखाना प्रोफाइल संपादित करा",
      editButtonHide: "प्रोफाइल फॉर्म लपवा",
      applyAndViewDashboard: "लागू करा आणि अनुपालन डॅशबोर्ड पहा",
      resetDemo: "डेमो डेटा रीसेट करा",
      summaryPowerYes: "वीज वापरणारे युनिट",
      summaryPowerNo: "विजेविना युनिट",
      summaryHazardousYes: "धोकादायक प्रक्रिया",
      summaryHazardousNo: "बिगर-धोकादायक",
      mpcbShort: "MPCB",
      yes: "होय",
      no: "नाही",
      validationHeading: "गणना अपडेट करण्यासाठी हे रकाने दुरुस्त करा:",
      fields: {
        name: "कारखाना / कार्यशाळेचे नाव",
        proprietorName: "मालक / अधिकृत स्वाक्षरीकर्त्याचे नाव",
        location: "ठिकाण (MIDC / शहर)",
        sector: "उत्पादन क्षेत्र",
        udyamNumber: "उद्यम (Udyam) / LIN क्रमांक",
        workers: "थेट कामगार",
        contractWorkers: "कंत्राटी कामगार",
        femaleWorkers: "महिला कामगार",
        annualTurnoverLakhs: "वार्षिक उलाढाल (₹ लाखांत)",
        pollutionCategory: "MPCB प्रदूषण श्रेणी",
        usesPower: "वीज / यांत्रिक शक्ती वापरली जाते",
        isHazardous: "धोकादायक प्रक्रिया समाविष्ट आहे (रसायने, कोटिंग, सॉल्व्हेंट)",
        alertContact: "सूचना संपर्क (WhatsApp / Email)",
      },
      hints: {
        proprietorName:
          "मसुदा पत्रे, कृती योजना आणि सूचना सारांश वैयक्तिकृत करण्यासाठी वापरले जाते.",
        udyamNumber: "उदा. UDYAM-MH-26-0012345 किंवा श्रम सुविधा LIN",
        alertContact:
          "नोटिफिकेशन सेंटर सारांश पूर्वावलोकनामध्ये दाखवला जाणारा फोन किंवा ईमेल.",
      },
      pollutionLabels: {
        white: "व्हाईट (प्रदूषणविरहित)",
        green: "ग्रीन (कमी प्रदूषण)",
        orange: "ऑरेंज (मध्यम प्रदूषण)",
        red: "रेड (जास्त प्रदूषण)",
      },
      pollutionShort: {
        white: "व्हाईट",
        green: "ग्रीन",
        orange: "ऑरेंज",
        red: "रेड",
      },
      sectorSuggestions: [
        { value: "metal-fabrication", label: "मेटल फॅब्रिकेशन आणि लेथ" },
        { value: "plastics-packaging", label: "प्लास्टिक आणि पॅकेजिंग" },
        { value: "chemicals-coating", label: "रसायने आणि सरफेस कोटिंग" },
        { value: "food-processing", label: "अन्न प्रक्रिया" },
        { value: "auto-components", label: "ऑटो पार्ट्स आणि मशीनिंग" },
      ],
    },
    dashboard: {
      kpiRiskTitle: "अनुपालन जोखीम स्कोअर",
      kpiRiskLow: "कमी जोखीम",
      kpiRiskMedium: "मध्यम जोखीम",
      kpiRiskHigh: "जास्त जोखीम",
      kpiPenaltyTitle: "अंदाजे दंड जोखीम",
      kpiPenaltyNote: "केवळ अंदाजे रक्कम, वैधानिक नाही",
      kpiRulesTitle: "लागू विरुद्ध सूट असलेले नियम",
      kpiApplicableLabel: "लागू",
      kpiExemptLabel: "सूट",
      totalRulesTracked: "महाराष्ट्र एमएसएमई वैधानिक नियम तपासले",
      pendingScoreHint:
        "सर्व नियम 'प्रलंबित' स्थितीत सुरू होतात — तुमचा अचूक जोखीम स्कोअर मोजण्यासाठी प्रत्येक नियमाची स्थिती अपडेट करा.",
      deadlinesTitle: "येणाऱ्या अंतिम तारखा (पुढील ४५ दिवस)",
      deadlinesLoading: "येणाऱ्या वैधानिक तारखा तपासल्या जात आहेत...",
      deadlinesEmpty:
        "तुमच्या लागू नियमांसाठी पुढील ४५ दिवसांत कोणतीही आवर्ती तारीख नाही.",
      daysLeft: "दिवस बाकी",
      dueToday: "आज अंतिम तारीख",
      dueOn: "अंतिम तारीख",
      dateUnverified: "तारीख अपडताळलेली",
      filterApplicabilityAria: "लागू असण्यानुसार नियम फिल्टर करा",
      filterCategoryAria: "श्रेणीनुसार नियम फिल्टर करा",
      filterAll: "सर्व नियम",
      filterApplicable: "लागू",
      filterExempt: "सूट असलेले",
      allCategories: "सर्व श्रेणी",
      categories: {
        labour: "कामगार",
        tax: "कर",
        safety: "सुरक्षा",
        environment: "पर्यावरण",
        licence: "परवाना",
      },
      replacesPrefix: "बदललेला कायदा:",
      verifiedPrefix: "पडताळलेले",
      verifiedSecondaryPrefix: "पडताळलेले (दुय्यम स्रोत)",
      needsVerification: "पडताळणी आवश्यक",
      officialSource: "अधिकृत स्रोत",
      statusLabel: "अनुपालन स्थिती",
      statuses: {
        compliant: "पूर्ण",
        pending: "प्रलंबित",
        overdue: "मुदतबाह्य",
      },
      draftPaperwork: "कागदपत्र मसुदा तयार करा",
      exemptBadge: "सूट",
      emptyRules:
        "निवडलेल्या स्थिती आणि श्रेणी फिल्टरशी कोणताही नियम जुळत नाही.",
      actionPlanButton: "अनुपालन कृती योजना",
      actionPlanTitle: "सज्जता सारांश आणि कृती योजना",
      actionPlanSubtitle:
        "तुमच्या सक्रिय कारखाना प्रोफाइल आणि अनुपालन स्थितीवर आधारित प्राधान्य यादी.",
      actionPlanCopy: "कृती योजना कॉपी करा",
      actionPlanCopied: "कॉपी झाले!",
      actionPlanDownload: ".txt डाउनलोड करा",
      shareWhatsApp: "WhatsApp वर शेअर करा",
      actionPlanOverdueTitle: "तात्काळ / मुदतबाह्य",
      actionPlanPendingTitle: "कार्यवाही आवश्यक (प्रलंबित)",
      actionPlanCompliantTitle: "पूर्ण",
      actionPlanCliffsTitle: "पुढील ग्रोथ मर्यादा",
      actionPlanVerifiedCount: "पडताळलेले",
      actionPlanNeedsCheckCount: "तपासणी आवश्यक",
      actionPlanNoneOverdue: "कोणताही नियम मुदतबाह्य म्हणून नोंदलेला नाही.",
      actionPlanNonePending: "कोणताही प्रलंबित नियम नाही.",
      actionPlanNoCliffs: "सर्व संख्यात्मक मर्यादा आधीच ओलांडल्या आहेत.",
      actionPlanDisclaimer:
        "केवळ अंदाजे सज्जता योजना. दाखल करण्यापूर्वी CA/कायदेशीर सल्लागाराकडून पडताळणी करा. (Verify with a CA/legal advisor before filing.)",
      actionPlanReportHeader: "नियमसेतू AI — अनुपालन सज्जता कृती योजना",
      actionPlanWorkshopLabel: "कारखाना",
      actionPlanProprietorLabel: "मालक / स्वाक्षरीकर्ता",
      actionPlanUdyamLabel: "उद्यम / LIN",
      actionPlanLocationLabel: "ठिकाण",
      actionPlanWorkforceLabel: "मनुष्यबळ",
      actionPlanTurnoverLabel: "वार्षिक उलाढाल",
      actionPlanStatusSummaryLabel: "स्थिती सारांश",
      actionPlanBasisLabel: "आधार",
    },
    simulator: {
      title: "ग्रोथ क्लिफ सिम्युलेटर (What-If)",
      subtitle:
        "अधिक कामगार ठेवल्यास किंवा उलाढाल मर्यादा ओलांडल्यास महाराष्ट्र व केंद्राचे कोणते नवे नियम लागू होतात ते पहा.",
      resetSliders: "स्लायडर रीसेट करा",
      workersLabel: "सिम्युलेटेड थेट कामगार",
      turnoverLabel: "सिम्युलेटेड वार्षिक उलाढाल (₹ लाख)",
      contractWorkersLabel: "सिम्युलेटेड कंत्राटी कामगार",
      lakhShort: "लाख",
      currentLabel: "सध्याचे",
      simulatedLabel: "सिम्युलेटेड",
      newlyTriggeredTitle: "नवीन लागू होणारे नियम",
      newlyTriggeredCount: "नवे नियम लागू",
      indicativePenalty: "अंदाजे दंड जोखीम",
      emptyTitle: "कोणतीही नवीन अनुपालन मर्यादा ओलांडलेली नाही",
      emptyBody:
        "कोणत्या नवीन नोंदण्या अनिवार्य होतात हे पाहण्यासाठी कामगार किंवा उलाढाल स्लायडर सध्याच्या मर्यादेपलीकडे वाढवा.",
      radarTitle: "पुढील नियामक मर्यादा (थ्रेशोल्ड रडार)",
      radarSubtitle:
        "नवीन वैधानिक नियम लागू होणारे आगामी कामगार संख्या आणि उलाढालीचे टप्पे.",
      radarSimulateButton: "मर्यादा सिम्युलेट करा",
      radarAllCrossedTitle: "सर्व संख्यात्मक मर्यादा आधीच ओलांडल्या आहेत",
      radarAllCrossedBody:
        "तुमचे सध्याचे कारखाना प्रोफाइल नियमसेतूमध्ये ट्रॅक केलेल्या सर्व कामगार आणि उलाढाल मर्यादा आधीच पूर्ण करते.",
      radarTriggersLabel: "लागू नियम",
      radarWorkerSingular: "कामगार",
      radarWorkerPlural: "कामगार",
      radarContractWorkerSingular: "कंत्राटी कामगार",
      radarContractWorkerPlural: "कंत्राटी कामगार",
      radarTurnoverUnit: "उलाढाल",
    },
    circulars: {
      samplesTitle: "प्रीलोडेड परिपत्रक वॉचलिस्ट",
      samplesSubtitle:
        "सरकारी सूचना तुमच्या सक्रिय कारखाना प्रोफाइलवर कसा परिणाम करतात ते तपासा.",
      sampleBadge: "नमुना उदाहरण",
      analyzeImpact: "परिणाम तपासा",
      analyzing: "विश्लेषण सुरू आहे...",
      customTitle: "स्वतःचे परिपत्रक किंवा नोटीस तपासा",
      customResultTitle: "कस्टम परिपत्रक विश्लेषण",
      customPlaceholder:
        "सरकारी परिपत्रक, कामगार नोटीस, GST अपडेट किंवा MPCB सूचना येथे पेस्ट करा (कमाल ४,००० अक्षरे)...",
      charCountSuffix: "/ ४,००० अक्षरे",
      analyzeCircular: "परिपत्रकाचे विश्लेषण करा",
      resultTitle: "परिणाम ट्रायएज निष्कर्ष",
      impactLevels: {
        high: "उच्च परिणाम",
        medium: "मध्यम परिणाम",
        none: "थेट परिणाम नाही",
      },
      sources: {
        ai: "AI विश्लेषण",
        precomputed: "पूर्व-विश्लेषित नमुना",
        keyword: "कीवर्ड फॉलबॅक",
      },
      affectedRulesLabel: "प्रभावित अनुपालन नियम",
      noRulesMatched:
        "या मजकुराशी कोणताही विशिष्ट महाराष्ट्र एमएसएमई नियम जुळला नाही.",
      applicableForWorkshop: "तुमच्या कारखान्यासाठी लागू",
      exemptForWorkshop: "तुमच्या कारखान्याला सध्या सूट",
      summaryTitle: "सोप्या भाषेत कृती सारांश",
      quickLangLabel: "सारांश भाषा:",
      errorHeading: "परिपत्रक विश्लेषण अयशस्वी",
      networkError: "परिपत्रक ट्रायएज API शी संपर्क करताना नेटवर्क त्रुटी आली.",
      requestFailed: "विनंती अयशस्वी",
      briefTitle: "तुमच्या कारखान्यासाठी याचा अर्थ (ग्लास-बॉक्स सारांश)",
      briefFitLabel: "कारखाना सुसंगतता",
      briefFitStatuses: {
        "direct-match": "थेट लागू",
        "threshold-watch": "मर्यादेजवळ",
        "not-applicable": "लागू नाही",
      },
      briefDriversLabel: "तपासलेले प्रोफाइल घटक",
      briefBreakdownLabel: "नियम विभागणी",
      briefApplicableUnit: "लागू",
      briefExemptUnit: "सूट",
      briefFirstStepLabel: "पहिले ठोस पाऊल",
      briefFirstSteps: {
        "draft-and-verify":
          "जुळलेल्या लागू नियमांसाठी पूर्व-भरलेला मसुदा तयार करण्यासाठी अनुपालन डॅशबोर्ड उघडा आणि दाखल करण्यापूर्वी तपशील पडताळा.",
        "monitor-threshold":
          "आज तात्काळ फायलिंगची गरज नाही, परंतु नवीन भरती किंवा उलाढाल वाढवण्यापूर्वी ग्रोथ क्लिफ सिम्युलेटरमध्ये या मर्यादांवर लक्ष ठेवा.",
        "no-action-ca-check":
          "या सूचनेशी कोणताही ट्रॅक केलेला महाराष्ट्र एमएसएमई नियम जुळला नाही; क्षेत्र-विशिष्ट जबाबदारी असल्यासच तुमच्या CA ला दाखवा.",
      },
      briefCaLabel: "पडताळणी व CA टीप",
      briefCaRecommended:
        "CA / कायदेशीर पडताळणी शिफारसलेली (उच्च-परिणाम सूचना किंवा 'पडताळणी आवश्यक' नियम समाविष्ट).",
      briefCaOptional:
        "सर्व जुळलेले नियम मूलभूतपणे पडताळलेले आहेत, तरीही वेळोवेळी CA पुनरावलोकन करणे योग्य ठरेल.",
      briefDriverLabels: {
        workers: "कामगार",
        contractWorkers: "कंत्राटी कामगार",
        femaleWorkers: "महिला कामगार",
        turnoverLakhs: "उलाढाल",
        pollutionCategory: "MPCB श्रेणी",
        usesPower: "वीज",
        isHazardous: "धोकादायक प्रक्रिया",
        location: "ठिकाण",
        sector: "क्षेत्र",
      },
    },
    modal: {
      loadingTitle: "पूर्व-भरलेला वैधानिक मसुदा तयार होत आहे...",
      loadingSubtitle:
        "कारखाना तपशील भरला जात आहे आणि रिक्त रकाने तपासले जात आहेत.",
      errorTitle: "मसुदा तयार होऊ शकला नाही",
      retry: "पुन्हा प्रयत्न करा",
      close: "बंद करा",
      languageBadgePrefix: "भाषा:",
      languageNames: {
        en: "इंग्रजी",
        hi: "हिन्दी",
        mr: "मराठी",
      },
      sources: {
        ai: "AI-सहाय्यित मसुदा",
        fallback: "निर्धारित फॉलबॅक टेम्पलेट",
      },
      checklistTitle: "दाखल करण्यापूर्वी तपासण्याचे रकाने",
      checklistSubtitle:
        "सरकारी पोर्टलवर सादर करण्यापूर्वी या तपशीलांची खात्री करा:",
      checklistEmpty:
        "कोणतेही अतिरिक्त रिक्त रकाने नाहीत — सर्व पूर्व-भरलेला तपशील तपासा.",
      copy: "कॉपी करा",
      copied: "कॉपी झाले!",
      download: ".txt डाउनलोड करा",
      print: "प्रिंट करा",
      regenerate: "सध्याच्या भाषेत पुन्हा तयार करा",
      languageMismatchHint:
        "हा मसुदा उघडा असताना भाषा बदलली आहे. अनुवादासाठी पुन्हा तयार करा.",
      disclaimerLabel: "जबाबदार AI सूचना",
      networkError: "वैधानिक मसुदा तयार करताना नेटवर्क त्रुटी आली.",
      requestFailed: "विनंती अयशस्वी",
    },
    notifications: {
      bellLabel: "सूचना",
      bellAriaLabel: "मालक सूचना केंद्र उघडा",
      title: "मालक सूचना केंद्र (Notification Center)",
      subtitle:
        "तात्काळ मुदत स्मरणपत्रे, परिपत्रक सूचना, कॅलेंडर निर्यात आणि सारांश:",
      close: "बंद करा",
      liveAlertsTitle: "थेट मालक सूचना",
      restoreDismissed: "वगळलेल्या सूचना परत आणा",
      dismiss: "वगळा",
      emptyAlertsTitle: "सध्या कोणतीही सक्रिय सूचना नाही",
      emptyAlertsBody:
        "कोणताही मुदतबाह्य नियम, निवडलेल्या कालावधीत येणारी अंतिम तारीख किंवा जुळणारा परिपत्रक परिणाम सक्रिय नाही.",
      severityLabels: {
        critical: "अत्यावश्यक",
        high: "उच्च",
        medium: "मध्यम",
      },
      alertKindLabels: {
        overdue: "मुदतबाह्य",
        deadline: "येणारी अंतिम तारीख",
        circular: "परिपत्रक परिणाम",
      },
      alertDueToday: "आज अंतिम तारीख",
      alertDueInDaysPrefix: "मुदत",
      alertDueInDaysSuffix: "दिवस बाकी",
      alertOverdueCta: "डैशबोर्डवर पहा",
      alertCircularCta: "परिपत्रक वॉचर उघडा",
      actionsTitle: "कॅलेंडर निर्यात आणि थेट ब्राउझर सूचना",
      downloadIcs: "कॅलेंडर स्मरणपत्रे डाउनलोड करा (.ics)",
      icsDownloaded:
        "niyamsetu-deadlines.ics डाउनलोड झाले — Google Calendar किंवा Outlook मध्ये इम्पोर्ट करा.",
      icsEmpty:
        "निर्यात करण्यासाठी आवर्ती अंतिम तारीख असलेला लागू नियम आढळला नाही.",
      sendTestAlert: "चाचणी ब्राउझर सूचना पाठवा",
      browserAlertSent: "डेस्कटॉप ब्राउझर सूचना पाठवली!",
      browserAlertBlocked:
        "ब्राउझर सेटिंग्जमध्ये सूचना बंद आहेत. त्याऐवजी .ics कॅलेंडर निर्यात किंवा खालील सूचना सारांश कॉपी करा.",
      browserAlertUnsupported:
        "या डिव्हाइस/ब्राउझरवर डेस्कटॉप सूचना समर्थित नाही. .ics कॅलेंडर निर्यात किंवा खालील सूचना सारांश वापरा.",
      browserAlertAllClearTitle: "नियमसेतू AI — सर्व स्थिती सामान्य",
      browserAlertAllClearBody:
        "सध्या कोणतीही मुदतबाह्य किंवा तातडीची अंतिम तारीख नाही:",
      prefsTitle: "प्राधान्यक्रम आणि सूचना सारांश पूर्वावलोकन",
      enableDeadlines: "अंतिम तारीख स्मरणपत्रे",
      enableCirculars: "परिपत्रक परिणाम सूचना",
      leadWindowLabel: "आगाऊ सूचना कालावधी",
      leadDaysOptions: {
        7: "७ दिवस",
        15: "१५ दिवस",
        30: "३० दिवस",
      },
      channelLabel: "पसंतीचे माध्यम",
      channelOptions: {
        whatsapp: "WhatsApp",
        email: "ईमेल",
        both: "दोन्ही",
      },
      contactLabel: "नोंदवलेला संपर्क",
      contactNotSet: "नोंदवलेले नाही (ऐच्छिक — कारखाना प्रोफाइलमध्ये जोडा)",
      previewBadge:
        "पूर्वावलोकन मोड — उत्पादनासाठी स्वयंचलित पाठवण्याची सुविधा नियोजित",
      digestTitle: "WhatsApp / ईमेल सारांश पूर्वावलोकन",
      copyDigest: "सारांश कॉपी करा",
      copied: "कॉपी झाले!",
      shareWhatsApp: "WhatsApp वर शेअर करा",
      digestPreviewDisclaimer:
        "सूचना पूर्वावलोकन — उत्पादनासाठी स्वयंचलित WhatsApp/Email पाठवण्याची सुविधा नियोजित आहे.",
    },
  },
};

/** Header and quick-toggle language selector options (`EN`, `हिंदी`, `मराठी`). */
export const LANGUAGE_OPTIONS: Array<{
  code: SupportedLanguage;
  label: string;
  shortLabel: string;
}> = [
  { code: "en", label: "EN", shortLabel: "EN" },
  { code: "hi", label: "हिंदी", shortLabel: "हिं" },
  { code: "mr", label: "मराठी", shortLabel: "मरा" },
];

/** Hindi and Marathi translations for all canonical validation errors emitted by `lib/validators.ts`. */
export const VALIDATION_ERROR_TRANSLATIONS: Record<
  string,
  Record<Exclude<SupportedLanguage, "en">, string>
> = {
  "Circular text must be a string.": {
    hi: "परिपत्र पाठ एक वैध टेक्स्ट होना चाहिए।",
    mr: "परिपत्रक मजकूर वैध मजकूर असणे आवश्यक आहे.",
  },
  "Circular text cannot be empty.": {
    hi: "परिपत्र पाठ खाली नहीं हो सकता।",
    mr: "परिपत्रक मजकूर रिकामा असू शकत नाही.",
  },
  "Circular text exceeds maximum length of 4000 characters.": {
    hi: "परिपत्र पाठ अधिकतम 4,000 अक्षरों की सीमा से अधिक है।",
    mr: "परिपत्रक मजकूर कमाल ४,००० अक्षरांच्या मर्यादेपेक्षा जास्त आहे.",
  },
  "Profile must be a valid object.": {
    hi: "प्रोफ़ाइल एक वैध ऑब्जेक्ट होना चाहिए।",
    mr: "प्रोफाइल वैध ऑब्जेक्ट असणे आवश्यक आहे.",
  },
  "Factory/workshop name must be a string.": {
    hi: "कार्यशाला / कारखाने का नाम टेक्स्ट होना चाहिए।",
    mr: "कारखान्याचे नाव वैध मजकूर असणे आवश्यक आहे.",
  },
  "Factory/workshop name must be between 1 and 100 characters.": {
    hi: "कार्यशाला / कारखाने का नाम 1 से 100 अक्षरों के बीच होना चाहिए।",
    mr: "कारखान्याचे नाव १ ते १०० अक्षरांच्या दरम्यान असावे.",
  },
  "Location must be a string.": {
    hi: "स्थान टेक्स्ट होना चाहिए।",
    mr: "ठिकाण वैध मजकूर असणे आवश्यक आहे.",
  },
  "Location must be between 1 and 120 characters.": {
    hi: "स्थान 1 से 120 अक्षरों के बीच होना चाहिए।",
    mr: "ठिकाण १ ते १२० अक्षरांच्या दरम्यान असावे.",
  },
  "Sector must be a string.": {
    hi: "विनिर्माण क्षेत्र टेक्स्ट होना चाहिए।",
    mr: "उत्पादन क्षेत्र वैध मजकूर असणे आवश्यक आहे.",
  },
  "Sector must be between 1 and 80 characters.": {
    hi: "विनिर्माण क्षेत्र 1 से 80 अक्षरों के बीच होना चाहिए।",
    mr: "उत्पादन क्षेत्र १ ते ८० अक्षरांच्या दरम्यान असावे.",
  },
  "Workers must be an integer between 0 and 5000.": {
    hi: "सीधे कर्मचारियों की संख्या 0 से 5000 के बीच पूर्णांक होनी चाहिए।",
    mr: "थेट कामगारांची संख्या ० ते ५००० दरम्यान पूर्णांक असावी.",
  },
  "Contract workers must be an integer between 0 and 5000.": {
    hi: "ठेका कर्मचारियों की संख्या 0 से 5000 के बीच पूर्णांक होनी चाहिए।",
    mr: "कंत्राटी कामगारांची संख्या ० ते ५००० दरम्यान पूर्णांक असावी.",
  },
  "Female workers must be an integer between 0 and 5000.": {
    hi: "महिला कर्मचारियों की संख्या 0 से 5000 के बीच पूर्णांक होनी चाहिए।",
    mr: "महिला कामगारांची संख्या ० ते ५००० दरम्यान पूर्णांक असावी.",
  },
  "Female workers cannot exceed total workers.": {
    hi: "महिला कर्मचारियों की संख्या कुल सीधे कर्मचारियों से अधिक नहीं हो सकती।",
    mr: "महिला कामगारांची संख्या एकूण थेट कामगारांपेक्षा जास्त असू शकत नाही.",
  },
  "usesPower must be a boolean.": {
    hi: "बिजली उपयोग मान सही/गलत (boolean) होना चाहिए।",
    mr: "वीज वापर मूल्य होय/नाही (boolean) असणे आवश्यक आहे.",
  },
  "isHazardous must be a boolean.": {
    hi: "खतरनाक प्रक्रिया मान सही/गलत (boolean) होना चाहिए।",
    mr: "धोकादायक प्रक्रिया मूल्य होय/नाही (boolean) असणे आवश्यक आहे.",
  },
  "Annual turnover (in lakhs) must be a number between 0 and 1000000.": {
    hi: "वार्षिक टर्नओवर (लाख में) 0 से 10,00,000 के बीच एक संख्या होनी चाहिए।",
    mr: "वार्षिक उलाढाल (लाखांत) ० ते १०,००,००० दरम्यान संख्या असावी.",
  },
  "Pollution category must be one of: white, green, orange, red.": {
    hi: "प्रदूषण श्रेणी व्हाइट, ग्रीन, ऑरेंज या रेड में से एक होनी चाहिए।",
    mr: "प्रदूषण श्रेणी व्हाईट, ग्रीन, ऑरेंज किंवा रेड यांपैकी एक असावी.",
  },
  "Proprietor name must be a string.": {
    hi: "स्वामी / अधिकृत हस्ताक्षरकर्ता का नाम टेक्स्ट होना चाहिए।",
    mr: "मालक / अधिकृत स्वाक्षरीकर्त्याचे नाव वैध मजकूर असणे आवश्यक आहे.",
  },
  "Udyam / LIN number must be a string.": {
    hi: "उद्यम (Udyam) / LIN संख्या टेक्स्ट होनी चाहिए।",
    mr: "उद्यम (Udyam) / LIN क्रमांक वैध मजकूर असणे आवश्यक आहे.",
  },
  "Alert contact must be a string.": {
    hi: "अलर्ट संपर्क टेक्स्ट होना चाहिए।",
    mr: "सूचना संपर्क वैध मजकूर असणे आवश्यक आहे.",
  },
};
