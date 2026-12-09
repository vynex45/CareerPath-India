import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useServerFn } from "@tanstack/react-start";
import { recommendCareers } from "@/lib/ai/career.functions";
import { createQuickCareerMatches } from "@/lib/career-recommendations";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import {
  trackFreeCampaignUsage,
  useFreeAccessCampaign,
} from "@/lib/campaign/campaign";
import { recordUsage } from "@/lib/subscriptions/subscription-store";
import { toast } from "sonner";
import {
  Sparkles,
  Loader2,
  ChevronDown,
  GraduationCap,
  Lightbulb,
  Compass,
  Sliders,
  CheckCircle2,
  ArrowRight,
  Target,
  Brain,
  Wand2,
  BookOpen,
  Briefcase,
  TrendingUp,
} from "lucide-react";

export const Route = createFileRoute("/assessment")({
  head: () => ({
    meta: [
      { title: "AI Career Assessment — CareerPath India" },
      {
        name: "description",
        content:
          "Discover personalized career matches and custom roadmaps tailored to your subjects, marks, interests, and personality.",
      },
    ],
  }),
  component: AssessmentPage,
});

const CLASS_OPTIONS = [
  { label: "Class 10", value: "10" },
  { label: "Class 11 (Science)", value: "11 (Science PCM/PCB)" },
  { label: "Class 11 (Commerce)", value: "11 (Commerce)" },
  { label: "Class 11 (Arts)", value: "11 (Arts/Humanities)" },
  { label: "Class 12 (Science)", value: "12 (Science)" },
  { label: "Class 12 (Commerce)", value: "12 (Commerce)" },
  { label: "Class 12 (Arts)", value: "12 (Arts)" },
  { label: "College / Degree", value: "Undergraduate Student" },
  { label: "Graduate / Aspirant", value: "Graduate / Job Seeker" },
];

const MARKS_OPTIONS = ["< 65%", "65% - 75%", "75% - 85%", "85% - 95%", "95%+"];

const SUBJECT_OPTIONS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "Economics",
  "Accountancy",
  "Business Studies",
  "History",
  "Political Science",
  "English",
  "Psychology",
];

const INTEREST_OPTIONS = [
  "Artificial Intelligence & ML",
  "Software & Web Development",
  "Healthcare & Medicine",
  "Robotics & Hardware",
  "Civil Services & Policy",
  "Financial Markets & Stocks",
  "UI/UX & Product Design",
  "Entrepreneurship & Startups",
  "Corporate Law & Judiciary",
  "Creative Writing & Media",
  "Space & Astronomy",
  "Biotechnology & Genetics",
];

const SKILL_OPTIONS = [
  "Problem Solving",
  "Analytical Thinking",
  "Public Speaking",
  "Creative Ideation",
  "Mathematical Ability",
  "Programming & Coding",
  "Team Leadership",
  "Scientific Research",
  "Visual Design",
  "Writing & Communication",
];

const PERSONALITY_OPTIONS = [
  "Analytical & Logical",
  "Creative & Innovative",
  "Goal-Driven Achiever",
  "Introverted & Deep Thinker",
  "Extroverted & People-Centric",
  "Hands-on & Practical",
  "Empathetic & Helping",
  "Curious & Inquisitive",
];

const SAMPLE_PROFILE = {
  currentClass: "12 (Science)",
  marksPercentage: "88%",
  favoriteSubjects: "Mathematics, Computer Science, Physics",
  weakSubjects: "Chemistry",
  interests: "Artificial Intelligence & ML, Software & Web Development, Robotics & Hardware",
  skills: "Problem Solving, Programming & Coding, Mathematical Ability",
  personality: "Analytical & Logical, Curious & Inquisitive, Goal-Driven Achiever",
  goals: "Build intelligent software applications and pursue research in computer systems.",
  age: "17",
  city: "Pune",
  state: "Maharashtra",
  budget: "₹2.5 Lakh/yr",
  familyIncome: "₹65,000/month",
  preferredWorkStyle: "Hybrid / Tech Office",
  sectorPreference: "private" as const,
};

function AssessmentPage() {
  const { lang } = useI18n();
  const { user } = useAuth();
  const { data: campaign } = useFreeAccessCampaign();
  const isFreeCampaignActive = campaign?.isFreeAccessActive === true;
  const navigate = useNavigate();
  const recommend = useServerFn(recommendCareers);
  const [loading, setLoading] = useState(false);
  const [showMore, setShowMore] = useState(false);

  const [form, setForm] = useState({
    currentClass: "10",
    marksPercentage: "",
    favoriteSubjects: "",
    weakSubjects: "",
    interests: "",
    skills: "",
    personality: "",
    goals: "",
    age: "",
    city: "",
    state: "",
    budget: "",
    familyIncome: "",
    preferredWorkStyle: "",
    sectorPreference: "" as "" | "government" | "private" | "either",
  });

  function update<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  // Toggle chip selections inside comma-separated string
  function toggleItem(
    field: "favoriteSubjects" | "weakSubjects" | "interests" | "skills" | "personality",
    item: string
  ) {
    const list = form[field]
      ? form[field].split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    const exists = list.includes(item);
    const updated = exists ? list.filter((s) => s !== item) : [...list, item];
    update(field, updated.join(", "));
  }

  function isItemActive(
    field: "favoriteSubjects" | "weakSubjects" | "interests" | "skills" | "personality",
    item: string
  ) {
    const list = form[field]
      ? form[field].split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    return list.includes(item);
  }

  function handleFillSample() {
    setForm({ ...SAMPLE_PROFILE });
  }

  // Calculate profile completeness score
  const filledFieldsCount = [
    form.currentClass,
    form.marksPercentage,
    form.favoriteSubjects,
    form.interests,
    form.skills,
    form.personality,
    form.goals,
  ].filter((val) => val.trim().length > 0).length;

  const completenessScore = Math.min(Math.round((filledFieldsCount / 7) * 100), 100);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const usage = recordUsage(
      user?.id || "guest",
      "assessment",
      isFreeCampaignActive,
    );
    if (!usage.allowed) {
      toast.error(
        "You have reached your monthly AI Assessment quota on your current plan.",
        {
          description:
            "Upgrade to Plus or Pro for up to 50 assessments per month with deep multi-year roadmaps.",
          action: {
            label: "View Plans",
            onClick: () => {
              navigate({ to: "/pricing" });
            },
          },
        }
      );
      return;
    }
    if (isFreeCampaignActive && user?.id) {
      void trackFreeCampaignUsage(user.id);
    }
    setLoading(true);
    const profile = { ...form, language: lang };
    const quickMatches = createQuickCareerMatches(profile);
    sessionStorage.setItem("cp.profile", JSON.stringify(profile));
    sessionStorage.setItem("cp.recommendations", JSON.stringify(quickMatches));
    sessionStorage.setItem("cp.recommendations.status", "pending");

    void navigate({ to: "/recommendations" });
    setLoading(false);

    void Promise.resolve()
      .then(() => recommend({ data: profile }))
      .then((result) => {
        if (!Array.isArray(result.careers) || result.careers.length === 0) {
          throw new Error("The AI returned no career matches.");
        }
        sessionStorage.setItem("cp.recommendations", JSON.stringify(result));
        sessionStorage.setItem("cp.recommendations.status", "ready");
        window.dispatchEvent(new Event("cp:recommendations-updated"));
      })
      .catch(() => {
        sessionStorage.setItem("cp.recommendations.status", "fallback");
        window.dispatchEvent(new Event("cp:recommendations-updated"));
      });
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background pb-20">
      {/* Header Banner */}
      <section className="border-b border-border/60 bg-card/60 backdrop-blur-md">
        <div className="container mx-auto max-w-5xl px-4 py-8 sm:py-12 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary mb-3">
            <Sparkles className="size-3.5" />
            <span>AI Career Counselor</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            Find your best-fit career
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">
            Tell us about your subjects, strengths, and interests. Our AI will analyze your profile and generate personalized recommendations with 5-year roadmaps.
          </p>

          <div className="mt-5 flex items-center justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleFillSample}
              className="gap-2 rounded-xl text-xs h-9 border-primary/30 text-primary hover:bg-primary/10"
            >
              <Wand2 className="size-3.5" />
              Try with example profile
            </Button>
          </div>
        </div>
      </section>

      {/* Main Form Layout */}
      <div className="container mx-auto max-w-5xl px-4 py-8 sm:py-10">
        <form onSubmit={onSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 Columns: Structured Form Sections */}
            <div className="lg:col-span-8 space-y-6">
              {/* Section 1: Academic Background */}
              <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-soft space-y-5">
                <div className="flex items-center gap-2.5 pb-3 border-b border-border/60">
                  <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
                    <GraduationCap className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      1. Academic Profile
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Your current education stage, performance, and subjects.
                    </p>
                  </div>
                </div>

                {/* Current Class Selector */}
                <div>
                  <Label className="text-xs font-semibold text-foreground mb-2 block">
                    Current Class / Education Stage <span className="text-destructive">*</span>
                  </Label>
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {CLASS_OPTIONS.map((item) => {
                      const active = form.currentClass === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => update("currentClass", item.value)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                            active
                              ? "bg-primary text-primary-foreground shadow-sm"
                              : "bg-muted/50 border border-border/70 text-muted-foreground hover:border-border hover:text-foreground"
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                  <Input
                    required
                    value={form.currentClass}
                    onChange={(e) => update("currentClass", e.target.value)}
                    placeholder="Or type custom (e.g. B.Tech CSE 2nd Year, BCA, Diploma)"
                    className="h-10 rounded-xl text-sm"
                  />
                </div>

                {/* Marks / Percentage */}
                <div>
                  <Label className="text-xs font-semibold text-foreground mb-2 block">
                    Marks / Percentage / CGPA
                  </Label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {MARKS_OPTIONS.map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => update("marksPercentage", pct)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                          form.marksPercentage === pct
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border/60 bg-muted/40 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {pct}
                      </button>
                    ))}
                  </div>
                  <Input
                    value={form.marksPercentage}
                    onChange={(e) => update("marksPercentage", e.target.value)}
                    placeholder="e.g. 88% or 8.5 CGPA"
                    className="h-10 rounded-xl text-sm"
                  />
                </div>

                {/* Favorite & Weak Subjects */}
                <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-border/50">
                  <div>
                    <Label className="text-xs font-semibold text-foreground mb-1.5 block">
                      Favorite Subjects
                    </Label>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {SUBJECT_OPTIONS.slice(0, 6).map((sub) => {
                        const active = isItemActive("favoriteSubjects", sub);
                        return (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => toggleItem("favoriteSubjects", sub)}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-all ${
                              active
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                                : "bg-muted/50 text-muted-foreground hover:bg-muted"
                            }`}
                          >
                            {active ? "✓ " : "+"}{sub}
                          </button>
                        );
                      })}
                    </div>
                    <Input
                      value={form.favoriteSubjects}
                      onChange={(e) => update("favoriteSubjects", e.target.value)}
                      placeholder="e.g. Math, Physics, Computer"
                      className="h-10 rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-foreground mb-1.5 block">
                      Subjects You Find Difficult
                    </Label>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {SUBJECT_OPTIONS.slice(6, 12).map((sub) => {
                        const active = isItemActive("weakSubjects", sub);
                        return (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => toggleItem("weakSubjects", sub)}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-all ${
                              active
                                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                                : "bg-muted/50 text-muted-foreground hover:bg-muted"
                            }`}
                          >
                            {active ? "✓ " : "+"}{sub}
                          </button>
                        );
                      })}
                    </div>
                    <Input
                      value={form.weakSubjects}
                      onChange={(e) => update("weakSubjects", e.target.value)}
                      placeholder="e.g. Chemistry, History"
                      className="h-10 rounded-xl text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Interests & Skills */}
              <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-soft space-y-5">
                <div className="flex items-center gap-2.5 pb-3 border-b border-border/60">
                  <span className="grid size-8 place-items-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <Lightbulb className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      2. Interests & Key Skills
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      What topics genuinely excite you and what are your natural strengths?
                    </p>
                  </div>
                </div>

                {/* Interests */}
                <div>
                  <Label className="text-xs font-semibold text-foreground mb-2 block">
                    Interests & Domains (Click to select)
                  </Label>
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {INTEREST_OPTIONS.map((item) => {
                      const active = isItemActive("interests", item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleItem("interests", item)}
                          className={`px-2.5 py-1 rounded-xl text-xs font-medium transition-all ${
                            active
                              ? "bg-primary text-primary-foreground shadow-sm"
                              : "bg-muted/50 border border-border/60 text-muted-foreground hover:border-border hover:text-foreground"
                          }`}
                        >
                          {active ? "✓ " : ""}{item}
                        </button>
                      );
                    })}
                  </div>
                  <Textarea
                    value={form.interests}
                    onChange={(e) => update("interests", e.target.value)}
                    placeholder="Or describe what you love spending your free time exploring..."
                    rows={2}
                    className="rounded-xl text-sm leading-relaxed resize-y"
                  />
                </div>

                {/* Skills */}
                <div className="pt-2 border-t border-border/50">
                  <Label className="text-xs font-semibold text-foreground mb-2 block">
                    Your Strengths & Skills (Click to select)
                  </Label>
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {SKILL_OPTIONS.map((item) => {
                      const active = isItemActive("skills", item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleItem("skills", item)}
                          className={`px-2.5 py-1 rounded-xl text-xs font-medium transition-all ${
                            active
                              ? "bg-indigo-600 text-white shadow-sm"
                              : "bg-muted/50 border border-border/60 text-muted-foreground hover:border-border hover:text-foreground"
                          }`}
                        >
                          {active ? "✓ " : ""}{item}
                        </button>
                      );
                    })}
                  </div>
                  <Textarea
                    value={form.skills}
                    onChange={(e) => update("skills", e.target.value)}
                    placeholder="e.g. Coding, problem solving, creative storytelling..."
                    rows={2}
                    className="rounded-xl text-sm leading-relaxed resize-y"
                  />
                </div>
              </div>

              {/* Section 3: Personality & Ambition */}
              <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-soft space-y-5">
                <div className="flex items-center gap-2.5 pb-3 border-b border-border/60">
                  <span className="grid size-8 place-items-center rounded-lg bg-amber-500/10 text-amber-600">
                    <Compass className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      3. Personality & Career Goals
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Your working style and future dreams.
                    </p>
                  </div>
                </div>

                {/* Personality Traits */}
                <div>
                  <Label className="text-xs font-semibold text-foreground mb-2 block">
                    Personality Traits
                  </Label>
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {PERSONALITY_OPTIONS.map((item) => {
                      const active = isItemActive("personality", item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleItem("personality", item)}
                          className={`px-2.5 py-1 rounded-xl text-xs font-medium transition-all ${
                            active
                              ? "bg-amber-600 text-white shadow-sm"
                              : "bg-muted/50 border border-border/60 text-muted-foreground hover:border-border hover:text-foreground"
                          }`}
                        >
                          {active ? "✓ " : ""}{item}
                        </button>
                      );
                    })}
                  </div>
                  <Input
                    value={form.personality}
                    onChange={(e) => update("personality", e.target.value)}
                    placeholder="e.g. Analytical, curious, team player"
                    className="h-10 rounded-xl text-sm"
                  />
                </div>

                {/* Career Goals */}
                <div className="pt-2 border-t border-border/50">
                  <Label className="text-xs font-semibold text-foreground mb-1.5 block">
                    Career Aspirations / What would you love to accomplish?
                  </Label>
                  <Textarea
                    value={form.goals}
                    onChange={(e) => update("goals", e.target.value)}
                    placeholder="e.g. Become a software engineer at a top tech company, crack UPSC CSE, start my own venture..."
                    rows={2}
                    className="rounded-xl text-sm leading-relaxed resize-y"
                  />
                </div>
              </div>

              {/* Section 4: Optional Background & Preferences Drawer */}
              <div className="rounded-2xl border border-border/70 bg-card overflow-hidden shadow-soft">
                <button
                  type="button"
                  onClick={() => setShowMore((s) => !s)}
                  className="flex w-full items-center justify-between p-5 text-left font-medium transition-colors hover:bg-muted/30"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-primary">
                      <Sliders className="size-3.5" />
                    </span>
                    <div>
                      <span className="text-sm font-semibold text-foreground block">
                        Location, Budget & Sector Preferences (Optional)
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Helps AI fine-tune local colleges and exam eligibility.
                      </span>
                    </div>
                  </div>
                  <ChevronDown
                    className={`size-4 text-muted-foreground transition-transform duration-200 ${
                      showMore ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {showMore && (
                  <div className="space-y-4 border-t border-border/60 p-6 bg-muted/10">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <Label className="text-xs">Age</Label>
                        <Input
                          value={form.age}
                          onChange={(e) => update("age", e.target.value)}
                          placeholder="e.g. 17"
                          className="h-9 text-xs rounded-lg mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">City</Label>
                        <Input
                          value={form.city}
                          onChange={(e) => update("city", e.target.value)}
                          placeholder="e.g. Pune"
                          className="h-9 text-xs rounded-lg mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">State</Label>
                        <Input
                          value={form.state}
                          onChange={(e) => update("state", e.target.value)}
                          placeholder="e.g. Maharashtra"
                          className="h-9 text-xs rounded-lg mt-1"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label className="text-xs">Education Budget (₹/year)</Label>
                        <Input
                          value={form.budget}
                          onChange={(e) => update("budget", e.target.value)}
                          placeholder="e.g. ₹2-3 Lakh/yr"
                          className="h-9 text-xs rounded-lg mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Family Monthly Income</Label>
                        <Input
                          value={form.familyIncome}
                          onChange={(e) => update("familyIncome", e.target.value)}
                          placeholder="e.g. ₹50,000/month"
                          className="h-9 text-xs rounded-lg mt-1"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label className="text-xs">Preferred Work Style</Label>
                        <Input
                          value={form.preferredWorkStyle}
                          onChange={(e) =>
                            update("preferredWorkStyle", e.target.value)
                          }
                          placeholder="e.g. Office, Remote, Fieldwork"
                          className="h-9 text-xs rounded-lg mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Sector Preference</Label>
                        <select
                          value={form.sectorPreference}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              sectorPreference: e.target
                                .value as typeof f.sectorPreference,
                            }))
                          }
                          className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs mt-1"
                        >
                          <option value="">No preference</option>
                          <option value="government">Government Sector</option>
                          <option value="private">Private Sector / Industry</option>
                          <option value="either">Either</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                size="lg"
                className="w-full h-14 rounded-2xl shadow-glow text-base font-semibold gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-5 animate-spin" />
                    Analyzing your academic profile…
                  </>
                ) : (
                  <>
                    <Sparkles className="size-5" />
                    Generate My Career Recommendations
                    <ArrowRight className="size-4 ml-1" />
                  </>
                )}
              </Button>
            </div>

            {/* Right 4 Columns: Information Sidebar & What You Receive */}
            <aside className="lg:col-span-4 space-y-6">
              {/* Profile Strength Card */}
              <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-soft">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Target className="size-3.5 text-primary" />
                    Profile Readiness
                  </span>
                  <span className="text-xs font-bold text-primary">
                    {completenessScore}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2 mb-3">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${completenessScore}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {completenessScore >= 70
                    ? "✨ Excellent details! The AI has sufficient information for sharp, accurate career matching."
                    : "Add your favorite subjects and interests to increase prediction accuracy."}
                </p>
              </div>

              {/* What You'll Receive Card */}
              <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-soft">
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                  <Brain className="size-4 text-primary" />
                  What the AI Analyzes & Delivers
                </h3>
                <ul className="space-y-3 text-xs text-muted-foreground">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground block">Top 5 Best-Fit Careers</strong>
                      Personalized matching scores with exact reasoning for each profession.
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground block">5-Year Action Roadmap</strong>
                      Step-by-step path from your current class to college and final placement.
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground block">Entrance Exams Required</strong>
                      Specific national and state level entrance tests (JEE, NEET, CUET, etc.).
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground block">Salary & Growth Trends</strong>
                      Starting pay scale in India and projected industry demand for 2026–2035.
                    </div>
                  </li>
                </ul>
              </div>

              {/* Verified Privacy Note */}
              <div className="p-4 rounded-xl bg-muted/40 border border-border/60 text-xs text-muted-foreground leading-relaxed">
                🔒 <strong>100% Confidential</strong>: Your academic information is used exclusively to generate career guidance and is never shared.
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}
