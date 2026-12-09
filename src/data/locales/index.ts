import { en, type TranslationDict, type TranslationKey } from "./en";
import { hi } from "./hi";
import { mr } from "./mr";
import { ta } from "./ta";
import { te } from "./te";
import { bn } from "./bn";
import { gu } from "./gu";
import { kn } from "./kn";
import { ml } from "./ml";
import { pa } from "./pa";
import {
  LANGUAGE_META,
  SUPPORTED_LANGUAGES,
  isSupportedLang,
  type Lang,
  type LanguageMeta,
} from "./types";

/**
 * Registry of all supported UI translation dictionaries.
 * Adding a new language only requires adding a locale file in `src/data/locales/`
 * and registering it here + in `src/data/locales/types.ts`.
 * Missing keys automatically fall back to English (`en`).
 */
export const translations: Record<Lang, TranslationDict> = {
  en,
  hi,
  mr,
  ta,
  te,
  bn,
  gu,
  kn,
  ml,
  pa,
};

export {
  LANGUAGE_META,
  SUPPORTED_LANGUAGES,
  isSupportedLang,
  type Lang,
  type LanguageMeta,
  type TranslationDict,
  type TranslationKey,
};
