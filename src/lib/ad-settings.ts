import { useQuery } from "@tanstack/react-query";

export const AD_SETTINGS_QUERY_KEY = ["site-ad-settings"] as const;

export type AdProvider = "placeholder" | "adsense" | "custom";

export type AdSlotConfig = {
  enabled: boolean;
  adsenseSlotId?: string;
  customTitle?: string;
  customSubtitle?: string;
  customLink?: string;
  customLinkText?: string;
};

export type SiteAdSettings = {
  ads_enabled: boolean;
  provider: AdProvider;
  adsense_client_id: string;
  test_mode: boolean;
  slots: {
    leaderboard: AdSlotConfig;
    in_feed: AdSlotConfig;
    sidebar: AdSlotConfig;
    footer: AdSlotConfig;
  };
  updated_at: string;
};

export const DEFAULT_AD_SETTINGS: SiteAdSettings = {
  ads_enabled: true,
  provider: "placeholder",
  adsense_client_id: "",
  test_mode: false,
  slots: {
    leaderboard: {
      enabled: true,
      customTitle: "Top Indian Universities & Entrance Exam Prep 2026",
      customSubtitle: "Explore NIRF ranked colleges, accredited degree programs, and guaranteed scholarship opportunities.",
      customLink: "/colleges",
      customLinkText: "Explore Partner Programs →",
    },
    in_feed: {
      enabled: true,
      customTitle: "Official Study Materials & Mock Test Series",
      customSubtitle: "Prepare for JEE Main, NEET UG, UPSC & CAT with expert-curated practice papers and chapter-wise tests.",
      customLink: "/exams",
      customLinkText: "View Exam Guides →",
    },
    sidebar: {
      enabled: true,
      customTitle: "Need 1-on-1 Career Mentorship?",
      customSubtitle: "Connect with verified Indian alumni from IITs, IIMs, and AIIMS to review your stream selection and college roadmap.",
      customLink: "/mentors",
      customLinkText: "Book Guidance Session →",
    },
    footer: {
      enabled: true,
      customTitle: "Free AI Career Guidance For All Indian Students",
      customSubtitle: "Discover your ideal career, calculate college cutoffs, and track admission deadlines.",
      customLink: "/assessment",
      customLinkText: "Start AI Assessment →",
    },
  },
  updated_at: new Date().toISOString(),
};

const LOCAL_STORAGE_KEY = "careerpath_site_ad_settings";

export function getLocalAdSettings(): SiteAdSettings {
  if (typeof window === "undefined") return DEFAULT_AD_SETTINGS;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return DEFAULT_AD_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_AD_SETTINGS,
      ...parsed,
      slots: {
        leaderboard: { ...DEFAULT_AD_SETTINGS.slots.leaderboard, ...parsed.slots?.leaderboard },
        in_feed: { ...DEFAULT_AD_SETTINGS.slots.in_feed, ...parsed.slots?.in_feed },
        sidebar: { ...DEFAULT_AD_SETTINGS.slots.sidebar, ...parsed.slots?.sidebar },
        footer: { ...DEFAULT_AD_SETTINGS.slots.footer, ...parsed.slots?.footer },
      },
    };
  } catch {
    return DEFAULT_AD_SETTINGS;
  }
}

export function saveLocalAdSettings(settings: SiteAdSettings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(settings));
    window.dispatchEvent(new Event("careerpath:ads-updated"));
  } catch {
    // Ignore storage errors
  }
}

export function useAdSettings() {
  return useQuery({
    queryKey: AD_SETTINGS_QUERY_KEY,
    queryFn: async (): Promise<SiteAdSettings> => {
      return getLocalAdSettings();
    },
    initialData: getLocalAdSettings(),
    staleTime: 10_000,
  });
}
