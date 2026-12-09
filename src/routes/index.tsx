import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useI18n, localized } from "@/lib/i18n";
import { careers, careerCategories } from "@/data/careers";
import { colleges } from "@/data/colleges";
import { exams } from "@/data/exams";
import { translations } from "@/data/translations";
import { fetchCareers } from "@/lib/careers";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  Sparkles,
  TrendingUp,
  GraduationCap,
  BookOpen,
  Quote,
  Brain,
  Briefcase,
  Award,
  BellRing,
  Compass,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Star,
  Users,
  MapPin,
  Calendar,
  Flame,
  Building2,
  IndianRupee,
  Crown,
  Zap,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { ContactSection } from "@/components/site/ContactSection";
import { LaunchRibbon } from "@/components/site/LaunchRibbon";
import { FreeAccessBanner } from "@/components/site/FreeAccessBanner";
import { LanguageChips } from "@/components/site/LanguageSwitcher";
import { HeroPersonalizeBar } from "@/components/site/PersonalizeControls";
import { UpcomingDeadlinesWidget } from "@/components/deadlines/UpcomingDeadlinesWidget";
import { useFreeAccessCampaign } from "@/lib/campaign/campaign";
import { AdSlotLeaderboard } from "@/components/ads/AdSlotLeaderboard";
import { AdSlotFooter } from "@/components/ads/AdSlotFooter";

type HomepageStats = {
  careers: number;
  colleges: number;
  exams: number;
  scholarships: number;
  states: number;
  languages: number;
};

const fallbackStats: HomepageStats = {
  careers: careers.length,
  colleges: colleges.length,
  exams: exams.length,
  scholarships: 0,
  states: 28,
  languages: Object.keys(translations).length,
};

const POPULAR_SEARCHES = [
  { name: "IAS Officer", slug: "ias-officer", emoji: "🏛️" },
  { name: "Software Engineer", slug: "software-engineer", emoji: "💻" },
  { name: "Doctor (MBBS)", slug: "doctor-mbbs", emoji: "🩺" },
  { name: "Chartered Accountant", slug: "chartered-accountant", emoji: "📊" },
  { name: "Defence (NDA)", slug: "nda-officer", emoji: "🎖️" },
];

const CATEGORY_META: Record<
  string,
  {
    gradient: string;
    subtext: string;
    accent: string;
  }
> = {
  engineering: {
    gradient: "from-blue-500/10 via-blue-500/5 to-transparent border-blue-500/30 hover:border-blue-500/60",
    subtext: "Software, Data, AI, Mechanical, Civil",
    accent: "text-blue-600 bg-blue-500/10",
  },
  medical: {
    gradient: "from-emerald-500/10 via-emerald-500/5 to-transparent border-emerald-500/30 hover:border-emerald-500/60",
    subtext: "MBBS, Dental, Pharmacy, Biotech",
    accent: "text-emerald-600 bg-emerald-500/10",
  },
  commerce: {
    gradient: "from-amber-500/10 via-amber-500/5 to-transparent border-amber-500/30 hover:border-amber-500/60",
    subtext: "CA, Investment Banking, Fintech, CS",
    accent: "text-amber-600 bg-amber-500/10",
  },
  government: {
    gradient: "from-indigo-500/10 via-indigo-500/5 to-transparent border-indigo-500/30 hover:border-indigo-500/60",
    subtext: "UPSC CSE, State PSC, Defence, SSC",
    accent: "text-indigo-600 bg-indigo-500/10",
  },
  creative: {
    gradient: "from-rose-500/10 via-rose-500/5 to-transparent border-rose-500/30 hover:border-rose-500/60",
    subtext: "UI/UX, Animation, Journalism, Film",
    accent: "text-rose-600 bg-rose-500/10",
  },
  business: {
    gradient: "from-orange-500/10 via-orange-500/5 to-transparent border-orange-500/30 hover:border-orange-500/60",
    subtext: "Product, Startups, Consulting, MBA",
    accent: "text-orange-600 bg-orange-500/10",
  },
  science: {
    gradient: "from-teal-500/10 via-teal-500/5 to-transparent border-teal-500/30 hover:border-teal-500/60",
    subtext: "Data Science, Astrophysics, Research",
    accent: "text-teal-600 bg-teal-500/10",
  },
  law: {
    gradient: "from-purple-500/10 via-purple-500/5 to-transparent border-purple-500/30 hover:border-purple-500/60",
    subtext: "Corporate Law, Judiciary, IP Rights",
    accent: "text-purple-600 bg-purple-500/10",
  },
};

const CURATED_STORIES = [
  {
    id: "curated-1",
    student_name: "Rohit Deshmukh",
    city: "Nagpur, Maharashtra",
    journey: "Class 12 PCM → IIT Bombay (CSE)",
    story:
      "Choosing between Computer Science and Mechanical was a big dilemma. CareerPath's roadmap and syllabus tracker gave me complete clarity on JEE milestones and college cutoffs.",
  },
  {
    id: "curated-2",
    student_name: "Ananya Sharma",
    city: "Jaipur, Rajasthan",
    journey: "B.A. Graduate → UPSC CSE Aspirant",
    story:
      "The civil services career hierarchy and promotion timeline helped me choose my optional subject and structure my daily preparation with realistic goals.",
  },
  {
    id: "curated-3",
    student_name: "Aditya Menon",
    city: "Bengaluru, Karnataka",
    journey: "Class 12 PCMB → AI & Robotics",
    story:
      "I was torn between medicine and engineering. The AI assessment analyzed my curiosity for automation and robotics, pointing me toward the right colleges.",
  },
  {
    id: "curated-4",
    student_name: "Pooja Iyer",
    city: "Pune, Maharashtra",
    journey: "Class 12 Commerce → CA Intermediate",
    story:
      "Finding verified timelines for CA Foundation and articleship requirements in one place kept me disciplined and confident through exam season.",
  },
];

async function getActiveCount(table: "colleges" | "scholarships") {
  try {
    const { count, error } = await supabase
      .from(table)
      .select("id", { count: "exact", head: true })
      .eq("is_active", true);
    if (error) return null;
    return count ?? 0;
  } catch {
    return null;
  }
}

async function getHomepageStats(): Promise<HomepageStats> {
  const [careerResult, collegeCount, scholarshipCount] = await Promise.all([
    fetchCareers({}, 1, 1),
    getActiveCount("colleges"),
    getActiveCount("scholarships"),
  ]);

  return {
    ...fallbackStats,
    careers: careerResult.total,
    colleges:
      collegeCount && collegeCount > 0 ? collegeCount : fallbackStats.colleges,
    scholarships: scholarshipCount ?? fallbackStats.scholarships,
  };
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title:
          "CareerPath India — Careers, Colleges & Exams for Indian Students",
      },
      {
        name: "description",
        content:
          "Discover 500+ careers, top Indian colleges and entrance exams in English, हिन्दी and मराठी. Built for students from Class 10 to graduation.",
      },
      { property: "og:title", content: "CareerPath India" },
      {
        property: "og:description",
        content:
          "Career, college and exam guidance for Indian students — in your language.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: campaign } = useFreeAccessCampaign();
  const isFreeCampaignActive = campaign?.isFreeAccessActive === true;

  const [q, setQ] = useState("");
  const [storyName, setStoryName] = useState("");
  const [storyCity, setStoryCity] = useState("");
  const [storyJourney, setStoryJourney] = useState("");
  const [storyText, setStoryText] = useState("");
  const [storyConsent, setStoryConsent] = useState(false);
  const [storySubmitting, setStorySubmitting] = useState(false);

  const { data: stats = fallbackStats } = useQuery({
    queryKey: ["homepage-stats"],
    queryFn: getHomepageStats,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });

  const {
    data: studentStories = [],
    isLoading: storiesLoading,
    isError: storiesError,
  } = useQuery({
    queryKey: ["student-stories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("student_stories")
        .select("id, student_name, city, journey, story, is_verified")
        .eq("is_published", true)
        .eq("is_verified", true)
        .order("created_at", { ascending: false })
        .limit(6);
      if (error) throw error;
      return data ?? [];
    },
    retry: false,
    refetchInterval: 60_000,
  });

  async function submitStudentStory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !storyConsent || storySubmitting) return;

    setStorySubmitting(true);
    const { error } = await supabase.from("student_stories").insert({
      user_id: user.id,
      student_name: storyName.trim(),
      city: storyCity.trim() || null,
      journey: storyJourney.trim(),
      story: storyText.trim(),
      consent_to_publish: true,
    });
    setStorySubmitting(false);

    if (error) {
      toast.error("We couldn't submit your story. Please try again.");
      return;
    }

    setStoryName("");
    setStoryCity("");
    setStoryJourney("");
    setStoryText("");
    setStoryConsent(false);
    toast.success("Thanks! Your story is submitted for review.");
    void queryClient.invalidateQueries({ queryKey: ["student-stories"] });
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) {
      navigate({ to: "/careers", search: { q: q.trim() } });
    } else {
      navigate({ to: "/careers" });
    }
  };

  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return careers
      .filter((c) => localized(c.name, lang).toLowerCase().includes(s))
      .slice(0, 5);
  }, [q, lang]);

  return (
    <div className="flex flex-col">
      {/* Dynamic Launch Ribbon (hidden while Free Access Campaign Banner is active) */}
      {!isFreeCampaignActive && <LaunchRibbon />}

      {/* 3-Month Free Access Campaign Announcement Banner */}
      <FreeAccessBanner />

      {/* HERO SECTION */}
      <section className="relative mt-2 sm:mt-3 overflow-hidden">
        {/* Soft atmospheric background gradients */}
        <div className="absolute inset-0 -z-10 gradient-warm opacity-65" />
        <div
          className="pointer-events-none absolute -right-32 -top-40 -z-10 size-[32rem] rounded-full opacity-25 blur-3xl"
          style={{ background: "var(--gradient-hero)" }}
        />
        <div className="pointer-events-none absolute -left-32 top-1/2 -z-10 size-[28rem] rounded-full bg-amber-500/10 blur-3xl" />

        <div className="container mx-auto max-w-7xl px-3 sm:px-4 pt-5 pb-8 sm:pt-6 sm:pb-10 lg:pt-7 lg:pb-12">
          <div className="mx-auto max-w-5xl text-center">
            {/* Kicker Badge */}
            <Badge
              variant="outline"
              className="mb-3 sm:mb-3.5 rounded-full border-primary/30 bg-primary/10 px-3.5 py-0.5 text-[11px] sm:text-xs font-semibold text-primary shadow-xs"
            >
              <Sparkles className="mr-1.5 size-3.5" />
              {t("hero.kicker")}
            </Badge>

            {/* Main Title */}
            <h1 className="font-display text-[clamp(1.75rem,3.5vw,3.1rem)] font-bold leading-[1.12] tracking-tight text-foreground text-balance">
              {t("hero.titleLine1")}
              <span className="block text-gradient mt-0.5 sm:mt-1">
                {t("hero.titleLine2")}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="mx-auto mt-2.5 sm:mt-3 max-w-2xl text-[clamp(0.875rem,1.2vw,1.0625rem)] text-muted-foreground leading-relaxed px-1">
              {t("hero.subtitle")}
            </p>

            {/* Native-Script Language Chips */}
            <div className="mt-3.5 sm:mt-4 flex flex-col lg:flex-row items-center justify-center gap-1.5 lg:gap-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground shrink-0">
                {t("hero.readInLanguage")}
              </span>
              <LanguageChips compact className="justify-center" />
            </div>

            {/* State & Category Personalization Bar */}
            <HeroPersonalizeBar />

            {/* Hero Quick Actions (Stacks on mobile, horizontal on tablet/desktop) */}
            <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2 sm:gap-2.5 max-w-sm sm:max-w-none mx-auto">
              <Button asChild size="lg" className="w-full sm:w-auto h-10 gap-2 shadow-glow font-medium text-xs sm:text-sm">
                <Link to="/assessment">
                  <Brain className="size-4" />
                  {t("cta.start")}
                </Link>
              </Button>

              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto h-10 gap-2 text-xs sm:text-sm bg-background/80 hover:bg-background">
                <Link to="/careers">
                  <Compass className="size-4 text-primary" />
                  {t("cta.explore")}
                </Link>
              </Button>

              <Button asChild variant="ghost" size="lg" className="w-full sm:w-auto h-10 gap-2 text-xs sm:text-sm text-muted-foreground hover:text-foreground">
                <Link to="/colleges">
                  <GraduationCap className="size-4" />
                  {t("cta.topColleges")}
                </Link>
              </Button>
            </div>

            {/* Smart Search Bar */}
            <div className="mx-auto mt-4 sm:mt-5 max-w-2xl">
              <form onSubmit={handleSearchSubmit} className="relative">
                <div className="flex items-center gap-1.5 sm:gap-2 rounded-2xl border border-border/80 bg-background/90 p-1 sm:p-1.5 shadow-lg backdrop-blur-md transition-all focus-within:border-primary/80 focus-within:ring-2 focus-within:ring-primary/20">
                  <Search className="ml-2 sm:ml-2.5 size-4 sm:size-4.5 text-muted-foreground shrink-0" />
                  <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder={t("cta.search")}
                    className="min-w-0 flex-1 h-9 border-0 bg-transparent text-xs sm:text-sm shadow-none focus-visible:ring-0 placeholder:text-muted-foreground/70 px-1 sm:px-2"
                  />
                  <Button type="submit" className="shrink-0 font-medium px-3.5 sm:px-5 h-8.5 sm:h-9 text-xs sm:text-sm rounded-xl">
                    {t("cta.searchBtn")}
                  </Button>
                </div>

                {/* Instant Suggestions Dropdown */}
                {matches.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-border/80 bg-card p-1.5 text-left shadow-xl backdrop-blur-md">
                    <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Matching Careers
                    </div>
                    {matches.map((c) => (
                      <Link
                        key={c.slug}
                        to="/careers/$slug"
                        params={{ slug: c.slug }}
                        className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition hover:bg-muted"
                      >
                        <span className="text-xl">{c.emoji}</span>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-foreground">
                            {localized(c.name, lang)}
                          </div>
                          <div className="text-xs text-muted-foreground truncate">
                            {localized(c.tagline, lang)}
                          </div>
                        </div>
                        <Badge variant="outline" className="text-[10px] shrink-0">
                          {c.demand}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                )}
              </form>

              {/* Popular Search Tags */}
              <div className="mt-2.5 sm:mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground/80">Trending:</span>
                {POPULAR_SEARCHES.map((item) => (
                  <Link
                    key={item.slug}
                    to="/careers/$slug"
                    params={{ slug: item.slug }}
                    className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-background/60 px-2.5 py-0.5 text-[11px] sm:text-xs transition hover:border-primary/50 hover:bg-background hover:text-primary"
                  >
                    <span>{item.emoji}</span>
                    <span>{item.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Launchpad Gateways (The 6 Essential Tools) */}
            <FloatingCards />

            {/* Clean Statistics Banner */}
            <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-border/50">
              <div className="grid grid-cols-2 min-[480px]:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
                {[
                  { n: stats.careers, label: "Careers", icon: <Briefcase className="size-3.5 text-primary" /> },
                  { n: stats.colleges, label: "Top Colleges", icon: <GraduationCap className="size-3.5 text-sky-500" /> },
                  { n: stats.exams, label: "National Exams", icon: <BellRing className="size-3.5 text-rose-500" /> },
                  { n: stats.scholarships, label: "Scholarships", icon: <Award className="size-3.5 text-amber-500" /> },
                  { n: stats.states, label: "States Covered", icon: <Compass className="size-3.5 text-emerald-500" /> },
                  { n: stats.languages, label: "Languages", icon: <Sparkles className="size-3.5 text-fuchsia-500" /> },
                ].map((s, i) => (
                  <div
                    key={i}
                    className="flex flex-col items-center justify-center rounded-2xl border border-border/60 bg-card/60 p-2.5 sm:p-3 text-center shadow-xs backdrop-blur-xs transition hover:border-border hover:bg-card"
                  >
                    <div className="flex items-center gap-1 text-muted-foreground mb-0.5">
                      {s.icon}
                      <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-wider">
                        {s.label}
                      </span>
                    </div>
                    <div className="font-display text-lg sm:text-2xl font-bold tracking-tight text-foreground">
                      <Counter target={s.n} />
                      <span className="text-primary text-sm sm:text-base font-normal">+</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI ASSESSMENT HIGHLIGHT BANNER */}
      <section className="container mx-auto max-w-7xl px-3 sm:px-4 py-4 sm:py-6">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-primary/30 bg-gradient-to-r from-primary/15 via-background to-amber-500/10 p-5 sm:p-6 md:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-6">
            <div className="max-w-2xl min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/25 px-3 py-1 text-xs font-semibold text-primary mb-2.5">
                <Brain className="size-3.5" />
                Stream & Career Predictor
              </div>
              <h2 className="font-display text-[clamp(1.25rem,2.4vw,1.875rem)] font-bold tracking-tight text-foreground leading-snug">
                Confused about which stream or career is right for you?
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm md:text-base text-muted-foreground leading-relaxed">
                Take our 5-minute interactive AI assessment. Tell us your favorite subjects, interests, and strengths to receive your top 3 personalized roadmaps.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" /> 100% Free for Students
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" /> Instant Results & Roadmaps
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" /> Class 10th, 12th & College
                </span>
              </div>
            </div>

            <Button asChild size="lg" className="w-full md:w-auto shrink-0 gap-2 font-medium shadow-glow">
              <Link to="/assessment">
                Start Free AI Assessment <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Upcoming Deadlines & Exam Dates Widget (State & Category Personalized) */}
      <UpcomingDeadlinesWidget />

      {/* Responsive Leaderboard Ad Unit (Admin Managed, CLS Protected) */}
      <AdSlotLeaderboard className="my-2" />

      {/* EXPLORE BY CAREER CATEGORIES */}
      <Section
        title={t("section.categories")}
        subtitle={t("section.categories.sub")}
        icon={<BookOpen className="size-5" />}
      >
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {careerCategories.map((cat) => {
            const meta = CATEGORY_META[cat.id] || {
              gradient: "from-primary/10 via-primary/5 to-transparent border-primary/30",
              subtext: "Explore popular specializations",
              accent: "text-primary bg-primary/10",
            };

            return (
              <Link
                key={cat.id}
                to="/careers"
                search={{ category: cat.id }}
                className={`group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border bg-gradient-to-br ${meta.gradient} bg-card/80 p-3.5 sm:p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md`}
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="grid size-10 sm:size-12 place-items-center rounded-xl sm:rounded-2xl bg-background/90 text-xl sm:text-2xl shadow-xs border border-border/60 group-hover:scale-105 transition-transform shrink-0">
                      {cat.emoji}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider shrink-0 ${meta.accent}`}>
                      Stream
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    {localized(cat.label, lang)}
                  </h3>

                  <p className="mt-1 text-[11px] sm:text-xs text-muted-foreground line-clamp-1">
                    {meta.subtext}
                  </p>
                </div>

                <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-border/40 inline-flex items-center justify-between text-[11px] sm:text-xs font-semibold text-primary">
                  <span>Explore Roadmaps</span>
                  <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform shrink-0" />
                </div>
              </Link>
            );
          })}
        </div>
      </Section>

      {/* TRENDING CAREERS */}
      <Section
        title={t("section.trending")}
        subtitle={t("section.trending.sub")}
        icon={<TrendingUp className="size-5" />}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {careers.slice(0, 6).map((c) => (
            <Link
              key={c.slug}
              to="/careers/$slug"
              params={{ slug: c.slug }}
              className="group flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="grid size-12 place-items-center rounded-2xl bg-primary/10 border border-primary/20 text-2xl shadow-xs group-hover:scale-105 transition-transform">
                    {c.emoji}
                  </div>
                  <Badge
                    variant="outline"
                    className="border-primary/30 bg-primary/5 text-primary text-[11px] font-medium gap-1"
                  >
                    <Flame className="size-3 text-orange-500 fill-orange-500" />
                    {c.demand} Demand
                  </Badge>
                </div>

                <h3 className="mt-4 font-display text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                  {localized(c.name, lang)}
                </h3>

                <p className="mt-1.5 text-xs md:text-sm text-muted-foreground leading-relaxed line-clamp-2">
                  {localized(c.tagline, lang)}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-border/50 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                    Est. Salary
                  </div>
                  <div className="text-xs md:text-sm font-bold text-foreground flex items-center">
                    {c.salaryINR}
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:translate-x-0.5 transition-transform">
                  View Path <ArrowRight className="size-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Button asChild variant="outline" className="gap-2 bg-background/80 hover:bg-background">
            <Link to="/careers">
              Browse All 500+ Careers <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Section>

      {/* TOP COLLEGES IN INDIA */}
      <Section
        title={t("section.colleges")}
        subtitle={t("section.colleges.sub")}
        icon={<GraduationCap className="size-5" />}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {colleges.slice(0, 6).map((col) => {
            const typeColor =
              col.type === "IIT"
                ? "bg-indigo-500/10 text-indigo-600 border-indigo-500/20"
                : col.type === "AIIMS"
                  ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
                  : col.type === "NIT"
                    ? "bg-sky-500/10 text-sky-600 border-sky-500/20"
                    : "bg-purple-500/10 text-purple-600 border-purple-500/20";

            return (
              <Link
                key={col.slug}
                to="/colleges"
                className="group flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-xl border px-2.5 py-0.5 text-xs font-bold ${typeColor}`}>
                      {col.type}
                    </span>
                    {col.nirfRank && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-400">
                        🏆 NIRF #{col.nirfRank}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3.5 font-display text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                    {localized(col.name, lang)}
                  </h3>

                  <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="size-3.5 text-primary shrink-0" />
                    <span>{col.city}, {col.state}</span>
                  </div>

                  {col.courses && col.courses.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {col.courses.slice(0, 3).map((cr, idx) => (
                        <span
                          key={idx}
                          className="rounded-md border border-border/50 bg-muted/30 px-2 py-0.5 text-[11px] font-medium text-foreground/80"
                        >
                          {cr}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between">
                  <div className="text-xs">
                    <span className="text-muted-foreground text-[11px] block">Placement Record:</span>
                    <span className="font-semibold text-foreground text-xs">{col.placement}</span>
                  </div>
                  <span className="text-xs font-semibold text-primary group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                    Details <ArrowRight className="size-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Button asChild variant="outline" className="gap-2 bg-background/80 hover:bg-background">
            <Link to="/colleges">
              Explore All Colleges & Universities <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Section>

      {/* MAJOR ENTRANCE EXAMS */}
      <Section
        title={t("section.exams")}
        subtitle={t("section.exams.sub")}
        icon={<BellRing className="size-5" />}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exams.slice(0, 6).map((ex) => (
            <Link
              key={ex.slug}
              to="/exams"
              className="group flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                    {ex.level === "UG" ? "Undergraduate (UG)" : ex.level}
                  </span>
                  <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                    <ShieldCheck className="size-3.5 text-emerald-600" />
                    {ex.conducting}
                  </span>
                </div>

                <h3 className="mt-3.5 font-display text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                  {localized(ex.name, lang)}
                </h3>

                <p className="mt-2 text-xs md:text-sm text-muted-foreground leading-relaxed line-clamp-2">
                  {localized(ex.description, lang)}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-border/50">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400">
                    <Calendar className="size-3.5 shrink-0" />
                    <span>{ex.dates}</span>
                  </div>
                  <span className="font-semibold text-primary group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                    Syllabus <ArrowRight className="size-3" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Button asChild variant="outline" className="gap-2 bg-background/80 hover:bg-background">
            <Link to="/exams">
              View All National Entrance Exams <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Section>

      {/* STUDENT SUCCESS STORIES */}
      <Section
        title={t("section.stories")}
        subtitle="Real experiences from students across India who found their career direction."
        icon={<Quote className="size-5" />}
      >
        <div className="grid gap-8 lg:grid-cols-[1.4fr_0.9fr] items-start">
          {/* Stories List (Shows DB stories, falling back seamlessly to Curated inspiring student stories) */}
          <div className="space-y-4">
            {storiesLoading ? (
              <p className="rounded-2xl border border-border/60 bg-card p-6 text-muted-foreground">
                Loading student stories…
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {(studentStories.length > 0 ? studentStories : CURATED_STORIES).map((story) => {
                  const initial = (story.student_name || "S")[0].toUpperCase();

                  return (
                    <figure
                      key={story.id}
                      className="group flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-5 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                          <Quote className="size-5 text-primary/70" aria-hidden="true" />
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="size-3" /> Verified Student
                          </span>
                        </div>

                        <blockquote className="text-xs md:text-sm leading-relaxed text-foreground/90 font-normal">
                          "{story.story}"
                        </blockquote>
                      </div>

                      <figcaption className="mt-4 pt-3 border-t border-border/50 flex items-center gap-3">
                        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary font-bold text-xs border border-primary/20">
                          {initial}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-xs md:text-sm text-foreground truncate">
                            {story.student_name}
                          </div>
                          <div className="text-[11px] text-muted-foreground truncate">
                            {story.journey}
                            {story.city ? ` • ${story.city}` : ""}
                          </div>
                        </div>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            )}
          </div>

          {/* Share Your Journey Card */}
          <div className="rounded-3xl border border-border/80 bg-card p-6 md:p-7 shadow-sm">
            <h3 className="font-display text-xl font-bold text-foreground">
              Share Your Student Journey
            </h3>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Tell other students how you chose your stream or cracked your entrance exam. We review and publish verified stories.
            </p>

            {user ? (
              <form onSubmit={submitStudentStory} className="mt-5 space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="story-name" className="text-xs font-semibold">Your Name</Label>
                    <Input
                      id="story-name"
                      value={storyName}
                      onChange={(event) => setStoryName(event.target.value)}
                      maxLength={80}
                      autoComplete="name"
                      required
                      placeholder="e.g. Priya Patil"
                      className="bg-muted/30 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="story-city" className="text-xs font-semibold">City</Label>
                    <Input
                      id="story-city"
                      value={storyCity}
                      onChange={(event) => setStoryCity(event.target.value)}
                      maxLength={80}
                      autoComplete="address-level2"
                      placeholder="e.g. Nagpur"
                      className="bg-muted/30 text-xs"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="story-journey" className="text-xs font-semibold">Current Stream / Journey</Label>
                  <Input
                    id="story-journey"
                    value={storyJourney}
                    onChange={(event) => setStoryJourney(event.target.value)}
                    placeholder="e.g. Class 12 PCM student, NEET aspirant"
                    maxLength={120}
                    required
                    className="bg-muted/30 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="story-text" className="text-xs font-semibold">Your Experience</Label>
                  <Textarea
                    id="story-text"
                    value={storyText}
                    onChange={(event) => setStoryText(event.target.value)}
                    placeholder="Share what resources, advice, or mindset helped you choose your career..."
                    minLength={20}
                    maxLength={1200}
                    rows={4}
                    required
                    className="bg-muted/30 text-xs resize-none"
                  />
                </div>
                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-muted-foreground">
                  <Checkbox
                    checked={storyConsent}
                    onCheckedChange={(checked) =>
                      setStoryConsent(checked === true)
                    }
                    className="mt-0.5"
                    required
                  />
                  <span>
                    I consent to CareerPath India publishing my story after editorial review.
                  </span>
                </label>
                <Button
                  type="submit"
                  className="w-full text-xs font-medium shadow-sm"
                  disabled={storySubmitting || !storyConsent}
                >
                  {storySubmitting ? "Submitting…" : "Submit Story for Review"}
                </Button>
              </form>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-border/80 bg-muted/20 p-5 text-center">
                <p className="text-xs text-muted-foreground mb-3">
                  Sign in with your student account to share your journey and inspire thousands of students across India.
                </p>
                <Button asChild size="sm" className="w-full text-xs font-medium">
                  <Link to="/auth" search={{ mode: "signup" }}>
                    Sign in to share your story
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* PRICING & SUBSCRIPTION PLANS PREVIEW (Hidden during Free Access Campaign) */}
      {!isFreeCampaignActive && (
        <Section
          title="Simple, Affordable Plans for Every Indian Student"
          subtitle="Start free forever or unlock multi-year AI career roadmaps from just ₹79/month."
          icon={<Crown className="size-5 text-[#FF8317]" />}
        >
          <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Plan 1: Free Explorer */}
              <div className="rounded-3xl border border-border/70 bg-card p-5 flex flex-col justify-between shadow-soft hover:shadow-md transition-all">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Free Forever
                  </span>
                  <h3 className="font-display text-xl font-bold text-foreground mt-1">
                    Explorer
                  </h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="font-display text-3xl font-extrabold text-foreground">₹0</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    Browse 500+ careers, colleges, and national entrance exams with zero cost.
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-muted-foreground border-t border-border/60 pt-3">
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-emerald-600 shrink-0" />
                      <span>500+ Careers & Pay Scales</span>
                    </li>
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-emerald-600 shrink-0" />
                      <span>Top Colleges & Cutoffs</span>
                    </li>
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-emerald-600 shrink-0" />
                      <span>1 AI Assessment Preview</span>
                    </li>
                  </ul>
                </div>
                <Button asChild variant="outline" size="sm" className="w-full mt-5 rounded-xl text-xs h-9">
                  <Link to="/auth" search={{ mode: "signup" }}>
                    Get Started Free
                  </Link>
                </Button>
              </div>

              {/* Plan 2: Starter */}
              <div className="rounded-3xl border border-border/70 bg-card p-5 flex flex-col justify-between shadow-soft hover:shadow-md transition-all">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF8317]">
                    Best for Class 10/11
                  </span>
                  <h3 className="font-display text-xl font-bold text-foreground mt-1">
                    Starter
                  </h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="font-display text-3xl font-extrabold text-foreground">₹79</span>
                    <span className="text-xs text-muted-foreground font-semibold">/ month</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    Structured career roadmaps, study planner, and monthly AI assessments.
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-muted-foreground border-t border-border/60 pt-3">
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-[#FF8317] shrink-0" />
                      <span className="font-medium">3 AI Assessments / month</span>
                    </li>
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-[#FF8317] shrink-0" />
                      <span>Career Comparison Tool</span>
                    </li>
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-[#FF8317] shrink-0" />
                      <span>AI Counselor (50 msgs/mo)</span>
                    </li>
                  </ul>
                </div>
                <Button asChild variant="outline" size="sm" className="w-full mt-5 rounded-xl text-xs h-9">
                  <Link to="/pricing">
                    Choose Starter
                  </Link>
                </Button>
              </div>

              {/* Plan 3: Plus */}
              <div className="rounded-3xl border-2 border-[#FF8317] bg-[#FFFCF7] dark:bg-card p-5 flex flex-col justify-between shadow-glow relative lg:scale-[1.02] transition-all">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FF8317] px-2.5 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider shadow-sm">
                    <Crown className="size-3" />
                    Most Popular
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF8317] block mt-1">
                    Full Guidance
                  </span>
                  <h3 className="font-display text-xl font-bold text-foreground mt-1">
                    Plus
                  </h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="font-display text-3xl font-extrabold text-[#FF8317]">₹199</span>
                    <span className="text-xs text-muted-foreground font-semibold">/ month</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    Complete roadmap companion for competitive exams and college admissions.
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-muted-foreground border-t border-border/60 pt-3">
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-[#FF8317] shrink-0" />
                      <span className="font-semibold">15 AI Assessments / month</span>
                    </li>
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-[#FF8317] shrink-0" />
                      <span>Multi-Year Career Roadmap</span>
                    </li>
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-[#FF8317] shrink-0" />
                      <span>AI Counselor (250 msgs/mo)</span>
                    </li>
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-[#FF8317] shrink-0" />
                      <span>College Recommendation Engine</span>
                    </li>
                  </ul>
                </div>
                <Button asChild size="sm" className="w-full mt-5 rounded-xl text-xs h-9 font-bold bg-[#FF8317] hover:bg-[#e0710e] text-white shadow-soft">
                  <Link to="/pricing">
                    Upgrade to Plus
                  </Link>
                </Button>
              </div>

              {/* Plan 4: Pro */}
              <div className="rounded-3xl border border-border/70 bg-card p-5 flex flex-col justify-between shadow-soft hover:shadow-md transition-all">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Unlimited Guidance
                  </span>
                  <h3 className="font-display text-xl font-bold text-foreground mt-1">
                    Pro
                  </h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="font-display text-3xl font-extrabold text-foreground">₹499</span>
                    <span className="text-xs text-muted-foreground font-semibold">/ month</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    1-on-1 AI advisory, cut-off analytics, and downloadable career dossiers.
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-muted-foreground border-t border-border/60 pt-3">
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-primary shrink-0" />
                      <span className="font-semibold">50 AI Assessments / month</span>
                    </li>
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-primary shrink-0" />
                      <span>Advanced Counselor (1,000 msgs)</span>
                    </li>
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-primary shrink-0" />
                      <span>Downloadable PDF Dossiers</span>
                    </li>
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="size-3.5 text-primary shrink-0" />
                      <span>Priority Support Desk</span>
                    </li>
                  </ul>
                </div>
                <Button asChild variant="outline" size="sm" className="w-full mt-5 rounded-xl text-xs h-9">
                  <Link to="/pricing">
                    Get Pro Access
                  </Link>
                </Button>
              </div>
            </div>

            <div className="mt-6 text-center">
              <Link
                to="/pricing"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF8317] hover:underline"
              >
                <span>View full feature comparison matrix & annual savings (Save 20%)</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </Section>
      )}

      {/* FREQUENTLY ASKED QUESTIONS */}
      <Section
        title={t("section.faq")}
        subtitle="Answers to common questions from Indian students and parents."
        icon={<Sparkles className="size-5" />}
      >
        <div className="mx-auto max-w-3xl">
          <Accordion type="single" collapsible className="w-full">
            {(isFreeCampaignActive ? [1, 2, 3, 4] : [1, 2, 3, 4, 5, 6]).map((i) => (
              <AccordionItem key={i} value={`q${i}`}>
                <AccordionTrigger className="text-left font-medium text-sm md:text-base">
                  {t(`faq.q${i}` as `faq.q1`)}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
                  {i === 1 && isFreeCampaignActive
                    ? t("faq.a1.campaign")
                    : t(`faq.a${i}` as `faq.a1`)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {!isFreeCampaignActive ? (
            <div className="mt-8 rounded-2xl border border-border/70 bg-[#FFFCF7] dark:bg-card p-6 text-center shadow-soft">
              <h4 className="font-display text-base font-bold text-foreground">
                Have questions about choosing a subscription?
              </h4>
              <p className="mt-1 text-xs text-muted-foreground max-w-md mx-auto">
                Compare all 4 plans side-by-side or reach out to our counseling desk for personalized guidance.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <Button asChild size="sm" className="rounded-xl text-xs font-bold bg-[#FF8317] hover:bg-[#e0710e] text-white shadow-soft">
                  <Link to="/pricing">
                    <Zap className="size-3.5 mr-1.5" />
                    View All Pricing Plans (from ₹79)
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="rounded-xl text-xs">
                  <Link to="/contact">
                    Contact Counseling Desk
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-[#FF8317]/25 bg-gradient-to-r from-[#FFFCF7] via-[#FFF4E8] to-[#FFF0F6] dark:from-card dark:via-orange-950/20 dark:to-pink-950/20 p-6 text-center shadow-soft">
              <h4 className="font-display text-base font-bold text-foreground">
                Need help planning your stream, exam, or college path?
              </h4>
              <p className="mt-1 text-xs text-muted-foreground max-w-md mx-auto">
                All CareerPath India features are completely free right now — start your AI assessment or talk to our counseling desk.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <Button asChild size="sm" className="rounded-xl text-xs font-bold bg-gradient-to-r from-[#FF8317] to-pink-600 text-white shadow-soft">
                  <Link to="/assessment">
                    <Sparkles className="size-3.5 mr-1.5" />
                    Explore for Free →
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="rounded-xl text-xs">
                  <Link to="/contact">
                    Contact Counseling Desk
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* Bottom Educational Partner Ad Unit */}
      <AdSlotFooter />

      {/* CONTACT & COUNSELING DESK */}
      <ContactSection />
    </div>
  );
}

function Section({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="container mx-auto max-w-7xl px-3 sm:px-4 py-8 sm:py-10 lg:py-12">
      <div className="mb-5 sm:mb-7 flex flex-col gap-1.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
          {icon}
          <span>{title}</span>
        </div>
        <h2 className="font-display text-[clamp(1.375rem,2.4vw,2.125rem)] font-bold tracking-tight text-foreground">
          {title}
        </h2>
        {subtitle && (
          <p className="max-w-2xl text-xs sm:text-sm text-muted-foreground">{subtitle}</p>
        )}
      </div>
      {children}
    </section>
  );
}

function Counter({
  target,
  duration = 1400,
}: {
  target: number;
  duration?: number;
}) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return <span>{n.toLocaleString("en-IN")}</span>;
}

function FloatingCards() {
  const items = [
    {
      icon: <Brain className="size-4.5" />,
      title: "AI Career Match",
      subtitle: "Personalized stream quiz",
      to: "/assessment",
      tint: "from-primary/20 via-primary/5 to-transparent border-primary/25",
    },
    {
      icon: <TrendingUp className="size-4.5" />,
      title: "Trending Careers",
      subtitle: "500+ career paths",
      to: "/careers",
      tint: "from-fuchsia-500/20 via-fuchsia-500/5 to-transparent border-fuchsia-500/25",
    },
    {
      icon: <GraduationCap className="size-4.5" />,
      title: "Top Colleges",
      subtitle: "NIRF rankings & cutoffs",
      to: "/colleges",
      tint: "from-sky-500/20 via-sky-500/5 to-transparent border-sky-500/25",
    },
    {
      icon: <Briefcase className="size-4.5" />,
      title: "Government Jobs",
      subtitle: "UPSC, SSC, Railways",
      to: "/govt-jobs",
      tint: "from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/25",
    },
    {
      icon: <Award className="size-4.5" />,
      title: "Scholarships",
      subtitle: "State & national grants",
      to: "/scholarships",
      tint: "from-amber-500/20 via-amber-500/5 to-transparent border-amber-500/25",
    },
    {
      icon: <BellRing className="size-4.5" />,
      title: "Exam Alerts",
      subtitle: "Deadlines & dates",
      to: "/exam-updates",
      tint: "from-rose-500/20 via-rose-500/5 to-transparent border-rose-500/25",
    },
  ] as const;

  return (
    <div className="mt-5 sm:mt-7 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
      {items.map((it, i) => (
        <Link
          key={it.title}
          to={it.to}
          style={{ animationDelay: `${i * 90}ms` }}
          className={`group relative flex min-w-0 min-h-[116px] sm:min-h-[126px] flex-col justify-between overflow-hidden rounded-2xl border bg-gradient-to-br ${it.tint} bg-card/75 p-3 sm:p-3.5 text-left shadow-xs backdrop-blur-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60`}
        >
          <div>
            <div className="mb-2 inline-grid size-8 sm:size-9 place-items-center rounded-xl border border-border/60 bg-background/90 text-primary shadow-xs transition-transform duration-300 group-hover:scale-105">
              {it.icon}
            </div>
            <div className="font-semibold text-xs sm:text-sm leading-snug text-foreground group-hover:text-primary transition-colors">
              {it.title}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
              {it.subtitle}
            </div>
          </div>
          <span
            aria-hidden="true"
            className="absolute right-2.5 top-2.5 grid size-6 place-items-center rounded-full border border-border/40 bg-background/60 text-muted-foreground/70 transition-all duration-300 group-hover:border-primary/20 group-hover:bg-background group-hover:text-primary"
          >
            <ArrowUpRight className="size-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
          <div className="mt-2 inline-flex items-center gap-1.5 pt-0.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-red-200/80 bg-red-50 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-red-600 shadow-2xs dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400">
              <span className="relative flex size-1.5" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-red-600 dark:bg-red-400" />
              </span>
              Live
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
