import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateRoadmap, type RoadmapData } from "@/lib/ai/career.functions";
import { createQuickRoadmap } from "@/lib/quick-roadmap";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles, MessageSquare, ArrowLeft } from "lucide-react";
import { useI18n } from "@/lib/i18n";

type RoadmapStatus = "personalizing" | "personalized" | "quick" | "timeout";

export const Route = createFileRoute("/roadmap/$career")({
  head: ({ params }) => ({
    meta: [
      { title: `${decodeURIComponent(params.career)} roadmap — CareerPath AI` },
    ],
  }),
  component: RoadmapPage,
});

function RoadmapPage() {
  const { career } = Route.useParams();
  const careerName = decodeURIComponent(career);
  const { lang } = useI18n();
  const gen = useServerFn(generateRoadmap);
  const [data, setData] = useState<RoadmapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<RoadmapStatus>("personalizing");

  useEffect(() => {
    let active = true;
    const cacheKey = `cp.roadmap.${careerName}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        setData(JSON.parse(cached));
        setLoading(false);
        setStatus("personalized");
        return () => {
          active = false;
        };
      } catch {
        /* ignore */
      }
    }

    const profileRaw = sessionStorage.getItem("cp.profile");
    let savedProfile: Record<string, unknown> = {};
    try {
      savedProfile = profileRaw ? JSON.parse(profileRaw) : {};
    } catch {
      /* Use a useful default roadmap when saved profile data is invalid. */
    }
    const stringValue = (key: string) =>
      typeof savedProfile[key] === "string"
        ? (savedProfile[key] as string)
        : "";
    const currentClass = stringValue("currentClass") || "10";
    const profile = {
      currentClass,
      marksPercentage: stringValue("marksPercentage"),
      favoriteSubjects: stringValue("favoriteSubjects"),
      weakSubjects: stringValue("weakSubjects"),
      interests: stringValue("interests"),
      skills: stringValue("skills"),
      personality: stringValue("personality"),
      goals: stringValue("goals"),
      language: lang,
      age: stringValue("age"),
      city: stringValue("city"),
      state: stringValue("state"),
      budget: stringValue("budget"),
      familyIncome: stringValue("familyIncome"),
      preferredWorkStyle: stringValue("preferredWorkStyle"),
      sectorPreference: ["government", "private", "either"].includes(
        stringValue("sectorPreference"),
      )
        ? (stringValue("sectorPreference") as
            "government" | "private" | "either")
        : ("" as const),
    };
    const quickRoadmap = createQuickRoadmap(careerName, {
      currentClass,
      favoriteSubjects: profile.favoriteSubjects,
      weakSubjects: profile.weakSubjects,
      interests: profile.interests,
      skills: profile.skills,
      goals: profile.goals,
    });

    // Show an immediately available roadmap while the profile-specific version loads.
    setData(quickRoadmap);
    setLoading(false);
    setStatus("personalizing");

    gen({ data: { ...profile, careerName, language: lang } })
      .then((res) => {
        sessionStorage.setItem(cacheKey, JSON.stringify(res.roadmap));
        if (active) {
          setData(res.roadmap);
          setStatus("personalized");
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message =
          error instanceof Error ? error.message.toLocaleLowerCase() : "";
        setStatus(message.includes("timed out") ? "timeout" : "quick");
      });

    return () => {
      active = false;
    };
  }, [careerName, lang, gen]);

  if (loading) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-20 text-center">
        <Loader2 className="mx-auto size-10 animate-spin text-primary" />
        <h2 className="mt-4 font-display text-xl font-semibold">
          Building your roadmap for {careerName}…
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          This usually takes 10–20 seconds.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold">
          Couldn't generate roadmap
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          CareerPath couldn’t prepare a roadmap. Please go back to your matches
          and try again.
        </p>
        <Button asChild className="mt-6">
          <Link to="/recommendations">Back to matches</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      <Button asChild variant="ghost" size="sm" className="mb-4">
        <Link to="/recommendations">
          <ArrowLeft className="mr-1 size-4" /> Back to matches
        </Link>
      </Button>
      <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 to-secondary/10 p-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-background/70 px-3 py-1 text-xs font-medium text-primary">
          <Sparkles className="size-3.5" /> Personalized roadmap
        </div>
        <h1 className="mt-3 font-display text-3xl font-semibold md:text-4xl">
          {careerName}
        </h1>
      </div>

      <p
        className="mt-3 text-center text-sm text-muted-foreground"
        role="status"
      >
        {status === "personalizing"
          ? "Your roadmap is ready. CareerPath is personalizing the details in the background."
          : status === "timeout"
            ? "CareerPath request timed out. Your quick roadmap is ready to use."
            : status === "quick"
              ? "Showing a quick CareerPath roadmap. The personalized refresh didn’t finish, but these steps are ready to use."
              : "Your CareerPath roadmap is personalized to your profile."}
      </p>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Section title="Current status">
          <List label="Strengths" items={data.currentStatus.strengths} />
          <List label="Weaknesses" items={data.currentStatus.weaknesses} />
          <List
            label="Improvement areas"
            items={data.currentStatus.improvementAreas}
          />
        </Section>

        <Section title="Stream recommendation">
          <KV label="Best stream" value={data.stream.best} />
          <KV label="Alternative" value={data.stream.alternative} />
          <p className="mt-2 text-sm text-muted-foreground">
            {data.stream.reasoning}
          </p>
        </Section>

        <Section title="School roadmap">
          <List label="Class 10" items={data.school.class10} />
          <List label="Class 11" items={data.school.class11} />
          <List label="Class 12" items={data.school.class12} />
        </Section>

        <Section title="Entrance exams">
          <List label="Recommended" items={data.entranceExams.recommended} />
          <List
            label="Preparation strategy"
            items={data.entranceExams.strategy}
          />
        </Section>

        <Section title="College">
          <List label="Degree options" items={data.college.degrees} />
          <List label="Top colleges" items={data.college.topColleges} />
        </Section>

        <Section title="Skills">
          <List label="Beginner" items={data.skills.beginner} />
          <List label="Intermediate" items={data.skills.intermediate} />
          <List label="Advanced" items={data.skills.advanced} />
        </Section>

        <Section title="Projects">
          <List label="Beginner" items={data.projects.beginner} />
          <List label="Intermediate" items={data.projects.intermediate} />
          <List label="Advanced" items={data.projects.advanced} />
        </Section>

        <Section title="Certifications & internships">
          <List label="Certifications" items={data.certifications} />
          <List label="Internships" items={data.internships} />
        </Section>

        <Section title="Job roadmap">
          <List label="Entry-level roles" items={data.jobs.entryRoles} />
          <List label="Mid-level roles" items={data.jobs.midRoles} />
          <List label="Senior roles" items={data.jobs.seniorRoles} />
        </Section>

        <Section title="Salary growth (India)">
          <KV label="Entry" value={data.salaryGrowth.entry} />
          <KV label="Mid" value={data.salaryGrowth.mid} />
          <KV label="Senior" value={data.salaryGrowth.senior} />
          <KV label="Lead" value={data.salaryGrowth.lead} />
        </Section>

        <Section title="Action plan" wide>
          <div className="grid gap-4 md:grid-cols-2">
            <List label="Next 30 days" items={data.actionPlan.next30Days} />
            <List label="Next 90 days" items={data.actionPlan.next90Days} />
            <List label="Next 1 year" items={data.actionPlan.next1Year} />
            <List label="Next 5 years" items={data.actionPlan.next5Years} />
          </div>
        </Section>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild className="shadow-glow">
          <Link to="/chat">
            <MessageSquare className="mr-2 size-4" />
            Ask AI about this roadmap
          </Link>
        </Button>
        <Button asChild variant="outline" onClick={() => window.print()}>
          <span>Print / Save as PDF</span>
        </Button>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
  wide,
}: {
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-border/60 bg-card p-5 shadow-soft ${wide ? "lg:col-span-2" : ""}`}
    >
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      <div className="mt-3 space-y-3">{children}</div>
    </div>
  );
}

function List({ label, items }: { label: string; items: string[] }) {
  if (!items?.length) return null;
  return (
    <div>
      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <ul className="mt-1 space-y-1 text-sm">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function KV({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/40 pb-1.5 last:border-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}
