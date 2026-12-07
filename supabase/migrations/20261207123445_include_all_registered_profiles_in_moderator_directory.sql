drop policy if exists "Moderator can view member profile directory" on public.profiles;
create policy "Moderator can view member profile directory" on public.profiles for select to authenticated
using(private.is_community_moderator());

create or replace function public.moderator_list_members()
returns table(user_id uuid,handle text,display_name text,is_blocked boolean,restriction_reason text,restricted_at timestamptz)
language plpgsql security invoker set search_path=''
as $$
begin
 if not private.is_community_moderator() then raise exception 'Moderator access required.' using errcode='42501'; end if;
 return query
  select p.id,coalesce(cp.handle,p.username),coalesce(cp.display_name,p.username),(r.user_id is not null),coalesce(r.reason,''),r.created_at
  from public.profiles p left join public.creator_profiles cp on cp.id=p.id
  left join private.community_member_restrictions r on r.user_id=p.id
  union all
  select cp.id,cp.handle,cp.display_name,(r.user_id is not null),coalesce(r.reason,''),r.created_at
  from public.creator_profiles cp left join public.profiles p on p.id=cp.id
  left join private.community_member_restrictions r on r.user_id=cp.id where p.id is null
  order by 2;
end;
$$;
revoke all on function public.moderator_list_members() from public,anon;
grant execute on function public.moderator_list_members() to authenticated;

create or replace function public.moderator_set_member_block(p_user_id uuid,p_blocked boolean,p_reason text default '')
returns void language plpgsql security invoker set search_path=''
as $$
declare clean_reason text:=left(coalesce(p_reason,''),500);
begin
 if not private.is_community_moderator() then raise exception 'Moderator access required.' using errcode='42501'; end if;
 if p_user_id=(select auth.uid()) or exists(select 1 from public.community_moderators m where m.user_id=p_user_id) then raise exception 'The moderator account cannot be restricted.' using errcode='42501'; end if;
 if not exists(select 1 from public.profiles p where p.id=p_user_id) and not exists(select 1 from public.creator_profiles cp where cp.id=p_user_id) then raise exception 'Member profile not found.' using errcode='P0002'; end if;
 if p_blocked then
  insert into private.community_member_restrictions(user_id,reason,moderator_id) values(p_user_id,clean_reason,(select auth.uid()))
  on conflict(user_id) do update set reason=excluded.reason,moderator_id=excluded.moderator_id,updated_at=now();
  insert into public.community_moderation_log(moderator_id,target_user_id,action,note) values((select auth.uid()),p_user_id,'block_member',clean_reason);
 else
  delete from private.community_member_restrictions where user_id=p_user_id;
  insert into public.community_moderation_log(moderator_id,target_user_id,action,note) values((select auth.uid()),p_user_id,'unblock_member',clean_reason);
 end if;
end;
$$;
revoke all on function public.moderator_set_member_block(uuid,boolean,text) from public,anon;
grant execute on function public.moderator_set_member_block(uuid,boolean,text) to authenticated;
