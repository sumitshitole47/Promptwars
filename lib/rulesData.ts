import type {
  CircularNotification,
  ComplianceRule,
  PollutionCategory,
  WorkshopPreset,
} from "@/types/compliance";

/** Numeric severity ordering for MPCB pollution categories (White=0 through Red=3). */
export const POLLUTION_RANK: Record<PollutionCategory, number> = {
  white: 0,
  green: 1,
  orange: 2,
  red: 3,
};

/** Master catalog of 14 Maharashtra MSME statutory compliance rules and verification metadata. */
export const COMPLIANCE_RULES: ComplianceRule[] = [
  {
    id: "osh-establishment-reg",
    name: "OSH Code Electronic Establishment Registration",
    category: "licence",
    legalBasis: "OSH Code, 2020 (Section 3)",
    replacesAct:
      "Separate Shops & Establishments / Contract Labour / Factories registrations",
    plainExplanation:
      "Once your workshop has 10 or more workers, you must complete a single electronic establishment registration online, even if you are below the factory licence threshold.",
    documentType: "Electronic Establishment Registration Application",
    weight: 4,
    trigger: { metric: "workers", min: 10 },
    indicativePenaltyRs: 50000,
    deadline: null,
    verificationStatus: "verified",
    sourceUrl:
      "https://labour.maharashtra.gov.in/sites/default/files/2026-04/the-occupational-safety-health-and-working-conditions-code-2020.pdf",
    lastVerified: "2026-12-07",
    verifyNote:
      "Confirmed via secondary sources (Maharashtra Labour Department publication); applies from 10+ workers even below the 20/40 factory threshold. Cross-check against the official OSH Code, 2020 PDF.",
  },
  {
    id: "osh-factory-licence",
    name: "OSH Code Factory Licence",
    category: "licence",
    legalBasis: "OSH Code, 2020 (Section 2(1)(w))",
    replacesAct: "Factories Act, 1948 (earlier 10/20 worker limits)",
    plainExplanation:
      "If your manufacturing unit uses electrical power and has 20 or more workers (or 40 or more without power), you need a factory licence and approved layout plan.",
    documentType: "Factory Licence Application & Plan Approval Cover Note",
    weight: 5,
    trigger: { metric: "workers", min: 20, minIfNoPower: 40 },
    indicativePenaltyRs: 100000,
    deadline: { dueDay: 31, dueMonths: [12] },
    verificationStatus: "verified",
    sourceUrl:
      "https://labour.maharashtra.gov.in/sites/default/files/2026-04/the-occupational-safety-health-and-working-conditions-code-2020.pdf",
    lastVerified: "2026-12-07",
    verifyNote:
      "Verified OSH Code 20/40 thresholds (with/without power; replaces Factories Act 10/20 limits). Maharashtra state OSH rules are still DRAFT.",
  },
  {
    id: "esic-registration",
    name: "ESIC Employee State Insurance",
    category: "labour",
    legalBasis: "Code on Social Security, 2020",
    replacesAct: "Employees' State Insurance Act, 1948",
    plainExplanation:
      "Provides medical and cash benefits for workers. Mandatory at 10 or more workers, or from even 1 worker if your workshop handles hazardous processes.",
    documentType: "ESIC Employer & Employee Enrolment Declaration",
    weight: 4,
    trigger: { metric: "workers", min: 10, orHazardous: true },
    indicativePenaltyRs: 50000,
    deadline: { dueDay: 15, dueMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
    verificationStatus: "verified",
    sourceUrl: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2192795",
    lastVerified: "2026-12-07",
    verifyNote:
      "Verified Pan-India ESIC threshold (10+ workers, or from 1 worker for hazardous processes). Confirm employee wage-ceiling coverage with your CA.",
  },
  {
    id: "epf-registration",
    name: "EPF & Miscellaneous Provisions",
    category: "labour",
    legalBasis: "Code on Social Security, 2020",
    replacesAct: "Employees' Provident Funds & MP Act, 1952",
    plainExplanation:
      "Once your workshop reaches 20 workers, you must register for Provident Fund and deposit monthly employer and employee contributions calculated using the 50% wage rule.",
    documentType: "EPFO Employer Registration & Wage Compliance Checklist",
    weight: 4,
    trigger: { metric: "workers", min: 20 },
    indicativePenaltyRs: 75000,
    deadline: { dueDay: 15, dueMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
    verificationStatus: "verified",
    sourceUrl: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2192795",
    lastVerified: "2026-12-07",
    verifyNote:
      "Verified 20+ workers threshold under the Code on Social Security, 2020 (including 50% basic-wage calculation rule).",
  },
  {
    id: "code-on-wages",
    name: "Code on Wages & Wage Registers",
    category: "labour",
    legalBasis: "Code on Wages, 2019 & Maharashtra Wage Rules",
    replacesAct: "Payment of Wages Act, 1936 & Minimum Wages Act, 1948",
    plainExplanation:
      "Applies from your very first worker. You must issue written appointment letters, pay at least Maharashtra minimum wages by the 7th of the next month, and settle exits within 2 working days.",
    documentType: "Written Appointment Letter & Monthly Wage Slip Template",
    weight: 3,
    trigger: { metric: "workers", min: 1 },
    indicativePenaltyRs: 25000,
    deadline: { dueDay: 7, dueMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
    verificationStatus: "needs-check",
    sourceUrl: "https://labour.maharashtra.gov.in/en/publication/new-labour-code",
    lastVerified: null,
    verifyNote:
      "Needs check: verify notified Maharashtra Wage Rules dates, current zone-wise minimum wage rates, and 2-working-day F&F settlement rules.",
  },
  {
    id: "grievance-redressal-committee",
    name: "Grievance Redressal Committee (GRC)",
    category: "labour",
    legalBasis: "Industrial Relations Code, 2020 & Central IR Rules",
    replacesAct: "Industrial Disputes Act, 1947 (Section 9C)",
    plainExplanation:
      "Workshops with 20 or more workers must form a joint Grievance Redressal Committee with equal employer and worker representatives, including proportional women members.",
    documentType: "GRC Constitution Notice",
    weight: 3,
    trigger: { metric: "workers", min: 20 },
    indicativePenaltyRs: 30000,
    deadline: null,
    verificationStatus: "verified",
    sourceUrl:
      "https://labour.maharashtra.gov.in/sites/default/files/2026-04/the-industrial-relations-code-2020-no-35-of-2020.pdf",
    lastVerified: "2026-12-07",
    verifyNote:
      "Confirmed via secondary sources under the Industrial Relations Code, 2020 / Central IR Rules (equal representation + proportional women representation). Cross-check against the official Industrial Relations Code, 2020 PDF.",
  },
  {
    id: "maharashtra-labour-welfare-fund",
    name: "Maharashtra Labour Welfare Fund (MLWF)",
    category: "labour",
    legalBasis: "Maharashtra Labour Welfare Fund Act, 1953 (2024 Amendment)",
    replacesAct: null,
    plainExplanation:
      "If you have 5 or more workers, you must deduct and contribute a half-yearly welfare amount from June and December wages and file Form A-1 online.",
    documentType: "MLWF Half-Yearly Contribution Statement (Form A-1)",
    weight: 2,
    trigger: { metric: "workers", min: 5 },
    indicativePenaltyRs: 10000,
    deadline: { dueDay: 15, dueMonths: [1, 7] },
    verificationStatus: "needs-check",
    sourceUrl:
      "https://mlwb.in/react-static-files/pdf/homepage/Quick-Links/MLWB-Fund-Act-and-Rules-english-version.pdf",
    lastVerified: null,
    verifyNote:
      "Needs check: confirm amended flat Rs. 25 employee + Rs. 75 employer half-yearly rates and payment/Form A-1 due dates (15 Jan / 15 Jul & 31 Jan / 31 Jul).",
  },
  {
    id: "maharashtra-profession-tax",
    name: "Maharashtra Profession Tax (PTEC & PTRC)",
    category: "tax",
    legalBasis:
      "Maharashtra State Tax on Professions, Trades, Callings and Employments Act, 1975",
    replacesAct: null,
    plainExplanation:
      "Every business entity in Maharashtra needs PTEC for its own registration, plus PTRC to deduct and deposit profession tax from salaried staff above the exemption limit.",
    documentType: "PTEC / PTRC Enrolment & Return Summary",
    weight: 3,
    trigger: { metric: "always", min: 0 },
    indicativePenaltyRs: 15000,
    deadline: null,
    verificationStatus: "needs-check",
    sourceUrl: "https://mahagst.gov.in",
    lastVerified: null,
    verifyNote:
      "Needs check: confirm current PTEC fee/due date and monthly or annual PTRC return schedule on the MahaGST portal (no hardcoded due dates).",
  },
  {
    id: "gst-registration",
    name: "GST Registration & GSTR-3B Filing",
    category: "tax",
    legalBasis: "CGST Act, 2017 (Section 22) & Notification 10/2019-CT",
    replacesAct: "Maharashtra VAT & Central Excise",
    plainExplanation:
      "If your workshop supplies goods only within Maharashtra, GST registration becomes mandatory once annual turnover exceeds Rs. 40 lakh (lower limits apply for services or inter-state sales).",
    documentType: "GST Registration Readiness & Monthly Return Checklist",
    weight: 5,
    trigger: { metric: "turnoverLakhs", min: 40, operator: "gt" },
    indicativePenaltyRs: 100000,
    deadline: { dueDay: 20, dueMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
    verificationStatus: "needs-check",
    sourceUrl: "https://gstcouncil.gov.in/node/4096",
    lastVerified: null,
    verifyNote:
      "Needs check: Rs. 40L threshold assumes exclusive intra-state supply of goods; Rs. 20L applies to services and Rs. 0 (mandatory) for inter-state taxable supplies.",
  },
  {
    id: "posh-internal-committee",
    name: "POSH Act Internal Committee (IC)",
    category: "safety",
    legalBasis:
      "Sexual Harassment of Women at Workplace (POSH) Act, 2013 (Section 4)",
    replacesAct: null,
    plainExplanation:
      "Any workplace with 10 or more workers must constitute an Internal Committee by written order, display anti-harassment notices, and file an annual report.",
    documentType: "POSH Internal Committee Constitution Order",
    weight: 3,
    trigger: { metric: "workers", min: 10 },
    indicativePenaltyRs: 50000,
    deadline: null,
    verificationStatus: "needs-check",
    sourceUrl: "https://shebox.wcd.gov.in/",
    lastVerified: null,
    verifyNote:
      "Needs check: confirm SHe-Box portal registration details, external member eligibility, and District Officer annual filing timeline.",
  },
  {
    id: "udyam-msme-registration",
    name: "Udyam MSME Registration",
    category: "licence",
    legalBasis:
      "MSMED Act, 2006 (Revised 1 April 2025 Classification Limits)",
    replacesAct: "Udyog Aadhaar Memorandum (UAM)",
    plainExplanation:
      "Free government registration for manufacturing MSMEs that unlocks priority sector credit, TReDS delayed-payment protection, and government tender preferences.",
    documentType: "Udyam Registration Declaration & Asset Summary",
    weight: 2,
    trigger: { metric: "always", min: 0 },
    indicativePenaltyRs: 5000,
    deadline: null,
    verificationStatus: "needs-check",
    sourceUrl: "https://udyamregistration.gov.in",
    lastVerified: null,
    verifyNote:
      "Needs check: confirm your Micro (<= Rs. 10 Cr turnover / Rs. 2.5 Cr investment) or Small (<= Rs. 100 Cr / Rs. 25 Cr) classification on udyamregistration.gov.in.",
  },
  {
    id: "mpcb-consent-to-operate",
    name: "MPCB Consent to Operate (CTO)",
    category: "environment",
    legalBasis:
      "Water (Prevention and Control of Pollution) Act, 1974 & Air Act, 1981",
    replacesAct: null,
    plainExplanation:
      "Manufacturing workshops in Green, Orange, or Red pollution categories must obtain and renew MPCB Consent to Operate before running machinery or discharging waste.",
    documentType: "MPCB Consent to Operate Renewal Covering Letter",
    weight: 4,
    trigger: { metric: "pollutionRank", min: 1 },
    indicativePenaltyRs: 100000,
    deadline: null,
    verificationStatus: "needs-check",
    sourceUrl: "https://mpcb.gov.in",
    lastVerified: null,
    verifyNote:
      "Needs check: verify exact MPCB colour category (White exempt vs Green/Orange/Red) and your consent validity expiry on the MPCB Ecogateway portal.",
  },
  {
    id: "osh-contract-labour-licence",
    name: "OSH Code Contract Labour Licence",
    category: "licence",
    legalBasis: "OSH Code, 2020 (Chapter XI)",
    replacesAct: "Contract Labour (Regulation & Abolition) Act, 1970",
    plainExplanation:
      "If your establishment engages 50 or more contract workers on any day in the preceding 12 months, contractor licensing and principal-employer welfare obligations apply.",
    documentType:
      "Contract Labour Principal Employer & Contractor Verification Checklist",
    weight: 4,
    trigger: { metric: "contractWorkers", min: 50 },
    indicativePenaltyRs: 50000,
    deadline: null,
    verificationStatus: "needs-check",
    sourceUrl:
      "https://labour.maharashtra.gov.in/sites/default/files/2026-04/the-occupational-safety-health-and-working-conditions-code-2020.pdf",
    lastVerified: null,
    verifyNote:
      "Needs check: confirm the 50+ contract-worker applicability threshold, 12-month lookback rule, and Maharashtra state licensing procedure with your CA.",
  },
  {
    id: "creche-facility",
    name: "Crèche Facility / Shared Crèche",
    category: "labour",
    legalBasis: "Code on Social Security, 2020 (Section 67)",
    replacesAct: "Maternity Benefit Act, 1961 (Section 11A)",
    plainExplanation:
      "Establishments with 50 or more employees must provide a standalone or shared crèche facility within the prescribed distance (or a negotiated crèche allowance per Central Rules), with permitted nursing breaks.",
    documentType: "Crèche Facility / Shared Crèche Arrangement Notice",
    weight: 3,
    trigger: { metric: "workers", min: 50 },
    indicativePenaltyRs: 50000,
    deadline: null,
    verificationStatus: "verified",
    sourceUrl: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2192795",
    lastVerified: "2026-12-07",
    verifyNote:
      "Verified 50+ employee crèche requirement under Code on Social Security, 2020 (Section 67). Confirm Maharashtra state-rule distance norms and shared-facility wording with your CA.",
  },
];

/** Three representative Maharashtra MIDC workshop presets for zero-friction onboarding. */
export const WORKSHOP_PRESETS: WorkshopPreset[] = [
  {
    id: "preset-bhosari",
    label: "Bhosari Small Lathe (8 workers)",
    description:
      "Micro metal-fabrication unit sitting just below 10-worker and Rs. 40L thresholds.",
    profile: {
      name: "Shree Ganesh Precision Works",
      location: "Bhosari MIDC, Pune",
      sector: "metal-fabrication",
      workers: 8,
      contractWorkers: 0,
      femaleWorkers: 2,
      usesPower: true,
      isHazardous: false,
      annualTurnoverLakhs: 35,
      pollutionCategory: "green",
    },
  },
  {
    id: "preset-chakan",
    label: "Chakan Packaging Unit (22 workers)",
    description:
      "Growing plastics & packaging unit crossing 20-worker and GST thresholds.",
    profile: {
      name: "Sahyadri PolyPack Industries",
      location: "Chakan MIDC, Pune",
      sector: "plastics-packaging",
      workers: 22,
      contractWorkers: 4,
      femaleWorkers: 6,
      usesPower: true,
      isHazardous: false,
      annualTurnoverLakhs: 200,
      pollutionCategory: "orange",
    },
  },
  {
    id: "preset-pimpri",
    label: "PCMC Surface Coating (48 workers)",
    description:
      "Hazardous chemicals & electroplating unit with heavy labour, safety, and MPCB duties.",
    profile: {
      name: "Deccan ElectroCoat Pvt. Ltd.",
      location: "Pimpri-Chinchwad MIDC, Pune",
      sector: "chemicals-coating",
      workers: 48,
      contractWorkers: 60,
      femaleWorkers: 10,
      usesPower: true,
      isHazardous: true,
      annualTurnoverLakhs: 600,
      pollutionCategory: "red",
    },
  },
];

/** Five clearly labelled illustrative circular notifications with precomputed trilingual triage results. */
export const SAMPLE_CIRCULARS: CircularNotification[] = [
  {
    id: "sample-wage-ceiling",
    title: "ILLUSTRATIVE SAMPLE: Labour Code 50% Basic Wage & Payslip Drive",
    date: "2026-11-18",
    body: "ILLUSTRATIVE SAMPLE (Not an official notification): All Maharashtra manufacturing units are reminded to align employee salary structures so basic pay and DA equal at least 50% of total remuneration for EPF and bonus calculations, and issue digital or written wage slips before the 7th of each month.",
    isSample: true,
    precomputedTriage: {
      impactLevel: "high",
      affectedRuleIds: ["code-on-wages", "epf-registration"],
      summary: {
        en: "Review salary breakups so basic pay + DA is at least 50% of CTC and issue wage slips by the 7th. This affects your EPF contribution base and Code on Wages registers.",
        hi: "वेतन संरचना की समीक्षा करें ताकि बेसिक + डीए कुल वेतन का कम से कम 50% हो और 7 तारीख से पहले वेतन पर्ची जारी करें। इससे ईपीएफ और वेतन संहिता रजिस्टर प्रभावित होते हैं।",
        mr: "पगाराची रचना तपासा जेणेकरून मूळ वेतन + महागाई भत्ता एकूण पगाराच्या किमान ५०% राहील आणि ७ तारखेपूर्वी पगार स्लिप द्या. याचा परिणाम ईपीएफ आणि वेतन संहिता नोंदवह्यांवर होतो.",
      },
      source: "precomputed",
    },
  },
  {
    id: "sample-esic-hazardous",
    title: "ILLUSTRATIVE SAMPLE: ESIC Coverage Check for Hazardous Processes",
    date: "2026-11-24",
    body: "ILLUSTRATIVE SAMPLE (Not an official notification): Units carrying out hazardous manufacturing processes such as chemical coating, electroplating, or solvent handling must ensure ESIC coverage from the first worker, alongside standard 10+ worker establishments.",
    isSample: true,
    precomputedTriage: {
      impactLevel: "high",
      affectedRuleIds: ["esic-registration", "osh-establishment-reg"],
      summary: {
        en: "If your workshop runs hazardous processes, ESIC applies from worker #1 regardless of headcount. Non-hazardous units still trigger ESIC and OSH registration at 10 workers.",
        hi: "यदि आपकी कार्यशाला में खतरनाक प्रक्रिया होती है, तो पहले कर्मचारी से ही ईएसआईसी लागू होता है। अन्य इकाइयों के लिए 10 कर्मचारियों पर ईएसआईसी और ओएसएच पंजीकरण लागू होता है।",
        mr: "तुमच्या कारखान्यात धोकादायक प्रक्रिया होत असल्यास पहिल्या कामगारापासून ईएसआयसी लागू होते. इतर युनिट्ससाठी १० कामगारांवर ईएसआयसी आणि ओएसएच नोंदणी लागू होते.",
      },
      source: "precomputed",
    },
  },
  {
    id: "sample-mpcb-renewal",
    title: "ILLUSTRATIVE SAMPLE: MPCB Consent to Operate Online Renewal Window",
    date: "2026-11-29",
    body: "ILLUSTRATIVE SAMPLE (Not an official notification): Green, Orange, and Red category MSMEs in MIDC industrial areas should submit Consent to Operate (CTO) renewal applications on the MPCB Ecogateway at least 60 days prior to consent expiry with updated effluent and air emission logs.",
    isSample: true,
    precomputedTriage: {
      impactLevel: "medium",
      affectedRuleIds: ["mpcb-consent-to-operate"],
      summary: {
        en: "Check your MPCB Consent to Operate expiry date and prepare effluent/emission records 60 days early. White-category units remain exempt.",
        hi: "अपने एमपीसीबी कंसेंट टू ऑपरेट की समाप्ति तिथि जांचें और 60 दिन पहले अपशिष्ट/उत्सर्जन रिकॉर्ड के साथ नवीनीकरण जमा करें। व्हाइट श्रेणी की इकाइयां मुक्त हैं।",
        mr: "तुमच्या एमपीसीबी कन्सेंट टू ऑपरेटची मुदत तपासा आणि ६० दिवस आधी नूतनीकरण अर्ज सादर करा. व्हाईट श्रेणीतील युनिट्सना सूट आहे.",
      },
      source: "precomputed",
    },
  },
  {
    id: "sample-gst-threshold",
    title: "ILLUSTRATIVE SAMPLE: GST Goods Turnover & GSTR-3B Verification Notice",
    date: "2026-12-01",
    body: "ILLUSTRATIVE SAMPLE (Not an official notification): Intra-state goods manufacturers approaching Rs. 40 lakh aggregate turnover should track cumulative invoice totals closely and prepare GST registration immediately upon crossing Rs. 40 lakh, followed by timely GSTR-3B filings by the 20th.",
    isSample: true,
    precomputedTriage: {
      impactLevel: "medium",
      affectedRuleIds: ["gst-registration"],
      summary: {
        en: "Track cumulative intra-state goods turnover against the Rs. 40 lakh limit—crossing it triggers mandatory GST registration and monthly GSTR-3B filing by the 20th.",
        hi: "40 लाख रुपये की सीमा के मुकाबले अपनी कुल बिक्री पर नजर रखें—इसे पार करते ही जीएसटी पंजीकरण और हर महीने की 20 तारीख तक जीएसटीआर-3बी भरना अनिवार्य हो जाता है।",
        mr: "४० लाख रुपयांच्या मर्यादेवर तुमच्या एकूण विक्रीवर लक्ष ठेवा—ती ओलांडताच जीएसटी नोंदणी आणि दर महिन्याच्या २० तारखेपर्यंत जीएसटीआर-३बी भरणे बंधनकारक होते.",
      },
      source: "precomputed",
    },
  },
  {
    id: "sample-posh-grc",
    title: "ILLUSTRATIVE SAMPLE: Workplace Committee & Electronic Registration Audit",
    date: "2026-12-04",
    body: "ILLUSTRATIVE SAMPLE (Not an official notification): Establishments with 10+ workers are reminded to maintain written POSH Internal Committee orders and electronic OSH registration, while 20+ worker units must record Grievance Redressal Committee (GRC) minutes with proportional women representation.",
    isSample: true,
    precomputedTriage: {
      impactLevel: "high",
      affectedRuleIds: [
        "osh-establishment-reg",
        "posh-internal-committee",
        "grievance-redressal-committee",
      ],
      summary: {
        en: "Keep signed POSH Internal Committee orders ready at 10+ workers and GRC constitution notices ready at 20+ workers, with proportional women representation.",
        hi: "10+ कर्मचारियों पर पीओएसएच आंतरिक समिति का लिखित आदेश और 20+ कर्मचारियों पर शिकायत निवारण समिति (GRC) का नोटिस तैयार रखें, जिसमें महिलाओं का आनुपातिक प्रतिनिधित्व हो।",
        mr: "१०+ कामगारांवर पीओएसएच अंतर्गत समितीचा लेखी आदेश आणि २०+ कामगारांवर तक्रार निवारण समितीची (GRC) नोटीस महिलांच्या प्रमाणबद्ध प्रतिनिधित्वासह तयार ठेवा.",
      },
      source: "precomputed",
    },
  },
];
