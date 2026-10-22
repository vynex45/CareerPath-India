import { createFileRoute, Link } from "@tanstack/react-router";
import { Brain, Sparkles, Wrench } from "lucide-react";

export const Route = createFileRoute("/assessment-hub")({
  head: () => ({
    meta: [
      { title: "Skill Assessment Hub — CareerPath India" },
      {
        name: "description",
        content:
          "Aptitude, personality (RIASEC), and skill quizzes with AI-powered insights.",
      },
    ],
  }),
  component: HubPage,
});

const quizzes = [
  {
    kind: "aptitude",
    title: "Aptitude Quiz",
    desc: "Logical, quantitative, verbal, and spatial reasoning.",
    icon: Brain,
    color: "from-blue-500 to-indigo-500",
  },
  {
    kind: "riasec",
    title: "RIASEC Personality",
    desc: "Discover your Holland Code and matching career families.",
    icon: Sparkles,
    color: "from-fuchsia-500 to-pink-500",
  },
  {
    kind: "skills",
    title: "Skills Self-Assessment",
    desc: "Rate your skills; get gaps and next steps.",
    icon: Wrench,
    color: "from-emerald-500 to-teal-500",
  },
];

function HubPage() {
  return (
    <div className="container mx-auto max-w-6xl px-4 py-10">
      <div className="text-xs font-medium uppercase tracking-wider text-primary">
        Skill Assessment Hub
      </div>
      <h1 className="font-display text-3xl font-semibold md:text-4xl">
        Know yourself. Choose smarter.
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Take short AI-scored assessments and get personalized career insights.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {quizzes.map((q) => (
          <Link
            key={q.kind}
            to="/assessments/$kind"
            params={{ kind: q.kind }}
            className="group rounded-3xl border border-border/60 bg-card/60 p-6 shadow-soft backdrop-blur transition hover:-translate-y-1 hover:shadow-glow"
          >
            <span
              className={`inline-flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br ${q.color} text-white shadow-glow`}
            >
              <q.icon className="size-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold">
              {q.title}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">{q.desc}</p>
            <div className="mt-4 text-sm font-medium text-primary group-hover:underline">
              Start quiz →
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
