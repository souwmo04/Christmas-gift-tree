-- ════════════════════════════════════════════════════════════════
--  Christmas Gift Tree — Supabase schema
--  Run this once in Supabase → SQL Editor → New query → Run.
--  It is idempotent: running it again is safe.
--
--  Security model
--  ──────────────
--  • Row Level Security is ENABLED on every table and NO policies are
--    granted to the `anon` / `authenticated` roles, so the public
--    anon key cannot read or write anything directly.
--  • All reads and writes go through the Next.js API routes, which
--    validate input, rate-limit visitors and use the service-role key
--    on the server only (it bypasses RLS and is never sent to browsers).
--  • Sender names and messages are only returned when a gift is opened.
--  • There are no update or delete endpoints, so gifts cannot be
--    modified or removed by visitors.
-- ════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ── Trees ───────────────────────────────────────────────────────
create table if not exists public.trees (
  id          text primary key
              check (id ~ '^[a-z0-9][a-z0-9-]{2,39}$'),
  name        text not null
              check (char_length(name) between 1 and 80),
  created_at  timestamptz not null default now()
);

-- How the tree is decorated (see src/lib/tree-decor.ts); null = defaults.
alter table public.trees add column if not exists decor jsonb;
-- Creator-only gifts: only the holder of the owner key (stored as a sha256 hash) can open them.
alter table public.trees add column if not exists private_gifts boolean not null default false;
alter table public.trees add column if not exists owner_key_hash text;

-- ── Gifts ───────────────────────────────────────────────────────
create table if not exists public.gifts (
  id           uuid primary key default gen_random_uuid(),
  tree_id      text not null references public.trees (id) on delete cascade,
  sender_name  text not null check (char_length(sender_name) between 1 and 40),
  title        text check (title is null or char_length(title) between 1 and 60),
  message      text not null check (char_length(message) between 1 and 500),
  wrap         text not null,
  ribbon       text not null,
  pattern      text not null,
  shape        text not null,
  created_at   timestamptz not null default now()
);

create index if not exists gifts_tree_created_idx
  on public.gifts (tree_id, created_at);

-- Allowed gift looks (keep in sync with src/lib/gift-styles.ts).
-- Dropped and re-added so re-running this script upgrades older databases.
alter table public.gifts drop constraint if exists gifts_wrap_check;
alter table public.gifts add constraint gifts_wrap_check check (wrap in
  ('crimson','emerald','champagne','midnight','snow','burgundy','frost','plum','kraft','sage','blush'));
alter table public.gifts drop constraint if exists gifts_ribbon_check;
alter table public.gifts add constraint gifts_ribbon_check check (ribbon in
  ('gold','silver','ruby','pine','ivory','rose','twine','ink'));
alter table public.gifts drop constraint if exists gifts_pattern_check;
alter table public.gifts add constraint gifts_pattern_check check (pattern in
  ('plain','stripes','dots','stars','plaid','gingham','zigzag','snowflakes','hearts','confetti'));
alter table public.gifts drop constraint if exists gifts_shape_check;
alter table public.gifts add constraint gifts_shape_check check (shape in
  ('cube','tall','wide','round'));

-- Hard cap so a single tree can never be flooded (the API enforces the
-- same limit with a friendlier message).
create or replace function public.enforce_gift_cap()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if (select count(*) from public.gifts where tree_id = new.tree_id) >= 500 then
    raise exception 'This tree is full of gifts' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists gifts_cap on public.gifts;
create trigger gifts_cap
  before insert on public.gifts
  for each row execute function public.enforce_gift_cap();

-- ── Rate-limit events (hashed visitor keys only, never raw IPs) ──
create table if not exists public.rate_events (
  id          bigint generated always as identity primary key,
  bucket      text not null,
  key_hash    text not null,
  created_at  timestamptz not null default now()
);

create index if not exists rate_events_lookup_idx
  on public.rate_events (bucket, key_hash, created_at desc);

-- ── Lock everything down ────────────────────────────────────────
alter table public.trees       enable row level security;
alter table public.gifts       enable row level security;
alter table public.rate_events enable row level security;

revoke all on table public.trees       from anon, authenticated;
revoke all on table public.gifts       from anon, authenticated;
revoke all on table public.rate_events from anon, authenticated;
revoke all on function public.enforce_gift_cap() from anon, authenticated, public;

-- Intentionally no `create policy` statements: with RLS enabled and no
-- policies, the anon and authenticated roles are denied all access.
