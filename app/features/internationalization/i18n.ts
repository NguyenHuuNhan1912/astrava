import i18n, { type BackendModule, type ReadCallback } from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import {
  DEFAULT_LANGUAGE,
  LANGUAGE_CODES,
  LANGUAGE_STORAGE_KEY,
} from "./config";

/**
 * Minimal fetch backend: loads /locales/{lng}/{ns}.json from the static host.
 * Avoids an extra dependency while keeping translations lazily loaded per namespace.
 */
const staticFileBackend: BackendModule = {
  type: "backend",
  callbackApi: true,
  init() {},
  read(language: string, namespace: string, callback: ReadCallback) {
    const url = `${import.meta.env.BASE_URL}locales/${language}/${namespace}.json`;
    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load ${url} (${response.status})`);
        }
        return response.json();
      })
      .then((data: Record<string, unknown>) => callback(null, data))
      .catch((error: unknown) =>
        callback(error instanceof Error ? error : String(error), false),
      );
  },
};

let initialization: Promise<void> | null = null;

function syncDocumentLanguage(language: string) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = language;
  }
}

export function initI18n(): Promise<void> {
  if (initialization) return initialization;
  initialization = i18n
    .use(staticFileBackend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      supportedLngs: LANGUAGE_CODES,
      fallbackLng: DEFAULT_LANGUAGE,
      load: "currentOnly",
      ns: ["common"],
      defaultNS: "common",
      fallbackNS: "common",
      interpolation: { escapeValue: false },
      returnEmptyString: false,
      detection: {
        order: ["localStorage", "navigator", "htmlTag"],
        lookupLocalStorage: LANGUAGE_STORAGE_KEY,
        caches: ["localStorage"],
      },
      react: { useSuspense: true },
    })
    .then(() => {
      syncDocumentLanguage(i18n.resolvedLanguage ?? DEFAULT_LANGUAGE);
      i18n.on("languageChanged", syncDocumentLanguage);
    });
  return initialization;
}

export { i18n };
