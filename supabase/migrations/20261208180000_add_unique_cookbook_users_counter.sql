-- Count registered accounts plus unique guest browsers, without double-counting
-- a guest browser after its owner signs in.
create table if not exists private.cookbook_visitors (
  visitor_id text primary key check (char_length(visitor_id) between 8 and 100),
  user_id uuid unique,
  first_seen_at timestamptz not null default now()
);
alter table private.cookbook_visitors enable row level security;
revoke all on table private.cookbook_visitors from public, anon, authenticated;

create or replace function public.cookbook_register_user(p_visitor_id text)
returns bigint
language plpgsql
security definer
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
    (select count(*) from auth.users) +
    (select count(*) from private.cookbook_visitors where user_id is null)
  into total_users;

  return coalesce(total_users, 0);
end;
$$;

revoke all on function public.cookbook_register_user(text) from public;
grant execute on function public.cookbook_register_user(text) to anon, authenticated;
