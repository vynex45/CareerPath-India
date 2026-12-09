/**
 * Validates and normalizes Indian mobile numbers (+91) to strict E.164 format (+91XXXXXXXXXX).
 * Indian mobile numbers start with digits 6, 7, 8, or 9 and have 10 subscriber digits.
 */
export function normalizeIndianPhone(input: string): string | null {
  if (!input || typeof input !== "string") return null;
  const cleaned = input.replace(/[\s()-]/g, "").trim();

  let digits = "";
  if (cleaned.startsWith("+91")) {
    digits = cleaned.slice(3);
  } else if (cleaned.startsWith("91") && cleaned.length === 12) {
    digits = cleaned.slice(2);
  } else if (cleaned.startsWith("0") && cleaned.length === 11) {
    digits = cleaned.slice(1);
  } else {
    digits = cleaned;
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return null;
  }

  return `+91${digits}`;
}

export function isValidIndianPhone(input: string): boolean {
  return normalizeIndianPhone(input) !== null;
}

export function maskIndianPhone(e164: string): string {
  const normalized = normalizeIndianPhone(e164) || e164;
  if (normalized.length < 7) return normalized;
  return `${normalized.slice(0, 3)} ******${normalized.slice(-4)}`;
}
