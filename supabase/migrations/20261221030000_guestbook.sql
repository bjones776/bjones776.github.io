-- Guestbook: visitors leave a name and a short message.
-- Run once in Supabase: SQL Editor > New query > paste > Run.
-- Anyone can read and sign; only your login can delete (uses is_site_owner() from the feed setup).

create table public.guestbook (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  message text not null check (char_length(btrim(message)) between 1 and 500)
);

alter table public.guestbook enable row level security;

create policy "anyone can read the guestbook" on public.guestbook
  for select to anon, authenticated using (true);
create policy "anyone can sign the guestbook" on public.guestbook
  for insert to anon, authenticated with check (true);
create policy "only the owner can delete entries" on public.guestbook
  for delete to authenticated using (public.is_site_owner());

-- visitors can only add a name + message (not pick their own id or date)
grant select on public.guestbook to anon, authenticated;
revoke insert on public.guestbook from anon, authenticated;
grant insert (name, message) on public.guestbook to anon, authenticated;
grant delete on public.guestbook to authenticated;
