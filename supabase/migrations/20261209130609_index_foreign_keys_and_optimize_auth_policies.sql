-- Add covering indexes for frequently joined foreign-key columns flagged by the database linter.
create index if not exists community_member_restrictions_moderator_id_idx on private.community_member_restrictions(moderator_id);
create index if not exists community_moderation_log_moderator_id_idx on public.community_moderation_log(moderator_id);
create index if not exists community_moderation_log_target_user_id_idx on public.community_moderation_log(target_user_id);
create index if not exists community_testimonials_created_by_idx on public.community_testimonials(created_by);
create index if not exists creator_comments_author_id_idx on public.creator_comments(author_id);
create index if not exists creator_hearts_visitor_id_idx on public.creator_hearts(visitor_id);
create index if not exists creator_supporters_supporter_id_idx on public.creator_supporters(supporter_id);
create index if not exists kitchen_post_comments_owner_user_id_idx on public.kitchen_post_comments(owner_user_id);

-- Evaluate auth.uid() once per statement rather than once per candidate row.
drop policy if exists "Creators can heart comments" on public.creator_comments;
create policy "Creators can heart comments" on public.creator_comments for update to authenticated
using ((select auth.uid()) = creator_id)
with check ((select auth.uid()) = creator_id);

drop policy if exists "Signed in visitors can comment" on public.creator_comments;
create policy "Signed in visitors can comment" on public.creator_comments for insert to authenticated
with check ((select auth.uid()) = author_id);

drop policy if exists "Signed in visitors can heart creators" on public.creator_hearts;
create policy "Signed in visitors can heart creators" on public.creator_hearts for insert to authenticated
with check ((select auth.uid()) = visitor_id);

drop policy if exists "Creators create own profile" on public.creator_profiles;
create policy "Creators create own profile" on public.creator_profiles for insert to authenticated
with check ((select auth.uid()) = id);

drop policy if exists "Creators update own profile" on public.creator_profiles;
create policy "Creators update own profile" on public.creator_profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "Signed in visitors can follow creators" on public.creator_supporters;
create policy "Signed in visitors can follow creators" on public.creator_supporters for insert to authenticated
with check ((select auth.uid()) = supporter_id);

drop policy if exists "Visitors can unfollow themselves" on public.creator_supporters;
create policy "Visitors can unfollow themselves" on public.creator_supporters for delete to authenticated
using ((select auth.uid()) = supporter_id);
