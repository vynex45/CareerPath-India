import { matchesSelectedState, type ReservationCategory } from "./india";
import { LOCAL_SCHOLARSHIPS } from "./scholarships";
import { LOCAL_GOVT_JOBS } from "./govt-jobs";

export type DeadlineKind = "exam" | "application" | "scholarship" | "govt-job";

export interface DeadlineItem {
  id: string;
  title: string;
  kind: DeadlineKind;
  stateScope: string[]; // ["All India"] or specific state names
  categories: ReservationCategory[] | "all";
  pwdApplicable?: boolean;
  dueDate: string; // YYYY-MM-DD
  windowStart?: string;
  conductingBody: string;
  officialUrl: string;
  lastUpdated: string;
  description: string;
  isSample?: boolean;
}

const SAMPLE_EXAM_DEADLINES: DeadlineItem[] = [
  {
    id: "deadline-jee-main-s1-2027",
    title: "JEE Main 2027 Session 1 — Exam Window (Sample)",
    kind: "exam",
    stateScope: ["All India"],
    categories: "all",
    dueDate: "2027-01-22",
    windowStart: "2027-01-22",
    conductingBody: "NTA",
    officialUrl: "https://jeemain.nta.nic.in",
    lastUpdated: "2026-12-01",
    description: "Sample Session 1 BE/B.Tech examination schedule. Verify exact admit card dates on NTA.",
    isSample: true,
  },
  {
    id: "deadline-gate-2027",
    title: "GATE 2027 Examination Window (Sample)",
    kind: "exam",
    stateScope: ["All India"],
    categories: "all",
    dueDate: "2027-02-06",
    windowStart: "2027-02-06",
    conductingBody: "IIT / IISc",
    officialUrl: "https://gate.iitm.ac.in",
    lastUpdated: "2026-12-01",
    description: "Sample GATE examination dates for M.Tech and PSU recruitment.",
    isSample: true,
  },
  {
    id: "deadline-jee-main-s2-reg-2027",
    title: "JEE Main 2027 Session 2 — Application Window (Sample)",
    kind: "application",
    stateScope: ["All India"],
    categories: "all",
    dueDate: "2027-02-25",
    windowStart: "2027-02-01",
    conductingBody: "NTA",
    officialUrl: "https://jeemain.nta.nic.in",
    lastUpdated: "2026-12-01",
    description: "Sample registration deadline for JEE Main April session.",
    isSample: true,
  },
  {
    id: "deadline-mht-cet-reg-2027",
    title: "MHT CET 2027 Online Registration Deadline (Sample)",
    kind: "application",
    stateScope: ["Maharashtra"],
    categories: "all",
    dueDate: "2027-03-05",
    windowStart: "2027-01-15",
    conductingBody: "State CET Cell, Maharashtra",
    officialUrl: "https://cetcell.mahacet.org",
    lastUpdated: "2026-12-01",
    description: "Sample Maharashtra Engineering/Pharmacy/Agriculture CET registration closing date.",
    isSample: true,
  },
  {
    id: "deadline-neet-ug-reg-2027",
    title: "NEET UG 2027 Application Form Last Date (Sample)",
    kind: "application",
    stateScope: ["All India"],
    categories: "all",
    dueDate: "2027-03-10",
    windowStart: "2027-02-07",
    conductingBody: "NTA",
    officialUrl: "https://neet.nta.nic.in",
    lastUpdated: "2026-12-01",
    description: "Sample NEET UG registration window for MBBS/BDS admissions across India.",
    isSample: true,
  },
  {
    id: "deadline-cuet-ug-reg-2027",
    title: "CUET UG 2027 Registration Deadline (Sample)",
    kind: "application",
    stateScope: ["All India"],
    categories: "all",
    dueDate: "2027-03-26",
    windowStart: "2027-02-26",
    conductingBody: "NTA",
    officialUrl: "https://cuet.nta.nic.in",
    lastUpdated: "2026-12-01",
    description: "Sample application deadline for Central University undergraduate admissions.",
    isSample: true,
  },
  {
    id: "deadline-kcet-reg-2027",
    title: "KCET (UGCET) 2027 Application Deadline (Sample)",
    kind: "application",
    stateScope: ["Karnataka"],
    categories: "all",
    dueDate: "2027-02-20",
    windowStart: "2027-01-18",
    conductingBody: "KEA Karnataka",
    officialUrl: "https://cetonline.karnataka.gov.in/kea/",
    lastUpdated: "2026-12-01",
    description: "Sample Karnataka CET registration deadline for Engineering & B.Sc Agriculture.",
    isSample: true,
  },
  {
    id: "deadline-wbjee-reg-2027",
    title: "WBJEE 2027 Application Window Closing (Sample)",
    kind: "application",
    stateScope: ["West Bengal"],
    categories: "all",
    dueDate: "2027-02-18",
    windowStart: "2027-01-20",
    conductingBody: "WBJEEB",
    officialUrl: "https://wbjeeb.nic.in",
    lastUpdated: "2026-12-01",
    description: "Sample West Bengal Joint Entrance Examination registration closing date.",
    isSample: true,
  },
  {
    id: "deadline-tnea-2027",
    title: "TNEA 2027 Engineering Counselling Registration (Sample)",
    kind: "application",
    stateScope: ["Tamil Nadu"],
    categories: "all",
    dueDate: "2027-05-30",
    windowStart: "2027-05-01",
    conductingBody: "DoTE Tamil Nadu",
    officialUrl: "https://www.tneaonline.org",
    lastUpdated: "2026-12-01",
    description: "Sample Tamil Nadu Engineering Admissions online counselling registration window.",
    isSample: true,
  },
  {
    id: "deadline-upsc-cse-2027",
    title: "UPSC Civil Services (Prelims) 2027 Exam Date (Sample)",
    kind: "exam",
    stateScope: ["All India"],
    categories: "all",
    dueDate: "2027-05-23",
    conductingBody: "UPSC",
    officialUrl: "https://upsc.gov.in",
    lastUpdated: "2026-12-01",
    description: "Sample UPSC CSE Prelims date. Verify official annual calendar on upsc.gov.in.",
    isSample: true,
  },
];

export function getAllDeadlines(todayIso: string = new Date().toISOString().slice(0, 10)): DeadlineItem[] {
  const scholarshipDeadlines: DeadlineItem[] = LOCAL_SCHOLARSHIPS.filter(
    (s) => s.deadline && s.deadline >= todayIso,
  ).map((s) => ({
    id: `sch-${s.slug}`,
    title: s.name,
    kind: "scholarship",
    stateScope: [s.state || "All India"],
    categories: s.eligibleCategories ?? "all",
    pwdApplicable: s.pwdEligible,
    dueDate: s.deadline!,
    conductingBody: s.provider,
    officialUrl: s.sourceUrl || s.apply_url,
    lastUpdated: s.lastUpdated || "2026-12-01",
    description: s.description,
    isSample: s.isSample,
  }));

  const govtJobDeadlines: DeadlineItem[] = LOCAL_GOVT_JOBS.filter(
    (j) => j.last_date && j.last_date >= todayIso,
  ).map((j) => ({
    id: `job-${j.id}`,
    title: `${j.title} — Last Date`,
    kind: "govt-job",
    stateScope: [j.location || "Pan-India"],
    categories: "all",
    dueDate: j.last_date!,
    conductingBody: j.organization,
    officialUrl: j.apply_url || "https://upsc.gov.in",
    lastUpdated: j.notification_date || "2026-12-01",
    description: j.description || "Government recruitment deadline.",
    isSample: false,
  }));

  const examDeadlines = SAMPLE_EXAM_DEADLINES.filter((d) => d.dueDate >= todayIso);

  return [...examDeadlines, ...scholarshipDeadlines, ...govtJobDeadlines].sort((a, b) =>
    a.dueDate.localeCompare(b.dueDate),
  );
}

export function filterDeadlines(
  items: DeadlineItem[],
  filters: {
    stateSlug?: string;
    category?: ReservationCategory;
    pwd?: boolean;
    kind?: DeadlineKind | "all";
    q?: string;
  },
): DeadlineItem[] {
  const q = (filters.q || "").trim().toLowerCase();
  const stateSlug = filters.stateSlug || "all";

  return items.filter((item) => {
    if (filters.kind && filters.kind !== "all" && item.kind !== filters.kind) {
      return false;
    }
    if (!matchesSelectedState(item.stateScope, stateSlug, { includeAllIndia: true })) {
      return false;
    }
    if (
      filters.category &&
      item.categories !== "all" &&
      !item.categories.includes(filters.category)
    ) {
      return false;
    }
    if (item.pwdApplicable && filters.pwd === false) {
      // Keep visible unless user explicitly filtered, or allow? Let's keep visible if category matches unless strictly PwD-only
    }
    if (q) {
      return (
        item.title.toLowerCase().includes(q) ||
        item.conductingBody.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    }
    return true;
  });
}
