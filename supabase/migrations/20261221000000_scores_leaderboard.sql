-- Run this once in Supabase: SQL Editor > New query > paste > Run.
-- It makes the scores table, lets anyone read and add scores,
-- and automatically deletes everything below the top 5 for each game.

create table public.scores (
  id bigint generated always as identity primary key,
  game text not null check (game in ('dino', 'snake', 'pong', 'rps', 'golf')),
  name text not null check (char_length(name) between 1 and 12),
  score integer not null check (score between 0 and 100000),
  created_at timestamptz not null default now()
);

alter table public.scores enable row level security;

create policy "anyone can read scores" on public.scores
  for select to anon using (true);

create policy "anyone can add scores" on public.scores
  for insert to anon with check (true);

grant select, insert on public.scores to anon;

-- Keep only the top 5 per game. Golf is lowest-wins, the rest highest-wins.
create function public.keep_top_five() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.scores
  where game = new.game
    and id not in (
      select id from public.scores
      where game = new.game
      order by
        case when new.game = 'golf' then score end asc,
        case when new.game <> 'golf' then score end desc,
        created_at asc
      limit 5
    );
  return null;
end;
$$;

create trigger keep_top_five
  after insert on public.scores
  for each row execute function public.keep_top_five();
