import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  translations,
  isSupportedLang,
  type Lang,
  type TranslationKey,
} from "@/data/translations";

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TranslationKey) => string;
};

const I18nContext = createContext<Ctx | null>(null);

const LANG_KEY = "cp.lang";

function detectInitial(): Lang {
  if (typeof window === "undefined") return "en";
  const stored = window.localStorage.getItem(LANG_KEY);
  if (isSupportedLang(stored)) return stored;
  const nav = (window.navigator.language || "en").toLowerCase().split("-")[0];
  if (isSupportedLang(nav)) return nav;
  return "en";
}

export function translateKey(lang: Lang, key: TranslationKey): string {
  const dict = translations[lang];
  return dict?.[key] ?? translations.en[key] ?? key;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const initial = detectInitial();
    setLangState(initial);
    if (typeof document !== "undefined") {
      document.documentElement.lang = initial;
    }
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") window.localStorage.setItem(LANG_KEY, l);
    if (typeof document !== "undefined") document.documentElement.lang = l;
  };

  const value = useMemo<Ctx>(
    () => ({
      lang,
      setLang,
      t: (key) => translateKey(lang, key),
    }),
    [lang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be inside I18nProvider");
  return ctx;
}

export function localized<
  T extends { en: string; hi?: string; mr?: string } & Partial<
    Record<Lang, string>
  >,
>(obj: T, lang: Lang): string {
  return obj[lang] || obj.en;
}
