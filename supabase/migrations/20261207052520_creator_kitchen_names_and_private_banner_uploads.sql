alter table public.creator_profiles
  add column if not exists kitchen_name text,
  add column if not exists banner_image_path text,
  add column if not exists banner_moderation_status text not null default 'none'
    check (banner_moderation_status in ('none','pending','approved','rejected'));

update public.creator_profiles
set kitchen_name = coalesce(nullif(kitchen_name,''), nullif(display_name,''))
where kitchen_name is null or kitchen_name='';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('creator-kitchen-banners','creator-kitchen-banners',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false, file_size_limit=5242880,
  allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists "Creators upload own kitchen banners" on storage.objects;
create policy "Creators upload own kitchen banners"
on storage.objects for insert to authenticated
with check (bucket_id='creator-kitchen-banners' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists "Creators read own kitchen banners" on storage.objects;
create policy "Creators read own kitchen banners"
on storage.objects for select to authenticated
using (bucket_id='creator-kitchen-banners' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists "Creators update own kitchen banners" on storage.objects;
create policy "Creators update own kitchen banners"
on storage.objects for update to authenticated
using (bucket_id='creator-kitchen-banners' and (storage.foldername(name))[1]=auth.uid()::text)
with check (bucket_id='creator-kitchen-banners' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists "Creators delete own kitchen banners" on storage.objects;
create policy "Creators delete own kitchen banners"
on storage.objects for delete to authenticated
using (bucket_id='creator-kitchen-banners' and (storage.foldername(name))[1]=auth.uid()::text);
