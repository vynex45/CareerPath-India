import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Gift,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  UserCheck,
  Users,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  addCalendarMonths,
  DEFAULT_CAMPAIGN_CONFIG,
  evaluateCampaign,
  FREE_CAMPAIGN_QUERY_KEY,
  setCachedCampaignConfig,
  useFreeAccessCampaign,
} from "@/lib/campaign/campaign";
import {
  getCampaignStatsServer,
  updateCampaignConfigServer,
} from "@/lib/campaign/campaign.server";
import type { CampaignStatus } from "@/lib/campaign/types";

function toDateTimeLocalValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDateTimeLocalValue(val: string): string {
  const parsed = new Date(val);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString();
  }
  return parsed.toISOString();
}

function getStatusBadgeProps(status: CampaignStatus) {
  switch (status) {
    case "active":
      return {
        label: "Active",
        className: "bg-emerald-600 text-white hover:bg-emerald-600",
      };
    case "scheduled":
      return {
        label: "Scheduled",
        className: "bg-indigo-600 text-white hover:bg-indigo-600",
      };
    case "expired":
      return {
        label: "Expired",
        className: "bg-amber-600 text-white hover:bg-amber-600",
      };
    default:
      return {
        label: "Disabled",
        className: "bg-muted text-muted-foreground hover:bg-muted",
      };
  }
}

export function FreeCampaignAdminCard() {
  const queryClient = useQueryClient();
  const { data: liveEvaluation } = useFreeAccessCampaign();
  const liveConfig = liveEvaluation?.config ?? DEFAULT_CAMPAIGN_CONFIG;

  const updateCampaignFn = useServerFn(updateCampaignConfigServer);
  const fetchStatsFn = useServerFn(getCampaignStatsServer);

  const [enabled, setEnabled] = useState(liveConfig.enabled);
  const [startLocal, setStartLocal] = useState(() =>
    toDateTimeLocalValue(liveConfig.startDate),
  );
  const [endLocal, setEndLocal] = useState(() =>
    toDateTimeLocalValue(liveConfig.endDate),
  );
  const [expiredMessage, setExpiredMessage] = useState(
    liveConfig.expiredMessage,
  );
  const [dirty, setDirty] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    if (!dirty && liveConfig) {
      setEnabled(liveConfig.enabled);
      setStartLocal(toDateTimeLocalValue(liveConfig.startDate));
      setEndLocal(toDateTimeLocalValue(liveConfig.endDate));
      setExpiredMessage(liveConfig.expiredMessage);
    }
  }, [liveConfig, dirty]);

  const statsQuery = useQuery({
    queryKey: ["admin-free-campaign-stats"],
    queryFn: () => fetchStatsFn(),
    refetchInterval: 60_000,
    retry: false,
  });

  const saveMutation = useMutation({
    mutationFn: async (payload: {
      enabled: boolean;
      startDate: string;
      endDate: string;
      expiredMessage: string;
    }) => {
      return updateCampaignFn({ data: payload });
    },
    onSuccess: (evaluation) => {
      setCachedCampaignConfig(evaluation.config);
      queryClient.setQueryData(FREE_CAMPAIGN_QUERY_KEY, evaluation);
      setDirty(false);
      void queryClient.invalidateQueries({
        queryKey: ["admin-free-campaign-stats"],
      });
      toast.success(
        evaluation.isFreeAccessActive
          ? "3-Month Free Access Campaign is ACTIVE!"
          : `Campaign settings saved (Status: ${evaluation.status.toUpperCase()}).`,
      );
    },
    onError: (err: Error) => {
      toast.error(err.message || "Could not update campaign settings.");
    },
  });

  const draftConfig = {
    enabled,
    startDate: fromDateTimeLocalValue(startLocal),
    endDate: fromDateTimeLocalValue(endLocal),
    expiredMessage,
    updatedAt: liveConfig.updatedAt,
  };
  const draftEval = evaluateCampaign(draftConfig, new Date(), liveEvaluation?.dbSynced ?? true);
  const statusBadge = getStatusBadgeProps(draftEval.status);

  function handleExtendByMonths(months: number) {
    const baseEnd = new Date(fromDateTimeLocalValue(endLocal));
    const anchor = baseEnd.getTime() > Date.now() ? baseEnd : new Date();
    const extended = addCalendarMonths(anchor, months);
    setEndLocal(toDateTimeLocalValue(extended.toISOString()));
    setEnabled(true);
    setDirty(true);
    toast.info(`Draft end date extended by ${months} calendar month${months > 1 ? "s" : ""}. Click Save to apply.`);
  }

  function handleExtendByDays(days: number) {
    const baseEnd = new Date(fromDateTimeLocalValue(endLocal));
    const anchor = baseEnd.getTime() > Date.now() ? baseEnd : new Date();
    const extended = new Date(anchor.getTime() + days * 24 * 60 * 60 * 1000);
    setEndLocal(toDateTimeLocalValue(extended.toISOString()));
    setEnabled(true);
    setDirty(true);
    toast.info(`Draft end date extended by ${days} days. Click Save to apply.`);
  }

  function handleResetThreeMonthsFromNow() {
    const now = new Date();
    const end = addCalendarMonths(now, 3);
    setStartLocal(toDateTimeLocalValue(now.toISOString()));
    setEndLocal(toDateTimeLocalValue(end.toISOString()));
    setEnabled(true);
    setDirty(true);
    toast.info("Campaign dates reset to 3 calendar months starting today. Click Save to apply.");
  }

  function handleSave() {
    const startIso = fromDateTimeLocalValue(startLocal);
    const endIso = fromDateTimeLocalValue(endLocal);
    if (Date.parse(endIso) < Date.parse(startIso)) {
      toast.error("Campaign end date must be after the start date.");
      return;
    }
    saveMutation.mutate({
      enabled,
      startDate: startIso,
      endDate: endIso,
      expiredMessage: expiredMessage.trim() || DEFAULT_CAMPAIGN_CONFIG.expiredMessage,
    });
  }

  function handleDiscard() {
    setEnabled(liveConfig.enabled);
    setStartLocal(toDateTimeLocalValue(liveConfig.startDate));
    setEndLocal(toDateTimeLocalValue(liveConfig.endDate));
    setExpiredMessage(liveConfig.expiredMessage);
    setDirty(false);
  }

  function copyMigrationSql() {
    const sql = `-- Apply 3-Month Free Access Campaign schema in Supabase SQL Editor:
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS free_campaign_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS free_campaign_start_date timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS free_campaign_end_date timestamptz NOT NULL DEFAULT (now() + interval '3 months'),
  ADD COLUMN IF NOT EXISTS free_campaign_expired_message text NOT NULL DEFAULT 'Our 3-Month Free Access Campaign has ended. Choose a plan below to continue accessing CareerPath India premium features — you have not been charged automatically.';
NOTIFY pgrst, 'reload schema';`;
    navigator.clipboard.writeText(sql);
    setCopiedSql(true);
    toast.success("SQL copied! Full migration is in supabase/migrations/20261209000000_free_access_campaign.sql");
    setTimeout(() => setCopiedSql(false), 3000);
  }

  const stats = statsQuery.data;
  const freeAccessUsersCount = stats
    ? Math.max(stats.activeUsersDuringCampaign, stats.trackedCampaignUsers)
    : 0;

  return (
    <div className="rounded-2xl border border-[#FF8317]/30 bg-card p-5 shadow-soft sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-5">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF8317]/20 via-rose-500/20 to-pink-500/20 text-[#FF8317]">
            <Gift className="size-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-bold">
                3-Month Free Access Campaign
              </h2>
              <Badge className={`text-[11px] font-semibold ${statusBadge.className}`}>
                {statusBadge.label}
              </Badge>
              {!enabled && draftEval.status === "expired" && (
                <Badge variant="outline" className="text-[11px]">
                  Disabled
                </Badge>
              )}
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Control free platform-wide access, configure campaign dates, extend duration, and monitor adoption.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-medium text-foreground">
            {enabled ? "Free Access Enabled" : "Free Access Disabled"}
          </span>
          <Switch
            checked={enabled}
            onCheckedChange={(checked) => {
              setEnabled(checked);
              setDirty(true);
            }}
            aria-label="Enable or disable 3-month free access campaign"
          />
        </div>
      </div>

      {/* Live Campaign Stats */}
      <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-border/70 bg-gradient-to-br from-[#FFFCF7] to-[#FFF3E6] dark:from-background dark:to-orange-950/15 p-3.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Users Using Free Access</span>
            <UserCheck className="size-4 text-[#FF8317]" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums">
            {statsQuery.isLoading ? "…" : freeAccessUsersCount.toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Active in campaign window
          </p>
        </div>

        <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Registered Accounts</span>
            <Users className="size-4 text-primary" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums">
            {statsQuery.isLoading ? "…" : (stats?.totalRegisteredUsers ?? 0).toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Eligible with full access
          </p>
        </div>

        <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>New Signups (Campaign)</span>
            <Sparkles className="size-4 text-pink-500" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums">
            {statsQuery.isLoading ? "…" : (stats?.newUsersDuringCampaign ?? 0).toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Registered since start date
          </p>
        </div>

        <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Campaign Status</span>
            <Clock className="size-4 text-emerald-600" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold capitalize">
            {draftEval.status}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {draftEval.isFreeAccessActive
              ? `${draftEval.daysRemaining} ${draftEval.daysRemaining === 1 ? "day" : "days"} remaining`
              : draftEval.isScheduled
                ? "Starts on scheduled date"
                : draftEval.isExpired
                  ? "Pricing system restored"
                  : "Manually paused"}
          </p>
        </div>
      </div>

      {/* Date Configuration & Extend Controls */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="campaign-start-date"
            className="block text-xs font-semibold text-foreground mb-1.5"
          >
            Campaign Start Date
          </label>
          <div className="relative">
            <Input
              id="campaign-start-date"
              type="datetime-local"
              value={startLocal}
              onChange={(e) => {
                setStartLocal(e.target.value);
                setDirty(true);
              }}
              className="h-9 text-xs"
            />
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Current: {new Date(fromDateTimeLocalValue(startLocal)).toLocaleString("en-IN")}
          </p>
        </div>

        <div>
          <label
            htmlFor="campaign-end-date"
            className="block text-xs font-semibold text-foreground mb-1.5"
          >
            Campaign End Date (Auto-Expires)
          </label>
          <div className="relative">
            <Input
              id="campaign-end-date"
              type="datetime-local"
              value={endLocal}
              onChange={(e) => {
                setEndLocal(e.target.value);
                setDirty(true);
              }}
              className="h-9 text-xs"
            />
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Expires: {new Date(fromDateTimeLocalValue(endLocal)).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Quick Extend Bar */}
      <div className="mt-4 rounded-xl border border-border/70 bg-muted/25 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <Calendar className="size-3.5 text-[#FF8317]" />
            Quick Extend Campaign
          </span>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() => handleExtendByDays(14)}
            >
              +14 Days
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() => handleExtendByMonths(1)}
            >
              +1 Month
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() => handleExtendByMonths(3)}
            >
              +3 Months
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-primary"
              onClick={handleResetThreeMonthsFromNow}
            >
              Start Fresh 3 Months Today
            </Button>
          </div>
        </div>
      </div>

      {/* Expired Message Configuration */}
      <div className="mt-4">
        <label
          htmlFor="campaign-expired-message"
          className="block text-xs font-semibold text-foreground mb-1.5"
        >
          Campaign Expired Message (Shown After End Date)
        </label>
        <Textarea
          id="campaign-expired-message"
          value={expiredMessage}
          onChange={(e) => {
            setExpiredMessage(e.target.value);
            setDirty(true);
          }}
          rows={2}
          maxLength={400}
          className="text-xs resize-none"
        />
        <p className="mt-1 text-[11px] text-muted-foreground">
          After the end date passes, the original pricing plans are automatically restored without charging users, and this message is displayed.
        </p>
      </div>

      {/* DB Sync Notice if SQL migration hasn't been applied remotely */}
      {liveEvaluation && !liveEvaluation.dbSynced && (
        <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs">
            <AlertTriangle className="size-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-900 dark:text-amber-200">
                Apply Campaign SQL Migration for Cross-Device Persistence
              </p>
              <p className="text-muted-foreground mt-0.5">
                Run{" "}
                <code className="rounded bg-muted px-1 py-0.5">
                  supabase/migrations/20261209000000_free_access_campaign.sql
                </code>{" "}
                in Supabase SQL Editor so campaign dates and user tracking persist in PostgreSQL.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={copyMigrationSql}
            className="shrink-0 h-8 text-xs gap-1.5"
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
      )}

      {/* Save / Discard Footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => void statsQuery.refetch()}
          disabled={statsQuery.isFetching}
          className="gap-1.5 text-xs text-muted-foreground"
        >
          <RefreshCw
            className={`size-3.5 ${statsQuery.isFetching ? "animate-spin" : ""}`}
          />
          Refresh User Stats
        </Button>

        <div className="flex items-center gap-2">
          {dirty && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDiscard}
              disabled={saveMutation.isPending}
              className="gap-1.5 text-xs"
            >
              <RotateCcw className="size-3.5" />
              Discard
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="gap-1.5 rounded-full px-5 text-xs font-semibold bg-gradient-to-r from-[#FF8317] to-pink-600 text-white shadow-soft"
          >
            {saveMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <CheckCircle2 className="size-4" />
            )}
            Save Campaign Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
