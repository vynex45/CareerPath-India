import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAdminAccess } from "@/lib/use-admin-access";
import type { LiveCareer } from "@/lib/careers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Save,
  Trash2,
  ShieldAlert,
  Loader2,
  Upload,
  Download,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/careers")({
  head: () => ({
    meta: [
      { title: "Manage Careers — Admin — CareerPath India" },
      {
        name: "description",
        content: "Admin console to add, edit, bulk-import careers.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminCareersPage,
});

const SECTORS = ["government", "private", "both"];
const EDUCATION = [
  "10th",
  "12th",
  "ITI",
  "Diploma",
  "Graduate",
  "PostGraduate",
];
const RISK = ["low", "medium", "high"];

type Draft = Partial<LiveCareer> & {
  _tags?: string;
  _skills?: string;
  _subjects?: string;
  _daily?: string;
  _promotion?: string;
  _related?: string;
  _salary?: string;
  _colleges?: string;
  _recruiters?: string;
  _faqs?: string;
  _roadmap?: string;
  _exams?: string;
  _courses?: string;
};

const EMPTY: Draft = {
  slug: "",
  name: "",
  category: "Technology",
  sector: "both",
  min_education: "Graduate",
  demand_score: 70,
  ai_automation_risk: "low",
  remote_friendly: false,
  women_friendly: true,
  future_proof: true,
  is_active: true,
  is_featured: false,
};

function AdminCareersPage() {
  const { isAdmin, isLoading, isError } = useAdminAccess();

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-5xl px-4 py-16 text-center text-muted-foreground">
        <Loader2 className="mx-auto size-5 animate-spin" />
        <p className="mt-2 text-sm">Checking permissions…</p>
      </div>
    );
  }
  if (isError) {
    return (
      <div
        role="alert"
        className="container mx-auto max-w-2xl px-4 py-16 text-center text-destructive"
      >
        Could not verify administrator access. Check the Supabase connection and
        the <code>user_roles</code> table, then try again.
      </div>
    );
  }
  if (!isAdmin) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
        <ShieldAlert className="mx-auto size-10 text-destructive" />
        <h1 className="mt-3 font-display text-2xl font-semibold">
          Admins only
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ask the platform owner to grant the admin role.
        </p>
      </div>
    );
  }

  return <AdminCareersInner />;
}

function toArr(s?: string): string[] {
  return (s ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}
function parseJSON<T>(s: string | undefined, fallback: T): T {
  if (!s?.trim()) return fallback;
  try {
    return JSON.parse(s) as T;
  } catch {
    throw new Error("Invalid JSON in one of the fields");
  }
}

function AdminCareersInner() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const isEdit = !!draft.id;

  const list = useQuery({
    queryKey: ["admin_careers", search],
    queryFn: async () => {
      let q = supabase
        .from("careers_live")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(200);
      if (search.trim())
        q = q.or(
          `name.ilike.%${search}%,slug.ilike.%${search}%,category.ilike.%${search}%`,
        );
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as LiveCareer[];
    },
  });

  function loadRow(r: LiveCareer) {
    setDraft({
      ...r,
      _tags: (r.tags ?? []).join(", "),
      _skills: (r.required_skills ?? []).join(", "),
      _subjects: (r.required_subjects ?? []).join(", "),
      _daily: (r.daily_responsibilities ?? []).join("\n"),
      _promotion: (r.promotion_path ?? []).join(" → "),
      _related: (r.related_slugs ?? []).join(", "),
      _salary: JSON.stringify(r.salary ?? {}, null, 2),
      _colleges: JSON.stringify(r.top_colleges ?? {}, null, 2),
      _recruiters: JSON.stringify(r.recruiters ?? {}, null, 2),
      _faqs: JSON.stringify(r.faqs ?? [], null, 2),
      _roadmap: JSON.stringify(r.roadmap ?? [], null, 2),
      _exams: JSON.stringify(r.entrance_exams ?? [], null, 2),
      _courses: JSON.stringify(r.courses ?? [], null, 2),
    });
  }

  const upsert = useMutation({
    mutationFn: async (d: Draft) => {
      const payload: Record<string, unknown> = {
        slug: d.slug,
        name: d.name,
        short_name: d.short_name || null,
        category: d.category,
        sub_category: d.sub_category || null,
        sector: d.sector,
        emoji: d.emoji || null,
        hero_image_url: d.hero_image_url || null,
        tagline: d.tagline || null,
        description: d.description || null,
        daily_responsibilities: (d._daily ?? "")
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
        work_environment: d.work_environment || null,
        physical_requirement: d.physical_requirement || null,
        work_life_balance: d.work_life_balance ?? null,
        remote_friendly: !!d.remote_friendly,
        women_friendly: !!d.women_friendly,
        future_proof: !!d.future_proof,
        ai_automation_risk: d.ai_automation_risk ?? "low",
        demand_score: d.demand_score ?? 70,
        min_education: d.min_education ?? "Graduate",
        required_subjects: toArr(d._subjects),
        required_skills: toArr(d._skills),
        tags: toArr(d._tags),
        eligibility: d.eligibility || null,
        fees_inr: d.fees_inr || null,
        duration: d.duration || null,
        news_url: d.news_url || null,
        seo_title: d.seo_title || null,
        seo_description: d.seo_description || null,
        promotion_path: (d._promotion ?? "")
          .split("→")
          .map((x) => x.trim())
          .filter(Boolean),
        related_slugs: toArr(d._related),
        salary: parseJSON(d._salary, {}),
        top_colleges: parseJSON(d._colleges, {}),
        recruiters: parseJSON(d._recruiters, {}),
        faqs: parseJSON(d._faqs, []),
        roadmap: parseJSON(d._roadmap, []),
        entrance_exams: parseJSON(d._exams, []),
        courses: parseJSON(d._courses, []),
        is_active: d.is_active ?? true,
        is_featured: !!d.is_featured,
      };
      if (!payload.slug || !payload.name)
        throw new Error("Slug and name are required");
      if (d.id) {
        const { error } = await supabase
          .from("careers_live")
          .update(payload as never)
          .eq("id", d.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("careers_live")
          .insert(payload as never);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(isEdit ? "Career updated" : "Career created");
      qc.invalidateQueries({ queryKey: ["admin_careers"] });
      qc.invalidateQueries({ queryKey: ["homepage-stats"] });
      setDraft(EMPTY);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("careers_live")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["admin_careers"] });
      qc.invalidateQueries({ queryKey: ["homepage-stats"] });
      setDraft(EMPTY);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const [bulkText, setBulkText] = useState("");
  const bulk = useMutation({
    mutationFn: async (text: string) => {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed))
        throw new Error("JSON must be an array of careers");
      const chunks: unknown[][] = [];
      for (let i = 0; i < parsed.length; i += 200)
        chunks.push(parsed.slice(i, i + 200));
      let total = 0;
      for (const c of chunks) {
        const { error, count } = await supabase
          .from("careers_live")
          .upsert(c as never, { onConflict: "slug", count: "exact" });
        if (error) throw error;
        total += count ?? c.length;
      }
      return total;
    },
    onSuccess: (n) => {
      toast.success(`Imported ${n} careers`);
      qc.invalidateQueries({ queryKey: ["admin_careers"] });
      qc.invalidateQueries({ queryKey: ["homepage-stats"] });
      setBulkText("");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = useMemo(() => list.data ?? [], [list.data]);
  const stats = useMemo(
    () => ({
      total: rows.length,
      active: rows.filter((r) => r.is_active).length,
      featured: rows.filter((r) => r.is_featured).length,
    }),
    [rows],
  );

  function downloadTemplate() {
    const tpl = [
      {
        slug: "example-career",
        name: "Example Career",
        category: "Technology",
        sector: "private",
        min_education: "Graduate",
        demand_score: 80,
        ai_automation_risk: "low",
        tagline: "One-line tagline",
        description: "What the role does.",
        required_skills: ["Communication", "Problem solving"],
        tags: ["tech", "growth"],
        salary: { entry: "₹4-6 LPA", senior: "₹20-40 LPA" },
        top_colleges: { government: ["IIT Bombay"], private: ["BITS Pilani"] },
        is_active: true,
      },
    ];
    const blob = new Blob([JSON.stringify(tpl, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "careers-template.json";
    a.click();
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-primary">
            Admin console
          </div>
          <h1 className="font-display text-3xl font-semibold">
            Manage careers
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit, bulk-import careers powering the platform.
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">{stats.total} loaded</Badge>
          <Badge variant="outline">{stats.active} active</Badge>
          <Badge variant="outline">{stats.featured} featured</Badge>
        </div>
      </div>

      {/* Bulk import */}
      <div className="mt-6 rounded-3xl border border-border/60 bg-card/60 p-4 shadow-soft backdrop-blur">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold">
            <Upload className="size-4" /> Bulk import (JSON array)
          </h2>
          <Button size="sm" variant="outline" onClick={downloadTemplate}>
            <Download className="size-4" /> Template
          </Button>
        </div>
        <Textarea
          rows={5}
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
          placeholder='[{"slug":"data-scientist","name":"Data Scientist","category":"Technology","sector":"private",...}]'
          className="font-mono text-xs"
        />
        <div className="mt-2 flex items-center gap-2">
          <input
            type="file"
            accept="application/json"
            className="text-xs"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              setBulkText(await f.text());
            }}
          />
          <Button
            size="sm"
            disabled={!bulkText.trim() || bulk.isPending}
            onClick={() => bulk.mutate(bulkText)}
          >
            {bulk.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Upload className="size-4" />
            )}
            Import / upsert by slug
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_460px]">
        {/* List */}
        <div className="rounded-3xl border border-border/60 bg-card/60 p-4 shadow-soft backdrop-blur">
          <div className="mb-3 flex items-center justify-between gap-2">
            <Input
              placeholder="Search name / slug / category"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-sm"
            />
            <Button size="sm" onClick={() => setDraft(EMPTY)}>
              <Plus className="size-4" /> New
            </Button>
          </div>
          <div className="max-h-[70vh] overflow-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="sticky top-0 bg-card text-left text-xs uppercase text-muted-foreground">
                <tr className="border-b border-border/60">
                  <th className="py-2 pr-2">Name</th>
                  <th className="py-2 pr-2">Category</th>
                  <th className="py-2 pr-2">Sector</th>
                  <th className="py-2 pr-2">Demand</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.isLoading && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 text-center text-muted-foreground"
                    >
                      Loading…
                    </td>
                  </tr>
                )}
                {list.isError && (
                  <tr>
                    <td
                      colSpan={5}
                      role="alert"
                      className="py-6 text-center text-destructive"
                    >
                      Careers could not be loaded. Check the careers database
                      table and its admin read policy.
                    </td>
                  </tr>
                )}
                {!list.isLoading && !list.isError && rows.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 text-center text-muted-foreground"
                    >
                      No careers found. Add one or adjust the search.
                    </td>
                  </tr>
                )}
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    className="cursor-pointer border-b border-border/40 hover:bg-muted/40"
                    onClick={() => loadRow(r)}
                  >
                    <td className="py-2 pr-2">
                      <div className="font-medium">
                        {r.emoji ?? ""} {r.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {r.slug}
                      </div>
                    </td>
                    <td className="py-2 pr-2 text-xs">{r.category}</td>
                    <td className="py-2 pr-2 text-xs">
                      <Badge variant="outline">{r.sector}</Badge>
                    </td>
                    <td className="py-2 pr-2 text-xs">{r.demand_score}</td>
                    <td className="py-2 pr-2 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          if (confirm(`Delete ${r.name}?`)) remove.mutate(r.id);
                        }}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Editor */}
        <form
          id="admin-editor"
          className="space-y-3 rounded-3xl border border-border/60 bg-card/60 p-4 shadow-soft backdrop-blur"
          onSubmit={(e) => {
            e.preventDefault();
            upsert.mutate(draft);
          }}
        >
          <h2 className="font-semibold">
            {isEdit ? "Edit career" : "New career"}
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Slug (unique)">
              <Input
                required
                value={draft.slug ?? ""}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                placeholder="data-scientist"
              />
            </Field>
            <Field label="Emoji">
              <Input
                value={draft.emoji ?? ""}
                onChange={(e) => setDraft({ ...draft, emoji: e.target.value })}
                placeholder="🧠"
              />
            </Field>
          </div>
          <Field label="Name">
            <Input
              required
              value={draft.name ?? ""}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Short name">
              <Input
                value={draft.short_name ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, short_name: e.target.value })
                }
              />
            </Field>
            <Field label="Sub-category">
              <Input
                value={draft.sub_category ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, sub_category: e.target.value })
                }
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              <Input
                value={draft.category ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, category: e.target.value })
                }
              />
            </Field>
            <Field label="Sector">
              <Sel
                value={draft.sector ?? "both"}
                onChange={(v) => setDraft({ ...draft, sector: v })}
                options={SECTORS}
              />
            </Field>
            <Field label="Min. education">
              <Sel
                value={draft.min_education ?? "Graduate"}
                onChange={(v) => setDraft({ ...draft, min_education: v })}
                options={EDUCATION}
              />
            </Field>
            <Field label="AI automation risk">
              <Sel
                value={draft.ai_automation_risk ?? "low"}
                onChange={(v) => setDraft({ ...draft, ai_automation_risk: v })}
                options={RISK}
              />
            </Field>
            <Field label="Demand score (0-100)">
              <Input
                type="number"
                min={0}
                max={100}
                value={draft.demand_score ?? 0}
                onChange={(e) =>
                  setDraft({ ...draft, demand_score: Number(e.target.value) })
                }
              />
            </Field>
            <Field label="Work-life balance (1-5)">
              <Input
                type="number"
                min={1}
                max={5}
                value={draft.work_life_balance ?? ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    work_life_balance: e.target.value
                      ? Number(e.target.value)
                      : null,
                  })
                }
              />
            </Field>
          </div>

          <Field label="Tagline">
            <Input
              value={draft.tagline ?? ""}
              onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
            />
          </Field>
          <Field label="Description">
            <Textarea
              rows={3}
              value={draft.description ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
            />
          </Field>
          <Field label="Hero image URL">
            <Input
              value={draft.hero_image_url ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, hero_image_url: e.target.value })
              }
            />
          </Field>

          <Field label="Daily responsibilities (one per line)">
            <Textarea
              rows={3}
              value={draft._daily ?? ""}
              onChange={(e) => setDraft({ ...draft, _daily: e.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Work environment">
              <Input
                value={draft.work_environment ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, work_environment: e.target.value })
                }
              />
            </Field>
            <Field label="Physical requirement">
              <Input
                value={draft.physical_requirement ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, physical_requirement: e.target.value })
                }
              />
            </Field>
          </div>

          <Field label="Required skills (comma-separated)">
            <Input
              value={draft._skills ?? ""}
              onChange={(e) => setDraft({ ...draft, _skills: e.target.value })}
            />
          </Field>
          <Field label="Required subjects (comma-separated)">
            <Input
              value={draft._subjects ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, _subjects: e.target.value })
              }
            />
          </Field>
          <Field label="Tags (comma-separated)">
            <Input
              value={draft._tags ?? ""}
              onChange={(e) => setDraft({ ...draft, _tags: e.target.value })}
            />
          </Field>
          <Field label="Promotion path (arrow-separated)">
            <Input
              value={draft._promotion ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, _promotion: e.target.value })
              }
              placeholder="Analyst → Sr Analyst → Lead"
            />
          </Field>
          <Field label="Related career slugs (comma-separated)">
            <Input
              value={draft._related ?? ""}
              onChange={(e) => setDraft({ ...draft, _related: e.target.value })}
            />
          </Field>

          <div className="grid grid-cols-3 gap-3">
            <Field label="Fees (INR text)">
              <Input
                value={draft.fees_inr ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, fees_inr: e.target.value })
                }
              />
            </Field>
            <Field label="Duration">
              <Input
                value={draft.duration ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, duration: e.target.value })
                }
              />
            </Field>
            <Field label="News URL">
              <Input
                value={draft.news_url ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, news_url: e.target.value })
                }
              />
            </Field>
          </div>
          <Field label="Eligibility">
            <Input
              value={draft.eligibility ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, eligibility: e.target.value })
              }
            />
          </Field>

          <details className="rounded-lg border border-border/60 p-2">
            <summary className="cursor-pointer text-xs font-medium">
              JSON fields (salary, colleges, recruiters, faqs, roadmap, exams,
              courses)
            </summary>
            <div className="mt-2 space-y-2">
              <Field label='salary — {"entry":"","senior":"","government":"","private":"","international":""}'>
                <Textarea
                  rows={3}
                  className="font-mono text-xs"
                  value={draft._salary ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, _salary: e.target.value })
                  }
                />
              </Field>
              <Field label='top_colleges — {"government":[],"private":[]}'>
                <Textarea
                  rows={3}
                  className="font-mono text-xs"
                  value={draft._colleges ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, _colleges: e.target.value })
                  }
                />
              </Field>
              <Field label='recruiters — {"government":[],"private":[]}'>
                <Textarea
                  rows={3}
                  className="font-mono text-xs"
                  value={draft._recruiters ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, _recruiters: e.target.value })
                  }
                />
              </Field>
              <Field label='faqs — [{"q":"","a":""}]'>
                <Textarea
                  rows={3}
                  className="font-mono text-xs"
                  value={draft._faqs ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, _faqs: e.target.value })
                  }
                />
              </Field>
              <Field label="roadmap — [{...}]">
                <Textarea
                  rows={3}
                  className="font-mono text-xs"
                  value={draft._roadmap ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, _roadmap: e.target.value })
                  }
                />
              </Field>
              <Field label="entrance_exams — [...]">
                <Textarea
                  rows={2}
                  className="font-mono text-xs"
                  value={draft._exams ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, _exams: e.target.value })
                  }
                />
              </Field>
              <Field label="courses — [...]">
                <Textarea
                  rows={2}
                  className="font-mono text-xs"
                  value={draft._courses ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, _courses: e.target.value })
                  }
                />
              </Field>
            </div>
          </details>

          <div className="grid grid-cols-2 gap-3">
            <Field label="SEO title">
              <Input
                value={draft.seo_title ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, seo_title: e.target.value })
                }
              />
            </Field>
            <Field label="SEO description">
              <Input
                value={draft.seo_description ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, seo_description: e.target.value })
                }
              />
            </Field>
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={draft.is_active ?? true}
                onChange={(e) =>
                  setDraft({ ...draft, is_active: e.target.checked })
                }
              />{" "}
              Active
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!draft.is_featured}
                onChange={(e) =>
                  setDraft({ ...draft, is_featured: e.target.checked })
                }
              />{" "}
              Featured
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!draft.remote_friendly}
                onChange={(e) =>
                  setDraft({ ...draft, remote_friendly: e.target.checked })
                }
              />{" "}
              Remote
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!draft.women_friendly}
                onChange={(e) =>
                  setDraft({ ...draft, women_friendly: e.target.checked })
                }
              />{" "}
              Women-friendly
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!draft.future_proof}
                onChange={(e) =>
                  setDraft({ ...draft, future_proof: e.target.checked })
                }
              />{" "}
              Future-proof
            </label>
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={upsert.isPending}>
              {upsert.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              {isEdit ? "Save changes" : "Create career"}
            </Button>
            {isEdit && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setDraft(EMPTY)}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-xs">
      <div className="mb-1 font-medium text-muted-foreground">{label}</div>
      {children}
    </label>
  );
}

function Sel({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}
