-- Links directory: a table of sites, grouped by category.
-- Run once in Supabase: SQL Editor > New query > paste > Run.
-- (Uses public.is_site_owner() from the feed setup, so only your login can add or delete.)

create table public.links (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  category text not null check (char_length(category) between 1 and 60),
  name text not null check (char_length(name) between 1 and 120),
  url text not null check (url ~* '^https?://'),
  description text check (char_length(description) <= 500)
);

alter table public.links enable row level security;

create policy "anyone can read links" on public.links
  for select to anon, authenticated using (true);
create policy "only the owner can add links" on public.links
  for insert to authenticated with check (public.is_site_owner());
create policy "only the owner can edit links" on public.links
  for update to authenticated using (public.is_site_owner()) with check (public.is_site_owner());
create policy "only the owner can delete links" on public.links
  for delete to authenticated using (public.is_site_owner());

grant select on public.links to anon, authenticated;
grant insert, update, delete on public.links to authenticated;
