import { createFileRoute, useParams, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { scoreAssessment } from "@/lib/ai/tools.functions";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/assessments/$kind")({
  head: () => ({
    meta: [
      { title: "Assessment — CareerPath India" },
      {
        name: "description",
        content: "AI-scored aptitude, personality, and skills quiz.",
      },
    ],
  }),
  component: AssessmentPage,
});

type Q = { q: string; options?: string[] };

const BANKS: Record<string, Q[]> = {
  aptitude: [
    {
      q: "If 3 pens cost ₹45, how much do 8 pens cost?",
      options: ["₹100", "₹120", "₹135", "₹150"],
    },
    {
      q: "Find the next number: 2, 6, 12, 20, ?",
      options: ["24", "28", "30", "32"],
    },
    {
      q: "Which word is closest in meaning to 'concise'?",
      options: ["Vague", "Brief", "Endless", "Complex"],
    },
    { q: "A cube has how many edges?", options: ["6", "8", "10", "12"] },
    {
      q: "If EAST is coded as 5119, how is WEST coded?",
      options: ["235919", "23519", "2351920", "231519"],
    },
    {
      q: "Which is the odd one out?",
      options: ["Triangle", "Square", "Circle", "Rectangle"],
    },
  ],
  riasec: [
    {
      q: "I enjoy building or fixing things with my hands.",
      options: [
        "Strongly disagree",
        "Disagree",
        "Neutral",
        "Agree",
        "Strongly agree",
      ],
    },
    {
      q: "I like solving abstract puzzles and doing research.",
      options: [
        "Strongly disagree",
        "Disagree",
        "Neutral",
        "Agree",
        "Strongly agree",
      ],
    },
    {
      q: "I express myself through art, writing, or music.",
      options: [
        "Strongly disagree",
        "Disagree",
        "Neutral",
        "Agree",
        "Strongly agree",
      ],
    },
    {
      q: "I enjoy helping and teaching people.",
      options: [
        "Strongly disagree",
        "Disagree",
        "Neutral",
        "Agree",
        "Strongly agree",
      ],
    },
    {
      q: "I like leading teams and persuading others.",
      options: [
        "Strongly disagree",
        "Disagree",
        "Neutral",
        "Agree",
        "Strongly agree",
      ],
    },
    {
      q: "I prefer structured tasks with clear rules.",
      options: [
        "Strongly disagree",
        "Disagree",
        "Neutral",
        "Agree",
        "Strongly agree",
      ],
    },
  ],
  skills: [
    {
      q: "Rate your English communication (1-5)",
      options: ["1", "2", "3", "4", "5"],
    },
    {
      q: "Rate your problem-solving ability (1-5)",
      options: ["1", "2", "3", "4", "5"],
    },
    {
      q: "Rate your coding/technical skills (1-5)",
      options: ["1", "2", "3", "4", "5"],
    },
    {
      q: "Rate your leadership skills (1-5)",
      options: ["1", "2", "3", "4", "5"],
    },
    { q: "Rate your creativity (1-5)", options: ["1", "2", "3", "4", "5"] },
    {
      q: "Rate your discipline & time management (1-5)",
      options: ["1", "2", "3", "4", "5"],
    },
  ],
};

type Insight = {
  score: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  recommended_careers: string[];
};

function AssessmentPage() {
  const { kind } = useParams({ from: "/assessments/$kind" });
  const bank = useMemo(() => BANKS[kind] ?? [], [kind]);
  const kindLabel =
    kind === "riasec"
      ? "RIASEC Personality"
      : kind === "aptitude"
        ? "Aptitude"
        : "Skills";
  const score = useServerFn(scoreAssessment);
  const { user } = useAuth();
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<Insight | null>(null);
  const [loading, setLoading] = useState(false);

  if (!bank.length) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-20 text-center">
        <p>Unknown assessment.</p>
        <Link
          to="/assessment-hub"
          className="mt-4 inline-block text-primary underline"
        >
          Back to Hub
        </Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (Object.keys(answers).length < bank.length) {
      toast.error("Please answer all questions");
      return;
    }
    setLoading(true);
    try {
      const payload = bank.map((b, i) => ({ q: b.q, a: answers[i] }));
      const r = await score({
        data: {
          kind: kind as "aptitude" | "riasec" | "skills",
          answers: payload,
        },
      });
      setResult(r);
      if (user) {
        await supabase.from("assessments").insert({
          user_id: user.id,
          kind,
          score: r.score,
          answers: JSON.parse(JSON.stringify(payload)),
          insights: JSON.parse(JSON.stringify(r)),
        });
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <div className="text-xs font-medium uppercase tracking-wider text-primary">
        {kindLabel}
      </div>
      <h1 className="font-display text-3xl font-semibold">Quick assessment</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {bank.length} questions · AI-scored · saved to your profile.
      </p>

      {!result ? (
        <form onSubmit={submit} className="mt-6 space-y-4">
          {bank.map((b, i) => (
            <div
              key={i}
              className="rounded-2xl border border-border/60 bg-card/60 p-4 shadow-soft backdrop-blur"
            >
              <div className="text-sm font-medium">
                {i + 1}. {b.q}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(b.options ?? []).map((opt) => (
                  <label
                    key={opt}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs ${answers[i] === opt ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}
                  >
                    <input
                      type="radio"
                      name={`q${i}`}
                      value={opt}
                      checked={answers[i] === opt}
                      onChange={() => setAnswers({ ...answers, [i]: opt })}
                      className="sr-only"
                    />
                    {opt}
                  </label>
                ))}
              </div>
            </div>
          ))}
          <Button
            type="submit"
            disabled={loading}
            className="w-full shadow-glow"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : null}{" "}
            Submit for AI insights
          </Button>
        </form>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="rounded-3xl border border-border/60 bg-card/60 p-6 shadow-soft backdrop-blur">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-xl font-semibold">
                Your result
              </h2>
              <div className="text-3xl font-bold text-primary">
                {result.score}
                <span className="text-sm text-muted-foreground">/100</span>
              </div>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {result.summary}
            </p>
          </div>
          {result.strengths?.length ? (
            <Panel title="Strengths" items={result.strengths} />
          ) : null}
          {result.improvements?.length ? (
            <Panel title="Areas to improve" items={result.improvements} />
          ) : null}
          {result.recommended_careers?.length ? (
            <Panel
              title="Recommended careers"
              items={result.recommended_careers}
            />
          ) : null}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setResult(null);
                setAnswers({});
              }}
            >
              Retake
            </Button>
            <Button asChild>
              <Link to="/assessment-hub">Back to Hub</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Panel({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 p-4 shadow-soft backdrop-blur">
      <h3 className="font-semibold">{title}</h3>
      <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted-foreground">
        {items.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </div>
  );
}
