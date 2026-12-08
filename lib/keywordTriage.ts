import { isRuleApplicable } from "@/lib/complianceEngine";
import { COMPLIANCE_RULES } from "@/lib/rulesData";
import type {
  BusinessProfile,
  ComplianceRule,
  TriageResult,
} from "@/types/compliance";

interface KeywordRuleMatcher {
  ruleId: string;
  matches: (text: string) => boolean;
}

const KEYWORD_RULE_MATCHERS: KeywordRuleMatcher[] = [
  {
    ruleId: "esic-registration",
    matches: (text) =>
      /\b(?:esic|esi\s+(?:act|scheme|registration|coverage|contribution|hospital|benefit|card|portal|compliance)|employees?(?:'s|s)?\s+state\s+insurance)\b/i.test(
        text
      ) ||
      (/\bhazardous\b/i.test(text) &&
        /\b(?:insurance|medical|worker|employee|esic|esi|social\s+security|coverage)\b/i.test(
          text
        )) ||
      /(?:ईएसआईसी|ईएसआयसी|ई\.?\s*एस\.?\s*आई\.?\s*सी|कर्मचारी\s+राज्य\s+बीमा|कर्मचारी\s+राज्य\s+विमा)/u.test(
        text
      ),
  },
  {
    ruleId: "epf-registration",
    matches: (text) =>
      /\b(?:epfo?|provident\s+fund|50%\s+(?:basic\s+)?wage|employees?(?:'s|s)?\s+pf)\b/i.test(
        text
      ) ||
      (/\bpf\b/i.test(text) &&
        /\b(?:provident|epf|epfo|ecr|uan|contribution|pension|wage|worker|employee|fund|deduction|filing|return)\b/i.test(
          text
        )) ||
      /(?:ईपीएफ|ईपीएफओ|भविष्य\s+निधि|भविष्य\s+निर्वाह\s+निधी|पीएफ|पी\.?\s*एफ\.?)/u.test(
        text
      ),
  },
  {
    ruleId: "code-on-wages",
    matches: (text) =>
      /\b(?:code\s+on\s+wages|minimum\s+wages?|wages?\s+(?:act|code|rules?|register|slip|payment|ceiling|revision|deduction)|unpaid\s+wages|monthly\s+wages?|payslips?|wage\s*slips?|appointment\s+letters?|salary\s+(?:slip|register|structure|payment)|statutory\s+bonus|payment\s+of\s+bonus|bonus\s+(?:act|calculation|payment)|gratuity|full\s+and\s+final|f&f(?:\s+settlement)?)\b/i.test(
        text
      ) ||
      /(?:वेतन\s+संहिता|न्यूनतम\s+वेतन|किमान\s+वेतन|वेतन\s+पर्ची|पगार\s+स्लिप|पगार\s+नोंदवही|वेतन\s+रजिस्टर|नियुक्ति\s+पत्र|नेमणूक\s+पत्र|मजुरी|वेतन\s+भुगतान|पगार\s+वाटप)/u.test(
        text
      ),
  },
  {
    ruleId: "mpcb-consent-to-operate",
    matches: (text) =>
      /\b(?:mpcb|maharashtra\s+pollution\s+control\s+board|consent\s+to\s+operate|consent\s+to\s+establish|ecogateway)\b/i.test(
        text
      ) ||
      (/\b(?:pollution|effluent|emission)\b/i.test(text) &&
        /\b(?:consent|cto|cte|mpcb|factory|workshop|industrial|midc|category|red|orange|green|board|renewal|clearance)\b/i.test(
          text
        )) ||
      /(?:एमपीसीबी|प्रदूषण\s*(?:नियंत्रण|बोर्ड|मंडळ|सहमती|संमती|श्रेणी|नियम|मानक)|कंसेंट\s+टू\s+ऑपरेट|कन्सेंट\s+टू\s+ऑपरेट|संचालन\s+सहमति|संचालन\s+संमती|इकोगेटवे)/u.test(
        text
      ),
  },
  {
    ruleId: "gst-registration",
    matches: (text) =>
      /\b(?:gstr?(?:-?\d+[a-z]?)?|gstin|cgst|sgst|igst|goods\s+and\s+services\s+tax)\b/i.test(
        text
      ) ||
      /(?:जीएसटी|जीएसटीआर|माल\s+एवं\s+सेवा\s+कर|वस्तू\s+(?:व|आणि)\s+सेवा\s+कर)/u.test(
        text
      ),
  },
  {
    ruleId: "osh-establishment-reg",
    matches: (text) =>
      /\b(?:establishment\s+reg(?:istration)?|electronic\s+establishment|electronic\s+reg(?:istration)?|shram\s+suvidha|labour\s+identification\s+number|osh\s+code\s+section\s*3)\b/i.test(
        text
      ) ||
      (/\blin\b/i.test(text) &&
        /\b(?:shram|establishment|osh|labour|registration)\b/i.test(text)) ||
      /(?:इलेक्ट्रॉनिक\s+प्रतिष्ठान\s+पंजीकरण|इलेक्ट्रॉनिक\s+आस्थापना\s+नोंदणी|प्रतिष्ठान\s+पंजीकरण|आस्थापना\s+नोंदणी|श्रम\s+सुविधा)/u.test(
        text
      ),
  },
  {
    ruleId: "osh-contract-labour-licence",
    matches: (text) =>
      /\b(?:contract\s+(?:labour|worker)s?|clra|principal\s+employer|contractor\s+licen[cs]e|chapter\s+xi)\b/i.test(
        text
      ) ||
      /(?:ठेका\s*(?:कामगार|श्रमिक|मजदूर|नियम|लाइसेंस|परवाना)|कंत्राटी\s*(?:कामगार|श्रमिक|मजूर|नियम|परवाना)|ठेकेदार\s*(?:परवाना|लाइसेंस))/u.test(
        text
      ),
  },
  {
    ruleId: "creche-facility",
    matches: (text) =>
      /\b(?:cr[eè]che|maternity\s+benefit|nursing\s+breaks?|child\s*care\s+facility)\b/i.test(
        text
      ) ||
      (/\bsection\s+67\b/i.test(text) &&
        /\b(?:social\s+security|creche|crèche|child|maternity)\b/i.test(
          text
        )) ||
      /(?:पाळणाघर|क्रेच|शिशुगृह|पालनाघर|मातृत्व\s+लाभ)/u.test(text),
  },
  {
    ruleId: "grievance-redressal-committee",
    matches: (text) =>
      /\b(?:grievance\s+redressal(?:\s+committee)?|grc|industrial\s+relations\s+code|standing\s+orders?)\b/i.test(
        text
      ) ||
      /(?:शिकायत\s+निवारण\s+समिति|तक्रार\s+निवारण\s+समिती|औद्योगिक\s+संबंध\s+संहिता|जीआरसी)/u.test(
        text
      ),
  },
  {
    ruleId: "osh-factory-licence",
    matches: (text) =>
      /\b(?:factory\s+licen[cs]e|factories\s+act|dish\s+maharashtra|factory\s+layout\s+plan|osh\s+code\s+factory|20\/40\s+(?:worker|limit))\b/i.test(
        text
      ) ||
      (/\b(?:osh\s+code|safety\s+officer)\b/i.test(text) &&
        /\b(?:factory|factories|licence|license|layout|manufacturing|20\/40)\b/i.test(
          text
        )) ||
      /(?:कारखाना\s*(?:परवाना|लाइसेंस|अधिनियम)|फॅक्टरी\s*(?:परवाना|लायसन्स)|फैक्ट्री\s*लाइसेंस|कारखाना\s+लेआउट)/u.test(
        text
      ),
  },
  {
    ruleId: "maharashtra-profession-tax",
    matches: (text) =>
      /\b(?:profession(?:al)?\s+tax|ptec|ptrc|mahagst)\b/i.test(text) ||
      /(?:व्यवसाय\s+कर|प्रोफेशन\s+टॅक्स|पीटीईसी|पीटीआरसी|महाजीएसटी)/u.test(
        text
      ),
  },
  {
    ruleId: "maharashtra-labour-welfare-fund",
    matches: (text) =>
      /\b(?:mlwf|mlwb|maharashtra\s+labour\s+welfare|labour\s+welfare\s+fund|form\s+a-?1)\b/i.test(
        text
      ) ||
      /(?:श्रम\s+कल्याण\s+निधि|कामगार\s+कल्याण\s+निधी|एमएलडब्ल्यूएफ|फॉर्म\s*ए-?1|फ़ॉर्म\s*A-?1)/u.test(
        text
      ),
  },
  {
    ruleId: "posh-internal-committee",
    matches: (text) =>
      /\b(?:posh|sexual\s+harassment|internal\s+committee|she-?box)\b/i.test(
        text
      ) ||
      /(?:पोश|पीओएसएच|लैंगिक\s+छळ|यौन\s+उत्पीड़न|आंतरिक\s+समिति|अंतर्गत\s+समिती|शी-बॉक्स)/u.test(
        text
      ),
  },
  {
    ruleId: "udyam-msme-registration",
    matches: (text) =>
      /\b(?:udyam|treds|udyog\s+aadhaar)\b/i.test(text) ||
      /(?:उद्यम|ट्रेड्स|उद्योग\s+आधार)/u.test(text),
  },
];

/**
 * Performs deterministic multilingual (English, Hindi, Marathi) keyword fallback triage when Gemini is unavailable.
 *
 * @param text - Sanitized circular or notice text to scan for statutory keywords.
 * @param profile - Optional workshop profile used to calibrate `impactLevel` (`high` vs `medium`).
 * @returns Schema-valid `TriageResult` with `source: "keyword"` and trilingual summaries.
 */
export function keywordTriage(
  text: string,
  profile?: BusinessProfile
): TriageResult {
  const normalized = text.trim();
  const matchedRules: ComplianceRule[] = [];
  const seen = new Set<string>();

  if (normalized) {
    for (const entry of KEYWORD_RULE_MATCHERS) {
      if (entry.matches(normalized) && !seen.has(entry.ruleId)) {
        const rule = COMPLIANCE_RULES.find((r) => r.id === entry.ruleId);
        if (rule) {
          seen.add(entry.ruleId);
          matchedRules.push(rule);
        }
      }
    }
  }

  const affectedRuleIds = matchedRules.map((r) => r.id);

  let impactLevel: TriageResult["impactLevel"] = "none";
  let applicableCount = 0;

  if (matchedRules.length > 0) {
    if (profile) {
      applicableCount = matchedRules.filter((rule) =>
        isRuleApplicable(rule, profile)
      ).length;
      impactLevel = applicableCount > 0 ? "high" : "medium";
    } else {
      impactLevel = matchedRules.length >= 2 ? "high" : "medium";
    }
  }

  if (matchedRules.length === 0) {
    return {
      impactLevel: "none",
      affectedRuleIds: [],
      summary: {
        en: "No specific Maharashtra MSME compliance rules matched this circular text. Review manually with your CA if it introduces new obligations.",
        hi: "इस परिपत्र से कोई विशिष्ट महाराष्ट्र एमएसएमई अनुपालन नियम मेल नहीं खाया। यदि कोई नया दायित्व हो तो अपने सीए के साथ जांचें।",
        mr: "या परिपत्रकाशी कोणताही विशिष्ट महाराष्ट्र एमएसएमई अनुपालन नियम जुळला नाही. नवीन जबाबदारी असल्यास आपल्या सीए सोबत तपासा.",
      },
      source: "keyword",
    };
  }

  const ruleNames = matchedRules.map((r) => r.name).join(", ");
  const profileContextEn = profile
    ? applicableCount > 0
      ? ` (${applicableCount} currently apply to ${profile.name})`
      : ` (currently exempt for ${profile.name}, monitor threshold)`
    : "";
  const profileContextHi = profile
    ? applicableCount > 0
      ? ` (${applicableCount} नियम अभी ${profile.name} पर लागू होते हैं)`
      : ` (अभी ${profile.name} को छूट है, सीमा पर नजर रखें)`
    : "";
  const profileContextMr = profile
    ? applicableCount > 0
      ? ` (${applicableCount} नियम सध्या ${profile.name} साठी लागू आहेत)`
      : ` (सध्या ${profile.name} ला सूट आहे, मर्यादेवर लक्ष ठेवा)`
    : "";

  return {
    impactLevel,
    affectedRuleIds,
    summary: {
      en: `Matched compliance areas: ${ruleNames}${profileContextEn}.`,
      hi: `संबंधित अनुपालन नियम: ${ruleNames}${profileContextHi}।`,
      mr: `संबंधित अनुपालन नियम: ${ruleNames}${profileContextMr}.`,
    },
    source: "keyword",
  };
}
