create or replace function private.guard_community_member_writes()
returns trigger language plpgsql security definer set search_path=''
as $$
declare current_user_id uuid:=auth.uid();
begin
 if current_user_id is not null and private.is_community_member_blocked(current_user_id) then
  raise exception 'This account is temporarily restricted. Please contact the Developer after correcting the reported content.' using errcode='42501';
 end if;
 if tg_table_name='creator_profiles' and not private.is_community_moderator() then
  if tg_op='INSERT' then
   if new.banner_moderation_status not in ('none','pending') or new.avatar_moderation_status not in ('none','pending') then
    raise exception 'Only the community moderator can approve or reject profile images.' using errcode='42501';
   end if;
  else
   if new.banner_image_path is distinct from old.banner_image_path and new.banner_moderation_status<>'pending' then
    raise exception 'A new banner must enter moderator review.' using errcode='42501';
   end if;
   if new.avatar_image_path is distinct from old.avatar_image_path and new.avatar_moderation_status<>'pending' then
    raise exception 'A new profile picture must enter moderator review.' using errcode='42501';
   end if;
   if new.banner_moderation_status is distinct from old.banner_moderation_status
      and (new.banner_moderation_status<>'pending' or new.banner_image_path is not distinct from old.banner_image_path) then
    raise exception 'Only the community moderator can approve or reject profile banners.' using errcode='42501';
   end if;
   if new.avatar_moderation_status is distinct from old.avatar_moderation_status
      and (new.avatar_moderation_status<>'pending' or new.avatar_image_path is not distinct from old.avatar_image_path) then
    raise exception 'Only the community moderator can approve or reject profile pictures.' using errcode='42501';
   end if;
  end if;
 end if;
 return new;
end;
$$;
