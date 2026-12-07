alter table private.cookbook_counters drop constraint if exists cookbook_counters_counter_key_check;
alter table private.cookbook_counters add constraint cookbook_counters_counter_key_check
  check (counter_key in ('visits','actions','recipes_saved','community_hearts','dishes_shared'));

insert into private.cookbook_counters(counter_key,value)
values ('recipes_saved',0),('community_hearts',0),('dishes_shared',0)
on conflict(counter_key) do nothing;

create table if not exists public.community_dishes (
  id uuid primary key default gen_random_uuid(),
  author_id text not null,
  author_name text not null default 'A cookbook visitor',
  title text not null check(char_length(title) between 2 and 100),
  story text not null default '' check(char_length(story)<=1200),
  recipe jsonb not null default '{}'::jsonb,
  image_path text,
  created_at timestamptz not null default now()
);
create index if not exists community_dishes_created_at_idx on public.community_dishes(created_at desc);
alter table public.community_dishes enable row level security;
drop policy if exists "Anyone can read community dishes" on public.community_dishes;
create policy "Anyone can read community dishes" on public.community_dishes for select to anon,authenticated using(true);
drop policy if exists "Visitors can share community dishes" on public.community_dishes;
create policy "Visitors can share community dishes" on public.community_dishes for insert to anon,authenticated with check(
  char_length(author_id) between 8 and 100 and char_length(author_name) between 1 and 48
  and char_length(title) between 2 and 100 and char_length(story)<=1200 and jsonb_typeof(recipe)='object'
);

create table if not exists public.community_dish_hearts (
  id uuid primary key default gen_random_uuid(),
  dish_id uuid not null references public.community_dishes(id) on delete cascade,
  visitor_id text not null check(char_length(visitor_id) between 8 and 100),
  created_at timestamptz not null default now(),
  unique(dish_id,visitor_id)
);
alter table public.community_dish_hearts enable row level security;
drop policy if exists "Anyone can count hearts" on public.community_dish_hearts;
create policy "Anyone can count hearts" on public.community_dish_hearts for select to anon,authenticated using(true);
drop policy if exists "Visitors can heart dishes" on public.community_dish_hearts;
create policy "Visitors can heart dishes" on public.community_dish_hearts for insert to anon,authenticated with check(char_length(visitor_id) between 8 and 100);

grant usage on schema public to anon,authenticated;
grant select,insert on public.community_dishes to anon,authenticated;
grant select,insert on public.community_dish_hearts to anon,authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('community-dishes','community-dishes',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "Public can view community dish photos" on storage.objects;
create policy "Public can view community dish photos" on storage.objects for select to anon,authenticated using(bucket_id='community-dishes');
drop policy if exists "Visitors can upload community dish photos" on storage.objects;
create policy "Visitors can upload community dish photos" on storage.objects for insert to anon,authenticated
  with check(bucket_id='community-dishes' and lower(storage.extension(name)) in ('jpg','jpeg','png','webp'));

create or replace function public.cookbook_community_stats()
returns jsonb language plpgsql security definer set search_path=''
as $$
declare result jsonb;
begin
  select jsonb_object_agg(counter_key,value) into result
  from private.cookbook_counters
  where counter_key in ('visits','actions','recipes_saved','community_hearts','dishes_shared');
  return coalesce(result,'{}'::jsonb);
end; $$;
revoke all on function public.cookbook_community_stats() from public;
grant execute on function public.cookbook_community_stats() to anon,authenticated;

create or replace function public.cookbook_increment_community_counter(p_key text)
returns bigint language plpgsql security definer set search_path=''
as $$
declare result_value bigint;
begin
  if p_key not in ('recipes_saved','community_hearts','dishes_shared') then raise exception 'Unsupported community counter'; end if;
  insert into private.cookbook_counters(counter_key,value,updated_at) values(p_key,1,now())
  on conflict(counter_key) do update set value=private.cookbook_counters.value+1,updated_at=now()
  returning value into result_value;
  return result_value;
end; $$;
revoke all on function public.cookbook_increment_community_counter(text) from public;
grant execute on function public.cookbook_increment_community_counter(text) to anon,authenticated;
