import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo } from "@/components/Photo";
import { getPost, getPosts } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getT } from "@/lib/locale";

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title_en,
    description: post.excerpt_en,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", title: post.title_en, description: post.excerpt_en, publishedTime: post.published_at },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const { locale, t } = await getT();
  const more = (await getPosts()).filter((p) => p.slug !== post.slug).slice(0, 2);
  const body = locale === "ms" ? post.body_ms : post.body_en;
  return (
    <article className="container-page max-w-3xl py-12">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-taupe">
        <Link href="/blog" className="hover:text-gold">{t("blog.title")}</Link> / {post.topic}
      </nav>
      <h1 className="text-[clamp(34px,5vw,52px)] leading-[1.08]">{locale === "ms" ? post.title_ms : post.title_en}</h1>
      <p className="mt-4 text-sm text-taupe">
        <time dateTime={post.published_at}>{formatDate(post.published_at, locale)}</time> · {post.read_minutes} {t("blog.read")}
      </p>
      <Photo alt="" tone={post.tone} className="my-10 aspect-[16/9] rounded-[26px]" />
      <div className="flex flex-col gap-6 text-[18px] leading-[1.75] text-ink/90">
        <p className="font-serif text-2xl leading-snug text-ink">{locale === "ms" ? post.excerpt_ms : post.excerpt_en}</p>
        {body.map((para, i) => <p key={i}>{para}</p>)}
      </div>
      <div className="mt-14 rounded-[22px] bg-sage-soft p-8">
        <p className="font-serif text-2xl">{t("home.plannerTitle")}</p>
        <p className="mt-2 text-taupe">{t("home.plannerBody")}</p>
        <Link href="/planner" className="btn btn-primary mt-5">{t("home.plannerCta")}</Link>
      </div>
      {more.length > 0 && (
        <aside className="mt-14">
          <h2 className="mb-5 text-2xl">{t("home.tips")}</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {more.map((p) => (
              <li key={p.slug}><Link className="card block p-5 hover:text-gold" href={`/blog/${p.slug}`}>{locale === "ms" ? p.title_ms : p.title_en}</Link></li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  );
}
