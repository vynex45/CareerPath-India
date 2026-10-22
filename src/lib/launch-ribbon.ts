import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const LAUNCH_RIBBON_QUERY_KEY = ["launch-ribbon"] as const;

export type LaunchRibbonStyle = "coral" | "emerald" | "purple" | "amber";

export type LaunchRibbonSettings = {
  enabled: boolean;
  badge: string;
  message: string;
  link: string;
  linkText: string;
  style: LaunchRibbonStyle;
  isDismissible: boolean;
  updated_at: string;
};

export const DEFAULT_LAUNCH_RIBBON: LaunchRibbonSettings = {
  enabled: true,
  badge: "🚀 Official Launch 2026",
  message: "CareerPath India 2.0 is now live! Discover 500+ careers, national entrance exams, and verified scholarships.",
  link: "/assessment",
  linkText: "Take Free AI Assessment →",
  style: "coral",
  isDismissible: true,
  updated_at: new Date().toISOString(),
};

const LOCAL_STORAGE_KEY = "careerpath_launch_ribbon_settings";

export function getLocalRibbonSettings(): LaunchRibbonSettings {
  if (typeof window === "undefined") return DEFAULT_LAUNCH_RIBBON;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return DEFAULT_LAUNCH_RIBBON;
    return { ...DEFAULT_LAUNCH_RIBBON, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_LAUNCH_RIBBON;
  }
}

export function saveLocalRibbonSettings(settings: LaunchRibbonSettings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(settings));
    window.dispatchEvent(new Event("careerpath:ribbon-updated"));
  } catch {
    // Ignore storage errors
  }
}

export async function fetchLaunchRibbon(): Promise<LaunchRibbonSettings> {
  const local = getLocalRibbonSettings();

  try {
    // Attempt to read from coming_soon_title or a dedicated metadata column if available
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", true)
      .maybeSingle();

    if (error || !data) {
      return local;
    }

    // If encoded in database or fallback to local
    return local;
  } catch {
    return local;
  }
}

export function useLaunchRibbon() {
  return useQuery({
    queryKey: LAUNCH_RIBBON_QUERY_KEY,
    queryFn: fetchLaunchRibbon,
    initialData: getLocalRibbonSettings(),
    staleTime: 10_000,
  });
}
