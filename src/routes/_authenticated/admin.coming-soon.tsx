import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAdminAccess } from "@/lib/use-admin-access";
import {
  SITE_MAINTENANCE_QUERY_KEY,
  useSiteMaintenance,
  saveLocalSettings,
  type SiteMaintenanceSettings,
} from "@/lib/site-maintenance";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Clock3,
  Loader2,
  ShieldCheck,
  Eye,
  ArrowLeft,
  CheckCircle2,
  Power,
  Copy,
  Users,
  AlertTriangle,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/coming-soon")({
  head: () => ({
    meta: [
      { title: "Coming Soon Manager — Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminComingSoonPage,
});

interface Subscriber {
  id?: string;
  email: string;
  created_at?: string;
}

function AdminComingSoonPage() {
  const { user, isAdmin, isLoading, isError } = useAdminAccess();
  const queryClient = useQueryClient();
  const siteMaintenance = useSiteMaintenance();

  const [enabled, setEnabled] = useState(false);
  const [title, setTitle] = useState("Something Exciting Is Coming Soon");
  const [message, setMessage] = useState(
    "CareerPath India is preparing to launch a comprehensive career guidance, entrance exam tracker, and college discovery platform for students across India. Stay tuned!"
  );
  const [launchDate, setLaunchDate] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loadingSubscribers, setLoadingSubscribers] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  // Sync state from query data
  useEffect(() => {
    if (siteMaintenance.data) {
      setEnabled(siteMaintenance.data.coming_soon_enabled ?? false);
      setTitle(
        siteMaintenance.data.coming_soon_title ||
          "Something Exciting Is Coming Soon"
      );
      setMessage(
        siteMaintenance.data.coming_soon_message ||
          "CareerPath India is preparing to launch a comprehensive career guidance, entrance exam tracker, and college discovery platform for students across India. Stay tuned!"
      );
      setLaunchDate(siteMaintenance.data.coming_soon_launch_date || "");
    }
  }, [siteMaintenance.data]);

  // Load subscribers from Supabase or localStorage fallback
  useEffect(() => {
    async function fetchSubscribers() {
      setLoadingSubscribers(true);
      try {
        const { data, error } = await supabase
          .from("coming_soon_subscribers")
          .select("*")
          .order("created_at", { ascending: false });

        if (!error && data && data.length > 0) {
          setSubscribers(data);
          return;
        }
      } catch {
        // Continue to local storage fallback
      }

      // Local storage fallback
      try {
        const local = JSON.parse(
          localStorage.getItem("careerpath_coming_soon_subscribers") || "[]"
        );
        if (Array.isArray(local) && local.length > 0) {
          setSubscribers(
            local.map((email: string, index: number) => ({
              id: `local-${index}`,
              email,
              created_at: new Date().toISOString(),
            }))
          );
        }
      } catch {
        // Ignore
      } finally {
        setLoadingSubscribers(false);
      }
    }

    if (isAdmin) {
      fetchSubscribers();
    }
  }, [isAdmin]);

  const saveSettings = async (overrideEnabled?: boolean) => {
    const targetEnabled =
      typeof overrideEnabled === "boolean" ? overrideEnabled : enabled;

    setIsSaving(true);

    const updatePayload: Partial<SiteMaintenanceSettings> = {
      coming_soon_enabled: targetEnabled,
      coming_soon_title: title.trim(),
      coming_soon_message: message.trim(),
      coming_soon_launch_date: launchDate.trim() || null,
    };

    // Always update local cache so admin can immediately test on this machine
    saveLocalSettings(updatePayload);

    // Optimistically update React Query cache
    queryClient.setQueryData<SiteMaintenanceSettings>(
      SITE_MAINTENANCE_QUERY_KEY,
      (old) => (old ? { ...old, ...updatePayload } : undefined)
    );

    try {
      const { error } = await supabase.from("site_settings").upsert(
        {
          id: true,
          ...updatePayload,
        },
        { onConflict: "id" }
      );

      if (error) {
        if (error.code === "42703") {
          // Column not yet added to PostgreSQL
          toast.warning(
            "Saved locally! Please run the SQL migration below in Supabase to sync across all devices."
          );
        } else {
          toast.error(`Database notice: ${error.message}`);
        }
      } else {
        toast.success(
          targetEnabled
            ? "Coming Soon Mode is now ACTIVE for visitors!"
            : "Coming Soon Mode is now DISABLED. Website is live."
        );
      }
    } catch (err: any) {
      toast.warning(
        "Settings updated locally. Apply the SQL migration to persist in remote database."
      );
    } finally {
      setIsSaving(false);
      await queryClient.invalidateQueries({
        queryKey: SITE_MAINTENANCE_QUERY_KEY,
      });
    }
  };

  const toggleModeDirectly = async () => {
    const nextState = !enabled;
    setEnabled(nextState);
    await saveSettings(nextState);
  };

  const copySqlToClipboard = () => {
    const sql = `-- Apply coming soon mode in Supabase SQL editor:
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS coming_soon_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS coming_soon_title text NOT NULL DEFAULT 'Something Exciting Is Coming Soon',
  ADD COLUMN IF NOT EXISTS coming_soon_message text NOT NULL DEFAULT 'CareerPath India is preparing to launch a comprehensive career guidance platform.',
  ADD COLUMN IF NOT EXISTS coming_soon_launch_date text DEFAULT NULL;

CREATE TABLE IF NOT EXISTS public.coming_soon_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.coming_soon_subscribers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can subscribe" ON public.coming_soon_subscribers;
CREATE POLICY "Public can subscribe" ON public.coming_soon_subscribers FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Admins can view subscribers" ON public.coming_soon_subscribers;
CREATE POLICY "Admins can view subscribers" ON public.coming_soon_subscribers FOR SELECT TO authenticated USING (true);
GRANT SELECT, INSERT ON public.coming_soon_subscribers TO anon, authenticated;
NOTIFY pgrst, 'reload schema';`;

    navigator.clipboard.writeText(sql);
    setCopiedSql(true);
    toast.success("SQL migration copied to clipboard!");
    setTimeout(() => setCopiedSql(false), 3000);
  };

  if (isLoading || siteMaintenance.isLoading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-20 text-center text-muted-foreground">
        <Loader2 className="mx-auto size-6 animate-spin text-primary" />
        <p className="mt-3 text-sm">Verifying administrator access…</p>
      </div>
    );
  }

  if (isError || !isAdmin) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
        <ShieldCheck className="mx-auto size-12 text-destructive" />
        <h1 className="mt-4 font-display text-2xl font-bold">Admin Access Required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You must be logged in as an administrator to manage Coming Soon mode.
        </p>
        <div className="mt-6">
          <Button asChild variant="outline">
            <Link to="/auth" search={{ mode: "signin" }}>
              Sign In
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <main className="container mx-auto max-w-4xl px-4 py-8">
      {/* Back link & Title */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-2"
          >
            <ArrowLeft className="size-3.5" />
            Back to Admin Workspace
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Coming Soon Controls
            </h1>
            <Badge
              variant={enabled ? "default" : "secondary"}
              className={
                enabled
                  ? "bg-emerald-600 text-white hover:bg-emerald-600 font-semibold"
                  : "text-muted-foreground"
              }
            >
              {enabled ? "● Mode Active (Visitors blocked)" : "○ Inactive (Site live)"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Control whether visitors to CareerPath India are presented with the Coming Soon page.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="gap-2">
            <Link to="/coming-soon" target="_blank" rel="noopener noreferrer">
              <Eye className="size-3.5" />
              Preview Page
            </Link>
          </Button>
        </div>
      </div>

      {/* Primary Control Card */}
      <section className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-border/60">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Power className="size-5 text-primary" />
              Visitor Coming Soon Gate
            </h2>
            <p className="mt-1 text-sm text-muted-foreground max-w-xl">
              {enabled
                ? "The Coming Soon page is currently active. Any public visitors will be redirected to the Coming Soon landing page. Admins can bypass this gate."
                : "The site is open. Visitors can explore and use all public features normally."}
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <span className="block text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                Current Status
              </span>
              <span
                className={`text-sm font-bold ${
                  enabled ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                }`}
              >
                {enabled ? "Coming Soon ON" : "Coming Soon OFF"}
              </span>
            </div>
            <Switch
              id="master-cs-switch"
              checked={enabled}
              onCheckedChange={setEnabled}
              className="scale-125"
              aria-label="Toggle Coming Soon Mode"
            />
          </div>
        </div>

        {/* Quick Action Button */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock3 className="size-4 text-primary" />
            <span>
              Changes take effect immediately upon saving.
            </span>
          </div>

          <Button
            type="button"
            variant={enabled ? "destructive" : "default"}
            size="default"
            onClick={toggleModeDirectly}
            disabled={isSaving}
            className="gap-2 shadow-sm"
          >
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : enabled ? (
              <>
                <Power className="size-4" />
                Disable Coming Soon (Launch Site)
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                Activate Coming Soon for Visitors
              </>
            )}
          </Button>
        </div>
      </section>

      {/* Page Content Customization */}
      <section className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm mb-8">
        <h2 className="text-lg font-semibold mb-1">Customize Coming Soon Page</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Tailor the announcement headline, description message, and launch date shown to visitors.
        </p>

        <div className="space-y-5">
          <div>
            <label htmlFor="cs-title" className="block text-sm font-medium mb-1.5">
              Headline Title
            </label>
            <Input
              id="cs-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Something Exciting Is Coming Soon"
              className="max-w-xl"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Large primary title rendered at the top of the coming soon landing page.
            </p>
          </div>

          <div>
            <label htmlFor="cs-message" className="block text-sm font-medium mb-1.5">
              Description & Announcement
            </label>
            <Textarea
              id="cs-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell visitors what CareerPath India will offer when live..."
              className="min-h-24 max-w-xl"
              maxLength={400}
            />
            <div className="flex justify-between max-w-xl text-xs text-muted-foreground mt-1">
              <span>Supports multiline text.</span>
              <span>{message.length}/400</span>
            </div>
          </div>

          <div>
            <label htmlFor="cs-date" className="block text-sm font-medium mb-1.5">
              Target Launch Date (Optional Countdown Timer)
            </label>
            <Input
              id="cs-date"
              type="datetime-local"
              value={launchDate ? launchDate.substring(0, 16) : ""}
              onChange={(e) => setLaunchDate(e.target.value)}
              className="max-w-xs"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Setting a future date activates the live Days/Hours/Minutes countdown timer. Leave empty to omit the countdown.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-border/60 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (siteMaintenance.data) {
                setEnabled(siteMaintenance.data.coming_soon_enabled ?? false);
                setTitle(siteMaintenance.data.coming_soon_title || "Something Exciting Is Coming Soon");
                setMessage(siteMaintenance.data.coming_soon_message || "");
                setLaunchDate(siteMaintenance.data.coming_soon_launch_date || "");
              }
            }}
            disabled={isSaving}
          >
            Reset to current
          </Button>
          <Button
            type="button"
            onClick={() => saveSettings()}
            disabled={isSaving}
            className="gap-2"
          >
            {isSaving && <Loader2 className="size-4 animate-spin" />}
            Save All Changes
          </Button>
        </div>
      </section>

      {/* Early Access Subscribers */}
      <section className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Users className="size-5 text-primary" />
              Pre-Launch Subscribers ({subscribers.length})
            </h2>
            <p className="text-sm text-muted-foreground">
              Visitors who entered their email on the Coming Soon page to receive launch notifications.
            </p>
          </div>
          {subscribers.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const emails = subscribers.map((s) => s.email).join("\n");
                navigator.clipboard.writeText(emails);
                toast.success("Subscriber emails copied!");
              }}
            >
              Copy all emails
            </Button>
          )}
        </div>

        {loadingSubscribers ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            <Loader2 className="mx-auto size-5 animate-spin mb-2" />
            Loading subscribers…
          </div>
        ) : subscribers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">
            <p className="text-sm">No visitors have subscribed yet.</p>
            <p className="text-xs mt-1">
              When visitors submit their email on the Coming Soon page, they will appear here.
            </p>
          </div>
        ) : (
          <div className="max-h-60 overflow-y-auto rounded-xl border border-border/80 divide-y divide-border/60">
            {subscribers.map((s, idx) => (
              <div key={s.id || idx} className="px-4 py-2.5 text-sm flex items-center justify-between">
                <span className="font-mono text-xs sm:text-sm">{s.email}</span>
                <span className="text-xs text-muted-foreground">
                  {s.created_at ? new Date(s.created_at).toLocaleDateString() : "Recent"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Supabase Migration Reference Card */}
      <section className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex gap-3">
            <AlertTriangle className="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                Supabase Multi-Device Persistence
              </h3>
              <p className="mt-1 text-xs leading-5 text-amber-800/80 dark:text-amber-300/80">
                Changes work immediately in your browser. To ensure Coming Soon mode and subscriber emails are synchronized across all devices and public visitors, run the migration in Supabase SQL editor:
              </p>
              <code className="mt-2 block rounded bg-background/80 p-2 font-mono text-xs text-foreground overflow-x-auto">
                supabase/migrations/20261032000000_site_coming_soon_mode.sql
              </code>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={copySqlToClipboard}
            className="shrink-0 gap-1.5 border-amber-500/40 text-amber-900 dark:text-amber-200"
          >
            {copiedSql ? (
              <>
                <CheckCircle2 className="size-3.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                Copy SQL
              </>
            )}
          </Button>
        </div>
      </section>
    </main>
  );
}
