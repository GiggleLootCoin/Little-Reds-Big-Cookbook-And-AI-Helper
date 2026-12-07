create or replace function private.guard_community_member_writes()
returns trigger language plpgsql security definer set search_path=''
as $$
declare current_user_id uuid:=auth.uid();
begin
 if current_user_id is not null and private.is_community_member_blocked(current_user_id) then
  if tg_table_schema='storage' and tg_table_name='objects' and tg_op='INSERT' then
   if (to_jsonb(new)->>'bucket_id')='creator-kitchen-banners'
      and split_part(to_jsonb(new)->>'name','/',1)=current_user_id::text then return new; end if;
  end if;
  if tg_table_schema='public' and tg_table_name='creator_profiles' and tg_op='UPDATE' then
   if (
    ((new.banner_image_path is distinct from old.banner_image_path and new.banner_moderation_status='pending' and new.banner_image_path like current_user_id::text || '/%')
      or (new.avatar_image_path is distinct from old.avatar_image_path and new.avatar_moderation_status='pending' and new.avatar_image_path like current_user_id::text || '/%'))
    and ((new.banner_image_path is distinct from old.banner_image_path and new.banner_moderation_status='pending' and new.banner_image_path like current_user_id::text || '/%')
      or (new.banner_image_path is not distinct from old.banner_image_path and new.banner_moderation_status is not distinct from old.banner_moderation_status))
    and ((new.avatar_image_path is distinct from old.avatar_image_path and new.avatar_moderation_status='pending' and new.avatar_image_path like current_user_id::text || '/%')
      or (new.avatar_image_path is not distinct from old.avatar_image_path and new.avatar_moderation_status is not distinct from old.avatar_moderation_status))
    and new.handle is not distinct from old.handle
    and new.display_name is not distinct from old.display_name
    and new.kitchen_name is not distinct from old.kitchen_name
    and new.bio is not distinct from old.bio
    and new.avatar_url is not distinct from old.avatar_url
    and new.cover_url is not distinct from old.cover_url
    and new.payment_links is not distinct from old.payment_links
   ) then return new; end if;
  end if;
  raise exception 'This account is temporarily restricted. Upload a corrected profile image or contact the Developer to resolve the restriction.' using errcode='42501';
 end if;
 if tg_table_schema='public' and tg_table_name='creator_profiles' and not private.is_community_moderator() then
  if tg_op='INSERT' then
   if new.banner_moderation_status not in ('none','pending') or new.avatar_moderation_status not in ('none','pending') then raise exception 'Only the community moderator can approve or reject profile images.' using errcode='42501'; end if;
  elsif tg_op='UPDATE' then
   if new.banner_image_path is distinct from old.banner_image_path and new.banner_moderation_status<>'pending' then raise exception 'A new banner must enter moderator review.' using errcode='42501'; end if;
   if new.avatar_image_path is distinct from old.avatar_image_path and new.avatar_moderation_status<>'pending' then raise exception 'A new profile picture must enter moderator review.' using errcode='42501'; end if;
   if new.banner_moderation_status is distinct from old.banner_moderation_status and (new.banner_moderation_status<>'pending' or new.banner_image_path is not distinct from old.banner_image_path) then raise exception 'Only the community moderator can approve or reject profile banners.' using errcode='42501'; end if;
   if new.avatar_moderation_status is distinct from old.avatar_moderation_status and (new.avatar_moderation_status<>'pending' or new.avatar_image_path is not distinct from old.avatar_image_path) then raise exception 'Only the community moderator can approve or reject profile pictures.' using errcode='42501'; end if;
  end if;
 end if;
 return new;
end;
$$;
