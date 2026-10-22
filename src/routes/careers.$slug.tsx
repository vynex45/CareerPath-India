import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Copy,
  ExternalLink,
  GitCompare,
  GraduationCap,
  IndianRupee,
  MessageSquare,
  Newspaper,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Video,
  Briefcase,
  Clock,
  Target,
  Award,
} from "lucide-react";
import {
  fetchCareerBySlug,
  fetchCareersBySlugs,
  type LiveCareer,
} from "@/lib/careers";
import { SaveButton } from "@/components/site/SaveButton";
import { AdSlotSidebar } from "@/components/ads/AdSlotSidebar";
import { toast } from "sonner";

export const Route = createFileRoute("/careers/$slug")({
  head: ({ loaderData, params }) => {
    const c = loaderData as LiveCareer | undefined;
    const title =
      c?.seo_title ??
      (c ? `${c.name} — Career, Salary, Roadmap` : "Career details");
    const description =
      c?.seo_description ??
      c?.tagline ??
      c?.description ??
      "Detailed career information on CareerPath India.";
    return {
      meta: [
        { title: `${title} — CareerPath India` },
        { name: "description", content: description.slice(0, 160) },
        { property: "og:title", content: title },
        { property: "og:description", content: description.slice(0, 160) },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(c?.hero_image_url
          ? [{ property: "og:image", content: c.hero_image_url }]
          : []),
        ...(c ? [] : [{ name: "robots", content: "noindex" }]),
      ],
      links: [{ rel: "canonical", href: `/careers/${params.slug}` }],
    };
  },
  loader: async ({ params }) => {
    const row = await fetchCareerBySlug(params.slug);
    if (!row) throw notFound();
    return row;
  },
  errorComponent: ({ error }) => (
    <div className="container mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-2xl font-semibold">
        Something went wrong
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : "Something went wrong."}
      </p>
      <Button asChild className="mt-6">
        <Link to="/careers">Back to careers</Link>
      </Button>
    </div>
  ),
  notFoundComponent: () => (
    <div className="container mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-2xl font-semibold">Career not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This career either doesn't exist yet or has been unpublished.
      </p>
      <Button asChild className="mt-6">
        <Link to="/careers">Browse all careers</Link>
      </Button>
    </div>
  ),
  component: CareerDetail,
});

function CareerDetail() {
  const c = Route.useLoaderData() as LiveCareer;
  const [copied, setCopied] = useState(false);

  const { data: related = [] } = useQuery({
    queryKey: ["careers_related", c.related_slugs],
    queryFn: () => fetchCareersBySlugs(c.related_slugs ?? []),
    enabled: (c.related_slugs?.length ?? 0) > 0,
    staleTime: 30 * 60_000,
  });

  const faqs = Array.isArray(c.faqs)
    ? (c.faqs as Array<{ q: string; a: string }>)
    : [];
  const videos = Array.isArray(c.videos)
    ? (c.videos as Array<{ title: string; url: string }>)
    : [];
  const books = Array.isArray(c.books)
    ? (c.books as Array<{ title: string; author?: string; url?: string }>)
    : [];
  const govColleges =
    (c.top_colleges as { government?: string[] })?.government ?? [];
  const privColleges =
    (c.top_colleges as { private?: string[] })?.private ?? [];
  const govRecruiters =
    (c.recruiters as { government?: string[] })?.government ?? [];
  const privRecruiters =
    (c.recruiters as { private?: string[] })?.private ?? [];
  const roadmap = Array.isArray(c.roadmap)
    ? (c.roadmap as Array<{
        title: string;
        description?: string;
        when?: string;
      }>)
    : [];
  const courses = Array.isArray(c.courses) ? (c.courses as string[]) : [];

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Format sector nicely without duplicating category
  const sectorLabel =
    c.sector === "both"
      ? "Public & Private"
      : c.sector === "government"
        ? "Government Sector"
        : c.sector === "private"
          ? "Corporate / Private"
          : c.sector;

  // Schema.org metadata
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Occupation",
    name: c.name,
    description: c.description ?? c.tagline ?? "",
    occupationalCategory: c.category,
    skills: (c.required_skills ?? []).join(", "),
    responsibilities: (c.daily_responsibilities ?? []).join("; "),
    estimatedSalary: c.salary?.entry
      ? [
          {
            "@type": "MonetaryAmountDistribution",
            name: "base",
            currency: "INR",
            median: c.salary.entry,
          },
        ]
      : undefined,
  };

  return (
    <article className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background pb-16">
      {/* Top Breadcrumb Navigation */}
      <div className="border-b border-border/40 bg-card/40 backdrop-blur-sm">
        <div className="container mx-auto max-w-6xl px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <nav className="flex items-center gap-1.5 flex-wrap">
              <Link
                to="/"
                className="transition hover:text-foreground"
              >
                Home
              </Link>
              <ChevronRight className="size-3 text-muted-foreground/60" />
              <Link
                to="/careers"
                className="transition hover:text-foreground"
              >
                Careers
              </Link>
              <ChevronRight className="size-3 text-muted-foreground/60" />
              <Link
                to="/careers"
                search={{ category: c.category }}
                className="capitalize font-medium text-foreground/80 hover:text-primary transition"
              >
                {c.category}
              </Link>
              <ChevronRight className="size-3 text-muted-foreground/60" />
              <span className="font-semibold text-foreground truncate max-w-[200px]">
                {c.name}
              </span>
            </nav>

            <Link
              to="/careers"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition"
            >
              <ArrowLeft className="size-3.5" /> Back to Careers
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-6xl px-4 pt-6">
        {/* Hero Header Card */}
        <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-card/80 p-6 md:p-8 shadow-sm backdrop-blur-md">
          {/* Subtle background glow */}
          <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-primary/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 size-80 rounded-full bg-amber-500/10 blur-3xl" />

          <div className="relative flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              {/* Career Avatar / Emoji */}
              <div className="grid size-18 md:size-20 shrink-0 place-items-center rounded-2xl border border-primary/25 bg-primary/10 text-4xl md:text-5xl shadow-inner">
                {c.emoji ?? "💼"}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="capitalize font-medium">
                    {c.category}
                  </Badge>
                  {c.sub_category && (
                    <Badge variant="outline">{c.sub_category}</Badge>
                  )}
                  {c.sector && (
                    <Badge
                      variant="outline"
                      className="border-primary/30 text-primary font-medium"
                    >
                      {sectorLabel}
                    </Badge>
                  )}
                  {c.future_proof && (
                    <Badge
                      variant="outline"
                      className="border-emerald-500/40 text-emerald-600 bg-emerald-500/10 gap-1 font-medium"
                    >
                      <Sparkles className="size-3" /> Future-proof
                    </Badge>
                  )}
                  {c.women_friendly && (
                    <Badge variant="outline" className="text-muted-foreground">
                      Women-friendly
                    </Badge>
                  )}
                  {c.remote_friendly && (
                    <Badge variant="outline" className="text-muted-foreground">
                      Remote-friendly
                    </Badge>
                  )}
                </div>

                <h1 className="mt-3 font-display text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
                  {c.name}
                </h1>

                {c.tagline && (
                  <p className="mt-2 text-base md:text-lg text-muted-foreground font-normal max-w-2xl">
                    {c.tagline}
                  </p>
                )}
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0 pt-2 md:pt-0">
              <Button asChild className="gap-2 shadow-sm font-medium">
                <Link
                  to="/roadmap/$career"
                  params={{ career: encodeURIComponent(c.name) }}
                >
                  <Compass className="size-4" />
                  Generate Roadmap
                </Link>
              </Button>

              <Button asChild variant="outline" className="gap-2">
                <Link to="/chat" search={{ prompt: `Guide me on becoming an ${c.name}` }}>
                  <MessageSquare className="size-4 text-primary" />
                  Ask AI
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="sm"
                className="gap-1.5"
                title="Compare with another career"
              >
                <Link
                  to="/careers/compare"
                  search={{ slug1: c.slug }}
                >
                  <GitCompare className="size-4" />
                  Compare
                </Link>
              </Button>

              <SaveButton kind="career" slug={c.slug} />

              <Button
                variant="ghost"
                size="icon"
                onClick={handleCopyLink}
                className="text-muted-foreground hover:text-foreground"
                title="Copy career link"
              >
                {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
              </Button>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-border/50">
            <div className="rounded-xl border border-border/60 bg-muted/30 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                <Target className="size-3.5 text-primary" />
                Industry Demand
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-xl font-bold font-display text-foreground">
                  {c.demand_score}
                </span>
                <span className="text-xs text-muted-foreground">/ 100</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.min(100, Math.max(10, c.demand_score))}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-border/60 bg-muted/30 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                <IndianRupee className="size-3.5 text-emerald-600" />
                Estimated Salary
              </div>
              <div className="mt-1 truncate text-base font-semibold text-foreground">
                {c.salary?.entry ?? "₹4L - ₹15L / yr"}
              </div>
              <div className="text-[11px] text-muted-foreground truncate">
                Entry to Mid Level
              </div>
            </div>

            <div className="rounded-xl border border-border/60 bg-muted/30 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                <GraduationCap className="size-3.5 text-blue-500" />
                Min. Education
              </div>
              <div className="mt-1 text-base font-semibold text-foreground truncate">
                {c.min_education || "Graduate"}
              </div>
              <div className="text-[11px] text-muted-foreground truncate">
                Eligibility standard
              </div>
            </div>

            <div className="rounded-xl border border-border/60 bg-muted/30 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                {c.ai_automation_risk === "low" ? (
                  <ShieldCheck className="size-3.5 text-emerald-600" />
                ) : (
                  <ShieldAlert className="size-3.5 text-amber-600" />
                )}
                AI Automation Risk
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="text-base font-semibold capitalize text-foreground">
                  {c.ai_automation_risk} Risk
                </span>
              </div>
              <div className="text-[11px] text-muted-foreground">
                {c.ai_automation_risk === "low"
                  ? "Highly AI-resilient"
                  : c.ai_automation_risk === "medium"
                    ? "AI Augmented role"
                    : "High AI impact"}
              </div>
            </div>
          </div>
        </div>

        {/* 2-Column Responsive Content Workspace */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Left Content (8 cols) */}
          <div className="lg:col-span-8 space-y-8">
            {/* Overview Section */}
            {c.description && (
              <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-foreground">
                  <Briefcase className="size-5 text-primary" />
                  Role Overview
                </h2>
                <div className="mt-4 prose prose-neutral dark:prose-invert max-w-none text-sm md:text-base leading-relaxed text-muted-foreground">
                  <p className="whitespace-pre-line">{c.description}</p>
                </div>

                {courses.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-border/50">
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
                      Suggested Academic Background & Courses
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {courses.map((course, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-muted/40 px-3 py-1.5 text-xs font-medium text-foreground"
                        >
                          <GraduationCap className="size-3.5 text-primary" />
                          {course}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Daily Responsibilities */}
            {c.daily_responsibilities?.length > 0 && (
              <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-foreground">
                  <Target className="size-5 text-primary" />
                  What You'll Do (Key Responsibilities)
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Typical daily activities and operational expectations for this career.
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {c.daily_responsibilities.map((resp, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 rounded-xl border border-border/50 bg-muted/20 p-3.5 text-sm"
                    >
                      <CheckCircle2 className="size-4 text-emerald-600 mt-0.5 shrink-0" />
                      <span className="text-foreground/90 leading-snug">{resp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Career Roadmap Timeline */}
            {roadmap.length > 0 && (
              <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-foreground">
                      <Compass className="size-5 text-primary" />
                      Step-by-Step Career Roadmap
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      The recommended milestone sequence to enter and excel in this profession.
                    </p>
                  </div>
                  <Button asChild size="sm" variant="outline" className="gap-1.5 text-xs">
                    <Link
                      to="/roadmap/$career"
                      params={{ career: encodeURIComponent(c.name) }}
                    >
                      AI Personalized Roadmap <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                </div>

                <div className="mt-6 relative pl-6 before:absolute before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-border/80">
                  <ol className="space-y-6">
                    {roadmap.map((step, i) => (
                      <li key={i} className="relative group">
                        {/* Milestone dot */}
                        <div className="absolute -left-[30px] top-1 grid size-7 place-items-center rounded-full border-2 border-background bg-primary text-[11px] font-bold text-primary-foreground shadow-sm group-hover:scale-110 transition-transform">
                          {i + 1}
                        </div>

                        {/* Step Card */}
                        <div className="rounded-xl border border-border/70 bg-card/60 p-4 transition-all hover:border-primary/40 hover:bg-card">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-semibold text-base text-foreground">
                              {step.title}
                            </h3>
                            {step.when && (
                              <Badge
                                variant="outline"
                                className="border-primary/20 bg-primary/5 text-primary text-xs"
                              >
                                {step.when}
                              </Badge>
                            )}
                          </div>
                          {step.description && (
                            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                              {step.description}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            {/* Skills & Academic Subjects */}
            <div className="grid gap-6 sm:grid-cols-2">
              {c.required_skills?.length > 0 && (
                <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                  <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
                    <Award className="size-4 text-primary" />
                    Key Skills
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground mb-4">
                    Core proficiencies essential for success
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {c.required_skills.map((skill) => (
                      <Badge
                        key={skill}
                        variant="secondary"
                        className="rounded-lg px-2.5 py-1 text-xs font-medium"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {c.required_subjects?.length > 0 && (
                <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                  <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
                    <BookOpen className="size-4 text-primary" />
                    Recommended Subjects
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground mb-4">
                    Helpful subjects in class 11th, 12th & college
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {c.required_subjects.map((subj) => (
                      <Badge
                        key={subj}
                        variant="outline"
                        className="rounded-lg border-border/70 bg-muted/30 px-2.5 py-1 text-xs font-medium"
                      >
                        {subj}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Entrance Exams */}
            {Array.isArray(c.entrance_exams) &&
              (c.entrance_exams as unknown[]).length > 0 && (
                <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                  <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-foreground">
                    <GraduationCap className="size-5 text-primary" />
                    Key Entrance Exams
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground mb-4">
                    Competitive examinations required to qualify for this career stream.
                  </p>
                  <ListJSON items={c.entrance_exams as unknown[]} />
                </div>
              )}

            {/* Top Colleges */}
            {(govColleges.length > 0 || privColleges.length > 0) && (
              <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-foreground">
                  <Building2 className="size-5 text-primary" />
                  Top Colleges & Training Institutes
                </h2>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {govColleges.length > 0 && (
                    <ColList title="Premier Government Institutions" items={govColleges} />
                  )}
                  {privColleges.length > 0 && (
                    <ColList title="Top Private Universities" items={privColleges} />
                  )}
                </div>
              </div>
            )}

            {/* Promotion & Growth Path */}
            {c.promotion_path?.length > 0 && (
              <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-foreground">
                  <TrendingUp className="size-5 text-primary" />
                  Hierarchy & Promotion Ladder
                </h2>
                <p className="mt-1 text-xs text-muted-foreground mb-4">
                  Standard seniority progression throughout your career lifespan.
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {c.promotion_path.map((pathItem, idx) => (
                    <div key={pathItem + idx} className="flex items-center gap-2">
                      <div className="rounded-xl border border-border/60 bg-muted/30 px-3.5 py-2 text-xs md:text-sm font-semibold text-foreground shadow-xs">
                        <span className="mr-1.5 text-[10px] text-muted-foreground">
                          L{idx + 1}
                        </span>
                        {pathItem}
                      </div>
                      {idx < c.promotion_path.length - 1 && (
                        <ArrowRight className="size-3.5 text-muted-foreground/60 shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Top Recruiters */}
            {(govRecruiters.length > 0 || privRecruiters.length > 0) && (
              <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-foreground">
                  <Briefcase className="size-5 text-primary" />
                  Top Hiring Organisations & Recruiters
                </h2>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {govRecruiters.length > 0 && (
                    <ColList title="Government & Public Bodies" items={govRecruiters} />
                  )}
                  {privRecruiters.length > 0 && (
                    <ColList title="Private & Global Corporations" items={privRecruiters} />
                  )}
                </div>
              </div>
            )}

            {/* FAQs */}
            {faqs.length > 0 && (
              <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                <h2 className="font-display text-xl font-semibold text-foreground mb-3">
                  Frequently Asked Questions
                </h2>
                <Accordion type="single" collapsible className="w-full">
                  {faqs.map((f, i) => (
                    <AccordionItem key={i} value={`f-${i}`}>
                      <AccordionTrigger className="text-left font-medium text-sm md:text-base">
                        {f.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
                        {f.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            )}

            {/* Videos & Books */}
            {(videos.length > 0 || books.length > 0 || c.news_url) && (
              <div className="grid gap-6 sm:grid-cols-2">
                {videos.length > 0 && (
                  <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                    <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground mb-3">
                      <Video className="size-4 text-primary" />
                      Recommended Videos
                    </h3>
                    <ul className="space-y-2 text-sm">
                      {videos.map((v, i) => (
                        <li key={i}>
                          <a
                            href={v.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-primary hover:underline"
                          >
                            <ExternalLink className="size-3.5 shrink-0" />
                            <span className="line-clamp-1">{v.title}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {books.length > 0 && (
                  <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                    <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground mb-3">
                      <BookOpen className="size-4 text-primary" />
                      Recommended Books
                    </h3>
                    <ul className="space-y-2 text-sm">
                      {books.map((b, i) => (
                        <li key={i} className="text-foreground">
                          {b.url ? (
                            <a
                              href={b.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary hover:underline font-medium"
                            >
                              {b.title}
                            </a>
                          ) : (
                            <span className="font-medium">{b.title}</span>
                          )}
                          {b.author && (
                            <span className="text-xs text-muted-foreground"> — {b.author}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar (4 cols) */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Quick Career Snapshot Box */}
            <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
              <h3 className="font-display text-base font-semibold text-foreground pb-3 border-b border-border/50">
                Career Fast Facts
              </h3>

              <div className="divide-y divide-border/50 text-sm">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-muted-foreground text-xs">Sector</span>
                  <span className="font-medium text-foreground">{sectorLabel}</span>
                </div>

                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-muted-foreground text-xs">Min Education</span>
                  <span className="font-medium text-foreground">{c.min_education || "Graduate"}</span>
                </div>

                {c.duration && (
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-muted-foreground text-xs">Prep / Study Duration</span>
                    <span className="font-medium text-foreground">{c.duration}</span>
                  </div>
                )}

                {c.fees_inr && (
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-muted-foreground text-xs">Est. Course Fees</span>
                    <span className="font-medium text-foreground">{c.fees_inr}</span>
                  </div>
                )}

                {c.work_environment && (
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-muted-foreground text-xs">Work Environment</span>
                    <span className="font-medium text-foreground">{c.work_environment}</span>
                  </div>
                )}

                {c.work_life_balance != null && (
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-muted-foreground text-xs">Work-Life Balance</span>
                    <div className="flex items-center gap-1 font-semibold text-foreground">
                      <span>{c.work_life_balance}</span>
                      <span className="text-xs text-muted-foreground">/ 5</span>
                    </div>
                  </div>
                )}

                {c.physical_requirement && (
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-muted-foreground text-xs">Physical Requirements</span>
                    <span className="font-medium text-foreground">{c.physical_requirement}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Salary Breakdown Card */}
            {c.salary && Object.keys(c.salary).length > 0 && (
              <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
                <div className="flex items-center gap-2 font-display text-base font-semibold text-foreground pb-3 border-b border-border/50">
                  <IndianRupee className="size-4 text-emerald-600" />
                  Salary Breakdown (INR)
                </div>

                <div className="mt-3 space-y-2.5 text-sm">
                  {c.salary.entry && (
                    <div className="flex items-center justify-between rounded-lg bg-muted/30 p-2.5">
                      <span className="text-xs text-muted-foreground">Starting / Entry</span>
                      <span className="font-semibold text-foreground">{c.salary.entry}</span>
                    </div>
                  )}
                  {c.salary.mid && (
                    <div className="flex items-center justify-between rounded-lg bg-muted/30 p-2.5">
                      <span className="text-xs text-muted-foreground">Mid-Career (5-8 yrs)</span>
                      <span className="font-semibold text-foreground">{c.salary.mid}</span>
                    </div>
                  )}
                  {c.salary.senior && (
                    <div className="flex items-center justify-between rounded-lg bg-muted/30 p-2.5">
                      <span className="text-xs text-muted-foreground">Senior / Director</span>
                      <span className="font-semibold text-foreground">{c.salary.senior}</span>
                    </div>
                  )}
                  {c.salary.government && (
                    <div className="flex items-center justify-between rounded-lg bg-muted/30 p-2.5">
                      <span className="text-xs text-muted-foreground">Govt Pay Scale</span>
                      <span className="font-semibold text-foreground">{c.salary.government}</span>
                    </div>
                  )}
                  {c.salary.private && (
                    <div className="flex items-center justify-between rounded-lg bg-muted/30 p-2.5">
                      <span className="text-xs text-muted-foreground">Private Sector</span>
                      <span className="font-semibold text-foreground">{c.salary.private}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* AI Advisor Card */}
            <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-background to-primary/5 p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                  <MessageSquare className="size-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-foreground">
                    Ask Career AI Mentor
                  </h4>
                  <p className="text-[11px] text-muted-foreground">
                    Instant guidance for {c.name}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
                Wondering about preparation strategies, daily duties, or backup options? Ask our AI counselor right now.
              </p>

              <div className="mt-4 space-y-1.5">
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-xs bg-background/80 hover:bg-background h-8"
                >
                  <Link to="/chat" search={{ prompt: `What is the step-by-step syllabus and strategy for ${c.name}?` }}>
                    <ChevronRight className="size-3 text-primary mr-1" /> Syllabus & Study Strategy
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-xs bg-background/80 hover:bg-background h-8"
                >
                  <Link to="/chat" search={{ prompt: `What are the pros and cons of choosing ${c.name} in India?` }}>
                    <ChevronRight className="size-3 text-primary mr-1" /> Lifestyle, Pros & Cons
                  </Link>
                </Button>
              </div>

              <Button asChild className="w-full mt-3 shadow-glow" size="sm">
                <Link to="/chat" search={{ prompt: `Help me evaluate if ${c.name} is the right career fit for my interests.` }}>
                  Open AI Career Chat <ArrowRight className="size-3.5 ml-1" />
                </Link>
              </Button>
            </div>

            {/* Related Careers */}
            {related.length > 0 && (
              <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between pb-3 border-b border-border/50">
                  <h3 className="font-display text-base font-semibold text-foreground">
                    Related Careers
                  </h3>
                  <Link
                    to="/careers"
                    search={{ category: c.category }}
                    className="text-xs text-primary hover:underline"
                  >
                    View all
                  </Link>
                </div>

                <div className="mt-3 space-y-2.5">
                  {related.map((r) => (
                    <Link
                      key={r.slug}
                      to="/careers/$slug"
                      params={{ slug: r.slug }}
                      className="group flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 p-2.5 transition hover:border-primary/40 hover:bg-muted/40"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xl shrink-0">{r.emoji ?? "💼"}</span>
                        <div className="min-w-0">
                          <div className="font-medium text-xs md:text-sm text-foreground group-hover:text-primary transition truncate">
                            {r.name}
                          </div>
                          <div className="text-[11px] text-muted-foreground truncate">
                            {r.tagline || r.category}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="size-4 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Sponsored Educational Partner Sidebar Unit (Zero Layout Shift) */}
            <AdSlotSidebar />
          </aside>
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </article>
  );
}

function ColList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-xl border border-border/60 bg-muted/20 p-4">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </div>
      <ul className="space-y-1.5 text-sm">
        {items.map((it) => (
          <li key={it} className="flex items-center gap-2 text-foreground/90">
            <span className="size-1.5 rounded-full bg-primary/70 shrink-0" />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ListJSON({ items }: { items: unknown[] }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {items.map((it, i) => (
        <div
          key={i}
          className="flex items-center gap-2.5 rounded-xl border border-border/50 bg-muted/25 px-3 py-2.5 text-sm font-medium text-foreground"
        >
          <GraduationCap className="size-4 text-primary shrink-0" />
          <span className="truncate">
            {typeof it === "string"
              ? it
              : it && typeof it === "object" && "name" in (it as object)
                ? String((it as { name: unknown }).name)
                : JSON.stringify(it)}
          </span>
        </div>
      ))}
    </div>
  );
}
