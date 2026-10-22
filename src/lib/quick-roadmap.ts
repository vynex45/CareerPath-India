import { careers } from "@/data/careers";
import { colleges } from "@/data/colleges";
import type { RoadmapData } from "@/lib/ai/career.functions";

export type RoadmapProfile = {
  currentClass?: string;
  favoriteSubjects?: string;
  weakSubjects?: string;
  interests?: string;
  skills?: string;
  goals?: string;
};

function streamFor(category: string) {
  switch (category) {
    case "medical":
      return {
        best: "Science with Biology (PCB)",
        alternative: "Science with Mathematics for health technology paths",
      };
    case "engineering":
      return {
        best: "Science with Mathematics (PCM)",
        alternative: "A diploma or BCA route, depending on the role",
      };
    case "commerce":
      return {
        best: "Commerce, with Mathematics if it fits your strengths",
        alternative: "Humanities or Science followed by a relevant degree",
      };
    case "government":
      return {
        best: "Any stream that supports your target exam and degree",
        alternative: "Humanities for strong preparation in polity and history",
      };
    case "creative":
      return {
        best: "Humanities or a stream aligned with your design interests",
        alternative: "Commerce or Science with a strong creative portfolio",
      };
    case "business":
      return {
        best: "Commerce or Mathematics with business-focused electives",
        alternative: "Any stream followed by a suitable business degree",
      };
    case "science":
      return {
        best: "Science with Mathematics or Biology for your specialization",
        alternative: "A related interdisciplinary degree after Class 12",
      };
    case "law":
      return {
        best: "Any stream; Humanities can build useful reading and writing skills",
        alternative: "Commerce or Science followed by an integrated law degree",
      };
    default:
      return {
        best: "Choose a stream that matches the career's required subjects",
        alternative: "Compare related courses before deciding",
      };
  }
}

function entranceExamsFor(category: string) {
  switch (category) {
    case "engineering":
      return ["JEE Main", "Relevant state CET", "Check college-specific exams"];
    case "medical":
      return [
        "NEET-UG for medicine",
        "CUET for selected allied-health degrees",
        "Check current eligibility rules",
      ];
    case "commerce":
      return [
        "CUET-UG",
        "CA Foundation if pursuing CA",
        "IPMAT for selected integrated management programs",
      ];
    case "government":
      return [
        "UPSC or State PSC for civil services",
        "SSC exams for eligible roles",
        "Check the exact exam notification",
      ];
    case "creative":
      return [
        "NID DAT for design programs",
        "UCEED for selected design programs",
        "NIFT entrance for fashion programs",
      ];
    case "business":
      return [
        "CUET-UG",
        "IPMAT for selected integrated programs",
        "CAT after graduation for MBA programs",
      ];
    case "science":
      return [
        "CUET-UG",
        "IISER Aptitude Test for eligible programs",
        "NEST for selected research programs",
      ];
    case "law":
      return ["CLAT", "AILET", "Relevant state law entrance exam"];
    default:
      return [
        "Check entrance requirements for your target course",
        "Review official exam notifications",
        "Track application deadlines",
      ];
  }
}

export function createQuickRoadmap(
  careerName: string,
  profile: RoadmapProfile,
): RoadmapData {
  const normalizedName = careerName.trim().toLocaleLowerCase();
  const career = careers.find(
    (item) =>
      item.slug.toLocaleLowerCase() === normalizedName ||
      item.name.en.toLocaleLowerCase() === normalizedName,
  );
  const name = career?.name.en ?? careerName;
  const skills = career?.skills ?? [
    "Communication",
    "Problem solving",
    "Role-specific technical skills",
  ];
  const courses = career?.courses ?? [
    `A recognized degree or diploma related to ${name}`,
    "Relevant online foundation courses",
  ];
  const category = career?.category ?? "general";
  const stream = streamFor(category);
  const relevantColleges = career
    ? colleges
        .filter((college) =>
          career.courses.some((course) =>
            college.courses.some(
              (collegeCourse) =>
                collegeCourse.toLocaleLowerCase() ===
                course.toLocaleLowerCase(),
            ),
          ),
        )
        .sort((a, b) => (a.nirfRank ?? 999) - (b.nirfRank ?? 999))
        .slice(0, 5)
        .map((college) => `${college.name.en} — ${college.city}`)
    : [];
  const weakSubjects = profile.weakSubjects?.trim();
  const interests = profile.interests?.trim();
  const strengths = [
    interests
      ? `Clear interest in ${interests}`
      : "Interest in exploring this career path",
    profile.favoriteSubjects?.trim()
      ? `Enjoys ${profile.favoriteSubjects.trim()}`
      : "Willingness to learn new skills",
    profile.skills?.trim()
      ? `Existing strengths: ${profile.skills.trim()}`
      : "Can build practical experience through projects",
  ];
  const stage = profile.currentClass?.trim() || "your current class";
  const firstSkill = skills[0] ?? "core concepts";
  const secondSkill = skills[1] ?? firstSkill;

  return {
    currentStatus: {
      strengths,
      weaknesses: [
        weakSubjects
          ? `Give extra practice time to ${weakSubjects}.`
          : "No weak subjects were reported; review your progress each term.",
        "Your exact eligibility and experience still need to be checked against course requirements.",
      ],
      improvementAreas: skills
        .slice(0, 4)
        .map((skill) => `Build ${skill} through regular practice.`),
    },
    stream: {
      best: stream.best,
      alternative: stream.alternative,
      reasoning: `This recommendation is based on the built-in ${category} career guide. Check current course eligibility before choosing a stream.`,
    },
    school: {
      class10: [
        `At ${stage}, strengthen English, mathematics, and your required subjects.`,
        `Explore ${name} through beginner projects, talks, or job-shadowing.`,
        "Compare stream choices with official course prerequisites.",
      ],
      class11: [
        `Choose ${stream.best.toLocaleLowerCase()} if it matches your eligibility and strengths.`,
        `Build foundations in ${firstSkill} and ${secondSkill}.`,
        "Start a steady study plan for relevant entrance exams.",
      ],
      class12: [
        "Prioritize board subjects required by your target courses.",
        "Complete entrance applications and track official deadlines.",
        `Create one project or portfolio piece related to ${name}.`,
      ],
    },
    entranceExams: {
      recommended: entranceExamsFor(category),
      strategy: [
        "Confirm eligibility, syllabus, dates, and fees on each official exam website.",
        "Use timed practice papers and review mistakes every week.",
        "Keep a backup course and exam option with a separate deadline tracker.",
      ],
    },
    college: {
      degrees: courses.slice(0, 5),
      topColleges:
        relevantColleges.length > 0
          ? relevantColleges
          : [
              "Shortlist accredited colleges that offer the chosen course.",
              "Compare current NIRF data, fees, placements, and location.",
              "Confirm course recognition and eligibility before applying.",
            ],
    },
    skills: {
      beginner: skills
        .slice(0, 3)
        .map((skill) => `Learn the foundations of ${skill}.`),
      intermediate: skills
        .slice(1, 4)
        .map((skill) => `Apply ${skill} in guided projects.`),
      advanced: skills
        .slice(-3)
        .map((skill) => `Develop advanced capability in ${skill}.`),
    },
    projects: {
      beginner: [
        `Build a small ${name} project using ${firstSkill}.`,
        "Document what you learned and what you would improve.",
        "Ask a teacher or mentor to review your work.",
      ],
      intermediate: [
        `Solve a real-world problem related to ${name}.`,
        `Use ${secondSkill} and publish a clear project write-up.`,
        "Collaborate with a peer and practice explaining your decisions.",
      ],
      advanced: [
        `Build a portfolio project that demonstrates ${name}-level work.`,
        "Contribute to a relevant competition, research project, or open-source effort.",
        "Measure the outcome and present your results professionally.",
      ],
    },
    certifications: courses.slice(0, 4),
    internships: [
      `Create two portfolio projects relevant to ${name}.`,
      "Prepare a one-page resume and a short project portfolio.",
      "Apply to verified internships, apprenticeships, or supervised placements.",
    ],
    jobs: {
      entryRoles: [
        `Intern or trainee ${name}`,
        `Junior ${name}`,
        "Related entry-level assistant role",
      ],
      midRoles: [
        `Experienced ${name}`,
        `Specialist in a ${name} subfield`,
        "Team or project lead",
      ],
      seniorRoles: [
        `Senior ${name}`,
        `Principal or lead ${name}`,
        "Department or practice head",
      ],
    },
    salaryGrowth: {
      entry:
        career?.salaryINR ??
        "Check current India salary data for this role and location.",
      mid: "Growth depends on experience, specialization, location, and employer.",
      senior:
        "Senior compensation varies widely by leadership scope and sector.",
      lead: "Use current role-specific salary surveys when planning long-term targets.",
    },
    actionPlan: {
      next30Days: [
        `Read the course and eligibility requirements for ${name}.`,
        `Practice ${firstSkill} for 30 minutes on most study days.`,
        "Speak with one teacher, counselor, or professional in this field.",
      ],
      next90Days: [
        `Finish a beginner course or unit in ${firstSkill}.`,
        `Complete and document a first ${name} project.`,
        "Create a shortlist of courses, exams, and application dates.",
      ],
      next1Year: [
        "Meet the required academic eligibility for your chosen course.",
        "Complete a portfolio project, competition, or supervised experience.",
        "Review your exam results and adjust the study plan each term.",
      ],
      next5Years: [
        `Complete a recognized qualification related to ${name}.`,
        "Build experience through internships, projects, or entry-level work.",
        "Choose a specialization and keep learning from current industry practice.",
      ],
    },
  };
}
