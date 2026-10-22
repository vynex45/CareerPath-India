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

export const Route = createFileRoute("/_authenticated/admin/scholarships")({
  head: () => ({
    meta: [
      { title: "Manage Scholarships — Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminScholarshipsPage,
});

type Draft = {
  id?: string;
  slug: string;
  name: string;
  provider: string;
  category: string;
  sector: string;
  amount_inr: string;
  eligibility: string;
  class_level: string;
  state: string;
  deadline: string;
  apply_url: string;
  description: string;
  is_active: boolean;
};

const EMPTY: Draft = {
  slug: "",
  name: "",
  provider: "",
  category: "",
  sector: "government",
  amount_inr: "",
  eligibility: "",
  class_level: "",
  state: "",
  deadline: "",
  apply_url: "",
  description: "",
  is_active: true,
};

function AdminScholarshipsPage() {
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
    queryKey: ["admin_scholarships"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("scholarships")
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
      name: draft.name,
      provider: draft.provider,
      category: draft.category,
      sector: draft.sector,
      amount_inr: draft.amount_inr,
      eligibility: draft.eligibility,
      class_level: draft.class_level,
      state: draft.state,
      deadline: draft.deadline || null,
      apply_url: draft.apply_url,
      description: draft.description,
      is_active: draft.is_active,
    };
    try {
      const { error } = draft.id
        ? await supabase.from("scholarships").update(payload).eq("id", draft.id)
        : await supabase.from("scholarships").insert(payload);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Saved");
      setDraft(EMPTY);
      await qc.invalidateQueries({ queryKey: ["admin_scholarships"] });
      await qc.invalidateQueries({ queryKey: ["scholarships"] });
    } catch {
      toast.error(
        "Could not save this scholarship. Check your connection and try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function del(id: string) {
    if (deletingId || !confirm("Delete this scholarship?")) return;
    setDeletingId(id);
    try {
      const { error } = await supabase
        .from("scholarships")
        .delete()
        .eq("id", id);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Deleted");
      await qc.invalidateQueries({ queryKey: ["admin_scholarships"] });
      await qc.invalidateQueries({ queryKey: ["scholarships"] });
    } catch {
      toast.error(
        "Could not delete this scholarship. Check your connection and try again.",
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
        Manage Scholarships
      </h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[420px_1fr]">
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
            l="Name *"
            v={draft.name}
            s={(v) => setDraft({ ...draft, name: v })}
            req
          />
          <F
            l="Provider"
            v={draft.provider}
            s={(v) => setDraft({ ...draft, provider: v })}
          />
          <div className="grid grid-cols-2 gap-2">
            <F
              l="Category"
              v={draft.category}
              s={(v) => setDraft({ ...draft, category: v })}
            />
            <div>
              <Label>Sector</Label>
              <select
                className="mt-1 block w-full rounded-md border border-input bg-background px-2 py-2 text-sm"
                value={draft.sector}
                onChange={(e) => setDraft({ ...draft, sector: e.target.value })}
              >
                <option value="government">Government</option>
                <option value="private">Private</option>
                <option value="international">International</option>
              </select>
            </div>
          </div>
          <F
            l="Amount (₹)"
            v={draft.amount_inr}
            s={(v) => setDraft({ ...draft, amount_inr: v })}
          />
          <F
            l="Class level"
            v={draft.class_level}
            s={(v) => setDraft({ ...draft, class_level: v })}
          />
          <F
            l="State"
            v={draft.state}
            s={(v) => setDraft({ ...draft, state: v })}
          />
          <div>
            <Label>Deadline</Label>
            <Input
              type="date"
              value={draft.deadline}
              onChange={(e) => setDraft({ ...draft, deadline: e.target.value })}
            />
          </div>
          <F
            l="Apply URL"
            v={draft.apply_url}
            s={(v) => setDraft({ ...draft, apply_url: v })}
          />
          <div>
            <Label>Eligibility</Label>
            <Textarea
              rows={2}
              value={draft.eligibility}
              onChange={(e) =>
                setDraft({ ...draft, eligibility: e.target.value })
              }
            />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea
              rows={3}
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
            {data.length} scholarships
          </div>
          <ul className="mt-3 divide-y divide-border/60">
            {isLoadingData && (
              <li className="py-6 text-sm text-muted-foreground">
                Loading scholarships…
              </li>
            )}
            {dataError && (
              <li role="alert" className="py-6 text-sm text-destructive">
                Scholarships could not be loaded. Check the scholarships table
                and its admin read policy.
              </li>
            )}
            {!isLoadingData && !dataError && data.length === 0 && (
              <li className="py-6 text-sm text-muted-foreground">
                No scholarships found.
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
                      name: r.name,
                      provider: r.provider ?? "",
                      category: r.category ?? "",
                      sector: r.sector ?? "government",
                      amount_inr: r.amount_inr ?? "",
                      eligibility: r.eligibility ?? "",
                      class_level: r.class_level ?? "",
                      state: r.state ?? "",
                      deadline: r.deadline ?? "",
                      apply_url: r.apply_url ?? "",
                      description: r.description ?? "",
                      is_active: r.is_active,
                    })
                  }
                >
                  <div className="font-medium">{r.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {r.provider} · {r.sector}
                    {r.deadline ? ` · due ${r.deadline}` : ""}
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
