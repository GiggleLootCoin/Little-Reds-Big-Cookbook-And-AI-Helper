drop policy if exists "Moderators can view all community comments" on public.community_testimonial_comments;
create policy "Moderators can view all community comments"
on public.community_testimonial_comments
for select
to authenticated
using ((select private.is_community_moderator()));
