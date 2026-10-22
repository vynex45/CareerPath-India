import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { collegePredict } from "@/lib/ai/tools.functions";
import {
  createQuickCollegePredictions,
  type CollegeSuggestion,
  type CollegeTier,
} from "@/lib/college-predictions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowUpRight, Loader2, MapPin, Sparkles } from "lucide-react";

export const Route = createFileRoute("/tools/predictor")({
  head: () => ({
    meta: [
      { title: "AI College Predictor — CareerPath India" },
      {
        name: "description",
        content:
          "Predict realistic Indian colleges from your JEE/NEET/CUET rank using AI.",
      },
    ],
  }),
  component: PredictorPage,
});

function PredictorPage() {
  const predict = useServerFn(collegePredict);
  const [form, setForm] = useState({
    exam: "JEE Main",
    rank: "",
    percentile: "",
    category: "General",
    state: "",
    branchPreference: "",
    budget: "",
  });
  const [md, setMd] = useState("");
  const [suggestions, setSuggestions] = useState<CollegeSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [personalization, setPersonalization] = useState<
    "idle" | "loading" | "ready" | "unavailable" | "timeout"
  >("idle");
  const resultsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (personalization === "loading") {
      requestAnimationFrame(() =>
        resultsRef.current?.scrollIntoView({
          behavior: "auto",
          block: "start",
        }),
      );
    }
  }, [personalization]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuggestions(createQuickCollegePredictions(form));
    setMd("");
    setPersonalization("loading");
    setLoading(true);

    void predict({ data: form })
      .then((result) => {
        setMd(result.markdown);
        setPersonalization("ready");
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : "";
        setPersonalization(
          /timed?\s*out|timeout|deadline/i.test(message)
            ? "timeout"
            : "unavailable",
        );
      })
      .finally(() => setLoading(false));
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      <div className="text-xs font-medium uppercase tracking-wider text-primary">
        AI Tool
      </div>
      <h1 className="font-display text-3xl font-semibold md:text-4xl">
        College Predictor
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Get Reach / Match / Safe college suggestions tailored to your score.
      </p>

      <form
        onSubmit={onSubmit}
        className="mt-6 grid gap-3 rounded-3xl border border-border/60 bg-card/60 p-5 shadow-soft backdrop-blur md:grid-cols-2"
      >
        <Sel
          label="Exam"
          value={form.exam}
          onChange={(v) => setForm({ ...form, exam: v })}
          options={[
            "JEE Main",
            "JEE Advanced",
            "NEET UG",
            "CUET UG",
            "BITSAT",
            "CLAT",
            "CAT",
            "GATE",
            "MHT-CET",
          ]}
        />
        <Sel
          label="Category"
          value={form.category}
          onChange={(v) => setForm({ ...form, category: v })}
          options={["General", "OBC-NCL", "SC", "ST", "EWS"]}
        />
        <F label="Rank (AIR)">
          <Input
            value={form.rank}
            onChange={(e) => setForm({ ...form, rank: e.target.value })}
            placeholder="e.g. 12000"
          />
        </F>
        <F label="Percentile">
          <Input
            value={form.percentile}
            onChange={(e) => setForm({ ...form, percentile: e.target.value })}
            placeholder="e.g. 98.5"
          />
        </F>
        <F label="Home state">
          <Input
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            placeholder="e.g. Maharashtra"
          />
        </F>
        <F label="Preferred branch">
          <Input
            value={form.branchPreference}
            onChange={(e) =>
              setForm({ ...form, branchPreference: e.target.value })
            }
            placeholder="CSE, ECE…"
          />
        </F>
        <F label="Annual budget">
          <Input
            value={form.budget}
            onChange={(e) => setForm({ ...form, budget: e.target.value })}
            placeholder="e.g. ₹3 L/year"
          />
        </F>
        <div className="md:col-span-2">
          <Button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="w-full shadow-glow"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}{" "}
            {loading ? "Personalizing your shortlist…" : "Predict Colleges"}
          </Button>
        </div>
      </form>

      {personalization !== "idle" && (
        <section
          ref={resultsRef}
          aria-live="polite"
          className="mt-8 scroll-mt-6 space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold">
                Your college shortlist
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Quick suggestions from the CareerPath college catalog. Cutoffs
                and admission chances are indicative; verify them with the
                official counseling authority.
              </p>
            </div>
            {personalization === "loading" && (
              <span className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card px-3 py-1.5 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" />
                Adding personalized guidance
              </span>
            )}
          </div>

          {personalization === "timeout" && (
            <p
              className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
              role="status"
            >
              CareerPath took too long to add personalized guidance. Your
              shortlist is ready to use.
            </p>
          )}
          {personalization === "unavailable" && (
            <p
              className="rounded-xl border border-border/60 bg-card px-4 py-3 text-sm text-muted-foreground"
              role="status"
            >
              Personalized guidance is unavailable right now. Your instant
              shortlist is ready to use.
            </p>
          )}

          <div className="grid gap-5 lg:grid-cols-3">
            {(["Reach", "Match", "Safe"] as CollegeTier[]).map((tier) => {
              const tierSuggestions = suggestions.filter(
                (suggestion) => suggestion.tier === tier,
              );
              if (!tierSuggestions.length) return null;

              return (
                <div key={tier} className="space-y-3">
                  <h3 className="flex items-center gap-2 font-semibold">
                    <span
                      className={`size-2 rounded-full ${
                        tier === "Reach"
                          ? "bg-rose-500"
                          : tier === "Match"
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                      }`}
                    />
                    {tier}
                    <span className="text-xs font-normal text-muted-foreground">
                      ({tierSuggestions.length})
                    </span>
                  </h3>
                  {tierSuggestions.map(({ college }) => (
                    <article
                      key={college.slug}
                      className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-soft"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-semibold">{college.name.en}</h4>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <MapPin className="size-3.5 shrink-0" />
                            {college.city}, {college.state}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">
                          {college.type}
                        </span>
                      </div>
                      <dl className="mt-3 space-y-1.5 text-xs">
                        <div>
                          <dt className="inline font-medium">Courses: </dt>
                          <dd className="inline text-muted-foreground">
                            {college.courses.slice(0, 3).join(", ")}
                          </dd>
                        </div>
                        <div>
                          <dt className="inline font-medium">
                            Catalog cutoff:{" "}
                          </dt>
                          <dd className="inline text-muted-foreground">
                            {college.cutoff}
                          </dd>
                        </div>
                        <div>
                          <dt className="inline font-medium">Listed fees: </dt>
                          <dd className="inline text-muted-foreground">
                            {college.feesPerYearINR}
                          </dd>
                        </div>
                      </dl>
                      <a
                        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        href={college.website}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Official college website
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    </article>
                  ))}
                </div>
              );
            })}
          </div>
          {suggestions.length === 0 && (
            <p className="rounded-xl border border-border/60 bg-card p-4 text-sm text-muted-foreground">
              No colleges in the local catalog match those filters. Try another
              exam or clear the preferred branch.
            </p>
          )}
        </section>
      )}

      {md && (
        <section className="mt-8">
          <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-semibold">
            <Sparkles className="size-4 text-primary" />
            CareerPath&apos;s personalized guidance
          </h2>
          <article className="prose prose-neutral dark:prose-invert max-w-none whitespace-pre-wrap rounded-3xl border border-border/60 bg-card/60 p-6 shadow-soft backdrop-blur">
            {md}
          </article>
        </section>
      )}
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs">
      <div className="mb-1 font-medium text-muted-foreground">{label}</div>
      {children}
    </label>
  );
}
function Sel({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <F label={label}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </F>
  );
}
