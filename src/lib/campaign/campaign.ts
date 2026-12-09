import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type {
  CampaignEvaluation,
  CampaignStatus,
  FreeAccessCampaignConfig,
} from "./types";
import { getCampaignConfigServer } from "./campaign.server";

export const FREE_CAMPAIGN_QUERY_KEY = ["free-access-campaign"] as const;
const LOCAL_CACHE_KEY = "careerpath_free_campaign_config";
const USAGE_TRACK_KEY = "careerpath_free_campaign_tracked_user";

export function addCalendarMonths(date: Date, months: number): Date {
  const result = new Date(date.getTime());
  const originalDay = result.getUTCDate();
  result.setUTCMonth(result.getUTCMonth() + months);
  if (result.getUTCDate() !== originalDay) {
    result.setUTCDate(0);
  }
  return result;
}

const DEFAULT_START = new Date("2026-12-09T00:00:00.000Z");
const DEFAULT_END = addCalendarMonths(DEFAULT_START, 3);

export const DEFAULT_EXPIRED_MESSAGE =
  "Our 3-Month Free Access Campaign has ended. Choose a plan below to continue accessing CareerPath India premium features — you have not been charged automatically.";

export const DEFAULT_CAMPAIGN_CONFIG: FreeAccessCampaignConfig = {
  enabled: true,
  startDate: DEFAULT_START.toISOString(),
  endDate: DEFAULT_END.toISOString(),
  expiredMessage: DEFAULT_EXPIRED_MESSAGE,
  updatedAt: DEFAULT_START.toISOString(),
};

export function evaluateCampaign(
  config: FreeAccessCampaignConfig,
  now: Date = new Date(),
  dbSynced = true,
): CampaignEvaluation {
  const startMs = Date.parse(config.startDate);
  const endMs = Date.parse(config.endDate);
  const nowMs = now.getTime();

  const validDates = Number.isFinite(startMs) && Number.isFinite(endMs);
  const isScheduled = validDates && config.enabled && nowMs < startMs;
  const isExpired = validDates && nowMs > endMs;
  const isFreeAccessActive =
    validDates && config.enabled && nowMs >= startMs && nowMs <= endMs;

  let status: CampaignStatus = "disabled";
  if (isFreeAccessActive) {
    status = "active";
  } else if (isScheduled) {
    status = "scheduled";
  } else if (isExpired) {
    status = "expired";
  } else {
    status = "disabled";
  }

  const daysRemaining = isFreeAccessActive
    ? Math.max(1, Math.ceil((endMs - nowMs) / (1000 * 60 * 60 * 24)))
    : 0;

  return {
    config,
    status,
    isFreeAccessActive,
    isExpired,
    isScheduled,
    daysRemaining,
    dbSynced,
  };
}

export function getCachedCampaignConfig(): FreeAccessCampaignConfig {
  if (typeof window === "undefined") {
    return DEFAULT_CAMPAIGN_CONFIG;
  }
  try {
    const raw = localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return DEFAULT_CAMPAIGN_CONFIG;
    const parsed = JSON.parse(raw) as Partial<FreeAccessCampaignConfig>;
    return {
      ...DEFAULT_CAMPAIGN_CONFIG,
      ...parsed,
    };
  } catch {
    return DEFAULT_CAMPAIGN_CONFIG;
  }
}

export function setCachedCampaignConfig(config: FreeAccessCampaignConfig): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(config));
    window.dispatchEvent(new Event("careerpath:campaign-updated"));
  } catch {
    // Ignore storage errors
  }
}

export function isFreeCampaignActiveSync(): boolean {
  const cached = getCachedCampaignConfig();
  return evaluateCampaign(cached).isFreeAccessActive;
}

export async function fetchCampaignEvaluation(): Promise<CampaignEvaluation> {
  try {
    const evaluation = await getCampaignConfigServer();
    if (evaluation?.config) {
      setCachedCampaignConfig(evaluation.config);
      return evaluation;
    }
  } catch {
    // Fall back to direct Supabase query or local cache
  }

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select(
        "free_campaign_enabled, free_campaign_start_date, free_campaign_end_date, free_campaign_expired_message, updated_at",
      )
      .eq("id", true)
      .maybeSingle();

    if (!error && data && data.free_campaign_start_date && data.free_campaign_end_date) {
      const config: FreeAccessCampaignConfig = {
        enabled: data.free_campaign_enabled ?? true,
        startDate: data.free_campaign_start_date,
        endDate: data.free_campaign_end_date,
        expiredMessage:
          data.free_campaign_expired_message || DEFAULT_EXPIRED_MESSAGE,
        updatedAt: data.updated_at || new Date().toISOString(),
      };
      setCachedCampaignConfig(config);
      return evaluateCampaign(config, new Date(), true);
    }
  } catch {
    // Ignore and use local cache
  }

  return evaluateCampaign(getCachedCampaignConfig(), new Date(), false);
}

export function useFreeAccessCampaign() {
  return useQuery({
    queryKey: FREE_CAMPAIGN_QUERY_KEY,
    queryFn: fetchCampaignEvaluation,
    initialData: () =>
      evaluateCampaign(getCachedCampaignConfig(), new Date(), true),
    staleTime: 10_000,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    retry: false,
  });
}

export async function trackFreeCampaignUsage(userId?: string | null): Promise<void> {
  if (!userId || typeof window === "undefined") return;
  if (!isFreeCampaignActiveSync()) return;

  try {
    const marker = sessionStorage.getItem(USAGE_TRACK_KEY);
    if (marker === userId) return;

    const nowIso = new Date().toISOString();
    const { data: existing } = await supabase
      .from("free_campaign_access_logs")
      .select("access_count")
      .eq("user_id", userId)
      .maybeSingle();

    const { error } = await supabase.from("free_campaign_access_logs").upsert(
      {
        user_id: userId,
        last_accessed_at: nowIso,
        access_count: (existing?.access_count ?? 0) + 1,
      },
      { onConflict: "user_id" },
    );

    if (!error) {
      sessionStorage.setItem(USAGE_TRACK_KEY, userId);
    }
  } catch {
    // Non-blocking telemetry
  }
}
