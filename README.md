# All-in Wedding

Malaysia's one-stop wedding platform: couples find venues, catering, bridal, photography and more
in one place, and vendors list their business to be found. Bahasa Melayu and English, prices in RM,
filters by state.

Built with Next.js 16 (App Router), Tailwind CSS 4 and Supabase (PostgreSQL + Auth + Storage).

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

Without Supabase keys the site runs in **demo mode**: all vendors, reviews and stories are fictional
sample data (`src/lib/sample-data.ts`), and the planner, vendor dashboard and admin panel save to the
browser only. Every page can be explored without signing in.

## Connect Supabase

Step-by-step guide: [`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md). In short: create a project, run
`supabase/schema.sql` then `supabase/seed.sql` in the SQL editor, and put the project URL and publishable
key in `.env.local`.

With keys present, everything runs on Supabase: public pages, sign-up and sign-in, role-protected
`/planner`, `/vendor/dashboard` and `/admin` (`src/proxy.ts`), enquiries, the vendor dashboard (listing,
packages, photo uploads to Storage, availability, enquiry inbox), the couple planner and admin moderation.
Client data hooks are in `src/lib/demo-stores.ts`; each switches between Supabase and browser storage.

To change the sample data, edit `src/lib/sample-data.ts` and run `node scripts/generate-seed.mts`.

## Where things are

| Path | What |
| --- | --- |
| `docs/ARCHITECTURE.md` | Sitemap, data model and design tokens |
| `src/app/` | Routes (see sitemap) |
| `src/components/Hero.tsx` | Home hero; set `HERO_VARIANT` to `"A"`, `"B"` or `"C"` |
| `src/lib/data.ts` | All server data access (Supabase or sample data) |
| `src/lib/i18n.ts` | English and Bahasa Melayu strings |
| `src/app/globals.css` | Design tokens and shared component classes |

## Photos

Pages show on-brand illustrated placeholders until a vendor uploads photos (`cover_url`,
`vendor_photos.url`). Real images are rendered with `next/image` from Supabase Storage.
