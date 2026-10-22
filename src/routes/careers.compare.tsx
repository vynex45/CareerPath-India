import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { fetchCareersBySlugs, type LiveCareer } from "@/lib/careers";
import {
  ArrowLeft,
  ArrowRight,
  TrendingUp,
  IndianRupee,
  GraduationCap,
  Sparkles,
  Briefcase,
  GitCompare,
  X,
  Bot,
  Laptop,
  Building2,
  Check,
  Minus,
  Loader2,
  Award,
  Layers,
} from "lucide-react";

export const Route = createFileRoute("/careers/compare")({
  head: () => ({
    meta: [
      { title: "Compare Careers Side-by-Side — CareerPath India" },
      {
        name: "description",
        content:
          "Compare in-demand Indian careers side-by-side: salaries, growth demand, AI impact, education requirements, and roadmaps.",
      },
    ],
  }),
  validateSearch: (s: Record<string, unknown>) => ({
    slugs: typeof s.slugs === "string" ? s.slugs : "",
  }),
  component: ComparePage,
});

function ComparePage() {
  const navigate = useNavigate();
  const { slugs } = Route.useSearch();
  const list = slugs
    .split(",")
    .map((s: string) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  const { data: careers = [], isLoading } = useQuery({
    queryKey: ["careers_compare", list],
    queryFn: () => fetchCareersBySlugs(list),
    enabled: list.length > 0,
    staleTime: 5 * 60_000,
  });

  const removeSlug = (slugToRemove: string) => {
    const remaining = list.filter((s) => s !== slugToRemove);
    navigate({
      to: "/careers/compare",
      search: { slugs: remaining.join(",") },
    });
  };

  if (list.length < 2) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center container mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-border/80 bg-card p-8 sm:p-10 shadow-soft">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary mb-4">
            <GitCompare className="size-7" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Pick 2 to 4 Careers to Compare
          </h1>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Select at least two career options from the directory to review side-by-side metrics on salary, market demand, AI risk, and qualifications.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button asChild className="rounded-xl gap-2 w-full sm:w-auto">
              <Link to="/careers">
                <Briefcase className="size-4" />
                Browse Careers Directory
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const getAiRiskBadge = (risk: string | null | undefined) => {
    const r = (risk || "medium").toLowerCase();
    if (r === "low") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
          <Check className="size-3" />
          Low Risk (Safe)
        </span>
      );
    }
    if (r === "high") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
          High Automation
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
        Moderate Impact
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background pb-24">
      {/* Top Banner */}
      <section className="border-b border-border/60 bg-card/60 backdrop-blur-md">
        <div className="container mx-auto max-w-7xl px-4 py-8 sm:py-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Link
                to="/careers"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-2"
              >
                <ArrowLeft className="size-3.5" />
                Back to Careers Directory
              </Link>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                  Side-by-Side Career Comparison
                </h1>
                <Badge variant="secondary" className="text-xs font-semibold">
                  {careers.length} careers
                </Badge>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                Analyzing market demand, expected salary ranges, AI automation vulnerability, and educational paths.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="sm" className="rounded-xl text-xs">
                <Link to="/careers">
                  + Add More Careers
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Comparison Area */}
      <div className="container mx-auto max-w-7xl px-4 py-8">
        {isLoading ? (
          <div className="py-24 text-center text-muted-foreground">
            <Loader2 className="mx-auto size-6 animate-spin text-primary" />
            <p className="mt-3 text-sm">Loading side-by-side comparison data…</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Header Column Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {careers.map((c) => (
                <div
                  key={c.slug}
                  className="relative rounded-2xl border border-border/70 bg-card p-5 shadow-soft flex flex-col justify-between"
                >
                  <button
                    onClick={() => removeSlug(c.slug)}
                    className="absolute top-3 right-3 text-muted-foreground hover:text-destructive p-1 rounded-full hover:bg-muted/60 transition-colors"
                    title={`Remove ${c.name} from comparison`}
                    aria-label={`Remove ${c.name}`}
                  >
                    <X className="size-4" />
                  </button>

                  <div>
                    <div className="size-12 rounded-2xl bg-primary/10 border border-primary/20 grid place-items-center text-3xl mb-3 shadow-2xs">
                      {c.emoji ?? "💼"}
                    </div>
                    <Link
                      to="/careers/$slug"
                      params={{ slug: c.slug }}
                      className="font-display text-lg font-bold text-foreground hover:text-primary transition-colors block leading-snug"
                    >
                      {c.name}
                    </Link>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground leading-relaxed">
                      {c.tagline ?? c.description ?? "Career path roadmap"}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {c.category}
                      </Badge>
                      <Badge variant="secondary" className="text-[10px] capitalize">
                        {c.sector === "both" ? "Govt & Private" : c.sector}
                      </Badge>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/50">
                    <Button asChild size="sm" className="w-full gap-1.5 text-xs rounded-xl shadow-xs">
                      <Link to="/careers/$slug" params={{ slug: c.slug }}>
                        <span>View Roadmap</span>
                        <ArrowRight className="size-3" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Comparison Matrix Table */}
            <div className="rounded-2xl border border-border/80 bg-card shadow-soft overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm border-collapse">
                  {/* Category 1: Market & Industry Outlook */}
                  <thead>
                    <tr className="bg-muted/40 border-b border-border/60">
                      <th
                        colSpan={careers.length + 1}
                        className="px-5 py-3 text-left font-display font-semibold text-xs uppercase tracking-wider text-primary"
                      >
                        1. Market Demand & Industry Outlook
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {/* Demand Score */}
                    <tr>
                      <td className="w-1/4 p-4 text-xs font-semibold text-muted-foreground bg-muted/15">
                        Market Demand Score
                      </td>
                      {careers.map((c) => (
                        <td key={c.slug} className="p-4 align-middle">
                          <div className="space-y-1.5 max-w-xs">
                            <div className="flex justify-between items-center text-xs">
                              <span className="font-bold text-foreground">
                                {c.demand_score}/100
                              </span>
                              <span
                                className={`text-[11px] font-semibold ${
                                  c.demand_score >= 80
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : c.demand_score >= 60
                                      ? "text-amber-600 dark:text-amber-400"
                                      : "text-muted-foreground"
                                }`}
                              >
                                {c.demand_score >= 80
                                  ? "Very High"
                                  : c.demand_score >= 60
                                    ? "Moderate"
                                    : "Steady"}
                              </span>
                            </div>
                            <Progress
                              value={c.demand_score}
                              className="h-2 rounded-full"
                            />
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* AI Automation Vulnerability */}
                    <tr>
                      <td className="w-1/4 p-4 text-xs font-semibold text-muted-foreground bg-muted/15">
                        AI Automation Risk
                      </td>
                      {careers.map((c) => (
                        <td key={c.slug} className="p-4 align-middle">
                          {getAiRiskBadge(c.ai_automation_risk)}
                        </td>
                      ))}
                    </tr>

                    {/* Future-Proof Rating */}
                    <tr>
                      <td className="w-1/4 p-4 text-xs font-semibold text-muted-foreground bg-muted/15">
                        Future-Proof Rating
                      </td>
                      {careers.map((c) => (
                        <td key={c.slug} className="p-4 align-middle text-xs">
                          {c.future_proof ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                              <Check className="size-4" /> Highly Future-Proof
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-muted-foreground">
                              <Minus className="size-4" /> Standard Stability
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Remote / Work Style */}
                    <tr>
                      <td className="w-1/4 p-4 text-xs font-semibold text-muted-foreground bg-muted/15">
                        Remote / WFH Friendly
                      </td>
                      {careers.map((c) => (
                        <td key={c.slug} className="p-4 align-middle text-xs">
                          {c.remote_friendly ? (
                            <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-medium">
                              <Laptop className="size-3.5" /> Remote / Hybrid Allowed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-muted-foreground">
                              <Building2 className="size-3.5" /> On-Site / Field-Based
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>

                  {/* Category 2: Compensation & Salary */}
                  <thead>
                    <tr className="bg-muted/40 border-b border-t border-border/60">
                      <th
                        colSpan={careers.length + 1}
                        className="px-5 py-3 text-left font-display font-semibold text-xs uppercase tracking-wider text-primary"
                      >
                        2. Salary & Compensation
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {/* Typical / Entry Salary */}
                    <tr>
                      <td className="w-1/4 p-4 text-xs font-semibold text-muted-foreground bg-muted/15">
                        Starting / Entry Salary
                      </td>
                      {careers.map((c) => (
                        <td key={c.slug} className="p-4 align-middle">
                          <div className="flex items-center gap-1.5 font-bold text-foreground text-sm">
                            <IndianRupee className="size-4 text-primary shrink-0" />
                            <span>
                              {c.salary?.entry ||
                                c.salary?.government ||
                                c.salary?.private ||
                                "Varies by grade"}
                            </span>
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* Experienced / Senior Potential */}
                    <tr>
                      <td className="w-1/4 p-4 text-xs font-semibold text-muted-foreground bg-muted/15">
                        Experienced / Senior Scale
                      </td>
                      {careers.map((c) => (
                        <td key={c.slug} className="p-4 align-middle text-xs">
                          {c.salary?.senior ? (
                            <span className="font-semibold text-foreground">
                              {c.salary.senior}
                            </span>
                          ) : c.salary?.government ? (
                            <span>{c.salary.government} (7th Pay Commission + Perks)</span>
                          ) : (
                            <span className="text-muted-foreground">Growth scales with experience & role</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>

                  {/* Category 3: Qualifications & Skills */}
                  <thead>
                    <tr className="bg-muted/40 border-b border-t border-border/60">
                      <th
                        colSpan={careers.length + 1}
                        className="px-5 py-3 text-left font-display font-semibold text-xs uppercase tracking-wider text-primary"
                      >
                        3. Entry Requirements & Skills
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {/* Minimum Education */}
                    <tr>
                      <td className="w-1/4 p-4 text-xs font-semibold text-muted-foreground bg-muted/15">
                        Minimum Education
                      </td>
                      {careers.map((c) => (
                        <td key={c.slug} className="p-4 align-middle">
                          <span className="inline-flex items-center gap-1.5 font-medium text-foreground text-xs">
                            <GraduationCap className="size-3.5 text-primary" />
                            {c.min_education || "Graduate"}
                          </span>
                        </td>
                      ))}
                    </tr>

                    {/* Sector Preference */}
                    <tr>
                      <td className="w-1/4 p-4 text-xs font-semibold text-muted-foreground bg-muted/15">
                        Employment Sector
                      </td>
                      {careers.map((c) => (
                        <td key={c.slug} className="p-4 align-middle text-xs font-medium capitalize">
                          {c.sector === "both" ? "Government & Corporate Private" : c.sector}
                        </td>
                      ))}
                    </tr>

                    {/* Key Skills */}
                    <tr>
                      <td className="w-1/4 p-4 text-xs font-semibold text-muted-foreground bg-muted/15">
                        Key Competencies & Skills
                      </td>
                      {careers.map((c) => (
                        <td key={c.slug} className="p-4 align-top">
                          <div className="flex flex-wrap gap-1">
                            {(c.required_skills ?? []).slice(0, 4).map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 rounded-md bg-muted/70 text-[11px] font-medium text-foreground"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* Career Progression */}
                    <tr>
                      <td className="w-1/4 p-4 text-xs font-semibold text-muted-foreground bg-muted/15">
                        Typical Promotion Ladder
                      </td>
                      {careers.map((c) => (
                        <td key={c.slug} className="p-4 align-top text-xs text-muted-foreground">
                          {c.promotion_path && c.promotion_path.length > 0 ? (
                            <div className="space-y-1">
                              {c.promotion_path.slice(0, 3).map((step, idx) => (
                                <div key={idx} className="flex items-center gap-1.5">
                                  <span className="size-1.5 rounded-full bg-primary shrink-0" />
                                  <span className="font-medium text-foreground">{step}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span>Junior → Senior → Specialist → Lead</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
              <Button asChild variant="outline" className="rounded-xl">
                <Link to="/careers">← Return to Careers Directory</Link>
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  onClick={() => navigate({ to: "/careers/compare", search: { slugs: "" } })}
                  className="rounded-xl text-xs text-muted-foreground hover:text-destructive"
                >
                  Clear All
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
