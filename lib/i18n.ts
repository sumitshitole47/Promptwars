import type {
  ComplianceStatus,
  PollutionCategory,
  RuleCategory,
  SupportedLanguage,
  TriageResult,
} from "@/types/compliance";

export interface TranslationBundle {
  header: {
    brand: string;
    subtitle: string;
    badge: string;
    languageLabel: string;
  };
  tabs: {
    dashboard: string;
    simulator: string;
    circulars: string;
  };
  profile: {
    presetsTitle: string;
    activePresetBadge: string;
    workersUnit: string;
    turnoverUnit: string;
    editButtonShow: string;
    editButtonHide: string;
    resetDemo: string;
    summaryPowerYes: string;
    summaryPowerNo: string;
    summaryHazardousYes: string;
    summaryHazardousNo: string;
    validationHeading: string;
    fields: {
      name: string;
      location: string;
      sector: string;
      workers: string;
      contractWorkers: string;
      femaleWorkers: string;
      annualTurnoverLakhs: string;
      pollutionCategory: string;
      usesPower: string;
      isHazardous: string;
    };
    pollutionLabels: Record<PollutionCategory, string>;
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
    deadlinesTitle: string;
    deadlinesLoading: string;
    deadlinesEmpty: string;
    daysLeft: string;
    dueToday: string;
    dueOn: string;
    filterAll: string;
    filterApplicable: string;
    filterExempt: string;
    allCategories: string;
    categories: Record<RuleCategory, string>;
    replacesPrefix: string;
    verifiedPrefix: string;
    needsVerification: string;
    officialSource: string;
    statusLabel: string;
    statuses: Record<ComplianceStatus, string>;
    draftPaperwork: string;
    exemptBadge: string;
    emptyRules: string;
  };
  simulator: {
    title: string;
    subtitle: string;
    resetSliders: string;
    workersLabel: string;
    turnoverLabel: string;
    contractWorkersLabel: string;
    currentLabel: string;
    simulatedLabel: string;
    newlyTriggeredTitle: string;
    newlyTriggeredCount: string;
    indicativePenalty: string;
    emptyTitle: string;
    emptyBody: string;
  };
  circulars: {
    samplesTitle: string;
    samplesSubtitle: string;
    sampleBadge: string;
    analyzeImpact: string;
    analyzing: string;
    customTitle: string;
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
  };
  modal: {
    loadingTitle: string;
    loadingSubtitle: string;
    errorTitle: string;
    retry: string;
    close: string;
    languageBadgePrefix: string;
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
  };
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationBundle> = {
  en: {
    header: {
      brand: "NiyamSetu AI",
      subtitle: "Plain-language compliance co-pilot for small manufacturing workshops",
      badge: "Industries • Maharashtra MSME",
      languageLabel: "Interface & AI Language",
    },
    tabs: {
      dashboard: "Compliance Dashboard",
      simulator: "Growth Cliff Simulator",
      circulars: "Circular Watcher",
    },
    profile: {
      presetsTitle: "One-Click Maharashtra MIDC Workshop Presets",
      activePresetBadge: "Active",
      workersUnit: "workers",
      turnoverUnit: "L turnover",
      editButtonShow: "Edit Workshop Profile",
      editButtonHide: "Hide Profile Form",
      resetDemo: "Reset Demo Data",
      summaryPowerYes: "Power-operated",
      summaryPowerNo: "Non-power",
      summaryHazardousYes: "Hazardous process",
      summaryHazardousNo: "Non-hazardous",
      validationHeading: "Fix these profile fields to update calculations:",
      fields: {
        name: "Workshop / Factory Name",
        location: "Location (MIDC / City)",
        sector: "Manufacturing Sector",
        workers: "Direct Workers",
        contractWorkers: "Contract Workers",
        femaleWorkers: "Female Workers",
        annualTurnoverLakhs: "Annual Turnover (Rs. Lakhs)",
        pollutionCategory: "MPCB Pollution Category",
        usesPower: "Uses electrical / mechanical power",
        isHazardous: "Involves hazardous process (chemicals, coating, solvents)",
      },
      pollutionLabels: {
        white: "White (Non-polluting)",
        green: "Green (Low pollution)",
        orange: "Orange (Moderate pollution)",
        red: "Red (High pollution)",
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
      deadlinesTitle: "Upcoming Deadlines (Next 45 Days)",
      deadlinesLoading: "Checking upcoming statutory dates...",
      deadlinesEmpty: "No recurring deadlines fall within the next 45 days for your applicable rules.",
      daysLeft: "days left",
      dueToday: "Due today",
      dueOn: "Due",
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
    },
    simulator: {
      title: "What-If Growth Cliff Simulator",
      subtitle:
        "Preview which Maharashtra & Central statutory obligations trigger when you hire more workers or cross turnover thresholds.",
      resetSliders: "Reset Sliders",
      workersLabel: "Simulated Direct Workers",
      turnoverLabel: "Simulated Annual Turnover (Rs. Lakhs)",
      contractWorkersLabel: "Simulated Contract Workers",
      currentLabel: "Current",
      simulatedLabel: "Simulated",
      newlyTriggeredTitle: "Newly Triggered Obligations",
      newlyTriggeredCount: "new rules triggered",
      indicativePenalty: "Indicative penalty exposure",
      emptyTitle: "No new compliance cliffs crossed",
      emptyBody:
        "Increase simulated workers or annual turnover above your current profile to see which new registrations and committees become mandatory.",
    },
    circulars: {
      samplesTitle: "Preloaded Circular Watchlist",
      samplesSubtitle:
        "Test how government notifications impact your active workshop profile.",
      sampleBadge: "Illustrative Sample",
      analyzeImpact: "Analyze Impact",
      analyzing: "Analyzing...",
      customTitle: "Analyze Custom Circular or Notice Text",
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
      noRulesMatched: "No specific Maharashtra MSME compliance rule matched this text.",
      applicableForWorkshop: "Applicable to your workshop",
      exemptForWorkshop: "Currently exempt for your workshop",
      summaryTitle: "Plain-Language Action Summary",
      quickLangLabel: "Summary language:",
      errorHeading: "Unable to analyze circular",
      networkError: "Network error while contacting the circular triage API.",
    },
    modal: {
      loadingTitle: "Generating pre-filled statutory draft...",
      loadingSubtitle: "Pre-filling your workshop profile and checking missing fields.",
      errorTitle: "Could not generate draft",
      retry: "Retry",
      close: "Close",
      languageBadgePrefix: "Language:",
      sources: {
        ai: "AI-Assisted Draft",
        fallback: "Deterministic Fallback Template",
      },
      checklistTitle: "Missing Fields Verification Checklist",
      checklistSubtitle: "Confirm these details before signing or uploading on government portals:",
      checklistEmpty: "No additional missing fields flagged — review all pre-filled values carefully.",
      copy: "Copy",
      copied: "Copied!",
      download: "Download .txt",
      print: "Print",
      regenerate: "Regenerate in Current Language",
      languageMismatchHint:
        "UI language changed while this draft was open. Regenerate to translate the draft.",
      disclaimerLabel: "Responsible AI Notice",
    },
  },
  hi: {
    header: {
      brand: "नियमसेतु AI (NiyamSetu AI)",
      subtitle: "छोटी विनिर्माण कार्यशालाओं के लिए सरल भाषा अनुपालन सह-पायलट",
      badge: "उद्योग • महाराष्ट्र एमएसएमई",
      languageLabel: "इंटरफ़ेस और AI भाषा",
    },
    tabs: {
      dashboard: "अनुपालन डैशबोर्ड",
      simulator: "ग्रोथ क्लिफ़ सिम्युलेटर",
      circulars: "सर्कुलर वॉचर",
    },
    profile: {
      presetsTitle: "एक-क्लिक महाराष्ट्र MIDC कार्यशाला प्रीसेट",
      activePresetBadge: "सक्रिय",
      workersUnit: "कर्मचारी",
      turnoverUnit: "लाख टर्नओवर",
      editButtonShow: "कार्यशाला प्रोफ़ाइल संपादित करें",
      editButtonHide: "प्रोफ़ाइल फ़ॉर्म छिपाएं",
      resetDemo: "डेमो डेटा रीसेट करें",
      summaryPowerYes: "बिजली से संचालित",
      summaryPowerNo: "बिना बिजली",
      summaryHazardousYes: "खतरनाक प्रक्रिया",
      summaryHazardousNo: "गैर-खतरनाक",
      validationHeading: "गणना अपडेट करने के लिए इन फ़ील्ड्स को ठीक करें:",
      fields: {
        name: "कार्यशाला / कारखाने का नाम",
        location: "स्थान (MIDC / शहर)",
        sector: "विनिर्माण क्षेत्र",
        workers: "सीधे कर्मचारी",
        contractWorkers: "ठेका कर्मचारी",
        femaleWorkers: "महिला कर्मचारी",
        annualTurnoverLakhs: "वार्षिक टर्नओवर (₹ लाख में)",
        pollutionCategory: "MPCB प्रदूषण श्रेणी",
        usesPower: "बिजली / यांत्रिक शक्ति का उपयोग होता है",
        isHazardous: "खतरनाक प्रक्रिया शामिल है (रसायन, कोटिंग, सॉल्वेंट)",
      },
      pollutionLabels: {
        white: "व्हाइट (गैर-प्रदूषणकारी)",
        green: "ग्रीन (कम प्रदूषण)",
        orange: "ऑरेंज (मध्यम प्रदूषण)",
        red: "रेड (उच्च प्रदूषण)",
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
      deadlinesTitle: "आगामी अंतिम तिथियां (अगले 45 दिन)",
      deadlinesLoading: "आगामी वैधानिक तिथियां जांची जा रही हैं...",
      deadlinesEmpty: "आपके लागू नियमों के लिए अगले 45 दिनों में कोई आवर्ती तिथि नहीं है।",
      daysLeft: "दिन शेष",
      dueToday: "आज अंतिम तिथि",
      dueOn: "अंतिम तिथि",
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
    },
    simulator: {
      title: "क्या-होगा-अगर ग्रोथ क्लिफ़ सिम्युलेटर",
      subtitle:
        "देखें कि अधिक कर्मचारी रखने या टर्नओवर सीमा पार करने पर महाराष्ट्र और केंद्र के कौन से नए नियम लागू होते हैं।",
      resetSliders: "स्लाइडर रीसेट करें",
      workersLabel: "सिम्युलेटेड सीधे कर्मचारी",
      turnoverLabel: "सिम्युलेटेड वार्षिक टर्नओवर (₹ लाख)",
      contractWorkersLabel: "सिम्युलेटेड ठेका कर्मचारी",
      currentLabel: "वर्तमान",
      simulatedLabel: "सिम्युलेटेड",
      newlyTriggeredTitle: "नए लागू होने वाले नियम",
      newlyTriggeredCount: "नए नियम लागू",
      indicativePenalty: "संकेतक जुर्माना जोखिम",
      emptyTitle: "कोई नई अनुपालन सीमा पार नहीं हुई",
      emptyBody:
        "यह देखने के लिए कि कौन से नए पंजीकरण अनिवार्य होते हैं, कर्मचारी या टर्नओवर स्लाइडर को वर्तमान स्तर से आगे बढ़ाएं।",
    },
    circulars: {
      samplesTitle: "प्रीलोडेड परिपत्र निगरानी सूची",
      samplesSubtitle:
        "जांचें कि सरकारी सूचनाएं आपकी सक्रिय कार्यशाला प्रोफ़ाइल को कैसे प्रभावित करती हैं।",
      sampleBadge: "उदाहरण नमूना",
      analyzeImpact: "प्रभाव जांचें",
      analyzing: "विश्लेषण हो रहा है...",
      customTitle: "कस्टम परिपत्र या नोटिस पाठ का विश्लेषण करें",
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
      noRulesMatched: "इस पाठ से कोई विशिष्ट महाराष्ट्र एमएसएमई नियम मेल नहीं खाया।",
      applicableForWorkshop: "आपकी कार्यशाला पर लागू",
      exemptForWorkshop: "आपकी कार्यशाला को अभी छूट",
      summaryTitle: "सरल भाषा में कार्रवाई सारांश",
      quickLangLabel: "सारांश भाषा:",
      errorHeading: "परिपत्र का विश्लेषण नहीं हो सका",
      networkError: "सर्कुलर ट्राइएज API से संपर्क करते समय नेटवर्क त्रुटि हुई।",
    },
    modal: {
      loadingTitle: "पूर्व-भरा वैधानिक ड्राफ्ट तैयार हो रहा है...",
      loadingSubtitle: "कार्यशाला विवरण भरा जा रहा है और छूटे फ़ील्ड जांचे जा रहे हैं।",
      errorTitle: "ड्राफ्ट तैयार नहीं हो सका",
      retry: "पुनः प्रयास करें",
      close: "बंद करें",
      languageBadgePrefix: "भाषा:",
      sources: {
        ai: "AI-सहायता प्राप्त ड्राफ्ट",
        fallback: "नियतात्मक फ़ॉलबैक टेम्पलेट",
      },
      checklistTitle: "छूटे हुए फ़ील्ड सत्यापन चेकलिस्ट",
      checklistSubtitle: "सरकारी पोर्टल पर जमा करने से पहले इन विवरणों की पुष्टि करें:",
      checklistEmpty: "कोई अतिरिक्त छूटा फ़ील्ड नहीं मिला — पूर्व-भरे विवरण सावधानी से जांचें।",
      copy: "कॉपी करें",
      copied: "कॉपी हो गया!",
      download: ".txt डाउनलोड करें",
      print: "प्रिंट करें",
      regenerate: "वर्तमान भाषा में पुनः बनाएं",
      languageMismatchHint:
        "यह ड्राफ्ट खुले होने के दौरान भाषा बदली गई। अनुवाद के लिए पुनः बनाएं।",
      disclaimerLabel: "जिम्मेदार AI सूचना",
    },
  },
  mr: {
    header: {
      brand: "नियमसेतू AI (NiyamSetu AI)",
      subtitle: "लहान उत्पादन कारखान्यांसाठी सोप्या भाषेतील अनुपालन सह-पायलट",
      badge: "उद्योग • महाराष्ट्र एमएसएमई",
      languageLabel: "इंटरफेस आणि AI भाषा",
    },
    tabs: {
      dashboard: "अनुपालन डॅशबोर्ड",
      simulator: "ग्रोथ क्लिफ सिम्युलेटर",
      circulars: "परिपत्रक वॉचर",
    },
    profile: {
      presetsTitle: "एक-क्लिक महाराष्ट्र MIDC कारखाना प्रीसेट",
      activePresetBadge: "सक्रिय",
      workersUnit: "कामगार",
      turnoverUnit: "लाख उलाढाल",
      editButtonShow: "कारखाना प्रोफाइल संपादित करा",
      editButtonHide: "प्रोफाइल फॉर्म लपवा",
      resetDemo: "डेमो डेटा रीसेट करा",
      summaryPowerYes: "वीज वापरणारे युनिट",
      summaryPowerNo: "विजेविना युनिट",
      summaryHazardousYes: "धोकादायक प्रक्रिया",
      summaryHazardousNo: "बिगर-धोकादायक",
      validationHeading: "गणना अपडेट करण्यासाठी हे रकाने दुरुस्त करा:",
      fields: {
        name: "कारखाना / कार्यशाळेचे नाव",
        location: "ठिकाण (MIDC / शहर)",
        sector: "उत्पादन क्षेत्र",
        workers: "थेट कामगार",
        contractWorkers: "कंत्राटी कामगार",
        femaleWorkers: "महिला कामगार",
        annualTurnoverLakhs: "वार्षिक उलाढाल (₹ लाखांत)",
        pollutionCategory: "MPCB प्रदूषण श्रेणी",
        usesPower: "वीज / यांत्रिक शक्ती वापरली जाते",
        isHazardous: "धोकादायक प्रक्रिया समाविष्ट आहे (रसायने, कोटिंग, सॉल्व्हेंट)",
      },
      pollutionLabels: {
        white: "व्हाईट (प्रदूषणविरहित)",
        green: "ग्रीन (कमी प्रदूषण)",
        orange: "ऑरेंज (मध्यम प्रदूषण)",
        red: "रेड (जास्त प्रदूषण)",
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
      deadlinesTitle: "येणाऱ्या अंतिम तारखा (पुढील ४५ दिवस)",
      deadlinesLoading: "येणाऱ्या वैधानिक तारखा तपासल्या जात आहेत...",
      deadlinesEmpty: "तुमच्या लागू नियमांसाठी पुढील ४५ दिवसांत कोणतीही आवर्ती तारीख नाही.",
      daysLeft: "दिवस बाकी",
      dueToday: "आज अंतिम तारीख",
      dueOn: "अंतिम तारीख",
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
      emptyRules: "निवडलेल्या स्थिती आणि श्रेणी फिल्टरशी कोणताही नियम जुळत नाही.",
    },
    simulator: {
      title: "ग्रोथ क्लिफ सिम्युलेटर (What-If)",
      subtitle:
        "अधिक कामगार ठेवल्यास किंवा उलाढाल मर्यादा ओलांडल्यास महाराष्ट्र व केंद्राचे कोणते नवे नियम लागू होतात ते पहा.",
      resetSliders: "स्लायडर रीसेट करा",
      workersLabel: "सिम्युलेटेड थेट कामगार",
      turnoverLabel: "सिम्युलेटेड वार्षिक उलाढाल (₹ लाख)",
      contractWorkersLabel: "सिम्युलेटेड कंत्राटी कामगार",
      currentLabel: "सध्याचे",
      simulatedLabel: "सिम्युलेटेड",
      newlyTriggeredTitle: "नवीन लागू होणारे नियम",
      newlyTriggeredCount: "नवे नियम लागू",
      indicativePenalty: "अंदाजे दंड जोखीम",
      emptyTitle: "कोणतीही नवीन अनुपालन मर्यादा ओलांडलेली नाही",
      emptyBody:
        "कोणत्या नवीन नोंदण्या अनिवार्य होतात हे पाहण्यासाठी कामगार किंवा उलाढाल स्लायडर सध्याच्या मर्यादेपलीकडे वाढवा.",
    },
    circulars: {
      samplesTitle: "प्रीलोडेड परिपत्रक वॉचलिस्ट",
      samplesSubtitle:
        "सरकारी सूचना तुमच्या सक्रिय कारखाना प्रोफाइलवर कसा परिणाम करतात ते तपासा.",
      sampleBadge: "नमुना उदाहरण",
      analyzeImpact: "परिणाम तपासा",
      analyzing: "विश्लेषण सुरू आहे...",
      customTitle: "स्वतःचे परिपत्रक किंवा नोटीस तपासा",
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
      noRulesMatched: "या मजकुराशी कोणताही विशिष्ट महाराष्ट्र एमएसएमई नियम जुळला नाही.",
      applicableForWorkshop: "तुमच्या कारखान्यासाठी लागू",
      exemptForWorkshop: "तुमच्या कारखान्याला सध्या सूट",
      summaryTitle: "सोप्या भाषेत कृती सारांश",
      quickLangLabel: "सारांश भाषा:",
      errorHeading: "परिपत्रक विश्लेषण अयशस्वी",
      networkError: "परिपत्रक ट्रायएज API शी संपर्क करताना नेटवर्क त्रुटी आली.",
    },
    modal: {
      loadingTitle: "पूर्व-भरलेला वैधानिक मसुदा तयार होत आहे...",
      loadingSubtitle: "कारखाना तपशील भरला जात आहे आणि रिक्त रकाने तपासले जात आहेत.",
      errorTitle: "मसुदा तयार होऊ शकला नाही",
      retry: "पुन्हा प्रयत्न करा",
      close: "बंद करा",
      languageBadgePrefix: "भाषा:",
      sources: {
        ai: "AI-सहाय्यित मसुदा",
        fallback: "निर्धारित फॉलबॅक टेम्पलेट",
      },
      checklistTitle: "रिक्त रकाने पडताळणी यादी",
      checklistSubtitle: "सरकारी पोर्टलवर सादर करण्यापूर्वी या तपशीलांची खात्री करा:",
      checklistEmpty: "कोणतेही अतिरिक्त रिक्त रकाने नाहीत — सर्व पूर्व-भरलेला तपशील तपासा.",
      copy: "कॉपी करा",
      copied: "कॉपी झाले!",
      download: ".txt डाउनलोड करा",
      print: "प्रिंट करा",
      regenerate: "सध्याच्या भाषेत पुन्हा तयार करा",
      languageMismatchHint:
        "हा मसुदा उघडा असताना भाषा बदलली आहे. अनुवादासाठी पुन्हा तयार करा.",
      disclaimerLabel: "जबाबदार AI सूचना",
    },
  },
};

export const LANGUAGE_OPTIONS: Array<{
  code: SupportedLanguage;
  label: string;
  shortLabel: string;
}> = [
  { code: "en", label: "EN", shortLabel: "EN" },
  { code: "hi", label: "हिंदी", shortLabel: "हिं" },
  { code: "mr", label: "मराठी", shortLabel: "मरा" },
];
