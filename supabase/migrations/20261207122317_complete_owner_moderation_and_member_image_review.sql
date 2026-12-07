create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

alter table public.creator_profiles
  add column if not exists avatar_image_path text,
  add column if not exists avatar_moderation_status text not null default 'none'
    check (avatar_moderation_status in ('none','pending','approved','rejected'));
alter table public.community_testimonials
  add column if not exists created_by uuid references auth.users(id) on delete set null;
alter table public.community_moderation_log
  add column if not exists target_user_id uuid references auth.users(id) on delete set null;

alter table public.community_moderation_log drop constraint if exists community_moderation_log_action_check;
alter table public.community_moderation_log add constraint community_moderation_log_action_check
check (action in ('hide','restore','remove','dismiss_report','review_report','block_member','unblock_member','approve_banner','reject_banner','approve_avatar','reject_avatar'));

create table if not exists private.community_member_restrictions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reason text not null default '',
  moderator_id uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint community_member_restrictions_reason_length check (char_length(reason) <= 500)
);
alter table private.community_member_restrictions enable row level security;
revoke all on table private.community_member_restrictions from public, anon, authenticated;

create or replace function private.is_community_moderator()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.community_moderators m where m.user_id=(select auth.uid())); $$;
revoke all on function private.is_community_moderator() from public, anon;
grant execute on function private.is_community_moderator() to authenticated;

create or replace function private.is_community_member_blocked(p_user_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from private.community_member_restrictions r where r.user_id=p_user_id); $$;
revoke all on function private.is_community_member_blocked(uuid) from public, anon, authenticated;

create or replace function private.guard_community_member_writes()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare current_user_id uuid := auth.uid();
begin
  if current_user_id is not null and private.is_community_member_blocked(current_user_id) then
    raise exception 'This account is temporarily restricted. Please contact the Developer after correcting the reported content.' using errcode='42501';
  end if;
  if tg_table_name='creator_profiles' and tg_op='UPDATE' then
    if (new.banner_moderation_status is distinct from old.banner_moderation_status
        or new.avatar_moderation_status is distinct from old.avatar_moderation_status)
       and not private.is_community_moderator() then
      raise exception 'Only the community moderator can approve or reject profile images.' using errcode='42501';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function private.guard_community_member_writes() from public, anon, authenticated;

drop trigger if exists guard_blocked_creator_profiles on public.creator_profiles;
create trigger guard_blocked_creator_profiles before insert or update on public.creator_profiles for each row execute function private.guard_community_member_writes();
drop trigger if exists guard_blocked_profiles on public.profiles;
create trigger guard_blocked_profiles before insert or update on public.profiles for each row execute function private.guard_community_member_writes();
drop trigger if exists guard_blocked_creator_comments on public.creator_comments;
create trigger guard_blocked_creator_comments before insert or update on public.creator_comments for each row execute function private.guard_community_member_writes();
drop trigger if exists guard_blocked_creator_supporters on public.creator_supporters;
create trigger guard_blocked_creator_supporters before insert or update on public.creator_supporters for each row execute function private.guard_community_member_writes();
drop trigger if exists guard_blocked_creator_hearts on public.creator_hearts;
create trigger guard_blocked_creator_hearts before insert or update on public.creator_hearts for each row execute function private.guard_community_member_writes();

create or replace function private.stamp_and_guard_testimonial()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare current_user_id uuid := auth.uid();
begin
  new.created_by := current_user_id;
  if current_user_id is not null and private.is_community_member_blocked(current_user_id) then
    raise exception 'This account is temporarily restricted. Please contact the Developer after correcting the reported content.' using errcode='42501';
  end if;
  return new;
end;
$$;
revoke all on function private.stamp_and_guard_testimonial() from public, anon, authenticated;
drop trigger if exists stamp_and_guard_community_testimonial on public.community_testimonials;
create trigger stamp_and_guard_community_testimonial before insert on public.community_testimonials for each row execute function private.stamp_and_guard_testimonial();

insert into public.community_moderators(user_id)
select id from public.creator_profiles where lower(handle)='littleredbigsmile'
on conflict (user_id) do nothing;
revoke all on table public.community_moderators from anon, authenticated;
grant select on table public.community_moderators to authenticated;
drop policy if exists "Moderators can see own moderator record" on public.community_moderators;
create policy "Moderator can see own moderator record" on public.community_moderators for select to authenticated using (user_id=(select auth.uid()));

create or replace function public.moderator_list_members()
returns table(user_id uuid,handle text,display_name text,is_blocked boolean,restriction_reason text,restricted_at timestamptz)
language plpgsql security definer set search_path=''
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
returns void language plpgsql security definer set search_path=''
as $$
declare clean_reason text:=left(coalesce(p_reason,''),500);
begin
 if not private.is_community_moderator() then raise exception 'Moderator access required.' using errcode='42501'; end if;
 if p_user_id=(select auth.uid()) or exists(select 1 from public.community_moderators m where m.user_id=p_user_id) then
  raise exception 'The moderator account cannot be restricted.' using errcode='42501';
 end if;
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
language plpgsql security definer set search_path=''
as $$
begin
 if not private.is_community_moderator() then raise exception 'Moderator access required.' using errcode='42501'; end if;
 return query
 select cp.id,cp.handle,cp.display_name,'banner'::text,cp.banner_image_path,cp.banner_moderation_status from public.creator_profiles cp
 where cp.banner_moderation_status='pending' and cp.banner_image_path is not null
 union all
 select cp.id,cp.handle,cp.display_name,'avatar'::text,cp.avatar_image_path,cp.avatar_moderation_status from public.creator_profiles cp
 where cp.avatar_moderation_status='pending' and cp.avatar_image_path is not null
 order by 2,4;
end;
$$;
revoke all on function public.moderator_list_pending_images() from public,anon;
grant execute on function public.moderator_list_pending_images() to authenticated;

create or replace function public.moderator_review_creator_image(p_user_id uuid,p_image_kind text,p_status text,p_note text default '')
returns void language plpgsql security definer set search_path=''
as $$
declare action_name text;
begin
 if not private.is_community_moderator() then raise exception 'Moderator access required.' using errcode='42501'; end if;
 if p_image_kind not in ('banner','avatar') or p_status not in ('approved','rejected') then raise exception 'Invalid image review decision.' using errcode='22023'; end if;
 if p_image_kind='banner' then
  update public.creator_profiles set banner_moderation_status=p_status,updated_at=now() where id=p_user_id and banner_image_path is not null;
 else
  update public.creator_profiles set avatar_moderation_status=p_status,updated_at=now() where id=p_user_id and avatar_image_path is not null;
 end if;
 if not found then raise exception 'Pending image not found.' using errcode='P0002'; end if;
 action_name:=case when p_image_kind='banner' and p_status='approved' then 'approve_banner' when p_image_kind='banner' then 'reject_banner' when p_status='approved' then 'approve_avatar' else 'reject_avatar' end;
 insert into public.community_moderation_log(moderator_id,target_user_id,action,note) values((select auth.uid()),p_user_id,action_name,left(coalesce(p_note,''),500));
end;
$$;
revoke all on function public.moderator_review_creator_image(uuid,text,text,text) from public,anon;
grant execute on function public.moderator_review_creator_image(uuid,text,text,text) to authenticated;

drop policy if exists "Moderators can review creator banners" on storage.objects;
create policy "Moderators can review creator banners" on storage.objects for select to authenticated
using (bucket_id='creator-kitchen-banners' and private.is_community_moderator());
drop policy if exists "Public can read approved creator images" on storage.objects;
create policy "Public can read approved creator images" on storage.objects for select to anon,authenticated
using (bucket_id='creator-kitchen-banners' and exists(
 select 1 from public.creator_profiles cp
 where (cp.banner_image_path=storage.objects.name and cp.banner_moderation_status='approved')
 or (cp.avatar_image_path=storage.objects.name and cp.avatar_moderation_status='approved')
));
