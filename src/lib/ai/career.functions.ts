import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { callAI } from "./provider.server";

const ProfileSchema = z.object({
  currentClass: z.string().min(1),
  marksPercentage: z.string().optional().default(""),
  favoriteSubjects: z.string().optional().default(""),
  weakSubjects: z.string().optional().default(""),
  interests: z.string().optional().default(""),
  skills: z.string().optional().default(""),
  personality: z.string().optional().default(""),
  goals: z.string().optional().default(""),
  language: z.enum(["en", "hi", "mr"]).optional().default("en"),
  age: z.string().optional().default(""),
  city: z.string().optional().default(""),
  state: z.string().optional().default(""),
  budget: z.string().optional().default(""),
  familyIncome: z.string().optional().default(""),
  preferredWorkStyle: z.string().optional().default(""),
  sectorPreference: z
    .enum(["government", "private", "either", ""])
    .optional()
    .default(""),
});
export type StudentProfile = z.infer<typeof ProfileSchema>;

function profileBlock(p: StudentProfile) {
  return `Student profile:
- Current class: ${p.currentClass}
- Marks: ${p.marksPercentage || "n/a"}
- Favorite subjects: ${p.favoriteSubjects || "n/a"}
- Weak subjects: ${p.weakSubjects || "n/a"}
- Interests: ${p.interests || "n/a"}
- Skills: ${p.skills || "n/a"}
- Personality: ${p.personality || "n/a"}
- Goals: ${p.goals || "n/a"}
- Age: ${p.age || "n/a"}
- Location: ${[p.city, p.state].filter(Boolean).join(", ") || "n/a"}
- Budget for education: ${p.budget || "n/a"}
- Family income: ${p.familyIncome || "n/a"}
- Preferred work style: ${p.preferredWorkStyle || "n/a"}
- Sector preference: ${p.sectorPreference || "either"}
- Preferred language: ${p.language}`;
}

function langInstruction(lang: string) {
  if (lang === "hi") return "Reply in Hindi (Devanagari).";
  if (lang === "mr") return "Reply in Marathi (Devanagari).";
  return "Reply in English.";
}

function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : text;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Model did not return JSON");
  return JSON.parse(raw.slice(start, end + 1));
}

export const recommendCareers = createServerFn({ method: "POST" })
  .validator((d: unknown) => ProfileSchema.parse(d))
  .handler(async ({ data }) => {
    const sys = `You are an expert Indian career counselor for students from Class 10 to graduation. ${langInstruction(data.language)} Return concise, STRICT JSON only — no prose, no markdown fences.`;
    const user = `${profileBlock(data)}

Recommend the top 5 best-fit careers as JSON with this exact shape:
{
  "careers": [
    {
      "slug": "lowercase-hyphenated",
      "name": "Career name",
      "matchScore": 0-100 integer,
      "whyItMatches": "one concise sentence tied to the profile",
      "requiredSkills": ["skill1","skill2","skill3"],
      "futureScope": "one concise sentence on demand in India",
      "salaryRangeINR": "e.g. ₹4-8 LPA entry / ₹15-40 LPA senior"
    }
  ]
}
Order by matchScore descending. Make scores realistic and varied (not all 95+). Keep every field concise.`;
    const content = await callAI(
      [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
      true,
      20_000,
    );
    return extractJson(content) as {
      careers: Array<{
        slug: string;
        name: string;
        matchScore: number;
        whyItMatches: string;
        requiredSkills: string[];
        futureScope: string;
        salaryRangeINR: string;
      }>;
    };
  });

const RoadmapInput = ProfileSchema.extend({ careerName: z.string().min(1) });

export const generateRoadmap = createServerFn({ method: "POST" })
  .validator((d: unknown) => RoadmapInput.parse(d))
  .handler(async ({ data }) => {
    const sys = `You are an expert Indian career counselor. ${langInstruction(data.language)} Return STRICT JSON only.`;
    const user = `${profileBlock(data)}

Target career: ${data.careerName}

Generate a complete personalized roadmap as JSON:
{
  "currentStatus": { "strengths": [string], "weaknesses": [string], "improvementAreas": [string] },
  "stream": { "best": string, "alternative": string, "reasoning": string },
  "school": { "class10": [string], "class11": [string], "class12": [string] },
  "entranceExams": { "recommended": [string], "strategy": [string] },
  "college": { "degrees": [string], "topColleges": [string] },
  "skills": { "beginner": [string], "intermediate": [string], "advanced": [string] },
  "projects": { "beginner": [string], "intermediate": [string], "advanced": [string] },
  "certifications": [string],
  "internships": [string],
  "jobs": { "entryRoles": [string], "midRoles": [string], "seniorRoles": [string] },
  "salaryGrowth": { "entry": string, "mid": string, "senior": string, "lead": string },
  "actionPlan": { "next30Days": [string], "next90Days": [string], "next1Year": [string], "next5Years": [string] }
}
Each list 3-6 concrete, India-specific items. No empty arrays.`;
    const content = await callAI(
      [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
      true,
    );
    return { roadmap: extractJson(content) as RoadmapData };
  });

const ChatInput = z.object({
  profile: ProfileSchema.partial().optional(),
  messages: z
    .array(
      z.object({ role: z.enum(["user", "assistant"]), content: z.string() }),
    )
    .min(1),
  language: z.enum(["en", "hi", "mr"]).optional().default("en"),
});

export type RoadmapData = {
  currentStatus: {
    strengths: string[];
    weaknesses: string[];
    improvementAreas: string[];
  };
  stream: { best: string; alternative: string; reasoning: string };
  school: { class10: string[]; class11: string[]; class12: string[] };
  entranceExams: { recommended: string[]; strategy: string[] };
  college: { degrees: string[]; topColleges: string[] };
  skills: { beginner: string[]; intermediate: string[]; advanced: string[] };
  projects: { beginner: string[]; intermediate: string[]; advanced: string[] };
  certifications: string[];
  internships: string[];
  jobs: { entryRoles: string[]; midRoles: string[]; seniorRoles: string[] };
  salaryGrowth: { entry: string; mid: string; senior: string; lead: string };
  actionPlan: {
    next30Days: string[];
    next90Days: string[];
    next1Year: string[];
    next5Years: string[];
  };
};

export const chatReply = createServerFn({ method: "POST" })
  .validator((d: unknown) => ChatInput.parse(d))
  .handler(async ({ data }) => {
    const profileText = data.profile
      ? profileBlock({
          currentClass: data.profile.currentClass ?? "",
          marksPercentage: data.profile.marksPercentage ?? "",
          favoriteSubjects: data.profile.favoriteSubjects ?? "",
          weakSubjects: data.profile.weakSubjects ?? "",
          interests: data.profile.interests ?? "",
          skills: data.profile.skills ?? "",
          personality: data.profile.personality ?? "",
          goals: data.profile.goals ?? "",
          language: data.language,
          age: data.profile.age ?? "",
          city: data.profile.city ?? "",
          state: data.profile.state ?? "",
          budget: data.profile.budget ?? "",
          familyIncome: data.profile.familyIncome ?? "",
          preferredWorkStyle: data.profile.preferredWorkStyle ?? "",
          sectorPreference: data.profile.sectorPreference ?? "",
        })
      : "No profile provided yet.";
    const sys = `You are CareerPath AI, a warm, practical career counselor for Indian students (Class 10 to graduation). ${langInstruction(data.language)} Be concise, use bullet points where helpful, give India-specific advice (streams, exams like JEE/NEET/CUET, INR salaries). Reference the student's profile when relevant.

${profileText}`;
    const content = await callAI([
      { role: "system", content: sys },
      ...data.messages,
    ]);
    return { reply: content };
  });
