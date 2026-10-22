import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { exams as allExams } from "@/data/exams";
import { localized, useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Bell,
  BookmarkPlus,
  BookmarkCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  GraduationCap,
  Send,
  Sparkles,
  Stethoscope,
  Shield,
  Landmark,
  Banknote,
  TrainFront,
  Scale,
  Palette,
  BarChart3,
  Award,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { recommendExams, examRoadmap, examChat } from "@/lib/ai/exam.functions";
import { LiveExamsPanel } from "@/components/exams/LiveExamsPanel";

export const Route = createFileRoute("/_authenticated/exam-updates")({
  head: () => ({
    meta: [
      { title: "Exam Updates & Alerts — CareerPath India" },
      {
        name: "description",
        content:
          "Upcoming exams, registration alerts, AI recommendations, calendar and an exam chat assistant.",
      },
    ],
  }),
  component: ExamUpdatesPage,
});

// ---------- Helpers ----------

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function parseMonths(text: string): number[] {
  const found: number[] = [];
  MONTHS.forEach((m, i) => {
    const re = new RegExp(`\\b${m.slice(0, 3)}`, "i");
    if (re.test(text)) found.push(i);
  });
  return found.length ? found : [new Date().getMonth() + 1];
}

type Enriched = {
  slug: string;
  name: string;
  conducting: string;
  level: string;
  category: string;
  examDate: Date;
  registrationDeadline: Date;
  resultDate: Date;
  status: "Open" | "Opening Soon" | "Closing Soon" | "Closed";
  daysRemaining: number;
};

const CATEGORY_MAP: Record<string, string> = {
  "jee-main": "Engineering",
  "jee-advanced": "Engineering",
  "mht-cet": "Engineering",
  gate: "Engineering",
  "neet-ug": "Medical",
  "cuet-ug": "Government",
  "upsc-cse": "Government",
  "ssc-cgl": "Government",
  cat: "Commerce",
  clat: "Law",
};

function enrichExams(now = new Date()): Enriched[] {
  return allExams
    .map((e) => {
      const months = parseMonths(e.dates);
      const monthIdx = months[0] - 1;
      const year = now.getFullYear();
      const candidate = new Date(year, monthIdx, 15);
      if (candidate.getTime() < now.getTime()) candidate.setFullYear(year + 1);
      const examDate = candidate;
      const regDeadline = new Date(examDate);
      regDeadline.setMonth(regDeadline.getMonth() - 1);
      const result = new Date(examDate);
      result.setMonth(result.getMonth() + 2);
      const daysRemaining = Math.ceil(
        (examDate.getTime() - now.getTime()) / 86400000,
      );
      const regDays = Math.ceil(
        (regDeadline.getTime() - now.getTime()) / 86400000,
      );
      let status: Enriched["status"] = "Open";
      if (regDays < 0) status = "Closed";
      else if (regDays <= 14) status = "Closing Soon";
      else if (regDays > 60) status = "Opening Soon";
      return {
        slug: e.slug,
        name: e.name.en,
        conducting: e.conducting,
        level: e.level,
        category: CATEGORY_MAP[e.slug] ?? "Other",
        examDate,
        registrationDeadline: regDeadline,
        resultDate: result,
        status,
        daysRemaining,
      };
    })
    .sort((a, b) => a.daysRemaining - b.daysRemaining);
}

const CATEGORIES = [
  { key: "Engineering", icon: Compass },
  { key: "Medical", icon: Stethoscope },
  { key: "Defence", icon: Shield },
  { key: "Government", icon: Landmark },
  { key: "Banking", icon: Banknote },
  { key: "Railway", icon: TrainFront },
  { key: "Law", icon: Scale },
  { key: "Design", icon: Palette },
  { key: "Commerce", icon: BarChart3 },
  { key: "Scholarship", icon: Award },
];

// ---------- Page ----------

function ExamUpdatesPage() {
  const { lang } = useI18n();
  const { user } = useAuth();
  const enriched = useMemo(() => enrichExams(), []);
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [profile, setProfile] = useState<{
    studentClass?: string;
    stream?: string;
  }>({});
  const [careerGoal, setCareerGoal] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: p } = await supabase
        .from("profiles")
        .select("student_class, stream")
        .eq("id", user.id)
        .maybeSingle();
      if (p)
        setProfile({
          studentClass: p.student_class ?? "",
          stream: p.stream ?? "",
        });
      const { data: s } = await supabase
        .from("saved_items")
        .select("item_slug")
        .eq("user_id", user.id)
        .eq("kind", "exam");
      if (s) setSavedSlugs(s.map((x) => x.item_slug));
    })();
  }, [user]);

  const upcoming = enriched.filter((e) => e.daysRemaining >= 0).slice(0, 10);
  const filtered = activeCategory
    ? enriched.filter((e) => e.category === activeCategory)
    : enriched;
  const stats = {
    total: enriched.length,
    open: enriched.filter(
      (e) => e.status === "Open" || e.status === "Closing Soon",
    ).length,
    saved: savedSlugs.length,
    deadlinesThisMonth: enriched.filter((e) => {
      const now = new Date();
      return (
        e.registrationDeadline.getMonth() === now.getMonth() &&
        e.registrationDeadline.getFullYear() === now.getFullYear()
      );
    }).length,
  };

  const alerts = useMemo(() => {
    const list: { kind: string; tone: string; title: string; sub: string }[] =
      [];
    enriched.forEach((e) => {
      if (e.status === "Opening Soon")
        list.push({
          kind: "open",
          tone: "bg-sky-500/15 text-sky-600 border-sky-500/30",
          title: `${e.name} — Registration Opening Soon`,
          sub: `Expected before ${e.registrationDeadline.toDateString()}`,
        });
      if (e.status === "Closing Soon")
        list.push({
          kind: "close",
          tone: "bg-amber-500/15 text-amber-600 border-amber-500/30",
          title: `${e.name} — Last date to apply`,
          sub: `${e.registrationDeadline.toDateString()}`,
        });
      if (e.daysRemaining > 0 && e.daysRemaining <= 7)
        list.push({
          kind: "admit",
          tone: "bg-violet-500/15 text-violet-600 border-violet-500/30",
          title: `${e.name} — Admit card window`,
          sub: `Exam on ${e.examDate.toDateString()}`,
        });
      const now = new Date();
      if (
        e.resultDate < now &&
        now.getTime() - e.resultDate.getTime() < 30 * 86400000
      ) {
        list.push({
          kind: "result",
          tone: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
          title: `${e.name} — Result announced`,
          sub: `Declared on ${e.resultDate.toDateString()}`,
        });
      }
    });
    return list.slice(0, 8);
  }, [enriched]);

  const unread = alerts.length;

  async function toggleSave(slug: string) {
    if (!user) return;
    const isSaved = savedSlugs.includes(slug);
    if (isSaved) {
      const { error } = await supabase
        .from("saved_items")
        .delete()
        .eq("user_id", user.id)
        .eq("kind", "exam")
        .eq("item_slug", slug);
      if (error) return toast.error(error.message);
      setSavedSlugs((s) => s.filter((x) => x !== slug));
      toast.success("Removed bookmark");
    } else {
      const { error } = await supabase
        .from("saved_items")
        .insert({ user_id: user.id, kind: "exam", item_slug: slug });
      if (error) return toast.error(error.message);
      setSavedSlugs((s) => [...s, slug]);
      toast.success("Saved & reminder set");
    }
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-primary">
            Dashboard module
          </div>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">
            Exam Updates &amp; Alerts
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Personalized exam tracker for Indian students — UPSC, NTA, SSC, RRB,
            IBPS and more.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-card/60 px-3 py-2 shadow-soft backdrop-blur">
          <Bell className="size-4 text-primary" />
          <span className="text-sm font-medium">{unread} new alerts</span>
        </div>
      </div>

      <StatGrid stats={stats} />

      <LiveExamsPanel />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Tabs defaultValue="upcoming">
            <TabsList className="flex flex-wrap">
              <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="categories">Categories</TabsTrigger>
              <TabsTrigger value="ai">AI picks</TabsTrigger>
              <TabsTrigger value="roadmap">Roadmap</TabsTrigger>
              <TabsTrigger value="calendar">Calendar</TabsTrigger>
              <TabsTrigger value="assistant">Assistant</TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming" className="mt-4">
              <Glass
                title="Next 10 upcoming exams"
                icon={<CalendarDays className="size-4" />}
              >
                <ul className="divide-y divide-border/60">
                  {upcoming.map((e) => (
                    <li
                      key={e.slug}
                      className="flex flex-wrap items-center gap-3 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{e.name}</span>
                          <Badge variant="outline">{e.category}</Badge>
                          <StatusPill status={e.status} />
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {e.conducting} · {e.examDate.toDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-display text-xl font-semibold text-primary">
                          {e.daysRemaining}
                        </div>
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          days left
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link to="/exams">Quick view</Link>
                        </Button>
                        <Button
                          size="sm"
                          variant={
                            savedSlugs.includes(e.slug)
                              ? "default"
                              : "secondary"
                          }
                          onClick={() => toggleSave(e.slug)}
                        >
                          {savedSlugs.includes(e.slug) ? (
                            <BookmarkCheck className="size-4" />
                          ) : (
                            <BookmarkPlus className="size-4" />
                          )}
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </Glass>
            </TabsContent>

            <TabsContent value="categories" className="mt-4">
              <Glass
                title="Exam categories"
                icon={<Filter className="size-4" />}
              >
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                  {CATEGORIES.map(({ key, icon: Icon }) => {
                    const count = enriched.filter(
                      (e) => e.category === key,
                    ).length;
                    const active = activeCategory === key;
                    return (
                      <button
                        key={key}
                        onClick={() => setActiveCategory(active ? null : key)}
                        className={`group rounded-2xl border p-4 text-left transition ${active ? "border-primary bg-primary/10" : "border-border/60 bg-card/40 hover:border-primary/40"}`}
                      >
                        <Icon className="size-5 text-primary" />
                        <div className="mt-2 text-sm font-medium">{key}</div>
                        <div className="text-xs text-muted-foreground">
                          {count} exams
                        </div>
                      </button>
                    );
                  })}
                </div>
                {activeCategory && (
                  <ul className="mt-4 divide-y divide-border/60">
                    {filtered.map((e) => (
                      <li
                        key={e.slug}
                        className="flex items-center justify-between py-2 text-sm"
                      >
                        <span className="font-medium">{e.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {e.examDate.toDateString()}
                        </span>
                      </li>
                    ))}
                    {filtered.length === 0 && (
                      <li className="py-4 text-sm text-muted-foreground">
                        No exams in this category yet.
                      </li>
                    )}
                  </ul>
                )}
              </Glass>
            </TabsContent>

            <TabsContent value="ai" className="mt-4">
              <AiRecommendations
                profile={profile}
                careerGoal={careerGoal}
                setCareerGoal={setCareerGoal}
              />
            </TabsContent>

            <TabsContent value="roadmap" className="mt-4">
              <CareerRoadmap
                careerGoal={careerGoal}
                setCareerGoal={setCareerGoal}
              />
            </TabsContent>

            <TabsContent value="calendar" className="mt-4">
              <ExamCalendar enriched={enriched} />
            </TabsContent>

            <TabsContent value="assistant" className="mt-4">
              <ExamAssistant
                context={{
                  studentClass: profile.studentClass,
                  stream: profile.stream,
                  careerGoal,
                }}
                language={lang}
              />
            </TabsContent>
          </Tabs>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Glass
            title="Important alerts"
            icon={<Bell className="size-4" />}
            compact
          >
            <ul className="space-y-2">
              {alerts.length === 0 && (
                <li className="text-sm text-muted-foreground">
                  No alerts right now.
                </li>
              )}
              {alerts.map((a, i) => (
                <li key={i} className={`rounded-xl border px-3 py-2 ${a.tone}`}>
                  <div className="text-sm font-medium">{a.title}</div>
                  <div className="text-xs opacity-80">{a.sub}</div>
                </li>
              ))}
            </ul>
          </Glass>

          <Glass
            title="Your bookmarks"
            icon={<BookmarkCheck className="size-4" />}
            compact
          >
            {savedSlugs.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Save an exam to track its deadlines here.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {savedSlugs.map((slug) => {
                  const ex = allExams.find((e) => e.slug === slug);
                  if (!ex) return null;
                  return (
                    <li
                      key={slug}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="font-medium">
                        {localized(ex.name, lang)}
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        Tracking
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </Glass>

          <Glass
            title="Real-time sources"
            icon={<GraduationCap className="size-4" />}
            compact
          >
            <ul className="grid grid-cols-2 gap-1.5 text-xs text-muted-foreground">
              {["UPSC", "NTA", "SSC", "RRB", "IBPS", "State PSC"].map((s) => (
                <li
                  key={s}
                  className="rounded-md border border-border/60 px-2 py-1 text-center"
                >
                  {s}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Latest updates surfaced via the AI assistant.
            </p>
          </Glass>
        </aside>
      </div>
    </div>
  );
}

// ---------- Pieces ----------

function Glass({
  title,
  icon,
  children,
  compact,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <section
      className={`rounded-2xl border border-border/60 bg-card/60 ${compact ? "p-4" : "p-5"} shadow-soft backdrop-blur-md`}
    >
      <header className="mb-3 flex items-center gap-2 text-sm font-medium text-primary">
        {icon} <span>{title}</span>
      </header>
      {children}
    </section>
  );
}

function StatusPill({ status }: { status: Enriched["status"] }) {
  const map: Record<string, string> = {
    Open: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
    "Opening Soon": "bg-sky-500/15 text-sky-600 border-sky-500/30",
    "Closing Soon": "bg-amber-500/15 text-amber-600 border-amber-500/30",
    Closed: "bg-muted text-muted-foreground border-border",
  };
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${map[status]}`}
    >
      {status}
    </span>
  );
}

function StatGrid({
  stats,
}: {
  stats: {
    total: number;
    open: number;
    saved: number;
    deadlinesThisMonth: number;
  };
}) {
  const items = [
    {
      label: "Upcoming exams",
      value: stats.total,
      tone: "from-primary/20 to-primary/5",
    },
    {
      label: "Open applications",
      value: stats.open,
      tone: "from-emerald-500/20 to-emerald-500/5",
    },
    {
      label: "Saved by you",
      value: stats.saved,
      tone: "from-violet-500/20 to-violet-500/5",
    },
    {
      label: "Deadlines this month",
      value: stats.deadlinesThisMonth,
      tone: "from-amber-500/20 to-amber-500/5",
    },
  ];
  return (
    <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((s) => (
        <div
          key={s.label}
          className={`rounded-2xl border border-border/60 bg-gradient-to-br ${s.tone} p-4 shadow-soft backdrop-blur`}
        >
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            {s.label}
          </div>
          <div className="mt-1 font-display text-3xl font-semibold">
            {s.value}
          </div>
        </div>
      ))}
    </div>
  );
}

function AiRecommendations({
  profile,
  careerGoal,
  setCareerGoal,
}: {
  profile: { studentClass?: string; stream?: string };
  careerGoal: string;
  setCareerGoal: (s: string) => void;
}) {
  const fn = useServerFn(recommendExams);
  const m = useMutation({
    mutationFn: () =>
      fn({
        data: {
          studentClass: profile.studentClass ?? "",
          stream: profile.stream ?? "",
          careerGoal,
        },
      }),
  });
  return (
    <Glass
      title="Personalized exam recommendations"
      icon={<Sparkles className="size-4" />}
    >
      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <Input
          value={profile.studentClass ?? ""}
          readOnly
          placeholder="Class (from profile)"
        />
        <Input
          value={careerGoal}
          onChange={(e) => setCareerGoal(e.target.value)}
          placeholder="Career goal e.g. Software Engineer"
        />
        <Button onClick={() => m.mutate()} disabled={m.isPending}>
          {m.isPending ? "Thinking…" : "Get picks"}
        </Button>
      </div>
      {m.error && (
        <p className="mt-3 text-sm text-destructive">
          {(m.error as Error).message}
        </p>
      )}
      {m.data?.exams && (
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {m.data.exams.map((e, i) => (
            <li
              key={i}
              className="rounded-xl border border-border/60 bg-background/40 p-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{e.name}</span>
                <Badge variant={e.priority === "High" ? "default" : "outline"}>
                  {e.priority}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground">
                {e.category} · {e.typicalMonth}
              </div>
              <p className="mt-1 text-sm">{e.whyRelevant}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Eligibility: {e.eligibility}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Glass>
  );
}

function CareerRoadmap({
  careerGoal,
  setCareerGoal,
}: {
  careerGoal: string;
  setCareerGoal: (s: string) => void;
}) {
  const fn = useServerFn(examRoadmap);
  const m = useMutation({
    mutationFn: (goal: string) => fn({ data: { careerGoal: goal } }),
  });
  return (
    <Glass
      title="Career-based exam roadmap"
      icon={<Compass className="size-4" />}
    >
      <div className="flex flex-wrap gap-2">
        <Input
          className="flex-1 min-w-[200px]"
          value={careerGoal}
          onChange={(e) => setCareerGoal(e.target.value)}
          placeholder="e.g. Defence Officer, Software Engineer, Doctor"
        />
        <Button
          onClick={() => careerGoal && m.mutate(careerGoal)}
          disabled={!careerGoal || m.isPending}
        >
          Build roadmap
        </Button>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {[
          "Software Engineer",
          "Defence Officer",
          "Doctor",
          "IAS Officer",
          "Lawyer",
          "MBA / Manager",
        ].map((g) => (
          <button
            key={g}
            onClick={() => {
              setCareerGoal(g);
              m.mutate(g);
            }}
            className="rounded-full border border-border/60 px-2.5 py-0.5 text-xs hover:bg-muted"
          >
            {g}
          </button>
        ))}
      </div>
      {m.error && (
        <p className="mt-3 text-sm text-destructive">
          {(m.error as Error).message}
        </p>
      )}
      {m.data?.steps && (
        <ol className="mt-4 space-y-2">
          {m.data.steps.map((s, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-0.5 grid size-6 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {i + 1}
              </span>
              <div>
                <div className="font-medium">{s.label}</div>
                <div className="text-xs text-muted-foreground">{s.note}</div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Glass>
  );
}

function ExamCalendar({ enriched }: { enriched: Enriched[] }) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  function eventsOn(day: number) {
    const date = new Date(year, month, day);
    const items: { tone: string; label: string }[] = [];
    enriched.forEach((e) => {
      if (sameDay(e.examDate, date))
        items.push({
          tone: "bg-primary text-primary-foreground",
          label: e.name,
        });
      if (sameDay(e.registrationDeadline, date))
        items.push({
          tone: "bg-amber-500/80 text-white",
          label: `${e.name} deadline`,
        });
      if (sameDay(e.resultDate, date))
        items.push({
          tone: "bg-emerald-500/80 text-white",
          label: `${e.name} result`,
        });
    });
    return items;
  }

  return (
    <Glass
      title={`${MONTHS[month]} ${year}`}
      icon={<CalendarDays className="size-4" />}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex gap-3 text-xs text-muted-foreground">
          <Legend tone="bg-primary" label="Exam" />
          <Legend tone="bg-amber-500" label="Deadline" />
          <Legend tone="bg-emerald-500" label="Result" />
        </div>
        <div className="flex gap-1">
          <Button
            size="icon"
            variant="outline"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i}>{d}</div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((d, i) => (
          <div
            key={i}
            className="min-h-[64px] rounded-lg border border-border/40 bg-background/30 p-1 text-left"
          >
            {d && (
              <>
                <div className="text-[10px] font-medium text-muted-foreground">
                  {d}
                </div>
                <div className="mt-0.5 space-y-0.5">
                  {eventsOn(d)
                    .slice(0, 2)
                    .map((ev, j) => (
                      <div
                        key={j}
                        className={`truncate rounded px-1 py-0.5 text-[9px] ${ev.tone}`}
                        title={ev.label}
                      >
                        {ev.label}
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </Glass>
  );
}

function Legend({ tone, label }: { tone: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`size-2 rounded-full ${tone}`} /> {label}
    </span>
  );
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function ExamAssistant({
  context,
  language,
}: {
  context: { studentClass?: string; stream?: string; careerGoal?: string };
  language: "en" | "hi" | "mr";
}) {
  const fn = useServerFn(examChat);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([
    {
      role: "assistant",
      content:
        "Hi! Ask me about any Indian entrance or government exam — eligibility, dates, preparation strategy.",
    },
  ]);
  const m = useMutation({
    mutationFn: (msgs: { role: "user" | "assistant"; content: string }[]) =>
      fn({ data: { messages: msgs, language, context } }),
    onSuccess: (res) =>
      setMessages((m) => [...m, { role: "assistant", content: res.reply }]),
    onError: (e: Error) => toast.error(e.message),
  });
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function send() {
    const text = input.trim();
    if (!text) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    m.mutate(next);
  }

  const suggestions = [
    "What exams can I give after Class 12 PCM?",
    "Show upcoming NDA exams.",
    "Engineering exams in 2027.",
    "Government exams for students.",
  ];

  return (
    <Glass title="AI exam assistant" icon={<Sparkles className="size-4" />}>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => {
              setInput(s);
            }}
            className="rounded-full border border-border/60 px-2.5 py-0.5 text-xs hover:bg-muted"
          >
            {s}
          </button>
        ))}
      </div>
      <div className="max-h-[360px] space-y-3 overflow-y-auto rounded-xl border border-border/60 bg-background/30 p-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {m.isPending && (
          <div className="text-xs text-muted-foreground">Thinking…</div>
        )}
        <div ref={endRef} />
      </div>
      <div className="mt-3 flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about any exam…"
        />
        <Button onClick={send} disabled={m.isPending || !input.trim()}>
          <Send className="size-4" />
        </Button>
      </div>
    </Glass>
  );
}
