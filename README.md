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

1. Create a Supabase project.
2. In the SQL editor, run [`supabase/schema.sql`](supabase/schema.sql) (tables, row level security, storage bucket).
3. Copy `.env.example` to `.env.local` and fill in the URL and anon key.
4. Add categories and states (the values in `src/lib/sample-data.ts` can be inserted as-is).
5. Make yourself admin: `update profiles set role = 'admin' where id = '<your user id>';`

With keys present:

- Public pages (directory, profiles, packages, reviews, availability, blog) read from Supabase.
- Sign in / sign up (couple and vendor) use Supabase Auth; `/planner`, `/vendor/dashboard` and `/admin`
  are protected by role in `src/proxy.ts`.
- Enquiries from vendor profiles are inserted into `enquiries`.
- Vendor sign-up creates a `pending` vendor for admin approval.

Still on browser storage (next step): the planner tools, vendor dashboard editing and admin moderation.
Their hooks live in `src/lib/demo-stores.ts` with the same shapes as the tables, so each can be
swapped for Supabase queries one at a time.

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
