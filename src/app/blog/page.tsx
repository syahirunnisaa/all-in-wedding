import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { getPosts } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getT } from "@/lib/locale";

export const metadata: Metadata = {
  title: "Wedding tips & guides",
  description: "Practical guides for planning a wedding in Malaysia: budget, checklist, vendors and adat.",
};

export default async function BlogPage() {
  const { locale, t } = await getT();
  const posts = await getPosts();
  const [lead, ...rest] = posts;
  return (
    <div className="container-page py-12">
      <h1 className="text-[clamp(34px,5vw,52px)] leading-[1.05]">{t("blog.title")}</h1>
      <p className="mt-3 max-w-2xl text-lg text-taupe">{t("blog.sub")}</p>

      {lead && (
        <Link href={`/blog/${lead.slug}`} className="group mt-10 grid items-center gap-8 md:grid-cols-2">
          <Photo alt="" tone={lead.tone} className="aspect-[4/3] rounded-t-full rounded-b-[26px]" />
          <div className="flex flex-col gap-3">
            <span className="text-sm text-gold">{lead.topic} · {lead.read_minutes} {t("blog.read")}</span>
            <h2 className="text-[clamp(28px,4vw,42px)] leading-[1.1] group-hover:text-gold">{locale === "ms" ? lead.title_ms : lead.title_en}</h2>
            <p className="text-lg text-taupe">{locale === "ms" ? lead.excerpt_ms : lead.excerpt_en}</p>
            <span className="text-sm text-taupe">{formatDate(lead.published_at, locale)}</span>
          </div>
        </Link>
      )}

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="card group flex flex-col overflow-hidden">
            <Photo alt="" tone={p.tone} className="aspect-[16/9]" />
            <div className="flex flex-col gap-2 p-5">
              <span className="text-sm text-gold">{p.topic} · {p.read_minutes} {t("blog.read")}</span>
              <h2 className="text-xl leading-snug group-hover:text-gold">{locale === "ms" ? p.title_ms : p.title_en}</h2>
              <p className="text-[15px] text-taupe">{locale === "ms" ? p.excerpt_ms : p.excerpt_en}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
