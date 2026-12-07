-- Enforce one moderator at the database level, not merely in the interface.
create unique index if not exists community_moderators_single_moderator_only
on public.community_moderators ((true));
revoke all on table public.community_moderators from anon,authenticated;
grant select on table public.community_moderators to authenticated;
drop policy if exists "Moderator can see own moderator record" on public.community_moderators;
create policy "Moderator can see own moderator record" on public.community_moderators for select to authenticated
using(user_id=(select auth.uid()));
-- Seed the existing creator profile when it is already present. If the account
-- is provisioned later, an owner-side administrative insert is required.
insert into public.community_moderators(user_id)
select id from public.creator_profiles where lower(handle)='littleredbigsmile'
on conflict(user_id) do nothing;
