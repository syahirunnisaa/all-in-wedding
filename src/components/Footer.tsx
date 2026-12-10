import Link from "next/link";
import { CATEGORIES } from "@/lib/sample-data";
import { getT } from "@/lib/locale";

export async function Footer() {
  const { locale, t } = await getT();
  return (
    <footer className="mt-24 bg-ink text-ivory/90">
      <div className="container-page grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-3">
          <span className="font-serif text-[26px] italic text-champagne">All-in Wedding</span>
          <p className="max-w-xs text-sm text-ivory/70">{t("footer.tagline")}</p>
        </div>
        <div>
          <h2 className="mb-4 font-sans text-sm font-semibold text-ivory">{t("nav.vendors")}</h2>
          <ul className="grid gap-2 text-sm">
            {CATEGORIES.slice(0, 6).map((c) => (
              <li key={c.slug}>
                <Link className="text-ivory/70 hover:text-champagne" href={`/vendors?category=${c.slug}`}>
                  {locale === "ms" ? c.name_ms : c.name_en}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-4 font-sans text-sm font-semibold text-ivory">{t("footer.couples")}</h2>
          <ul className="grid gap-2 text-sm">
            <li><Link className="text-ivory/70 hover:text-champagne" href="/planner">{t("nav.planner")}</Link></li>
            <li><Link className="text-ivory/70 hover:text-champagne" href="/inspiration">{t("nav.inspiration")}</Link></li>
            <li><Link className="text-ivory/70 hover:text-champagne" href="/blog">{t("nav.tips")}</Link></li>
            <li><Link className="text-ivory/70 hover:text-champagne" href="/register">{t("home.plannerCta")}</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 font-sans text-sm font-semibold text-ivory">{t("footer.vendors")}</h2>
          <ul className="grid gap-2 text-sm">
            <li><Link className="text-ivory/70 hover:text-champagne" href="/vendor/register">{t("nav.list")}</Link></li>
            <li><Link className="text-ivory/70 hover:text-champagne" href="/vendor/dashboard">Vendor dashboard</Link></li>
            <li><Link className="text-ivory/70 hover:text-champagne" href="/login">{t("nav.signin")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-6 text-xs text-ivory/60">
          © {new Date().getFullYear()} {t("footer.company")}. {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
}
