create table if not exists public.kitchen_posts (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null check (char_length(visitor_id) between 8 and 100),
  author_name text not null check (char_length(btrim(author_name)) between 1 and 48),
  body text not null default '' check (char_length(body) <= 3000),
  media_path text,
  media_type text check (media_type is null or media_type in ('image','video')),
  created_at timestamptz not null default now(),
  constraint kitchen_posts_content_check check (char_length(btrim(body)) > 0 or media_path is not null)
);
create table if not exists public.kitchen_post_hearts (
  post_id uuid not null references public.kitchen_posts(id) on delete cascade,
  visitor_id text not null check (char_length(visitor_id) between 8 and 100),
  created_at timestamptz not null default now(),
  primary key (post_id, visitor_id)
);
create table if not exists public.kitchen_post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.kitchen_posts(id) on delete cascade,
  visitor_id text not null check (char_length(visitor_id) between 8 and 100),
  author_name text not null check (char_length(btrim(author_name)) between 1 and 48),
  body text not null check (char_length(btrim(body)) between 1 and 1200),
  created_at timestamptz not null default now()
);
create index if not exists kitchen_posts_created_at_idx on public.kitchen_posts(created_at desc);
create index if not exists kitchen_post_comments_post_created_idx on public.kitchen_post_comments(post_id,created_at);
alter table public.kitchen_posts enable row level security;
alter table public.kitchen_post_hearts enable row level security;
alter table public.kitchen_post_comments enable row level security;
grant select,insert on public.kitchen_posts to anon,authenticated;
grant select,insert on public.kitchen_post_hearts to anon,authenticated;
grant select,insert on public.kitchen_post_comments to anon,authenticated;
-- Authenticated members may edit or delete only their own comments after the ownership migration.
grant update,delete on public.kitchen_post_comments to authenticated;
drop policy if exists "Anyone can read kitchen posts" on public.kitchen_posts;
create policy "Anyone can read kitchen posts" on public.kitchen_posts for select to anon,authenticated using (true);
drop policy if exists "Visitors can create kitchen posts" on public.kitchen_posts;
create policy "Visitors can create kitchen posts" on public.kitchen_posts for insert to anon,authenticated
with check (
  char_length(visitor_id) between 8 and 100
  and char_length(btrim(author_name)) between 1 and 48
  and char_length(body) <= 3000
  and (media_path is null or media_path like visitor_id || '/%')
);
drop policy if exists "Anyone can read kitchen post hearts" on public.kitchen_post_hearts;
create policy "Anyone can read kitchen post hearts" on public.kitchen_post_hearts for select to anon,authenticated using (true);
drop policy if exists "Visitors can heart kitchen posts" on public.kitchen_post_hearts;
create policy "Visitors can heart kitchen posts" on public.kitchen_post_hearts for insert to anon,authenticated
with check (char_length(visitor_id) between 8 and 100);
drop policy if exists "Anyone can read kitchen post comments" on public.kitchen_post_comments;
create policy "Anyone can read kitchen post comments" on public.kitchen_post_comments for select to anon,authenticated using (true);
drop policy if exists "Visitors can comment on kitchen posts" on public.kitchen_post_comments;
create policy "Visitors can comment on kitchen posts" on public.kitchen_post_comments for insert to anon,authenticated
with check (
  char_length(visitor_id) between 8 and 100
  and char_length(btrim(author_name)) between 1 and 48
  and char_length(btrim(body)) between 1 and 1200
);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('kitchen-social','kitchen-social',true,52428800,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']::text[])
on conflict (id) do update set
  public=excluded.public,
  file_size_limit=excluded.file_size_limit,
  allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Anyone can view kitchen social media" on storage.objects;
create policy "Anyone can view kitchen social media" on storage.objects for select to anon,authenticated
using (bucket_id='kitchen-social');
drop policy if exists "Visitors can upload kitchen social media" on storage.objects;
create policy "Visitors can upload kitchen social media" on storage.objects for insert to anon,authenticated
with check (
  bucket_id='kitchen-social'
  and storage.extension(name)=any(array['jpg','jpeg','png','webp','gif','mp4','webm','mov','qt']::text[])
);
