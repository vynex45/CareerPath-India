import { colleges, type College } from "@/data/colleges";

export type CollegePredictorInput = {
  exam: string;
  rank: string;
  percentile: string;
  category: string;
  state: string;
  branchPreference: string;
  budget: string;
};

export type CollegeTier = "Reach" | "Match" | "Safe";

export type CollegeSuggestion = {
  college: College;
  tier: CollegeTier;
};

const stateAliases: Record<string, string> = {
  mh: "maharashtra",
  ka: "karnataka",
  tn: "tamil nadu",
  dl: "delhi",
  rj: "rajasthan",
};

function normalize(value: string) {
  return value
    .trim()
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, " ");
}

function normalizedState(value: string) {
  const state = normalize(value);
  return stateAliases[state] ?? state;
}

function isEngineeringCollege(college: College) {
  return college.courses.some((course) =>
    /b\.?tech|b\.?e\.?|engineering/i.test(course),
  );
}

function matchesExam(college: College, exam: string, homeState: string) {
  const examName = normalize(exam);
  const cutoff = normalize(college.cutoff);
  const courses = normalize(college.courses.join(" "));
  const name = normalize(college.name.en);

  if (examName.includes("mht")) {
    const preferredState = normalizedState(homeState);
    return (
      cutoff.includes("mht cet") ||
      (isEngineeringCollege(college) &&
        (!preferredState || normalize(college.state) === preferredState))
    );
  }
  if (examName.includes("jee advanced")) {
    return college.type === "IIT" || cutoff.includes("jee advanced");
  }
  if (examName.includes("jee main")) {
    return (
      college.type !== "IIT" &&
      (cutoff.includes("jee main") || cutoff.includes("jee based"))
    );
  }
  if (examName.includes("jee")) {
    return (
      /^(iit|nit|iiit)$/.test(college.type.toLocaleLowerCase()) ||
      cutoff.includes("jee main")
    );
  }
  if (examName.includes("neet")) {
    return cutoff.includes("neet") || /mbbs|medical|nursing/.test(courses);
  }
  if (examName.includes("cuet")) {
    return cutoff.includes("cuet") || college.type === "Central";
  }
  if (examName.includes("bitsat")) {
    return cutoff.includes("bitsat") || name.includes("bits");
  }
  if (examName.includes("clat")) {
    return cutoff.includes("clat") || /law|llb/.test(courses);
  }
  if (examName.includes("cat")) {
    return cutoff.includes("cat") || courses.includes("mba");
  }
  if (examName.includes("gate")) {
    return cutoff.includes("gate") || courses.includes("m tech");
  }
  return true;
}

function matchesBranch(college: College, branchPreference: string) {
  const branch = normalize(branchPreference);
  if (!branch) return true;
  const catalogText = normalize(
    `${college.courses.join(" ")} ${college.cutoff}`,
  );
  if (catalogText.includes(branch)) return true;

  if (/cse|computer/.test(branch)) {
    return /engineering|b tech|b e/.test(catalogText);
  }
  if (/ece|electronics/.test(branch)) {
    return /engineering|b tech|b e/.test(catalogText);
  }
  if (/mechanical|civil|electrical/.test(branch)) {
    return /engineering|b tech|b e/.test(catalogText);
  }
  return false;
}

function predictedTier(
  college: College,
  input: CollegePredictorInput,
): CollegeTier {
  const cutoff = college.cutoff;
  const percentileCutoff = cutoff.match(/(\d+(?:\.\d+)?)\s*%ile/i);
  const userPercentile = Number.parseFloat(input.percentile);

  if (percentileCutoff && Number.isFinite(userPercentile)) {
    const threshold = Number(percentileCutoff[1]);
    if (userPercentile >= threshold + 2) return "Safe";
    if (userPercentile >= threshold - 2) return "Match";
    return "Reach";
  }

  const rankCutoff = cutoff.match(/(?:rank|air)\s*~?\s*([\d,]+)/i);
  const userRank = Number.parseInt(input.rank.replaceAll(",", ""), 10);
  if (rankCutoff && Number.isFinite(userRank)) {
    const threshold = Number.parseInt(rankCutoff[1].replaceAll(",", ""), 10);
    if (userRank <= threshold * 0.8) return "Safe";
    if (userRank <= threshold * 1.2) return "Match";
    return "Reach";
  }

  if (college.type === "IIT" || college.type === "AIIMS") return "Reach";
  if (college.type === "State") return "Safe";
  return "Match";
}

function annualFeeInLakhs(fees: string) {
  const amount = Number.parseFloat(fees.replace(/[^\d.]/g, ""));
  if (!Number.isFinite(amount)) return null;
  if (/\bl|lakh/i.test(fees)) return amount;
  return amount / 100_000;
}

function budgetInLakhs(budget: string) {
  const amount = Number.parseFloat(budget.replace(/[^\d.]/g, ""));
  if (!Number.isFinite(amount)) return null;
  if (/\bcr|crore/i.test(budget)) return amount * 100;
  if (/\bl|lakh/i.test(budget)) return amount;
  return amount >= 10_000 ? amount / 100_000 : amount;
}

function scoreCollege(college: College, input: CollegePredictorInput) {
  let score = 0;
  const state = normalizedState(input.state);
  const matchesState = state && normalize(college.state) === state;
  if (matchesState) score += 4;

  const branch = normalize(input.branchPreference);
  if (branch && matchesBranch(college, input.branchPreference)) score += 3;
  if (normalize(college.cutoff).includes(normalize(input.exam))) {
    score += 3;
  }

  const budget = budgetInLakhs(input.budget);
  const fee = annualFeeInLakhs(college.feesPerYearINR);
  if (budget !== null && fee !== null && fee <= budget) score += 1;

  return score;
}

export function createQuickCollegePredictions(
  input: CollegePredictorInput,
): CollegeSuggestion[] {
  const examCandidates = colleges.filter((college) =>
    matchesExam(college, input.exam, input.state),
  );
  const candidates = examCandidates.filter((college) =>
    matchesBranch(college, input.branchPreference),
  );
  const results = (candidates.length > 0 ? candidates : examCandidates)
    .map((college) => ({
      college,
      tier: predictedTier(college, input),
      score: scoreCollege(college, input),
    }))
    .sort((a, b) => {
      const tierOrder: Record<CollegeTier, number> = {
        Match: 0,
        Safe: 1,
        Reach: 2,
      };
      return (
        tierOrder[a.tier] - tierOrder[b.tier] ||
        b.score - a.score ||
        (a.college.nirfRank ?? Number.MAX_SAFE_INTEGER) -
          (b.college.nirfRank ?? Number.MAX_SAFE_INTEGER)
      );
    })
    .slice(0, 9);

  return results.map(({ college, tier }) => ({ college, tier }));
}
