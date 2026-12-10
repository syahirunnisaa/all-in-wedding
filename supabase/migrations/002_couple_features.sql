-- Couple features: song playlist, monogram and wedding card designs.
-- Already ran schema.sql before this was added? Run this file once in the SQL editor.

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
