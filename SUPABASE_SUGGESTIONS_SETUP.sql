-- GREAT COMMISSION: player suggestions (v127).
-- Run in Supabase Dashboard > SQL Editor > New query > paste ALL of this > Run.
-- SAFE TO RE-RUN. Players can only ADD rows; nobody but you (Dashboard > Table Editor > suggestions) can read them.

create table if not exists public.suggestions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null default 'feature',
  message text not null,
  contact text,
  username text,
  player_id text,
  app_version text,
  device text,
  done boolean not null default false     -- tick this yourself when you have dealt with one
);

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'suggestions_len') then
    alter table public.suggestions add constraint suggestions_len check (
      char_length(message) between 5 and 1000
      and char_length(coalesce(contact, '')) <= 120
      and char_length(coalesce(username, '')) <= 40
      and char_length(coalesce(player_id, '')) <= 64
      and char_length(coalesce(device, '')) <= 200
      and kind in ('feature', 'bug', 'other'));
  end if;
end $$;

-- Row-level security: the game (anon or signed-in) may insert, and there is deliberately NO select policy.
alter table public.suggestions enable row level security;
drop policy if exists "anyone can send a suggestion" on public.suggestions;
create policy "anyone can send a suggestion" on public.suggestions for insert to anon, authenticated with check (true);
revoke all on public.suggestions from anon, authenticated;
grant insert on public.suggestions to anon, authenticated;

-- Spam guard: at most 5 suggestions per player_id per hour, and 300 per hour in total.
create or replace function public.suggestions_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.suggestions where created_at > now() - interval '1 hour') >= 300 then
    raise exception 'Too many suggestions right now, try again later.';
  end if;
  if new.player_id is not null and
     (select count(*) from public.suggestions where player_id = new.player_id and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'You have sent a lot of suggestions this hour. Try again later.';
  end if;
  return new;
end $$;

drop trigger if exists suggestions_limit_trg on public.suggestions;
create trigger suggestions_limit_trg before insert on public.suggestions
  for each row execute function public.suggestions_limit();
