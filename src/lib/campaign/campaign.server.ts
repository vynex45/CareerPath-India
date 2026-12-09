import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import type {
  CampaignEvaluation,
  CampaignStats,
  FreeAccessCampaignConfig,
} from "./types";

function addCalendarMonthsUtc(date: Date, months: number): Date {
  const result = new Date(date.getTime());
  const originalDay = result.getUTCDate();
  result.setUTCMonth(result.getUTCMonth() + months);
  if (result.getUTCDate() !== originalDay) {
    result.setUTCDate(0);
  }
  return result;
}

const DEFAULT_START = new Date("2026-12-09T00:00:00.000Z");
const DEFAULT_END = addCalendarMonthsUtc(DEFAULT_START, 3);

const DEFAULT_EXPIRED_MSG =
  "Our 3-Month Free Access Campaign has ended. Choose a plan below to continue accessing CareerPath India premium features — you have not been charged automatically.";

const SERVER_DEFAULT_CONFIG: FreeAccessCampaignConfig = {
  enabled: true,
  startDate: DEFAULT_START.toISOString(),
  endDate: DEFAULT_END.toISOString(),
  expiredMessage: DEFAULT_EXPIRED_MSG,
  updatedAt: DEFAULT_START.toISOString(),
};

// In-memory runtime fallback when Supabase columns are not yet migrated
let runtimeCampaignOverride: FreeAccessCampaignConfig | null = null;

function evaluateServerCampaign(
  config: FreeAccessCampaignConfig,
  dbSynced: boolean,
): CampaignEvaluation {
  const startMs = Date.parse(config.startDate);
  const endMs = Date.parse(config.endDate);
  const nowMs = Date.now();

  const validDates = Number.isFinite(startMs) && Number.isFinite(endMs);
  const isScheduled = validDates && config.enabled && nowMs < startMs;
  const isExpired = validDates && nowMs > endMs;
  const isFreeAccessActive =
    validDates && config.enabled && nowMs >= startMs && nowMs <= endMs;

  let status: CampaignEvaluation["status"] = "disabled";
  if (isFreeAccessActive) {
    status = "active";
  } else if (isScheduled) {
    status = "scheduled";
  } else if (isExpired) {
    status = "expired";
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

function getServerSupabaseClient(authHeader?: string | null) {
  const url =
    process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim();
  const key =
    process.env.SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !key) {
    return null;
  }

  return createClient<Database>(url, key, {
    global: authHeader ? { headers: { Authorization: authHeader } } : undefined,
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

async function requireAdminOnServer() {
  const request = getRequest();
  const authHeader = request?.headers?.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized: Admin authentication required.");
  }

  const supabase = getServerSupabaseClient(authHeader);
  if (!supabase) {
    throw new Error("Supabase configuration missing on server.");
  }

  const token = authHeader.replace("Bearer ", "").trim();
  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData?.user) {
    throw new Error("Unauthorized: Invalid session.");
  }

  const { data: roleRow, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userData.user.id)
    .eq("role", "admin")
    .maybeSingle();

  if (roleError || !roleRow) {
    throw new Error("Forbidden: Administrator role required.");
  }

  return { supabase, userId: userData.user.id };
}

export async function resolveServerCampaignEvaluation(): Promise<CampaignEvaluation> {
  const supabase = getServerSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select(
          "free_campaign_enabled, free_campaign_start_date, free_campaign_end_date, free_campaign_expired_message, updated_at",
        )
        .eq("id", true)
        .maybeSingle();

      if (
        !error &&
        data &&
        typeof data.free_campaign_enabled === "boolean" &&
        data.free_campaign_start_date &&
        data.free_campaign_end_date
      ) {
        const config: FreeAccessCampaignConfig = {
          enabled: data.free_campaign_enabled,
          startDate: data.free_campaign_start_date,
          endDate: data.free_campaign_end_date,
          expiredMessage:
            data.free_campaign_expired_message || DEFAULT_EXPIRED_MSG,
          updatedAt: data.updated_at || new Date().toISOString(),
        };
        runtimeCampaignOverride = config;
        return evaluateServerCampaign(config, true);
      }
    } catch {
      // Fall back to server runtime override / default
    }
  }

  const fallback = runtimeCampaignOverride ?? SERVER_DEFAULT_CONFIG;
  return evaluateServerCampaign(fallback, false);
}

/**
 * Throws if a paid Razorpay checkout/verification is attempted while the
 * 3-Month Free Access Campaign is active.
 */
export async function assertServerPaidCheckoutAllowed(): Promise<void> {
  const evaluation = await resolveServerCampaignEvaluation();
  if (evaluation.isFreeAccessActive) {
    throw new Error(
      "Paid checkout is disabled during our 3-Month Free Access Campaign. All features are currently 100% free!",
    );
  }
}

/**
 * Resolves effective feature access on the server (bypasses paid limits
 * during active free-access campaign).
 */
export async function getServerSubscriptionAccess() {
  const evaluation = await resolveServerCampaignEvaluation();
  return {
    freeAccessActive: evaluation.isFreeAccessActive,
    campaignStatus: evaluation.status,
    campaignEndDate: evaluation.config.endDate,
  };
}

export const getCampaignConfigServer = createServerFn({ method: "GET" }).handler(
  async (): Promise<CampaignEvaluation> => {
    return resolveServerCampaignEvaluation();
  },
);

const UpdateCampaignInput = z.object({
  enabled: z.boolean(),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  expiredMessage: z.string().min(5).max(500),
});

export const updateCampaignConfigServer = createServerFn({ method: "POST" })
  .validator((d: unknown) => UpdateCampaignInput.parse(d))
  .handler(async ({ data }): Promise<CampaignEvaluation> => {
    const { supabase } = await requireAdminOnServer();

    const startMs = Date.parse(data.startDate);
    const endMs = Date.parse(data.endDate);
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
      throw new Error("Invalid campaign start or end date.");
    }
    if (endMs < startMs) {
      throw new Error("Campaign end date must be after start date.");
    }

    const nextConfig: FreeAccessCampaignConfig = {
      enabled: data.enabled,
      startDate: new Date(startMs).toISOString(),
      endDate: new Date(endMs).toISOString(),
      expiredMessage: data.expiredMessage.trim(),
      updatedAt: new Date().toISOString(),
    };

    runtimeCampaignOverride = nextConfig;

    const { error } = await supabase.from("site_settings").upsert(
      {
        id: true,
        free_campaign_enabled: nextConfig.enabled,
        free_campaign_start_date: nextConfig.startDate,
        free_campaign_end_date: nextConfig.endDate,
        free_campaign_expired_message: nextConfig.expiredMessage,
      },
      { onConflict: "id" },
    );

    if (error) {
      const msg = error.message?.toLowerCase() || "";
      if (
        error.code === "42703" ||
        error.code === "PGRST204" ||
        msg.includes("free_campaign") ||
        msg.includes("schema cache")
      ) {
        return evaluateServerCampaign(nextConfig, false);
      }
      throw new Error(error.message);
    }

    return evaluateServerCampaign(nextConfig, true);
  });

export const getCampaignStatsServer = createServerFn({ method: "GET" }).handler(
  async (): Promise<CampaignStats> => {
    const { supabase } = await requireAdminOnServer();
    const evaluation = await resolveServerCampaignEvaluation();

    // Try dedicated campaign stats RPC first
    const { data: statsData, error: statsError } = await supabase.rpc(
      "admin_get_campaign_stats",
    );

    if (!statsError && Array.isArray(statsData) && statsData[0]) {
      const row = statsData[0];
      return {
        totalRegisteredUsers: Number(row.total_registered_users ?? 0),
        newUsersDuringCampaign: Number(row.new_users_during_campaign ?? 0),
        activeUsersDuringCampaign: Number(row.active_users_during_campaign ?? 0),
        trackedCampaignUsers: Number(row.tracked_campaign_users ?? 0),
        source: "rpc",
      };
    }

    // Fallback to existing admin_list_users RPC if campaign migration isn't applied yet
    const { data: usersData, error: usersError } = await supabase.rpc(
      "admin_list_users",
      {
        _query: "",
        _limit: 100,
        _offset: 0,
      },
    );

    if (!usersError && Array.isArray(usersData)) {
      const startMs = Date.parse(evaluation.config.startDate);
      const endMs = Date.parse(evaluation.config.endDate);
      const total = Number(usersData[0]?.total_count ?? usersData.length);
      let newUsers = 0;
      let activeUsers = 0;

      for (const u of usersData) {
        const createdMs = Date.parse(u.created_at);
        const signInMs = u.last_sign_in_at ? Date.parse(u.last_sign_in_at) : NaN;
        if (Number.isFinite(createdMs) && createdMs >= startMs && createdMs <= endMs) {
          newUsers += 1;
        }
        if (
          (Number.isFinite(signInMs) && signInMs >= startMs && signInMs <= endMs) ||
          (Number.isFinite(createdMs) && createdMs >= startMs && createdMs <= endMs)
        ) {
          activeUsers += 1;
        }
      }

      return {
        totalRegisteredUsers: total,
        newUsersDuringCampaign: newUsers,
        activeUsersDuringCampaign: activeUsers,
        trackedCampaignUsers: activeUsers,
        source: "directory",
      };
    }

    return {
      totalRegisteredUsers: 0,
      newUsersDuringCampaign: 0,
      activeUsersDuringCampaign: 0,
      trackedCampaignUsers: 0,
      source: "unavailable",
    };
  },
);
