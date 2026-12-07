-- Creator marketplace foundation: free entry, no platform commission, external creator-owned payment links.
create table if not exists public.creator_profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 handle text not null unique check(handle ~ '^[a-z0-9_]{3,24}$'),
 display_name text not null check(char_length(display_name) between 2 and 60),
 bio text not null default '' check(char_length(bio)<=1200),
 avatar_url text,
 cover_url text,
 payment_links jsonb not null default '[]'::jsonb check(jsonb_typeof(payment_links)='array'),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.creator_profiles enable row level security;
drop policy if exists "Public creator profiles are viewable" on public.creator_profiles;
create policy "Public creator profiles are viewable" on public.creator_profiles for select to anon,authenticated using(true);
drop policy if exists "Creators create own profile" on public.creator_profiles;
create policy "Creators create own profile" on public.creator_profiles for insert to authenticated with check(auth.uid()=id);
drop policy if exists "Creators update own profile" on public.creator_profiles;
create policy "Creators update own profile" on public.creator_profiles for update to authenticated using(auth.uid()=id) with check(auth.uid()=id);
grant select on public.creator_profiles to anon,authenticated;
grant insert,update on public.creator_profiles to authenticated;

create table if not exists public.creator_supporters (
 creator_id uuid not null references public.creator_profiles(id) on delete cascade,
 supporter_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(), primary key(creator_id,supporter_id), check(creator_id<>supporter_id)
);
alter table public.creator_supporters enable row level security;
drop policy if exists "Supporter counts are public" on public.creator_supporters;
create policy "Supporter counts are public" on public.creator_supporters for select to anon,authenticated using(true);
drop policy if exists "Signed in visitors can follow creators" on public.creator_supporters;
create policy "Signed in visitors can follow creators" on public.creator_supporters for insert to authenticated with check(auth.uid()=supporter_id);
drop policy if exists "Visitors can unfollow themselves" on public.creator_supporters;
create policy "Visitors can unfollow themselves" on public.creator_supporters for delete to authenticated using(auth.uid()=supporter_id);
grant select,insert,delete on public.creator_supporters to anon,authenticated;

create table if not exists public.creator_hearts (
 creator_id uuid not null references public.creator_profiles(id) on delete cascade,
 visitor_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(), primary key(creator_id,visitor_id), check(creator_id<>visitor_id)
);
alter table public.creator_hearts enable row level security;
drop policy if exists "Creator heart totals are public" on public.creator_hearts;
create policy "Creator heart totals are public" on public.creator_hearts for select to anon,authenticated using(true);
drop policy if exists "Signed in visitors can heart creators" on public.creator_hearts;
create policy "Signed in visitors can heart creators" on public.creator_hearts for insert to authenticated with check(auth.uid()=visitor_id);
grant select,insert on public.creator_hearts to anon,authenticated;

create table if not exists public.creator_comments (
 id uuid primary key default gen_random_uuid(),
 creator_id uuid not null references public.creator_profiles(id) on delete cascade,
 author_id uuid not null references auth.users(id) on delete cascade,
 author_name text not null check(char_length(author_name) between 1 and 48),
 body text not null check(char_length(body) between 1 and 1200),
 creator_hearted_at timestamptz,
 ai_reply text check(ai_reply is null or char_length(ai_reply)<=1200),
 created_at timestamptz not null default now()
);
create index if not exists creator_comments_feed_idx on public.creator_comments(creator_id,created_at desc);
alter table public.creator_comments enable row level security;
drop policy if exists "Creator comments are public" on public.creator_comments;
create policy "Creator comments are public" on public.creator_comments for select to anon,authenticated using(true);
drop policy if exists "Signed in visitors can comment" on public.creator_comments;
create policy "Signed in visitors can comment" on public.creator_comments for insert to authenticated with check(auth.uid()=author_id);
drop policy if exists "Creators can heart comments" on public.creator_comments;
create policy "Creators can heart comments" on public.creator_comments for update to authenticated using(auth.uid()=creator_id) with check(auth.uid()=creator_id);
grant select,insert,update on public.creator_comments to anon,authenticated;

create or replace function public.creator_public_stats(p_creator_id uuid)
returns jsonb language sql stable security definer set search_path=''
as $$
 select jsonb_build_object(
  'supporters',(select count(*) from public.creator_supporters where creator_id=p_creator_id),
  'hearts',(select count(*) from public.creator_hearts where creator_id=p_creator_id),
  'comments',(select count(*) from public.creator_comments where creator_id=p_creator_id)
 ) where exists(select 1 from public.creator_profiles where id=p_creator_id);
$$;
revoke all on function public.creator_public_stats(uuid) from public;
grant execute on function public.creator_public_stats(uuid) to anon,authenticated;
