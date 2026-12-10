import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AvailabilityCalendar } from "@/components/AvailabilityCalendar";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Gallery } from "@/components/Gallery";
import { Icon } from "@/components/Icon";
import { Photo } from "@/components/Photo";
import { SaveButton } from "@/components/SaveButton";
import { RatingBadge, Stars } from "@/components/Stars";
import { getAvailability, getPackages, getReviews, getVendorBySlug } from "@/lib/data";
import { formatDate, formatRM, unitLabel } from "@/lib/format";
import { getT } from "@/lib/locale";
import { CATEGORIES, STATES } from "@/lib/sample-data";

export async function generateMetadata({ params }: PageProps<"/vendors/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const v = await getVendorBySlug(slug);
  if (!v) return { title: "Vendor not found" };
  const state = STATES.find((s) => s.code === v.state_code)?.name;
  return {
    title: `${v.business_name}, ${state}`,
    description: `${v.tagline}. Packages from ${formatRM(v.price_from)}. ${v.description_en.slice(0, 120)}`,
    alternates: { canonical: `/vendors/${v.slug}` },
    openGraph: { title: v.business_name, description: v.tagline, images: v.cover_url ? [v.cover_url] : undefined },
  };
}

function monthKeys(n: number) {
  const d = new Date();
  return Array.from({ length: n }, (_, i) => {
    const x = new Date(d.getFullYear(), d.getMonth() + i, 1);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`;
  });
}

export default async function VendorProfile({ params }: PageProps<"/vendors/[slug]">) {
  const { slug } = await params;
  const vendor = await getVendorBySlug(slug);
  if (!vendor) notFound();
  const { locale, t } = await getT();
  const keys = monthKeys(6);
  const [packages, reviews, ...avail] = await Promise.all([
    getPackages(vendor.id),
    getReviews(vendor.id),
    ...keys.map((k) => getAvailability(vendor.id, k)),
  ]);
  const cat = CATEGORIES.find((c) => c.slug === vendor.category_slug);
  const state = STATES.find((s) => s.code === vendor.state_code)?.name ?? vendor.state_code;
  const waText = encodeURIComponent(
    locale === "ms"
      ? `Salam ${vendor.business_name}, saya jumpa anda di All-in Wedding dan ingin bertanya tentang pakej anda.`
      : `Hi ${vendor.business_name}, I found you on All-in Wedding and would like to ask about your packages.`,
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: vendor.business_name,
    description: vendor.description_en,
    address: { "@type": "PostalAddress", addressLocality: vendor.city, addressRegion: state, addressCountry: "MY" },
    priceRange: `RM${vendor.price_from}-RM${vendor.price_to}`,
    ...(vendor.review_count
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: vendor.rating_avg, reviewCount: vendor.review_count } }
      : {}),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <div className="container-page pt-8">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-taupe">
          <Link href="/" className="hover:text-gold">Home</Link> /{" "}
          <Link href="/vendors" className="hover:text-gold">{t("nav.vendors")}</Link> /{" "}
          <Link href={`/vendors?category=${vendor.category_slug}`} className="hover:text-gold">
            {cat ? (locale === "ms" ? cat.name_ms : cat.name_en) : ""}
          </Link>
        </nav>
        <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Photo src={vendor.cover_url} alt={vendor.business_name} tone={vendor.tone} priority className="aspect-[16/10] rounded-[26px] md:aspect-auto md:h-[440px]" />
          <div className="hidden grid-rows-2 gap-4 md:grid">
            <Photo alt="" tone={vendor.photos[1]?.tone ?? "sage"} src={vendor.photos[1]?.url} className="rounded-[26px]" />
            <Photo alt="" tone={vendor.photos[2]?.tone ?? "champagne"} src={vendor.photos[2]?.url} className="rounded-[26px]" />
          </div>
        </div>
      </div>

      <div className="container-page mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-14">
          <header className="flex flex-col gap-3">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-taupe">
              <span className="chip bg-blush/70">{cat ? (locale === "ms" ? cat.name_ms : cat.name_en) : ""}</span>
              <span className="inline-flex items-center gap-1"><Icon name="pin" size={16} /> {vendor.city}, {state}</span>
              <RatingBadge rating={vendor.rating_avg} count={vendor.review_count} label={t("card.reviews")} />
            </p>
            <h1 className="text-[clamp(34px,5vw,52px)] leading-[1.05]">{vendor.business_name}</h1>
            <p className="text-lg text-taupe">{vendor.tagline}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <SaveButton slug={vendor.slug} withLabel />
              {vendor.capacity_max && (
                <span className="chip bg-sage-soft text-sage-deep"><Icon name="users" size={16} /> {t("profile.capacity", { n: vendor.capacity_max })}</span>
              )}
            </div>
          </header>

          <section aria-labelledby="about">
            <h2 id="about" className="mb-4 text-3xl">{t("profile.about")}</h2>
            <p className="max-w-[68ch] text-[17px] leading-relaxed text-ink/85">
              {locale === "ms" ? vendor.description_ms : vendor.description_en}
            </p>
          </section>

          <section aria-labelledby="gallery">
            <h2 id="gallery" className="mb-4 text-3xl">{t("profile.gallery")}</h2>
            <Gallery photos={vendor.photos} name={vendor.business_name} />
          </section>

          <section aria-labelledby="packages">
            <h2 id="packages" className="mb-4 text-3xl">{t("profile.packages")}</h2>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {packages.map((p, i) => (
                <div key={p.id} className={`card flex flex-col gap-3 p-6 ${i === 1 ? "ring-1 ring-champagne" : ""}`}>
                  <h3 className="text-2xl">{p.name}</h3>
                  <p className="text-[15px] text-taupe">{p.description}</p>
                  <p>
                    <span className="font-serif text-3xl">{formatRM(p.price)}</span>{" "}
                    <span className="text-sm text-taupe">{unitLabel(p.unit, locale)}</span>
                  </p>
                  <ul className="flex flex-col gap-2 text-[15px]">
                    {p.inclusions.map((inc) => (
                      <li key={inc} className="flex gap-2"><Icon name="check" size={18} className="mt-0.5 shrink-0 text-sage-deep" /> {inc}</li>
                    ))}
                  </ul>
                  <a href="#enquire" className="btn btn-outline mt-auto">{t("profile.choose")}</a>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="availability">
            <h2 id="availability" className="mb-4 text-3xl">{t("profile.availability")}</h2>
            <div className="max-w-md">
              <AvailabilityCalendar months={keys.map((k, i) => ({ key: k, days: avail[i] }))} />
            </div>
          </section>

          <section aria-labelledby="reviews">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <h2 id="reviews" className="text-3xl">{t("profile.reviews")}</h2>
              {vendor.review_count > 0 && (
                <p className="flex items-center gap-2"><Stars value={vendor.rating_avg} size={18} /> <strong>{vendor.rating_avg.toFixed(1)}</strong> <span className="text-taupe">· {vendor.review_count} {t("card.reviews")}</span></p>
              )}
            </div>
            {reviews.length ? (
              <ul className="grid gap-4">
                {reviews.map((r) => (
                  <li key={r.id} className="card flex flex-col gap-2 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Stars value={r.rating} />
                      <span className="text-sm text-taupe">{formatDate(r.wedding_date, locale, { month: "long", year: "numeric" })}</span>
                    </div>
                    <h3 className="font-sans text-lg font-semibold">{r.title}</h3>
                    <p className="text-[15px] leading-relaxed text-ink/85">{r.body}</p>
                    <p className="text-sm text-taupe">{r.author}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-taupe">{t("profile.noReviews")}</p>
            )}
          </section>
        </div>

        <aside id="enquire" className="lg:sticky lg:top-24 lg:self-start">
          <div className="card flex flex-col gap-5 p-6">
            <div>
              <p className="text-sm text-taupe">{t("card.from")}</p>
              <p className="font-serif text-3xl">
                {formatRM(vendor.price_from)}
                {vendor.price_from < 100 && <span className="font-sans text-base text-taupe"> / pax</span>}
              </p>
            </div>
            <h2 className="font-sans text-base font-semibold">{t("profile.contact")}</h2>
            <a href={`https://wa.me/${vendor.whatsapp}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
              <Icon name="whatsapp" /> {t("profile.whatsapp")}
            </a>
            <div className="flex items-center gap-3 text-xs text-taupe"><span className="h-px flex-1 bg-line" />{t("profile.enquire")}<span className="h-px flex-1 bg-line" /></div>
            <EnquiryForm vendorId={vendor.id} vendorName={vendor.business_name} packages={packages} />
          </div>
        </aside>
      </div>
    </article>
  );
}
