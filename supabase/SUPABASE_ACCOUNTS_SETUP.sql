-- GREAT COMMISSION: accounts + saved colors + saved achievements.
-- Run in Supabase Dashboard > SQL Editor > New query > paste ALL of this > Run.
-- SAFE TO RE-RUN any number of times (it never errors on things that already exist).

-- 1) Table (and any columns an older version of this file didn't have)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  colors jsonb not null default '{}'::jsonb,
  progress jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles add column if not exists colors jsonb not null default '{}'::jsonb;
alter table public.profiles add column if not exists progress jsonb not null default '{}'::jsonb;
-- v42: full game save (wallet, churches, houses, garage, job, calendar streak, daily mission, saved spots, church membership)
alter table public.profiles add column if not exists save jsonb not null default '{}'::jsonb;
alter table public.profiles add column if not exists created_at timestamptz not null default now();
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_username_format') then
    alter table public.profiles add constraint profiles_username_format check (username ~ '^[A-Za-z0-9_]{3,20}$') not valid;
  end if;
end $$;

create unique index if not exists profiles_username_lower on public.profiles (lower(username));

-- 2) Row-level security: anyone can read names/colors, only you can change your own row
alter table public.profiles enable row level security;

drop policy if exists "profiles are readable" on public.profiles;
create policy "profiles are readable" on public.profiles for select to anon, authenticated using (true);
drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;

-- 3) Create the profile row automatically at sign-up
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'username'), ''), 'player_' || substr(new.id::text, 1, 6)))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4) Only Gmail addresses (no "+" aliases) may create an account (enforced in the database)
create or replace function public.require_gmail() returns trigger
language plpgsql as $$
begin
  if lower(new.email) !~ '^[^@[:space:]+]+@gmail\.com$' then
    raise exception 'Only Gmail addresses (name@gmail.com) can create an account.';
  end if;
  return new;
end $$;

drop trigger if exists require_gmail_on_signup on auth.users;
create trigger require_gmail_on_signup before insert on auth.users
  for each row execute function public.require_gmail();

-- 5) Give a profile row to accounts that were created before this table existed
insert into public.profiles (id, username)
select u.id, coalesce(nullif(left(regexp_replace(trim(u.raw_user_meta_data->>'username'), '[^A-Za-z0-9_]', '', 'g'), 20), ''), 'player_' || substr(u.id::text, 1, 6))
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict do nothing;
