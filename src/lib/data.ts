import "server-only";
import { CATEGORIES, PACKAGES, POSTS, REAL_WEDDINGS, REVIEWS, STATES, VENDORS } from "./sample-data";
import { getServerSupabase } from "./supabase/server";
import type { Availability, Category, Package, Post, RealWedding, Review, Tone, Vendor, VendorFilters } from "./types";

/**
 * Data access. Reads from Supabase when it is configured, otherwise from sample data.
 * Keep pages talking to these functions only, so switching sources never touches UI code.
 */

const TONES: Tone[] = ["blush", "champagne", "sage", "rose", "ivory", "dusk"];
const toneFor = (id: string): Tone => TONES[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapVendor(row: any): Vendor {
  return {
    id: row.id,
    slug: row.slug,
    business_name: row.business_name,
    category_slug: row.categories?.slug ?? "",
    state_code: row.state_code,
    city: row.city ?? "",
    tagline: row.tagline ?? "",
    description_en: row.description_en ?? "",
    description_ms: row.description_ms ?? row.description_en ?? "",
    price_from: Number(row.price_from ?? 0),
    price_to: Number(row.price_to ?? 0),
    capacity_max: row.capacity_max ?? undefined,
    whatsapp: row.whatsapp ?? "",
    email: row.email ?? "",
    instagram: row.instagram ?? undefined,
    website: row.website ?? undefined,
    tone: toneFor(row.id),
    cover_url: row.cover_url ?? undefined,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    photos: (row.vendor_photos ?? []).map((p: any) => ({ caption: p.caption ?? "", url: p.url, tone: toneFor(p.id) })),
    status: row.status,
    is_featured: row.is_featured,
    rating_avg: Number(row.rating_avg ?? 0),
    review_count: row.review_count ?? 0,
    created_at: row.created_at,
  };
}

const VENDOR_SELECT = "*, categories(slug), vendor_photos(id, url, caption, sort)";

export async function getCategories(): Promise<Category[]> {
  const sb = await getServerSupabase();
  if (sb) {
    const { data } = await sb.from("categories").select("*").eq("is_active", true).order("sort");
    if (data) return data as Category[];
  }
  return CATEGORIES.filter((c) => c.is_active);
}

export async function getStates() {
  const sb = await getServerSupabase();
  if (sb) {
    const { data } = await sb.from("states").select("code, name").order("name");
    if (data?.length) return data;
  }
  return STATES;
}

function applyFilters(list: Vendor[], f: VendorFilters): Vendor[] {
  let out = list.filter((v) => v.status === "approved");
  if (f.q) {
    const q = f.q.toLowerCase();
    out = out.filter((v) => [v.business_name, v.tagline, v.city, v.description_en].some((s) => s.toLowerCase().includes(q)));
  }
  if (f.category) out = out.filter((v) => v.category_slug === f.category);
  if (f.state) out = out.filter((v) => v.state_code === f.state);
  if (f.min) out = out.filter((v) => v.price_to >= f.min!);
  if (f.max) out = out.filter((v) => v.price_from <= f.max!);
  if (f.rating) out = out.filter((v) => v.rating_avg >= f.rating!);
  if (f.date) out = out.filter((v) => getSampleAvailability(v.id, f.date!.slice(0, 7)).find((a) => a.date === f.date)?.status !== "booked");
  switch (f.sort) {
    case "rating":
      return out.sort((a, b) => b.rating_avg - a.rating_avg || b.review_count - a.review_count);
    case "price_asc":
      return out.sort((a, b) => a.price_from - b.price_from);
    case "price_desc":
      return out.sort((a, b) => b.price_from - a.price_from);
    default:
      return out.sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || b.rating_avg - a.rating_avg);
  }
}

export async function listVendors(filters: VendorFilters = {}): Promise<Vendor[]> {
  const sb = await getServerSupabase();
  if (sb) {
    let query = sb.from("vendors").select(VENDOR_SELECT).eq("status", "approved");
    if (filters.state) query = query.eq("state_code", filters.state);
    if (filters.max) query = query.lte("price_from", filters.max);
    if (filters.min) query = query.gte("price_to", filters.min);
    if (filters.rating) query = query.gte("rating_avg", filters.rating);
    if (filters.q) query = query.ilike("business_name", `%${filters.q.replace(/[%_]/g, "")}%`);
    const { data } = await query.limit(200);
    if (data) {
      // Category and sort are applied in memory to keep the query simple.
      return applyFilters(data.map(mapVendor), { category: filters.category, sort: filters.sort });
    }
  }
  return applyFilters([...VENDORS], filters);
}

export async function getFeaturedVendors(limit = 6): Promise<Vendor[]> {
  const all = await listVendors();
  return all.filter((v) => v.is_featured).slice(0, limit);
}

export async function getVendorBySlug(slug: string): Promise<Vendor | null> {
  const sb = await getServerSupabase();
  if (sb) {
    const { data } = await sb.from("vendors").select(VENDOR_SELECT).eq("slug", slug).maybeSingle();
    return data ? mapVendor(data) : null;
  }
  return VENDORS.find((v) => v.slug === slug && v.status === "approved") ?? null;
}

export async function getPackages(vendorId: string): Promise<Package[]> {
  const sb = await getServerSupabase();
  if (sb) {
    const { data } = await sb.from("packages").select("*").eq("vendor_id", vendorId).eq("is_active", true).order("sort");
    return (data ?? []).map((p) => ({ ...p, price: Number(p.price) })) as Package[];
  }
  return PACKAGES.filter((p) => p.vendor_id === vendorId);
}

export async function getReviews(vendorId: string): Promise<Review[]> {
  const sb = await getServerSupabase();
  if (sb) {
    const { data } = await sb
      .from("reviews")
      .select("*")
      .eq("vendor_id", vendorId)
      .eq("status", "published")
      .order("created_at", { ascending: false });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data ?? []).map((r: any) => ({ ...r, author: r.author_name ?? "Couple", wedding_date: r.wedding_date ?? r.created_at }));
  }
  return REVIEWS.filter((r) => r.vendor_id === vendorId && r.status === "published");
}

/** Deterministic sample availability so the calendar looks realistic in demo mode. */
export function getSampleAvailability(vendorId: string, month: string): Availability[] {
  const [y, m] = month.split("-").map(Number);
  const days = new Date(y, m, 0).getDate();
  const seed = [...vendorId].reduce((a, c) => a + c.charCodeAt(0), 0);
  return Array.from({ length: days }, (_, i) => {
    const d = i + 1;
    const dow = new Date(y, m - 1, d).getDay();
    const weekend = dow === 0 || dow === 6;
    const h = (seed * 31 + d * 17 + m * 7) % 10;
    const status = weekend ? (h < 5 ? "booked" : h < 7 ? "limited" : "available") : h < 1 ? "booked" : "available";
    return { date: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, status } as Availability;
  });
}

export async function getAvailability(vendorId: string, month: string): Promise<Availability[]> {
  const sb = await getServerSupabase();
  if (sb) {
    const [y, m] = month.split("-").map(Number);
    const last = new Date(y, m, 0).getDate();
    const { data } = await sb
      .from("vendor_availability")
      .select("date, status")
      .eq("vendor_id", vendorId)
      .gte("date", `${month}-01`)
      .lte("date", `${month}-${last}`);
    const map = new Map((data ?? []).map((a) => [a.date, a.status]));
    return Array.from({ length: last }, (_, i) => {
      const date = `${month}-${String(i + 1).padStart(2, "0")}`;
      return { date, status: (map.get(date) ?? "available") as Availability["status"] };
    });
  }
  return getSampleAvailability(vendorId, month);
}

export async function getPosts(): Promise<Post[]> {
  const sb = await getServerSupabase();
  if (sb) {
    const { data } = await sb.from("posts").select("*").eq("status", "published").order("published_at", { ascending: false });
    if (data?.length)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return data.map((p: any) => ({
        ...p,
        title_ms: p.title_ms ?? p.title_en,
        excerpt_ms: p.excerpt_ms ?? p.excerpt_en,
        body_en: String(p.body_en).split(/\n{2,}/),
        body_ms: String(p.body_ms ?? p.body_en).split(/\n{2,}/),
        tone: toneFor(p.id),
        read_minutes: Math.max(2, Math.round(String(p.body_en).split(/\s+/).length / 200)),
      }));
  }
  return POSTS;
}

export async function getPost(slug: string) {
  return (await getPosts()).find((p) => p.slug === slug) ?? null;
}

export async function getRealWeddings(): Promise<RealWedding[]> {
  const sb = await getServerSupabase();
  if (sb) {
    const { data } = await sb
      .from("real_weddings")
      .select("*, real_wedding_vendors(vendors(slug))")
      .eq("is_published", true)
      .order("wedding_date", { ascending: false });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data ?? []).map((w: any) => ({
      slug: w.slug,
      title: w.title,
      couple: w.couple,
      state_code: w.state_code ?? "",
      wedding_date: w.wedding_date ?? "",
      theme: w.theme ?? "",
      story: String(w.story ?? "").split(/\n{2,}/),
      tone: (w.tone as Tone) ?? toneFor(w.id),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vendor_slugs: (w.real_wedding_vendors ?? []).map((x: any) => x.vendors?.slug).filter(Boolean),
    }));
  }
  return REAL_WEDDINGS;
}

export async function getRealWedding(slug: string) {
  return (await getRealWeddings()).find((w) => w.slug === slug) ?? null;
}

export async function getVendorsBySlugs(slugs: string[]) {
  const all = await listVendors();
  return slugs.map((s) => all.find((v) => v.slug === s)).filter(Boolean) as Vendor[];
}
