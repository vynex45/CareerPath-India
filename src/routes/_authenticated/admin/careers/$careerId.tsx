import { createFileRoute, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAdminAccess } from "@/lib/use-admin-access";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/careers/$careerId")({
  component: AdminCareerDetail,
});

function AdminCareerDetail() {
  const { user, isAdmin, isLoading, isError } = useAdminAccess();
  const { careerId } = useParams({ strict: false });

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetch() {
      const { data, error } = await supabase
        .from("careers_live")
        .select("*")
        .eq("id", careerId)
        .single();
      if (error) {
        toast.error(error.message);
      } else {
        setData(data);
      }
      setLoading(false);
    }
    if (careerId) fetch();
  }, [careerId]);

  const save = async () => {
    if (!data) return;
    setSaving(true);
    const { error } = await supabase
      .from("careers_live")
      .upsert(data, { onConflict: "id" });
    if (error) toast.error(error.message);
    else toast.success("Career saved");
    setSaving(false);
  };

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
      <div role="alert" className="container mx-auto max-w-2xl px-4 py-16 text-center text-destructive">
        Could not verify administrator access.
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
        <ShieldCheck className="mx-auto size-10 text-destructive" />
        <h1 className="mt-3 font-display text-2xl font-semibold">Admins only</h1>
        <p className="mt-2 text-sm text-muted-foreground">Ask the platform owner to grant the admin role.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <Loader2 className="mx-auto animate-spin" />
        <p className="mt-2">Loading career…</p>
      </div>
    );
  }

  return (
    <main className="container mx-auto max-w-4xl px-4 py-8">
      <h2 className="font-display text-2xl mb-4">Edit Career #{careerId}</h2>
      <Textarea
        className="min-h-96"
        value={JSON.stringify(data, null, 2)}
        onChange={e => setData(JSON.parse(e.target.value))}
      />
      <Button onClick={save} disabled={saving} className="mt-4">
        {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
        Save
      </Button>
    </main>
  );
}
