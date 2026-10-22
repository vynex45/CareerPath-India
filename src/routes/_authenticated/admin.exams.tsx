import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAdminAccess } from "@/lib/use-admin-access";
import type { LiveExam } from "@/components/exams/useLiveExams";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Save, Trash2, ShieldAlert, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/exams")({
  head: () => ({
    meta: [
      { title: "Manage Exams — Admin — CareerPath India" },
      {
        name: "description",
        content: "Admin console to add, edit and remove live exam updates.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminExamsPage,
});

const BOARDS = ["NTA", "UPSC", "SSC", "IBPS", "RRB", "Other"];
const CATEGORIES = [
  "Engineering",
  "Medical",
  "Defence",
  "Government",
  "Banking",
  "Railway",
  "Law",
  "Design",
  "Commerce",
  "Scholarship",
  "Other",
];
const STATUSES = [
  "upcoming",
  "registration_open",
  "registration_closed",
  "ongoing",
  "result_declared",
];
const PRIORITIES = ["High", "Medium", "Low"];

type Draft = Partial<LiveExam> & { tags_text?: string };

const EMPTY: Draft = {
  slug: "",
  name: "",
  short_name: "",
  board: "NTA",
  category: "Engineering",
  description: "",
  eligibility: "",
  official_url: "",
  apply_url: "",
  notification_date: null,
  registration_start: null,
  registration_end: null,
  exam_date: null,
  result_date: null,
  status: "upcoming",
  priority: "Medium",
  tags: [],
  is_active: true,
  tags_text: "",
};

function AdminExamsPage() {
  const { isAdmin, isLoading, isError, user } = useAdminAccess();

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
          Your account isn't an admin yet. Ask the platform owner to grant you
          the <code className="rounded bg-muted px-1">admin</code> role in{" "}
          <code className="rounded bg-muted px-1">user_roles</code>.
        </p>
        <p className="mt-4 text-xs text-muted-foreground">
          Your user ID: <code>{user?.id}</code>
        </p>
      </div>
    );
  }

  return <AdminExamsInner />;
}

function AdminExamsInner() {
  const qc = useQueryClient();
  const {
    data: exams = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["admin_exams"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exams_live")
        .select("*")
        .order("exam_date", { ascending: true, nullsFirst: false });
      if (error) throw error;
      return data as LiveExam[];
    },
  });
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const isEdit = !!draft.id;

  const upsert = useMutation({
    mutationFn: async (d: Draft) => {
      const tags = (d.tags_text ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const payload = {
        slug: d.slug!,
        name: d.name!,
        short_name: d.short_name || null,
        board: d.board!,
        category: d.category!,
        description: d.description || null,
        eligibility: d.eligibility || null,
        official_url: d.official_url || null,
        apply_url: d.apply_url || null,
        notification_date: d.notification_date || null,
        registration_start: d.registration_start || null,
        registration_end: d.registration_end || null,
        exam_date: d.exam_date || null,
        result_date: d.result_date || null,
        status: d.status!,
        priority: d.priority!,
        tags,
        is_active: d.is_active ?? true,
      };
      if (d.id) {
        const { error } = await supabase
          .from("exams_live")
          .update(payload)
          .eq("id", d.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("exams_live").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(isEdit ? "Exam updated" : "Exam added");
      qc.invalidateQueries({ queryKey: ["admin_exams"] });
      qc.invalidateQueries({ queryKey: ["exams_live"] });
      setDraft(EMPTY);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("exams_live").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["admin_exams"] });
      qc.invalidateQueries({ queryKey: ["exams_live"] });
      setDraft(EMPTY);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const sorted = useMemo(
    () =>
      [...exams].sort((a, b) =>
        (a.exam_date ?? "").localeCompare(b.exam_date ?? ""),
      ),
    [exams],
  );

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-primary">
            Admin console
          </div>
          <h1 className="font-display text-3xl font-semibold">
            Manage exam updates
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Add, edit, or remove live exams shown across the dashboard.
          </p>
        </div>
        <Badge variant="outline">{exams.length} active</Badge>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* List */}
        <div className="rounded-3xl border border-border/60 bg-card/60 p-4 shadow-soft backdrop-blur">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">All exams</h2>
            <Button size="sm" onClick={() => setDraft(EMPTY)}>
              <Plus className="size-4" /> New
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr className="border-b border-border/60">
                  <th className="py-2 pr-2">Name</th>
                  <th className="py-2 pr-2">Board</th>
                  <th className="py-2 pr-2">Exam date</th>
                  <th className="py-2 pr-2">Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 text-center text-muted-foreground"
                    >
                      Loading…
                    </td>
                  </tr>
                )}
                {isError && (
                  <tr>
                    <td
                      colSpan={5}
                      role="alert"
                      className="py-6 text-center text-destructive"
                    >
                      Exams could not be loaded from Supabase. Check the
                      <code className="mx-1">exams_live</code> table and its
                      admin read policy.
                    </td>
                  </tr>
                )}
                {!isLoading && !isError && sorted.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 text-center text-muted-foreground"
                    >
                      No exams have been added yet.
                    </td>
                  </tr>
                )}
                {sorted.map((e) => (
                  <tr
                    key={e.id}
                    className="cursor-pointer border-b border-border/40 hover:bg-muted/40"
                    onClick={() =>
                      setDraft({ ...e, tags_text: (e.tags ?? []).join(", ") })
                    }
                  >
                    <td className="py-2 pr-2 font-medium">{e.name}</td>
                    <td className="py-2 pr-2">
                      <Badge variant="outline">{e.board}</Badge>
                    </td>
                    <td className="py-2 pr-2 text-xs">{e.exam_date ?? "—"}</td>
                    <td className="py-2 pr-2 text-xs">{e.status}</td>
                    <td className="py-2 pr-2 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          if (confirm(`Delete ${e.name}?`)) remove.mutate(e.id);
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
          <h2 className="font-semibold">{isEdit ? "Edit exam" : "New exam"}</h2>

          <Field label="Slug (unique)">
            <Input
              required
              value={draft.slug ?? ""}
              onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
              placeholder="jee-main-2026-jan"
            />
          </Field>
          <Field label="Name">
            <Input
              required
              value={draft.name ?? ""}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </Field>
          <Field label="Short name">
            <Input
              value={draft.short_name ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, short_name: e.target.value })
              }
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Board">
              <Select
                value={draft.board ?? "NTA"}
                onChange={(v) => setDraft({ ...draft, board: v })}
                options={BOARDS}
              />
            </Field>
            <Field label="Category">
              <Select
                value={draft.category ?? "Engineering"}
                onChange={(v) => setDraft({ ...draft, category: v })}
                options={CATEGORIES}
              />
            </Field>
            <Field label="Status">
              <Select
                value={draft.status ?? "upcoming"}
                onChange={(v) => setDraft({ ...draft, status: v })}
                options={STATUSES}
              />
            </Field>
            <Field label="Priority">
              <Select
                value={draft.priority ?? "Medium"}
                onChange={(v) => setDraft({ ...draft, priority: v })}
                options={PRIORITIES}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Notification date">
              <Input
                type="date"
                value={draft.notification_date ?? ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    notification_date: e.target.value || null,
                  })
                }
              />
            </Field>
            <Field label="Exam date">
              <Input
                type="date"
                value={draft.exam_date ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, exam_date: e.target.value || null })
                }
              />
            </Field>
            <Field label="Reg. start">
              <Input
                type="date"
                value={draft.registration_start ?? ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    registration_start: e.target.value || null,
                  })
                }
              />
            </Field>
            <Field label="Reg. end">
              <Input
                type="date"
                value={draft.registration_end ?? ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    registration_end: e.target.value || null,
                  })
                }
              />
            </Field>
            <Field label="Result date">
              <Input
                type="date"
                value={draft.result_date ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, result_date: e.target.value || null })
                }
              />
            </Field>
          </div>

          <Field label="Official URL">
            <Input
              value={draft.official_url ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, official_url: e.target.value })
              }
              placeholder="https://…"
            />
          </Field>
          <Field label="Apply URL">
            <Input
              value={draft.apply_url ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, apply_url: e.target.value })
              }
              placeholder="https://…"
            />
          </Field>
          <Field label="Eligibility">
            <Input
              value={draft.eligibility ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, eligibility: e.target.value })
              }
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
          <Field label="Tags (comma-separated)">
            <Input
              value={draft.tags_text ?? (draft.tags ?? []).join(", ")}
              onChange={(e) =>
                setDraft({ ...draft, tags_text: e.target.value })
              }
            />
          </Field>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.is_active ?? true}
              onChange={(e) =>
                setDraft({ ...draft, is_active: e.target.checked })
              }
            />
            Active (visible to students)
          </label>

          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={upsert.isPending}>
              {upsert.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              {isEdit ? "Save changes" : "Create exam"}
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

function Select({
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
