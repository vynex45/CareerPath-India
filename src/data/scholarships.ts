export type ScholarshipListing = {
  slug: string;
  name: string;
  provider: string;
  category: string;
  sector: "government" | "private";
  amount_inr: string | null;
  eligibility: string;
  class_level: string;
  state: string;
  deadline: string | null;
  apply_url: string;
  description: string;
};

// Offline fallback copied from the official NSP AY 2026–27 open-schemes list.
// The live database is the source of truth; confirm eligibility and dates there.
const NSP_2026_27 = "https://scholarships.gov.in/iver/All-Scholarships";
const DEADLINE = "2026-10-31";
const NSP_ELIGIBILITY =
  "Check the official 2026–27 scheme specifications for applicant eligibility.";

export const LOCAL_SCHOLARSHIPS: ScholarshipListing[] = [
  {
    slug: "aicte-pragati-degree-2026",
    name: "AICTE Pragati Scholarship for Girl Students — Technical Degree",
    provider: "AICTE · National Scholarship Portal",
    category: "Girls in technical education",
    sector: "government",
    amount_inr: null,
    eligibility: NSP_ELIGIBILITY,
    class_level: "Technical degree",
    state: "All India",
    deadline: DEADLINE,
    apply_url: NSP_2026_27,
    description: "AY 2026–27 scheme listed as open on the National Scholarship Portal.",
  },
  {
    slug: "aicte-pragati-diploma-2026",
    name: "AICTE Pragati Scholarship for Girl Students — Technical Diploma",
    provider: "AICTE · National Scholarship Portal",
    category: "Girls in technical education",
    sector: "government",
    amount_inr: null,
    eligibility: NSP_ELIGIBILITY,
    class_level: "Technical diploma",
    state: "All India",
    deadline: DEADLINE,
    apply_url: NSP_2026_27,
    description: "AY 2026–27 scheme listed as open on the National Scholarship Portal.",
  },
  {
    slug: "aicte-saksham-degree-2026",
    name: "AICTE Saksham Scholarship — Technical Degree",
    provider: "AICTE · National Scholarship Portal",
    category: "Students with disabilities",
    sector: "government",
    amount_inr: null,
    eligibility: NSP_ELIGIBILITY,
    class_level: "Technical degree",
    state: "All India",
    deadline: DEADLINE,
    apply_url: NSP_2026_27,
    description: "AY 2026–27 welfare scheme listed as open on the National Scholarship Portal.",
  },
  {
    slug: "aicte-saksham-diploma-2026",
    name: "AICTE Saksham Scholarship — Technical Diploma",
    provider: "AICTE · National Scholarship Portal",
    category: "Students with disabilities",
    sector: "government",
    amount_inr: null,
    eligibility: NSP_ELIGIBILITY,
    class_level: "Technical diploma",
    state: "All India",
    deadline: DEADLINE,
    apply_url: NSP_2026_27,
    description: "AY 2026–27 welfare scheme listed as open on the National Scholarship Portal.",
  },
  {
    slug: "ugc-postgraduate-2026",
    name: "National Scholarship for Post Graduate Studies",
    provider: "University Grants Commission · NSP",
    category: "Postgraduate",
    sector: "government",
    amount_inr: null,
    eligibility: NSP_ELIGIBILITY,
    class_level: "Postgraduate",
    state: "All India",
    deadline: DEADLINE,
    apply_url: NSP_2026_27,
    description: "UGC scheme for AY 2026–27; its application window is listed as open.",
  },
  {
    slug: "ishan-uday-2026",
    name: "Ishan Uday Special Scholarship Scheme for NER",
    provider: "University Grants Commission · NSP",
    category: "North Eastern Region",
    sector: "government",
    amount_inr: null,
    eligibility: NSP_ELIGIBILITY,
    class_level: "Undergraduate",
    state: "North Eastern Region",
    deadline: DEADLINE,
    apply_url: NSP_2026_27,
    description: "UGC scheme for students from the North Eastern Region; AY 2026–27 applications are listed as open.",
  },
  {
    slug: "nmms-2026",
    name: "National Means Cum Merit Scholarship",
    provider: "Department of School Education & Literacy · NSP",
    category: "School students",
    sector: "government",
    amount_inr: null,
    eligibility: NSP_ELIGIBILITY,
    class_level: "School",
    state: "All India",
    deadline: DEADLINE,
    apply_url: NSP_2026_27,
    description: "AY 2026–27 scheme listed as open on the National Scholarship Portal.",
  },
  {
    slug: "nsp-disability-pre-matric-2026",
    name: "Pre-Matric Scholarship for Students with Disabilities",
    provider: "Department of Empowerment of Persons with Disabilities · NSP",
    category: "Students with disabilities",
    sector: "government",
    amount_inr: null,
    eligibility: NSP_ELIGIBILITY,
    class_level: "Pre-matric",
    state: "All India",
    deadline: DEADLINE,
    apply_url: NSP_2026_27,
    description: "AY 2026–27 welfare scheme listed as open on the National Scholarship Portal.",
  },
  {
    slug: "nsp-disability-post-matric-2026",
    name: "Post-Matric Scholarship for Students with Disabilities",
    provider: "Department of Empowerment of Persons with Disabilities · NSP",
    category: "Students with disabilities",
    sector: "government",
    amount_inr: null,
    eligibility: NSP_ELIGIBILITY,
    class_level: "Post-matric",
    state: "All India",
    deadline: DEADLINE,
    apply_url: NSP_2026_27,
    description: "AY 2026–27 welfare scheme listed as open on the National Scholarship Portal.",
  },
  {
    slug: "pm-scholarship-capf-ar-2026",
    name: "Prime Minister's Scholarship Scheme for CAPFs and Assam Rifles",
    provider: "Ministry of Home Affairs · NSP",
    category: "Defence and CAPF families",
    sector: "government",
    amount_inr: null,
    eligibility: NSP_ELIGIBILITY,
    class_level: "Higher education",
    state: "All India",
    deadline: DEADLINE,
    apply_url: NSP_2026_27,
    description: "Merit-based AY 2026–27 scheme listed as open on the National Scholarship Portal.",
  },
];
