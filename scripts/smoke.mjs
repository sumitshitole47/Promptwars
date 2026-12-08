#!/usr/bin/env node

const rawBaseUrl =
  process.argv[2] || process.env.SMOKE_BASE_URL || "http://127.0.0.1:3000";
const baseUrl = rawBaseUrl.replace(/\/+$/, "");

const VALID_PROFILE = {
  name: "Smoke Test Engineering Works",
  location: "Bhosari MIDC, Pune",
  sector: "metal-fabrication",
  workers: 12,
  contractWorkers: 0,
  femaleWorkers: 2,
  usesPower: true,
  isHazardous: false,
  annualTurnoverLakhs: 45,
  pollutionCategory: "green",
};

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function main() {
  // 1. GET / returns 200
  const homeRes = await fetch(`${baseUrl}/`);
  assert(
    homeRes.status === 200,
    `GET / expected status 200, got ${homeRes.status}`
  );
  const homeHtml = await homeRes.text();
  assert(
    homeHtml.includes("NiyamSetu"),
    "GET / response HTML missing NiyamSetu marker"
  );
  console.log("PASS 1/5: GET / -> 200");

  // 2. POST /api/triage-circular with sample circularId -> source "precomputed"
  const sampleRes = await fetch(`${baseUrl}/api/triage-circular`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      circularId: "sample-wage-ceiling",
      profile: VALID_PROFILE,
    }),
  });
  assert(
    sampleRes.status === 200,
    `Sample triage expected 200, got ${sampleRes.status}`
  );
  const sampleData = await sampleRes.json();
  assert(
    sampleData.source === "precomputed",
    `Sample triage expected source "precomputed", got ${sampleData.source}`
  );
  console.log("PASS 2/5: POST /api/triage-circular (sample) -> precomputed");

  // 3. POST /api/triage-circular with custom text -> schema-valid result
  const customRes = await fetch(`${baseUrl}/api/triage-circular`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      circularText: "ESIC and EPFO monthly compliance reminder for workshops.",
      profile: VALID_PROFILE,
    }),
  });
  assert(
    customRes.status === 200,
    `Custom triage expected 200, got ${customRes.status}`
  );
  const customData = await customRes.json();
  assert(
    ["high", "medium", "none"].includes(customData.impactLevel),
    `Invalid impactLevel: ${customData.impactLevel}`
  );
  assert(
    Array.isArray(customData.affectedRuleIds),
    "affectedRuleIds must be an array"
  );
  assert(
    customData.summary &&
      typeof customData.summary.en === "string" &&
      customData.summary.en.trim().length > 0 &&
      typeof customData.summary.hi === "string" &&
      customData.summary.hi.trim().length > 0 &&
      typeof customData.summary.mr === "string" &&
      customData.summary.mr.trim().length > 0,
    "Custom triage missing trilingual summary strings"
  );
  assert(
    ["ai", "keyword", "precomputed"].includes(customData.source),
    `Invalid triage source: ${customData.source}`
  );
  console.log(
    `PASS 3/5: POST /api/triage-circular (custom) -> 200 (${customData.source})`
  );

  // 4. POST /api/triage-circular with oversized body -> 413
  const oversizedRes = await fetch(`${baseUrl}/api/triage-circular`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ circularText: "x".repeat(21 * 1024) }),
  });
  assert(
    oversizedRes.status === 413,
    `Oversized triage expected 413, got ${oversizedRes.status}`
  );
  console.log("PASS 4/5: POST /api/triage-circular (oversized >20KB) -> 413");

  // 5. POST /api/draft-document with bad ruleId -> 400
  const badDraftRes = await fetch(`${baseUrl}/api/draft-document`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ruleId: "non-existent-rule-id",
      profile: VALID_PROFILE,
      language: "en",
    }),
  });
  assert(
    badDraftRes.status === 400,
    `Bad ruleId draft expected 400, got ${badDraftRes.status}`
  );
  console.log("PASS 5/5: POST /api/draft-document (bad ruleId) -> 400");

  console.log(`All 5 smoke checks passed against ${baseUrl}`);
}

main().catch((err) => {
  console.error("Smoke check failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
