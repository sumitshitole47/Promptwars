import type { BusinessProfile, PollutionCategory } from "@/types/compliance";

const ALLOWED_POLLUTION_CATEGORIES = new Set<PollutionCategory>([
  "white",
  "green",
  "orange",
  "red",
]);

const MAX_WORKERS = 5000;
const MAX_TURNOVER_LAKHS = 1_000_000;
const MAX_CIRCULAR_LENGTH = 4000;

/**
 * Strips disallowed ASCII control characters, normalizes line endings, and trims/caps string length.
 *
 * @param input - Untrusted raw string input.
 * @param maxLen - Maximum retained character count.
 * @returns Sanitized, trimmed string bounded to `maxLen` characters.
 */
export function sanitizeText(input: string, maxLen: number): string {
  // Strip ASCII control chars except newline (\n) and tab (\t)
  const cleaned = input
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();

  if (maxLen <= 0) return "";
  return cleaned.slice(0, maxLen).trim();
}

/**
 * Validates and sanitizes custom circular text against type, non-empty, and 4,000-character limits.
 *
 * @param input - Unknown request payload field for circular text.
 * @returns Discriminated result containing either the sanitized string or an error message.
 */
export function validateCircularText(
  input: unknown
): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof input !== "string") {
    return { ok: false, error: "Circular text must be a string." };
  }

  const sanitizedNoCap = sanitizeText(input, Number.MAX_SAFE_INTEGER);
  if (sanitizedNoCap.length === 0) {
    return { ok: false, error: "Circular text cannot be empty." };
  }

  if (sanitizedNoCap.length > MAX_CIRCULAR_LENGTH) {
    return {
      ok: false,
      error: `Circular text exceeds maximum length of ${MAX_CIRCULAR_LENGTH} characters.`,
    };
  }

  return { ok: true, value: sanitizedNoCap };
}

function isValidIntegerInRange(
  val: unknown,
  min: number,
  max: number
): val is number {
  return (
    typeof val === "number" &&
    Number.isFinite(val) &&
    Number.isInteger(val) &&
    val >= min &&
    val <= max
  );
}

/**
 * Validates and sanitizes a workshop `BusinessProfile`, including bounds and optional identity/contact fields.
 *
 * @param input - Unknown profile object from UI form, localStorage, or API request body.
 * @returns Discriminated result containing either the sanitized `BusinessProfile` or field error messages.
 */
export function validateProfile(
  input: unknown
): { ok: true; value: BusinessProfile } | { ok: false; errors: string[] } {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, errors: ["Profile must be a valid object."] };
  }

  const raw = input as Record<string, unknown>;
  const errors: string[] = [];

  let cleanName = "";
  if (typeof raw.name !== "string") {
    errors.push("Factory/workshop name must be a string.");
  } else {
    cleanName = sanitizeText(raw.name, 200);
    if (cleanName.length < 1 || cleanName.length > 100) {
      errors.push("Factory/workshop name must be between 1 and 100 characters.");
    }
  }

  let cleanLocation = "";
  if (typeof raw.location !== "string") {
    errors.push("Location must be a string.");
  } else {
    cleanLocation = sanitizeText(raw.location, 200);
    if (cleanLocation.length < 1 || cleanLocation.length > 120) {
      errors.push("Location must be between 1 and 120 characters.");
    }
  }

  let cleanSector = "";
  if (typeof raw.sector !== "string") {
    errors.push("Sector must be a string.");
  } else {
    cleanSector = sanitizeText(raw.sector, 120);
    if (cleanSector.length < 1 || cleanSector.length > 80) {
      errors.push("Sector must be between 1 and 80 characters.");
    }
  }

  const workersValid = isValidIntegerInRange(raw.workers, 0, MAX_WORKERS);
  if (!workersValid) {
    errors.push(`Workers must be an integer between 0 and ${MAX_WORKERS}.`);
  }

  const contractValid = isValidIntegerInRange(
    raw.contractWorkers,
    0,
    MAX_WORKERS
  );
  if (!contractValid) {
    errors.push(
      `Contract workers must be an integer between 0 and ${MAX_WORKERS}.`
    );
  }

  const femaleValid = isValidIntegerInRange(raw.femaleWorkers, 0, MAX_WORKERS);
  if (!femaleValid) {
    errors.push(
      `Female workers must be an integer between 0 and ${MAX_WORKERS}.`
    );
  }

  if (
    workersValid &&
    femaleValid &&
    (raw.femaleWorkers as number) > (raw.workers as number)
  ) {
    errors.push("Female workers cannot exceed total workers.");
  }

  if (typeof raw.usesPower !== "boolean") {
    errors.push("usesPower must be a boolean.");
  }

  if (typeof raw.isHazardous !== "boolean") {
    errors.push("isHazardous must be a boolean.");
  }

  if (
    typeof raw.annualTurnoverLakhs !== "number" ||
    !Number.isFinite(raw.annualTurnoverLakhs) ||
    raw.annualTurnoverLakhs < 0 ||
    raw.annualTurnoverLakhs > MAX_TURNOVER_LAKHS
  ) {
    errors.push(
      `Annual turnover (in lakhs) must be a number between 0 and ${MAX_TURNOVER_LAKHS}.`
    );
  }

  if (
    typeof raw.pollutionCategory !== "string" ||
    !ALLOWED_POLLUTION_CATEGORIES.has(
      raw.pollutionCategory as PollutionCategory
    )
  ) {
    errors.push(
      "Pollution category must be one of: white, green, orange, red."
    );
  }

  let cleanProprietor = "";
  if (raw.proprietorName !== undefined && raw.proprietorName !== null) {
    if (typeof raw.proprietorName !== "string") {
      errors.push("Proprietor name must be a string.");
    } else {
      cleanProprietor = sanitizeText(raw.proprietorName, 100);
    }
  }

  let cleanUdyam = "";
  if (raw.udyamNumber !== undefined && raw.udyamNumber !== null) {
    if (typeof raw.udyamNumber !== "string") {
      errors.push("Udyam / LIN number must be a string.");
    } else {
      cleanUdyam = sanitizeText(raw.udyamNumber, 40);
    }
  }

  let cleanContact = "";
  if (raw.alertContact !== undefined && raw.alertContact !== null) {
    if (typeof raw.alertContact !== "string") {
      errors.push("Alert contact must be a string.");
    } else {
      cleanContact = sanitizeText(raw.alertContact, 100);
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      name: cleanName,
      location: cleanLocation,
      sector: cleanSector,
      workers: raw.workers as number,
      contractWorkers: raw.contractWorkers as number,
      femaleWorkers: raw.femaleWorkers as number,
      usesPower: raw.usesPower as boolean,
      isHazardous: raw.isHazardous as boolean,
      annualTurnoverLakhs: raw.annualTurnoverLakhs as number,
      pollutionCategory: raw.pollutionCategory as PollutionCategory,
      ...(cleanProprietor ? { proprietorName: cleanProprietor } : {}),
      ...(cleanUdyam ? { udyamNumber: cleanUdyam } : {}),
      ...(cleanContact ? { alertContact: cleanContact } : {}),
    },
  };
}
