import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateRoadmap } from "@/lib/ai/tools.functions";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Sparkles, ListPlus } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/tools/roadmap")({
  head: () => ({
    meta: [
      { title: "AI Roadmap & Study Plan — CareerPath India" },
      {
        name: "description",
        content:
          "Generate a personalized career roadmap and auto-fill your study planner.",
      },
    ],
  }),
  component: RoadmapPage,
});

function RoadmapPage() {
  const gen = useServerFn(generateRoadmap);
  const { user } = useAuth();
  const [form, setForm] = useState({
    career: "",
    currentLevel: "Class 12",
    timeframeMonths: 12,
  });
  const [md, setMd] = useState("");
  const [tasks, setTasks] = useState<
    Array<{ title: string; week: number; hours: number }>
  >([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await gen({ data: form });
      setMd(r.markdown);
      setTasks(r.tasks);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function addToPlanner() {
    if (!user) {
      toast.error("Please sign in to save tasks");
      return;
    }
    if (!tasks.length) {
      toast.error("No tasks parsed from the roadmap");
      return;
    }
    setSaving(true);
    const rows = tasks.map((t) => ({
      user_id: user.id,
      title: `Week ${t.week}: ${t.title}`,
      notes: `~${t.hours} hours`,
    }));
    const { error } = await supabase.from("study_tasks").insert(rows);
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success(`Added ${rows.length} tasks to your planner`);
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      <div className="text-xs font-medium uppercase tracking-wider text-primary">
        AI Tool
      </div>
      <h1 className="font-display text-3xl font-semibold md:text-4xl">
        Roadmap & Study Plan
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        AI builds your step-by-step path and turns it into weekly tasks.
      </p>

      <form
        onSubmit={onSubmit}
        className="mt-6 grid gap-3 rounded-3xl border border-border/60 bg-card/60 p-5 shadow-soft backdrop-blur md:grid-cols-3"
      >
        <F label="Career goal">
          <Input
            required
            value={form.career}
            onChange={(e) => setForm({ ...form, career: e.target.value })}
            placeholder="e.g. Data Scientist"
          />
        </F>
        <F label="Current level">
          <Input
            value={form.currentLevel}
            onChange={(e) => setForm({ ...form, currentLevel: e.target.value })}
          />
        </F>
        <F label="Timeframe (months)">
          <Input
            type="number"
            min={1}
            max={60}
            value={form.timeframeMonths}
            onChange={(e) =>
              setForm({ ...form, timeframeMonths: Number(e.target.value) })
            }
          />
        </F>
        <div className="md:col-span-3">
          <Button
            type="submit"
            disabled={loading}
            className="w-full shadow-glow"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}{" "}
            Generate Roadmap
          </Button>
        </div>
      </form>

      {md && (
        <>
          <article className="prose prose-neutral dark:prose-invert mt-8 max-w-none whitespace-pre-wrap rounded-3xl border border-border/60 bg-card/60 p-6 shadow-soft backdrop-blur">
            {md}
          </article>
          {tasks.length > 0 && (
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-border/60 bg-card/60 p-4 shadow-soft">
              <div className="text-sm">
                <strong>{tasks.length} weekly tasks</strong> extracted.
              </div>
              <Button onClick={addToPlanner} disabled={saving}>
                {saving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ListPlus className="size-4" />
                )}{" "}
                Add to my planner
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs">
      <div className="mb-1 font-medium text-muted-foreground">{label}</div>
      {children}
    </label>
  );
}
