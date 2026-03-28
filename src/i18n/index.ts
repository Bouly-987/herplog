"use client";

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import en from "./en";
import fr from "./fr";
import type { Translations } from "./en";
import React from "react";

export type Locale = "en" | "fr";

const translations: Record<Locale, Translations> = { en, fr };

interface I18nContextType {
  locale: Locale;
  t: Translations;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nContextType>({
  locale: "en",
  t: en,
  setLocale: () => {},
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("herplog-locale");
      if (saved === "fr" || saved === "en") return saved;
      return navigator.language.startsWith("fr") ? "fr" : "en";
    }
    return "en";
  });

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    if (typeof window !== "undefined") {
      localStorage.setItem("herplog-locale", newLocale);
    }
  }, []);

  const t = translations[locale];

  return React.createElement(
    I18nContext.Provider,
    { value: { locale, t, setLocale } },
    children
  );
}

export function useI18n() {
  return useContext(I18nContext);
}

export { en, fr };
export type { Translations };
