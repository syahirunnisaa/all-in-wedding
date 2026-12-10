import type { T } from "@/lib/i18n";
import type { Category, Locale, State } from "@/lib/types";
import { Photo } from "./Photo";
import { SearchBar } from "./SearchBar";

/**
 * Home hero. Three designs from the design canvas; pick one with HERO_VARIANT.
 * A = full-bleed photo, B = split with arches (default), C = editorial type.
 */
export const HERO_VARIANT: "A" | "B" | "C" = "B";

type Props = { categories: Category[]; states: State[]; locale: Locale; t: T };

export function Hero(props: Props) {
  if (HERO_VARIANT === "A") return <HeroA {...props} />;
  if (HERO_VARIANT === "C") return <HeroC {...props} />;
  return <HeroB {...props} />;
}

function HeroB({ categories, states, locale, t }: Props) {
  return (
    <section className="container-page grid items-center gap-12 pb-16 pt-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:pt-14">
      <div className="flex animate-fade-up flex-col gap-6">
        <p className="eyebrow">{t("hero.eyebrow")}</p>
        <h1 className="text-[clamp(40px,6vw,64px)] leading-[1.05]">
          {t("hero.title1")} <em className="text-gold">{t("hero.title2")}</em>
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-taupe">{t("hero.body")}</p>
        <div className="max-w-xl">
          <SearchBar categories={categories} states={states} locale={locale} t={t} />
        </div>
      </div>
      <div className="relative mx-auto h-[420px] w-full max-w-[560px] sm:h-[560px]" aria-hidden>
        <div className="absolute right-0 top-0 h-[92%] w-[62%] translate-x-3 -translate-y-3 rounded-t-full rounded-b-[28px] border border-champagne bg-champagne-soft" />
        <Photo alt="" tone="blush" className="absolute right-0 top-0 h-[92%] w-[62%] rounded-t-full rounded-b-[28px]" />
        <Photo alt="" tone="sage" className="absolute bottom-0 left-0 h-[58%] w-[44%] rounded-t-full rounded-b-[24px] border-[6px] border-ivory" />
        <div className="card absolute left-[24%] top-[10%] flex flex-col gap-1 px-5 py-4">
          <span className="text-[13px] text-taupe">{t("hero.checklist")}</span>
          <span className="font-serif text-xl">32 / 48 {t("hero.done")}</span>
          <span className="mt-1 h-1.5 w-40 rounded-full bg-blush">
            <span className="block h-1.5 w-2/3 rounded-full bg-sage" />
          </span>
        </div>
      </div>
    </section>
  );
}

function HeroA({ categories, states, locale, t }: Props) {
  return (
    <section className="relative isolate overflow-hidden text-ivory">
      <Photo alt="" tone="dusk" className="absolute inset-0 -z-20" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/55 via-ink/15 to-ink/70" />
      <div className="container-page flex min-h-[640px] flex-col items-center justify-center gap-6 py-24 text-center">
        <p className="text-[15px] text-champagne-soft">{t("hero.eyebrow")}</p>
        <h1 className="max-w-4xl text-[clamp(40px,6.5vw,72px)] leading-[1.05]">
          {t("hero.title1")} <em>{t("hero.title2")}</em>
        </h1>
        <p className="max-w-2xl text-lg text-ivory/90">{t("hero.body")}</p>
        <div className="mt-4 w-full max-w-5xl text-left">
          <SearchBar categories={categories} states={states} locale={locale} t={t} layout="bar" />
        </div>
      </div>
    </section>
  );
}

function HeroC({ categories, states, locale, t }: Props) {
  const strip = ["venues", "bridal", "photography", "catering", "decor"];
  const tones = ["blush", "champagne", "sage", "champagne", "blush"] as const;
  return (
    <section className="bg-cream">
      <div className="container-page flex flex-col items-center gap-6 pb-10 pt-16 text-center">
        <h1 className="max-w-5xl text-[clamp(40px,6.5vw,76px)] leading-[1.04]">
          {t("hero.title1")} <em className="text-gold">{t("hero.title2")}</em>
        </h1>
        <p className="max-w-2xl text-lg text-taupe">{t("hero.body")}</p>
        <div className="w-full max-w-5xl text-left">
          <SearchBar categories={categories} states={states} locale={locale} t={t} layout="bar" />
        </div>
      </div>
      <div className="container-page grid grid-cols-2 items-end gap-4 pb-14 sm:grid-cols-5">
        {strip.map((slug, i) => {
          const c = categories.find((x) => x.slug === slug);
          return (
            <Photo
              key={slug}
              alt=""
              tone={tones[i]}
              label={c ? (locale === "ms" ? c.name_ms : c.name_en) : slug}
              className={`rounded-[22px] ${i === 2 ? "h-80 rounded-t-full" : i % 2 ? "h-72" : "h-56"} ${i > 1 ? "hidden sm:block" : ""}`}
            />
          );
        })}
      </div>
    </section>
  );
}
