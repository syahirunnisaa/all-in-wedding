import Link from "next/link";
import { CATEGORIES, STATES } from "@/lib/sample-data";
import { formatRM } from "@/lib/format";
import type { T } from "@/lib/i18n";
import type { Locale, Vendor } from "@/lib/types";
import { Photo } from "./Photo";
import { SaveButton } from "./SaveButton";
import { RatingBadge } from "./Stars";

export function VendorCard({ vendor, locale, t }: { vendor: Vendor; locale: Locale; t: T }) {
  const cat = CATEGORIES.find((c) => c.slug === vendor.category_slug);
  const state = STATES.find((s) => s.code === vendor.state_code)?.name ?? vendor.state_code;
  const perPax = vendor.price_from < 100;
  return (
    <article className="group card relative flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
      <div className="relative">
        <Photo
          src={vendor.cover_url}
          alt={vendor.business_name}
          tone={vendor.tone}
          className="aspect-[4/3] transition duration-500 group-hover:scale-[1.03]"
        />
        <SaveButton slug={vendor.slug} className="absolute right-3 top-3 z-10" />
        {vendor.is_featured && (
          <span className="chip absolute left-3 top-3 bg-champagne-soft text-xs font-medium text-gold">Featured</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-taupe">
          <span>
            {cat ? (locale === "ms" ? cat.name_ms : cat.name_en) : ""} · {state}
          </span>
          {vendor.review_count ? (
            <RatingBadge rating={vendor.rating_avg} count={vendor.review_count} label={t("card.reviews")} />
          ) : (
            <span className="chip bg-sage-soft px-2 py-0.5 text-xs text-sage-deep">{t("card.new")}</span>
          )}
        </div>
        <h3 className="text-[22px] leading-tight">
          <Link href={`/vendors/${vendor.slug}`} className="after:absolute after:inset-0 hover:text-gold">
            {vendor.business_name}
          </Link>
        </h3>
        <p className="line-clamp-2 text-[15px] text-taupe">{vendor.tagline}</p>
        <p className="mt-auto pt-2 text-[15px] text-taupe">
          {t("card.from")} <strong className="text-ink">{formatRM(vendor.price_from)}</strong>
          {perPax ? " / pax" : ""}
        </p>
      </div>
    </article>
  );
}
