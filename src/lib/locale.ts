import "server-only";
import { cookies } from "next/headers";
import { translator } from "./i18n";
import type { Locale } from "./types";

export const LOCALE_COOKIE = "locale";

export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return value === "ms" ? "ms" : "en";
}

export async function getT() {
  const locale = await getLocale();
  return { locale, t: translator(locale) };
}
