create schema if not exists private;
create table if not exists private.cookbook_counters (
 counter_key text primary key check(counter_key in ('visits','actions','recipes_saved','community_hearts','dishes_shared')),
 value bigint not null default 0 check(value>=0),
 updated_at timestamptz not null default now()
);
alter table private.cookbook_counters enable row level security;
revoke all on schema private from public,anon,authenticated;
revoke all on table private.cookbook_counters from public,anon,authenticated;
insert into private.cookbook_counters(counter_key,value)
values('visits',0),('actions',0)
on conflict(counter_key) do nothing;
