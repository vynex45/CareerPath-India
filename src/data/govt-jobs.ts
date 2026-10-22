export type GovtJobListing = {
  id: string;
  slug: string;
  title: string;
  organization: string;
  category: string;
  vacancies: number | null;
  salary_range: string | null;
  qualification: string | null;
  age_limit: string | null;
  location: string | null;
  notification_date: string | null;
  last_date: string | null;
  exam_date: string | null;
  apply_url: string | null;
  description: string | null;
  tags: string[] | null;
};

export const LOCAL_GOVT_JOBS: GovtJobListing[] = [
  {
    id: "isro-iprc-tech-2026",
    slug: "isro-iprc-tech-assistant-2026",
    title: "Technical Assistant, Technician B, Cook A & Fireman A",
    organization: "ISRO Propulsion Complex (IPRC)",
    category: "Space & Technical",
    vacancies: 22,
    salary_range: "Pay Levels 2–7 (post-specific)",
    qualification: "Role-specific diploma, ITI/NTC/NAC, 10th-pass and other listed requirements; check the official notice.",
    age_limit: "18–35 years",
    location: "Mahendragiri, Tamil Nadu / All India",
    notification_date: "2026-10-01",
    last_date: "2026-10-24",
    exam_date: "Nov–Dec 2026",
    apply_url: "https://www.iprc.gov.in",
    description: "ISRO Propulsion Complex invites online applications from eligible Indian citizens for recruitment to various technical and administrative posts at Mahendragiri.",
    tags: ["ISRO", "Technical Assistant", "Diploma", "ITI", "Government Job"],
  },
  {
    id: "rgipt-co2-research-2026",
    slug: "rgipt-senior-research-associate-2026",
    title: "Senior Research Associate – CO2 Capture Project (PID 4472)",
    organization: "Rajiv Gandhi Institute of Petroleum Technology (RGIPT)",
    category: "Research",
    vacancies: 2,
    salary_range: "₹42,000/month + HRA",
    qualification: "M.Tech / M.E / Ph.D in Chemical Engineering / Energy Science or equivalent with relevant project experience.",
    age_limit: "Up to 35 years",
    location: "Jais, Amethi, Uttar Pradesh",
    notification_date: "2026-10-05",
    last_date: "2026-10-24",
    exam_date: "Interview: Nov 2026",
    apply_url: "https://www.rgipt.ac.in",
    description: "Sponsored research project recruitment under the Ministry of Petroleum and Natural Gas for CO2 capture and conversion technologies.",
    tags: ["RGIPT", "Research", "Chemical Engineering", "M.Tech", "Fellowship"],
  },
  {
    id: "ignou-admin-associate-2026",
    slug: "ignou-admin-associate-contract-2026",
    title: "Administrative Associate (Contractual)",
    organization: "Indira Gandhi National Open University (IGNOU), Regional Centre Nagpur",
    category: "Education & Administration",
    vacancies: 4,
    salary_range: "₹30,000–₹35,000/month",
    qualification: "Bachelor's degree in any discipline with working knowledge of computer applications and office management.",
    age_limit: "21–40 years",
    location: "Nagpur, Maharashtra",
    notification_date: "2026-10-08",
    last_date: "2026-10-28",
    exam_date: "Skill Test: Nov 2026",
    apply_url: "https://www.ignou.ac.in",
    description: "Administrative support and student services coordination at Regional Centre Nagpur for open and distance learning programs.",
    tags: ["IGNOU", "Administration", "Graduate", "Nagpur", "Central University"],
  },
  {
    id: "rgipt-ev-charger-2026",
    slug: "rgipt-project-associate-ev-2026",
    title: "Project Associate – EV Charger Research Project",
    organization: "Rajiv Gandhi Institute of Petroleum Technology (RGIPT)",
    category: "Research",
    vacancies: 3,
    salary_range: "₹35,000/month + HRA",
    qualification: "B.Tech / M.Tech in Electrical / Electronics Engineering with focus on power electronics or EV charging systems.",
    age_limit: "Up to 32 years",
    location: "Jais, Amethi, Uttar Pradesh",
    notification_date: "2026-10-10",
    last_date: "2026-10-29",
    exam_date: "Interview: Nov 2026",
    apply_url: "https://www.rgipt.ac.in",
    description: "R&D project on high-efficiency fast EV charging infrastructure and grid integration protocols.",
    tags: ["RGIPT", "EV", "Electrical", "Research", "Power Electronics"],
  },
  {
    id: "drdo-scientist-b-2026",
    slug: "drdo-scientist-b-rac-2026",
    title: "Scientist 'B' Recruitment through GATE Score",
    organization: "Defence Research and Development Organisation (DRDO - RAC)",
    category: "Defense & Engineering",
    vacancies: 204,
    salary_range: "Pay Level 10 (₹56,100 basic + allowances)",
    qualification: "First class Bachelor's degree in Engineering or Technology in relevant discipline with valid GATE score.",
    age_limit: "Up to 28 years (Gen/EWS)",
    location: "Pan-India Laboratories",
    notification_date: "2026-10-02",
    last_date: "2026-11-05",
    exam_date: "Interviews: Dec 2026",
    apply_url: "https://rac.gov.in",
    description: "Recruitment Assessment Centre (RAC) invites applications for Scientist B positions across aeronautics, electronics, mechanical, and computer science domains.",
    tags: ["DRDO", "Scientist B", "GATE", "Defense", "Group A"],
  },
  {
    id: "barc-scientific-officer-2026",
    slug: "barc-scientific-officer-ocess-2026",
    title: "Scientific Officer (Group A) — OCES / DGFS Schemes",
    organization: "Bhabha Atomic Research Centre (BARC)",
    category: "Atomic Energy & Research",
    vacancies: 150,
    salary_range: "Pay Level 10 (₹56,100 basic + DA + allowances)",
    qualification: "B.E. / B.Tech / B.Sc (Engineering) / M.Sc in relevant scientific or engineering discipline with min 60% marks.",
    age_limit: "Up to 26 years",
    location: "Mumbai / Kalpakkam / Rawatbhata",
    notification_date: "2026-10-12",
    last_date: "2026-11-15",
    exam_date: "Online Exam: Jan 2027",
    apply_url: "https://www.barconlineexam.in",
    description: "Orientation Course for Engineering Graduates and Science Postgraduates (OCES) leading to appointment as Scientific Officer C.",
    tags: ["BARC", "DAE", "Nuclear Energy", "Group A", "Engineering"],
  },
];
