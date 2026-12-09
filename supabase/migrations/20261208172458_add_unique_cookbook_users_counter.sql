-- Count registered accounts plus unique guest browsers without double-counting
-- a guest browser after its owner signs in. Raw visitor identifiers remain private.
create table if not exists private.cookbook_visitors (
  visitor_id text primary key check (char_length(visitor_id) between 8 and 100),
  user_id uuid unique,
  first_seen_at timestamptz not null default now()
);
alter table private.cookbook_visitors enable row level security;
revoke all on table private.cookbook_visitors from public;
grant select, insert, update, delete on private.cookbook_visitors to anon, authenticated;

drop policy if exists "Public can read cookbook visitor count rows" on private.cookbook_visitors;
create policy "Public can read cookbook visitor count rows" on private.cookbook_visitors
  for select to anon, authenticated using (true);
drop policy if exists "Guests can register a browser visitor" on private.cookbook_visitors;
create policy "Guests can register a browser visitor" on private.cookbook_visitors
  for insert to anon with check (user_id is null);
drop policy if exists "Members can register a browser visitor" on private.cookbook_visitors;
create policy "Members can register a browser visitor" on private.cookbook_visitors
  for insert to authenticated with check (user_id is null or user_id = (select auth.uid()));
drop policy if exists "Members can associate their browser with their account" on private.cookbook_visitors;
create policy "Members can associate their browser with their account" on private.cookbook_visitors
  for update to authenticated using (true)
  with check (user_id is null or user_id = (select auth.uid()));
drop policy if exists "Members can remove their duplicate browser records" on private.cookbook_visitors;
create policy "Members can remove their duplicate browser records" on private.cookbook_visitors
  for delete to authenticated using (user_id = (select auth.uid()));

create table if not exists private.cookbook_user_totals (
  singleton boolean primary key default true check (singleton),
  registered_users bigint not null default 0 check (registered_users >= 0)
);
alter table private.cookbook_user_totals enable row level security;
revoke all on table private.cookbook_user_totals from public;
grant select on private.cookbook_user_totals to anon, authenticated;
drop policy if exists "Public can read cookbook registered user total" on private.cookbook_user_totals;
create policy "Public can read cookbook registered user total" on private.cookbook_user_totals
  for select to anon, authenticated using (true);
insert into private.cookbook_user_totals(singleton, registered_users)
select true, count(*) from auth.users
on conflict (singleton) do update set registered_users = excluded.registered_users;

create or replace function private.sync_cookbook_registered_user_total()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update private.cookbook_user_totals
      set registered_users = registered_users + 1 where singleton = true;
    return new;
  elsif tg_op = 'DELETE' then
    update private.cookbook_user_totals
      set registered_users = greatest(0, registered_users - 1) where singleton = true;
    return old;
  end if;
  return null;
end;
$$;
revoke all on function private.sync_cookbook_registered_user_total() from public, anon, authenticated;
drop trigger if exists cookbook_registered_user_total_change on auth.users;
create trigger cookbook_registered_user_total_change
  after insert or delete on auth.users
  for each row execute function private.sync_cookbook_registered_user_total();

create or replace function public.cookbook_register_user(p_visitor_id text)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  total_users bigint;
begin
  if p_visitor_id is null or char_length(p_visitor_id) < 8 or char_length(p_visitor_id) > 100 then
    raise exception 'Invalid visitor identifier';
  end if;

  if current_user_id is not null then
    delete from private.cookbook_visitors
      where user_id = current_user_id and visitor_id <> p_visitor_id;

    insert into private.cookbook_visitors(visitor_id, user_id)
      values (p_visitor_id, current_user_id)
      on conflict (visitor_id) do update set user_id = excluded.user_id;
  else
    insert into private.cookbook_visitors(visitor_id, user_id)
      values (p_visitor_id, null)
      on conflict (visitor_id) do nothing;
  end if;

  select
    (select registered_users from private.cookbook_user_totals where singleton = true) +
    (select count(*) from private.cookbook_visitors where user_id is null)
  into total_users;

  return coalesce(total_users, 0);
end;
$$;
revoke all on function public.cookbook_register_user(text) from public;
grant execute on function public.cookbook_register_user(text) to anon, authenticated;
