export type Locale = "en" | "ms";

export interface State {
  code: string;
  name: string;
}

export interface Category {
  id: string;
  slug: string;
  name_en: string;
  name_ms: string;
  icon: IconName;
  is_active: boolean;
}

export type IconName =
  | "venue"
  | "catering"
  | "bridal"
  | "camera"
  | "makeup"
  | "decor"
  | "invitation"
  | "planner"
  | "music";

export type VendorStatus = "pending" | "approved" | "rejected" | "suspended";

export interface Package {
  id: string;
  vendor_id: string;
  name: string;
  description: string;
  price: number;
  unit: "package" | "per_pax" | "per_hour" | "per_day";
  inclusions: string[];
}

export interface Review {
  id: string;
  vendor_id: string;
  author: string;
  vendor_name?: string;
  rating: number;
  title: string;
  body: string;
  wedding_date: string;
  status: "pending" | "published" | "hidden";
  created_at: string;
}

export interface Availability {
  date: string; // YYYY-MM-DD
  status: "available" | "limited" | "booked";
}

export interface Vendor {
  id: string;
  slug: string;
  business_name: string;
  category_slug: string;
  state_code: string;
  city: string;
  tagline: string;
  description_en: string;
  description_ms: string;
  price_from: number;
  price_to: number;
  capacity_max?: number;
  whatsapp: string;
  email: string;
  instagram?: string;
  website?: string;
  tone: Tone;
  photos: { caption: string; tone: Tone; url?: string }[];
  cover_url?: string;
  status: VendorStatus;
  is_featured: boolean;
  rating_avg: number;
  review_count: number;
  created_at: string;
}

export type Tone = "blush" | "champagne" | "sage" | "rose" | "ivory" | "dusk";

export interface Post {
  slug: string;
  title_en: string;
  title_ms: string;
  excerpt_en: string;
  excerpt_ms: string;
  body_en: string[];
  body_ms: string[];
  topic: string;
  tone: Tone;
  published_at: string;
  read_minutes: number;
}

export interface RealWedding {
  slug: string;
  title: string;
  couple: string;
  state_code: string;
  wedding_date: string;
  theme: string;
  story: string[];
  tone: Tone;
  vendor_slugs: string[];
}

export interface Enquiry {
  id: string;
  vendor_id: string;
  name: string;
  email: string;
  phone: string;
  event_date: string;
  guest_count: number;
  budget: number;
  message: string;
  status: "new" | "replied" | "booked" | "closed";
  created_at: string;
}

export interface VendorFilters {
  q?: string;
  category?: string;
  state?: string;
  min?: number;
  max?: number;
  rating?: number;
  date?: string;
  sort?: "recommended" | "rating" | "price_asc" | "price_desc";
}
