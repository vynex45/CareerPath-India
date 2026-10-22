import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { callAI } from "./provider.server";

function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : text;
  const s = raw.indexOf("{");
  const e = raw.lastIndexOf("}");
  if (s === -1 || e === -1) throw new Error("Model did not return JSON");
  return JSON.parse(raw.slice(s, e + 1));
}

const RecInput = z.object({
  studentClass: z.string().optional().default(""),
  stream: z.string().optional().default(""),
  careerGoal: z.string().optional().default(""),
  language: z.enum(["en", "hi", "mr"]).optional().default("en"),
});

export const recommendExams = createServerFn({ method: "POST" })
  .validator((d: unknown) => RecInput.parse(d))
  .handler(async ({ data }) => {
    const langInstr =
      data.language === "hi"
        ? "Reply in Hindi."
        : data.language === "mr"
          ? "Reply in Marathi."
          : "Reply in English.";
    const sys = `You are an Indian entrance-exam advisor. ${langInstr} Return STRICT JSON only.`;
    const user = `Student class: ${data.studentClass || "n/a"}
Stream: ${data.stream || "n/a"}
Career goal: ${data.careerGoal || "n/a"}

Recommend the top 6 most relevant Indian entrance/competitive exams as JSON:
{
  "exams": [
    { "name": string, "category": "Engineering|Medical|Defence|Government|Banking|Railway|Law|Design|Commerce|Scholarship|Other",
      "whyRelevant": "1-2 sentences",
      "eligibility": "short",
      "typicalMonth": "month name when notification/exam happens",
      "priority": "High|Medium|Low" }
  ]
}`;
    const content = await callAI(
      [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
      true,
    );
    return extractJson(content) as {
      exams: Array<{
        name: string;
        category: string;
        whyRelevant: string;
        eligibility: string;
        typicalMonth: string;
        priority: string;
      }>;
    };
  });

const RoadmapInput = z.object({
  careerGoal: z.string().min(1),
  language: z.enum(["en", "hi", "mr"]).optional().default("en"),
});

export const examRoadmap = createServerFn({ method: "POST" })
  .validator((d: unknown) => RoadmapInput.parse(d))
  .handler(async ({ data }) => {
    const langInstr =
      data.language === "hi"
        ? "Reply in Hindi."
        : data.language === "mr"
          ? "Reply in Marathi."
          : "Reply in English.";
    const sys = `You build Indian exam roadmaps. ${langInstr} Return STRICT JSON.`;
    const user = `Career: ${data.careerGoal}
Return: { "steps": [ { "label": string, "note": "1 short line" } ] }
5-7 sequential steps from exams → admission → job.`;
    const content = await callAI(
      [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
      true,
    );
    return extractJson(content) as {
      steps: Array<{ label: string; note: string }>;
    };
  });

const ChatInput = z.object({
  messages: z
    .array(
      z.object({ role: z.enum(["user", "assistant"]), content: z.string() }),
    )
    .min(1),
  language: z.enum(["en", "hi", "mr"]).optional().default("en"),
  context: z
    .object({
      studentClass: z.string().optional(),
      stream: z.string().optional(),
      careerGoal: z.string().optional(),
    })
    .optional(),
});

export const examChat = createServerFn({ method: "POST" })
  .validator((d: unknown) => ChatInput.parse(d))
  .handler(async ({ data }) => {
    const langInstr =
      data.language === "hi"
        ? "Reply in Hindi."
        : data.language === "mr"
          ? "Reply in Marathi."
          : "Reply in English.";
    const ctx = data.context
      ? `Student context — class: ${data.context.studentClass || "n/a"}, stream: ${data.context.stream || "n/a"}, goal: ${data.context.careerGoal || "n/a"}.`
      : "";
    const sys = `You are an expert Indian entrance-exam assistant covering UPSC, NTA (JEE/NEET/CUET), SSC, IBPS, RRB, NDA/CDS, CLAT, CAT, GATE, state PSCs, NIFT, design and commerce exams. ${langInstr} Be concise. Use bullet points. Mention typical months, eligibility, and next steps. ${ctx}`;
    const content = await callAI([
      { role: "system", content: sys },
      ...data.messages,
    ]);
    return { reply: content };
  });
