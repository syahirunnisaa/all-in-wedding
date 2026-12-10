"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { setLocale } from "@/app/actions";
import { cn } from "@/lib/format";
import { Icon } from "./Icon";
import { useI18n } from "./LocaleProvider";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("font-serif text-[26px] italic leading-none text-gold", className)} aria-label="All-in Wedding home">
      All-in Wedding
    </Link>
  );
}

export function LocaleToggle() {
  const { locale } = useI18n();
  const [pending, start] = useTransition();
  return (
    <div className="flex items-center rounded-full border border-line p-1 text-sm" role="group" aria-label="Language">
      {(["ms", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          disabled={pending}
          aria-pressed={locale === l}
          onClick={() => start(() => setLocale(l))}
          className={cn("min-h-8 rounded-full px-3 font-medium", locale === l ? "bg-ink text-ivory" : "text-taupe hover:text-ink")}
        >
          {l === "ms" ? "BM" : "EN"}
        </button>
      ))}
    </div>
  );
}

export function Header() {
  const { t } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    { href: "/vendors", label: t("nav.vendors") },
    { href: "/inspiration", label: t("nav.inspiration") },
    { href: "/planner", label: t("nav.planner") },
    { href: "/blog", label: t("nav.tips") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ivory/90 backdrop-blur">
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-7 text-[15px] lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn("hover:text-gold", pathname.startsWith(l.href) && "text-gold underline decoration-champagne underline-offset-8")}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <LocaleToggle />
          <Link href="/login" className="btn btn-sm hover:text-gold">{t("nav.signin")}</Link>
          <Link href="/vendor/register" className="btn btn-primary btn-sm">{t("nav.list")}</Link>
        </div>
        <button
          type="button"
          className="grid size-11 place-items-center rounded-full lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={t("nav.menu")}
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? "close" : "menu"} size={24} />
        </button>
      </div>
      {open && (
        <div id="mobile-nav" className="border-t border-line bg-ivory lg:hidden">
          <nav className="container-page flex flex-col gap-1 py-4" aria-label="Mobile">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-xl px-2 py-3 text-lg hover:bg-blush/50">
                {l.label}
              </Link>
            ))}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <LocaleToggle />
              <Link href="/login" onClick={() => setOpen(false)} className="btn btn-outline btn-sm">{t("nav.signin")}</Link>
              <Link href="/vendor/register" onClick={() => setOpen(false)} className="btn btn-primary btn-sm">{t("nav.list")}</Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
