import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Icon } from "@/components/Icon";
import { Photo } from "@/components/Photo";
import { SectionHeading } from "@/components/SectionHeading";
import { VendorCard } from "@/components/VendorCard";
import { getCategories, getFeaturedVendors, getPosts, getRealWeddings, getStates } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getT } from "@/lib/locale";
import { STATES } from "@/lib/sample-data";

export default async function HomePage() {
  const { locale, t } = await getT();
  const [categories, states, featured, weddings, posts] = await Promise.all([
    getCategories(),
    getStates(),
    getFeaturedVendors(6),
    getRealWeddings(),
    getPosts(),
  ]);

  return (
    <>
      <Hero categories={categories} states={states} locale={locale} t={t} />

      {/* Categories */}
      <section className="container-page py-16" aria-labelledby="cat-h">
        <div id="cat-h">
          <SectionHeading title={t("home.categories")} sub={t("home.categoriesSub")} />
        </div>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c, i) => (
            <li key={c.slug}>
              <Link
                href={`/vendors?category=${c.slug}`}
                className={`group flex h-full flex-col gap-4 rounded-[22px] p-5 transition hover:-translate-y-1 hover:shadow-[var(--shadow-soft)] ${
                  ["bg-blush/60", "bg-champagne-soft", "bg-sage-soft"][i % 3]
                }`}
              >
                <span className="grid size-12 place-items-center rounded-full bg-white text-gold transition group-hover:bg-ink group-hover:text-ivory">
                  <Icon name={c.icon} size={22} />
                </span>
                <span className="font-serif text-lg leading-tight">{locale === "ms" ? c.name_ms : c.name_en}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured vendors */}
      <section className="container-page py-16">
        <SectionHeading title={t("home.featured")} sub={t("home.featuredSub")} href="/vendors" cta={t("home.viewAll")} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((v) => (
            <VendorCard key={v.id} vendor={v} locale={locale} t={t} />
          ))}
        </div>
      </section>

      {/* Planner promo */}
      <section className="my-12 bg-sage-soft">
        <div className="container-page grid items-center gap-10 py-16 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <h2 className="text-[clamp(30px,4vw,42px)] leading-[1.1]">{t("home.plannerTitle")}</h2>
            <p className="max-w-lg text-[17px] text-taupe">{t("home.plannerBody")}</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/planner" className="btn btn-primary">{t("home.plannerCta")}</Link>
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-4">
            {[
              { icon: "planner", label: "Checklist & timeline", href: "/planner/checklist" },
              { icon: "wallet", label: "Budget tracker (RM)", href: "/planner/budget" },
              { icon: "users", label: "Guest list & RSVP", href: "/planner/guests" },
              { icon: "heart", label: "Saved vendors", href: "/planner/saved" },
            ].map((f) => (
              <li key={f.href}>
                <Link href={f.href} className="card flex h-full flex-col gap-3 p-5 transition hover:-translate-y-1">
                  <Icon name={f.icon as "planner"} size={24} className="text-sage-deep" />
                  <span className="font-medium">{f.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Real weddings */}
      <section className="container-page py-16">
        <SectionHeading title={t("home.inspiration")} sub={t("home.inspirationSub")} href="/inspiration" cta={t("nav.inspiration")} />
        <div className="grid gap-6 md:grid-cols-3">
          {weddings.map((w, i) => (
            <Link key={w.slug} href={`/inspiration/${w.slug}`} className="group flex flex-col gap-4">
              <Photo
                alt={w.title}
                tone={w.tone}
                className={`h-80 transition duration-500 group-hover:scale-[1.02] ${i === 1 ? "rounded-t-full rounded-b-[22px]" : "rounded-[22px]"}`}
              />
              <div>
                <p className="text-sm text-taupe">
                  {STATES.find((s) => s.code === w.state_code)?.name} · {formatDate(w.wedding_date, locale, { month: "long", year: "numeric" })}
                </p>
                <h3 className="mt-1 text-2xl group-hover:text-gold">{w.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Tips */}
      <section className="container-page py-16">
        <SectionHeading title={t("home.tips")} href="/blog" cta={t("nav.tips")} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.slice(0, 3).map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="card group flex flex-col overflow-hidden">
              <Photo alt="" tone={p.tone} className="aspect-[16/9]" />
              <div className="flex flex-col gap-2 p-5">
                <span className="text-sm text-gold">{p.topic}</span>
                <h3 className="text-xl leading-snug group-hover:text-gold">{locale === "ms" ? p.title_ms : p.title_en}</h3>
                <p className="text-[15px] text-taupe">{locale === "ms" ? p.excerpt_ms : p.excerpt_en}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Vendor CTA */}
      <section className="container-page py-8">
        <div className="relative overflow-hidden rounded-[28px] bg-ink px-8 py-14 text-ivory sm:px-14">
          <div className="max-w-2xl">
            <h2 className="text-[clamp(30px,4vw,42px)] leading-[1.1]">{t("home.vendorTitle")}</h2>
            <p className="mt-3 text-[17px] text-ivory/80">{t("home.vendorBody")}</p>
            <Link href="/vendor/register" className="btn mt-6 bg-champagne text-ink hover:bg-champagne-soft">
              {t("home.vendorCta")}
            </Link>
          </div>
          <div className="pointer-events-none absolute -right-16 -top-10 hidden h-[130%] w-80 rounded-t-full border border-champagne/50 md:block" />
          <div className="pointer-events-none absolute -right-4 top-6 hidden h-[120%] w-64 rounded-t-full border border-champagne/30 md:block" />
        </div>
      </section>
    </>
  );
}
