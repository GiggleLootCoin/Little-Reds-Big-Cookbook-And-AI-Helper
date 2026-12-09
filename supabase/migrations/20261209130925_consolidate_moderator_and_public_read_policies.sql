-- Keep public reads while combining authenticated moderator access into one policy per action.
drop policy if exists "Moderators can view all community comments" on public.community_testimonial_comments;
drop policy if exists "Public can read published community comments" on public.community_testimonial_comments;
create policy "Anonymous visitors can read published community comments"
on public.community_testimonial_comments for select to anon
using (status = 'published');
create policy "Members and moderators can read community comments"
on public.community_testimonial_comments for select to authenticated
using (status = 'published' or (select private.is_community_moderator()));

drop policy if exists "Moderators can view all testimonials" on public.community_testimonials;
drop policy if exists "Published testimonials are publicly readable" on public.community_testimonials;
create policy "Anonymous visitors can read published testimonials"
on public.community_testimonials for select to anon
using (status = 'published');
create policy "Members and moderators can read testimonials"
on public.community_testimonials for select to authenticated
using (status = 'published' or (select private.is_community_moderator()));

drop policy if exists "Creators update own profile" on public.creator_profiles;
drop policy if exists "Moderator can update creator profiles" on public.creator_profiles;
create policy "Creators and moderators can update creator profiles"
on public.creator_profiles for update to authenticated
using ((select auth.uid()) = id or (select private.is_community_moderator()))
with check ((select auth.uid()) = id or (select private.is_community_moderator()));

drop policy if exists "Members can view their own profile" on public.profiles;
drop policy if exists "Moderator can view member profile directory" on public.profiles;
create policy "Members and moderators can view profiles"
on public.profiles for select to authenticated
using ((select auth.uid()) = id or (select private.is_community_moderator()));
