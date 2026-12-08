-- GREAT COMMISSION: developer inbox (v130). Lets ONLY the accounts listed in game_admins read suggestions and bug reports inside the game.
-- Run AFTER SUPABASE_SUGGESTIONS_SETUP.sql and SUPABASE_BUGS_SETUP.sql. SAFE TO RE-RUN.
-- Then run the one line at the very bottom with YOUR game username to make your account the owner.

create table if not exists public.game_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.game_admins enable row level security;
drop policy if exists "admins see own row" on public.game_admins;
create policy "admins see own row" on public.game_admins for select to authenticated using (user_id = auth.uid());
revoke all on public.game_admins from anon, authenticated;
grant select on public.game_admins to authenticated;     -- nobody can insert from the game; you add yourself here in SQL

create or replace function public.is_gc_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.game_admins where user_id = auth.uid()) $$;
revoke all on function public.is_gc_admin() from public, anon;
grant execute on function public.is_gc_admin() to authenticated;

-- suggestions
drop policy if exists "admin reads suggestions" on public.suggestions;
create policy "admin reads suggestions" on public.suggestions for select to authenticated using (public.is_gc_admin());
drop policy if exists "admin updates suggestions" on public.suggestions;
create policy "admin updates suggestions" on public.suggestions for update to authenticated using (public.is_gc_admin()) with check (public.is_gc_admin());
grant select on public.suggestions to authenticated;
grant update (done) on public.suggestions to authenticated;

-- bug reports
drop policy if exists "admin reads bug reports" on public.bug_reports;
create policy "admin reads bug reports" on public.bug_reports for select to authenticated using (public.is_gc_admin());
drop policy if exists "admin updates bug reports" on public.bug_reports;
create policy "admin updates bug reports" on public.bug_reports for update to authenticated using (public.is_gc_admin()) with check (public.is_gc_admin());
grant select on public.bug_reports to authenticated;
grant update (done) on public.bug_reports to authenticated;

-- MAKE YOURSELF THE OWNER: replace YOUR_USERNAME with your Great Commission username, then run it.
insert into public.game_admins (user_id)
select id from public.profiles where lower(username) = lower('YOUR_USERNAME')
on conflict do nothing;
