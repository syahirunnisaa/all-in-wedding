"use client";
/**
 * Client data hooks for the vendor dashboard, couple planner and admin panel.
 * Each returns [value, setValue]. With Supabase keys they load from and save to Supabase
 * (row level security decides what each user can see and change); without keys they keep
 * demo data in this browser.
 */
import { BUDGET_TEMPLATE, CATEGORIES, CHECKLIST_TEMPLATE, PACKAGES, REVIEWS, VENDORS } from "./sample-data";
import { useStore } from "./store";
import { isSupabaseConfigured } from "./supabase/config";
import { requireUser, syncList, useSynced, type Ctx, type Remote } from "./synced";
import type { Availability, Category, Enquiry, Package, Review, Tone, Vendor } from "./types";

const TONES: Tone[] = ["blush", "champagne", "sage", "rose", "ivory", "dusk"];
const toneFor = (id: string): Tone => TONES[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];
const num = (v: unknown) => Number(v ?? 0);

/** Picks the Supabase or the demo implementation once, at module load, so hook order never changes. */
function hook<T>(key: string, demo: T, initial: T, remote: Remote<T>) {
  return isSupabaseConfigured ? () => useSynced<T>(key, initial, remote) : () => useStore<T>(key, demo);
}

async function categoryIdBySlug(ctx: Ctx, slug: string) {
  const { data, error } = await ctx.sb.from("categories").select("id").eq("slug", slug).single();
  if (error) throw error;
  return data.id as string;
}

// =====================================================================
// Vendor dashboard
// =====================================================================
export type Photo = { id: string; url?: string; caption: string; tone: Tone };

const DEMO_VENDOR: Vendor = { ...VENDORS[0] };
/** An empty listing: shown to a signed-in vendor who hasn't finished sign-up yet (id is ""). */
export const BLANK_VENDOR: Vendor = {
  id: "", slug: "", business_name: "", category_slug: "", state_code: "", city: "", tagline: "", description_en: "",
  description_ms: "", price_from: 0, price_to: 0, whatsapp: "", email: "", tone: "blush", photos: [], status: "pending",
  is_featured: false, rating_avg: 0, review_count: 0, created_at: "",
};

let myVendorId: Promise<string | null> | null = null;
async function getMyVendorId(ctx: Ctx) {
  const uid = requireUser(ctx);
  myVendorId ??= (async () => {
    const { data } = await ctx.sb.from("vendors").select("id").eq("owner_id", uid).order("created_at").limit(1).maybeSingle();
    return (data?.id as string) ?? null;
  })();
  return myVendorId;
}
async function requireVendorId(ctx: Ctx) {
  const id = await getMyVendorId(ctx);
  if (!id) throw new Error("Finish your business listing first.");
  return id;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapVendorRow(row: any): Vendor {
  return {
    ...BLANK_VENDOR,
    id: row.id, slug: row.slug, business_name: row.business_name, category_slug: row.categories?.slug ?? "",
    state_code: row.state_code, city: row.city ?? "", tagline: row.tagline ?? "", description_en: row.description_en ?? "",
    description_ms: row.description_ms ?? "", price_from: num(row.price_from), price_to: num(row.price_to),
    capacity_max: row.capacity_max ?? undefined, whatsapp: row.whatsapp ?? "", email: row.email ?? "",
    instagram: row.instagram ?? undefined, tone: toneFor(row.id), status: row.status, is_featured: row.is_featured,
    rating_avg: num(row.rating_avg), review_count: row.review_count ?? 0, created_at: row.created_at,
  };
}

const vendorRemote: Remote<Vendor> = {
  async load(ctx) {
    const id = await getMyVendorId(ctx);
    if (!id) return BLANK_VENDOR;
    const { data, error } = await ctx.sb.from("vendors").select("*, categories(slug)").eq("id", id).single();
    if (error) throw error;
    return mapVendorRow(data);
  },
  async save(ctx, _prev, v) {
    const id = await requireVendorId(ctx);
    const { error } = await ctx.sb
      .from("vendors")
      .update({
        business_name: v.business_name, category_id: await categoryIdBySlug(ctx, v.category_slug), state_code: v.state_code,
        city: v.city, tagline: v.tagline, description_en: v.description_en, description_ms: v.description_ms,
        price_from: v.price_from || null, price_to: v.price_to || null, capacity_max: v.capacity_max ?? null,
        whatsapp: v.whatsapp, email: v.email, instagram: v.instagram || null, updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (error) throw error;
  },
};

const packagesRemote: Remote<Package[]> = {
  async load(ctx) {
    const id = await getMyVendorId(ctx);
    if (!id) return [];
    const { data, error } = await ctx.sb.from("packages").select("*").eq("vendor_id", id).order("sort");
    if (error) throw error;
    return (data ?? []).map((p) => ({ ...p, price: num(p.price) })) as Package[];
  },
  async save(ctx, prev, next) {
    const vendorId = await requireVendorId(ctx);
    await syncList(ctx, "packages", prev, next, (p, i) => ({
      vendor_id: vendorId, name: p.name, description: p.description, price: p.price, unit: p.unit, inclusions: p.inclusions, sort: i,
    }));
  },
};

async function uploadDataUrl(ctx: Ctx, dataUrl: string, id: string) {
  const uid = requireUser(ctx);
  const blob = await (await fetch(dataUrl)).blob();
  const path = `${uid}/${id}.jpg`;
  const { error } = await ctx.sb.storage.from("vendor-photos").upload(path, blob, { contentType: "image/jpeg", upsert: true });
  if (error) throw error;
  return ctx.sb.storage.from("vendor-photos").getPublicUrl(path).data.publicUrl;
}

const photosRemote: Remote<Photo[]> = {
  async load(ctx) {
    const id = await getMyVendorId(ctx);
    if (!id) return [];
    const { data, error } = await ctx.sb.from("vendor_photos").select("*").eq("vendor_id", id).order("sort");
    if (error) throw error;
    return (data ?? []).map((p) => ({ id: p.id, url: p.url, caption: p.caption ?? "", tone: toneFor(p.id) }));
  },
  async save(ctx, prev, next) {
    const vendorId = await requireVendorId(ctx);
    const uploaded = await Promise.all(
      next.map(async (p) => (p.url?.startsWith("data:") ? { ...p, url: await uploadDataUrl(ctx, p.url, p.id) } : p)),
    );
    await syncList(ctx, "vendor_photos", prev, uploaded, (p, i) => ({ vendor_id: vendorId, url: p.url ?? "", caption: p.caption, sort: i }));
    // The first photo is the listing's cover.
    const cover = uploaded[0]?.url ?? null;
    if (cover !== (prev[0]?.url ?? null)) await ctx.sb.from("vendors").update({ cover_url: cover }).eq("id", vendorId);
  },
};

type AvailMap = Record<string, Availability["status"]>;
const availabilityRemote: Remote<AvailMap> = {
  async load(ctx) {
    const id = await getMyVendorId(ctx);
    if (!id) return {};
    const { data, error } = await ctx.sb.from("vendor_availability").select("date, status").eq("vendor_id", id);
    if (error) throw error;
    return Object.fromEntries((data ?? []).map((a) => [a.date, a.status]));
  },
  async save(ctx, prev, next) {
    const vendorId = await requireVendorId(ctx);
    const keys = new Set([...Object.keys(prev), ...Object.keys(next)]);
    const upserts: { vendor_id: string; date: string; status: string }[] = [];
    const deletes: string[] = [];
    keys.forEach((d) => {
      if (prev[d] === next[d]) return;
      if (!next[d] || next[d] === "available") deletes.push(d);
      else upserts.push({ vendor_id: vendorId, date: d, status: next[d] });
    });
    if (upserts.length) {
      const { error } = await ctx.sb.from("vendor_availability").upsert(upserts);
      if (error) throw error;
    }
    if (deletes.length) {
      const { error } = await ctx.sb.from("vendor_availability").delete().eq("vendor_id", vendorId).in("date", deletes);
      if (error) throw error;
    }
  },
};

const enquiriesRemote: Remote<Enquiry[]> = {
  async load(ctx) {
    const id = await getMyVendorId(ctx);
    if (!id) return [];
    const { data, error } = await ctx.sb.from("enquiries").select("*").eq("vendor_id", id).order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((e) => ({ ...e, phone: e.phone ?? "", event_date: e.event_date ?? "", guest_count: e.guest_count ?? 0, budget: num(e.budget) }));
  },
  async save(ctx, prev, next) {
    for (const e of next) {
      const before = prev.find((p) => p.id === e.id);
      if (before && before.status !== e.status) {
        const { error } = await ctx.sb.from("enquiries").update({ status: e.status }).eq("id", e.id);
        if (error) throw error;
      }
    }
  },
};

const DEMO_PACKAGES: Package[] = PACKAGES.filter((p) => p.vendor_id === DEMO_VENDOR.id);
const DEMO_PHOTOS: Photo[] = DEMO_VENDOR.photos.map((p, i) => ({ ...p, id: `ph${i}` }));
const DEMO_ENQUIRIES: Enquiry[] = [
  { id: "e1", vendor_id: DEMO_VENDOR.id, name: "Sample couple", email: "couple@example.com", phone: "012-000 0000", event_date: "2027-03-13", guest_count: 600, budget: 25000, message: "Is the All-in Day package available in March? We'd like a site visit on a weekend.", status: "new", created_at: "2026-12-08T10:00:00Z" },
  { id: "e2", vendor_id: DEMO_VENDOR.id, name: "Sample couple 2", email: "couple2@example.com", phone: "013-000 0000", event_date: "2027-05-22", guest_count: 400, budget: 18000, message: "Can we bring our own caterer?", status: "replied", created_at: "2026-12-02T08:30:00Z" },
];
const EMPTY_AVAIL: AvailMap = {};
const NONE_PKG: Package[] = [];
const NONE_PHOTO: Photo[] = [];
const NONE_ENQ: Enquiry[] = [];

export const useMyVendor = hook("my-vendor", DEMO_VENDOR, BLANK_VENDOR, vendorRemote);
export const useMyPackages = hook("my-packages", DEMO_PACKAGES, NONE_PKG, packagesRemote);
export const useMyPhotos = hook("my-photos", DEMO_PHOTOS, NONE_PHOTO, photosRemote);
export const useMyAvailability = hook("my-availability", EMPTY_AVAIL, EMPTY_AVAIL, availabilityRemote);
/** Demo: enquiries sent from any profile in this browser. Supabase: enquiries to the signed-in vendor. */
export const useEnquiries = hook("enquiries", DEMO_ENQUIRIES, NONE_ENQ, enquiriesRemote);

// =====================================================================
// Couple planner
// =====================================================================
export type Wedding = { partnerOne: string; partnerTwo: string; date: string; state: string; budget: number; guestTarget: number };
export type ChecklistItem = { id: string; phase: string; title: string; done: boolean; due?: string };
export type BudgetItem = { id: string; label: string; estimated: number; actual: number; paid: number };
export type Guest = { id: string; name: string; phone: string; side: "bride" | "groom" | "both"; group: string; pax: number; rsvp: "pending" | "attending" | "declined" };

let weddingId: Promise<string> | null = null;
/** Returns the couple's wedding row id, creating it (with starter checklist and budget) the first time. */
function getWeddingId(ctx: Ctx) {
  const uid = requireUser(ctx);
  weddingId ??= (async () => {
    const { data } = await ctx.sb.from("weddings").select("id").eq("couple_id", uid).maybeSingle();
    if (data) return data.id as string;
    const { data: created, error } = await ctx.sb.from("weddings").insert({ couple_id: uid, budget_total: 50000, guest_target: 500 }).select("id").single();
    if (error) {
      weddingId = null;
      throw error;
    }
    const wid = created.id as string;
    await ctx.sb.from("checklist_items").insert(CHECKLIST_TEMPLATE.map((c, i) => ({ wedding_id: wid, title: c.title, phase: c.phase, sort: i })));
    await ctx.sb.from("budget_items").insert(BUDGET_TEMPLATE.map((b, i) => ({ wedding_id: wid, label: b.label, estimated: Math.round(500 * b.pct) * 100, sort: i })));
    return wid;
  })();
  return weddingId;
}

const weddingRemote: Remote<Wedding> = {
  async load(ctx) {
    const id = await getWeddingId(ctx);
    const { data, error } = await ctx.sb.from("weddings").select("*").eq("id", id).single();
    if (error) throw error;
    return {
      partnerOne: data.partner_one ?? "", partnerTwo: data.partner_two ?? "", date: data.wedding_date ?? "",
      state: data.state_code ?? "", budget: num(data.budget_total), guestTarget: data.guest_target ?? 0,
    };
  },
  async save(ctx, _prev, w) {
    const id = await getWeddingId(ctx);
    const { error } = await ctx.sb.from("weddings").update({
      partner_one: w.partnerOne, partner_two: w.partnerTwo, wedding_date: w.date || null, state_code: w.state || null,
      budget_total: w.budget, guest_target: w.guestTarget,
    }).eq("id", id);
    if (error) throw error;
  },
};

function plannerList<T extends { id: string }>(table: string, order: string, fromRow: (r: Record<string, unknown>) => T, toRow: (x: T, i: number) => Record<string, unknown>): Remote<T[]> {
  return {
    async load(ctx) {
      const id = await getWeddingId(ctx);
      const { data, error } = await ctx.sb.from(table).select("*").eq("wedding_id", id).order(order);
      if (error) throw error;
      return (data ?? []).map(fromRow);
    },
    async save(ctx, prev, next) {
      const id = await getWeddingId(ctx);
      await syncList(ctx, table, prev, next, (x, i) => ({ wedding_id: id, ...toRow(x, i) }));
    },
  };
}

const checklistRemote = plannerList<ChecklistItem>(
  "checklist_items", "sort",
  (r) => ({ id: String(r.id), phase: String(r.phase), title: String(r.title), done: Boolean(r.is_done), due: (r.due_date as string) ?? undefined }),
  (c, i) => ({ phase: c.phase, title: c.title, is_done: c.done, due_date: c.due ?? null, sort: i }),
);
const budgetRemote = plannerList<BudgetItem>(
  "budget_items", "sort",
  (r) => ({ id: String(r.id), label: String(r.label), estimated: num(r.estimated), actual: num(r.actual), paid: num(r.paid) }),
  (b, i) => ({ label: b.label, estimated: b.estimated, actual: b.actual, paid: b.paid, sort: i }),
);
const guestsRemote = plannerList<Guest>(
  "guests", "created_at",
  (r) => ({ id: String(r.id), name: String(r.name), phone: (r.phone as string) ?? "", side: r.side as Guest["side"], group: (r.grp as string) ?? "", pax: num(r.pax), rsvp: r.rsvp as Guest["rsvp"] }),
  (g) => ({ name: g.name, phone: g.phone || null, side: g.side, grp: g.group, pax: g.pax, rsvp: g.rsvp }),
);

/** Saved vendors are stored by slug in the UI; Supabase keeps vendor ids. */
const savedRemote: Remote<string[]> = {
  async load(ctx) {
    if (!ctx.userId) return [];
    const { data, error } = await ctx.sb.from("saved_vendors").select("vendors(slug)").eq("couple_id", ctx.userId);
    if (error) throw error;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data ?? []).map((r: any) => r.vendors?.slug).filter(Boolean);
  },
  async save(ctx, prev, next) {
    const uid = requireUser(ctx);
    const added = next.filter((s) => !prev.includes(s));
    const removed = prev.filter((s) => !next.includes(s));
    const slugs = [...added, ...removed];
    if (!slugs.length) return;
    const { data, error } = await ctx.sb.from("vendors").select("id, slug").in("slug", slugs);
    if (error) throw error;
    const idOf = new Map((data ?? []).map((v) => [v.slug, v.id]));
    if (added.length) {
      const { error: e } = await ctx.sb.from("saved_vendors").upsert(added.map((s) => ({ couple_id: uid, vendor_id: idOf.get(s) })));
      if (e) throw e;
    }
    if (removed.length) {
      const { error: e } = await ctx.sb.from("saved_vendors").delete().eq("couple_id", uid).in("vendor_id", removed.map((s) => idOf.get(s)));
      if (e) throw e;
    }
  },
};

const DEMO_WEDDING: Wedding = { partnerOne: "Partner 1", partnerTwo: "Partner 2", date: "2027-06-12", state: "SGR", budget: 60000, guestTarget: 800 };
const BLANK_WEDDING: Wedding = { partnerOne: "", partnerTwo: "", date: "", state: "", budget: 0, guestTarget: 0 };
const DEMO_CHECKLIST: ChecklistItem[] = CHECKLIST_TEMPLATE.map((c, i) => ({ id: `c${i}`, ...c, done: i < 4 }));
const DEMO_BUDGET: BudgetItem[] = BUDGET_TEMPLATE.map((b, i) => ({
  id: `b${i}`, label: b.label,
  estimated: Math.round((DEMO_WEDDING.budget * b.pct) / 100) * 100,
  actual: i < 2 ? Math.round((DEMO_WEDDING.budget * b.pct * 1.05) / 100) * 100 : 0,
  paid: i < 2 ? Math.round((DEMO_WEDDING.budget * b.pct * 0.3) / 100) * 100 : 0,
}));
const DEMO_GUESTS: Guest[] = [
  { id: "g1", name: "Family of the bride (sample)", phone: "", side: "bride", group: "Family", pax: 6, rsvp: "attending" },
  { id: "g2", name: "Family of the groom (sample)", phone: "", side: "groom", group: "Family", pax: 5, rsvp: "attending" },
  { id: "g3", name: "Office friends (sample)", phone: "", side: "both", group: "Friends", pax: 12, rsvp: "pending" },
  { id: "g4", name: "Neighbours (sample)", phone: "", side: "bride", group: "Neighbours", pax: 8, rsvp: "declined" },
];
const NONE_CHECK: ChecklistItem[] = [];
const NONE_BUDGET: BudgetItem[] = [];
const NONE_GUEST: Guest[] = [];
const NONE_SAVED: string[] = [];

export const useWedding = hook("wedding", DEMO_WEDDING, BLANK_WEDDING, weddingRemote);
export const useChecklist = hook("checklist", DEMO_CHECKLIST, NONE_CHECK, checklistRemote);
export const useBudget = hook("budget", DEMO_BUDGET, NONE_BUDGET, budgetRemote);
export const useGuests = hook("guests", DEMO_GUESTS, NONE_GUEST, guestsRemote);
export const useSavedVendorSlugs = hook("saved-vendors", NONE_SAVED, NONE_SAVED, savedRemote);

// =====================================================================
// Admin
// =====================================================================
const adminVendorsRemote: Remote<Vendor[]> = {
  async load(ctx) {
    const { data, error } = await ctx.sb.from("vendors").select("*, categories(slug)").order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map(mapVendorRow);
  },
  async save(ctx, prev, next) {
    for (const v of next) {
      const b = prev.find((p) => p.id === v.id);
      if (!b || (b.status === v.status && b.is_featured === v.is_featured)) continue;
      const patch: Record<string, unknown> = { status: v.status, is_featured: v.is_featured };
      if (v.status === "approved" && b.status !== "approved") patch.approved_at = new Date().toISOString();
      const { error } = await ctx.sb.from("vendors").update(patch).eq("id", v.id);
      if (error) throw error;
    }
  },
};

const adminReviewsRemote: Remote<Review[]> = {
  async load(ctx) {
    const { data, error } = await ctx.sb.from("reviews").select("*, vendors(business_name)").order("created_at", { ascending: false });
    if (error) throw error;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data ?? []).map((r: any) => ({ ...r, author: r.author_name, vendor_name: r.vendors?.business_name, wedding_date: r.wedding_date ?? "" }));
  },
  async save(ctx, prev, next) {
    for (const r of next) {
      const b = prev.find((p) => p.id === r.id);
      if (b && b.status !== r.status) {
        const { error } = await ctx.sb.from("reviews").update({ status: r.status }).eq("id", r.id);
        if (error) throw error;
      }
    }
  },
};

const adminCategoriesRemote: Remote<Category[]> = {
  async load(ctx) {
    const { data, error } = await ctx.sb.from("categories").select("*").order("sort");
    if (error) throw error;
    return (data ?? []) as Category[];
  },
  async save(ctx, prev, next) {
    // Categories that vendors use can't be deleted (foreign key); switch them off instead.
    await syncList(ctx, "categories", prev, next, (c, i) => ({
      slug: c.slug, name_en: c.name_en, name_ms: c.name_ms, icon: c.icon, is_active: c.is_active, sort: i,
    }));
  },
};

const DEMO_ADMIN_VENDORS: Vendor[] = VENDORS;
const DEMO_REVIEWS: Review[] = REVIEWS.map((r) => ({ ...r, vendor_name: VENDORS.find((v) => v.id === r.vendor_id)?.business_name }));
const NONE_VENDORS: Vendor[] = [];
const NONE_REVIEWS: Review[] = [];
const NONE_CATS: Category[] = [];

export const useAdminVendors = hook("admin-vendors", DEMO_ADMIN_VENDORS, NONE_VENDORS, adminVendorsRemote);
export const useAdminReviews = hook("admin-reviews", DEMO_REVIEWS, NONE_REVIEWS, adminReviewsRemote);
export const useAdminCategories = hook("admin-categories", CATEGORIES, NONE_CATS, adminCategoriesRemote);

// =====================================================================
// Couple extras: playlist, monogram, wedding card
// =====================================================================
export type PlaylistItem = { id: string; title: string; artist: string; moment: string; note: string };

export type MonogramDesign = { style: string; color: string; order: "bride-first" | "groom-first"; showDate: boolean };
export type CardDesign = {
  theme: string;
  lang: "ms" | "en";
  primary: string;
  accent: string;
  background: string;
  headingFont: string;
  frame: "arch" | "border" | "none";
  showMonogram: boolean;
  texts: Record<string, string>;
};
export type Designs = { monogram: Partial<MonogramDesign>; card: Partial<CardDesign> };

const playlistRemote = plannerList<PlaylistItem>(
  "playlist_items", "sort",
  (r) => ({ id: String(r.id), title: String(r.title), artist: (r.artist as string) ?? "", moment: String(r.moment), note: (r.note as string) ?? "" }),
  (p, i) => ({ title: p.title, artist: p.artist || null, moment: p.moment, note: p.note || null, sort: i }),
);

const designsRemote: Remote<Designs> = {
  async load(ctx) {
    const id = await getWeddingId(ctx);
    const { data, error } = await ctx.sb.from("wedding_designs").select("monogram, card").eq("wedding_id", id).maybeSingle();
    if (error) throw error;
    return { monogram: data?.monogram ?? {}, card: data?.card ?? {} };
  },
  async save(ctx, _prev, next) {
    const id = await getWeddingId(ctx);
    const { error } = await ctx.sb
      .from("wedding_designs")
      .upsert({ wedding_id: id, monogram: next.monogram, card: next.card, updated_at: new Date().toISOString() });
    if (error) throw error;
  },
};

const NONE_PLAYLIST: PlaylistItem[] = [];
const EMPTY_DESIGNS: Designs = { monogram: {}, card: {} };

export const usePlaylist = hook("playlist", NONE_PLAYLIST, NONE_PLAYLIST, playlistRemote);
export const useDesigns = hook("designs", EMPTY_DESIGNS, EMPTY_DESIGNS, designsRemote);
