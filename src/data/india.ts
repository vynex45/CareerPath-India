import type { Lang } from "./translations";

export type IndiaRegionKind = "state" | "ut";

export interface IndiaStateOrUT {
  slug: string;
  name: string;
  kind: IndiaRegionKind;
  suggestedLang: Lang;
  aliases?: string[];
}

/**
 * Canonical list of all 28 Indian States and 8 Union Territories.
 */
export const INDIA_STATES_AND_UTS: IndiaStateOrUT[] = [
  // 28 States
  { slug: "andhra-pradesh", name: "Andhra Pradesh", kind: "state", suggestedLang: "te" },
  { slug: "arunachal-pradesh", name: "Arunachal Pradesh", kind: "state", suggestedLang: "en" },
  { slug: "assam", name: "Assam", kind: "state", suggestedLang: "bn" },
  { slug: "bihar", name: "Bihar", kind: "state", suggestedLang: "hi" },
  { slug: "chhattisgarh", name: "Chhattisgarh", kind: "state", suggestedLang: "hi" },
  { slug: "goa", name: "Goa", kind: "state", suggestedLang: "mr" },
  { slug: "gujarat", name: "Gujarat", kind: "state", suggestedLang: "gu" },
  { slug: "haryana", name: "Haryana", kind: "state", suggestedLang: "hi" },
  { slug: "himachal-pradesh", name: "Himachal Pradesh", kind: "state", suggestedLang: "hi" },
  { slug: "jharkhand", name: "Jharkhand", kind: "state", suggestedLang: "hi" },
  { slug: "karnataka", name: "Karnataka", kind: "state", suggestedLang: "kn" },
  { slug: "kerala", name: "Kerala", kind: "state", suggestedLang: "ml" },
  { slug: "madhya-pradesh", name: "Madhya Pradesh", kind: "state", suggestedLang: "hi" },
  { slug: "maharashtra", name: "Maharashtra", kind: "state", suggestedLang: "mr" },
  { slug: "manipur", name: "Manipur", kind: "state", suggestedLang: "en" },
  { slug: "meghalaya", name: "Meghalaya", kind: "state", suggestedLang: "en" },
  { slug: "mizoram", name: "Mizoram", kind: "state", suggestedLang: "en" },
  { slug: "nagaland", name: "Nagaland", kind: "state", suggestedLang: "en" },
  { slug: "odisha", name: "Odisha", kind: "state", suggestedLang: "en" },
  { slug: "punjab", name: "Punjab", kind: "state", suggestedLang: "pa" },
  { slug: "rajasthan", name: "Rajasthan", kind: "state", suggestedLang: "hi" },
  { slug: "sikkim", name: "Sikkim", kind: "state", suggestedLang: "en" },
  { slug: "tamil-nadu", name: "Tamil Nadu", kind: "state", suggestedLang: "ta" },
  { slug: "telangana", name: "Telangana", kind: "state", suggestedLang: "te" },
  { slug: "tripura", name: "Tripura", kind: "state", suggestedLang: "bn" },
  { slug: "uttar-pradesh", name: "Uttar Pradesh", kind: "state", suggestedLang: "hi" },
  { slug: "uttarakhand", name: "Uttarakhand", kind: "state", suggestedLang: "hi" },
  { slug: "west-bengal", name: "West Bengal", kind: "state", suggestedLang: "bn" },
  // 8 Union Territories
  { slug: "andaman-and-nicobar-islands", name: "Andaman and Nicobar Islands", kind: "ut", suggestedLang: "en", aliases: ["Andaman & Nicobar"] },
  { slug: "chandigarh", name: "Chandigarh", kind: "ut", suggestedLang: "pa" },
  { slug: "dadra-and-nagar-haveli-and-daman-and-diu", name: "Dadra and Nagar Haveli and Daman and Diu", kind: "ut", suggestedLang: "gu", aliases: ["Daman and Diu", "Dadra and Nagar Haveli"] },
  { slug: "delhi", name: "Delhi", kind: "ut", suggestedLang: "hi", aliases: ["New Delhi", "NCT of Delhi"] },
  { slug: "jammu-and-kashmir", name: "Jammu and Kashmir", kind: "ut", suggestedLang: "hi", aliases: ["Jammu & Kashmir", "J&K"] },
  { slug: "ladakh", name: "Ladakh", kind: "ut", suggestedLang: "en" },
  { slug: "lakshadweep", name: "Lakshadweep", kind: "ut", suggestedLang: "ml" },
  { slug: "puducherry", name: "Puducherry", kind: "ut", suggestedLang: "ta", aliases: ["Pondicherry"] },
];

const NER_STATES = new Set([
  "arunachal-pradesh",
  "assam",
  "manipur",
  "meghalaya",
  "mizoram",
  "nagaland",
  "sikkim",
  "tripura",
]);

export type ReservationCategory = "general" | "obc-ncl" | "ews" | "sc" | "st";
export type QuotaPreference = "home-state" | "all-india";
export type IncomeBracket = "all" | "under-2.5l" | "2.5l-5l" | "5l-8l" | "above-8l";

export const RESERVATION_CATEGORIES: {
  id: ReservationCategory;
  label: string;
  shortLabel: string;
}[] = [
  { id: "general", label: "General (UR)", shortLabel: "General" },
  { id: "obc-ncl", label: "OBC-NCL", shortLabel: "OBC-NCL" },
  { id: "ews", label: "EWS", shortLabel: "EWS" },
  { id: "sc", label: "SC", shortLabel: "SC" },
  { id: "st", label: "ST", shortLabel: "ST" },
];

export const INCOME_BRACKETS: {
  id: IncomeBracket;
  label: string;
  approxMaxINR: number | null;
}[] = [
  { id: "all", label: "Any income", approxMaxINR: null },
  { id: "under-2.5l", label: "Up to ₹2.5 Lakh / yr", approxMaxINR: 250_000 },
  { id: "2.5l-5l", label: "₹2.5L – ₹5 Lakh / yr", approxMaxINR: 500_000 },
  { id: "5l-8l", label: "₹5L – ₹8 Lakh / yr", approxMaxINR: 800_000 },
  { id: "above-8l", label: "Above ₹8 Lakh / yr", approxMaxINR: 2_000_000 },
];

export function findIndiaState(slugOrName?: string | null): IndiaStateOrUT | undefined {
  if (!slugOrName) return undefined;
  const q = slugOrName.trim().toLowerCase();
  if (!q || q === "all" || q === "all-india") return undefined;
  return INDIA_STATES_AND_UTS.find(
    (s) =>
      s.slug === q ||
      s.name.toLowerCase() === q ||
      s.aliases?.some((a) => a.toLowerCase() === q),
  );
}

export function isReservationCategory(val: string | null | undefined): val is ReservationCategory {
  return RESERVATION_CATEGORIES.some((c) => c.id === val);
}

/**
 * Matches a record's state/location string (or state array) against the selected state slug.
 * National / "All India" / "Pan-India" items always match unless `strictStateOnly` is true.
 */
export function matchesSelectedState(
  recordStateOrLocation: string | string[] | null | undefined,
  selectedStateSlug: string,
  options: { includeAllIndia?: boolean } = { includeAllIndia: true },
): boolean {
  if (!selectedStateSlug || selectedStateSlug === "all") return true;
  const stateObj = findIndiaState(selectedStateSlug);
  if (!stateObj) return true;

  const includeAllIndia = options.includeAllIndia !== false;
  const rawList = Array.isArray(recordStateOrLocation)
    ? recordStateOrLocation
    : [recordStateOrLocation ?? "All India"];

  for (const raw of rawList) {
    const val = (raw || "").trim().toLowerCase();
    if (!val) continue;

    if (
      includeAllIndia &&
      (val === "all" ||
        val === "all-india" ||
        val.includes("all india") ||
        val.includes("pan-india") ||
        val.includes("pan india"))
    ) {
      return true;
    }

    if (val.includes("north eastern") && NER_STATES.has(stateObj.slug)) {
      return true;
    }

    if (
      val === stateObj.slug ||
      val.includes(stateObj.name.toLowerCase()) ||
      stateObj.aliases?.some((a) => val.includes(a.toLowerCase()))
    ) {
      return true;
    }
  }

  return false;
}
