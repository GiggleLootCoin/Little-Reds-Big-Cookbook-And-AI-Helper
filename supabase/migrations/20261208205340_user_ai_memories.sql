create table if not exists public.ai_memories (
  user_id uuid not null references auth.users(id) on delete cascade,
  memory text not null,
  created_at timestamptz not null default now(),
  constraint ai_memories_memory_length check (char_length(btrim(memory)) between 1 and 500),
  primary key (user_id, memory)
);

alter table public.ai_memories enable row level security;
revoke all on table public.ai_memories from anon, public;
grant select, insert, delete on table public.ai_memories to authenticated;

drop policy if exists "Users can read their own AI memories" on public.ai_memories;
create policy "Users can read their own AI memories"
  on public.ai_memories for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can save their own AI memories" on public.ai_memories;
create policy "Users can save their own AI memories"
  on public.ai_memories for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own AI memories" on public.ai_memories;
create policy "Users can delete their own AI memories"
  on public.ai_memories for delete to authenticated
  using ((select auth.uid()) = user_id);
