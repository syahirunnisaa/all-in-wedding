"use client";
import { createContext, useContext, useMemo } from "react";
import { translator, type T } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

const Ctx = createContext<{ locale: Locale; t: T }>({ locale: "en", t: translator("en") });

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, t: translator(locale) }), [locale]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
