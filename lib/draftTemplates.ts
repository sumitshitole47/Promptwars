import type {
  BusinessProfile,
  ComplianceRule,
  DraftDocumentResult,
  SupportedLanguage,
} from "@/types/compliance";

/** Mandatory responsible-AI legal verification notice attached to every drafted document. */
export const DRAFT_DISCLAIMER =
  "AI-assisted draft. Verify with a CA/legal advisor before filing.";

const LANGUAGE_HEADERS: Record<
  SupportedLanguage,
  {
    banner: string;
    workshopSection: string;
    actionSection: string;
    signatorySection: string;
  }
> = {
  en: {
    banner: "PRE-FILLED STATUTORY DRAFT (ENGLISH)",
    workshopSection: "1. ESTABLISHMENT & PROFILE DETAILS",
    actionSection: "2. STATUTORY DECLARATION & ACTION ITEMS",
    signatorySection: "3. VERIFICATION & AUTHORIZED SIGNATORY",
  },
  hi: {
    banner:
      "पूर्व-भरा वैधानिक प्रारूप (हिन्दी सारांश सहित — सत्यापन आवश्यक)",
    workshopSection: "1. प्रतिष्ठान एवं कार्यशाला विवरण (PROFILE DETAILS)",
    actionSection: "2. वैधानिक घोषणा एवं आवश्यक कार्रवाई (ACTION ITEMS)",
    signatorySection: "3. सत्यापन एवं अधिकृत हस्ताक्षरकर्ता (SIGNATORY)",
  },
  mr: {
    banner:
      "पूर्व-भरलेला वैधानिक मसुदा (मराठी सारांशासह — पडताळणी आवश्यक)",
    workshopSection: "1. आस्थापना व कारखाना तपशील (PROFILE DETAILS)",
    actionSection: "2. वैधानिक घोषणा व आवश्यक कार्यवाही (ACTION ITEMS)",
    signatorySection: "3. पडताळणी व अधिकृत स्वाक्षरीकर्ता (SIGNATORY)",
  },
};

function getRuleSpecificContent(
  rule: ComplianceRule,
  profile: BusinessProfile
): { bodyLines: string[]; extraMissing: string[] } {
  switch (rule.id) {
    case "osh-establishment-reg":
      return {
        bodyLines: [
          "- Application Type: Unified Electronic Establishment Registration (Section 3, OSH Code, 2020).",
          `- Declared Total Workers: ${profile.workers} (Contract Workers: ${profile.contractWorkers}; Women Workers: ${profile.femaleWorkers}).`,
          "- Power & Process: " +
            `${profile.usesPower ? "Uses electrical power" : "Without power"}; ` +
            `${profile.isHazardous ? "Hazardous process declared" : "Non-hazardous process"}.`,
          "- Labour Identification Number (LIN): [FILL: Existing LIN if registered, or New Registration]",
        ],
        extraMissing: ["Existing LIN / Shram Suvidha ID"],
      };
    case "osh-factory-licence":
      return {
        bodyLines: [
          "- Application Type: Factory Licence & Factory Layout Plan Approval Cover Note.",
          `- Declared Headcount: ${profile.workers} direct workers (${profile.usesPower ? "With Power — 20+ threshold" : "Without Power — 40+ threshold"}).`,
          "- Approved Factory Plan No.: [FILL: DISH Maharashtra Plan Approval No.]",
          "- Occupier & Factory Manager Details: [FILL: Occupier Name & Factory Manager Name]",
        ],
        extraMissing: [
          "DISH Maharashtra Plan Approval No.",
          "Occupier Name & Factory Manager Name",
        ],
      };
    case "esic-registration":
      return {
        bodyLines: [
          "- Declaration: Employer & Employee ESIC Enrolment under Code on Social Security, 2020.",
          `- Coverage Basis: ${profile.isHazardous ? "Hazardous process (applicable from 1+ worker)" : `${profile.workers} workers`}.`,
          "- ESIC Employer Sub-Code / 17-Digit Code: [FILL: ESIC Employer Code]",
          "- Eligible Wage-Ceiling Employees Count & Aadhaar/Bank List: [FILL: Eligible Employee Count]",
        ],
        extraMissing: ["ESIC Employer Code", "Eligible Employee Count"],
      };
    case "epf-registration":
      return {
        bodyLines: [
          "- Declaration: EPFO Employer Registration & 50% Basic+DA Wage Compliance Checklist.",
          `- Declared Workforce: ${profile.workers} direct workers, ${profile.contractWorkers} contract workers.`,
          "- EPFO Establishment Code: [FILL: EPF Establishment Code]",
          "- Salary Breakup Check: Confirm Basic + DA >= 50% of gross remuneration for ECR filing by 15th.",
        ],
        extraMissing: ["EPF Establishment Code"],
      };
    case "code-on-wages":
      return {
        bodyLines: [
          "- Document: Written Appointment Letter & Monthly Wage Slip Register Summary.",
          `- Applicable Workforce: ${profile.workers} workers (Maharashtra Zone minimum wage verification required).`,
          "- Employee Name, Role & Wage Rate: [FILL: Employee Name, Skill Category & Monthly Wage]",
          "- Wage Payment Date: On or before 7th of the succeeding month; F&F settlement within 2 working days.",
        ],
        extraMissing: ["Employee Name, Skill Category & Monthly Wage"],
      };
    case "grievance-redressal-committee":
      return {
        bodyLines: [
          "- Notice: Constitution of Joint Grievance Redressal Committee (GRC) under Industrial Relations Code, 2020.",
          `- Workforce Snapshot: ${profile.workers} workers (including ${profile.femaleWorkers} women workers for proportional representation).`,
          "- Employer Representatives: [FILL: Employer Representative Names]",
          "- Worker Representatives (including Women Members): [FILL: Worker & Women Representative Names]",
        ],
        extraMissing: [
          "Employer Representative Names",
          "Worker & Women Representative Names",
        ],
      };
    case "maharashtra-labour-welfare-fund":
      return {
        bodyLines: [
          "- Return: MLWF Half-Yearly Contribution Statement (Form A-1) for June / December cycle.",
          `- Declared Headcount: ${profile.workers} workers.`,
          "- MLWF Establishment Code: [FILL: MLWF Establishment Code]",
          "- Contribution Period (June / December) & Payment Reference: [FILL: Contribution Period & UTR]",
        ],
        extraMissing: [
          "MLWF Establishment Code",
          "Contribution Period & UTR",
        ],
      };
    case "maharashtra-profession-tax":
      return {
        bodyLines: [
          "- Summary: Maharashtra Profession Tax PTEC (Entity) & PTRC (Employer Deduction) Filing Note.",
          `- Workshop Location: ${profile.location} | Direct Workers: ${profile.workers}.`,
          "- PTEC Enrolment Certificate No.: [FILL: PTEC TIN]",
          "- PTRC Registration No. (for salaried staff deductions): [FILL: PTRC TIN]",
        ],
        extraMissing: ["PTEC TIN", "PTRC TIN"],
      };
    case "gst-registration":
      return {
        bodyLines: [
          "- Checklist: GST Registration Readiness & GSTR-3B Monthly Return Summary (due 20th).",
          `- Declared Annual Turnover: Rs. ${profile.annualTurnoverLakhs} lakh (Sector: ${profile.sector}).`,
          "- GSTIN (if already allotted): [FILL: 15-Digit GSTIN]",
          "- HSN Codes & Principal Place of Business Proof: [FILL: Primary HSN Codes & Electricity Bill/Rent Agreement]",
        ],
        extraMissing: [
          "15-Digit GSTIN",
          "Primary HSN Codes & Electricity Bill/Rent Agreement",
        ],
      };
    case "posh-internal-committee":
      return {
        bodyLines: [
          "- Order: Constitution of Internal Committee (IC) under POSH Act, 2013 (Section 4).",
          `- Declared Headcount: ${profile.workers} workers (${profile.femaleWorkers} women workers).`,
          "- Presiding Officer (Senior Woman Employee): [FILL: Presiding Officer Name & Designation]",
          "- External Member (NGO / Legal Expert) & 2 Internal Members: [FILL: External Member & Internal Member Names]",
        ],
        extraMissing: [
          "Presiding Officer Name & Designation",
          "External Member & Internal Member Names",
        ],
      };
    case "udyam-msme-registration": {
      const udyam = profile.udyamNumber?.trim();
      return {
        bodyLines: [
          "- Declaration: Udyam MSME Registration & Investment/Turnover Self-Declaration.",
          `- Declared Annual Turnover: Rs. ${profile.annualTurnoverLakhs} lakh | Sector: ${profile.sector}.`,
          udyam
            ? `- Udyam Registration No.: ${udyam}`
            : "- Udyam Registration No. (if existing): [FILL: UDYAM-MH-XX-XXXXXXX]",
          "- Plant & Machinery WDV Investment (Rs. Lakhs): [FILL: Net Plant & Machinery Investment]",
        ],
        extraMissing: udyam
          ? ["Net Plant & Machinery Investment"]
          : ["UDYAM-MH-XX-XXXXXXX", "Net Plant & Machinery Investment"],
      };
    }
    case "mpcb-consent-to-operate":
      return {
        bodyLines: [
          "- Cover Letter: MPCB Consent to Operate (CTO) Application / Renewal via Ecogateway.",
          `- Pollution Category: ${profile.pollutionCategory.toUpperCase()} | Sector: ${profile.sector}.`,
          "- Previous MPCB Consent No. & Validity Date: [FILL: MPCB Consent No. & Expiry Date]",
          "- Water Consumption, Effluent & Air Stack Details: [FILL: Effluent/Emission Monitoring Report Reference]",
        ],
        extraMissing: [
          "MPCB Consent No. & Expiry Date",
          "Effluent/Emission Monitoring Report Reference",
        ],
      };
    case "osh-contract-labour-licence":
      return {
        bodyLines: [
          "- Checklist: OSH Code (Chapter XI) Principal Employer & Contract Labour Licensing Review.",
          `- Declared Contract Workforce: ${profile.contractWorkers} contract workers (Direct Workers: ${profile.workers}).`,
          "- Contractor Labour Licence Numbers & Validity: [FILL: Contractor Licence Numbers & Validity Dates]",
          "- Principal Employer Welfare & Wage Register Verification: [FILL: Contractor Work-Order & Wage Register Reference]",
        ],
        extraMissing: [
          "Contractor Licence Numbers & Validity Dates",
          "Contractor Work-Order & Wage Register Reference",
        ],
      };
    case "creche-facility":
      return {
        bodyLines: [
          "- Notice: Crèche Facility / Shared Crèche Arrangement under Code on Social Security, 2020 (Section 67).",
          `- Declared Workforce: ${profile.workers} direct workers (${profile.femaleWorkers} women workers).`,
          "- Crèche Arrangement Type (Standalone / Shared Facility / Negotiated Allowance): [FILL: Crèche Facility Address or Shared Provider Details]",
          "- Prescribed Nursing Breaks & Safety Supervisor: [FILL: Crèche In-Charge Name & Inspection Schedule]",
        ],
        extraMissing: [
          "Crèche Facility Address or Shared Provider Details",
          "Crèche In-Charge Name & Inspection Schedule",
        ],
      };
    default:
      return {
        bodyLines: [
          `- Document: ${rule.documentType}`,
          `- Legal Basis: ${rule.legalBasis}`,
        ],
        extraMissing: [],
      };
  }
}

/**
 * Generates a deterministic, pre-filled statutory draft template when Gemini is unavailable or rate-limited.
 * Automatically pre-fills `proprietorName` and `udyamNumber` when supplied and omits them from `missingFields`.
 *
 * @param rule - Target statutory compliance rule to draft paperwork for.
 * @param profile - Validated workshop profile used to pre-fill establishment fields.
 * @param language - Target output language (`en`, `hi`, or `mr`).
 * @returns Structured `DraftDocumentResult` with `[FILL: ...]` markers, checklist, and disclaimer.
 */
export function buildFallbackDraft(
  rule: ComplianceRule,
  profile: BusinessProfile,
  language: SupportedLanguage
): DraftDocumentResult {
  const headers = LANGUAGE_HEADERS[language];
  const { bodyLines, extraMissing } = getRuleSpecificContent(rule, profile);
  const proprietor = profile.proprietorName?.trim() || "";
  const udyam = profile.udyamNumber?.trim() || "";

  const commonMissing = [
    "Business PAN",
    ...(proprietor ? [] : ["Authorized Signatory Name & Designation"]),
    "Date & Place",
  ];

  const missingFields = Array.from(
    new Set([...extraMissing, ...commonMissing])
  );

  const localizedSummary: Record<SupportedLanguage, string> = {
    en: `Summary: Workshop profile pre-filled for ${rule.name} (${rule.legalBasis}). Complete all [FILL: ...] placeholders before filing.`,
    hi: `सारांश: ${rule.name} (${rule.legalBasis}) के लिए कार्यशाला विवरण पूर्व-भरा गया है। दाखिल करने से पहले सभी [FILL: ...] स्थान भरें।`,
    mr: `सारांश: ${rule.name} (${rule.legalBasis}) साठी कारखाना तपशील पूर्व-भरलेला आहे. दाखल करण्यापूर्वी सर्व [FILL: ...] रकाने भरा.`,
  };

  const lines: string[] = [
    headers.banner,
    localizedSummary[language],
    `Document: ${rule.documentType}`,
    `Rule: ${rule.name} (${rule.legalBasis})`,
    "",
    headers.workshopSection,
    `- Workshop / Legal Name: ${profile.name}`,
    ...(proprietor ? [`- Proprietor / Authorized Signatory: ${proprietor}`] : []),
    ...(udyam ? [`- Udyam / LIN Number: ${udyam}`] : []),
    `- Location: ${profile.location}`,
    `- Manufacturing Sector: ${profile.sector}`,
    `- Workforce: ${profile.workers} direct | ${profile.contractWorkers} contract | ${profile.femaleWorkers} women`,
    `- Operations: ${profile.usesPower ? "Power-operated" : "Non-power"} | ${profile.isHazardous ? "Hazardous process" : "Non-hazardous"} | Pollution Category: ${profile.pollutionCategory.toUpperCase()}`,
    `- Annual Turnover: Rs. ${profile.annualTurnoverLakhs} lakh`,
    `- Business PAN: [FILL: Business PAN]`,
    "",
    headers.actionSection,
    ...bodyLines,
    `- Reference Note: ${rule.verifyNote}`,
    "",
    headers.signatorySection,
    proprietor
      ? `- Authorized Signatory: ${proprietor}`
      : `- Authorized Signatory: [FILL: Authorized Signatory Name & Designation]`,
    `- Date & Place: [FILL: Date & Place] (${profile.location})`,
    `- Signature & Stamp: ________________________`,
  ];

  return {
    documentText: lines.join("\n"),
    missingFields,
    disclaimer: DRAFT_DISCLAIMER,
    language,
    source: "fallback",
  };
}
