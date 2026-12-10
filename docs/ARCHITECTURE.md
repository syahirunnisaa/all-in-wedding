# All-in Wedding · Architecture

## Sitemap

```
/                               Home: hero + search, categories, featured vendors, real weddings, tips
/vendors                        Directory: filters (category, state, price range, rating) + vendor cards
/vendors/[slug]                 Vendor profile: gallery, packages (RM), reviews, availability, WhatsApp + enquiry form
/inspiration                    Real weddings
/inspiration/[slug]             Real wedding story + vendors used
/blog                           Tips & guides
/blog/[slug]                    Article
/login                          Sign in (couple / vendor / admin)
/register                       Couple sign-up
/vendor/register                Vendor sign-up (business details → pending approval)
/vendor/dashboard               Vendor overview (views, enquiries, rating)
/vendor/dashboard/listing       Edit business profile
/vendor/dashboard/packages      Manage packages & pricing
/vendor/dashboard/photos        Manage gallery
/vendor/dashboard/availability  Mark booked / limited dates
/vendor/dashboard/enquiries     Enquiry inbox
/planner                        Couple overview (countdown, progress)
/planner/checklist              Checklist & timeline
/planner/budget                 Budget tracker
/planner/guests                 Guest list & RSVP
/planner/saved                  Saved vendors
/planner/playlist               Wedding song suggestions + playlist
/planner/monogram               Bride & groom initials, 7 monogram styles, PNG download
/planner/card                   Wedding card theme editor, print / save as PDF
/admin                          Admin overview
/admin/vendors                  Approve / reject / feature vendors
/admin/categories               Manage categories
/admin/reviews                  Moderate reviews
/sitemap.xml, /robots.txt       SEO
```

Language: English and Bahasa Melayu, switched with the BM | EN toggle (stored in a `locale` cookie).
Prices are always in RM. Malaysia's 13 states and 3 federal territories are the location filter.

## Data

PostgreSQL on Supabase. Full DDL with row level security is in [`supabase/schema.sql`](../supabase/schema.sql).

| Table | Purpose |
| --- | --- |
| `profiles` | One per auth user, `role` = couple / vendor / admin |
| `states`, `categories` | Reference data (categories bilingual) |
| `vendors` | Business listing, status `pending → approved`, price range in RM, WhatsApp |
| `vendor_photos`, `packages`, `vendor_availability` | Vendor-owned children |
| `reviews` | 1–5 stars, `pending → published / hidden` by admin; trigger keeps vendor rating in sync |
| `enquiries` | Sent from the profile page, read by the vendor owner |
| `weddings`, `checklist_items`, `budget_items`, `guests`, `saved_vendors` | Couple planner |
| `posts`, `real_weddings`, `real_wedding_vendors` | Blog and inspiration |

## Demo mode

Without Supabase keys the app runs on sample data in `src/lib/sample-data.ts`
(all fictional businesses), and the planner, dashboards and admin keep changes in the
browser (localStorage). Add the keys from `.env.example` to switch reads and enquiries to Supabase.

## Design system

Tokens live in `src/app/globals.css` (`@theme`).

| Token | Hex | Use |
| --- | --- | --- |
| ivory | `#FBF8F3` | page ground |
| blush | `#F3DEDA` | soft fills, chips |
| rose | `#C97F7A` | hearts, highlights (not body text) |
| champagne | `#C6A66B` | lines, borders, focus ring |
| gold | `#8A6D3B` | accent text |
| sage | `#A3B59A` / sage-deep `#3F5137` | success, progress |
| ink | `#2B2624` | text, primary buttons |
| taupe | `#6E645C` | secondary text |

Type: Playfair Display (headings), Inter (body). Radius 14 inputs, 22 cards, pill buttons, arch-topped hero images.
Motion: fade-up on scroll, card lift + image zoom on hover; all off under `prefers-reduced-motion`.
