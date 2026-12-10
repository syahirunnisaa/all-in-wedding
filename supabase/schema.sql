-- All-in Wedding · PostgreSQL schema for Supabase
-- Run in the Supabase SQL editor (or `supabase db push`). Then run seed.sql for sample data.

create extension if not exists "pgcrypto";

-- ---------- Enums ----------
create type user_role       as enum ('couple', 'vendor', 'admin');
create type vendor_status   as enum ('pending', 'approved', 'rejected', 'suspended');
create type review_status   as enum ('pending', 'published', 'hidden');
create type enquiry_status  as enum ('new', 'replied', 'booked', 'closed');
create type availability_t  as enum ('available', 'limited', 'booked');
create type guest_side      as enum ('bride', 'groom', 'both');
create type rsvp_status     as enum ('pending', 'attending', 'declined');
create type price_unit      as enum ('package', 'per_pax', 'per_hour', 'per_day');
create type post_status     as enum ('draft', 'published');

-- ---------- Reference data ----------
create table states (
  code  text primary key,             -- e.g. 'SGR'
  name  text not null,                -- 'Selangor'
  sort  int  not null default 0
);

create table categories (
  id         uuid primary key default gen_random_uuid(),
  slug       text unique not null,
  name_en    text not null,
  name_ms    text not null,
  icon       text,                    -- icon key used by the UI
  sort       int  not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Users ----------
-- One row per auth.users row, created by trigger below.
create table profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  role       user_role not null default 'couple',
  full_name  text,
  phone      text,
  locale     text not null default 'en' check (locale in ('en', 'ms')),
  created_at timestamptz not null default now()
);

-- ---------- Vendors ----------
create table vendors (
  id             uuid primary key default gen_random_uuid(),
  owner_id       uuid references profiles(id) on delete cascade,  -- null for seeded sample listings
  slug           text unique not null,
  business_name  text not null,
  category_id    uuid not null references categories(id),
  state_code     text not null references states(code),
  city           text,
  tagline        text,
  description_en text,
  description_ms text,
  price_from     numeric(12,2),        -- RM
  price_to       numeric(12,2),        -- RM
  capacity_max   int,                  -- venues / caterers (pax)
  whatsapp       text,                 -- E.164, e.g. 60123456789
  email          text,
  website        text,
  instagram      text,
  cover_url      text,
  status         vendor_status not null default 'pending',
  is_featured    boolean not null default false,
  rating_avg     numeric(3,2) not null default 0,
  review_count   int not null default 0,
  approved_at    timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index vendors_filter_idx on vendors (status, category_id, state_code, price_from);

create table vendor_photos (
  id         uuid primary key default gen_random_uuid(),
  vendor_id  uuid not null references vendors(id) on delete cascade,
  url        text not null,            -- Supabase Storage public URL (bucket: vendor-photos)
  caption    text,
  sort       int not null default 0,
  created_at timestamptz not null default now()
);

create table packages (
  id          uuid primary key default gen_random_uuid(),
  vendor_id   uuid not null references vendors(id) on delete cascade,
  name        text not null,
  description text,
  price       numeric(12,2) not null,  -- RM
  unit        price_unit not null default 'package',
  inclusions  text[] not null default '{}',
  is_active   boolean not null default true,
  sort        int not null default 0,
  created_at  timestamptz not null default now()
);

create table vendor_availability (
  vendor_id uuid not null references vendors(id) on delete cascade,
  date      date not null,
  status    availability_t not null default 'booked',
  note      text,
  primary key (vendor_id, date)
);

create table reviews (
  id           uuid primary key default gen_random_uuid(),
  vendor_id    uuid not null references vendors(id) on delete cascade,
  author_id    uuid references profiles(id) on delete cascade,  -- null for seeded sample reviews
  author_name  text not null default 'Couple',  -- shown publicly (profiles are private)
  rating       int not null check (rating between 1 and 5),
  title        text,
  body         text not null,
  wedding_date date,
  status       review_status not null default 'pending',
  created_at   timestamptz not null default now(),
  unique (vendor_id, author_id)
);

create table enquiries (
  id          uuid primary key default gen_random_uuid(),
  vendor_id   uuid not null references vendors(id) on delete cascade,
  couple_id   uuid references profiles(id) on delete set null,
  package_id  uuid references packages(id) on delete set null,
  name        text not null,
  email       text not null,
  phone       text,
  event_date  date,
  guest_count int,
  budget      numeric(12,2),
  message     text not null,
  status      enquiry_status not null default 'new',
  created_at  timestamptz not null default now()
);

-- ---------- Couple planner ----------
create table weddings (
  id            uuid primary key default gen_random_uuid(),
  couple_id     uuid not null unique references profiles(id) on delete cascade,
  partner_one   text,
  partner_two   text,
  wedding_date  date,
  state_code    text references states(code),
  budget_total  numeric(12,2) not null default 0,
  guest_target  int,
  created_at    timestamptz not null default now()
);

create table checklist_items (
  id         uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references weddings(id) on delete cascade,
  title      text not null,
  phase      text not null,           -- '12+ months', '6-9 months', ...
  due_date   date,
  is_done    boolean not null default false,
  sort       int not null default 0
);

create table budget_items (
  id          uuid primary key default gen_random_uuid(),
  wedding_id  uuid not null references weddings(id) on delete cascade,
  category_id uuid references categories(id),
  label       text not null,
  estimated   numeric(12,2) not null default 0,
  actual      numeric(12,2) not null default 0,
  paid        numeric(12,2) not null default 0,
  sort        int not null default 0,
  vendor_id   uuid references vendors(id) on delete set null
);

create table guests (
  id         uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references weddings(id) on delete cascade,
  name       text not null,
  phone      text,
  side       guest_side not null default 'both',
  grp        text,                     -- 'Family', 'Office', ...
  pax        int not null default 1,
  rsvp       rsvp_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table saved_vendors (
  couple_id  uuid not null references profiles(id) on delete cascade,
  vendor_id  uuid not null references vendors(id) on delete cascade,
  note       text,
  created_at timestamptz not null default now(),
  primary key (couple_id, vendor_id)
);

-- ---------- Content ----------
create table posts (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  title_en     text not null,
  title_ms     text,
  excerpt_en   text,
  excerpt_ms   text,
  body_en      text not null,          -- Markdown
  body_ms      text,
  cover_url    text,
  topic        text,                   -- 'Budget', 'Adat & tradition', ...
  status       post_status not null default 'draft',
  published_at timestamptz,
  created_at   timestamptz not null default now()
);

create table real_weddings (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  title       text not null,
  couple      text not null,
  tone        text,
  state_code  text references states(code),
  wedding_date date,
  theme       text,
  story       text,
  cover_url   text,
  is_published boolean not null default false,
  created_at  timestamptz not null default now()
);

create table real_wedding_vendors (
  real_wedding_id uuid references real_weddings(id) on delete cascade,
  vendor_id       uuid references vendors(id) on delete cascade,
  primary key (real_wedding_id, vendor_id)
);

-- ---------- Triggers ----------
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, role)
  values (new.id,
          new.raw_user_meta_data->>'full_name',
          -- Only 'couple' or 'vendor' can be chosen at sign-up; admins are promoted by SQL.
          case when new.raw_user_meta_data->>'role' = 'vendor' then 'vendor'::user_role else 'couple'::user_role end);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function handle_new_user();

-- Keep rating_avg / review_count in sync with published reviews
create or replace function refresh_vendor_rating() returns trigger
language plpgsql security definer set search_path = public as $$
declare v uuid := coalesce(new.vendor_id, old.vendor_id);
begin
  update vendors set
    rating_avg   = coalesce((select round(avg(rating)::numeric, 2) from reviews where vendor_id = v and status = 'published'), 0),
    review_count = (select count(*) from reviews where vendor_id = v and status = 'published')
  where id = v;
  return null;
end $$;

create trigger reviews_rating_sync
  after insert or update or delete on reviews for each row execute function refresh_vendor_rating();

-- ---------- Row level security ----------
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

alter table states               enable row level security;
alter table categories           enable row level security;
alter table profiles             enable row level security;
alter table vendors              enable row level security;
alter table vendor_photos        enable row level security;
alter table packages             enable row level security;
alter table vendor_availability  enable row level security;
alter table reviews              enable row level security;
alter table enquiries            enable row level security;
alter table weddings             enable row level security;
alter table checklist_items      enable row level security;
alter table budget_items         enable row level security;
alter table guests               enable row level security;
alter table saved_vendors        enable row level security;
alter table posts                enable row level security;
alter table real_weddings        enable row level security;
alter table real_wedding_vendors enable row level security;

-- Public reference + content
create policy "read states"      on states     for select using (true);
create policy "read categories"  on categories for select using (is_active or is_admin());
create policy "admin categories" on categories for all using (is_admin()) with check (is_admin());
create policy "read posts"       on posts      for select using (status = 'published' or is_admin());
create policy "admin posts"      on posts      for all using (is_admin()) with check (is_admin());
create policy "read real weddings" on real_weddings for select using (is_published or is_admin());
create policy "admin real weddings" on real_weddings for all using (is_admin()) with check (is_admin());
create policy "read rw vendors"  on real_wedding_vendors for select using (true);

-- Profiles: self + admin
create policy "own profile"      on profiles for select using (id = auth.uid() or is_admin());
create policy "update own profile" on profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from profiles where id = auth.uid()));
create policy "admin profiles"   on profiles for update using (is_admin());

-- Vendors: public sees approved; owners see/edit their own; admins see all
create policy "read approved vendors" on vendors for select
  using (status = 'approved' or owner_id = auth.uid() or is_admin());
create policy "vendor creates own" on vendors for insert
  with check (owner_id = auth.uid() and status = 'pending' and is_featured = false);
create policy "vendor updates own" on vendors for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid()
              and status = (select status from vendors v where v.id = vendors.id)
              and is_featured = (select is_featured from vendors v where v.id = vendors.id));
create policy "admin vendors" on vendors for all using (is_admin()) with check (is_admin());

-- Vendor-owned child tables
create policy "read photos" on vendor_photos for select using (true);
create policy "owner photos" on vendor_photos for all
  using (exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()))
  with check (exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()));
create policy "read packages" on packages for select using (true);
create policy "owner packages" on packages for all
  using (exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()))
  with check (exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()));
create policy "read availability" on vendor_availability for select using (true);
create policy "owner availability" on vendor_availability for all
  using (exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()))
  with check (exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()));

-- Reviews: published are public; authors write their own (starts pending); admins moderate
create policy "read reviews" on reviews for select
  using (status = 'published' or author_id = auth.uid() or is_admin());
create policy "write own review" on reviews for insert
  with check (author_id = auth.uid() and status = 'pending');
create policy "admin reviews" on reviews for all using (is_admin()) with check (is_admin());

-- Enquiries: anyone may send; the vendor owner and the sender can read
create policy "send enquiry" on enquiries for insert with check (status = 'new');
create policy "read enquiries" on enquiries for select
  using (couple_id = auth.uid() or is_admin()
         or exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()));
create policy "vendor updates enquiry" on enquiries for update
  using (exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()));

-- Couple planner: owner only
create policy "own wedding" on weddings for all using (couple_id = auth.uid()) with check (couple_id = auth.uid());
create policy "own checklist" on checklist_items for all
  using (exists (select 1 from weddings w where w.id = wedding_id and w.couple_id = auth.uid()))
  with check (exists (select 1 from weddings w where w.id = wedding_id and w.couple_id = auth.uid()));
create policy "own budget" on budget_items for all
  using (exists (select 1 from weddings w where w.id = wedding_id and w.couple_id = auth.uid()))
  with check (exists (select 1 from weddings w where w.id = wedding_id and w.couple_id = auth.uid()));
create policy "own guests" on guests for all
  using (exists (select 1 from weddings w where w.id = wedding_id and w.couple_id = auth.uid()))
  with check (exists (select 1 from weddings w where w.id = wedding_id and w.couple_id = auth.uid()));
create policy "own saved" on saved_vendors for all using (couple_id = auth.uid()) with check (couple_id = auth.uid());

-- ---------- Storage ----------
insert into storage.buckets (id, name, public) values ('vendor-photos', 'vendor-photos', true)
  on conflict (id) do nothing;
create policy "vendor photo upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'vendor-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "vendor photo delete" on storage.objects for delete to authenticated
  using (bucket_id = 'vendor-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- Couple features (also in migrations/002_couple_features.sql) ----------
create table if not exists playlist_items (
  id         uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references weddings(id) on delete cascade,
  title      text not null,
  artist     text,
  moment     text not null,             -- 'arrival', 'akad', 'entrance', ...
  note       text,
  sort       int not null default 0,
  created_at timestamptz not null default now()
);

-- One row per wedding holding the chosen monogram and card settings.
create table if not exists wedding_designs (
  wedding_id uuid primary key references weddings(id) on delete cascade,
  monogram   jsonb not null default '{}'::jsonb,
  card       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table playlist_items  enable row level security;
alter table wedding_designs enable row level security;

drop policy if exists "own playlist" on playlist_items;
create policy "own playlist" on playlist_items for all
  using (exists (select 1 from weddings w where w.id = wedding_id and w.couple_id = auth.uid()))
  with check (exists (select 1 from weddings w where w.id = wedding_id and w.couple_id = auth.uid()));

drop policy if exists "own designs" on wedding_designs;
create policy "own designs" on wedding_designs for all
  using (exists (select 1 from weddings w where w.id = wedding_id and w.couple_id = auth.uid()))
  with check (exists (select 1 from weddings w where w.id = wedding_id and w.couple_id = auth.uid()));
