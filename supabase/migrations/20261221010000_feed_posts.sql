-- Home feed: posts table + photo/video storage.
-- Run once in Supabase: SQL Editor > New query > paste > Run.
--
-- ✏️ BEFORE RUNNING: replace YOUR_EMAIL_HERE below with the email of the
--    login you created under Authentication > Users. Only that login can post.
--    (Change it here in the SQL Editor only; this copy on GitHub stays as is.)

create or replace function public.is_site_owner() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'YOUR_EMAIL_HERE'
$$;

create table public.posts (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  title text check (char_length(title) <= 200),
  body text check (char_length(body) <= 10000),
  images text[] not null default '{}',
  video text,
  link_url text,
  link_title text,
  link_note text
);

alter table public.posts enable row level security;

create policy "anyone can read posts" on public.posts
  for select to anon, authenticated using (true);
create policy "only the owner can post" on public.posts
  for insert to authenticated with check (public.is_site_owner());
create policy "only the owner can delete posts" on public.posts
  for delete to authenticated using (public.is_site_owner());

grant select on public.posts to anon, authenticated;
grant insert, delete on public.posts to authenticated;

-- Public bucket for feed photos and videos (50 MB per file, images and videos only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('feed-media', 'feed-media', true, 52428800, array['image/*', 'video/*']);

create policy "only the owner can upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'feed-media' and public.is_site_owner());
create policy "only the owner can see media list" on storage.objects
  for select to authenticated using (bucket_id = 'feed-media' and public.is_site_owner());
create policy "only the owner can delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'feed-media' and public.is_site_owner());

-- First post
insert into public.posts (title, body) values
  ('hello, world!', E'The site is live. This is the first post on the feed.\n\nTry typing "games" on the terminal page.');
