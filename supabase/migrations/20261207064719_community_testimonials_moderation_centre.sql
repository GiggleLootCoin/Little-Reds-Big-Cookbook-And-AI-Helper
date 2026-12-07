create table if not exists public.community_moderators (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
create table if not exists public.community_moderation_log (
 id uuid primary key default gen_random_uuid(),
 moderator_id uuid not null references auth.users(id),
 testimonial_id uuid references public.community_testimonials(id) on delete set null,
 report_id uuid references public.community_testimonial_reports(id) on delete set null,
 action text not null check(action in ('hide','restore','remove','dismiss_report','review_report')),
 note text not null default '' check(char_length(note)<=500),
 created_at timestamptz not null default now()
);
alter table public.community_moderators enable row level security;
alter table public.community_moderation_log enable row level security;
grant select on public.community_moderators to authenticated;
grant select,insert on public.community_moderation_log to authenticated;
drop policy if exists "Moderator can see own moderator record" on public.community_moderators;
create policy "Moderator can see own moderator record" on public.community_moderators for select to authenticated using(user_id=(select auth.uid()));
drop policy if exists "Moderators can read moderation log" on public.community_moderation_log;
create policy "Moderators can read moderation log" on public.community_moderation_log for select to authenticated
using(exists(select 1 from public.community_moderators m where m.user_id=(select auth.uid())));
drop policy if exists "Moderators can add moderation log entries" on public.community_moderation_log;
create policy "Moderators can add moderation log entries" on public.community_moderation_log for insert to authenticated
with check(moderator_id=(select auth.uid()) and exists(select 1 from public.community_moderators m where m.user_id=(select auth.uid())));
drop policy if exists "Moderators can view all testimonials" on public.community_testimonials;
create policy "Moderators can view all testimonials" on public.community_testimonials for select to authenticated
using(exists(select 1 from public.community_moderators m where m.user_id=(select auth.uid())));
drop policy if exists "Moderators can update testimonials" on public.community_testimonials;
create policy "Moderators can update testimonials" on public.community_testimonials for update to authenticated
using(exists(select 1 from public.community_moderators m where m.user_id=(select auth.uid())))
with check(exists(select 1 from public.community_moderators m where m.user_id=(select auth.uid())));
drop policy if exists "Moderators can delete testimonials" on public.community_testimonials;
create policy "Moderators can delete testimonials" on public.community_testimonials for delete to authenticated
using(exists(select 1 from public.community_moderators m where m.user_id=(select auth.uid())));
drop policy if exists "Moderators can read reports" on public.community_testimonial_reports;
create policy "Moderators can read reports" on public.community_testimonial_reports for select to authenticated
using(exists(select 1 from public.community_moderators m where m.user_id=(select auth.uid())));
drop policy if exists "Moderators can update reports" on public.community_testimonial_reports;
create policy "Moderators can update reports" on public.community_testimonial_reports for update to authenticated
using(exists(select 1 from public.community_moderators m where m.user_id=(select auth.uid())))
with check(exists(select 1 from public.community_moderators m where m.user_id=(select auth.uid())));
