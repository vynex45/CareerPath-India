import {
  INCOME_BRACKETS,
  matchesSelectedState,
  RESERVATION_CATEGORIES,
  type IncomeBracket,
  type QuotaPreference,
  type ReservationCategory,
} from "@/data/india";
import type { CollegeCutoffRecord } from "@/data/cutoffs";
import type { ScholarshipListing } from "@/data/scholarships";
import type { GovtJobListing } from "@/data/govt-jobs";
import type { Exam } from "@/data/exams";
import type { Lang } from "@/data/translations";
import { localized } from "@/lib/i18n";

export interface CollegeFilterInput {
  q?: string;
  type?: string;
  category?: string;
  stateSlug?: string;
}

export function filterColleges<
  T extends {
    name: string;
    city: string | null;
    state: string | null;
    type: string;
    category: string | null;
    branches: string[] | null;
  },
>(rows: T[], filters: CollegeFilterInput): T[] {
  const q = (filters.q || "").trim().toLowerCase();
  const stateSlug = filters.stateSlug || "all";

  return rows.filter((r) => {
    if (filters.type && filters.type !== "all" && r.type !== filters.type) {
      return false;
    }
    if (
      filters.category &&
      filters.category !== "all" &&
      r.category !== filters.category
    ) {
      return false;
    }
    if (
      stateSlug !== "all" &&
      !matchesSelectedState(r.state, stateSlug, { includeAllIndia: false })
    ) {
      return false;
    }
    if (
      q &&
      !`${r.name} ${r.city || ""} ${r.state || ""} ${(r.branches || []).join(" ")}`
        .toLowerCase()
        .includes(q)
    ) {
      return false;
    }
    return true;
  });
}

export function getCutoffForCollege(
  collegeSlug: string,
  options: {
    category: ReservationCategory;
    pwd: boolean;
    quota: QuotaPreference;
    cutoffs: CollegeCutoffRecord[];
  },
): CollegeCutoffRecord | null {
  const matchingCollege = options.cutoffs.filter(
    (c) => c.collegeSlug === collegeSlug,
  );
  if (matchingCollege.length === 0) return null;

  // Exact match: quota + category + pwd
  const exact = matchingCollege.find(
    (c) =>
      c.quota === options.quota &&
      c.category === options.category &&
      c.pwd === options.pwd,
  );
  if (exact) return exact;

  // Fallback 1: exact quota + category (non-PwD)
  const sameQuotaCat = matchingCollege.find(
    (c) => c.quota === options.quota && c.category === options.category && !c.pwd,
  );
  if (sameQuotaCat) return sameQuotaCat;

  // Fallback 2: all-india + category + pwd (e.g. IITs/AIIMS only have all-india quota)
  const allIndiaExact = matchingCollege.find(
    (c) =>
      c.quota === "all-india" &&
      c.category === options.category &&
      c.pwd === options.pwd,
  );
  if (allIndiaExact) return allIndiaExact;

  // Fallback 3: all-india + category (non-PwD)
  const allIndiaCat = matchingCollege.find(
    (c) =>
      c.quota === "all-india" && c.category === options.category && !c.pwd,
  );
  if (allIndiaCat) return allIndiaCat;

  return matchingCollege[0];
}

export function getCutoffComparisonRows(
  collegeSlug: string,
  quota: QuotaPreference,
  cutoffs: CollegeCutoffRecord[],
): {
  category: ReservationCategory;
  label: string;
  record: CollegeCutoffRecord | null;
}[] {
  return RESERVATION_CATEGORIES.map((cat) => ({
    category: cat.id,
    label: cat.label,
    record: getCutoffForCollege(collegeSlug, {
      category: cat.id,
      pwd: false,
      quota,
      cutoffs,
    }),
  }));
}

export interface ScholarshipEligibilityResult {
  eligible: boolean;
  reasons: string[];
}

export function isScholarshipEligibleForUser(
  item: ScholarshipListing,
  userPrefs: {
    stateSlug: string;
    category: ReservationCategory;
    pwd: boolean;
    incomeBracket: IncomeBracket;
  },
): ScholarshipEligibilityResult {
  const reasons: string[] = [];

  // 1. State check
  const stateMatches = matchesSelectedState(item.state, userPrefs.stateSlug, {
    includeAllIndia: true,
  });
  if (!stateMatches) {
    return { eligible: false, reasons: ["State mismatch"] };
  }
  if (userPrefs.stateSlug !== "all") {
    reasons.push(
      item.state === "All India" ? "Pan-India eligible" : `Open in ${item.state}`,
    );
  }

  // 2. Category check
  const eligibleCats = item.eligibleCategories ?? "all";
  if (eligibleCats !== "all") {
    if (!eligibleCats.includes(userPrefs.category)) {
      return { eligible: false, reasons: ["Category mismatch"] };
    }
    reasons.push(`Matches ${userPrefs.category.toUpperCase()} category`);
  }

  // 3. PwD check
  if (item.pwdEligible === true) {
    if (!userPrefs.pwd) {
      return { eligible: false, reasons: ["Requires PwD eligibility"] };
    }
    reasons.push("PwD scheme match");
  }

  // 4. Income bracket check
  if (item.maxIncomeINR != null && userPrefs.incomeBracket !== "all") {
    const bracket = INCOME_BRACKETS.find((b) => b.id === userPrefs.incomeBracket);
    if (
      bracket?.approxMaxINR != null &&
      bracket.approxMaxINR > item.maxIncomeINR
    ) {
      return { eligible: false, reasons: ["Above scheme income ceiling"] };
    }
    reasons.push("Within income ceiling");
  }

  return { eligible: true, reasons };
}

export function filterScholarships(
  items: ScholarshipListing[],
  filters: {
    q?: string;
    sector?: "all" | "government" | "private";
    categoryFilter?: string;
    stateSlug?: string;
    reservationCategory?: ReservationCategory;
    pwd?: boolean;
    incomeBracket?: IncomeBracket;
    onlyEligible?: boolean;
    today?: string;
  },
): ScholarshipListing[] {
  const s = (filters.q || "").trim().toLowerCase();
  const stateSlug = filters.stateSlug || "all";

  return items.filter((r) => {
    if (filters.sector && filters.sector !== "all" && r.sector !== filters.sector) {
      return false;
    }
    if (
      filters.categoryFilter &&
      filters.categoryFilter !== "ALL" &&
      r.category !== filters.categoryFilter
    ) {
      return false;
    }
    if (filters.today && r.deadline && r.deadline < filters.today) {
      return false;
    }
    if (!matchesSelectedState(r.state, stateSlug, { includeAllIndia: true })) {
      return false;
    }
    if (filters.onlyEligible && filters.reservationCategory) {
      const check = isScholarshipEligibleForUser(r, {
        stateSlug,
        category: filters.reservationCategory,
        pwd: Boolean(filters.pwd),
        incomeBracket: filters.incomeBracket || "all",
      });
      if (!check.eligible) return false;
    }
    if (!s) return true;
    return (
      r.name?.toLowerCase().includes(s) ||
      r.provider?.toLowerCase().includes(s) ||
      r.category?.toLowerCase().includes(s) ||
      r.class_level?.toLowerCase().includes(s) ||
      r.state?.toLowerCase().includes(s)
    );
  });
}

export function filterExams(
  items: Exam[],
  filters: {
    q?: string;
    level?: string;
    stateSlug?: string;
    lang?: Lang;
  },
): Exam[] {
  const lang = filters.lang || "en";
  const query = (filters.q || "").trim().toLowerCase();
  const stateSlug = filters.stateSlug || "all";

  return items.filter((exam) => {
    if (filters.level && filters.level !== "ALL" && exam.level !== filters.level) {
      return false;
    }
    if (
      stateSlug !== "all" &&
      !matchesSelectedState(exam.states ?? ["All India"], stateSlug, {
        includeAllIndia: true,
      })
    ) {
      return false;
    }
    if (query) {
      const examName = localized(exam.name, lang).toLowerCase();
      const desc = localized(exam.description, lang).toLowerCase();
      const conducting = exam.conducting.toLowerCase();
      const syllabusMatch = exam.syllabus.some((s) =>
        s.toLowerCase().includes(query),
      );
      const patternMatch = localized(exam.pattern, lang)
        .toLowerCase()
        .includes(query);
      const eligibilityMatch = localized(exam.eligibility, lang)
        .toLowerCase()
        .includes(query);

      return (
        examName.includes(query) ||
        desc.includes(query) ||
        conducting.includes(query) ||
        syllabusMatch ||
        patternMatch ||
        eligibilityMatch
      );
    }
    return true;
  });
}

export function filterGovtJobs(
  items: GovtJobListing[],
  filters: {
    q?: string;
    selectedCategory?: string;
    stateSlug?: string;
    today?: string;
  },
): GovtJobListing[] {
  const s = (filters.q || "").trim().toLowerCase();
  const stateSlug = filters.stateSlug || "all";

  return items.filter((r) => {
    if (
      filters.selectedCategory &&
      filters.selectedCategory !== "ALL" &&
      r.category !== filters.selectedCategory
    ) {
      return false;
    }
    if (filters.today && r.last_date && r.last_date < filters.today) {
      return false;
    }
    if (
      stateSlug !== "all" &&
      !matchesSelectedState(
        r.location || "Pan-India",
        stateSlug,
        { includeAllIndia: true },
      )
    ) {
      return false;
    }
    if (!s) return true;
    return (
      r.title?.toLowerCase().includes(s) ||
      r.organization?.toLowerCase().includes(s) ||
      r.category?.toLowerCase().includes(s) ||
      r.qualification?.toLowerCase().includes(s) ||
      r.location?.toLowerCase().includes(s) ||
      (r.tags && r.tags.some((t) => t.toLowerCase().includes(s)))
    );
  });
}
