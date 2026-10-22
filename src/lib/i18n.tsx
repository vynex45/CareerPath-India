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
  const stored = window.localStorage.getItem(LANG_KEY) as Lang | null;
  if (stored === "en" || stored === "hi" || stored === "mr") return stored;
  const nav = (window.navigator.language || "en").toLowerCase();
  if (nav.startsWith("mr")) return "mr";
  if (nav.startsWith("hi")) return "hi";
  return "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    setLangState(detectInitial());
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
      t: (key) => translations[lang][key] ?? translations.en[key] ?? key,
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

export function localized<T extends { en: string; hi: string; mr: string }>(
  obj: T,
  lang: Lang,
): string {
  return obj[lang] ?? obj.en;
}
