import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  BookOpen,
  BriefcaseBusiness,
  CircleAlert,
  Clock3,
  Eye,
  Landmark,
  Loader2,
  MessageSquareQuote,
  Plus,
  Power,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAdminAccess } from "@/lib/use-admin-access";
import {
  DEFAULT_SITE_MAINTENANCE,
  SITE_MAINTENANCE_QUERY_KEY,
  useSiteMaintenance,
  saveLocalSettings,
  type SiteMaintenanceSettings,
} from "@/lib/site-maintenance";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { LaunchRibbonAdminCard } from "@/components/admin/LaunchRibbonAdminCard";
import { AdSettingsAdminCard } from "@/components/admin/AdSettingsAdminCard";
import { FreeCampaignAdminCard } from "@/components/admin/FreeCampaignAdminCard";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin workspace — CareerPath India" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminHomePage,
});

const sections = [
  {
    title: "Coming Soon",
    description: "Control visitor access and show a coming soon launch page with countdown and email notifications.",
    to: "/admin/coming-soon",
    metric: "coming_soon",
    icon: Clock3,
    createLabel: "Configure page",
    detailLabel: "mode status",
  },
  {
    title: "Careers",
    description: "Publish and maintain the career directory.",
    to: "/admin/careers",
    metric: "careers",
    icon: BriefcaseBusiness,
    createLabel: "Add career",
    detailLabel: "active careers",
  },
  {
    title: "Exams",
    description: "Keep exam dates, registrations and results current.",
    to: "/admin/exams",
    metric: "exams",
    icon: BookOpen,
    createLabel: "Add exam",
    detailLabel: "active exam updates",
  },
  {
    title: "Scholarships",
    description: "Manage verified opportunities and application deadlines.",
    to: "/admin/scholarships",
    metric: "scholarships",
    icon: Award,
    createLabel: "Add scholarship",
    detailLabel: "active scholarships",
  },
  {
    title: "Government jobs",
    description: "Update recruitment notices, eligibility and closing dates.",
    to: "/admin/jobs",
    metric: "jobs",
    icon: Landmark,
    createLabel: "Add job",
    detailLabel: "active job listings",
  },
  {
    title: "Student stories",
    description: "Review consent and approve stories before publication.",
    to: "/admin/stories",
    metric: "stories",
    icon: MessageSquareQuote,
    createLabel: "Review stories",
    detailLabel: "submissions awaiting review",
  },
] as const;

const metricCards = [
  { key: "careers", label: "Active careers", icon: BriefcaseBusiness },
  { key: "exams", label: "Live exam updates", icon: BookOpen },
  { key: "scholarships", label: "Open scholarships", icon: Award },
  { key: "jobs", label: "Government jobs", icon: Landmark },
  { key: "stories", label: "Stories to review", icon: MessageSquareQuote },
] as const;

const seededCatalogMetrics = ["careers", "exams", "scholarships"] as const;

type CountResult = { count: number | null; ready: boolean };
type DashboardCounts = Record<(typeof metricCards)[number]["key"], CountResult>;

function AdminHomePage() {
  const { user, isAdmin, isLoading, isError } = useAdminAccess();
  const queryClient = useQueryClient();
  const maintenance = useSiteMaintenance();
  const [maintenanceDraft, setMaintenanceDraft] = useState<{
    maintenance_enabled: boolean;
    maintenance_message: string;
  } | null>(null);
  const liveMaintenance = maintenance.data ?? DEFAULT_SITE_MAINTENANCE;
  const maintenanceForm = maintenanceDraft ?? {
    maintenance_enabled: liveMaintenance.maintenance_enabled,
    maintenance_message: liveMaintenance.maintenance_message,
  };
  const maintenanceChanged =
    maintenanceForm.maintenance_enabled !==
      liveMaintenance.maintenance_enabled ||
    maintenanceForm.maintenance_message !== liveMaintenance.maintenance_message;

  const saveMaintenance = useMutation({
    mutationFn: async (settings: typeof maintenanceForm) => {
      const { data, error } = await supabase
        .from("site_settings")
        .upsert(
          {
            id: true,
            maintenance_enabled: settings.maintenance_enabled,
            maintenance_message: settings.maintenance_message.trim(),
          },
          { onConflict: "id" },
        )
        .select("id, maintenance_enabled, maintenance_message, updated_at")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (settings) => {
      queryClient.setQueryData<SiteMaintenanceSettings>(
        SITE_MAINTENANCE_QUERY_KEY,
        settings,
      );
      setMaintenanceDraft(null);
      toast.success(
        settings.maintenance_enabled
          ? "Maintenance mode is on"
          : "Maintenance mode is off",
      );
    },
    onError: (error: Error) => {
      toast.error(
        error.message.includes("site_settings")
          ? "Run the site maintenance SQL migration in Supabase, then refresh this page."
          : error.message,
      );
    },
  });

  const toggleComingSoon = useMutation({
    mutationFn: async (newEnabled: boolean) => {
      saveLocalSettings({ coming_soon_enabled: newEnabled });
      queryClient.setQueryData<SiteMaintenanceSettings>(
        SITE_MAINTENANCE_QUERY_KEY,
        (old) =>
          old ? { ...old, coming_soon_enabled: newEnabled } : undefined
      );

      try {
        const { error } = await supabase.from("site_settings").upsert(
          { id: true, coming_soon_enabled: newEnabled },
          { onConflict: "id" }
        );
        if (error && error.code !== "42703") {
          console.warn("Supabase notice:", error.message);
        }
      } catch {
        // Fallback to local settings
      }
      return newEnabled;
    },
    onSuccess: (newEnabled) => {
      queryClient.invalidateQueries({ queryKey: SITE_MAINTENANCE_QUERY_KEY });
      toast.success(
        newEnabled
          ? "Coming Soon Mode is now ACTIVE for visitors!"
          : "Coming Soon Mode is now DISABLED. Website is live."
      );
    },
  });

  const dashboard = useQuery({
    queryKey: ["admin-dashboard-counts"],
    enabled: isAdmin,
    retry: false,
    refetchInterval: 60_000,
    queryFn: async (): Promise<DashboardCounts> => {
      const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());

      const [careers, exams, scholarships, jobs, stories] = await Promise.all([
        supabase
          .from("careers_live")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true),
        supabase
          .from("exams_live")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true),
        supabase
          .from("scholarships")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true)
          .or(`deadline.is.null,deadline.gte.${today}`),
        supabase
          .from("govt_jobs")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true)
          .or(`last_date.is.null,last_date.gte.${today}`),
        supabase
          .from("student_stories")
          .select("id", { count: "exact", head: true })
          .eq("is_published", false),
      ]);

      return {
        careers: { count: careers.count, ready: !careers.error },
        exams: { count: exams.count, ready: !exams.error },
        scholarships: {
          count: scholarships.count,
          ready: !scholarships.error,
        },
        jobs: { count: jobs.count, ready: !jobs.error },
        stories: { count: stories.count, ready: !stories.error },
      };
    },
  });

  useEffect(() => {
    if (!isAdmin) return;

    const refreshCounts = () => {
      void queryClient.invalidateQueries({
        queryKey: ["admin-dashboard-counts"],
      });
    };
    const channel = supabase
      .channel("admin-dashboard-live-counts")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "careers_live" },
        refreshCounts,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "exams_live" },
        refreshCounts,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "scholarships" },
        refreshCounts,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "govt_jobs" },
        refreshCounts,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "student_stories" },
        refreshCounts,
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [isAdmin, queryClient]);

  if (isLoading) {
    return (
      <AdminAccessMessage
        icon={<Loader2 className="size-5 animate-spin" />}
        title="Checking your admin access"
        body="Connecting to CareerPath India’s secure workspace…"
      />
    );
  }

  if (isError) {
    return (
      <AdminAccessMessage
        icon={<CircleAlert className="size-5" />}
        title="Admin access could not be checked"
        body="The role check could not reach Supabase. Check the connection and the user_roles table, then reload."
        alert
      />
    );
  }

  if (!isAdmin) {
    return (
      <AdminAccessMessage
        icon={<ShieldCheck className="size-5" />}
        title="This workspace is for administrators"
        body="This account does not have the admin role. Ask the platform owner to grant access in Supabase."
      />
    );
  }

  const connected = dashboard.data
    ? Object.values(dashboard.data).every((metric) => metric.ready)
    : false;
  const missingTables = dashboard.data
    ? Object.values(dashboard.data).filter((metric) => !metric.ready).length
    : 0;
  const emptyCatalogs = dashboard.data
    ? seededCatalogMetrics.filter((key) => {
        const metric = dashboard.data[key];
        return metric.ready && (metric.count ?? 0) === 0;
      })
    : [];

  return (
    <main className="container mx-auto max-w-7xl px-4 py-8 sm:py-12">
      <section className="relative isolate overflow-hidden rounded-[28px] border border-border/60 bg-card shadow-soft">
        <div
          className="pointer-events-none absolute -right-20 -top-28 -z-10 size-80 rounded-full bg-primary/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="flex flex-col gap-8 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:p-10">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="gap-1.5 rounded-full bg-primary/10 text-primary hover:bg-primary/10">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                ADMIN CONSOLE
              </Badge>
              <Badge
                variant="outline"
                className={`gap-1.5 rounded-full ${connected ? "border-emerald-600/20 text-emerald-700 dark:text-emerald-300" : "text-muted-foreground"}`}
              >
                <span
                  className={`size-2 rounded-full ${connected ? "bg-emerald-500" : "bg-muted-foreground/50"}`}
                  aria-hidden="true"
                />
                {dashboard.isLoading
                  ? "Connecting to live data"
                  : connected
                    ? "Live data connected"
                    : "Data needs attention"}
              </Badge>
            </div>
            <p className="mt-6 text-sm font-medium uppercase tracking-[0.16em] text-primary">
              CareerPath India
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Admin workspace
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              Manage listings, keep information current, and review student
              submissions from one secure place.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="rounded-2xl border border-border/60 bg-background/70 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Signed in as
              </p>
              <p className="mt-1 max-w-[260px] truncate text-sm font-medium">
                {user?.email ?? "Administrator"}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              className="gap-2"
              onClick={() => void dashboard.refetch()}
              disabled={dashboard.isFetching}
            >
              <RefreshCw
                className={`size-4 ${dashboard.isFetching ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Refresh
            </Button>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="site-controls-heading"
        className="mt-8 rounded-2xl border border-border/60 bg-card p-5 shadow-soft sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <Power className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="site-controls-heading"
                className="font-display text-xl font-semibold"
              >
                Website availability
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                Put the public website into maintenance mode while you make
                changes. Admin pages and sign-in stay available.
              </p>
            </div>
          </div>
          <Badge
            variant={
              maintenanceForm.maintenance_enabled ? "default" : "outline"
            }
            className={
              maintenanceForm.maintenance_enabled
                ? "bg-amber-600 text-white hover:bg-amber-600"
                : ""
            }
          >
            {maintenanceForm.maintenance_enabled
              ? "Maintenance on"
              : "Website live"}
          </Badge>
        </div>

        {maintenance.isError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm leading-6 text-muted-foreground"
          >
            Maintenance control is not installed in this Supabase project yet.
            Run{" "}
            <code className="rounded bg-muted px-1 py-0.5">
              supabase/migrations/20261030000000_site_maintenance_mode.sql
            </code>{" "}
            in the Supabase SQL Editor, then refresh this page.
          </div>
        )}

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-end">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border/60 bg-background/60 p-4">
            <div>
              <p className="text-sm font-medium">Maintenance mode</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {maintenanceForm.maintenance_enabled
                  ? "Visitors see the maintenance page."
                  : "Visitors can use the website normally."}
              </p>
            </div>
            <Switch
              checked={maintenanceForm.maintenance_enabled}
              onCheckedChange={(checked) =>
                setMaintenanceDraft({
                  ...maintenanceForm,
                  maintenance_enabled: checked,
                })
              }
              disabled={maintenance.isLoading || maintenance.isError}
              aria-label="Toggle website maintenance mode"
            />
          </div>

          <label
            className="block text-sm font-medium"
            htmlFor="maintenance-message"
          >
            Message shown to visitors
            <Textarea
              id="maintenance-message"
              className="mt-2 min-h-24 resize-y font-normal"
              value={maintenanceForm.maintenance_message}
              maxLength={240}
              onChange={(event) =>
                setMaintenanceDraft({
                  ...maintenanceForm,
                  maintenance_message: event.target.value,
                })
              }
              disabled={maintenance.isLoading || maintenance.isError}
            />
            <span className="mt-1 block text-right text-xs font-normal text-muted-foreground">
              {maintenanceForm.maintenance_message.length}/240
            </span>
          </label>
        </div>

        {/* Coming Soon visitor control bar */}
        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-border/70 bg-background/70 p-4">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary mt-0.5">
              <Clock3 className="size-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold">Coming Soon Page for Visitors</p>
                <Badge
                  variant={liveMaintenance.coming_soon_enabled ? "default" : "secondary"}
                  className={
                    liveMaintenance.coming_soon_enabled
                      ? "bg-emerald-600 text-white font-medium text-[11px]"
                      : "text-[11px]"
                  }
                >
                  {liveMaintenance.coming_soon_enabled ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {liveMaintenance.coming_soon_enabled
                  ? "Visitors are currently redirected to the Coming Soon launch page."
                  : "All visitors can freely browse the full website."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button asChild variant="outline" size="sm" className="gap-1.5 h-8 text-xs">
              <Link to="/coming-soon" target="_blank" rel="noopener noreferrer">
                <Eye className="size-3.5" />
                Preview
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="gap-1.5 h-8 text-xs">
              <Link to="/admin/coming-soon">
                Configure
              </Link>
            </Button>
            <Button
              type="button"
              size="sm"
              variant={liveMaintenance.coming_soon_enabled ? "destructive" : "default"}
              onClick={() => toggleComingSoon.mutate(!liveMaintenance.coming_soon_enabled)}
              disabled={toggleComingSoon.isPending}
              className="h-8 text-xs gap-1.5"
            >
              {toggleComingSoon.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : liveMaintenance.coming_soon_enabled ? (
                "Disable Coming Soon"
              ) : (
                "Show Coming Soon"
              )}
            </Button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Changes take effect on visitor pages and refresh automatically.
          </p>
          <div className="flex gap-2">
            {maintenanceChanged && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setMaintenanceDraft(null)}
                disabled={saveMaintenance.isPending}
              >
                Discard
              </Button>
            )}
            <Button
              type="button"
              onClick={() => saveMaintenance.mutate(maintenanceForm)}
              disabled={
                !maintenanceChanged ||
                saveMaintenance.isPending ||
                maintenance.isLoading ||
                maintenance.isError
              }
            >
              {saveMaintenance.isPending ? (
                <Loader2
                  className="mr-2 size-4 animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              Save site settings
            </Button>
          </div>
        </div>
      </section>

      {/* 3-Month Free Access Campaign Management Section */}
      <section aria-label="3-Month Free Access Campaign" className="mt-8">
        <FreeCampaignAdminCard />
      </section>

      {/* Homepage Launch Ribbon Management Section */}
      <section aria-label="Homepage Launch Ribbon Configuration" className="mt-8">
        <LaunchRibbonAdminCard />
      </section>

      {/* Display Advertising & Sponsored Placements Manager */}
      <section aria-label="Display Advertising & Sponsored Placements" className="mt-8">
        <AdSettingsAdminCard />
      </section>

      <section aria-labelledby="overview-heading" className="mt-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="overview-heading"
              className="font-display text-xl font-semibold"
            >
              At a glance
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Counts reflect active records in your Supabase project.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock3 className="size-3.5" aria-hidden="true" />
            Syncs automatically
          </div>
        </div>

        {dashboard.data && missingTables > 0 && (
          <div
            className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-muted-foreground"
            role="status"
          >
            <CircleAlert
              className="size-4 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <span>
              {missingTables} section{" "}
              {missingTables === 1 ? "table is" : "tables are"} unavailable.
              Apply the matching Supabase migration to enable its live count and
              management tools.
            </span>
          </div>
        )}
        {dashboard.data && emptyCatalogs.length > 0 && (
          <div
            className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-muted-foreground"
            role="status"
          >
            <p className="font-medium text-foreground">
              Supabase is connected, but some catalogs have no active records.
            </p>
            <p className="mt-1 leading-6">
              {emptyCatalogs
                .map(
                  (key) =>
                    sections.find((section) => section.metric === key)?.title,
                )
                .filter(Boolean)
                .join(", ")}{" "}
              are empty. Use each section’s Add button to create listings, or
              run the catalog seed SQL in Supabase SQL Editor. Stories will
              remain at zero until students submit them.
            </p>
          </div>
        )}
        {dashboard.isError && (
          <div
            className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            role="alert"
          >
            The dashboard could not load its live counts. Check your Supabase
            connection, then use Refresh to try again.
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {metricCards.map(({ key, label, icon: Icon }) => {
            const stat = dashboard.data?.[key];
            const isEmpty =
              stat?.ready && key !== "stories" && (stat.count ?? 0) === 0;
            return (
              <article
                key={key}
                className="rounded-2xl border border-border/60 bg-card p-4 shadow-sm transition-shadow hover:shadow-soft"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  {stat?.ready && (
                    <span
                      className={
                        isEmpty
                          ? "text-xs font-medium text-amber-700 dark:text-amber-300"
                          : "text-xs font-medium text-emerald-700 dark:text-emerald-300"
                      }
                    >
                      {isEmpty ? "Empty" : "Live"}
                    </span>
                  )}
                </div>
                <p className="mt-4 font-display text-3xl font-semibold tabular-nums">
                  {dashboard.isLoading
                    ? "…"
                    : stat?.ready
                      ? (stat.count ?? 0).toLocaleString("en-IN")
                      : "—"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{label}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="sections-heading" className="mt-10">
        <div className="mb-4">
          <h2
            id="sections-heading"
            className="font-display text-xl font-semibold"
          >
            Content management
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose a section to publish, edit or review content.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sections.map(
            ({
              title,
              description,
              to,
              metric,
              icon: Icon,
              createLabel,
              detailLabel,
            }) => {
              const isComingSoon = metric === "coming_soon";
              const stat = dashboard.data?.[metric];
              const isEmpty =
                !isComingSoon &&
                stat?.ready &&
                metric !== "stories" &&
                (stat.count ?? 0) === 0;

              return (
                <article
                  key={to}
                  className="group flex min-h-56 flex-col rounded-2xl border border-border/60 bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span
                      className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${
                        isComingSoon
                          ? liveMaintenance.coming_soon_enabled
                            ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                            : "bg-muted/70 text-muted-foreground"
                          : isEmpty
                            ? "bg-amber-500/10 text-amber-800 dark:text-amber-300"
                            : "bg-muted/70 text-muted-foreground"
                      }`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${
                          isComingSoon
                            ? liveMaintenance.coming_soon_enabled
                              ? "bg-emerald-500 animate-pulse"
                              : "bg-muted-foreground/40"
                            : isEmpty
                              ? "bg-amber-500"
                              : stat?.ready
                                ? "bg-emerald-500"
                                : "bg-muted-foreground/40"
                        }`}
                        aria-hidden="true"
                      />
                      {isComingSoon
                        ? liveMaintenance.coming_soon_enabled
                          ? "Active"
                          : "Inactive"
                        : !dashboard.data
                          ? dashboard.isError
                            ? "Unavailable"
                            : "Checking"
                          : stat?.ready
                            ? metric === "stories"
                              ? "Connected"
                              : (stat.count ?? 0) === 0
                                ? "Empty"
                                : "Connected"
                            : "Unavailable"}
                    </span>
                  </div>
                  <div className="mt-5 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-xl font-semibold">
                        {title}
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        {isComingSoon
                          ? liveMaintenance.coming_soon_enabled
                            ? "Visitors see coming soon"
                            : "Site is live"
                          : stat?.ready
                            ? metric === "stories" && (stat.count ?? 0) === 0
                              ? "No submissions yet"
                              : `${(stat.count ?? 0).toLocaleString("en-IN")} ${detailLabel}`
                            : "Live count unavailable"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {isComingSoon
                        ? liveMaintenance.coming_soon_enabled
                          ? "Coming Soon page is currently active. Public visitors see the launch preview and notify-me form."
                          : description
                        : stat?.ready &&
                            metric !== "stories" &&
                            (stat.count ?? 0) === 0
                          ? "No active records yet. Add the first listing to make this section live."
                          : description}
                    </p>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
                    <Button asChild size="sm" className="gap-1.5">
                      <Link to={to}>
                        {isComingSoon
                          ? "Manage page"
                          : metric === "stories"
                            ? "Review submissions"
                            : "Manage section"}
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </Button>
                    <Button
                      asChild
                      size="sm"
                      variant="ghost"
                      className="gap-1.5"
                    >
                      {isComingSoon ? (
                        <Link to="/coming-soon" target="_blank" rel="noopener noreferrer">
                          Preview
                          <Eye className="size-3.5" aria-hidden="true" />
                        </Link>
                      ) : (
                        <Link
                          to={to}
                          hash={
                            metric === "stories" ? "admin-queue" : "admin-editor"
                          }
                        >
                          {metric === "stories" ? "Open queue" : createLabel}
                          {metric === "stories" ? (
                            <ArrowDownRight
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <Plus className="size-3.5" aria-hidden="true" />
                          )}
                        </Link>
                      )}
                    </Button>
                  </div>
                </article>
              );
            },
          )}
        </div>
      </section>

      <section aria-labelledby="access-heading" className="mt-8">
        <div className="mb-4">
          <h2
            id="access-heading"
            className="font-display text-xl font-semibold"
          >
            Platform access
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review registered accounts and control administrator permissions.
          </p>
        </div>
        <article className="group flex min-h-48 max-w-xl flex-col rounded-2xl border border-border/60 bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
              <Users className="size-5" aria-hidden="true" />
            </span>
            <ShieldCheck
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
          <div className="mt-5 flex-1">
            <h3 className="font-display text-xl font-semibold">
              User management
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Search accounts, review verification and sign-in details, and
              manage admin access.
            </p>
          </div>
          <div className="mt-5 border-t border-border/60 pt-4">
            <Button asChild size="sm" className="gap-1.5">
              <Link to="/admin/users">
                Manage users
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </article>
      </section>
    </main>
  );
}

function AdminAccessMessage({
  icon,
  title,
  body,
  alert = false,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  alert?: boolean;
}) {
  return (
    <main className="container mx-auto max-w-3xl px-4 py-16">
      <section
        className="rounded-3xl border border-border/60 bg-card p-8 text-center shadow-soft sm:p-12"
        role={alert ? "alert" : undefined}
      >
        <span
          className={`mx-auto grid size-12 place-items-center rounded-2xl ${alert ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}
        >
          {icon}
        </span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Secure admin workspace
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
          {body}
        </p>
      </section>
    </main>
  );
}
