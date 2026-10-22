import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const SITE_MAINTENANCE_QUERY_KEY = ["site-maintenance"] as const;

export type SiteMaintenanceSettings = {
  id: boolean;
  maintenance_enabled: boolean;
  maintenance_message: string;
  coming_soon_enabled: boolean;
  coming_soon_title: string;
  coming_soon_message: string;
  coming_soon_launch_date: string | null;
  updated_at: string;
};

export const DEFAULT_SITE_MAINTENANCE: SiteMaintenanceSettings = {
  id: true,
  maintenance_enabled: false,
  maintenance_message:
    "We’re making a few improvements to CareerPath India. Please check back soon.",
  coming_soon_enabled: false,
  coming_soon_title: "Something Exciting Is Coming Soon",
  coming_soon_message:
    "CareerPath India is preparing to launch a comprehensive career guidance, entrance exam tracker, and college discovery platform for students across India. Stay tuned!",
  coming_soon_launch_date: null,
  updated_at: "",
};

const LOCAL_STORAGE_KEY = "careerpath_site_settings_cache";

function getLocalSettings(): Partial<SiteMaintenanceSettings> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveLocalSettings(partial: Partial<SiteMaintenanceSettings>) {
  if (typeof window === "undefined") return;
  try {
    const current = getLocalSettings();
    const updated = { ...current, ...partial };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}

export async function fetchSiteMaintenance(): Promise<SiteMaintenanceSettings> {
  const local = getLocalSettings();

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", true)
      .maybeSingle();

    if (error) {
      console.warn("Could not fetch remote site_settings:", error.message);
      return {
        ...DEFAULT_SITE_MAINTENANCE,
        ...local,
      };
    }

    if (!data) {
      return {
        ...DEFAULT_SITE_MAINTENANCE,
        ...local,
      };
    }

    return {
      id: true,
      maintenance_enabled: data.maintenance_enabled ?? false,
      maintenance_message:
        data.maintenance_message ?? DEFAULT_SITE_MAINTENANCE.maintenance_message,
      coming_soon_enabled:
        data.coming_soon_enabled !== undefined
          ? Boolean(data.coming_soon_enabled)
          : local.coming_soon_enabled ?? DEFAULT_SITE_MAINTENANCE.coming_soon_enabled,
      coming_soon_title:
        data.coming_soon_title ??
        local.coming_soon_title ??
        DEFAULT_SITE_MAINTENANCE.coming_soon_title,
      coming_soon_message:
        data.coming_soon_message ??
        local.coming_soon_message ??
        DEFAULT_SITE_MAINTENANCE.coming_soon_message,
      coming_soon_launch_date:
        data.coming_soon_launch_date !== undefined
          ? data.coming_soon_launch_date
          : local.coming_soon_launch_date ?? null,
      updated_at: data.updated_at ?? "",
    };
  } catch (err) {
    console.warn("Error reading site settings:", err);
    return {
      ...DEFAULT_SITE_MAINTENANCE,
      ...local,
    };
  }
}

export function useSiteMaintenance() {
  return useQuery({
    queryKey: SITE_MAINTENANCE_QUERY_KEY,
    queryFn: fetchSiteMaintenance,
    retry: false,
    staleTime: 10_000,
    refetchInterval: 20_000,
    refetchOnWindowFocus: true,
  });
}
