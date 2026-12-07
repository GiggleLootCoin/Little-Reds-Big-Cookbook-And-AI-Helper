grant usage on schema private to authenticated;
grant select,insert,update,delete on private.community_member_restrictions to authenticated;
drop policy if exists "Only moderator can manage member restrictions" on private.community_member_restrictions;
create policy "Only moderator can manage member restrictions" on private.community_member_restrictions for all to authenticated
using(private.is_community_moderator()) with check(private.is_community_moderator());

drop policy if exists "Moderator can update creator profiles" on public.creator_profiles;
create policy "Moderator can update creator profiles" on public.creator_profiles for update to authenticated
using(private.is_community_moderator()) with check(private.is_community_moderator());

create or replace function public.moderator_list_members()
returns table(user_id uuid,handle text,display_name text,is_blocked boolean,restriction_reason text,restricted_at timestamptz)
language plpgsql security invoker set search_path=''
as $$
begin
 if not private.is_community_moderator() then raise exception 'Moderator access required.' using errcode='42501'; end if;
 return query select cp.id,cp.handle,cp.display_name,(r.user_id is not null),coalesce(r.reason,''),r.created_at
 from public.creator_profiles cp left join private.community_member_restrictions r on r.user_id=cp.id order by lower(cp.handle);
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
 if not exists(select 1 from public.creator_profiles cp where cp.id=p_user_id) then raise exception 'Member profile not found.' using errcode='P0002'; end if;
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

create or replace function public.moderator_list_pending_images()
returns table(user_id uuid,handle text,display_name text,image_kind text,image_path text,moderation_status text)
language plpgsql security invoker set search_path=''
as $$
begin
 if not private.is_community_moderator() then raise exception 'Moderator access required.' using errcode='42501'; end if;
 return query
 select cp.id,cp.handle,cp.display_name,'banner'::text,cp.banner_image_path,cp.banner_moderation_status from public.creator_profiles cp where cp.banner_moderation_status='pending' and cp.banner_image_path is not null
 union all
 select cp.id,cp.handle,cp.display_name,'avatar'::text,cp.avatar_image_path,cp.avatar_moderation_status from public.creator_profiles cp where cp.avatar_moderation_status='pending' and cp.avatar_image_path is not null
 order by 2,4;
end;
$$;
revoke all on function public.moderator_list_pending_images() from public,anon;
grant execute on function public.moderator_list_pending_images() to authenticated;

create or replace function public.moderator_review_creator_image(p_user_id uuid,p_image_kind text,p_status text,p_note text default '')
returns void language plpgsql security invoker set search_path=''
as $$
declare action_name text;
begin
 if not private.is_community_moderator() then raise exception 'Moderator access required.' using errcode='42501'; end if;
 if p_image_kind not in ('banner','avatar') or p_status not in ('approved','rejected') then raise exception 'Invalid image review decision.' using errcode='22023'; end if;
 if p_image_kind='banner' then update public.creator_profiles set banner_moderation_status=p_status,updated_at=now() where id=p_user_id and banner_image_path is not null;
 else update public.creator_profiles set avatar_moderation_status=p_status,updated_at=now() where id=p_user_id and avatar_image_path is not null; end if;
 if not found then raise exception 'Pending image not found.' using errcode='P0002'; end if;
 action_name:=case when p_image_kind='banner' and p_status='approved' then 'approve_banner' when p_image_kind='banner' then 'reject_banner' when p_status='approved' then 'approve_avatar' else 'reject_avatar' end;
 insert into public.community_moderation_log(moderator_id,target_user_id,action,note) values((select auth.uid()),p_user_id,action_name,left(coalesce(p_note,''),500));
end;
$$;
revoke all on function public.moderator_review_creator_image(uuid,text,text,text) from public,anon;
grant execute on function public.moderator_review_creator_image(uuid,text,text,text) to authenticated;
