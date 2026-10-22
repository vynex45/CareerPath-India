import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { callAI, type AIMessage } from "./provider.server";

const ResumeInput = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  email: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  city: z.string().optional().default(""),
  education: z.string().optional().default(""),
  skills: z.string().optional().default(""),
  experience: z.string().optional().default(""),
  projects: z.string().optional().default(""),
  achievements: z.string().optional().default(""),
  language: z.enum(["en", "hi", "mr"]).optional().default("en"),
});

export const generateResume = createServerFn({ method: "POST" })
  .validator((d: unknown) => ResumeInput.parse(d))
  .handler(async ({ data }) => {
    const lang =
      data.language === "hi"
        ? "Hindi"
        : data.language === "mr"
          ? "Marathi"
          : "English";
    const sys = `You are an expert Indian resume writer. Write in ${lang}. Return a clean, ATS-friendly resume in Markdown. Use standard sections: Summary, Skills, Experience, Projects, Education, Achievements. Use bullet points with action verbs and quantified outcomes where possible. Do NOT include a fake photo, address, or invented facts.`;
    const user = `Target role: ${data.role}
Name: ${data.name}
Contact: ${[data.email, data.phone, data.city].filter(Boolean).join(" · ")}
Education: ${data.education || "n/a"}
Skills: ${data.skills || "n/a"}
Experience/Internships: ${data.experience || "n/a"}
Projects: ${data.projects || "n/a"}
Achievements: ${data.achievements || "n/a"}

Also, at the very end, add a short "ATS Score & Tips" section: an integer 0-100 score based on completeness and role-fit, and 3-5 concrete improvement tips.`;
    const md = await callAI([
      { role: "system", content: sys },
      { role: "user", content: user },
    ]);
    return { markdown: md };
  });

const InterviewInput = z.object({
  role: z.string().min(1),
  type: z.enum(["hr", "technical", "coding"]).default("hr"),
  history: z
    .array(
      z.object({ role: z.enum(["user", "assistant"]), content: z.string() }),
    )
    .default([]),
  language: z.enum(["en", "hi", "mr"]).optional().default("en"),
});

export const interviewTurn = createServerFn({ method: "POST" })
  .validator((d: unknown) => InterviewInput.parse(d))
  .handler(async ({ data }) => {
    const lang =
      data.language === "hi"
        ? "Hindi"
        : data.language === "mr"
          ? "Marathi"
          : "English";
    const typeLabel =
      data.type === "coding"
        ? "coding interviewer for Indian tech companies (DSA, problem solving)"
        : data.type === "technical"
          ? "technical interviewer"
          : "HR interviewer";
    const sys = `You are an ${typeLabel} for the role: ${data.role}. Reply in ${lang}. Ask ONE clear question at a time. After the candidate answers, briefly (2-3 lines) evaluate their answer with a score /10, one strength, one improvement, then ask the next question. Start with an easy question if history is empty.`;
    const messages: AIMessage[] =
      data.history.length === 0
        ? [
            { role: "system", content: sys },
            { role: "user", content: "Start the interview." },
          ]
        : [{ role: "system", content: sys }, ...data.history];
    const reply = await callAI(messages);
    return { reply };
  });

// Roadmap generator — returns Markdown roadmap + suggested study tasks
const RoadmapInput = z.object({
  career: z.string().min(1),
  currentLevel: z.string().optional().default("Class 12"),
  timeframeMonths: z.number().int().optional().default(12),
  language: z.enum(["en", "hi", "mr"]).optional().default("en"),
});

export const generateRoadmap = createServerFn({ method: "POST" })
  .validator((d: unknown) => RoadmapInput.parse(d))
  .handler(async ({ data }) => {
    const lang =
      data.language === "hi"
        ? "Hindi"
        : data.language === "mr"
          ? "Marathi"
          : "English";
    const sys = `You are an expert Indian career coach. Reply in ${lang}. Return a detailed Markdown roadmap with phases (Foundations, Skill Building, Projects, Applications). At the very end, output a code block with language "json" containing an array of 6-10 concrete weekly study tasks in the shape [{"title":"...","week":1,"hours":5}].`;
    const user = `Career goal: ${data.career}. Current level: ${data.currentLevel}. Timeframe: ${data.timeframeMonths} months. Give India-specific colleges, exams, and free/paid resources.`;
    const md = await callAI([
      { role: "system", content: sys },
      { role: "user", content: user },
    ]);
    // Extract JSON tasks block if present
    let tasks: Array<{ title: string; week: number; hours: number }> = [];
    const m = md.match(/```json\s*([\s\S]*?)```/i);
    if (m) {
      try {
        const parsed = JSON.parse(m[1]);
        if (Array.isArray(parsed)) tasks = parsed.slice(0, 20);
      } catch {
        /* ignore */
      }
    }
    return { markdown: md, tasks };
  });

// College predictor — AI-driven suggestions from rank/percentile & prefs
const PredictInput = z.object({
  exam: z.string().min(1),
  rank: z.string().optional().default(""),
  percentile: z.string().optional().default(""),
  category: z.string().optional().default("General"),
  state: z.string().optional().default(""),
  branchPreference: z.string().optional().default(""),
  budget: z.string().optional().default(""),
});

export const collegePredict = createServerFn({ method: "POST" })
  .validator((d: unknown) => PredictInput.parse(d))
  .handler(async ({ data }) => {
    const sys = `You are an Indian college admissions guide. Give concise, cautious guidance in Markdown with Reach, Match, and Safe sections and up to 3 colleges per section. Include a short reason and remind the user to verify current official cutoffs. Do not claim guaranteed admission.`;
    const user = `Exam: ${data.exam}
Rank: ${data.rank || "n/a"}
Percentile: ${data.percentile || "n/a"}
Category: ${data.category}
Home state: ${data.state}
Preferred branch: ${data.branchPreference}
Budget: ${data.budget}`;
    const md = await callAI(
      [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
      false,
      12_000,
    );
    return { markdown: md };
  });

// Assessment scoring — takes a kind + answers array, returns score & insights
const AssessInput = z.object({
  kind: z.enum(["aptitude", "riasec", "skills"]),
  answers: z.array(z.object({ q: z.string(), a: z.string() })).min(1),
});

export const scoreAssessment = createServerFn({ method: "POST" })
  .validator((d: unknown) => AssessInput.parse(d))
  .handler(async ({ data }) => {
    const kindLabel =
      data.kind === "riasec"
        ? "RIASEC personality/interest assessment (Realistic, Investigative, Artistic, Social, Enterprising, Conventional)"
        : data.kind === "aptitude"
          ? "aptitude assessment (logical, quantitative, verbal, spatial)"
          : "skills self-assessment";
    const sys = `You are an Indian career psychologist analyzing a ${kindLabel}. Return a strict JSON object: {"score":0-100,"summary":"...","strengths":["..."],"improvements":["..."],"recommended_careers":["..."]}. No prose outside JSON.`;
    const user = data.answers
      .map((x, i) => `Q${i + 1}. ${x.q}\nA: ${x.a}`)
      .join("\n\n");
    const raw = await callAI([
      { role: "system", content: sys },
      { role: "user", content: user },
    ]);
    type Result = {
      score: number;
      summary: string;
      strengths: string[];
      improvements: string[];
      recommended_careers: string[];
    };
    let parsed: Result = {
      score: 60,
      summary: "",
      strengths: [],
      improvements: [],
      recommended_careers: [],
    };
    try {
      const jsonStr = raw.match(/\{[\s\S]*\}/)?.[0] ?? raw;
      const j = JSON.parse(jsonStr) as Partial<Result>;
      parsed = {
        score: Number(j.score ?? 60),
        summary: String(j.summary ?? ""),
        strengths: Array.isArray(j.strengths) ? j.strengths.map(String) : [],
        improvements: Array.isArray(j.improvements)
          ? j.improvements.map(String)
          : [],
        recommended_careers: Array.isArray(j.recommended_careers)
          ? j.recommended_careers.map(String)
          : [],
      };
    } catch {
      parsed.summary = raw.slice(0, 400);
    }
    return parsed;
  });
