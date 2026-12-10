import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo } from "@/components/Photo";
import { VendorCard } from "@/components/VendorCard";
import { getRealWedding, getVendorsBySlugs } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getT } from "@/lib/locale";
import { STATES } from "@/lib/sample-data";

export async function generateMetadata({ params }: PageProps<"/inspiration/[slug]">): Promise<Metadata> {
  const w = await getRealWedding((await params).slug);
  return w ? { title: w.title, description: `${w.theme}. ${w.story[0]}` } : { title: "Not found" };
}

export default async function RealWeddingPage({ params }: PageProps<"/inspiration/[slug]">) {
  const w = await getRealWedding((await params).slug);
  if (!w) notFound();
  const { locale, t } = await getT();
  const vendors = await getVendorsBySlugs(w.vendor_slugs);
  return (
    <article className="py-12">
      <div className="container-page max-w-3xl text-center">
        <Link href="/inspiration" className="text-sm text-gold hover:text-ink">{t("insp.title")}</Link>
        <h1 className="mt-4 text-[clamp(36px,5.5vw,60px)] leading-[1.05]">{w.title}</h1>
        <p className="mt-4 text-taupe">{STATES.find((s) => s.code === w.state_code)?.name} · {formatDate(w.wedding_date, locale, { day: "numeric", month: "long", year: "numeric" })} · {w.theme}</p>
      </div>
      <div className="container-page mt-10 grid gap-4 md:grid-cols-3">
        <Photo alt="" tone={w.tone} className="h-[420px] rounded-[26px] md:col-span-2" />
        <Photo alt="" tone="champagne" className="h-[420px] rounded-t-full rounded-b-[26px]" />
      </div>
      <div className="container-page mt-12 flex max-w-3xl flex-col gap-6 text-[18px] leading-[1.75]">
        {w.story.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <section className="container-page mt-16">
        <h2 className="mb-6 text-3xl">{t("insp.vendors")}</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {vendors.map((v) => <VendorCard key={v.id} vendor={v} locale={locale} t={t} />)}
        </div>
      </section>
    </article>
  );
}
