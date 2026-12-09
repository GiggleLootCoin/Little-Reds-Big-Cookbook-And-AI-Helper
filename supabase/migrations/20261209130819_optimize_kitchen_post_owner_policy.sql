drop policy if exists "Visitors can create kitchen posts" on public.kitchen_posts;
create policy "Visitors can create kitchen posts" on public.kitchen_posts
for insert to anon,authenticated
with check (
  char_length(visitor_id) between 8 and 100
  and char_length(btrim(author_name)) between 1 and 48
  and char_length(body) <= 3000
  and (media_path is null or media_path like visitor_id || '/%')
  and (
    ((select auth.uid()) is null and owner_user_id is null)
    or ((select auth.uid()) is not null and owner_user_id = (select auth.uid()))
  )
);
