# Connect All-in Wedding to Supabase

About 15 minutes. You need a free Supabase account and the project folder on your computer.

> Keep your keys private. Put them only in `.env.local` on your computer. Never paste them into chat,
> email, GitHub or screenshots. `.env.local` is already ignored by git.

## 1. Create the project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and sign in.
2. Click **New project**.
3. Name: `all-in-wedding`. Region: **Southeast Asia (Singapore)**, closest to Malaysian users.
4. Set a strong database password and save it in your password manager. The website doesn't need it.
5. Click **Create new project** and wait a minute or two.

## 2. Create the tables

1. In the left menu open **SQL Editor**, then **New query**.
2. Open `supabase/schema.sql` from the project folder, copy everything, paste it in, click **Run**.
   You should see "Success. No rows returned".
3. Open another **New query**, paste all of `supabase/seed.sql`, click **Run**.
   This adds the 16 states and territories, 9 categories, and the fictional sample vendors, packages,
   reviews, tips and real-wedding stories.

Run `schema.sql` only once. `seed.sql` is safe to run again.

**Already ran `schema.sql` before the playlist, monogram and wedding card features were added?**
Run `supabase/migrations/002_couple_features.sql` once as well.

## 3. Sign-in settings

1. Open **Authentication > URL Configuration**. Set **Site URL** to `http://localhost:3000`
   (change it to your real domain when the site goes live).
2. Optional while testing: **Authentication > Sign In / Providers > Email**, turn off
   **Confirm email** so new test accounts can sign in straight away. Turn it back on before launch.

## 4. Add the keys on your computer

1. In Supabase, open **Project Settings > Data API** and copy the **Project URL**.
2. Open **Project Settings > API Keys** and copy the **Publishable key** (starts with `sb_publishable_`).
   Do not use the secret key; the website never needs it.
3. In `C:\all-in-wedding`, make a copy of `.env.example` and name it `.env.local`.
4. Open `.env.local` in Notepad and paste the two values after the `=` signs:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

5. Save, then restart the site: in the terminal press `Ctrl + C`, then run `npm run dev` again.

The yellow "Demo mode" bar at the top disappears once the keys are picked up.

## 5. Make yourself admin

1. On the site, go to **/register** and create your own account.
2. In Supabase **SQL Editor**, run (with your email):

   ```sql
   update profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

3. Sign in at **/login**. You'll land on the admin panel.

## 6. Check it works

- **/vendors** shows the sample vendors from the database.
- Sign up a test vendor at **/vendor/register**. It appears in **Admin > Vendors** as pending; approve it
  and it shows in the directory.
- As the vendor, add a package, upload a photo and mark a date as booked. Refresh: the changes stay.
- Send an enquiry from a vendor's page; it appears in that vendor's **Enquiries**.
- Sign up a couple at **/register**. The planner starts with a checklist and budget; edits are saved.

## What lives where

| Feature | Supabase table |
| --- | --- |
| Accounts and roles | `auth.users`, `profiles` |
| Vendor listing, packages, photos, dates | `vendors`, `packages`, `vendor_photos` (+ storage bucket `vendor-photos`), `vendor_availability` |
| Enquiries | `enquiries` |
| Reviews | `reviews` (admin publishes) |
| Planner | `weddings`, `checklist_items`, `budget_items`, `guests`, `saved_vendors`, `playlist_items`, `wedding_designs` (monogram + card) |
| Content | `categories`, `posts`, `real_weddings` |

Row level security is on for every table: couples only see their own planner, vendors only edit
their own listing and can't approve themselves, and only admins can moderate.
