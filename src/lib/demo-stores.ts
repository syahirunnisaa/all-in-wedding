"use client";
/**
 * Demo-mode stores for dashboards, planner and admin. Each keeps its data in this browser.
 * With Supabase connected, replace these hooks with queries on the matching tables
 * (vendors, packages, vendor_photos, vendor_availability, enquiries, weddings, checklist_items,
 * budget_items, guests, saved_vendors, reviews, categories); the shapes match.
 */
import { BUDGET_TEMPLATE, CATEGORIES, CHECKLIST_TEMPLATE, PACKAGES, REVIEWS, VENDORS } from "./sample-data";
import { useStore } from "./store";
import type { Availability, Category, Enquiry, Package, Review, Vendor, VendorStatus } from "./types";

// ---------- Vendor ----------
const DEMO_VENDOR: Vendor = { ...VENDORS[0] };
const DEMO_PACKAGES: Package[] = PACKAGES.filter((p) => p.vendor_id === DEMO_VENDOR.id);
const DEMO_ENQUIRIES: Enquiry[] = [
  { id: "e1", vendor_id: DEMO_VENDOR.id, name: "Sample couple", email: "couple@example.com", phone: "012-000 0000", event_date: "2027-03-13", guest_count: 600, budget: 25000, message: "Is the All-in Day package available in March? We'd like a site visit on a weekend.", status: "new", created_at: "2026-12-08T10:00:00Z" },
  { id: "e2", vendor_id: DEMO_VENDOR.id, name: "Sample couple 2", email: "couple2@example.com", phone: "013-000 0000", event_date: "2027-05-22", guest_count: 400, budget: 18000, message: "Can we bring our own caterer?", status: "replied", created_at: "2026-12-02T08:30:00Z" },
];
const EMPTY_AVAIL: Record<string, Availability["status"]> = {};

export const useMyVendor = () => useStore<Vendor>("my-vendor", DEMO_VENDOR);
export const useMyPackages = () => useStore<Package[]>("my-packages", DEMO_PACKAGES);
export const useMyAvailability = () => useStore<Record<string, Availability["status"]>>("my-availability", EMPTY_AVAIL);
export const useMyPhotos = () => useStore<{ id: string; url?: string; caption: string; tone: Vendor["tone"] }[]>("my-photos", MY_PHOTOS);
const MY_PHOTOS = DEMO_VENDOR.photos.map((p, i) => ({ ...p, id: `ph${i}` }));

/** Enquiries saved from profile pages in demo mode, plus two examples for the demo vendor. */
export function useEnquiries() {
  return useStore<Enquiry[]>("enquiries", DEMO_ENQUIRIES);
}

// ---------- Couple planner ----------
export type Wedding = { partnerOne: string; partnerTwo: string; date: string; state: string; budget: number; guestTarget: number };
export type ChecklistItem = { id: string; phase: string; title: string; done: boolean; due?: string };
export type BudgetItem = { id: string; label: string; estimated: number; actual: number; paid: number };
export type Guest = { id: string; name: string; phone: string; side: "bride" | "groom" | "both"; group: string; pax: number; rsvp: "pending" | "attending" | "declined" };

const DEMO_WEDDING: Wedding = { partnerOne: "Partner 1", partnerTwo: "Partner 2", date: "2027-06-12", state: "SGR", budget: 60000, guestTarget: 800 };
const DEMO_CHECKLIST: ChecklistItem[] = CHECKLIST_TEMPLATE.map((c, i) => ({ id: `c${i}`, ...c, done: i < 4 }));
const DEMO_BUDGET: BudgetItem[] = BUDGET_TEMPLATE.map((b, i) => ({
  id: `b${i}`,
  label: b.label,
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

export const useWedding = () => useStore<Wedding>("wedding", DEMO_WEDDING);
export const useChecklist = () => useStore<ChecklistItem[]>("checklist", DEMO_CHECKLIST);
export const useBudget = () => useStore<BudgetItem[]>("budget", DEMO_BUDGET);
export const useGuests = () => useStore<Guest[]>("guests", DEMO_GUESTS);

// ---------- Admin ----------
const DEMO_STATUSES: Record<string, VendorStatus> = Object.fromEntries(VENDORS.map((v) => [v.id, v.status]));
const DEMO_FEATURED: Record<string, boolean> = Object.fromEntries(VENDORS.map((v) => [v.id, v.is_featured]));
const DEMO_REVIEWS: Review[] = REVIEWS;
const DEMO_CATEGORIES: Category[] = CATEGORIES;

export const useVendorStatuses = () => useStore<Record<string, VendorStatus>>("admin-vendor-status", DEMO_STATUSES);
export const useFeatured = () => useStore<Record<string, boolean>>("admin-featured", DEMO_FEATURED);
export const useAdminReviews = () => useStore<Review[]>("admin-reviews", DEMO_REVIEWS);
export const useAdminCategories = () => useStore<Category[]>("admin-categories", DEMO_CATEGORIES);
