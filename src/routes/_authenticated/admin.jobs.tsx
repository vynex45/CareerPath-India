import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAdminAccess } from "@/lib/use-admin-access";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ShieldAlert, Trash2, Plus, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/jobs")({
  head: () => ({
    meta: [
      { title: "Manage Govt Jobs — Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminJobsPage,
});

type Draft = {
  id?: string;
  slug: string;
  title: string;
  organization: string;
  category: string;
  vacancies: string;
  qualification: string;
  age_limit: string;
  salary_range: string;
  location: string;
  apply_url: string;
  notification_date: string;
  last_date: string;
  exam_date: string;
  description: string;
  is_active: boolean;
};
const EMPTY: Draft = {
  slug: "",
  title: "",
  organization: "",
  category: "",
  vacancies: "",
  qualification: "",
  age_limit: "",
  salary_range: "",
  location: "",
  apply_url: "",
  notification_date: "",
  last_date: "",
  exam_date: "",
  description: "",
  is_active: true,
};

function AdminJobsPage() {
  const {
    isAdmin,
    isLoading: isCheckingAdmin,
    isError: adminError,
  } = useAdminAccess();
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const {
    data = [],
    isLoading: isLoadingData,
    isError: dataError,
  } = useQuery({
    queryKey: ["admin_jobs"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("govt_jobs")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    const payload = {
      slug: draft.slug,
      title: draft.title,
      organization: draft.organization,
      category: draft.category,
      vacancies: draft.vacancies ? Number(draft.vacancies) : null,
      qualification: draft.qualification,
      age_limit: draft.age_limit,
      salary_range: draft.salary_range,
      location: draft.location,
      apply_url: draft.apply_url,
      notification_date: draft.notification_date || null,
      last_date: draft.last_date || null,
      exam_date: draft.exam_date || null,
      description: draft.description,
      is_active: draft.is_active,
    };
    try {
      const { error } = draft.id
        ? await supabase.from("govt_jobs").update(payload).eq("id", draft.id)
        : await supabase.from("govt_jobs").insert(payload);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Saved");
      setDraft(EMPTY);
      await qc.invalidateQueries({ queryKey: ["admin_jobs"] });
      await qc.invalidateQueries({ queryKey: ["govt_jobs"] });
    } catch {
      toast.error(
        "Could not save this job. Check your connection and try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function del(id: string) {
    if (deletingId || !confirm("Delete this job?")) return;
    setDeletingId(id);
    try {
      const { error } = await supabase.from("govt_jobs").delete().eq("id", id);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Deleted");
      await qc.invalidateQueries({ queryKey: ["admin_jobs"] });
      await qc.invalidateQueries({ queryKey: ["govt_jobs"] });
    } catch {
      toast.error(
        "Could not delete this job. Check your connection and try again.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (isCheckingAdmin)
    return (
      <div className="container mx-auto py-16 text-center text-muted-foreground">
        Checking…
      </div>
    );
  if (adminError)
    return (
      <div
        role="alert"
        className="container mx-auto max-w-md px-4 py-16 text-center text-destructive"
      >
        Could not verify administrator access. Check the Supabase connection and
        the <code>user_roles</code> table, then try again.
      </div>
    );
  if (!isAdmin)
    return (
      <div className="container mx-auto max-w-md py-16 text-center">
        <ShieldAlert className="mx-auto size-8 text-destructive" />
        <p className="mt-3">Admins only.</p>
      </div>
    );

  return (
    <div className="container mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-semibold">
        Manage Government Jobs
      </h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[440px_1fr]">
        <form
          id="admin-editor"
          onSubmit={save}
          className="rounded-2xl border border-border/60 bg-card p-5 shadow-soft space-y-3"
        >
          <F
            l="Slug *"
            v={draft.slug}
            s={(v) => setDraft({ ...draft, slug: v })}
            req
          />
          <F
            l="Title *"
            v={draft.title}
            s={(v) => setDraft({ ...draft, title: v })}
            req
          />
          <F
            l="Organization"
            v={draft.organization}
            s={(v) => setDraft({ ...draft, organization: v })}
          />
          <div className="grid grid-cols-2 gap-2">
            <F
              l="Category"
              v={draft.category}
              s={(v) => setDraft({ ...draft, category: v })}
            />
            <F
              l="Vacancies"
              v={draft.vacancies}
              s={(v) => setDraft({ ...draft, vacancies: v })}
            />
          </div>
          <F
            l="Qualification"
            v={draft.qualification}
            s={(v) => setDraft({ ...draft, qualification: v })}
          />
          <div className="grid grid-cols-2 gap-2">
            <F
              l="Age limit"
              v={draft.age_limit}
              s={(v) => setDraft({ ...draft, age_limit: v })}
            />
            <F
              l="Salary"
              v={draft.salary_range}
              s={(v) => setDraft({ ...draft, salary_range: v })}
            />
          </div>
          <F
            l="Location"
            v={draft.location}
            s={(v) => setDraft({ ...draft, location: v })}
          />
          <F
            l="Apply URL"
            v={draft.apply_url}
            s={(v) => setDraft({ ...draft, apply_url: v })}
          />
          <div className="grid grid-cols-3 gap-2">
            <D
              l="Notif"
              v={draft.notification_date}
              s={(v) => setDraft({ ...draft, notification_date: v })}
            />
            <D
              l="Last"
              v={draft.last_date}
              s={(v) => setDraft({ ...draft, last_date: v })}
            />
            <D
              l="Exam"
              v={draft.exam_date}
              s={(v) => setDraft({ ...draft, exam_date: v })}
            />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea
              rows={2}
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.is_active}
              onChange={(e) =>
                setDraft({ ...draft, is_active: e.target.checked })
              }
            />
            Active
          </label>
          <div className="flex gap-2">
            <Button type="submit" className="flex-1" disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="mr-1 size-4 animate-spin" />
              ) : null}
              {draft.id ? (
                <>
                  <Save className="mr-1 size-4" /> Update
                </>
              ) : (
                <>
                  <Plus className="mr-1 size-4" /> Create
                </>
              )}
            </Button>
            {draft.id && (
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

        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-soft">
          <div className="text-sm text-muted-foreground">
            {data.length} jobs
          </div>
          <ul className="mt-3 divide-y divide-border/60">
            {isLoadingData && (
              <li className="py-6 text-sm text-muted-foreground">
                Loading jobs…
              </li>
            )}
            {dataError && (
              <li role="alert" className="py-6 text-sm text-destructive">
                Jobs could not be loaded. Check the govt_jobs table and its
                admin read policy.
              </li>
            )}
            {!isLoadingData && !dataError && data.length === 0 && (
              <li className="py-6 text-sm text-muted-foreground">
                No jobs found.
              </li>
            )}
            {data.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between py-2 text-sm"
              >
                <button
                  className="text-left hover:text-primary"
                  onClick={() =>
                    setDraft({
                      id: r.id,
                      slug: r.slug,
                      title: r.title,
                      organization: r.organization ?? "",
                      category: r.category ?? "",
                      vacancies: r.vacancies?.toString() ?? "",
                      qualification: r.qualification ?? "",
                      age_limit: r.age_limit ?? "",
                      salary_range: r.salary_range ?? "",
                      location: r.location ?? "",
                      apply_url: r.apply_url ?? "",
                      notification_date: r.notification_date ?? "",
                      last_date: r.last_date ?? "",
                      exam_date: r.exam_date ?? "",
                      description: r.description ?? "",
                      is_active: r.is_active,
                    })
                  }
                >
                  <div className="font-medium">{r.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {r.organization} · {r.category}
                    {r.last_date ? ` · last ${r.last_date}` : ""}
                  </div>
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={!!deletingId}
                  onClick={() => del(r.id)}
                >
                  {deletingId === r.id ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Trash2 className="size-4" />
                  )}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
function F({
  l,
  v,
  s,
  req,
}: {
  l: string;
  v: string;
  s: (v: string) => void;
  req?: boolean;
}) {
  return (
    <div>
      <Label>{l}</Label>
      <Input value={v} onChange={(e) => s(e.target.value)} required={req} />
    </div>
  );
}
function D({ l, v, s }: { l: string; v: string; s: (v: string) => void }) {
  return (
    <div>
      <Label>{l}</Label>
      <Input type="date" value={v} onChange={(e) => s(e.target.value)} />
    </div>
  );
}
