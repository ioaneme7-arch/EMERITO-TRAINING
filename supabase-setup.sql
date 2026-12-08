-- Ejecuta este script una sola vez en Supabase > SQL Editor.
create table if not exists public.emerito_user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.emerito_user_data enable row level security;

revoke all on table public.emerito_user_data from anon;
grant select, insert, update on table public.emerito_user_data to authenticated;

drop policy if exists "Users can read their own EMERITO data" on public.emerito_user_data;
drop policy if exists "Users can insert their own EMERITO data" on public.emerito_user_data;
drop policy if exists "Users can update their own EMERITO data" on public.emerito_user_data;

create policy "Users can read their own EMERITO data"
on public.emerito_user_data for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can insert their own EMERITO data"
on public.emerito_user_data for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own EMERITO data"
on public.emerito_user_data for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
