-- Player market. Run once in the Supabase SQL editor. Safe to run again.
create table if not exists public.market (
  id bigint generated always as identity primary key,
  seller uuid not null, buyer uuid, item text not null check (char_length(item) <= 40),
  price int not null check (price between 1 and 1000),
  paid boolean not null default false, created_at timestamptz not null default now()
);
alter table public.market enable row level security;
revoke all on public.market from anon, authenticated;
grant select on public.market to authenticated;
drop policy if exists market_read on public.market;
create policy market_read on public.market for select to authenticated using (buyer is null or seller = auth.uid());

create or replace function public.market_list(p_item text, p_price int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
  if (select count(*) from market where seller = auth.uid() and buyer is null) >= 10 then raise exception 'listing limit'; end if;
  insert into market (seller, item, price) values (auth.uid(), p_item, p_price);
end $$;

create or replace function public.market_buy(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  update market set buyer = auth.uid() where id = p_id and buyer is null and seller <> auth.uid();
  if not found then raise exception 'already sold'; end if;
end $$;

create or replace function public.market_cancel(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from market where id = p_id and seller = auth.uid() and buyer is null;
  if not found then raise exception 'already sold'; end if;
end $$;

create or replace function public.market_collect() returns int
language sql security definer set search_path = public as $$
  with p as (update market set paid = true where seller = auth.uid() and buyer is not null and not paid returning price)
  select coalesce(sum(price), 0)::int from p
$$;

revoke execute on function public.market_list(text,int), public.market_buy(bigint), public.market_cancel(bigint), public.market_collect() from public, anon;
grant execute on function public.market_list(text,int), public.market_buy(bigint), public.market_cancel(bigint), public.market_collect() to authenticated;
