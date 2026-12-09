import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { exams, type Exam } from "@/data/exams";
import { INDIA_STATES_AND_UTS, findIndiaState } from "@/data/india";
import { useI18n, localized } from "@/lib/i18n";
import { usePersonalization } from "@/lib/personalization";
import { filterExams } from "@/lib/filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SaveButton } from "@/components/site/SaveButton";
import { LiveExamsPanel } from "@/components/exams/LiveExamsPanel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Search,
  Calendar,
  ShieldCheck,
  GraduationCap,
  ExternalLink,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Clock,
  Building2,
  Bell,
  RotateCcw,
  FileText,
  ArrowRight,
  HelpCircle,
  Layers,
  ChevronRight,
} from "lucide-react";

export const Route = createFileRoute("/exams")({
  validateSearch: (search: Record<string, unknown>) => ({
    state: typeof search.state === "string" ? search.state : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Entrance Exams Directory 2026–2027 — CareerPath India" },
      {
        name: "description",
        content:
          "Explore major Indian entrance exams — eligibility criteria, exam patterns, conducting bodies, syllabus topics, and official registration portals at a glance.",
      },
    ],
  }),
  component: ExamsPage,
});

const LEVEL_STYLES: Record<string, { label: string; badge: string; border: string }> = {
  UG: {
    label: "Undergraduate (UG)",
    badge: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/25",
    border: "border-blue-500/20",
  },
  PG: {
    label: "Postgraduate (PG)",
    badge: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25",
    border: "border-purple-500/20",
  },
  Govt: {
    label: "Government & Civil Services",
    badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
    border: "border-emerald-500/20",
  },
  School: {
    label: "School / Olympiad",
    badge: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
    border: "border-amber-500/20",
  },
};

function ExamsPage() {
  const { state: searchState } = Route.useSearch();
  const { t, lang } = useI18n();
  const { prefs, setStateSlug } = usePersonalization();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<string>("ALL");
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);

  useEffect(() => {
    if (searchState) {
      const matched = findIndiaState(searchState);
      if (matched && matched.slug !== prefs.state) {
        setStateSlug(matched.slug);
      }
    }
  }, [searchState, prefs.state, setStateSlug]);

  // Filtered exams calculation
  const filteredExams = useMemo(() => {
    return filterExams(exams, {
      q: searchQuery,
      level: selectedLevel,
      stateSlug: prefs.state,
      lang,
    });
  }, [searchQuery, selectedLevel, prefs.state, lang]);

  // Statistics
  const ugCount = exams.filter((e) => e.level === "UG").length;
  const pgCount = exams.filter((e) => e.level === "PG").length;
  const govtCount = exams.filter((e) => e.level === "Govt").length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-cream/30 to-background">
      {/* 1. HERO HEADER */}
      <section className="relative overflow-hidden border-b border-border/50 bg-gradient-to-br from-peach/25 via-background to-coral/10 py-12 md:py-16">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary shadow-xs">
              <Sparkles className="h-3.5 w-3.5" />
              <span>National Entrance Exams Directory • 2026–2027 Calendar</span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
              Major Entrance Exams in{" "}
              <span className="bg-gradient-to-r from-primary via-coral to-pink-500 bg-clip-text text-transparent">
                India
              </span>
            </h1>

            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Official eligibility criteria, exam patterns, conducting bodies, and verified portals for Engineering, Medical, Law, Management, and Government Services.
            </p>

            {/* Quick Live Alerts Link Banner */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="sm" className="rounded-full shadow-soft">
                <Link to="/_authenticated/exam-updates" preload={false}>
                  <Bell className="mr-2 h-4 w-4" />
                  Live Exam Updates & AI Prep
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="rounded-full bg-background/80">
                <Link to="/assessment" preload={false}>
                  <GraduationCap className="mr-2 h-4 w-4 text-primary" />
                  Stream & Career Matcher
                </Link>
              </Button>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-2xl border border-border/60 bg-card/80 p-4 text-center shadow-soft backdrop-blur">
              <div className="text-2xl font-bold text-primary sm:text-3xl">{exams.length}+</div>
              <div className="text-xs font-medium text-muted-foreground sm:text-sm">Major National Exams</div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card/80 p-4 text-center shadow-soft backdrop-blur">
              <div className="text-2xl font-bold text-blue-600 sm:text-3xl">{ugCount}</div>
              <div className="text-xs font-medium text-muted-foreground sm:text-sm">Undergraduate (UG)</div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card/80 p-4 text-center shadow-soft backdrop-blur">
              <div className="text-2xl font-bold text-purple-600 sm:text-3xl">{pgCount}</div>
              <div className="text-xs font-medium text-muted-foreground sm:text-sm">Postgraduate (PG)</div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card/80 p-4 text-center shadow-soft backdrop-blur">
              <div className="text-2xl font-bold text-emerald-600 sm:text-3xl">{govtCount}</div>
              <div className="text-xs font-medium text-muted-foreground sm:text-sm">Govt & Public Service</div>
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
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by exam name (e.g. JEE, NEET, UPSC), conducting body, or syllabus..."
                className="h-11 rounded-full pl-10 pr-10 text-sm shadow-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Level Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedLevel("ALL")}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  selectedLevel === "ALL"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                All Exams ({exams.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedLevel("UG")}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  selectedLevel === "UG"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-muted/60 text-muted-foreground hover:bg-blue-500/10 hover:text-blue-600"
                }`}
              >
                UG (After 12th)
              </button>
              <button
                type="button"
                onClick={() => setSelectedLevel("PG")}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  selectedLevel === "PG"
                    ? "bg-purple-600 text-white shadow-sm"
                    : "bg-muted/60 text-muted-foreground hover:bg-purple-500/10 hover:text-purple-600"
                }`}
              >
                PG (Graduates)
              </button>
              <button
                type="button"
                onClick={() => setSelectedLevel("Govt")}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  selectedLevel === "Govt"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-muted/60 text-muted-foreground hover:bg-emerald-500/10 hover:text-emerald-600"
                }`}
              >
                Govt Services
              </button>
            </div>
          </div>

          {/* Filter Status & State Filter */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/40 pt-3 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                Showing <strong className="text-foreground">{filteredExams.length}</strong> of {exams.length} entrance exams
              </span>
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
            </div>
            {(searchQuery || selectedLevel !== "ALL" || prefs.state !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedLevel("ALL");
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

        {/* 3. EXAMS DIRECTORY CARDS GRID */}
        {filteredExams.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-border/80 bg-card/60 p-12 text-center shadow-soft">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/60" />
            <h3 className="mt-4 font-display text-lg font-semibold">No entrance exams found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try adjusting your search query or switching to all exam levels.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setSelectedLevel("ALL");
              }}
              className="mt-4 rounded-full"
            >
              Reset all filters
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredExams.map((ex) => {
              const levelMeta = LEVEL_STYLES[ex.level] || LEVEL_STYLES.UG;
              return (
                <div
                  key={ex.slug}
                  className="group relative flex flex-col justify-between rounded-3xl border border-border/70 bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow"
                >
                  <div>
                    {/* Top Meta Bar */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${levelMeta.badge}`}
                        >
                          {ex.level}
                        </Badge>
                        <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                          <ShieldCheck className="h-3 w-3 text-primary" />
                          {ex.conducting}
                        </span>
                      </div>
                      <SaveButton kind="exam" slug={ex.slug} />
                    </div>

                    {/* Exam Name & Scope */}
                    <div className="mt-4">
                      <h3 className="font-display text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                        {localized(ex.name, lang)}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                        {localized(ex.description, lang)}
                      </p>
                    </div>

                    {/* Timeline / Dates Banner */}
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-primary/15 bg-primary/5 px-3 py-2 text-xs font-medium text-primary">
                      <Calendar className="h-4 w-4 shrink-0 text-primary" />
                      <span className="truncate">{ex.dates}</span>
                    </div>

                    {/* Eligibility & Pattern Highlights */}
                    <div className="mt-4 space-y-2.5 rounded-2xl border border-border/50 bg-muted/20 p-3.5 text-xs">
                      <div>
                        <div className="flex items-center gap-1.5 font-semibold text-foreground">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          <span>{t("label.eligibility")}</span>
                        </div>
                        <p className="mt-1 line-clamp-2 pl-5 text-muted-foreground">
                          {localized(ex.eligibility, lang)}
                        </p>
                      </div>

                      <div className="border-t border-border/40 pt-2">
                        <div className="flex items-center gap-1.5 font-semibold text-foreground">
                          <FileText className="h-3.5 w-3.5 text-blue-600" />
                          <span>{t("label.pattern")}</span>
                        </div>
                        <p className="mt-1 line-clamp-2 pl-5 text-muted-foreground">
                          {localized(ex.pattern, lang)}
                        </p>
                      </div>
                    </div>

                    {/* Syllabus Topic Chips */}
                    {ex.syllabus && ex.syllabus.length > 0 && (
                      <div className="mt-4">
                        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Key Syllabus Topics
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {ex.syllabus.map((topic, i) => (
                            <span
                              key={i}
                              className="rounded-lg border border-border/60 bg-background px-2 py-0.5 text-[11px] font-medium text-foreground/80"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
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
                          onClick={() => setSelectedExam(ex)}
                        >
                          Full Details
                          <ChevronRight className="ml-1 h-3.5 w-3.5" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                        <DialogHeader>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className={levelMeta.badge}>
                              {levelMeta.label}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              Conducted by <strong>{ex.conducting}</strong>
                            </span>
                          </div>
                          <DialogTitle className="mt-2 font-display text-2xl font-bold">
                            {localized(ex.name, lang)}
                          </DialogTitle>
                          <DialogDescription className="text-sm">
                            {localized(ex.description, lang)}
                          </DialogDescription>
                        </DialogHeader>

                        <div className="mt-4 space-y-4 text-sm">
                          {/* Schedule */}
                          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                            <div className="flex items-center gap-2 font-semibold text-primary">
                              <Calendar className="h-4 w-4" />
                              <span>Important Schedule & Dates</span>
                            </div>
                            <p className="mt-1 text-sm font-medium text-foreground">{ex.dates}</p>
                          </div>

                          {/* Eligibility */}
                          <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-xs">
                            <div className="flex items-center gap-2 font-semibold text-foreground">
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              <span>Eligibility Criteria</span>
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                              {localized(ex.eligibility, lang)}
                            </p>
                          </div>

                          {/* Exam Pattern */}
                          <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-xs">
                            <div className="flex items-center gap-2 font-semibold text-foreground">
                              <FileText className="h-4 w-4 text-blue-600" />
                              <span>Test Pattern & Structure</span>
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                              {localized(ex.pattern, lang)}
                            </p>
                          </div>

                          {/* Syllabus breakdown */}
                          <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-xs">
                            <div className="flex items-center gap-2 font-semibold text-foreground">
                              <BookOpen className="h-4 w-4 text-purple-600" />
                              <span>Syllabus & Core Domains</span>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {ex.syllabus.map((s, idx) => (
                                <Badge key={idx} variant="secondary" className="px-2.5 py-1 text-xs">
                                  {s}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Modal Action CTA */}
                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
                          <Button asChild className="rounded-full">
                            <a href={ex.website} target="_blank" rel="noopener noreferrer">
                              Visit Official Portal
                              <ExternalLink className="ml-2 h-4 w-4" />
                            </a>
                          </Button>
                          <SaveButton kind="exam" slug={ex.slug} />
                        </div>
                      </DialogContent>
                    </Dialog>

                    {/* Official Registration Website Button */}
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-full border-border/70 px-3 text-xs font-medium hover:border-primary hover:text-primary"
                    >
                      <a href={ex.website} target="_blank" rel="noopener noreferrer">
                        <span>Official Portal</span>
                        <ExternalLink className="ml-1.5 h-3.5 w-3.5 text-muted-foreground" />
                      </a>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 4. REAL-TIME EXAM UPDATES COMPONENT EMBED */}
        <div className="mt-16">
          <LiveExamsPanel />
        </div>

        {/* 5. CAREER & EXAM PREP GUIDANCE CALLOUT BANNER */}
        <div className="mt-16 overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-r from-peach/30 via-card to-coral/15 p-6 shadow-soft sm:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Not sure which entrance exam you need?</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Find Your Best-Fit Degree & Entrance Exam with AI
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Take our 10-minute aptitude and interest assessment to uncover the right college degrees, required entrance tests, and personalized prep timelines.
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
                <Link to="/careers">
                  <span>Browse 500+ Careers</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
