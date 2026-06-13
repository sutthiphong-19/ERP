import { computed, ref } from "vue";

import { messages, type Locale } from "@/i18n/messages";

const STORAGE_KEY = "erp-locale";
const fallbackLocale: Locale = "th";

function getInitialLocale(): Locale {
  if (typeof window === "undefined") {
    return fallbackLocale;
  }

  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved === "en" || saved === "th" ? saved : fallbackLocale;
}

export const currentLocale = ref<Locale>(getInitialLocale());

function syncLocale(nextLocale: Locale) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = nextLocale;
  }

  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, nextLocale);
  }
}

syncLocale(currentLocale.value);

function resolvePath(source: unknown, path: string) {
  return path.split(".").reduce<unknown>((accumulator, key) => {
    if (!accumulator || typeof accumulator !== "object") {
      return undefined;
    }

    return (accumulator as Record<string, unknown>)[key];
  }, source);
}

function interpolate(template: string, params?: Record<string, string | number>) {
  if (!params) {
    return template;
  }

  return Object.entries(params).reduce((result, [key, value]) => {
    return result.split(`{${key}}`).join(String(value));
  }, template);
}

export function translate(key: string, params?: Record<string, string | number>) {
  const raw =
    resolvePath(messages[currentLocale.value], key) ??
    resolvePath(messages.en, key) ??
    key;

  return typeof raw === "string" ? interpolate(raw, params) : key;
}

export function setLocale(nextLocale: Locale) {
  currentLocale.value = nextLocale;
  syncLocale(nextLocale);
}

export function useI18n() {
  return {
    locale: computed(() => currentLocale.value),
    t: translate,
    setLocale,
  };
}
