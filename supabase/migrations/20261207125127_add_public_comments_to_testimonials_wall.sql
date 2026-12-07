create table if not exists public.community_testimonial_comments (
 id uuid primary key default gen_random_uuid(),
 testimonial_id uuid not null references public.community_testimonials(id) on delete cascade,
 display_name text not null default 'Community member' check(char_length(display_name) between 1 and 48),
 message text not null check(char_length(message) between 1 and 1200),
 created_at timestamptz not null default now(),
 status text not null default 'published' check(status in ('published','hidden','removed'))
);
create index if not exists community_testimonial_comments_post_created_idx on public.community_testimonial_comments(testimonial_id,created_at asc);
alter table public.community_testimonial_comments enable row level security;
revoke all on table public.community_testimonial_comments from public,anon,authenticated;
grant select,insert on table public.community_testimonial_comments to anon,authenticated;
grant update,delete on table public.community_testimonial_comments to authenticated;
drop policy if exists "Public can read published community comments" on public.community_testimonial_comments;
create policy "Public can read published community comments" on public.community_testimonial_comments for select to anon,authenticated using(status='published');
drop policy if exists "Visitors can post public community comments" on public.community_testimonial_comments;
create policy "Visitors can post public community comments" on public.community_testimonial_comments for insert to anon,authenticated
with check(char_length(display_name) between 1 and 48 and char_length(message) between 1 and 1200 and status='published' and exists(select 1 from public.community_testimonials t where t.id=testimonial_id and t.status='published'));
drop policy if exists "Only moderator can review community comments" on public.community_testimonial_comments;
create policy "Only moderator can review community comments" on public.community_testimonial_comments for update to authenticated using(private.is_community_moderator()) with check(private.is_community_moderator());
drop policy if exists "Only moderator can delete community comments" on public.community_testimonial_comments;
create policy "Only moderator can delete community comments" on public.community_testimonial_comments for delete to authenticated using(private.is_community_moderator());