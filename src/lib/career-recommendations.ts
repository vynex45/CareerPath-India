import { careers } from "@/data/careers";

export type QuickMatchProfile = {
  currentClass: string;
  favoriteSubjects: string;
  weakSubjects: string;
  interests: string;
  skills: string;
  personality: string;
  goals: string;
  sectorPreference: string;
  language?: "en" | "hi" | "mr";
};

export type CareerRecommendation = {
  slug: string;
  name: string;
  matchScore: number;
  whyItMatches: string;
  requiredSkills: string[];
  futureScope: string;
  salaryRangeINR: string;
};

const stopWords = new Set([
  "and",
  "the",
  "with",
  "for",
  "from",
  "this",
  "that",
  "are",
  "you",
  "your",
  "have",
  "want",
  "into",
  "about",
  "class",
  "current",
]);

const shortTokens = new Set(["ai", "ml", "ui", "ux", "ca", "jee", "neet"]);

function tokens(value: string) {
  return (value.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter(
    (token) =>
      (token.length > 2 || shortTokens.has(token)) && !stopWords.has(token),
  );
}

function expandProfileSignals(value: string) {
  const expanded = new Set(tokens(value));
  const aliases: Array<[RegExp, string]> = [
    [
      /\b(ai|artificial intelligence)\b/i,
      "machine learning deep learning ml ai",
    ],
    [
      /\b(coding|programming|programmer|software|developer)\b/i,
      "software engineering developer python javascript coding",
    ],
    [
      /\b(math|mathematics|algebra)\b/i,
      "mathematics statistics quantitative analytics",
    ],
    [
      /\b(science|physics|chemistry|biology)\b/i,
      "science research laboratory technology",
    ],
    [
      /\b(design|creative|art|drawing|media)\b/i,
      "design graphic creative media animation",
    ],
    [
      /\b(business|entrepreneur|startup|commerce)\b/i,
      "business management startup finance marketing",
    ],
  ];

  for (const [pattern, expansion] of aliases) {
    if (pattern.test(value)) {
      for (const token of tokens(expansion)) expanded.add(token);
    }
  }

  return expanded;
}

function getMatchReason(
  language: QuickMatchProfile["language"],
  topics: string[],
) {
  const topicText = topics.slice(0, 3).join(", ");
  if (language === "hi") {
    return topicText
      ? `आपकी ${topicText} में रुचि इस करियर के काम और मुख्य कौशल से मेल खाती है।`
      : "आपकी शिक्षा और रुचियों के आधार पर यह करियर तलाशने योग्य है।";
  }
  if (language === "mr") {
    return topicText
      ? `तुमची ${topicText} मधील आवड या करिअरच्या कामाशी आणि मुख्य कौशल्यांशी जुळते.`
      : "तुमचे शिक्षण आणि आवडी लक्षात घेता हे करिअर शोधण्यासारखे आहे.";
  }
  return topicText
    ? `Your interests in ${topicText} overlap with this career's work and core skills.`
    : "This career is worth exploring based on your education level and interests.";
}

export function createQuickCareerMatches(profile: QuickMatchProfile): {
  careers: CareerRecommendation[];
} {
  const profileText = [
    profile.favoriteSubjects,
    profile.weakSubjects,
    profile.interests,
    profile.skills,
    profile.personality,
    profile.goals,
  ].join(" ");
  const directSignals = new Set(tokens(profileText));
  const expandedSignals = expandProfileSignals(profileText);

  const matches = careers.map((career) => {
    const searchableText = [
      career.name.en,
      career.tagline.en,
      career.description.en,
      career.category,
      ...career.skills,
      ...career.courses,
    ].join(" ");
    const careerTokens = new Set(tokens(searchableText));
    const directMatches = [...directSignals].filter((token) =>
      careerTokens.has(token),
    );
    const skillMatches = career.skills.filter((skill) =>
      tokens(skill).some((token) => expandedSignals.has(token)),
    );
    const titleMatches = tokens(career.name.en).filter((token) =>
      expandedSignals.has(token),
    );
    const sectorBonus =
      profile.sectorPreference === "government" &&
      career.category === "government"
        ? 8
        : profile.sectorPreference === "private" &&
            career.category !== "government"
          ? 4
          : 0;
    const demandBonus =
      career.demand === "Very High" ? 4 : career.demand === "High" ? 2 : 0;
    const score = Math.min(
      96,
      58 +
        Math.min(18, directMatches.length * 5) +
        Math.min(12, skillMatches.length * 4) +
        Math.min(10, titleMatches.length * 5) +
        sectorBonus +
        demandBonus,
    );
    const topics = [...new Set([...directMatches, ...skillMatches])];

    return {
      score,
      demand: demandBonus,
      recommendation: {
        slug: career.slug,
        name: career.name.en,
        matchScore: score,
        whyItMatches: getMatchReason(profile.language, topics),
        requiredSkills: career.skills.slice(0, 5),
        futureScope: career.scope,
        salaryRangeINR: career.salaryINR,
      } satisfies CareerRecommendation,
    };
  });

  return {
    careers: matches
      .sort(
        (a, b) =>
          b.score - a.score ||
          b.demand - a.demand ||
          a.recommendation.name.localeCompare(b.recommendation.name),
      )
      .slice(0, 5)
      .map((match) => match.recommendation),
  };
}
