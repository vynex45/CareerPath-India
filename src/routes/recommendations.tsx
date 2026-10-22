import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowRight,
  Sparkles,
  TrendingUp,
  IndianRupee,
  CheckCircle2,
} from "lucide-react";

type Career = {
  slug: string;
  name: string;
  matchScore: number;
  whyItMatches: string;
  requiredSkills: string[];
  futureScope: string;
  salaryRangeINR: string;
};

type RecommendationStatus = "pending" | "ready" | "fallback";

export const Route = createFileRoute("/recommendations")({
  head: () => ({ meta: [{ title: "Your career matches — CareerPath AI" }] }),
  component: RecommendationsPage,
});

function RecommendationsPage() {
  const [careers, setCareers] = useState<Career[] | null>(null);
  const [recommendationStatus, setRecommendationStatus] =
    useState<RecommendationStatus>("ready");

  useEffect(() => {
    function syncRecommendations() {
      const raw = sessionStorage.getItem("cp.recommendations");
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          setCareers(parsed.careers ?? []);
        } catch {
          setCareers([]);
        }
      } else {
        setCareers([]);
      }

      const status = sessionStorage.getItem("cp.recommendations.status");
      if (status === "pending" || status === "fallback" || status === "ready") {
        setRecommendationStatus(status);
      }
    }

    syncRecommendations();
    window.addEventListener("cp:recommendations-updated", syncRecommendations);
    return () =>
      window.removeEventListener(
        "cp:recommendations-updated",
        syncRecommendations,
      );
  }, []);

  if (careers === null) {
    return (
      <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">
        Loading…
      </div>
    );
  }

  if (careers.length === 0) {
    return (
      <div className="container mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold">No results yet</h1>
        <p className="mt-2 text-muted-foreground">
          Take the AI assessment to see your career matches.
        </p>
        <Button asChild className="mt-6">
          <Link to="/assessment">Start assessment</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
          <Sparkles className="size-3.5" />
          {recommendationStatus === "ready"
            ? "AI recommendations"
            : "Quick career matches"}
        </div>
        <h1 className="mt-3 font-display text-3xl font-semibold md:text-4xl">
          Your top career matches
        </h1>
        <p className="mt-2 text-muted-foreground">
          Click any career to generate a complete personalized roadmap.
        </p>
        {recommendationStatus === "pending" && (
          <p className="mt-2 text-sm text-muted-foreground" role="status">
            Your matches are ready. CareerPath is personalizing them in the
            background.
          </p>
        )}
        {recommendationStatus === "fallback" && (
          <p className="mt-2 text-sm text-muted-foreground" role="status">
            Showing quick profile matches. The personalized refresh didn’t
            finish, but you can still explore these careers.
          </p>
        )}
      </div>

      <div className="grid gap-4">
        {careers.map((c, i) => (
          <div
            key={c.slug + i}
            className="rounded-2xl border border-border/60 bg-card p-6 shadow-soft transition-all hover:-translate-y-0.5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold">{c.name}</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  {c.whyItMatches}
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary">
                  {c.matchScore}%
                </div>
                <div className="text-xs text-muted-foreground">match</div>
              </div>
            </div>
            <Progress value={c.matchScore} className="mt-3 h-1.5" />

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <CheckCircle2 className="size-3.5" /> Required skills
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {c.requiredSkills.map((s) => (
                    <Badge key={s} variant="secondary" className="font-normal">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <TrendingUp className="size-3.5" /> Future scope
                </div>
                <p className="text-sm">{c.futureScope}</p>
              </div>
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <IndianRupee className="size-3.5" /> Salary range
                </div>
                <p className="text-sm font-medium">{c.salaryRangeINR}</p>
              </div>
            </div>

            <div className="mt-5">
              <Button asChild className="shadow-glow">
                <Link
                  to="/roadmap/$career"
                  params={{ career: encodeURIComponent(c.name) }}
                >
                  Generate roadmap <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-border/60 bg-muted/30 p-6 text-center">
        <p className="text-sm text-muted-foreground">
          Want to re-take with different inputs?
        </p>
        <Button asChild variant="outline" className="mt-3">
          <Link to="/assessment">Retake assessment</Link>
        </Button>
      </div>
    </div>
  );
}
