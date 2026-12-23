import type { Locale } from "date-fns";
import { de, enUS, es, fr, hi, ja, ko, pt, vi, zhCN } from "date-fns/locale";

export const SUPPORTED_LANGUAGES = [
  { code: "en", nativeName: "English", englishName: "English", dateLocale: enUS },
  { code: "vi", nativeName: "Tiếng Việt", englishName: "Vietnamese", dateLocale: vi },
  { code: "zh-CN", nativeName: "简体中文", englishName: "Chinese (Simplified)", dateLocale: zhCN },
  { code: "es", nativeName: "Español", englishName: "Spanish", dateLocale: es },
  { code: "fr", nativeName: "Français", englishName: "French", dateLocale: fr },
  { code: "de", nativeName: "Deutsch", englishName: "German", dateLocale: de },
  { code: "ja", nativeName: "日本語", englishName: "Japanese", dateLocale: ja },
  { code: "ko", nativeName: "한국어", englishName: "Korean", dateLocale: ko },
  { code: "pt", nativeName: "Português", englishName: "Portuguese", dateLocale: pt },
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi", dateLocale: hi },
] as const satisfies ReadonlyArray<{
  code: string;
  nativeName: string;
  englishName: string;
  dateLocale: Locale;
}>;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]["code"];

export const LANGUAGE_CODES: LanguageCode[] = SUPPORTED_LANGUAGES.map(
  (language) => language.code,
);

export const DEFAULT_LANGUAGE: LanguageCode = "en";

export const NAMESPACES = [
  "common",
  "planets",
  "missions",
  "universe",
  "facts",
] as const;

export type Namespace = (typeof NAMESPACES)[number];

export const LANGUAGE_STORAGE_KEY = "space-explorer.language";

export function isLanguageCode(value: string): value is LanguageCode {
  return LANGUAGE_CODES.some((code) => code === value);
}

export function getLanguage(code: string) {
  return (
    SUPPORTED_LANGUAGES.find((language) => language.code === code) ??
    SUPPORTED_LANGUAGES[0]
  );
}
