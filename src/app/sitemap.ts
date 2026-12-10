import type { MetadataRoute } from "next";
import { getCategories, getPosts, getRealWeddings, listVendors } from "@/lib/data";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [vendors, posts, weddings, categories] = await Promise.all([listVendors(), getPosts(), getRealWeddings(), getCategories()]);
  return [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/vendors`, changeFrequency: "daily", priority: 0.9 },
    ...categories.map((c) => ({ url: `${base}/vendors?category=${c.slug}`, priority: 0.8 })),
    ...vendors.map((v) => ({ url: `${base}/vendors/${v.slug}`, priority: 0.7 })),
    { url: `${base}/inspiration`, priority: 0.6 },
    ...weddings.map((w) => ({ url: `${base}/inspiration/${w.slug}`, priority: 0.5 })),
    { url: `${base}/blog`, priority: 0.6 },
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.published_at, priority: 0.5 })),
  ];
}
