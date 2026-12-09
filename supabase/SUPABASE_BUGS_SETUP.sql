-- GREAT COMMISSION: bug reports (v128).
-- Run in Supabase Dashboard > SQL Editor > New query > paste ALL of this > Run.
-- SAFE TO RE-RUN. Players can only ADD rows; nobody but you (Dashboard > Table Editor > bug_reports) can read them.

create table if not exists public.bug_reports (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  message text not null,          -- what went wrong
  steps text,                     -- what the player was doing / how to make it happen again
  contact text,
  username text,
  player_id text,
  app_version text,
  device text,
  screen text,
  place text,                     -- lat, lon and country code where the player was
  errors text,                    -- last script errors the game caught on that device
  done boolean not null default false
);

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'bug_reports_len') then
    alter table public.bug_reports add constraint bug_reports_len check (
      char_length(message) between 5 and 1000
      and char_length(coalesce(steps, '')) <= 1000
      and char_length(coalesce(contact, '')) <= 120
      and char_length(coalesce(username, '')) <= 40
      and char_length(coalesce(player_id, '')) <= 64
      and char_length(coalesce(device, '')) <= 200
      and char_length(coalesce(screen, '')) <= 40
      and char_length(coalesce(place, '')) <= 80
      and char_length(coalesce(errors, '')) <= 2000);
  end if;
end $$;

alter table public.bug_reports enable row level security;
drop policy if exists "anyone can send a bug report" on public.bug_reports;
create policy "anyone can send a bug report" on public.bug_reports for insert to anon, authenticated with check (true);
revoke all on public.bug_reports from anon, authenticated;
grant insert on public.bug_reports to anon, authenticated;

-- Spam guard: at most 5 reports per player_id per hour, and 300 per hour in total.
create or replace function public.bug_reports_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.bug_reports where created_at > now() - interval '1 hour') >= 300 then
    raise exception 'Too many reports right now, try again later.';
  end if;
  if new.player_id is not null and
     (select count(*) from public.bug_reports where player_id = new.player_id and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'You have sent a lot of reports this hour. Try again later.';
  end if;
  return new;
end $$;

drop trigger if exists bug_reports_limit_trg on public.bug_reports;
create trigger bug_reports_limit_trg before insert on public.bug_reports
  for each row execute function public.bug_reports_limit();
