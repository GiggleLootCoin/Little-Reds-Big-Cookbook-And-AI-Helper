create table if not exists public.community_testimonials (
 id uuid primary key default gen_random_uuid(),
 display_name text not null default 'Community member' check(char_length(display_name) between 1 and 48),
 category text not null default 'A little bit of everything' check(char_length(category)<=48),
 message text not null check(char_length(message) between 8 and 1800),
 created_at timestamptz not null default now(),
 status text not null default 'published' check(status in ('published','hidden','removed')),
 moderated_at timestamptz,
 moderation_note text
);
create table if not exists public.community_testimonial_hearts (
 testimonial_id uuid not null references public.community_testimonials(id) on delete cascade,
 visitor_id text not null check(char_length(visitor_id) between 8 and 100),
 created_at timestamptz not null default now(),
 primary key(testimonial_id,visitor_id)
);
create table if not exists public.community_testimonial_reports (
 id uuid primary key default gen_random_uuid(),
 testimonial_id uuid not null references public.community_testimonials(id) on delete cascade,
 visitor_id text not null check(char_length(visitor_id) between 8 and 100),
 reason text not null check(char_length(reason) between 3 and 240),
 created_at timestamptz not null default now(),
 status text not null default 'open' check(status in ('open','reviewed','dismissed')),
 reviewed_at timestamptz
);
alter table public.community_testimonials enable row level security;
alter table public.community_testimonial_hearts enable row level security;
alter table public.community_testimonial_reports enable row level security;
grant select,insert on public.community_testimonials to anon,authenticated;
grant select,insert on public.community_testimonial_hearts to anon,authenticated;
grant insert on public.community_testimonial_reports to anon,authenticated;
grant select,update on public.community_testimonial_reports to authenticated;
drop policy if exists "Published testimonials are publicly readable" on public.community_testimonials;
create policy "Published testimonials are publicly readable" on public.community_testimonials for select to anon,authenticated using(status='published');
drop policy if exists "Visitors can share testimonials" on public.community_testimonials;
create policy "Visitors can share testimonials" on public.community_testimonials for insert to anon,authenticated
with check(char_length(display_name) between 1 and 48 and char_length(message) between 8 and 1800 and char_length(category)<=48);
drop policy if exists "Testimonial heart totals are public" on public.community_testimonial_hearts;
create policy "Testimonial heart totals are public" on public.community_testimonial_hearts for select to anon,authenticated using(true);
drop policy if exists "Visitors can heart testimonials" on public.community_testimonial_hearts;
create policy "Visitors can heart testimonials" on public.community_testimonial_hearts for insert to anon,authenticated
with check(char_length(visitor_id) between 8 and 100);
drop policy if exists "Visitors can report testimonials" on public.community_testimonial_reports;
create policy "Visitors can report testimonials" on public.community_testimonial_reports for insert to anon,authenticated
with check(char_length(reason) between 3 and 240);
