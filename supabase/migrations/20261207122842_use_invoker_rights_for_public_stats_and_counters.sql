grant usage on schema private to anon,authenticated;
grant select,insert,update on private.cookbook_counters to anon,authenticated;
drop policy if exists "Public can read approved cookbook counters" on private.cookbook_counters;
create policy "Public can read approved cookbook counters" on private.cookbook_counters for select to anon,authenticated
using(counter_key in ('visits','actions','recipes_saved','community_hearts','dishes_shared'));
drop policy if exists "Public can create approved cookbook counters" on private.cookbook_counters;
create policy "Public can create approved cookbook counters" on private.cookbook_counters for insert to anon,authenticated
with check(counter_key in ('visits','actions','recipes_saved','community_hearts','dishes_shared'));
drop policy if exists "Public can update approved cookbook counters" on private.cookbook_counters;
create policy "Public can update approved cookbook counters" on private.cookbook_counters for update to anon,authenticated
using(counter_key in ('visits','actions','recipes_saved','community_hearts','dishes_shared'))
with check(counter_key in ('visits','actions','recipes_saved','community_hearts','dishes_shared'));

create or replace function public.cookbook_community_stats()
returns jsonb language plpgsql stable security invoker set search_path=''
as $$
declare result jsonb;
begin
 select jsonb_object_agg(counter_key,value) into result from private.cookbook_counters
 where counter_key in ('visits','actions','recipes_saved','community_hearts','dishes_shared');
 return coalesce(result,'{}'::jsonb);
end;
$$;
revoke all on function public.cookbook_community_stats() from public;
grant execute on function public.cookbook_community_stats() to anon,authenticated;

create or replace function public.cookbook_counter(p_key text,p_increment boolean default false)
returns bigint language plpgsql security invoker set search_path=''
as $$
declare result_value bigint;
begin
 if p_key is null or p_key not in ('visits','actions') then raise exception 'Unsupported cookbook counter'; end if;
 if p_increment then
  insert into private.cookbook_counters(counter_key,value,updated_at) values(p_key,1,now())
  on conflict(counter_key) do update set value=private.cookbook_counters.value+1,updated_at=now() returning value into result_value;
 else
  select value into result_value from private.cookbook_counters where counter_key=p_key;
 end if;
 return coalesce(result_value,0);
end;
$$;
revoke all on function public.cookbook_counter(text,boolean) from public;
grant execute on function public.cookbook_counter(text,boolean) to anon,authenticated;

create or replace function public.cookbook_increment_community_counter(p_key text)
returns bigint language plpgsql security invoker set search_path=''
as $$
declare result_value bigint;
begin
 if p_key is null or p_key not in ('recipes_saved','community_hearts','dishes_shared') then raise exception 'Unsupported community counter'; end if;
 insert into private.cookbook_counters(counter_key,value,updated_at) values(p_key,1,now())
 on conflict(counter_key) do update set value=private.cookbook_counters.value+1,updated_at=now() returning value into result_value;
 return result_value;
end;
$$;
revoke all on function public.cookbook_increment_community_counter(text) from public;
grant execute on function public.cookbook_increment_community_counter(text) to anon,authenticated;

create or replace function public.creator_public_stats(p_creator_id uuid)
returns jsonb language sql stable security invoker set search_path=''
as $$
 select jsonb_build_object(
  'supporters',(select count(*) from public.creator_supporters where creator_id=p_creator_id),
  'hearts',(select count(*) from public.creator_hearts where creator_id=p_creator_id),
  'comments',(select count(*) from public.creator_comments where creator_id=p_creator_id)
 ) where exists(select 1 from public.creator_profiles where id=p_creator_id);
$$;
revoke all on function public.creator_public_stats(uuid) from public;
grant execute on function public.creator_public_stats(uuid) to anon,authenticated;
