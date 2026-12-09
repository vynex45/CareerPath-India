import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useI18n, localized } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { careers } from "@/data/careers";
import { colleges } from "@/data/colleges";
import { exams } from "@/data/exams";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Bookmark,
  GraduationCap,
  BookOpen,
  User,
  Flame,
  ListTodo,
  Plus,
  Trash2,
  Check,
  Trophy,
  Sparkles,
  ArrowRight,
  Compass,
  Award,
  Calendar,
  CheckCircle2,
  Briefcase,
  Layers,
  CreditCard,
  Crown,
  Download,
  AlertCircle,
  Zap,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import {
  getSubscription,
  cancelSubscription,
  reactivateSubscription,
  getPaymentHistory,
} from "@/lib/subscriptions/subscription-store";
import { getPlan } from "@/lib/subscriptions/plans";
import { downloadInvoice } from "@/lib/subscriptions/invoice";
import type { UserSubscription, PaymentRecord } from "@/lib/subscriptions/types";
import { useFreeAccessCampaign } from "@/lib/campaign/campaign";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Student Dashboard — CareerPath India" },
      {
        name: "description",
        content: "Track your academic goals, saved careers, colleges, and prep tasks.",
      },
    ],
  }),
  component: DashboardPage,
});

type Profile = {
  full_name: string | null;
  student_class: string | null;
  stream: string | null;
  city: string | null;
};

const STREAM_SUGGESTIONS = [
  "Science (PCM)",
  "Science (PCB)",
  "Commerce",
  "Arts / Humanities",
  "Engineering",
];

const CLASS_SUGGESTIONS = ["10th", "11th", "12th", "Undergraduate"];

const TASK_SUGGESTIONS = [
  "Solve 20 Physics Numericals",
  "Research Top 5 Engineering Colleges",
  "Complete Aptitude Quiz",
  "Register for CUET UG",
];

function DashboardPage() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { data: campaign } = useFreeAccessCampaign();
  const isFreeCampaignActive = campaign?.isFreeAccessActive === true;
  const isCampaignExpired = campaign?.isExpired === true;
  const [profile, setProfile] = useState<Profile>({
    full_name: "",
    student_class: "",
    stream: "",
    city: "",
  });
  const [saved, setSaved] = useState<{ kind: string; item_slug: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [tasks, setTasks] = useState<
    Array<{ id: string; title: string; due_date: string | null; done: boolean }>
  >([]);
  const [newTask, setNewTask] = useState("");
  const [newDue, setNewDue] = useState("");
  const [subscription, setSubscription] = useState<UserSubscription>(() =>
    getSubscription(user?.id)
  );
  const [payments, setPayments] = useState<PaymentRecord[]>(() =>
    getPaymentHistory(user?.id)
  );

  useEffect(() => {
    if (user?.id) {
      setSubscription(getSubscription(user.id));
      setPayments(getPaymentHistory(user.id));
    }
  }, [user?.id]);

  function handleCancelSub() {
    if (!user) return;
    const updated = cancelSubscription(user.id);
    setSubscription({ ...updated });
    toast.success("Subscription cancellation scheduled", {
      description:
        "You will retain full access until the end of your current billing period.",
    });
  }

  function handleReactivateSub() {
    if (!user) return;
    const updated = reactivateSubscription(user.id);
    setSubscription({ ...updated });
    toast.success("Subscription reactivated!", {
      description: "Auto-renewal is now active for your plan.",
    });
  }

  const currentPlan = getPlan(subscription.planId);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: p } = await supabase
        .from("profiles")
        .select("full_name, student_class, stream, city")
        .eq("id", user.id)
        .maybeSingle();
      if (p) setProfile(p);

      const { data: s } = await supabase
        .from("saved_items")
        .select("kind, item_slug")
        .eq("user_id", user.id);
      if (s) setSaved(s);

      const { data: ts } = await supabase
        .from("study_tasks")
        .select("id, title, due_date, done")
        .eq("user_id", user.id)
        .order("due_date", { ascending: true, nullsFirst: false });
      if (ts) setTasks(ts);
    })();
  }, [user]);

  async function addTask(titleOverride?: string) {
    const taskTitle = (titleOverride || newTask).trim();
    if (!taskTitle || !user) return;

    const { data, error } = await supabase
      .from("study_tasks")
      .insert({
        user_id: user.id,
        title: taskTitle,
        due_date: newDue || null,
      })
      .select("id, title, due_date, done")
      .single();

    if (error) return toast.error(error.message);
    if (data) setTasks((t) => [...t, data]);
    setNewTask("");
    setNewDue("");
    toast.success("Task added to your study planner!");
  }

  async function toggleTask(id: string, done: boolean) {
    const { error } = await supabase
      .from("study_tasks")
      .update({ done: !done })
      .eq("id", id);
    if (error) return toast.error(error.message);
    setTasks((t) => t.map((x) => (x.id === id ? { ...x, done: !done } : x)));
    if (!done) {
      toast.success("Task marked complete!");
    }
  }

  async function delTask(id: string) {
    const { error } = await supabase.from("study_tasks").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setTasks((t) => t.filter((x) => x.id !== id));
  }

  async function updateProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update(profile)
      .eq("id", user.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success("Profile saved successfully!");
  }

  const savedCareers = careers.filter((c) =>
    saved.some((s) => s.kind === "career" && s.item_slug === c.slug)
  );
  const savedColleges = colleges.filter((c) =>
    saved.some((s) => s.kind === "college" && s.item_slug === c.slug)
  );
  const savedExams = exams.filter((e) =>
    saved.some((s) => s.kind === "exam" && s.item_slug === e.slug)
  );

  const profileFields = [
    profile.full_name,
    profile.student_class,
    profile.stream,
    profile.city,
  ];
  const completion = Math.round(
    (profileFields.filter((v) => v && v.trim().length > 0).length /
      profileFields.length) *
      100
  );
  const doneCount = tasks.filter((t) => t.done).length;
  const totalSaved = saved.length;
  const streak = Math.min(30, doneCount);
  const careerScore = Math.min(
    100,
    completion / 2 + Math.min(30, totalSaved * 3) + Math.min(20, doneCount * 2)
  );

  // Friendly greeting name
  const rawEmailName = user?.email
    ? user.email.split("@")[0].replace(/[._0-9]+$/g, "")
    : "Aspirant";
  const greetingName = profile.full_name?.trim()
    ? profile.full_name.trim()
    : rawEmailName.charAt(0).toUpperCase() + rawEmailName.slice(1);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background pb-20">
      {/* Welcome Banner */}
      <section className="border-b border-border/60 bg-card/60 backdrop-blur-md">
        <div className="container mx-auto max-w-7xl px-4 py-8 sm:py-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
                  <Sparkles className="size-3.5" />
                  <span>Student Workspace</span>
                </span>
                <span className="text-xs text-muted-foreground hidden sm:inline">
                  {user?.email}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                Welcome back, {greetingName}!
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Track your career milestones, entrance test prep, and saved opportunities in one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!isFreeCampaignActive && (
                <Button asChild variant="outline" size="sm" className="rounded-xl gap-2 shadow-2xs border-primary/30">
                  <Link to="/pricing">
                    <Crown className="size-4 text-primary" />
                    <span>Plan: {currentPlan.name}</span>
                  </Link>
                </Button>
              )}
              <Button asChild size="sm" className="rounded-xl gap-2 shadow-xs">
                <Link to="/assessment">
                  <Sparkles className="size-4" />
                  Take AI Assessment
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto max-w-7xl px-4 py-8 space-y-8">
        {/* Metric Cards Row */}
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<User className="size-4 text-primary" />}
            label="Profile Strength"
            value={`${completion}%`}
            subtext={completion >= 100 ? "Fully completed" : "Complete your profile"}
            progress={completion}
            tint="from-primary/10"
          />
          <StatCard
            icon={<Flame className="size-4 text-amber-500" />}
            label="Study Streak"
            value={`${streak} ${streak === 1 ? "day" : "days"}`}
            subtext={`${doneCount} tasks achieved`}
            tint="from-amber-500/10"
          />
          <StatCard
            icon={<Bookmark className="size-4 text-indigo-500" />}
            label="Saved Items"
            value={String(totalSaved)}
            subtext="Careers, colleges & exams"
            tint="from-indigo-500/10"
          />
          <StatCard
            icon={<Trophy className="size-4 text-emerald-500" />}
            label="Career Score"
            value={`${Math.round(careerScore)}/100`}
            subtext="Readiness benchmark"
            progress={Math.round(careerScore)}
            tint="from-emerald-500/10"
          />
        </div>

        {/* 2-Column Dashboard Layout */}
        <div className="grid gap-8 grid-cols-1 lg:grid-cols-12 items-start">
          {/* Left Column (5 cols): Profile & Quick Actions */}
          <div className="lg:col-span-5 space-y-6">
            {/* Profile Card */}
            <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-soft">
              <div className="mb-4 flex items-center justify-between pb-3 border-b border-border/60">
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
                    <User className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">
                      Your Student Profile
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Powers personalized recommendations
                    </p>
                  </div>
                </div>
                <Badge variant={completion >= 100 ? "default" : "secondary"} className="text-xs">
                  {completion}% ready
                </Badge>
              </div>

              <form onSubmit={updateProfile} className="space-y-4">
                <div>
                  <Label className="text-xs font-semibold text-foreground mb-1 block">
                    Full Name
                  </Label>
                  <Input
                    placeholder="e.g. Shivam Jagtap"
                    value={profile.full_name ?? ""}
                    onChange={(e) =>
                      setProfile({ ...profile, full_name: e.target.value })
                    }
                    className="h-10 rounded-xl text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-semibold text-foreground mb-1 block">
                      Current Class
                    </Label>
                    <Input
                      placeholder="e.g. 12th"
                      value={profile.student_class ?? ""}
                      onChange={(e) =>
                        setProfile({ ...profile, student_class: e.target.value })
                      }
                      className="h-10 rounded-xl text-sm"
                    />
                    <div className="mt-1 flex flex-wrap gap-1">
                      {CLASS_SUGGESTIONS.map((cls) => (
                        <button
                          key={cls}
                          type="button"
                          onClick={() => setProfile({ ...profile, student_class: cls })}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground"
                        >
                          {cls}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-foreground mb-1 block">
                      Stream
                    </Label>
                    <Input
                      placeholder="e.g. Science PCM"
                      value={profile.stream ?? ""}
                      onChange={(e) =>
                        setProfile({ ...profile, stream: e.target.value })
                      }
                      className="h-10 rounded-xl text-sm"
                    />
                    <div className="mt-1 flex flex-wrap gap-1">
                      {STREAM_SUGGESTIONS.slice(0, 2).map((str) => (
                        <button
                          key={str}
                          type="button"
                          onClick={() => setProfile({ ...profile, stream: str })}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground truncate max-w-[80px]"
                        >
                          {str.split(" ")[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-foreground mb-1 block">
                    City / Location
                  </Label>
                  <Input
                    placeholder="e.g. Pune, Maharashtra"
                    value={profile.city ?? ""}
                    onChange={(e) =>
                      setProfile({ ...profile, city: e.target.value })
                    }
                    className="h-10 rounded-xl text-sm"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={saving}
                  className="w-full h-10 rounded-xl font-medium shadow-xs"
                >
                  {saving ? "Saving…" : "Update Profile"}
                </Button>
              </form>
            </section>

            {/* Quick Actions / Recommended Shortcuts */}
            <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-soft space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Quick Shortcuts
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/careers"
                  className="flex flex-col p-3 rounded-xl border border-border/70 bg-muted/30 hover:bg-primary/5 hover:border-primary/30 transition-all text-left group"
                >
                  <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-primary mb-2">
                    <Compass className="size-4" />
                  </span>
                  <span className="text-xs font-bold text-foreground group-hover:text-primary transition-colors">
                    Explore Careers
                  </span>
                  <span className="text-[11px] text-muted-foreground mt-0.5">
                    500+ roadmaps
                  </span>
                </Link>

                <Link
                  to="/exams"
                  className="flex flex-col p-3 rounded-xl border border-border/70 bg-muted/30 hover:bg-amber-500/5 hover:border-amber-500/30 transition-all text-left group"
                >
                  <span className="grid size-7 place-items-center rounded-lg bg-amber-500/10 text-amber-600 mb-2">
                    <Calendar className="size-4" />
                  </span>
                  <span className="text-xs font-bold text-foreground group-hover:text-amber-600 transition-colors">
                    Entrance Exams
                  </span>
                  <span className="text-[11px] text-muted-foreground mt-0.5">
                    JEE, NEET, CUET
                  </span>
                </Link>

                <Link
                  to="/colleges"
                  className="flex flex-col p-3 rounded-xl border border-border/70 bg-muted/30 hover:bg-blue-500/5 hover:border-blue-500/30 transition-all text-left group"
                >
                  <span className="grid size-7 place-items-center rounded-lg bg-blue-500/10 text-blue-600 mb-2">
                    <GraduationCap className="size-4" />
                  </span>
                  <span className="text-xs font-bold text-foreground group-hover:text-blue-600 transition-colors">
                    Top Colleges
                  </span>
                  <span className="text-[11px] text-muted-foreground mt-0.5">
                    Cutoffs & rankings
                  </span>
                </Link>

                <Link
                  to="/scholarships"
                  className="flex flex-col p-3 rounded-xl border border-border/70 bg-muted/30 hover:bg-emerald-500/5 hover:border-emerald-500/30 transition-all text-left group"
                >
                  <span className="grid size-7 place-items-center rounded-lg bg-emerald-500/10 text-emerald-600 mb-2">
                    <Award className="size-4" />
                  </span>
                  <span className="text-xs font-bold text-foreground group-hover:text-emerald-600 transition-colors">
                    Scholarships
                  </span>
                  <span className="text-[11px] text-muted-foreground mt-0.5">
                    Central & State
                  </span>
                </Link>
              </div>
            </section>
          </div>

          {/* Right Column (7 cols): Study Planner & Saved Explorer Tabs */}
          <div className="lg:col-span-7 space-y-6">
            {/* Study Planner Card */}
            <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-soft">
              <div className="mb-4 flex items-center justify-between pb-3 border-b border-border/60">
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
                    <ListTodo className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">
                      Study & Prep Planner
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Track upcoming preparation goals and exam deadlines
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs font-medium">
                  {doneCount}/{tasks.length} Completed
                </Badge>
              </div>

              {/* Add Task Input Row */}
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    placeholder="Add a new prep goal (e.g. Revise Organic Chemistry)…"
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") addTask();
                    }}
                    className="h-10 rounded-xl text-sm flex-1"
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    <Input
                      type="date"
                      value={newDue}
                      onChange={(e) => setNewDue(e.target.value)}
                      className="h-10 w-auto rounded-xl text-xs"
                    />
                    <Button
                      type="button"
                      onClick={() => addTask()}
                      className="h-10 rounded-xl gap-1 text-xs px-4"
                    >
                      <Plus className="size-3.5" /> Add Task
                    </Button>
                  </div>
                </div>

                {/* Quick Task Suggestions */}
                {tasks.length === 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-muted-foreground mr-1">Suggested:</span>
                    {TASK_SUGGESTIONS.map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => addTask(sug)}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                      >
                        +{sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Tasks List */}
              <div className="mt-4">
                {tasks.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border/80 p-6 text-center text-muted-foreground">
                    <p className="text-xs">No tasks planned yet. Add your daily study targets above.</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-border/60 rounded-xl border border-border/70 overflow-hidden">
                    {tasks.map((tk) => (
                      <li
                        key={tk.id}
                        className={`flex items-center gap-3 px-3.5 py-2.5 text-xs transition-colors ${
                          tk.done ? "bg-muted/30" : "hover:bg-muted/20"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleTask(tk.id, tk.done)}
                          className={`grid size-5 place-items-center rounded border transition-colors ${
                            tk.done
                              ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                              : "border-border hover:border-primary/50"
                          }`}
                          aria-label={tk.done ? "Mark undone" : "Mark done"}
                        >
                          {tk.done && <Check className="size-3 stroke-[3]" />}
                        </button>
                        <span
                          className={`flex-1 font-medium ${
                            tk.done ? "line-through text-muted-foreground" : "text-foreground"
                          }`}
                        >
                          {tk.title}
                        </span>
                        {tk.due_date && (
                          <span className="text-[11px] text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md shrink-0">
                            Due {tk.due_date}
                          </span>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => delTask(tk.id)}
                          className="size-7 text-muted-foreground hover:text-destructive"
                          aria-label="Delete task"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            {/* Unified Saved Bookmarks Card (Tabbed instead of repetitive empty blocks!) */}
            <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-soft">
              <div className="mb-4 flex items-center justify-between pb-3 border-b border-border/60">
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-lg bg-indigo-500/10 text-indigo-600">
                    <Bookmark className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">
                      Saved Bookmarks
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Your bookmarked careers, institutions, and exams
                    </p>
                  </div>
                </div>
                <Badge variant="secondary" className="text-xs font-semibold">
                  {totalSaved} items
                </Badge>
              </div>

              <Tabs defaultValue="careers" className="w-full">
                <TabsList className="grid grid-cols-3 h-10 p-1 rounded-xl bg-muted/60">
                  <TabsTrigger value="careers" className="rounded-lg text-xs font-medium gap-1.5">
                    <Briefcase className="size-3.5" />
                    Careers ({savedCareers.length})
                  </TabsTrigger>
                  <TabsTrigger value="colleges" className="rounded-lg text-xs font-medium gap-1.5">
                    <GraduationCap className="size-3.5" />
                    Colleges ({savedColleges.length})
                  </TabsTrigger>
                  <TabsTrigger value="exams" className="rounded-lg text-xs font-medium gap-1.5">
                    <BookOpen className="size-3.5" />
                    Exams ({savedExams.length})
                  </TabsTrigger>
                </TabsList>

                {/* Careers Tab Content */}
                <TabsContent value="careers" className="mt-4">
                  {savedCareers.length === 0 ? (
                    <EmptySavedState
                      icon={<Briefcase className="size-6 text-primary" />}
                      title="No saved careers yet"
                      desc="Explore in-demand Indian career paths and bookmark them to track eligibility and salaries."
                      btnText="Browse Careers Directory"
                      btnTo="/careers"
                    />
                  ) : (
                    <ul className="divide-y divide-border/60 rounded-xl border border-border/70 overflow-hidden">
                      {savedCareers.map((c) => (
                        <li key={c.slug}>
                          <Link
                            to="/careers/$slug"
                            params={{ slug: c.slug }}
                            className="flex items-center justify-between p-3 text-xs hover:bg-muted/40 transition-colors group"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-xl">{c.emoji ?? "💼"}</span>
                              <div>
                                <span className="font-semibold text-foreground group-hover:text-primary transition-colors block">
                                  {localized(c.name, lang)}
                                </span>
                                <span className="text-muted-foreground text-[11px]">
                                  {localized(c.tagline, lang)}
                                </span>
                              </div>
                            </div>
                            <span className="text-primary font-medium flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                              Roadmap <ArrowRight className="size-3" />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </TabsContent>

                {/* Colleges Tab Content */}
                <TabsContent value="colleges" className="mt-4">
                  {savedColleges.length === 0 ? (
                    <EmptySavedState
                      icon={<GraduationCap className="size-6 text-blue-600" />}
                      title="No saved colleges yet"
                      desc="Explore top universities, engineering institutions, and medical colleges across India."
                      btnText="Explore Colleges"
                      btnTo="/colleges"
                    />
                  ) : (
                    <ul className="divide-y divide-border/60 rounded-xl border border-border/70 overflow-hidden">
                      {savedColleges.map((c) => (
                        <li key={c.slug}>
                          <Link
                            to="/colleges"
                            className="flex items-center justify-between p-3 text-xs hover:bg-muted/40 transition-colors group"
                          >
                            <div>
                              <span className="font-semibold text-foreground group-hover:text-primary transition-colors block">
                                {localized(c.name, lang)}
                              </span>
                              <span className="text-muted-foreground text-[11px]">
                                {c.city}, {c.state}
                              </span>
                            </div>
                            <span className="text-primary font-medium flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                              Details <ArrowRight className="size-3" />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </TabsContent>

                {/* Exams Tab Content */}
                <TabsContent value="exams" className="mt-4">
                  {savedExams.length === 0 ? (
                    <EmptySavedState
                      icon={<BookOpen className="size-6 text-amber-600" />}
                      title="No saved exams yet"
                      desc="Stay updated on application dates, admit cards, and results for JEE, NEET, CUET, and UPSC."
                      btnText="Track Entrance Exams"
                      btnTo="/exams"
                    />
                  ) : (
                    <ul className="divide-y divide-border/60 rounded-xl border border-border/70 overflow-hidden">
                      {savedExams.map((e) => (
                        <li key={e.slug}>
                          <Link
                            to="/exams"
                            className="flex items-center justify-between p-3 text-xs hover:bg-muted/40 transition-colors group"
                          >
                            <div>
                              <span className="font-semibold text-foreground group-hover:text-primary transition-colors block">
                                {localized(e.name, lang)}
                              </span>
                              <span className="text-muted-foreground text-[11px]">
                                Conducting body: {e.conducting}
                              </span>
                            </div>
                            <span className="text-primary font-medium flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                              Exam Dates <ArrowRight className="size-3" />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </TabsContent>
              </Tabs>
            </section>
          </div>
        </div>

        {/* Membership / Free Access & Preserved Billing History Section */}
        <section id="billing" className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-soft">
          {isFreeCampaignActive && campaign ? (
            <>
              <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/60">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-[#FF8317]/20 to-pink-500/20 text-[#FF8317]">
                    <Sparkles className="size-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold text-foreground">
                      Platform Access & Benefits
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Complete free access to every CareerPath India feature for the next 3 months
                    </p>
                  </div>
                </div>

                <Badge className="w-fit bg-gradient-to-r from-[#FF8317] to-pink-600 text-white text-xs px-3 py-1">
                  Free Access Active ({campaign.daysRemaining}{" "}
                  {campaign.daysRemaining === 1 ? "day" : "days"} left)
                </Badge>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 rounded-2xl border border-[#FF8317]/25 bg-gradient-to-br from-[#FFFCF7] via-[#FFF4E8] to-[#FFF0F6] dark:from-card dark:via-orange-950/20 dark:to-pink-950/20 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#FF8317]">
                        3-Month Free Access Campaign
                      </span>
                      <Badge className="bg-emerald-600 text-white text-xs">
                        100% Unlocked
                      </Badge>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold text-foreground">
                      Full Platform Access (₹0)
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                      All assessments, roadmaps, counselor chat, colleges, exams, scholarships, govt jobs, and quizzes are completely free — no payment or subscription required.
                    </p>
                    <div className="mt-5 space-y-2 text-xs border-t border-border/60 pt-4">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Campaign Ends:</span>
                        <span className="font-semibold text-foreground">
                          {new Date(campaign.config.endDate).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Charges:</span>
                        <span className="font-semibold text-emerald-600">
                          ₹0 • No automatic billing
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border/60 flex flex-wrap gap-2">
                    <Button asChild size="sm" className="rounded-xl text-xs h-9 bg-gradient-to-r from-[#FF8317] to-pink-600 text-white">
                      <Link to="/assessment">
                        <Sparkles className="size-3.5 mr-1.5" />
                        Start AI Assessment
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm" className="rounded-xl text-xs h-9">
                      <Link to="/chat">
                        Open AI Counselor
                      </Link>
                    </Button>
                  </div>
                </div>

                <div className="lg:col-span-6 rounded-2xl border border-border/70 bg-card p-6 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-4">
                      All Features Unlocked For You
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      {[
                        "Unlimited AI Career Assessments",
                        "Unlimited AI Counselor Chat",
                        "500+ Careers & Comparison",
                        "Personalized Career Roadmaps",
                        "College Directory & Predictor",
                        "Entrance Exams & Updates",
                        "Scholarships & Govt Jobs",
                        "Mentorship, Quizzes & Community",
                      ].map((item) => (
                        <div key={item} className="flex items-center gap-2 text-foreground">
                          <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-6 pt-3 border-t border-border/60 text-[11px] text-muted-foreground">
                    Your saved items, study tasks, and account history remain safely preserved.
                  </div>
                </div>
              </div>

              {payments.length > 0 && (
                <div className="mt-8 pt-6 border-t border-border/60">
                  <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
                    <CreditCard className="size-4 text-muted-foreground" />
                    <span>Past Payment History & Tax Invoices (Preserved)</span>
                  </h3>
                  <div className="overflow-x-auto rounded-xl border border-border/70">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-muted/40 border-b border-border/70 text-muted-foreground">
                        <tr>
                          <th className="p-3 font-semibold">Date</th>
                          <th className="p-3 font-semibold">Invoice #</th>
                          <th className="p-3 font-semibold">Plan</th>
                          <th className="p-3 font-semibold">Billing Period</th>
                          <th className="p-3 font-semibold">Amount</th>
                          <th className="p-3 font-semibold">Status</th>
                          <th className="p-3 font-semibold text-right">Invoice</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {payments.map((p) => (
                          <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                            <td className="p-3">
                              {new Date(p.createdAt).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}
                            </td>
                            <td className="p-3 font-mono font-medium">{p.invoiceNumber}</td>
                            <td className="p-3 font-semibold text-foreground">{p.planName}</td>
                            <td className="p-3 capitalize">{p.billingCycle}</td>
                            <td className="p-3 font-bold text-foreground">₹{p.amount}</td>
                            <td className="p-3">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 uppercase">
                                {p.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  downloadInvoice(p, profile.full_name || undefined, user?.email || undefined)
                                }
                                className="h-7 px-2 text-xs gap-1 text-primary hover:text-primary hover:bg-primary/10"
                              >
                                <Download className="size-3" />
                                <span>Download</span>
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {isCampaignExpired && campaign && (
                <div className="mb-6 rounded-2xl border border-amber-500/35 bg-amber-50/80 dark:bg-amber-950/25 p-4 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">3-Month Free Access Campaign Ended</p>
                    <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
                      {campaign.config.expiredMessage}
                    </p>
                  </div>
                  <Button asChild size="sm" variant="outline" className="shrink-0 border-amber-600/40 text-xs">
                    <Link to="/pricing">Choose a Plan</Link>
                  </Button>
                </div>
              )}

              <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/60">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-2xl bg-amber-500/10 text-amber-600">
                    <Crown className="size-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold text-foreground">
                      Subscription & Billing
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Manage your CareerPath membership, AI feature limits, and tax invoices
                    </p>
                  </div>
                </div>

                <Button asChild size="sm" className="rounded-xl gap-1.5 shadow-xs">
                  <Link to="/pricing">
                    <Zap className="size-3.5" />
                    <span>{subscription.planId === "free" ? "Upgrade to Premium" : "View All Plans"}</span>
                  </Link>
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Current Plan Overview Card */}
                <div className="lg:col-span-6 rounded-2xl border border-border/70 bg-gradient-to-br from-peach/20 via-card to-card p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Current Membership
                      </span>
                      <Badge
                        variant={subscription.cancelAtPeriodEnd ? "outline" : "default"}
                        className={
                          subscription.cancelAtPeriodEnd
                            ? "border-amber-500 text-amber-600 bg-amber-50 dark:bg-amber-950/30 text-xs"
                            : "bg-emerald-600 text-white text-xs"
                        }
                      >
                        {subscription.cancelAtPeriodEnd ? "Cancels at period end" : "Active"}
                      </Badge>
                    </div>

                    <div className="mt-3">
                      <h3 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
                        <span>{currentPlan.name} Plan</span>
                        {currentPlan.popular && (
                          <span className="rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                            Most Popular
                          </span>
                        )}
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {currentPlan.tagline}
                      </p>
                    </div>

                    <div className="mt-5 space-y-2 text-xs border-t border-border/60 pt-4">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Rate:</span>
                        <span className="font-semibold text-foreground">
                          {subscription.planId === "free"
                            ? "₹0 / Free Explorer"
                            : subscription.billingCycle === "yearly"
                              ? `₹${currentPlan.yearlyTotalPrice} / year (₹${currentPlan.yearlyMonthlyEquivalent}/mo)`
                              : `₹${currentPlan.monthlyPrice} / month`}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Billing Cycle:</span>
                        <span className="font-medium text-foreground capitalize">
                          {subscription.billingCycle}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">
                          {subscription.cancelAtPeriodEnd ? "Access Expires On:" : "Next Renewal Date:"}
                        </span>
                        <span className="font-semibold text-foreground">
                          {new Date(subscription.renewalDate).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border/60 flex flex-wrap items-center gap-3">
                    <Button asChild size="sm" className="rounded-xl text-xs h-9">
                      <Link to="/pricing">
                        <Zap className="size-3.5 mr-1.5" />
                        Change / Upgrade Plan
                      </Link>
                    </Button>

                    {subscription.planId !== "free" && (
                      <>
                        {subscription.cancelAtPeriodEnd ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleReactivateSub}
                            className="rounded-xl text-xs h-9"
                          >
                            <RotateCcw className="size-3.5 mr-1.5" />
                            Reactivate Auto-Renew
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleCancelSub}
                            className="rounded-xl text-xs h-9 text-muted-foreground hover:text-destructive"
                          >
                            Cancel Renewal
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* AI Quotas & Feature Access Card */}
                <div className="lg:col-span-6 rounded-2xl border border-border/70 bg-card p-6 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-4">
                      Monthly AI Feature Quotas
                    </span>

                    <div className="space-y-4">
                      {/* Assessment meter */}
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-semibold text-foreground flex items-center gap-1.5">
                            <Sparkles className="size-3.5 text-primary" />
                            AI Career Assessments
                          </span>
                          <span className="text-muted-foreground font-medium">
                            {subscription.usage.assessmentsUsed} of {subscription.usage.assessmentsLimit} used
                          </span>
                        </div>
                        <Progress
                          value={Math.min(
                            100,
                            (subscription.usage.assessmentsUsed /
                              Math.max(1, subscription.usage.assessmentsLimit)) *
                              100
                          )}
                          className="h-2 rounded-full"
                        />
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {Math.max(
                            0,
                            subscription.usage.assessmentsLimit - subscription.usage.assessmentsUsed
                          )}{" "}
                          assessments remaining for this cycle. Resets monthly.
                        </p>
                      </div>

                      {/* Counselor message meter */}
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-semibold text-foreground flex items-center gap-1.5">
                            <Compass className="size-3.5 text-indigo-500" />
                            AI Career Counselor Messages
                          </span>
                          <span className="text-muted-foreground font-medium">
                            {subscription.usage.counselorMessagesUsed} of{" "}
                            {subscription.usage.counselorMessagesLimit} used
                          </span>
                        </div>
                        <Progress
                          value={Math.min(
                            100,
                            (subscription.usage.counselorMessagesUsed /
                              Math.max(1, subscription.usage.counselorMessagesLimit)) *
                              100
                          )}
                          className="h-2 rounded-full"
                        />
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {Math.max(
                            0,
                            subscription.usage.counselorMessagesLimit -
                              subscription.usage.counselorMessagesUsed
                          )}{" "}
                          messages remaining.
                        </p>
                      </div>

                      {/* Feature checklist */}
                      <div className="pt-2 border-t border-border/60 grid grid-cols-2 gap-2 text-[11px]">
                        <div className="flex items-center gap-1.5 text-foreground">
                          <ShieldCheck className="size-3.5 text-emerald-600" />
                          <span>500+ Careers Catalog</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-foreground">
                          <ShieldCheck className="size-3.5 text-emerald-600" />
                          <span>Entrance Exam Updates</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-foreground">
                          {currentPlan.limits.comparisonTool ? (
                            <ShieldCheck className="size-3.5 text-emerald-600" />
                          ) : (
                            <AlertCircle className="size-3.5 text-muted-foreground" />
                          )}
                          <span>Career Comparison Tool</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-foreground">
                          {currentPlan.limits.personalizedRoadmap ? (
                            <ShieldCheck className="size-3.5 text-emerald-600" />
                          ) : (
                            <AlertCircle className="size-3.5 text-muted-foreground" />
                          )}
                          <span>Personalized Roadmap</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-border/60">
                    <p className="text-[11px] text-muted-foreground">
                      Need higher limits for competitive exams prep?{" "}
                      <Link to="/pricing" className="text-primary font-semibold hover:underline">
                        Upgrade to Plus or Pro →
                      </Link>
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment History & Tax Invoices */}
              <div className="mt-8 pt-6 border-t border-border/60">
                <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
                  <CreditCard className="size-4 text-muted-foreground" />
                  <span>Payment History & Tax Invoices</span>
                </h3>

                {payments.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border/80 p-6 text-center bg-muted/20">
                    <p className="text-xs text-muted-foreground">
                      No billing history recorded yet. When you upgrade to Starter, Plus, or Pro, your receipts and GST invoices will be available here.
                    </p>
                    <Button asChild size="sm" variant="outline" className="mt-3 rounded-xl text-xs h-8">
                      <Link to="/pricing">Explore Subscription Plans</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-border/70">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-muted/40 border-b border-border/70 text-muted-foreground">
                        <tr>
                          <th className="p-3 font-semibold">Date</th>
                          <th className="p-3 font-semibold">Invoice #</th>
                          <th className="p-3 font-semibold">Plan</th>
                          <th className="p-3 font-semibold">Billing Period</th>
                          <th className="p-3 font-semibold">Amount</th>
                          <th className="p-3 font-semibold">Status</th>
                          <th className="p-3 font-semibold text-right">Invoice</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {payments.map((p) => (
                          <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                            <td className="p-3">
                              {new Date(p.createdAt).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}
                            </td>
                            <td className="p-3 font-mono font-medium">{p.invoiceNumber}</td>
                            <td className="p-3 font-semibold text-foreground">{p.planName}</td>
                            <td className="p-3 capitalize">{p.billingCycle}</td>
                            <td className="p-3 font-bold text-foreground">₹{p.amount}</td>
                            <td className="p-3">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 uppercase">
                                {p.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  downloadInvoice(p, profile.full_name || undefined, user?.email || undefined)
                                }
                                className="h-7 px-2 text-xs gap-1 text-primary hover:text-primary hover:bg-primary/10"
                              >
                                <Download className="size-3" />
                                <span>Download</span>
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function EmptySavedState({
  icon,
  title,
  desc,
  btnText,
  btnTo,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  btnText: string;
  btnTo: "/careers" | "/colleges" | "/exams";
}) {
  return (
    <div className="rounded-xl border border-dashed border-border/80 p-6 text-center shadow-2xs bg-muted/20">
      <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-card border border-border/60 mb-3 shadow-2xs">
        {icon}
      </div>
      <h3 className="font-semibold text-sm text-foreground">{title}</h3>
      <p className="mt-1 text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
        {desc}
      </p>
      <Button asChild size="sm" variant="outline" className="mt-4 rounded-xl text-xs h-8 gap-1.5">
        <Link to={btnTo}>
          {btnText} <ArrowRight className="size-3" />
        </Link>
      </Button>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  subtext,
  progress,
  tint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtext?: string;
  progress?: number;
  tint: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-border/70 bg-gradient-to-br ${tint} via-card to-card p-4 sm:p-5 shadow-soft flex flex-col justify-between`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-muted-foreground">{label}</span>
        <span className="grid size-8 place-items-center rounded-lg bg-card/80 border border-border/60 shadow-2xs">
          {icon}
        </span>
      </div>

      <div className="mt-3">
        <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          {value}
        </div>
        {subtext && (
          <p className="mt-1 text-[11px] text-muted-foreground truncate">{subtext}</p>
        )}
      </div>

      {typeof progress === "number" && (
        <div className="mt-3">
          <Progress value={progress} className="h-1.5 rounded-full" />
        </div>
      )}
    </div>
  );
}
