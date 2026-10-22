import { supabase } from "@/integrations/supabase/client";
import { careers as catalogCareers } from "@/data/careers";
import type { Career } from "@/data/careers";

const CAREER_REQUEST_TIMEOUT_MS = 8_000;
const careerCatalogUpdatedAt = "2026-10-20T00:00:00.000Z";
let hasReportedCareerDatabaseIssue = false;

export type LiveCareer = {
  id: string;
  slug: string;
  name: string;
  short_name: string | null;
  category: string;
  sub_category: string | null;
  sector: "government" | "private" | "both" | string;
  emoji: string | null;
  hero_image_url: string | null;
  tagline: string | null;
  description: string | null;
  daily_responsibilities: string[];
  work_environment: string | null;
  physical_requirement: string | null;
  work_life_balance: number | null;
  remote_friendly: boolean;
  women_friendly: boolean;
  future_proof: boolean;
  ai_automation_risk: "low" | "medium" | "high" | string;
  demand_score: number;
  min_education: string;
  required_subjects: string[];
  required_skills: string[];
  tags: string[];
  qualifications: unknown;
  courses: unknown;
  certifications: unknown;
  entrance_exams: unknown;
  eligibility: string | null;
  top_colleges:
    { government?: string[]; private?: string[] } | Record<string, unknown>;
  scholarships: unknown;
  fees_inr: string | null;
  duration: string | null;
  roadmap: unknown;
  salary: {
    entry?: string;
    mid?: string;
    senior?: string;
    government?: string;
    private?: string;
    international?: string;
  } & Record<string, unknown>;
  promotion_path: string[];
  recruiters:
    { government?: string[]; private?: string[] } | Record<string, unknown>;
  faqs: Array<{ q: string; a: string }> | unknown;
  related_slugs: string[];
  videos: Array<{ title: string; url: string }> | unknown;
  books: Array<{ title: string; author?: string; url?: string }> | unknown;
  news_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  is_active: boolean;
  is_featured: boolean;
  updated_at: string;
};

export type CareerFilters = {
  q?: string;
  category?: string;
  sector?: string;
  minEducation?: string;
  remote?: boolean;
  womenFriendly?: boolean;
  futureProof?: boolean;
  aiSafe?: boolean; // AI automation risk = low
  minDemand?: number;
  sort?: "demand" | "name" | "recent";
};

type CareerSource = "database" | "local";

type CareerSearchResult = {
  rows: LiveCareer[];
  total: number;
  source: CareerSource;
};

type AbortableRequest<T> = {
  abortSignal(signal: AbortSignal): PromiseLike<T>;
};

async function runCareerRequest<T>(request: AbortableRequest<T>): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    CAREER_REQUEST_TIMEOUT_MS,
  );

  try {
    return await request.abortSignal(controller.signal);
  } finally {
    clearTimeout(timeout);
  }
}

function reportCareerDatabaseIssue(error?: unknown) {
  if (hasReportedCareerDatabaseIssue) return;
  hasReportedCareerDatabaseIssue = true;
  console.warn(
    "Career database unavailable; showing the built-in career catalog. Apply the Supabase migrations and check the local Supabase URL/key to enable shared career data.",
    error,
  );
}

function toLiveCareer(career: Career): LiveCareer {
  const name = career.name.en;
  const categoryCareers = catalogCareers.filter(
    (item) => item.category === career.category && item.slug !== career.slug,
  );

  return {
    id: career.slug,
    slug: career.slug,
    name,
    short_name: null,
    category: career.category,
    sub_category: null,
    sector: career.category === "government" ? "government" : "both",
    emoji: career.emoji,
    hero_image_url: null,
    tagline: career.tagline.en,
    description: career.description.en,
    daily_responsibilities: [],
    work_environment: null,
    physical_requirement: null,
    work_life_balance: null,
    remote_friendly: false,
    women_friendly: true,
    future_proof: career.growth !== "Steady",
    ai_automation_risk: "medium",
    demand_score:
      career.demand === "Very High" ? 90 : career.demand === "High" ? 80 : 65,
    min_education: "Graduate",
    required_subjects: [],
    required_skills: career.skills,
    tags: [career.category, ...career.skills],
    qualifications: [],
    courses: career.courses,
    certifications: [],
    entrance_exams: [],
    eligibility: null,
    top_colleges: { government: [], private: [] },
    scholarships: [],
    fees_inr: null,
    duration: null,
    roadmap: career.path.map((title, index) => ({
      title,
      when: `Step ${index + 1}`,
    })),
    salary: { entry: career.salaryINR },
    promotion_path: career.path,
    recruiters: { government: [], private: [] },
    faqs: [],
    related_slugs: categoryCareers.slice(0, 4).map((item) => item.slug),
    videos: [],
    books: [],
    news_url: null,
    seo_title: `${name} career guide in India`,
    seo_description: career.tagline.en,
    is_active: true,
    is_featured: false,
    updated_at: careerCatalogUpdatedAt,
  };
}

const builtInCareers = catalogCareers.map(toLiveCareer);

function getBuiltInCategories() {
  return Array.from(
    new Set(builtInCareers.map((career) => career.category)),
  ).sort();
}

function searchBuiltInCareers(
  filters: CareerFilters,
  page: number,
  pageSize: number,
): CareerSearchResult {
  const search = filters.q?.trim().toLocaleLowerCase();
  let rows = builtInCareers.filter((career) => {
    if (
      filters.category &&
      filters.category !== "all" &&
      career.category !== filters.category
    ) {
      return false;
    }
    if (
      filters.sector &&
      filters.sector !== "all" &&
      career.sector !== filters.sector
    ) {
      return false;
    }
    if (
      filters.minEducation &&
      filters.minEducation !== "all" &&
      career.min_education !== filters.minEducation
    ) {
      return false;
    }
    if (filters.remote && !career.remote_friendly) return false;
    if (filters.womenFriendly && !career.women_friendly) return false;
    if (filters.futureProof && !career.future_proof) return false;
    if (filters.aiSafe && career.ai_automation_risk !== "low") return false;
    if (filters.minDemand && career.demand_score < filters.minDemand) {
      return false;
    }

    if (search) {
      const searchableText = [
        career.name,
        career.short_name,
        career.tagline,
        career.description,
        ...career.required_skills,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase();
      if (!searchableText.includes(search)) return false;
    }

    return true;
  });

  if (filters.sort === "name") {
    rows = [...rows].sort((a, b) => a.name.localeCompare(b.name));
  } else if (filters.sort !== "recent") {
    rows = [...rows].sort((a, b) => b.demand_score - a.demand_score);
  }

  const total = rows.length;
  const from = (page - 1) * pageSize;
  return { rows: rows.slice(from, from + pageSize), total, source: "local" };
}

export async function fetchCareers(
  filters: CareerFilters = {},
  page = 1,
  pageSize = 24,
): Promise<CareerSearchResult> {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  try {
    let q = supabase
      .from("careers_live")
      .select("*", { count: "exact" })
      .eq("is_active", true);

    if (filters.category && filters.category !== "all")
      q = q.eq("category", filters.category);
    if (filters.sector && filters.sector !== "all")
      q = q.eq("sector", filters.sector);
    if (filters.minEducation && filters.minEducation !== "all")
      q = q.eq("min_education", filters.minEducation);
    if (filters.remote) q = q.eq("remote_friendly", true);
    if (filters.womenFriendly) q = q.eq("women_friendly", true);
    if (filters.futureProof) q = q.eq("future_proof", true);
    if (filters.aiSafe) q = q.eq("ai_automation_risk", "low");
    if (filters.minDemand) q = q.gte("demand_score", filters.minDemand);
    if (filters.q?.trim()) {
      const s = filters.q.trim();
      q = q.or(
        `name.ilike.%${s}%,short_name.ilike.%${s}%,tagline.ilike.%${s}%,description.ilike.%${s}%`,
      );
    }

    switch (filters.sort) {
      case "name":
        q = q.order("name", { ascending: true });
        break;
      case "recent":
        q = q.order("updated_at", { ascending: false });
        break;
      default:
        q = q.order("demand_score", { ascending: false });
    }

    const { data, count, error } = await runCareerRequest(q.range(from, to));
    if (error) {
      reportCareerDatabaseIssue(error);
      return searchBuiltInCareers(filters, page, pageSize);
    }

    if ((count ?? 0) === 0) {
      const { count: activeCount, error: countError } = await runCareerRequest(
        supabase
          .from("careers_live")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true),
      );

      if (countError) {
        reportCareerDatabaseIssue(countError);
        return searchBuiltInCareers(filters, page, pageSize);
      }
      if ((activeCount ?? 0) === 0) {
        reportCareerDatabaseIssue(new Error("No active careers are seeded."));
        return searchBuiltInCareers(filters, page, pageSize);
      }
    }

    return {
      rows: (data ?? []) as LiveCareer[],
      total: count ?? 0,
      source: "database",
    };
  } catch (error) {
    reportCareerDatabaseIssue(error);
    return searchBuiltInCareers(filters, page, pageSize);
  }
}

export async function fetchCareerBySlug(
  slug: string,
): Promise<LiveCareer | null> {
  try {
    const { data, error } = await runCareerRequest(
      supabase
        .from("careers_live")
        .select("*")
        .eq("slug", slug)
        .eq("is_active", true)
        .limit(1),
    );
    if (error) {
      reportCareerDatabaseIssue(error);
      return builtInCareers.find((career) => career.slug === slug) ?? null;
    }
    return (
      (data?.[0] as LiveCareer | undefined) ??
      builtInCareers.find((career) => career.slug === slug) ??
      null
    );
  } catch (error) {
    reportCareerDatabaseIssue(error);
    return builtInCareers.find((career) => career.slug === slug) ?? null;
  }
}

export async function fetchCareersBySlugs(
  slugs: string[],
): Promise<LiveCareer[]> {
  if (slugs.length === 0) return [];
  try {
    const { data, error } = await runCareerRequest(
      supabase
        .from("careers_live")
        .select("*")
        .in("slug", slugs)
        .eq("is_active", true),
    );
    if (error) {
      reportCareerDatabaseIssue(error);
      return builtInCareers.filter((career) => slugs.includes(career.slug));
    }

    const rows = (data ?? []) as LiveCareer[];
    const foundSlugs = new Set(rows.map((career) => career.slug));
    return [
      ...rows,
      ...builtInCareers.filter(
        (career) => slugs.includes(career.slug) && !foundSlugs.has(career.slug),
      ),
    ];
  } catch (error) {
    reportCareerDatabaseIssue(error);
    return builtInCareers.filter((career) => slugs.includes(career.slug));
  }
}

export async function fetchCategories(): Promise<string[]> {
  try {
    const { data, error } = await runCareerRequest(
      supabase.from("careers_live").select("category").eq("is_active", true),
    );
    if (error) {
      reportCareerDatabaseIssue(error);
      return getBuiltInCategories();
    }

    if (!data?.length) {
      const { count, error: countError } = await runCareerRequest(
        supabase
          .from("careers_live")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true),
      );
      if (countError) {
        reportCareerDatabaseIssue(countError);
        return getBuiltInCategories();
      }
      if ((count ?? 0) === 0) {
        reportCareerDatabaseIssue(new Error("No active careers are seeded."));
        return getBuiltInCategories();
      }
    }

    return Array.from(
      new Set((data ?? []).map((row) => row.category as string)),
    ).sort();
  } catch (error) {
    reportCareerDatabaseIssue(error);
    return getBuiltInCategories();
  }
}

export const EDUCATION_LEVELS = [
  "10th",
  "12th",
  "ITI",
  "Diploma",
  "Graduate",
  "PostGraduate",
] as const;
export const SECTORS = ["government", "private", "both"] as const;
export const AI_RISK = ["low", "medium", "high"] as const;
