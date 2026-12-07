drop trigger if exists guard_blocked_community_dishes on public.community_dishes;
create trigger guard_blocked_community_dishes before insert or update on public.community_dishes for each row execute function private.guard_community_member_writes();
drop trigger if exists guard_blocked_community_dish_hearts on public.community_dish_hearts;
create trigger guard_blocked_community_dish_hearts before insert or update on public.community_dish_hearts for each row execute function private.guard_community_member_writes();
drop trigger if exists guard_blocked_community_uploads on storage.objects;
create trigger guard_blocked_community_uploads before insert or update on storage.objects for each row execute function private.guard_community_member_writes();

create table if not exists public.developer_messages (
 id uuid primary key default gen_random_uuid(),
 sender_name text not null default 'Community member',
 reply_email text not null default '',
 topic text not null,
 message text not null,
 status text not null default 'open' check(status in ('open','handled')),
 created_at timestamptz not null default now(),
 handled_at timestamptz,
 constraint developer_messages_name_length check(char_length(sender_name) between 1 and 80),
 constraint developer_messages_email_length check(char_length(reply_email)<=254),
 constraint developer_messages_topic_length check(char_length(topic) between 1 and 80),
 constraint developer_messages_message_length check(char_length(message) between 8 and 5000)
);
create index if not exists developer_messages_open_created_idx on public.developer_messages(status,created_at desc);
alter table public.developer_messages enable row level security;
revoke all on table public.developer_messages from public;
grant insert on table public.developer_messages to anon,authenticated;
grant select,update on table public.developer_messages to authenticated;
drop policy if exists "Visitors can send private developer messages" on public.developer_messages;
create policy "Visitors can send private developer messages" on public.developer_messages for insert to anon,authenticated
with check(char_length(sender_name) between 1 and 80 and char_length(reply_email)<=254 and char_length(topic) between 1 and 80 and char_length(message) between 8 and 5000 and status='open');
drop policy if exists "Only moderator can read developer messages" on public.developer_messages;
create policy "Only moderator can read developer messages" on public.developer_messages for select to authenticated using(private.is_community_moderator());
drop policy if exists "Only moderator can update developer messages" on public.developer_messages;
create policy "Only moderator can update developer messages" on public.developer_messages for update to authenticated
using(private.is_community_moderator()) with check(private.is_community_moderator());
drop trigger if exists guard_blocked_developer_messages on public.developer_messages;
create trigger guard_blocked_developer_messages before insert or update on public.developer_messages for each row execute function private.guard_community_member_writes();
