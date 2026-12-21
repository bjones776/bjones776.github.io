# How to edit your site

Everything is plain HTML, CSS and JavaScript. Edit a file on GitHub (click it, then the ✏️ pencil), commit, and the live site updates in about a minute.

## Common edits

| I want to... | Edit this file | What to change |
|---|---|---|
| Change the scrolling banner | `js/layout.js` | `BANNER_MESSAGE = '...'` near the top |
| Add, rename or reorder sidebar tabs | `js/layout.js` | the `TABS` list |
| Write content for a tab | `about.html`, `projects.html`, `interests.html`, `links.html`, `pictures.html` | replace the `<div class="placeholder">...</div>` block |
| Change the home page text | `home.html` | the lines inside `<main>` |
| Change the terminal question or the "n" error | `js/terminal.js` | `QUESTION`, and the `refuse()` function |
| Add a terminal command | `js/terminal.js` | add an entry to `COMMANDS` |
| Tweak a game (speed, holes, lives) | `js/games/<game>.js` | numbers near the top of `create()` |
| Connect or change the shared leaderboard | `js/leaderboard.js` | `SUPABASE_URL` and `SUPABASE_KEY` at the top |
| Wipe a leaderboard | Supabase > Table Editor > `scores` | delete the rows |
| Change colors or the blueprint grid | `css/site.css` | the variables at the top (`--paper`, `--ink`...) |

## Files

- `index.html` – the landing terminal (what visitors see first)
- `home.html` – the home page
- `css/terminal.css`, `js/terminal.js` – terminal and matrix effect
- `js/arcade.js` – runs the games (canvas, controls, quit, phone buttons)
- `js/games/` – one file per game: dino, snake, pong, rps, golf
- `js/leaderboard.js` – top 5 scores per game (Supabase, or this browser if not set up)
- `supabase/migrations/` – database setup for the leaderboard (run in Supabase SQL Editor)
- `css/site.css`, `js/layout.js` – blueprint style, banner and sidebar shared by every other page

## Adding pictures

1. Shrink the photo to about 1600px wide at https://squoosh.app (this also strips location data).
2. On GitHub, open the `images/` folder → **Add file → Upload files** → commit.
3. Open `js/pictures.js` → ✏️ pencil → add a line inside `PHOTOS`:

```js
{ file: 'beach.jpg', caption: 'Outer Banks, 2026' },
```

The file name must match exactly, capital letters included. Photos show in the order listed.
