# Great Commission: End Times — agent guide (read this first, it is short)

A Christian open-world 3D game (Three.js, real OpenStreetMap worlds, multiplayer). Fun first, never preachy, never rewards crime. Vision: `docs/GAME_VISION.md` (skim once; it opens with "The Story: End Times", the storyline that guides every update. v261 redesigned Story mode (one goal per story, 15 to 30 minutes); Story is the ONLY mode since v289 and tasks should be real minigames (v290): read the "v290 DIRECTION" section at the top of the vision and `FUTURE_PLANS.md` "STORY ONLY" and "REAL MINIGAMES").

## "What's new" popup (owner request)
Every update adds its list at the top of `NOTES` in `src/js/94-whats-new.js` (`npm run check` enforces it). It shows once per profile per update. Details: grep "What's new" in `docs/DEVELOPMENT_NOTES.md`.

## If you were just handed this project ("vibe code it")
Don't ask what to do. Open `FUTURE_PLANS.md`, take "Fix first", then the next smallest open item, say which you picked, and build it. Bump `gcVersion` in `package.json` first.

## GitHub build note (v194): files are merged
GitHub's web upload takes only 100 files at a time, so the 87 files `02-...88-` were joined, in the same load order, into `src/js/bundle-01.js` ... `bundle-13.js` (and the 4 CSS files into `src/css/game.css`). `00-units.js` and `01-hud-toggles.js` stay separate because they load in `<head>`. Inside a bundle every original file starts at a line `// #### NN-name.js`: grep for that name to find it. New features still go in their own new file (`npm run new -- <name>`); `CODEMAP.md` only lists the first file of each bundle now, so grep instead.

## Layout
- `index.html` — small shell: HUD markup + `<script src>` tags. Load order = the order of tags.
- `src/js/NN-name.js` — all game code, one feature per file (67 files). **`CODEMAP.md` lists every file, what it is and the functions it defines: use it (or grep) to find code. Never read a whole file.**
- `src/css/` — styles. `server.mjs` (+ `uno.mjs`) — Node server: static files, `/ws` multiplayer, Overpass proxy. `netlify/functions/` — proxies. `supabase/` — SQL for the owner. `docs/` — reference.
- No build step. Edit a file, reload the browser.

## How to work fast (token-efficient)
1. Find: `grep -n "name" src/js/*.js | cut -c1-200` (lines are long, always cut). Then Read just that range (offset/limit).
2. **New feature → new file:** `npm run new -- my-feature "what it does"`. It creates an IIFE file and loads it last. Touch old files only for small hooks (a menu button, an `achEvent` call).
3. Biggest files, avoid opening: `42-smuggling-bibles` (118 KB), `04-roads-and-building-details` (75 KB), `48-leisure-upgrade`, `08-achievements`, `27-grocery-stores`.
4. Don't read `docs/DEVELOPMENT_NOTES.md` (148 KB) or `docs/DONE_ARCHIVE.md`; `grep -n -i "feature" docs/DEVELOPMENT_NOTES.md` for the feature you touch. Notes saying "script block" mean a file in `src/js/`.
5. After editing: `npm run check` (1 s, syntax + file refs). Optional `npm run smoke` (headless load, see header of `scripts/smoke.mjs`). `npm run map` refreshes CODEMAP.md after adding/renaming files.

## Gotchas
- Files are classic scripts sharing one global scope (same as the old single block). At **load time** a file may only use things defined in earlier files; inside functions/handlers anything is fine. Late-defined function needed at load → set the hook in the later file.
- Core 02-20 define globals (`THREE`, `scene`, `achEvent`, `gcSfx`, ...). Later files are mostly self-contained IIFEs; share via `window.x`.
- Never break existing features. Saves are localStorage `gc_<thing>_<account|guest>`.

## Conventions (details in docs/DEVELOPMENT_NOTES.md)
- Every new feature ships new achievements: `ACH_DEFS` in `src/js/08-achievements.js`, count with `achEvent('stat'|'max', name, n)`. Unique id, stat names `[A-Za-z0-9_]{1,24}`.
- Menu: add a button to ONE group only (no duplicates); keep existing `data-a` names. Sounds: add to `SFX`, call `gcSfx('name')`.
- Christian spirit: teach through story and consequences, one or two short lines, never a lecture. Crime and police always cost something; turning around pays off.

## Delivery (owner's standing request)
For the big Story-only rebuild the owner wants a send every 10 to 25 percent. At each send run `npm run pack` (check + CODEMAP + `great-commission-update-vNN.zip`), then send the zip with a short plain list of what was added/fixed, any setup the owner must do (Supabase SQL in `supabase/`, or "No setup needed"), what's next. Move finished items from `FUTURE_PLANS.md` to `docs/DONE_ARCHIVE.md`, add new ideas to `FUTURE_PLANS.md`, add lasting lessons to the notes.
