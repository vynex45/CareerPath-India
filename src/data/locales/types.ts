export type Lang =
  | "en"
  | "hi"
  | "mr"
  | "ta"
  | "te"
  | "bn"
  | "gu"
  | "kn"
  | "ml"
  | "pa";

export interface LanguageMeta {
  code: Lang;
  nativeName: string;
  englishName: string;
  scriptFontClass: string;
}

export const LANGUAGE_META: Record<Lang, LanguageMeta> = {
  en: {
    code: "en",
    nativeName: "English",
    englishName: "English",
    scriptFontClass: "font-sans",
  },
  hi: {
    code: "hi",
    nativeName: "हिन्दी",
    englishName: "Hindi",
    scriptFontClass: "font-sans",
  },
  mr: {
    code: "mr",
    nativeName: "मराठी",
    englishName: "Marathi",
    scriptFontClass: "font-sans",
  },
  ta: {
    code: "ta",
    nativeName: "தமிழ்",
    englishName: "Tamil",
    scriptFontClass: "font-sans",
  },
  te: {
    code: "te",
    nativeName: "తెలుగు",
    englishName: "Telugu",
    scriptFontClass: "font-sans",
  },
  bn: {
    code: "bn",
    nativeName: "বাংলা",
    englishName: "Bengali",
    scriptFontClass: "font-sans",
  },
  gu: {
    code: "gu",
    nativeName: "ગુજરાતી",
    englishName: "Gujarati",
    scriptFontClass: "font-sans",
  },
  kn: {
    code: "kn",
    nativeName: "ಕನ್ನಡ",
    englishName: "Kannada",
    scriptFontClass: "font-sans",
  },
  ml: {
    code: "ml",
    nativeName: "മലയാളം",
    englishName: "Malayalam",
    scriptFontClass: "font-sans",
  },
  pa: {
    code: "pa",
    nativeName: "ਪੰਜਾਬੀ",
    englishName: "Punjabi",
    scriptFontClass: "font-sans",
  },
};

export const SUPPORTED_LANGUAGES: LanguageMeta[] = Object.values(LANGUAGE_META);

export function isSupportedLang(value: string | null | undefined): value is Lang {
  return Boolean(value && value in LANGUAGE_META);
}
