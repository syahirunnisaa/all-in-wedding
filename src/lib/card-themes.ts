import type { CardDesign } from "./demo-stores";

export type CardTheme = { id: string; en: string; ms: string; primary: string; accent: string; background: string; headingFont: string; frame: CardDesign["frame"] };

export const CARD_THEMES: CardTheme[] = [
  { id: "songket", en: "Songket gold", ms: "Songket emas", primary: "#6B5229", accent: "#C6A66B", background: "#FBF5E9", headingFont: "caps", frame: "border" },
  { id: "garden", en: "Garden sage", ms: "Taman sage", primary: "#3F5137", accent: "#A3B59A", background: "#F4F7F1", headingFont: "script", frame: "arch" },
  { id: "blush", en: "Blush romance", ms: "Romantik merah jambu", primary: "#8A4F4A", accent: "#E2BFB6", background: "#FBF0EE", headingFont: "garamond", frame: "arch" },
  { id: "minimal", en: "Modern minimal", ms: "Moden ringkas", primary: "#2B2624", accent: "#C6A66B", background: "#FFFFFF", headingFont: "serif", frame: "none" },
  { id: "midnight", en: "Midnight royal", ms: "Diraja malam", primary: "#F4EAD8", accent: "#C6A66B", background: "#1F2A3A", headingFont: "caps", frame: "border" },
];

export const HEADING_FONTS: { id: string; label: string; css: string }[] = [
  { id: "serif", label: "Playfair Display", css: "var(--font-playfair), Georgia, serif" },
  { id: "script", label: "Great Vibes (script)", css: "var(--font-script), cursive" },
  { id: "caps", label: "Cinzel (capitals)", css: "var(--font-cinzel), Georgia, serif" },
  { id: "garamond", label: "Cormorant (italic)", css: "var(--font-cormorant), Georgia, serif" },
];

export const CARD_FIELDS = ["opening", "invite", "hosts", "groom", "bride", "date", "time", "venue", "address", "rsvp", "closing"] as const;
export type CardField = (typeof CARD_FIELDS)[number];

export const CARD_DEFAULTS: Record<"ms" | "en", Record<CardField, string>> = {
  ms: {
    opening: "Walimatul Urus",
    invite: "Dengan penuh kesyukuran, kami menjemput Dato' | Datin | Tuan | Puan | Encik | Cik seisi keluarga ke majlis perkahwinan anakanda kami",
    hosts: "",
    groom: "",
    bride: "",
    date: "",
    time: "11.00 pagi – 4.00 petang",
    venue: "",
    address: "",
    rsvp: "",
    closing: "Semoga kehadiran anda memeriahkan lagi majlis kami.",
  },
  en: {
    opening: "Wedding Reception",
    invite: "Together with their families, we joyfully invite you to celebrate the marriage of",
    hosts: "",
    groom: "",
    bride: "",
    date: "",
    time: "11:00 am – 4:00 pm",
    venue: "",
    address: "",
    rsvp: "",
    closing: "Your presence would make our day complete.",
  },
};

export const FIELD_LABELS: Record<"ms" | "en", Record<CardField, string>> = {
  ms: { opening: "Tajuk", invite: "Ayat jemputan", hosts: "Nama ibu bapa (tuan rumah)", groom: "Nama pengantin lelaki", bride: "Nama pengantin perempuan", date: "Tarikh", time: "Masa", venue: "Tempat", address: "Alamat", rsvp: "RSVP / hubungi", closing: "Ayat penutup" },
  en: { opening: "Heading", invite: "Invitation line", hosts: "Parents' names (hosts)", groom: "Groom's name", bride: "Bride's name", date: "Date", time: "Time", venue: "Venue", address: "Address", rsvp: "RSVP / contact", closing: "Closing line" },
};
