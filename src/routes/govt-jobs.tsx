import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { LOCAL_GOVT_JOBS, type GovtJobListing } from "@/data/govt-jobs";
import { INDIA_STATES_AND_UTS, findIndiaState } from "@/data/india";
import { usePersonalization } from "@/lib/personalization";
import { useI18n } from "@/lib/i18n";
import { filterGovtJobs } from "@/lib/filters";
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
  Briefcase,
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
  MapPin,
  Users,
  IndianRupee,
  FileText,
} from "lucide-react";

export const Route = createFileRoute("/govt-jobs")({
  validateSearch: (search: Record<string, unknown>) => ({
    state: typeof search.state === "string" ? search.state : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Latest Sarkari Naukri & Government Jobs 2026–2027 — CareerPath India" },
      {
        name: "description",
        content:
          "Explore active central and state government job openings across ISRO, DRDO, PSUs, Universities, and Commissions with official notification links and deadlines.",
      },
    ],
  }),
  component: JobsPage,
});

function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function JobsPage() {
  const { state: searchState } = Route.useSearch();
  const { t } = useI18n();
  const { prefs, setStateSlug } = usePersonalization();
  const [q, setQ] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedJob, setSelectedJob] = useState<GovtJobListing | null>(null);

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
    data = LOCAL_GOVT_JOBS,
    isError,
    isFetching,
    isFetched,
    refetch,
  } = useQuery({
    queryKey: ["govt_jobs"],
    queryFn: async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8_000);

      try {
        const { data, error } = await supabase
          .from("govt_jobs")
          .select("*")
          .eq("is_active", true)
          .or(`last_date.is.null,last_date.gte.${today}`)
          .order("last_date", { ascending: true })
          .abortSignal(controller.signal);
        if (error) throw error;

        if (data && data.length > 0) {
          return data as GovtJobListing[];
        }
        return LOCAL_GOVT_JOBS;
      } catch (err) {
        return LOCAL_GOVT_JOBS;
      } finally {
        clearTimeout(timeout);
      }
    },
    initialData: LOCAL_GOVT_JOBS,
    retry: false,
    refetchInterval: 60_000,
  });

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | undefined;
    try {
      channel = supabase
        .channel("govt-jobs-live-updates")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "govt_jobs" },
          () => {
            void queryClient.invalidateQueries({ queryKey: ["govt_jobs"] });
          },
        )
        .subscribe();
    } catch {
      // Supabase unconfigured or offline fallback
    }

    return () => {
      if (channel) void supabase.removeChannel(channel);
    };
  }, [queryClient]);

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    data.forEach((j) => {
      if (j.category) set.add(j.category);
    });
    return Array.from(set);
  }, [data]);

  // Total vacancies calculation
  const totalVacancies = useMemo(() => {
    return data.reduce((acc, curr) => acc + (curr.vacancies || 0), 0);
  }, [data]);

  const filtered = useMemo(() => {
    return filterGovtJobs(data, {
      q,
      selectedCategory,
      stateSlug: prefs.state,
      today,
    });
  }, [data, q, selectedCategory, prefs.state, today]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-cream/30 to-background">
      {/* 1. HERO BANNER */}
      <section className="relative overflow-hidden border-b border-border/50 bg-gradient-to-br from-peach/25 via-background to-coral/10 py-12 md:py-16">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary shadow-xs">
              <Briefcase className="h-3.5 w-3.5" />
              <span>Central & State Recruitment • Live Notifications</span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
              Latest Sarkari{" "}
              <span className="bg-gradient-to-r from-primary via-coral to-pink-500 bg-clip-text text-transparent">
                Naukri
              </span>
            </h1>

            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Verified public recruitment openings across ISRO, DRDO, PSUs, Central Universities, and State Commissions. Check eligibility and official notifications.
            </p>

            {/* Quick Links */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="sm" className="rounded-full shadow-soft">
                <Link to="/exams">
                  <Landmark className="mr-2 h-4 w-4" />
                  National Entrance & Govt Exams
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="rounded-full bg-background/80">
                <Link to="/assessment">
                  <Sparkles className="mr-2 h-4 w-4 text-primary" />
                  AI Career & Stream Matcher
                </Link>
              </Button>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-2xl border border-border/60 bg-card/80 p-4 text-center shadow-soft backdrop-blur">
              <div className="text-2xl font-bold text-primary sm:text-3xl">{data.length}+</div>
              <div className="text-xs font-medium text-muted-foreground sm:text-sm">Active Recruitments</div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card/80 p-4 text-center shadow-soft backdrop-blur">
              <div className="text-2xl font-bold text-emerald-600 sm:text-3xl">{totalVacancies}+</div>
              <div className="text-xs font-medium text-muted-foreground sm:text-sm">Total Vacancies</div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card/80 p-4 text-center shadow-soft backdrop-blur">
              <div className="text-2xl font-bold text-blue-600 sm:text-3xl">Pan-India</div>
              <div className="text-xs font-medium text-muted-foreground sm:text-sm">Central & State Bodies</div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card/80 p-4 text-center shadow-soft backdrop-blur">
              <div className="text-2xl font-bold text-purple-600 sm:text-3xl">100%</div>
              <div className="text-xs font-medium text-muted-foreground sm:text-sm">Official Gazette Links</div>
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
                placeholder="Search by job title, organization (ISRO, DRDO, RGIPT), or qualification..."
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

            {/* Category Quick Filter Select / Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  selectedCategory === "ALL"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                All Openings ({data.length})
              </button>
              {categories.slice(0, 4).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCategory(c)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                    selectedCategory === c
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-muted/60 text-muted-foreground hover:bg-emerald-500/10 hover:text-emerald-600"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Extended Category Pills if > 4 */}
          {categories.length > 4 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-border/40 pt-3">
              <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                More Disciplines:
              </span>
              {categories.slice(4).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCategory(c)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    selectedCategory === c
                      ? "bg-primary/20 text-primary font-semibold"
                      : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {/* Database Live Sync & Status Bar */}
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
                  Syncing government job notices…
                </span>
              )}
              {isFetched && !isError && !isFetching && (
                <span className="flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Live recruitment feed active · Verified notifications
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
              <select
                aria-label={t("personalize.stateLabel")}
                value={prefs.state}
                onChange={(e) => setStateSlug(e.target.value)}
                className="h-8 rounded-full border border-input bg-background px-3 text-xs text-foreground"
              >
                <option value="all">{t("personalize.allStates")}</option>
                {INDIA_STATES_AND_UTS.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </select>
              <span>
                Showing <strong className="text-foreground">{filtered.length}</strong> of {data.length} openings
              </span>
              {(q || selectedCategory !== "ALL" || prefs.state !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    setSelectedCategory("ALL");
                    setStateSlug("all");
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

        {/* 3. GOVT JOBS CARDS GRID */}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-border/80 bg-card/60 p-12 text-center shadow-soft">
            <Briefcase className="mx-auto h-12 w-12 text-muted-foreground/60" />
            <h3 className="mt-4 font-display text-lg font-semibold">No openings found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try adjusting your search query or selecting all categories.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQ("");
                setSelectedCategory("ALL");
              }}
              className="mt-4 rounded-full"
            >
              Reset all filters
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {filtered.map((j) => {
              const days = j.last_date
                ? Math.ceil(
                    (new Date(j.last_date).getTime() - Date.now()) / 86_400_000,
                  )
                : null;

              const isUrgent = days !== null && days <= 5;

              return (
                <div
                  key={j.id}
                  className="group relative flex flex-col justify-between rounded-3xl border border-border/70 bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow"
                >
                  <div>
                    {/* Top Meta Bar */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className="rounded-full border-primary/25 bg-primary/5 px-2.5 py-0.5 text-[11px] font-semibold text-primary"
                        >
                          {j.category}
                        </Badge>
                        {j.location && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                            <MapPin className="h-3 w-3 text-emerald-600" />
                            {j.location}
                          </span>
                        )}
                      </div>

                      {/* Urgency Badge */}
                      {days !== null && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isUrgent
                              ? "border border-rose-500/25 bg-rose-500/10 text-rose-600"
                              : "border border-primary/20 bg-primary/5 text-primary"
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          {days > 0 ? `${days} days left` : "Closed"}
                        </span>
                      )}
                    </div>

                    {/* Job Title & Organization */}
                    <div className="mt-4">
                      <h3 className="font-display text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                        {j.title}
                      </h3>
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                        <span>{j.organization}</span>
                      </div>
                    </div>

                    {/* Description preview */}
                    {j.description && (
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {j.description}
                      </p>
                    )}

                    {/* Key Attributes 2x2 Matrix */}
                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                      {/* Vacancies */}
                      <div className="rounded-xl border border-border/50 bg-muted/30 p-2.5">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          <Users className="h-3 w-3 text-primary" />
                          <span>Vacancies</span>
                        </div>
                        <div className="mt-1 font-bold text-foreground">
                          {j.vacancies ? `${j.vacancies.toLocaleString("en-IN")} Posts` : "Multiple Posts"}
                        </div>
                      </div>

                      {/* Salary / Pay scale */}
                      <div className="rounded-xl border border-border/50 bg-muted/30 p-2.5">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          <IndianRupee className="h-3 w-3 text-emerald-600" />
                          <span>Salary / Pay Scale</span>
                        </div>
                        <div className="mt-1 truncate font-bold text-foreground">
                          {j.salary_range || "As per Govt Rules"}
                        </div>
                      </div>

                      {/* Qualification */}
                      <div className="col-span-2 rounded-xl border border-border/50 bg-muted/30 p-2.5">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          <GraduationCap className="h-3 w-3 text-blue-600" />
                          <span>Qualification Criteria</span>
                        </div>
                        <div className="mt-1 line-clamp-2 text-muted-foreground">
                          {j.qualification || "Refer to official advertisement for discipline details."}
                        </div>
                      </div>
                    </div>

                    {/* Closing Date Alert Banner */}
                    {j.last_date && (
                      <div
                        className={`mt-4 flex items-center justify-between rounded-xl px-3 py-2 text-xs ${
                          isUrgent
                            ? "border border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300 font-medium"
                            : "border border-border/60 bg-muted/20 text-muted-foreground"
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>
                            Last Date:{" "}
                            <strong>
                              {new Date(j.last_date).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}
                            </strong>
                          </span>
                        </span>
                        {isUrgent && <span className="font-bold text-rose-600">Apply Promptly!</span>}
                      </div>
                    )}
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
                          onClick={() => setSelectedJob(j)}
                        >
                          Notice Details
                          <ChevronRight className="ml-1 h-3.5 w-3.5" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                        <DialogHeader>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className="border-primary/30 text-primary">
                              {j.category}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {j.organization}
                            </span>
                          </div>
                          <DialogTitle className="mt-2 font-display text-2xl font-bold">
                            {j.title}
                          </DialogTitle>
                          <DialogDescription className="text-sm">
                            Location: {j.location || "Pan-India"} • Vacancies: {j.vacancies ?? "See notice"}
                          </DialogDescription>
                        </DialogHeader>

                        <div className="mt-4 space-y-4 text-sm">
                          {/* Key Summary */}
                          <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-2xl border border-border/60 bg-card p-3.5 shadow-xs">
                              <span className="text-xs text-muted-foreground">Pay Matrix / Remuneration</span>
                              <p className="mt-1 font-bold text-foreground">{j.salary_range || "As per Rules"}</p>
                            </div>
                            <div className="rounded-2xl border border-border/60 bg-card p-3.5 shadow-xs">
                              <span className="text-xs text-muted-foreground">Age Requirement</span>
                              <p className="mt-1 font-bold text-foreground">{j.age_limit || "Relaxation as per norms"}</p>
                            </div>
                          </div>

                          {/* Qualification */}
                          <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-xs">
                            <div className="flex items-center gap-2 font-semibold text-foreground">
                              <GraduationCap className="h-4 w-4 text-blue-600" />
                              <span>Required Qualifications & Experience</span>
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                              {j.qualification || "Check official gazette notification."}
                            </p>
                          </div>

                          {/* Overview / Scope */}
                          {j.description && (
                            <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-xs">
                              <div className="flex items-center gap-2 font-semibold text-foreground">
                                <Info className="h-4 w-4 text-primary" />
                                <span>Recruitment Overview</span>
                              </div>
                              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                                {j.description}
                              </p>
                            </div>
                          )}

                          {/* Important Timeline */}
                          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                            <div className="flex items-center gap-2 font-semibold text-primary">
                              <Calendar className="h-4 w-4" />
                              <span>Dates & Selection Window</span>
                            </div>
                            <div className="mt-2 space-y-1 text-xs">
                              <div>Last Date to Submit Online Application: <strong>{j.last_date || "Open"}</strong></div>
                              {j.exam_date && <div>Tentative Exam / Interview Schedule: <strong>{j.exam_date}</strong></div>}
                            </div>
                          </div>

                          {/* Checklist */}
                          <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-xs">
                            <div className="flex items-center gap-2 font-semibold text-foreground">
                              <ShieldCheck className="h-4 w-4 text-emerald-600" />
                              <span>Pre-Application Checklist</span>
                            </div>
                            <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                              <li className="flex items-center gap-1.5">
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Verify category-wise reservation and age relaxation eligibility</span>
                              </li>
                              <li className="flex items-center gap-1.5">
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Keep scanned marksheets, photo, signature and ID proof ready</span>
                              </li>
                              <li className="flex items-center gap-1.5">
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Note registration/application number for admit card downloading</span>
                              </li>
                            </ul>
                          </div>
                        </div>

                        {/* Modal Action CTA */}
                        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-border/60 pt-4">
                          {j.apply_url && (
                            <Button asChild className="rounded-full shadow-soft">
                              <a href={j.apply_url} target="_blank" rel="noopener noreferrer">
                                Open Official Notification
                                <ExternalLink className="ml-2 h-4 w-4" />
                              </a>
                            </Button>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>

                    {/* Official Portal Apply Button */}
                    {j.apply_url && (
                      <Button asChild size="sm" className="h-9 rounded-full px-4 text-xs font-semibold shadow-soft">
                        <a href={j.apply_url} target="_blank" rel="noopener noreferrer">
                          Apply / Notice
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

        {/* 4. SARKARI EXAM & RECRUITMENT ROADMAP GUIDE */}
        <div className="mt-16 rounded-3xl border border-border/60 bg-card/80 p-6 shadow-soft backdrop-blur sm:p-10">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Landmark className="h-3.5 w-3.5" />
              <span>Public Service Hiring Blueprint</span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Understanding Indian Public Sector Recruitment
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Explore the key hiring pathways across central commissions, autonomous R&D bodies, and state departments.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border/60 bg-background/60 p-5 shadow-xs">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 font-bold text-primary">
                1
              </div>
              <h4 className="mt-3 font-semibold text-foreground">Commission Exams</h4>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                UPSC CSE, SSC CGL, and State PSCs recruit annually for permanent Group A/B/C administrative cadres through multi-tier tests (Prelims, Mains & Interview).
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-background/60 p-5 shadow-xs">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 font-bold text-blue-600">
                2
              </div>
              <h4 className="mt-3 font-semibold text-foreground">Direct Technical Hiring</h4>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Scientific organizations like ISRO, DRDO, BARC, and CSIR recruit directly via national GATE scores or dedicated written tests + technical interviews.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-background/60 p-5 shadow-xs">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 font-bold text-emerald-600">
                3
              </div>
              <h4 className="mt-3 font-semibold text-foreground">Institutional Projects</h4>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Premier institutes (IITs, NITs, Central Universities, RGIPT) appoint project associates and junior researchers for sponsored ministry projects with stipends and HRA.
              </p>
            </div>
          </div>
        </div>

        {/* 5. CAREER & EXAM PREP GUIDANCE CALLOUT */}
        <div className="mt-12 overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-r from-peach/30 via-card to-coral/15 p-6 shadow-soft sm:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Preparing for Government Exams?</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Match Your Degree to the Right Sarkari Exams
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Discover which government exams (UPSC, SSC, Defence, Banking, Engineering Services) match your stream and age eligibility.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="rounded-full shadow-soft">
                <Link to="/exams">
                  <span>Explore Entrance Exams</span>
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full bg-background/80">
                <Link to="/assessment">
                  <span>Take Career Assessment</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
