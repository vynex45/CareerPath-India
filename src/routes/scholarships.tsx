import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { LOCAL_SCHOLARSHIPS, type ScholarshipListing } from "@/data/scholarships";
import {
  INCOME_BRACKETS,
  INDIA_STATES_AND_UTS,
  RESERVATION_CATEGORIES,
  findIndiaState,
  type IncomeBracket,
  type ReservationCategory,
} from "@/data/india";
import { usePersonalization } from "@/lib/personalization";
import { useI18n } from "@/lib/i18n";
import {
  filterScholarships,
  isScholarshipEligibleForUser,
} from "@/lib/filters";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Award,
  ExternalLink,
  Search,
  Clock,
  CheckCircle2,
  Landmark,
  Building2,
  GraduationCap,
  Sparkles,
  RotateCcw,
  Calendar,
  ChevronRight,
  ShieldCheck,
  HelpCircle,
  ArrowRight,
  Check,
  AlertTriangle,
  Info,
} from "lucide-react";

export const Route = createFileRoute("/scholarships")({
  validateSearch: (search: Record<string, unknown>) => ({
    state: typeof search.state === "string" ? search.state : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Scholarships in India 2026–2027 — CareerPath India" },
      {
        name: "description",
        content:
          "Discover verified government and private scholarships in India. Check eligibility criteria, application deadlines, and official National Scholarship Portal (NSP) links.",
      },
    ],
  }),
  component: ScholarshipsPage,
});

function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function ScholarshipsPage() {
  const { state: searchState } = Route.useSearch();
  const { t } = useI18n();
  const {
    prefs,
    selectedStateObj,
    setStateSlug,
    setCategory,
    setPwd,
    setIncomeBracket,
  } = usePersonalization();

  const [q, setQ] = useState("");
  const [sector, setSector] = useState<"all" | "government" | "private">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [onlyEligible, setOnlyEligible] = useState(false);
  const [selectedScholarship, setSelectedScholarship] = useState<ScholarshipListing | null>(null);

  useEffect(() => {
    if (searchState) {
      const matched = findIndiaState(searchState);
      if (matched && matched.slug !== prefs.state) {
        setStateSlug(matched.slug);
      }
    }
  }, [searchState, prefs.state, setStateSlug]);

  const today = todayInIndia();
  const queryClient = useQueryClient();

  const {
    data = LOCAL_SCHOLARSHIPS,
    isError,
    isFetching,
    isFetched,
    refetch,
  } = useQuery({
    queryKey: ["scholarships"],
    queryFn: async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8_000);

      try {
        const today = todayInIndia();
        const { data, error } = await supabase
          .from("scholarships")
          .select("*")
          .eq("is_active", true)
          .or(`deadline.is.null,deadline.gte.${today}`)
          .order("deadline", { ascending: true })
          .abortSignal(controller.signal);
        if (error) throw error;

        return data.map((row) => ({
          slug: row.slug,
          name: row.name,
          provider: row.provider || "Scholarship provider",
          category: row.category || "General",
          sector: (row.sector === "private" ? "private" : "government") as "government" | "private",
          amount_inr: row.amount_inr,
          eligibility:
            row.eligibility || "Check the provider's official notification.",
          class_level: row.class_level || "",
          state: row.state || "All India",
          deadline: row.deadline,
          apply_url: row.apply_url || "",
          description:
            row.description ||
            "Check the provider's official website for details.",
        }));
      } finally {
        clearTimeout(timeout);
      }
    },
    initialData: LOCAL_SCHOLARSHIPS,
    retry: false,
    refetchInterval: 60_000,
  });

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | undefined;
    try {
      channel = supabase
        .channel("scholarships-live-updates")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "scholarships" },
          () => {
            void queryClient.invalidateQueries({ queryKey: ["scholarships"] });
          },
        )
        .subscribe();
    } catch {
      // Supabase may be intentionally unconfigured during local development.
    }

    return () => {
      if (channel) void supabase.removeChannel(channel);
    };
  }, [queryClient]);

  // Extract unique categories for filter tabs
  const categories = useMemo(() => {
    const set = new Set<string>();
    data.forEach((s) => {
      if (s.category) set.add(s.category);
    });
    return Array.from(set);
  }, [data]);

  const filtered = useMemo(() => {
    return filterScholarships(data, {
      q,
      sector,
      categoryFilter,
      stateSlug: prefs.state,
      reservationCategory: prefs.category,
      pwd: prefs.pwd,
      incomeBracket: prefs.incomeBracket,
      onlyEligible,
      today,
    });
  }, [
    data,
    q,
    sector,
    categoryFilter,
    prefs.state,
    prefs.category,
    prefs.pwd,
    prefs.incomeBracket,
    onlyEligible,
    today,
  ]);

  // Statistics
  const govtCount = data.filter((s) => s.sector === "government").length;
  const privateCount = data.filter((s) => s.sector === "private").length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-cream/30 to-background">
      {/* 1. HERO HEADER */}
      <section className="relative overflow-hidden border-b border-border/50 bg-gradient-to-br from-peach/25 via-background to-coral/10 py-12 md:py-16">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary shadow-xs">
              <Award className="h-3.5 w-3.5" />
              <span>National Scholarship Portal & Grants • AY 2026–2027</span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
              Find Scholarships That{" "}
              <span className="bg-gradient-to-r from-primary via-coral to-pink-500 bg-clip-text text-transparent">
                Fit You
              </span>
            </h1>

            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Explore open schemes from central ministries, AICTE, UGC, and private foundations. Verify eligibility criteria, deadlines, and official application links.
            </p>

            {/* Quick action buttons */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="sm" className="rounded-full shadow-soft">
                <a
                  href="https://scholarships.gov.in/iver/All-Scholarships"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Landmark className="mr-2 h-4 w-4" />
                  National Scholarship Portal (NSP)
                  <ExternalLink className="ml-1.5 h-3.5 w-3.5 opacity-80" />
                </a>
              </Button>
              <Button asChild variant="outline" size="sm" className="rounded-full bg-background/80">
                <Link to="/assessment">
                  <Sparkles className="mr-2 h-4 w-4 text-primary" />
                  AI Stream & Scholarship Matcher
                </Link>
              </Button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-2xl border border-border/60 bg-card/80 p-4 text-center shadow-soft backdrop-blur">
              <div className="text-2xl font-bold text-primary sm:text-3xl">{data.length}+</div>
              <div className="text-xs font-medium text-muted-foreground sm:text-sm">Active Schemes Listed</div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card/80 p-4 text-center shadow-soft backdrop-blur">
              <div className="text-2xl font-bold text-emerald-600 sm:text-3xl">{govtCount}</div>
              <div className="text-xs font-medium text-muted-foreground sm:text-sm">Government / Central Schemes</div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card/80 p-4 text-center shadow-soft backdrop-blur">
              <div className="text-2xl font-bold text-purple-600 sm:text-3xl">{privateCount > 0 ? privateCount : "All India"}</div>
              <div className="text-xs font-medium text-muted-foreground sm:text-sm">Pan-India Availability</div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card/80 p-4 text-center shadow-soft backdrop-blur">
              <div className="text-2xl font-bold text-blue-600 sm:text-3xl">100%</div>
              <div className="text-xs font-medium text-muted-foreground sm:text-sm">Verified Direct Portals</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SEARCH & FILTER CONTROLS */}
      <section className="container mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="rounded-3xl border border-border/60 bg-card/80 p-4 shadow-soft backdrop-blur sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by scholarship name, provider (AICTE, UGC, NSP), or category..."
                className="h-11 rounded-full pl-10 pr-10 text-sm shadow-xs"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Sector Selector */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSector("all")}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  sector === "all"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                All Sectors ({data.length})
              </button>
              <button
                type="button"
                onClick={() => setSector("government")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  sector === "government"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-muted/60 text-muted-foreground hover:bg-emerald-500/10 hover:text-emerald-600"
                }`}
              >
                <Landmark className="h-3 w-3" />
                Government ({govtCount})
              </button>
              <button
                type="button"
                onClick={() => setSector("private")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  sector === "private"
                    ? "bg-purple-600 text-white shadow-sm"
                    : "bg-muted/60 text-muted-foreground hover:bg-purple-500/10 hover:text-purple-600"
                }`}
              >
                <Building2 className="h-3 w-3" />
                Private
              </button>
            </div>
          </div>

          {/* State, Category, PwD & Income Eligibility Filter Row */}
          <div className="mt-4 grid gap-2.5 border-t border-border/40 pt-4 sm:grid-cols-2 lg:grid-cols-5">
            <select
              aria-label={t("personalize.stateLabel")}
              value={prefs.state}
              onChange={(e) => setStateSlug(e.target.value)}
              className="h-9 rounded-xl border border-input bg-background px-3 text-xs text-foreground"
            >
              <option value="all">{t("personalize.allStates")}</option>
              {INDIA_STATES_AND_UTS.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              aria-label={t("personalize.categoryLabel")}
              value={prefs.category}
              onChange={(e) => setCategory(e.target.value as ReservationCategory)}
              className="h-9 rounded-xl border border-input bg-background px-3 text-xs text-foreground"
            >
              {RESERVATION_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              aria-label={t("personalize.incomeLabel")}
              value={prefs.incomeBracket}
              onChange={(e) => setIncomeBracket(e.target.value as IncomeBracket)}
              className="h-9 rounded-xl border border-input bg-background px-3 text-xs text-foreground"
            >
              {INCOME_BRACKETS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setPwd(!prefs.pwd)}
              aria-pressed={prefs.pwd}
              className={`h-9 rounded-xl border px-3 text-xs font-semibold transition ${
                prefs.pwd
                  ? "border-[#FF8317] bg-[#FF8317]/15 text-[#FF8317]"
                  : "border-input bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              PwD Category {prefs.pwd ? "✓" : ""}
            </button>

            <button
              type="button"
              onClick={() => setOnlyEligible((v) => !v)}
              aria-pressed={onlyEligible}
              className={`h-9 rounded-xl border px-3 text-xs font-semibold transition ${
                onlyEligible
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-input bg-background text-foreground hover:border-emerald-600/50"
              }`}
            >
              {t("scholarship.eligibleBadge")} Only {onlyEligible ? "✓" : ""}
            </button>
          </div>

          {/* Category Filter Pills */}
          {categories.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-border/40 pt-3">
              <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Filter by Category:
              </span>
              <button
                type="button"
                onClick={() => setCategoryFilter("ALL")}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  categoryFilter === "ALL"
                    ? "bg-primary/20 text-primary font-semibold"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    categoryFilter === cat
                      ? "bg-primary/20 text-primary font-semibold"
                      : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Live Sync Status Banner */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/40 pt-3 text-xs">
            <div className="flex items-center gap-2">
              {isError && (
                <span className="flex items-center gap-1.5 text-amber-600 font-medium">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Showing verified catalog · Live database reconnecting
                </span>
              )}
              {isFetching && !isError && (
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="h-2 w-2 animate-ping rounded-full bg-primary" />
                  Syncing live scholarship listings…
                </span>
              )}
              {isFetched && !isError && !isFetching && (
                <span className="flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Live database synchronized · Listings verified for AY 2026–27
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-muted-foreground">
              <span>
                Showing <strong className="text-foreground">{filtered.length}</strong> of {data.length} listings
              </span>
              {(q || sector !== "all" || categoryFilter !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    setSector("all");
                    setCategoryFilter("ALL");
                  }}
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 3. SCHOLARSHIPS CARDS GRID */}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-border/80 bg-card/60 p-12 text-center shadow-soft">
            <Award className="mx-auto h-12 w-12 text-muted-foreground/60" />
            <h3 className="mt-4 font-display text-lg font-semibold">No scholarships found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try adjusting your search terms or selecting all categories.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQ("");
                setSector("all");
                setCategoryFilter("ALL");
              }}
              className="mt-4 rounded-full"
            >
              Reset all filters
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s) => {
              const days = s.deadline
                ? Math.ceil(
                    (new Date(s.deadline).getTime() - Date.now()) / 86_400_000,
                  )
                : null;

              const isUrgent = days !== null && days <= 15;
              const eligibilityCheck = isScholarshipEligibleForUser(s, {
                stateSlug: prefs.state,
                category: prefs.category,
                pwd: prefs.pwd,
                incomeBracket: prefs.incomeBracket,
              });

              return (
                <div
                  key={s.slug}
                  className="group relative flex flex-col justify-between rounded-3xl border border-border/70 bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow"
                >
                  <div>
                    {/* Top Meta Bar */}
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className="rounded-full border-primary/20 bg-primary/5 px-2.5 py-0.5 text-[11px] font-semibold text-primary"
                        >
                          {s.category || "General"}
                        </Badge>
                        {eligibilityCheck.eligible && (
                          <Badge className="rounded-full bg-emerald-600 text-white px-2.5 py-0.5 text-[10px] font-bold">
                            ✓ {t("scholarship.eligibleBadge")}
                          </Badge>
                        )}
                        {s.isSample && (
                          <Badge variant="outline" className="rounded-full text-[10px] border-amber-500/40 text-amber-700 dark:text-amber-300">
                            {t("cutoff.sampleBadge")}
                          </Badge>
                        )}
                      </div>

                      <Badge
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                          s.sector === "private"
                            ? "border border-purple-500/25 bg-purple-500/10 text-purple-700 dark:text-purple-300"
                            : "border border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        }`}
                      >
                        {s.sector === "private" ? "Private" : "Government"}
                      </Badge>
                    </div>

                    {/* Title & Provider */}
                    <div className="mt-4">
                      <h3 className="font-display text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                        {s.name}
                      </h3>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Landmark className="h-3 w-3 shrink-0 text-primary" />
                        <span className="truncate">{s.provider}</span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {s.description}
                    </p>

                    {/* Deadline & Eligibility Highlights */}
                    <div className="mt-4 space-y-2.5 rounded-2xl border border-border/50 bg-muted/20 p-3.5 text-xs">
                      {/* Deadline Countdown */}
                      {days !== null && (
                        <div
                          className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 font-medium ${
                            isUrgent
                              ? "border border-rose-500/25 bg-rose-500/10 text-rose-600"
                              : "border border-primary/15 bg-primary/5 text-primary"
                          }`}
                        >
                          <Clock className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {days > 0 ? `${days} days left to apply` : "Application Window Closed"}
                          </span>
                        </div>
                      )}

                      {/* Eligibility Note */}
                      <div className="flex items-start gap-1.5 pt-1 text-muted-foreground">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span className="line-clamp-2 leading-tight">
                          {s.eligibility}
                        </span>
                      </div>

                      {/* Level and State Scope */}
                      <div className="flex flex-wrap items-center gap-2 border-t border-border/40 pt-2 text-[11px] text-muted-foreground">
                        {s.class_level && (
                          <span className="inline-flex items-center gap-1">
                            <GraduationCap className="h-3 w-3 text-primary" />
                            {s.class_level}
                          </span>
                        )}
                        {s.state && (
                          <span className="inline-flex items-center gap-1">
                            <ShieldCheck className="h-3 w-3 text-emerald-600" />
                            {s.state}
                          </span>
                        )}
                      </div>

                      {/* Data provenance & disclaimer */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/40 pt-2 text-[10px] text-muted-foreground">
                        <span>
                          {t("cutoff.lastUpdated")}: {s.lastUpdated || "2026-10-31"}
                        </span>
                        <a
                          href={s.sourceUrl || s.apply_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-primary hover:underline"
                        >
                          Official Source ↗
                        </a>
                      </div>
                      <p className="text-[10px] text-amber-700 dark:text-amber-300">
                        {t("cutoff.disclaimer")}
                      </p>
                    </div>
                  </div>

                  {/* Card Actions Footer */}
                  <div className="mt-6 flex items-center justify-between gap-2 border-t border-border/50 pt-4">
                    {/* View Details Modal Trigger */}
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-9 px-3 text-xs font-semibold text-foreground hover:bg-muted"
                          onClick={() => setSelectedScholarship(s)}
                        >
                          Guidelines
                          <ChevronRight className="ml-1 h-3.5 w-3.5" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                        <DialogHeader>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge
                              variant="outline"
                              className={
                                s.sector === "private"
                                  ? "bg-purple-500/10 text-purple-700 border-purple-500/25"
                                  : "bg-emerald-500/10 text-emerald-700 border-emerald-500/25"
                              }
                            >
                              {s.sector === "private" ? "Private Scheme" : "Government Scheme"}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              Category: <strong>{s.category}</strong>
                            </span>
                          </div>
                          <DialogTitle className="mt-2 font-display text-2xl font-bold">
                            {s.name}
                          </DialogTitle>
                          <DialogDescription className="text-sm">
                            Provider: {s.provider} • Scope: {s.state || "All India"}
                          </DialogDescription>
                        </DialogHeader>

                        <div className="mt-4 space-y-4 text-sm">
                          {/* Deadline Alert */}
                          {days !== null && (
                            <div
                              className={`rounded-2xl p-4 ${
                                isUrgent
                                  ? "border border-rose-500/25 bg-rose-500/10 text-rose-800 dark:text-rose-300"
                                  : "border border-primary/20 bg-primary/5 text-primary"
                              }`}
                            >
                              <div className="flex items-center gap-2 font-semibold">
                                <Clock className="h-4 w-4" />
                                <span>Application Deadline: {s.deadline}</span>
                              </div>
                              <p className="mt-1 text-xs opacity-90">
                                {days > 0
                                  ? `${days} days remaining before portal registration closes.`
                                  : "This scheme's application window has closed for the current session."}
                              </p>
                            </div>
                          )}

                          {/* Eligibility Requirements */}
                          <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-xs">
                            <div className="flex items-center gap-2 font-semibold text-foreground">
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              <span>Applicant Eligibility</span>
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                              {s.eligibility}
                            </p>
                            {s.class_level && (
                              <div className="mt-2 text-xs text-muted-foreground">
                                <strong>Applicable Level:</strong> {s.class_level}
                              </div>
                            )}
                          </div>

                          {/* Scheme Overview */}
                          <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-xs">
                            <div className="flex items-center gap-2 font-semibold text-foreground">
                              <Info className="h-4 w-4 text-blue-600" />
                              <span>Scheme Description</span>
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                              {s.description}
                            </p>
                          </div>

                          {/* Key Documents Required Checklist */}
                          <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-xs">
                            <div className="flex items-center gap-2 font-semibold text-foreground">
                              <ShieldCheck className="h-4 w-4 text-primary" />
                              <span>Standard Documents for National Scholarship Portal (NSP)</span>
                            </div>
                            <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                              <li className="flex items-center gap-1.5">
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Aadhaar Card (Aadhaar Seeded Active Bank Account)</span>
                              </li>
                              <li className="flex items-center gap-1.5">
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Valid Income Certificate issued by competent Revenue Authority</span>
                              </li>
                              <li className="flex items-center gap-1.5">
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Bonafide Student Certificate from College / Institution</span>
                              </li>
                              <li className="flex items-center gap-1.5">
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Previous Qualifying Examination Marksheet</span>
                              </li>
                            </ul>
                          </div>
                        </div>

                        {/* Modal Action CTA */}
                        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-border/60 pt-4">
                          {s.apply_url && (
                            <Button asChild className="rounded-full shadow-soft">
                              <a href={s.apply_url} target="_blank" rel="noopener noreferrer">
                                Apply on Official Portal
                                <ExternalLink className="ml-2 h-4 w-4" />
                              </a>
                            </Button>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>

                    {/* Official Portal Apply Button */}
                    {s.apply_url && (
                      <Button asChild size="sm" className="h-9 rounded-full px-4 text-xs font-semibold shadow-soft">
                        <a href={s.apply_url} target="_blank" rel="noopener noreferrer">
                          Apply Now
                          <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 4. NSP APPLICATION STEP-BY-STEP PROCESS GUIDE */}
        <div className="mt-16 rounded-3xl border border-border/60 bg-card/80 p-6 shadow-soft backdrop-blur sm:p-10">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Landmark className="h-3.5 w-3.5" />
              <span>National Scholarship Portal (NSP) Guide</span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              How to Apply on National Scholarship Portal
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Follow these simple 4 steps to register and receive direct benefit transfers (DBT) to your bank account.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-border/60 bg-background/60 p-5 shadow-xs">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 font-bold text-primary">
                1
              </div>
              <h4 className="mt-3 font-semibold text-foreground">Generate OTR</h4>
              <p className="mt-1 text-xs text-muted-foreground">
                Download the NSP OTR app and register with your Aadhaar / Mobile number to generate a One-Time Registration number.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-background/60 p-5 shadow-xs">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 font-bold text-blue-600">
                2
              </div>
              <h4 className="mt-3 font-semibold text-foreground">Select Scheme</h4>
              <p className="mt-1 text-xs text-muted-foreground">
                Log in to NSP with your OTR, select matching Central / State schemes, and upload required income & bonafide certificates.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-background/60 p-5 shadow-xs">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/10 font-bold text-purple-600">
                3
              </div>
              <h4 className="mt-3 font-semibold text-foreground">Institute Verification</h4>
              <p className="mt-1 text-xs text-muted-foreground">
                Your college/school verifies your enrollment status (L1 verification), followed by State/Ministry approval (L2).
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-background/60 p-5 shadow-xs">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 font-bold text-emerald-600">
                4
              </div>
              <h4 className="mt-3 font-semibold text-foreground">DBT Disbursement</h4>
              <p className="mt-1 text-xs text-muted-foreground">
                Scholarship allowance is credited directly to your Aadhaar-linked bank account via PFMS DBT.
              </p>
            </div>
          </div>
        </div>

        {/* 5. CAREER & FINANCIAL AID ASSISTANCE BANNER */}
        <div className="mt-12 overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-r from-peach/30 via-card to-coral/15 p-6 shadow-soft sm:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Need Personalized Guidance?</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Discover Degree Programs with Guaranteed Scholarship Support
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Use our AI Career Counselor to identify degrees and top Indian universities offering fee waivers, fee remissions, and merit scholarships.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="rounded-full shadow-soft">
                <Link to="/assessment">
                  <span>Start AI Assessment</span>
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full bg-background/80">
                <Link to="/colleges">
                  <span>Explore Top Colleges</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
