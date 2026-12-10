/**
 * SAMPLE DATA ONLY. Every business, person, phone number and review below is fictional,
 * written for demo mode. Replace by connecting Supabase (see README).
 */
import type { Category, Package, Post, RealWedding, Review, State, Tone, Vendor } from "./types";

export const STATES: State[] = [
  { code: "JHR", name: "Johor" },
  { code: "KDH", name: "Kedah" },
  { code: "KTN", name: "Kelantan" },
  { code: "MLK", name: "Melaka" },
  { code: "NSN", name: "Negeri Sembilan" },
  { code: "PHG", name: "Pahang" },
  { code: "PNG", name: "Pulau Pinang" },
  { code: "PRK", name: "Perak" },
  { code: "PLS", name: "Perlis" },
  { code: "SBH", name: "Sabah" },
  { code: "SWK", name: "Sarawak" },
  { code: "SGR", name: "Selangor" },
  { code: "TRG", name: "Terengganu" },
  { code: "KUL", name: "W.P. Kuala Lumpur" },
  { code: "LBN", name: "W.P. Labuan" },
  { code: "PJY", name: "W.P. Putrajaya" },
];

export const CATEGORIES: Category[] = [
  { id: "c1", slug: "venues", name_en: "Venues", name_ms: "Dewan & Lokasi", icon: "venue", is_active: true },
  { id: "c2", slug: "catering", name_en: "Catering", name_ms: "Katering", icon: "catering", is_active: true },
  { id: "c3", slug: "bridal", name_en: "Bridal Boutiques", name_ms: "Butik Pengantin", icon: "bridal", is_active: true },
  { id: "c4", slug: "photography", name_en: "Photo & Video", name_ms: "Foto & Video", icon: "camera", is_active: true },
  { id: "c5", slug: "makeup", name_en: "Makeup Artists", name_ms: "Jurusolek", icon: "makeup", is_active: true },
  { id: "c6", slug: "decor", name_en: "Decor & Pelamin", name_ms: "Dekorasi & Pelamin", icon: "decor", is_active: true },
  { id: "c7", slug: "invitations", name_en: "Invitation Cards", name_ms: "Kad Jemputan", icon: "invitation", is_active: true },
  { id: "c8", slug: "planners", name_en: "Wedding Planners", name_ms: "Perancang Perkahwinan", icon: "planner", is_active: true },
  { id: "c9", slug: "entertainment", name_en: "Entertainment", name_ms: "Hiburan", icon: "music", is_active: true },
];

type Seed = Omit<Vendor, "id" | "photos" | "status" | "created_at" | "rating_avg" | "review_count"> &
  Partial<Pick<Vendor, "status" | "created_at">>;

const tones: Tone[] = ["blush", "champagne", "sage", "rose", "ivory", "dusk"];

const seeds: Seed[] = [
  {
    slug: "laman-seri-garden-hall", business_name: "Laman Seri Garden Hall", category_slug: "venues", state_code: "SGR", city: "Shah Alam",
    tagline: "Glasshouse hall wrapped in a tropical garden",
    description_en: "A light-filled glasshouse hall set in two acres of landscaped garden, with a separate surau, bridal suite and parking for 300 cars. In-house catering or bring your own approved caterer.",
    description_ms: "Dewan kaca yang terang di tengah taman seluas dua ekar, lengkap dengan surau, bilik pengantin dan tempat letak kereta untuk 300 kenderaan. Katering dalaman atau katering luar yang diluluskan.",
    price_from: 18000, price_to: 45000, capacity_max: 800, whatsapp: "60120000001", email: "hello@lamanseri.example", instagram: "lamanseri.sample", tone: "sage", is_featured: true,
  },
  {
    slug: "dewan-cahaya-heritage", business_name: "Dewan Cahaya Heritage", category_slug: "venues", state_code: "MLK", city: "Melaka Tengah",
    tagline: "Restored colonial ballroom by the river",
    description_en: "A restored 1920s ballroom with chandeliers, timber floors and a riverside terrace for akad nikah at golden hour.",
    description_ms: "Dewan tari era 1920-an yang dipulihara dengan candelier, lantai kayu dan teres tepi sungai untuk akad nikah waktu senja.",
    price_from: 12000, price_to: 30000, capacity_max: 500, whatsapp: "60120000002", email: "events@cahaya.example", tone: "champagne", is_featured: true,
  },
  {
    slug: "rumah-kebun-raya", business_name: "Rumah Kebun Raya", category_slug: "venues", state_code: "NSN", city: "Seremban",
    tagline: "Kampung-style outdoor wedding grounds",
    description_en: "Traditional wooden house and open lawn for garden kenduri, with canopy, tables and generator provided.",
    description_ms: "Rumah kayu tradisional dan laman terbuka untuk kenduri taman, termasuk kanopi, meja dan janakuasa.",
    price_from: 6000, price_to: 15000, capacity_max: 1000, whatsapp: "60120000003", email: "kebunraya@example.com", tone: "blush", is_featured: false,
  },
  {
    slug: "dapur-nenek-catering", business_name: "Dapur Nenek Catering", category_slug: "catering", state_code: "SGR", city: "Kajang",
    tagline: "Nasi minyak and lauk kampung done properly",
    description_en: "Family-run halal caterer known for nasi minyak, ayam masak merah and dalca. Buffet or hidang, minimum 300 pax.",
    description_ms: "Katering halal keluarga yang terkenal dengan nasi minyak, ayam masak merah dan dalca. Bufet atau hidang, minimum 300 pax.",
    price_from: 18, price_to: 38, whatsapp: "60120000004", email: "order@dapurnenek.example", tone: "champagne", is_featured: true,
  },
  {
    slug: "saffron-and-pandan", business_name: "Saffron & Pandan", category_slug: "catering", state_code: "KUL", city: "Kuala Lumpur",
    tagline: "Modern Malaysian menus for city weddings",
    description_en: "Contemporary halal menus that mix Malay, Indian and Western dishes, with live stations and dessert tables.",
    description_ms: "Menu halal kontemporari yang menggabungkan hidangan Melayu, India dan Barat, dengan stesen langsung dan meja pencuci mulut.",
    price_from: 35, price_to: 85, whatsapp: "60120000005", email: "hello@saffronpandan.example", tone: "rose", is_featured: false,
  },
  {
    slug: "butik-anggun-rose", business_name: "Butik Anggun Rose", category_slug: "bridal", state_code: "JHR", city: "Johor Bahru",
    tagline: "Songket, lace and modern baju nikah",
    description_en: "Rental and custom-made bridal wear for nikah, sanding and reception, with matching outfits for the groom.",
    description_ms: "Sewaan dan tempahan baju pengantin untuk nikah, sanding dan resepsi, lengkap dengan pakaian sedondon untuk pengantin lelaki.",
    price_from: 1200, price_to: 8000, whatsapp: "60120000006", email: "anggunrose@example.com", instagram: "anggunrose.sample", tone: "blush", is_featured: true,
  },
  {
    slug: "kasih-atelier", business_name: "Kasih Atelier", category_slug: "bridal", state_code: "PNG", city: "George Town",
    tagline: "Made-to-measure gowns in quiet luxury",
    description_en: "A small atelier making made-to-measure gowns and kebaya with hand-beaded detail. Three fittings included.",
    description_ms: "Atelier kecil yang menjahit gaun dan kebaya mengikut ukuran dengan sulaman manik tangan. Termasuk tiga sesi cubaan.",
    price_from: 3500, price_to: 15000, whatsapp: "60120000007", email: "studio@kasihatelier.example", tone: "ivory", is_featured: false,
  },
  {
    slug: "lensa-senja-studio", business_name: "Lensa Senja Studio", category_slug: "photography", state_code: "SGR", city: "Petaling Jaya",
    tagline: "Candid, film-toned wedding stories",
    description_en: "Two-photographer team for candid coverage of nikah, sanding and outdoor sessions, plus cinematic highlight films.",
    description_ms: "Pasukan dua jurugambar untuk liputan candid majlis nikah, sanding dan sesi luar, serta video sinematik.",
    price_from: 2800, price_to: 9500, whatsapp: "60120000008", email: "book@lensasenja.example", instagram: "lensasenja.sample", tone: "dusk", is_featured: true,
  },
  {
    slug: "bingkai-kayangan", business_name: "Bingkai Kayangan", category_slug: "photography", state_code: "SBH", city: "Kota Kinabalu",
    tagline: "Island and mountain pre-wedding shoots",
    description_en: "Destination photography around Sabah, from Kinabalu sunrise sessions to island beach portraits.",
    description_ms: "Fotografi destinasi di sekitar Sabah, dari sesi matahari terbit di Kinabalu hingga potret pantai di pulau.",
    price_from: 3200, price_to: 12000, whatsapp: "60120000009", email: "hi@bingkaikayangan.example", tone: "sage", is_featured: false,
  },
  {
    slug: "seri-wajah-makeup", business_name: "Seri Wajah Makeup", category_slug: "makeup", state_code: "PRK", city: "Ipoh",
    tagline: "Soft glam that lasts from akad to evening",
    description_en: "Bridal makeup and tudung styling, long-wear airbrush finish, trial session included in full packages.",
    description_ms: "Solekan pengantin dan gaya tudung, kemasan airbrush tahan lama, sesi percubaan termasuk dalam pakej penuh.",
    price_from: 800, price_to: 3500, whatsapp: "60120000010", email: "seriwajah@example.com", tone: "rose", is_featured: true,
  },
  {
    slug: "glow-by-aina", business_name: "Glow by Aina", category_slug: "makeup", state_code: "KUL", city: "Kuala Lumpur",
    tagline: "Fresh, natural bridal skin",
    description_en: "Natural, skin-first bridal makeup with on-site touch-ups and family makeup add-ons.",
    description_ms: "Solekan pengantin natural yang mengutamakan kulit, dengan sentuhan semula di lokasi dan tambahan solekan keluarga.",
    price_from: 1200, price_to: 4000, whatsapp: "60120000011", email: "aina@glow.example", tone: "blush", is_featured: false, status: "pending",
  },
  {
    slug: "pelamin-indera", business_name: "Pelamin Indera", category_slug: "decor", state_code: "KTN", city: "Kota Bharu",
    tagline: "Hand-carved pelamin and floral arches",
    description_en: "Traditional and modern pelamin with hand-carved panels, fresh florals and lighting design.",
    description_ms: "Pelamin tradisional dan moden dengan panel ukiran tangan, bunga segar dan reka bentuk lampu.",
    price_from: 3000, price_to: 20000, whatsapp: "60120000012", email: "indera@example.com", tone: "champagne", is_featured: true,
  },
  {
    slug: "bunga-dan-benang", business_name: "Bunga & Benang", category_slug: "decor", state_code: "SWK", city: "Kuching",
    tagline: "Garden-style florals with Borneo textiles",
    description_en: "Floral design that weaves in pua kumbu and songket accents for receptions and outdoor ceremonies.",
    description_ms: "Reka bentuk bunga yang menggabungkan aksen pua kumbu dan songket untuk resepsi dan majlis luar.",
    price_from: 2500, price_to: 12000, whatsapp: "60120000013", email: "hello@bungabenang.example", tone: "sage", is_featured: false,
  },
  {
    slug: "kad-teratai", business_name: "Kad Teratai", category_slug: "invitations", state_code: "KDH", city: "Alor Setar",
    tagline: "Letterpress cards and digital e-kad",
    description_en: "Letterpress and foil invitation cards with matching digital e-kad, RSVP page and door gift tags.",
    description_ms: "Kad jemputan letterpress dan foil dengan e-kad digital sepadan, halaman RSVP dan tag cenderahati.",
    price_from: 2, price_to: 12, whatsapp: "60120000014", email: "order@kadteratai.example", tone: "ivory", is_featured: false,
  },
  {
    slug: "majlis-indah-planners", business_name: "Majlis Indah Planners", category_slug: "planners", state_code: "PJY", city: "Putrajaya",
    tagline: "Full planning and on-the-day coordination",
    description_en: "From budget and vendor shortlist to the timeline on the day, our team handles the details so your families can enjoy it.",
    description_ms: "Dari bajet dan senarai vendor hingga jadual pada hari majlis, pasukan kami uruskan butirannya supaya keluarga anda boleh menikmatinya.",
    price_from: 5000, price_to: 25000, whatsapp: "60120000015", email: "plan@majlisindah.example", tone: "dusk", is_featured: true,
  },
  {
    slug: "irama-kompang-troupe", business_name: "Irama Kompang Troupe", category_slug: "entertainment", state_code: "TRG", city: "Kuala Terengganu",
    tagline: "Kompang, silat and acoustic sets",
    description_en: "Kompang procession for the groom's arrival, silat performance and acoustic band for the reception.",
    description_ms: "Perarakan kompang untuk ketibaan pengantin lelaki, persembahan silat dan kumpulan akustik untuk resepsi.",
    price_from: 900, price_to: 4500, whatsapp: "60120000016", email: "irama@example.com", tone: "rose", is_featured: false,
  },
];

const photoCaptions = ["Main view", "Details", "Evening", "Couple moment", "Setup", "Close-up"];

export const VENDORS: Vendor[] = seeds.map((s, i) => ({
  ...s,
  id: `v${i + 1}`,
  status: s.status ?? "approved",
  created_at: s.created_at ?? `2026-0${(i % 9) + 1}-1${i % 9}`,
  rating_avg: 0,
  review_count: 0,
  photos: photoCaptions.map((caption, j) => ({ caption, tone: tones[(i + j) % tones.length] })),
}));

const pkgTemplates: Record<string, Omit<Package, "id" | "vendor_id">[]> = {
  venues: [
    { name: "Akad Nikah", description: "Half-day hall for the solemnisation ceremony.", price: 0, unit: "package", inclusions: ["4 hours", "Bridal suite", "Basic sound system", "Up to 200 guests"] },
    { name: "Reception", description: "Full-day hall with setup and cleaning.", price: 0, unit: "package", inclusions: ["10 hours", "Tables & chairs", "Air-conditioning", "Parking"] },
    { name: "All-in Day", description: "Nikah and reception on one day.", price: 0, unit: "package", inclusions: ["Full day", "Bridal suite", "Pelamin area", "Event manager"] },
  ],
  catering: [
    { name: "Classic Buffet", description: "Nasi minyak with three lauk and dessert.", price: 0, unit: "per_pax", inclusions: ["Nasi minyak", "3 lauk", "Air sirap", "Servers"] },
    { name: "Premium Buffet", description: "Five dishes plus a live station.", price: 0, unit: "per_pax", inclusions: ["5 lauk", "Live station", "Dessert table", "Canopy"] },
  ],
  default: [
    { name: "Essential", description: "Our most popular starter package.", price: 0, unit: "package", inclusions: ["Consultation", "Core service", "Same-day support"] },
    { name: "Signature", description: "More coverage and finishing touches.", price: 0, unit: "package", inclusions: ["Everything in Essential", "Extra hours", "Premium materials"] },
    { name: "Grand", description: "Everything, for the full celebration.", price: 0, unit: "package", inclusions: ["Everything in Signature", "Second team member", "Priority booking"] },
  ],
};

export const PACKAGES: Package[] = VENDORS.flatMap((v) => {
  const tpl = pkgTemplates[v.category_slug] ?? pkgTemplates.default;
  return tpl.map((p, j) => {
    const t = tpl.length === 1 ? 0 : j / (tpl.length - 1);
    const price = Math.round((v.price_from + (v.price_to - v.price_from) * t) / (v.price_from < 100 ? 1 : 100)) * (v.price_from < 100 ? 1 : 100);
    return { ...p, id: `${v.id}-p${j + 1}`, vendor_id: v.id, price };
  });
});

const reviewers = ["Aisyah & Hakim", "Mei Ling & Daniel", "Nurul & Faiz", "Priya & Arjun", "Farah & Imran", "Sofia & Adam"];
const reviewBodies = [
  { t: "Exactly what we hoped for", b: "Responsive from the first WhatsApp, clear about pricing in RM and nothing was a surprise on the day." },
  { t: "Our families loved it", b: "Everyone kept asking who we booked. Setup was early and the team stayed calm through the rain." },
  { t: "Worth every ringgit", b: "Not the cheapest quote we had, but the quality and care made it the right choice." },
  { t: "Smooth and professional", b: "They followed our timeline to the minute and handled last-minute changes from both families." },
];

export const REVIEWS: Review[] = VENDORS.flatMap((v, i) => {
  const count = 2 + (i % 3);
  return Array.from({ length: count }, (_, j) => {
    const body = reviewBodies[(i + j) % reviewBodies.length];
    return {
      id: `${v.id}-r${j + 1}`,
      vendor_id: v.id,
      author: reviewers[(i + j) % reviewers.length],
      rating: (i + j) % 5 === 0 ? 4 : 5,
      title: body.t,
      body: body.b,
      wedding_date: `2026-${String(((i + j) % 9) + 1).padStart(2, "0")}-${String(((i * 3 + j) % 27) + 1).padStart(2, "0")}`,
      status: j === count - 1 && i % 4 === 0 ? "pending" : "published",
      created_at: `2026-${String(((i + j) % 9) + 2).padStart(2, "0")}-05`,
    } satisfies Review;
  });
});

// Derive rating aggregates from published reviews (mirrors the DB trigger).
for (const v of VENDORS) {
  const pub = REVIEWS.filter((r) => r.vendor_id === v.id && r.status === "published");
  v.review_count = pub.length;
  v.rating_avg = pub.length ? Math.round((pub.reduce((a, r) => a + r.rating, 0) / pub.length) * 10) / 10 : 0;
}

export const POSTS: Post[] = [
  {
    slug: "wedding-budget-malaysia-guide", topic: "Budget", tone: "champagne", published_at: "2026-11-20", read_minutes: 6,
    title_en: "How to plan a wedding budget in Malaysia", title_ms: "Cara merancang bajet perkahwinan di Malaysia",
    excerpt_en: "Split your budget across hantaran, venue, catering and the rest, with a simple template you can adjust.",
    excerpt_ms: "Bahagikan bajet anda untuk hantaran, dewan, katering dan lain-lain dengan templat ringkas yang boleh diubah.",
    body_en: [
      "Start with one number you are both comfortable with, then work backwards. Many couples find catering and venue take the largest share, often around half of the total.",
      "List fixed costs first (mas kahwin, hantaran, nikah fees), then the big vendors, then the small things that add up: door gifts, printing, transport.",
      "Keep 10% aside for surprises. Track every deposit in the budget tracker so you always know what is still owed.",
    ],
    body_ms: [
      "Mulakan dengan satu jumlah yang selesa untuk anda berdua, kemudian kira ke belakang. Ramai pasangan dapati katering dan dewan mengambil bahagian terbesar, selalunya sekitar separuh jumlah.",
      "Senaraikan kos tetap dahulu (mas kahwin, hantaran, yuran nikah), kemudian vendor utama, kemudian perkara kecil yang menambah: cenderahati, cetakan, pengangkutan.",
      "Simpan 10% untuk kejutan. Rekod setiap deposit dalam penjejak bajet supaya anda tahu baki yang perlu dibayar.",
    ],
  },
  {
    slug: "12-month-wedding-checklist", topic: "Planning", tone: "sage", published_at: "2026-11-02", read_minutes: 8,
    title_en: "The 12-month wedding checklist", title_ms: "Senarai semak perkahwinan 12 bulan",
    excerpt_en: "What to book first, what can wait, and the paperwork you should not leave to the last month.",
    excerpt_ms: "Apa yang perlu ditempah dahulu, apa yang boleh tunggu, dan dokumen yang tidak patut ditangguh.",
    body_en: [
      "12 months out: agree on the date, budget and guest estimate, then book the venue. Popular dates during school holidays go first.",
      "9 to 6 months: book caterer, photographer, bridal and makeup. Attend the marriage course and start the nikah application.",
      "3 months to the day: send invitations, confirm final numbers, and share one timeline with every vendor.",
    ],
    body_ms: [
      "12 bulan sebelum: setuju tarikh, bajet dan anggaran tetamu, kemudian tempah dewan. Tarikh popular semasa cuti sekolah cepat habis.",
      "9 hingga 6 bulan: tempah katering, jurugambar, butik dan jurusolek. Hadiri kursus perkahwinan dan mulakan permohonan nikah.",
      "3 bulan hingga hari majlis: hantar jemputan, sahkan jumlah akhir dan kongsi satu jadual dengan semua vendor.",
    ],
  },
  {
    slug: "choosing-your-pelamin", topic: "Decor", tone: "blush", published_at: "2026-10-15", read_minutes: 5,
    title_en: "Choosing a pelamin that suits your venue", title_ms: "Memilih pelamin yang sesuai dengan dewan",
    excerpt_en: "Ceiling height, lighting and your photos all matter more than the trend of the year.",
    excerpt_ms: "Ketinggian siling, pencahayaan dan gambar anda lebih penting daripada trend semasa.",
    body_en: [
      "Measure the stage and ceiling before you look at designs. A tall arch looks cramped under a low ceiling.",
      "Ask your decorator for photos of their work in your actual venue, under the venue's own lighting.",
      "Plan where the photographer will stand. The best pelamin leaves room for family portraits on both sides.",
    ],
    body_ms: [
      "Ukur pentas dan siling sebelum melihat reka bentuk. Gerbang tinggi kelihatan sempit di bawah siling rendah.",
      "Minta gambar hasil kerja dekorator di dewan anda sendiri, di bawah lampu dewan itu.",
      "Rancang di mana jurugambar akan berdiri. Pelamin terbaik memberi ruang untuk potret keluarga di kedua-dua sisi.",
    ],
  },
  {
    slug: "questions-to-ask-your-caterer", topic: "Vendors", tone: "rose", published_at: "2026-09-28", read_minutes: 4,
    title_en: "10 questions to ask your caterer", title_ms: "10 soalan untuk katering anda",
    excerpt_en: "Halal certification, food tasting, overtime and the per-pax price: get it in writing.",
    excerpt_ms: "Sijil halal, rasa makanan, kerja lebih masa dan harga seorang: pastikan semuanya bertulis.",
    body_en: [
      "Ask whether the price per pax includes servers, canopy, cutlery and cleaning, or whether those are extras.",
      "Book a tasting and bring a family member whose opinion matters on the day.",
      "Confirm what happens if more guests arrive than planned, and how leftover food is handled.",
    ],
    body_ms: [
      "Tanya sama ada harga seorang termasuk pelayan, kanopi, kutleri dan pembersihan, atau semua itu caj tambahan.",
      "Tempah sesi rasa makanan dan bawa ahli keluarga yang pendapatnya penting pada hari itu.",
      "Sahkan apa berlaku jika tetamu lebih ramai daripada jangkaan, dan bagaimana lebihan makanan diuruskan.",
    ],
  },
];

export const REAL_WEDDINGS: RealWedding[] = [
  {
    slug: "garden-nikah-shah-alam", title: "A garden nikah in soft sage", couple: "Sample couple A", state_code: "SGR", wedding_date: "2026-06-13", theme: "Garden, sage and ivory", tone: "sage",
    vendor_slugs: ["laman-seri-garden-hall", "dapur-nenek-catering", "lensa-senja-studio", "seri-wajah-makeup"],
    story: ["An illustrative story for demo mode: a morning akad under the glasshouse, followed by a relaxed garden lunch for 600 guests.", "The couple kept the palette to sage, ivory and a touch of gold so the garden could do the rest."],
  },
  {
    slug: "heritage-ballroom-melaka", title: "Golden hour by the river", couple: "Sample couple B", state_code: "MLK", wedding_date: "2026-08-22", theme: "Heritage, champagne and candlelight", tone: "champagne",
    vendor_slugs: ["dewan-cahaya-heritage", "butik-anggun-rose", "pelamin-indera"],
    story: ["An illustrative story for demo mode: the ballroom's chandeliers set the tone for a champagne and candlelight reception.", "A kompang procession met the groom at the riverside terrace."],
  },
  {
    slug: "kampung-kenduri-seremban", title: "A kampung kenduri for 1,000", couple: "Sample couple C", state_code: "NSN", wedding_date: "2026-04-04", theme: "Traditional, blush and songket", tone: "blush",
    vendor_slugs: ["rumah-kebun-raya", "dapur-nenek-catering", "irama-kompang-troupe"],
    story: ["An illustrative story for demo mode: three generations gathered at a wooden house for a traditional kenduri.", "Hidang-style lunch, songket details and a silat welcome made it feel like home."],
  },
];

/** Planner starting templates (copied into the couple's own data). */
export const CHECKLIST_TEMPLATE: { phase: string; title: string }[] = [
  { phase: "12+ months", title: "Agree on wedding date and budget" },
  { phase: "12+ months", title: "Estimate guest numbers with both families" },
  { phase: "12+ months", title: "Book the venue" },
  { phase: "9-12 months", title: "Book caterer and arrange a tasting" },
  { phase: "9-12 months", title: "Book photographer / videographer" },
  { phase: "9-12 months", title: "Attend the pre-marriage course (kursus pra-perkahwinan)" },
  { phase: "6-9 months", title: "Choose bridal boutique and first fitting" },
  { phase: "6-9 months", title: "Book makeup artist and trial" },
  { phase: "6-9 months", title: "Submit marriage application to the religious office" },
  { phase: "3-6 months", title: "Order invitation cards and e-kad" },
  { phase: "3-6 months", title: "Book pelamin and decor" },
  { phase: "3-6 months", title: "Prepare hantaran and door gifts" },
  { phase: "1-3 months", title: "Send invitations and track RSVP" },
  { phase: "1-3 months", title: "Confirm final guest numbers with caterer" },
  { phase: "Final month", title: "Share the day's timeline with every vendor" },
  { phase: "Final month", title: "Pay remaining balances" },
];

export const BUDGET_TEMPLATE: { label: string; pct: number }[] = [
  { label: "Venue", pct: 0.22 },
  { label: "Catering", pct: 0.3 },
  { label: "Bridal & attire", pct: 0.1 },
  { label: "Photo & video", pct: 0.1 },
  { label: "Makeup", pct: 0.04 },
  { label: "Decor & pelamin", pct: 0.1 },
  { label: "Invitations & door gifts", pct: 0.04 },
  { label: "Hantaran & mas kahwin", pct: 0.06 },
  { label: "Contingency", pct: 0.04 },
];
