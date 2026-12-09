import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  findIndiaState,
  isReservationCategory,
  type IncomeBracket,
  type IndiaStateOrUT,
  type QuotaPreference,
  type ReservationCategory,
} from "@/data/india";
import type { Lang } from "@/data/translations";

export interface PersonalizationPrefs {
  state: string; // "all" or IndiaStateOrUT.slug
  quota: QuotaPreference;
  category: ReservationCategory;
  pwd: boolean;
  incomeBracket: IncomeBracket;
}

export const DEFAULT_PERSONALIZATION: PersonalizationPrefs = {
  state: "all",
  quota: "home-state",
  category: "general",
  pwd: false,
  incomeBracket: "all",
};

const STORAGE_KEY = "cp.personalization";
const PROMPT_DISMISSED_KEY = "cp.personalization.promptDismissed";
const LANG_SUGGEST_DISMISSED_KEY = "cp.personalization.langSuggestDismissed";

function readLocalPrefs(): PersonalizationPrefs {
  if (typeof window === "undefined") return DEFAULT_PERSONALIZATION;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSONALIZATION;
    const parsed = JSON.parse(raw) as Partial<PersonalizationPrefs>;
    const validState = parsed.state && parsed.state !== "all" ? findIndiaState(parsed.state)?.slug || "all" : "all";
    return {
      state: validState,
      quota: parsed.quota === "all-india" ? "all-india" : "home-state",
      category: isReservationCategory(parsed.category) ? parsed.category : "general",
      pwd: Boolean(parsed.pwd),
      incomeBracket: parsed.incomeBracket || "all",
    };
  } catch {
    return DEFAULT_PERSONALIZATION;
  }
}

function writeLocalPrefs(prefs: PersonalizationPrefs) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

function readStateFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const s = params.get("state");
    if (!s) return null;
    if (s.toLowerCase() === "all") return "all";
    return findIndiaState(s)?.slug ?? null;
  } catch {
    return null;
  }
}

function syncStateToUrl(stateSlug: string) {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    if (stateSlug && stateSlug !== "all") {
      url.searchParams.set("state", stateSlug);
    } else {
      url.searchParams.delete("state");
    }
    window.history.replaceState(window.history.state, "", url.toString());
  } catch {
    // Ignore URL errors
  }
}

type Ctx = {
  prefs: PersonalizationPrefs;
  selectedStateObj: IndiaStateOrUT | undefined;
  setStateSlug: (slug: string) => void;
  setQuota: (q: QuotaPreference) => void;
  setCategory: (c: ReservationCategory) => void;
  setPwd: (pwd: boolean) => void;
  setIncomeBracket: (b: IncomeBracket) => void;
  resetPrefs: () => void;
  showStatePrompt: boolean;
  dismissStatePrompt: () => void;
  suggestedLanguage: Lang | null;
  dismissLanguageSuggestion: () => void;
};

const PersonalizationCtx = createContext<Ctx | null>(null);

export function PersonalizationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { lang } = useI18n();
  const [prefs, setPrefs] = useState<PersonalizationPrefs>(DEFAULT_PERSONALIZATION);
  const [promptDismissed, setPromptDismissed] = useState(true);
  const [langSuggestDismissedFor, setLangSuggestDismissedFor] = useState<string>("");

  // Initialize from localStorage + URL query (?state=maharashtra)
  useEffect(() => {
    const local = readLocalPrefs();
    const urlState = readStateFromUrl();
    const merged: PersonalizationPrefs = {
      ...local,
      ...(urlState ? { state: urlState } : {}),
    };
    setPrefs(merged);
    if (urlState) {
      writeLocalPrefs(merged);
    } else if (merged.state !== "all") {
      syncStateToUrl(merged.state);
    }

    const dismissed = window.localStorage.getItem(PROMPT_DISMISSED_KEY) === "true";
    setPromptDismissed(dismissed || merged.state !== "all");
    setLangSuggestDismissedFor(window.localStorage.getItem(LANG_SUGGEST_DISMISSED_KEY) || "");
  }, []);

  // Load saved preferences from user profile when authenticated
  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle();
        if (error || !data || !active) return;

        const row = data as Record<string, unknown>;
        const remoteState =
          typeof row.preferred_state === "string"
            ? findIndiaState(row.preferred_state)?.slug
            : undefined;
        const urlState = readStateFromUrl();

        const next: PersonalizationPrefs = {
          state: urlState || remoteState || readLocalPrefs().state,
          quota:
            row.quota_preference === "all-india"
              ? "all-india"
              : row.quota_preference === "home-state"
                ? "home-state"
                : readLocalPrefs().quota,
          category:
            typeof row.reservation_category === "string" &&
            isReservationCategory(row.reservation_category)
              ? row.reservation_category
              : readLocalPrefs().category,
          pwd:
            typeof row.is_pwd === "boolean"
              ? row.is_pwd
              : readLocalPrefs().pwd,
          incomeBracket:
            typeof row.income_bracket === "string"
              ? (row.income_bracket as IncomeBracket)
              : readLocalPrefs().incomeBracket,
        };
        setPrefs(next);
        writeLocalPrefs(next);
        if (next.state !== "all") {
          setPromptDismissed(true);
          syncStateToUrl(next.state);
        }
      } catch {
        // Ignore if optional profile columns aren't migrated yet
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const persist = useCallback(
    (next: PersonalizationPrefs) => {
      setPrefs(next);
      writeLocalPrefs(next);
      if (user?.id) {
        void supabase
          .from("profiles")
          .update({
            preferred_state: next.state === "all" ? null : next.state,
            quota_preference: next.quota,
            reservation_category: next.category,
            is_pwd: next.pwd,
            income_bracket: next.incomeBracket,
          } as Record<string, unknown>)
          .eq("id", user.id)
          .then(() => {});
      }
    },
    [user?.id],
  );

  const setStateSlug = useCallback(
    (slug: string) => {
      const normalized = slug === "all" ? "all" : findIndiaState(slug)?.slug || "all";
      const next = { ...prefs, state: normalized };
      persist(next);
      syncStateToUrl(normalized);
      if (normalized !== "all" && typeof window !== "undefined") {
        window.localStorage.setItem(PROMPT_DISMISSED_KEY, "true");
        setPromptDismissed(true);
      }
    },
    [prefs, persist],
  );

  const setQuota = useCallback(
    (quota: QuotaPreference) => persist({ ...prefs, quota }),
    [prefs, persist],
  );

  const setCategory = useCallback(
    (category: ReservationCategory) => persist({ ...prefs, category }),
    [prefs, persist],
  );

  const setPwd = useCallback(
    (pwd: boolean) => persist({ ...prefs, pwd }),
    [prefs, persist],
  );

  const setIncomeBracket = useCallback(
    (incomeBracket: IncomeBracket) => persist({ ...prefs, incomeBracket }),
    [prefs, persist],
  );

  const resetPrefs = useCallback(() => {
    persist(DEFAULT_PERSONALIZATION);
    syncStateToUrl("all");
  }, [persist]);

  const dismissStatePrompt = useCallback(() => {
    setPromptDismissed(true);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(PROMPT_DISMISSED_KEY, "true");
    }
  }, []);

  const selectedStateObj = useMemo(
    () => findIndiaState(prefs.state),
    [prefs.state],
  );

  const suggestedLanguage = useMemo(() => {
    if (!selectedStateObj) return null;
    const target = selectedStateObj.suggestedLang;
    if (target === "en" || target === lang) return null;
    const key = `${selectedStateObj.slug}:${target}`;
    if (langSuggestDismissedFor === key) return null;
    return target;
  }, [selectedStateObj, lang, langSuggestDismissedFor]);

  const dismissLanguageSuggestion = useCallback(() => {
    if (!selectedStateObj) return;
    const key = `${selectedStateObj.slug}:${selectedStateObj.suggestedLang}`;
    setLangSuggestDismissedFor(key);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LANG_SUGGEST_DISMISSED_KEY, key);
    }
  }, [selectedStateObj]);

  const value = useMemo<Ctx>(
    () => ({
      prefs,
      selectedStateObj,
      setStateSlug,
      setQuota,
      setCategory,
      setPwd,
      setIncomeBracket,
      resetPrefs,
      showStatePrompt: !promptDismissed && prefs.state === "all",
      dismissStatePrompt,
      suggestedLanguage,
      dismissLanguageSuggestion,
    }),
    [
      prefs,
      selectedStateObj,
      setStateSlug,
      setQuota,
      setCategory,
      setPwd,
      setIncomeBracket,
      resetPrefs,
      promptDismissed,
      dismissStatePrompt,
      suggestedLanguage,
      dismissLanguageSuggestion,
    ],
  );

  return (
    <PersonalizationCtx.Provider value={value}>
      {children}
    </PersonalizationCtx.Provider>
  );
}

export function usePersonalization() {
  const ctx = useContext(PersonalizationCtx);
  if (!ctx) {
    throw new Error(
      "usePersonalization must be used inside PersonalizationProvider",
    );
  }
  return ctx;
}
