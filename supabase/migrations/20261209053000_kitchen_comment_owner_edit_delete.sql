alter table public.kitchen_post_comments
  add column if not exists owner_user_id uuid references auth.users(id) on delete set null,
  add column if not exists updated_at timestamptz not null default now();

drop policy if exists "Visitors can comment on kitchen posts" on public.kitchen_post_comments;
drop policy if exists "Comment owners can update their comments" on public.kitchen_post_comments;
drop policy if exists "Comment owners can delete their comments" on public.kitchen_post_comments;

create policy "Signed-in users can comment on kitchen posts"
on public.kitchen_post_comments for insert to authenticated
with check (
  owner_user_id = (select auth.uid())
  and char_length(visitor_id) between 8 and 100
  and char_length(btrim(author_name)) between 1 and 48
  and char_length(btrim(body)) between 1 and 1200
);

create policy "Comment owners can update their comments"
on public.kitchen_post_comments for update to authenticated
using (owner_user_id = (select auth.uid()))
with check (
  owner_user_id = (select auth.uid())
  and char_length(btrim(author_name)) between 1 and 48
  and char_length(btrim(body)) between 1 and 1200
);

create policy "Comment owners can delete their comments"
on public.kitchen_post_comments for delete to authenticated
using (owner_user_id = (select auth.uid()));

create or replace function public.set_kitchen_comment_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_kitchen_comment_updated_at on public.kitchen_post_comments;
create trigger set_kitchen_comment_updated_at
before update on public.kitchen_post_comments
for each row execute function public.set_kitchen_comment_updated_at();