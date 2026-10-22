import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Fragment, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdSlotInFeed } from "@/components/ads/AdSlotInFeed";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Filter,
  GitCompare,
  Loader2,
  Search,
  Sparkles,
  X,
  TrendingUp,
  IndianRupee,
  ArrowRight,
  Briefcase,
  SlidersHorizontal,
} from "lucide-react";
import {
  fetchCareers,
  fetchCategories,
  EDUCATION_LEVELS,
  SECTORS,
  type CareerFilters,
  type LiveCareer,
} from "@/lib/careers";

export const Route = createFileRoute("/careers/")({
  head: () => ({
    meta: [
      { title: "Careers Directory — CareerPath India" },
      {
        name: "description",
        content:
          "Explore 500+ Indian career options across government, defence, tech, healthcare, and emerging sectors with salaries, eligibility and roadmaps.",
      },
      { property: "og:title", content: "Careers Directory — CareerPath India" },
      {
        property: "og:description",
        content:
          "Explore government, defence, technology, and private sector careers with verified salaries and roadmaps.",
      },
    ],
  }),
  component: CareersPage,
});

const PAGE_SIZE = 24;

const QUICK_CATEGORIES = [
  { id: "all", label: "All Careers" },
  { id: "engineering", label: "Tech & Software" },
  { id: "government", label: "Govt & Civil Services" },
  { id: "medical", label: "Medical & Healthcare" },
  { id: "commerce", label: "Finance & Banking" },
  { id: "defence", label: "Defence & Police" },
  { id: "design", label: "Design & Creative" },
  { id: "law", label: "Law & Legal" },
] as const;

function CareersPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<CareerFilters>({ sort: "demand" });
  const [page, setPage] = useState(1);
  const [compare, setCompare] = useState<string[]>([]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["careers", filters, page],
    queryFn: () => fetchCareers(filters, page, PAGE_SIZE),
    staleTime: 5 * 60_000,
    retry: false,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["career_categories"],
    queryFn: fetchCategories,
    staleTime: 30 * 60_000,
  });

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  function update<K extends keyof CareerFilters>(k: K, v: CareerFilters[K]) {
    setFilters((f) => ({ ...f, [k]: v }));
    setPage(1);
  }

  function toggleCompare(slug: string) {
    setCompare((c) => {
      if (c.includes(slug)) return c.filter((s) => s !== slug);
      if (c.length >= 4) return c;
      return [...c, slug];
    });
  }

  function goCompare() {
    if (compare.length < 2) return;
    navigate({ to: "/careers/compare", search: { slugs: compare.join(",") } });
  }

  const activeFacetCount = useMemo(
    () =>
      [filters.category, filters.sector, filters.minEducation].filter(
        (v) => v && v !== "all",
      ).length +
      Number(!!filters.remote) +
      Number(!!filters.womenFriendly) +
      Number(!!filters.futureProof) +
      Number(!!filters.aiSafe) +
      Number(!!filters.minDemand),
    [filters],
  );

  // Helper to format unique tags without duplication
  function getUniqueBadges(c: LiveCareer) {
    const badges: { text: string; variant: "primary" | "secondary" | "accent" }[] = [];
    const seen = new Set<string>();

    const add = (text: string | null | undefined, variant: "primary" | "secondary" | "accent" = "secondary") => {
      if (!text) return;
      const clean = text.trim();
      const lower = clean.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        // Capitalize properly
        const formatted = clean.charAt(0).toUpperCase() + clean.slice(1);
        badges.push({ text: formatted, variant });
      }
    };

    // Category (e.g. Engineering, Government, Medical)
    add(c.category, "primary");

    // Sector if different from category
    if (c.sector && c.sector.toLowerCase() !== (c.category || "").toLowerCase()) {
      if (c.sector.toLowerCase() === "both") {
        add("Govt & Private", "secondary");
      } else {
        add(c.sector, "secondary");
      }
    }

    // Minimum Education
    if (c.min_education) {
      add(`Min: ${c.min_education}`, "secondary");
    }

    // Highlights
    if (c.future_proof) add("Future-proof", "accent");
    if (c.remote_friendly) add("Remote-friendly", "accent");
    if (c.women_friendly) add("Women-friendly", "accent");

    return badges;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background pb-20">
      {/* Header Banner */}
      <section className="border-b border-border/60 bg-card/60 backdrop-blur-md">
        <div className="container mx-auto max-w-7xl px-4 py-8 sm:py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider mb-3">
                <Sparkles className="size-3.5" />
                <span>National Career Directory</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                Explore Careers & Roadmaps
              </h1>
              <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
                Discover in-demand careers across civil services, engineering, healthcare, finance, and emerging fields. Compare salaries, entrance exams, and 5-year career paths.
              </p>
            </div>

            {compare.length > 0 && (
              <div className="shrink-0">
                <Button
                  onClick={goCompare}
                  disabled={compare.length < 2}
                  className="shadow-glow gap-2 rounded-xl h-11"
                >
                  <GitCompare className="size-4" /> Compare Selected ({compare.length}/4)
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="container mx-auto max-w-7xl px-4 py-8">
        {/* Search, Sort and Filter Bar */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 md:max-w-lg">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={filters.q ?? ""}
                onChange={(e) => update("q", e.target.value)}
                placeholder="Search careers — 'IAS', 'Cloud Engineer', 'Doctor'…"
                className="pl-10 h-11 rounded-xl bg-card border-border/80 text-sm shadow-sm"
              />
              {filters.q && (
                <button
                  onClick={() => update("q", undefined)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
                  aria-label="Clear search"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Sort & Filter Controls */}
            <div className="flex items-center gap-2.5 shrink-0">
              <select
                value={filters.sort ?? "demand"}
                onChange={(e) =>
                  update("sort", e.target.value as CareerFilters["sort"])
                }
                className="h-11 rounded-xl border border-border/80 bg-card px-3 text-xs sm:text-sm font-medium shadow-sm focus:outline-none"
              >
                <option value="demand">Sort: Highest Demand</option>
                <option value="name">Sort: A → Z</option>
                <option value="recent">Sort: Recently Added</option>
              </select>

              {/* Advanced Filter Drawer */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-11 rounded-xl border-border/80 bg-card gap-1.5 shadow-sm text-xs sm:text-sm font-medium"
                  >
                    <SlidersHorizontal className="size-4" />
                    <span>Filters</span>
                    {activeFacetCount > 0 && (
                      <Badge className="ml-1 px-1.5 py-0.2 text-[10px]" variant="secondary">
                        {activeFacetCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent className="w-full sm:max-w-md">
                  <SheetHeader>
                    <SheetTitle>Filter Careers Directory</SheetTitle>
                  </SheetHeader>
                  <div className="mt-5 space-y-5 overflow-y-auto pb-8">
                    <FacetSelect
                      label="Category"
                      value={filters.category ?? "all"}
                      onChange={(v) => update("category", v)}
                      options={["all", ...categories]}
                    />
                    <FacetSelect
                      label="Sector"
                      value={filters.sector ?? "all"}
                      onChange={(v) => update("sector", v)}
                      options={["all", ...SECTORS]}
                    />
                    <FacetSelect
                      label="Minimum Education"
                      value={filters.minEducation ?? "all"}
                      onChange={(v) => update("minEducation", v)}
                      options={["all", ...EDUCATION_LEVELS]}
                    />

                    <div>
                      <div className="mb-2 text-xs font-medium text-muted-foreground flex justify-between">
                        <span>Minimum Demand Score</span>
                        <span className="font-semibold text-foreground">
                          {filters.minDemand ? `${filters.minDemand}/100` : "Any"}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={95}
                        step={5}
                        value={filters.minDemand ?? 0}
                        onChange={(e) =>
                          update("minDemand", Number(e.target.value) || undefined)
                        }
                        className="w-full accent-primary"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <Toggle
                        label="Remote / WFH"
                        checked={!!filters.remote}
                        onChange={(v) => update("remote", v || undefined)}
                      />
                      <Toggle
                        label="Women-friendly"
                        checked={!!filters.womenFriendly}
                        onChange={(v) => update("womenFriendly", v || undefined)}
                      />
                      <Toggle
                        label="Future-proof"
                        checked={!!filters.futureProof}
                        onChange={(v) => update("futureProof", v || undefined)}
                      />
                      <Toggle
                        label="AI-safe (Low risk)"
                        checked={!!filters.aiSafe}
                        onChange={(v) => update("aiSafe", v || undefined)}
                      />
                    </div>

                    <Button
                      variant="outline"
                      className="w-full rounded-xl"
                      onClick={() => {
                        setFilters({ sort: filters.sort });
                        setPage(1);
                      }}
                    >
                      Reset All Filters
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* Quick Category Navigation Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {QUICK_CATEGORIES.map((cat) => {
              const active =
                cat.id === "all"
                  ? !filters.category || filters.category === "all"
                  : (filters.category || "").toLowerCase() === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() =>
                    update("category", cat.id === "all" ? undefined : cat.id)
                  }
                  className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                    active
                      ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                      : "bg-card border border-border/70 text-muted-foreground hover:text-foreground hover:border-border"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Active Filter Chips */}
          {activeFacetCount > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs text-muted-foreground mr-1">Active filters:</span>
              {filters.category && filters.category !== "all" && (
                <Chip
                  label={filters.category}
                  onClear={() => update("category", undefined)}
                />
              )}
              {filters.sector && filters.sector !== "all" && (
                <Chip
                  label={`Sector: ${filters.sector}`}
                  onClear={() => update("sector", undefined)}
                />
              )}
              {filters.minEducation && filters.minEducation !== "all" && (
                <Chip
                  label={`Min: ${filters.minEducation}`}
                  onClear={() => update("minEducation", undefined)}
                />
              )}
              {filters.remote && (
                <Chip
                  label="Remote / WFH"
                  onClear={() => update("remote", undefined)}
                />
              )}
              {filters.womenFriendly && (
                <Chip
                  label="Women-friendly"
                  onClear={() => update("womenFriendly", undefined)}
                />
              )}
              {filters.futureProof && (
                <Chip
                  label="Future-proof"
                  onClear={() => update("futureProof", undefined)}
                />
              )}
              {filters.aiSafe && (
                <Chip label="AI-safe" onClear={() => update("aiSafe", undefined)} />
              )}
              {filters.minDemand ? (
                <Chip
                  label={`Demand ≥ ${filters.minDemand}`}
                  onClear={() => update("minDemand", undefined)}
                />
              ) : null}
              <button
                onClick={() => {
                  setFilters({ sort: filters.sort });
                  setPage(1);
                }}
                className="text-xs text-primary underline underline-offset-2 ml-1"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Results Counter & Status */}
        <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground border-b border-border/50 pb-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">
              {data ? `${data.total.toLocaleString()} careers available` : "Loading catalog…"}
            </span>
            {filters.category && (
              <span>in <strong className="capitalize text-foreground">{filters.category}</strong></span>
            )}
          </div>
          {isFetching && (
            <span
              className="inline-flex items-center gap-1.5 text-primary"
              role="status"
              aria-live="polite"
            >
              <Loader2 className="size-3.5 animate-spin" /> Updating…
            </span>
          )}
        </div>

        {/* Local database notice if applicable */}
        {data?.source === "local" && (
          <div
            className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-xs text-amber-900 dark:text-amber-200"
            role="status"
          >
            Displaying the built-in catalog while connecting to the shared live database.
          </div>
        )}

        {/* Career Cards Grid */}
        {isLoading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-2xl bg-muted/40 border border-border/50"
              />
            ))}
          </div>
        ) : (data?.rows ?? []).length === 0 ? (
          <div className="mt-16 rounded-3xl border border-dashed border-border p-12 text-center shadow-soft">
            <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary mb-3">
              <Briefcase className="size-6" />
            </div>
            <h3 className="font-display text-lg font-semibold text-foreground">
              No matching careers found
            </h3>
            <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
              We couldn't find any careers matching your current search and filters. Try adjusting your search query or reset the filters.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-5 rounded-xl"
              onClick={() => {
                setFilters({ sort: "demand" });
                setPage(1);
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data!.rows.map((c, index) => {
              const checked = compare.includes(c.slug);
              const badges = getUniqueBadges(c);
              const salaryString =
                c.salary?.entry ||
                c.salary?.government ||
                c.salary?.private ||
                "Varies by role & grade";

              return (
                <Fragment key={c.slug}>
                  {index === 3 && <AdSlotInFeed />}
                  <div
                    className="group relative flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                  >
                  <Link
                    to="/careers/$slug"
                    params={{ slug: c.slug }}
                    className="block flex-1"
                  >
                    {/* Top Row: Emoji Avatar + Demand Badge on Left, Compare Toggle on Right (NO OVERLAP!) */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="grid size-11 place-items-center rounded-xl bg-primary/10 border border-primary/20 text-2xl shadow-2xs shrink-0">
                          {c.emoji ?? "💼"}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-semibold border ${
                            c.demand_score >= 80
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                              : c.demand_score >= 60
                                ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30"
                                : "bg-muted/60 text-muted-foreground border-border/80"
                          }`}
                        >
                          <TrendingUp className="size-2.5 mr-1" />
                          Demand {c.demand_score}
                        </Badge>
                      </div>

                      {/* Compare Checkbox Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleCompare(c.slug);
                        }}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                          checked
                            ? "border-primary bg-primary text-primary-foreground shadow-xs"
                            : "border-border/80 bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                        }`}
                        aria-pressed={checked}
                      >
                        <GitCompare className="size-3" />
                        {checked ? "Added" : "Compare"}
                      </button>
                    </div>

                    {/* Career Title & Tagline */}
                    <h3 className="font-display text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                      {c.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground leading-relaxed">
                      {c.tagline ?? c.description ?? "Explore roadmap, required entrance exams, and college options."}
                    </p>

                    {/* Deduplicated & Formatted Badges */}
                    <div className="mt-3 flex flex-wrap gap-1.5 text-[10px]">
                      {badges.map((b, idx) => (
                        <span
                          key={idx}
                          className={`px-2 py-0.5 rounded-md font-medium ${
                            b.variant === "primary"
                              ? "bg-primary/10 text-primary border border-primary/20"
                              : b.variant === "accent"
                                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20"
                                : "bg-muted/70 text-muted-foreground"
                          }`}
                        >
                          {b.text}
                        </span>
                      ))}
                    </div>
                  </Link>

                  {/* Card Footer: Salary + View Roadmap Link */}
                  <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 font-semibold text-foreground">
                      <IndianRupee className="size-3 text-primary shrink-0" />
                      <span className="truncate max-w-[170px]" title={salaryString}>
                        {salaryString}
                      </span>
                    </div>

                    <Link
                      to="/careers/$slug"
                      params={{ slug: c.slug }}
                      className="inline-flex items-center gap-1 text-primary font-medium text-xs group-hover:translate-x-0.5 transition-transform shrink-0"
                    >
                      <span>Roadmap</span>
                      <ArrowRight className="size-3" />
                    </Link>
                  </div>
                </div>
              </Fragment>
            );
          })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => {
                setPage((p) => p - 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="rounded-xl px-4"
            >
              Previous
            </Button>
            <span className="text-xs text-muted-foreground font-medium">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => {
                setPage((p) => p + 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="rounded-xl px-4"
            >
              Next
            </Button>
          </div>
        )}
      </div>

      {/* Floating Compare Dock (When careers are selected) */}
      {compare.length > 0 && (
        <aside
          aria-label="Career comparison dock"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-lg rounded-2xl border border-primary/30 bg-card/95 p-3.5 shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-primary">
                <GitCompare className="size-3.5" />
              </span>
              <span className="text-xs font-semibold text-foreground">
                {compare.length} career{compare.length > 1 ? "s" : ""} selected
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCompare([])}
                className="h-8 text-xs text-muted-foreground hover:text-foreground rounded-lg"
              >
                Clear
              </Button>
              <Button
                size="sm"
                onClick={goCompare}
                disabled={compare.length < 2}
                className="h-8 text-xs rounded-lg gap-1.5 shadow-xs"
              >
                <span>Compare Now</span>
                <ArrowRight className="size-3" />
              </Button>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}

function FacetSelect({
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
    <label className="block text-sm">
      <div className="mb-1 text-xs font-medium text-muted-foreground">
        {label}
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o === "all" ? "All" : o}
          </option>
        ))}
      </select>
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-border/70 bg-card/60 px-3 py-2 text-xs font-medium hover:border-border transition-colors">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="rounded accent-primary"
      />
      {label}
    </label>
  );
}

function Chip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-medium shadow-2xs">
      {label}
      <button
        type="button"
        onClick={onClear}
        aria-label={`Remove ${label}`}
        className="text-muted-foreground hover:text-foreground"
      >
        <X className="size-3" />
      </button>
    </span>
  );
}
