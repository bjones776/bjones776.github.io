# How to edit your site

Everything is plain HTML, CSS and JavaScript. Edit a file on GitHub (click it, then the ✏️ pencil), commit, and the live site updates in about a minute.

## Common edits

| I want to... | Edit this file | What to change |
|---|---|---|
| Change the scrolling banner | `js/layout.js` | `BANNER_MESSAGE = '...'` near the top |
| Add, rename or reorder sidebar tabs | `js/layout.js` | the `TABS` list |
| Write content for a tab | `about.html`, `projects.html`, `interests.html`, `links.html`, `pictures.html` | replace the `<div class="placeholder">...</div>` block |
| Post to the home feed | **bjones776.github.io/post.html** | log in, fill in what you want, publish |
| Add a link to the Links page | the Links page while logged in | the "add a link" form at the top |
| Add an image to an interest card | `images/interests/` | upload `music.jpg`, `pokemon.jpg`, `star-wars.jpg`... (exact names) |
| Edit your bio or add places you're online | `about.html` | the `<p>` paragraphs, and `<li>` lines under `elsewhere` |
| Add a visitor option or easter egg toggle | `js/options.js` + `options.html` | add a default, then a control |
| Delete a guestbook entry | the Guestbook page while logged in | `[ delete ]` on the entry |
| Write an interest page | `interest-music.html`, `interest-pokemon.html`, ... | replace the `<div class="placeholder">` block |
| Add an interest | copy any `interest-*.html` file, rename it, then add a card in `interests.html` | |
| Add or rename a link category | `js/links.js` | the `LINK_CATEGORIES` list |
| Delete a feed post | the home page while logged in | `[ delete ]` on the post |
| Change the home page heading | `home.html` | the lines inside `<main>` |
| Change the terminal question or the "n" error | `js/terminal.js` | `QUESTION`, and the `refuse()` function |
| Add a terminal command | `js/terminal.js` | add an entry to `COMMANDS` |
| Tweak a game (speed, holes, lives) | `js/games/<game>.js` | numbers near the top of `create()` |
| Change Supabase settings | `js/config.js` | `SUPABASE_URL` and `SUPABASE_KEY` |
| Wipe a leaderboard | Supabase > Table Editor > `scores` | delete the rows |
| Change colors or the blueprint grid | `css/site.css` | the variables at the top (`--paper`, `--ink`...) |

## Files

- `index.html` – the landing terminal (what visitors see first)
- `home.html` – the home page
- `css/terminal.css`, `js/terminal.js` – terminal and the minimize/maximize intro
- `js/arcade.js` – runs the games (canvas, controls, quit, phone buttons)
- `js/games/` – one file per game: dino, snake, pong, rps, golf
- `js/leaderboard.js` – top 5 scores per game
- `js/feed.js`, `post.html`, `js/post.js` – the home feed and your private posting page
- `js/links.js` – the Links directory
- `guestbook.html`, `js/guestbook.js` – the guestbook
- `options.html`, `js/options.js` – visitor options (saved in their browser)
- `js/cursor.js` – the standard / matrix / lightsaber cursors
- `js/viewer.js` – full-size photo viewer (Pictures tab + feed)
- `js/config.js` – Supabase URL and public key
- `js/vendor/supabase.js` – Supabase's library (don't edit)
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

## If a change doesn't show up

Browsers keep old copies of `.css` and `.js` files. Every page loads them with `?v=` and a number on the end
(for example `css/site.css?v=202612210210`). That number is bumped on each update. If you edit a `.css` or `.js`
file yourself, change the number in the `.html` files too, or just hard-refresh (Ctrl/Cmd+Shift+R).
