import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { VendorCard } from "@/components/VendorCard";
import { getCategories, getStates, listVendors } from "@/lib/data";
import { getT } from "@/lib/locale";
import type { VendorFilters } from "@/lib/types";

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const num = (v: string | string[] | undefined) => {
  const n = Number(one(v));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

function parse(sp: SP): VendorFilters {
  const sort = one(sp.sort);
  return {
    q: one(sp.q)?.slice(0, 80),
    category: one(sp.category),
    state: one(sp.state),
    min: num(sp.min),
    max: num(sp.max),
    rating: num(sp.rating),
    date: one(sp.date)?.match(/^\d{4}-\d{2}-\d{2}$/) ? one(sp.date) : undefined,
    sort: (["rating", "price_asc", "price_desc"].includes(sort ?? "") ? sort : "recommended") as VendorFilters["sort"],
  };
}

export async function generateMetadata({ searchParams }: PageProps<"/vendors">): Promise<Metadata> {
  const f = parse(await searchParams);
  const cats = await getCategories();
  const states = await getStates();
  const cat = cats.find((c) => c.slug === f.category)?.name_en;
  const st = states.find((s) => s.code === f.state)?.name;
  const title = [cat ?? "Wedding vendors", st ? `in ${st}` : "in Malaysia"].join(" ");
  return { title, description: `Compare ${title.toLowerCase()}: packages in RM, reviews and availability.`, alternates: { canonical: "/vendors" } };
}

export default async function VendorsPage({ searchParams }: PageProps<"/vendors">) {
  const sp = await searchParams;
  const f = parse(sp);
  const { locale, t } = await getT();
  const [categories, states, vendors] = await Promise.all([getCategories(), getStates(), listVendors(f)]);
  const activeCat = categories.find((c) => c.slug === f.category);

  const sortHref = (sort: string) => {
    const p = new URLSearchParams();
    Object.entries({ ...f, sort }).forEach(([k, v]) => v && p.set(k, String(v)));
    return `/vendors?${p}`;
  };

  const filters = (
    <form action="/vendors" method="get" className="flex flex-col gap-6">
      <input type="hidden" name="sort" value={f.sort} />
      <label className="label">
        <span className="sr-only">{t("dir.search")}</span>
        <span className="relative">
          <Icon name="search" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-taupe" />
          <input name="q" defaultValue={f.q} placeholder={t("dir.search")} className="field pl-11" />
        </span>
      </label>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">{t("dir.category")}</legend>
        <label className="flex min-h-9 items-center gap-3 text-[15px]">
          <input type="radio" name="category" value="" defaultChecked={!f.category} className="size-4 accent-[#2B2624]" />
          {t("dir.any")}
        </label>
        {categories.map((c) => (
          <label key={c.slug} className="flex min-h-9 items-center gap-3 text-[15px]">
            <input type="radio" name="category" value={c.slug} defaultChecked={f.category === c.slug} className="size-4 accent-[#2B2624]" />
            {locale === "ms" ? c.name_ms : c.name_en}
          </label>
        ))}
      </fieldset>
      <label className="label">
        {t("dir.state")}
        <select name="state" defaultValue={f.state ?? ""} className="field">
          <option value="">{t("search.anyState")}</option>
          {states.map((s) => (
            <option key={s.code} value={s.code}>{s.name}</option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t("dir.price")}</legend>
        <div className="grid grid-cols-2 gap-3">
          <label className="label font-normal text-taupe">
            {t("dir.min")}
            <input type="number" inputMode="numeric" min={0} step={100} name="min" defaultValue={f.min} className="field" />
          </label>
          <label className="label font-normal text-taupe">
            {t("dir.max")}
            <input type="number" inputMode="numeric" min={0} step={100} name="max" defaultValue={f.max} className="field" />
          </label>
        </div>
      </fieldset>
      <label className="label">
        {t("dir.rating")}
        <select name="rating" defaultValue={f.rating ? String(f.rating) : ""} className="field">
          <option value="">{t("dir.any")}</option>
          <option value="4">4★ +</option>
          <option value="4.5">4.5★ +</option>
        </select>
      </label>
      <label className="label">
        {t("search.date")}
        <input type="date" name="date" defaultValue={f.date} className="field" />
      </label>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn btn-primary flex-1">{t("dir.apply")}</button>
        <Link href="/vendors" className="btn btn-outline">{t("dir.clear")}</Link>
      </div>
    </form>
  );

  return (
    <div className="container-page py-10">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-taupe">
        <Link href="/" className="hover:text-gold">Home</Link> / <span>{t("nav.vendors")}</span>
      </nav>
      <h1 className="text-[clamp(34px,5vw,52px)] leading-[1.05]">
        {activeCat ? (locale === "ms" ? activeCat.name_ms : activeCat.name_en) : t("dir.title")}
      </h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside>
          <details className="card p-5 lg:hidden">
            <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-medium">
              <Icon name="list" /> {t("dir.filters")}
            </summary>
            <div className="mt-5">{filters}</div>
          </details>
          <div className="card sticky top-24 hidden p-6 lg:block">{filters}</div>
        </aside>

        <section aria-live="polite">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-taupe">
              <strong className="text-ink">{vendors.length}</strong> {t("dir.results")}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-sm" role="group" aria-label={t("dir.sort")}>
              <span className="text-taupe">{t("dir.sort")}:</span>
              {(["recommended", "rating", "price_asc", "price_desc"] as const).map((s) => (
                <Link
                  key={s}
                  href={sortHref(s)}
                  aria-current={f.sort === s ? "true" : undefined}
                  className={`chip ${f.sort === s ? "bg-ink text-ivory" : "bg-blush/60 hover:bg-blush"}`}
                >
                  {t(`dir.sort.${s}`)}
                </Link>
              ))}
            </div>
          </div>
          {vendors.length ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {vendors.map((v) => (
                <VendorCard key={v.id} vendor={v} locale={locale} t={t} />
              ))}
            </div>
          ) : (
            <div className="card flex flex-col items-center gap-3 p-12 text-center">
              <Icon name="search" size={32} className="text-champagne" />
              <p className="font-serif text-2xl">{t("dir.empty")}</p>
              <p className="text-taupe">{t("dir.emptyHint")}</p>
              <Link href="/vendors" className="btn btn-outline mt-2">{t("dir.clear")}</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
