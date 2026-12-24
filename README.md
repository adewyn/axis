# Axis

The DM's live tool for the Axis tabletop game: party, linked lore pages, session scripts, and secrets.

- **Starting content:** `data.js` (party, DM notes, sessions), `entries.js` (NPC and lore pages), `scripts.js` (session scripts and Claude's suggestions), and `classes.js` (made by `tools/build-classes.mjs` from `scifi-dnd/CLASSES.md`). Claude updates these from `scifi-dnd/BRAIN.md`.
- **What the DM writes** saves on each device and syncs between linked ones (`sync.js`, server in `server/sync`). It wins over the starting content. Never change or reuse a section id in `scripts.js`.
- **Game Mode:** `play.js`. The phone shows the players' screen, and the side panel on the Mac runs it. `show:<session>` holds what the DM picked, `play:<session>` holds what the players did, and `timer:<session>` holds the countdown. On the ship (`s1`) the clock runs 3 times slow (`rate`), sticks and glitches at zero, and Loop back rewinds it to the Power on screen.
- **Pictures:** `art.js` (ship, planets, lore emblems, doors, wake-up room), `foes.js`, `jars.js`, and the 3D portraits in `sculpt.js` and `races3d.js`.
- **Claude's side:** `node server/sync/claude.mjs read s1`, `pages`, and `suggest s1 <after-id> <kind> "text"`.
- After any change, bump `CACHE` in `sw.js` so devices pick up the new version. New files go in its list too.

## Install
- **iPhone:** open the site in Safari, tap Share, then Add to Home Screen.
- **Mac:** open the site in Safari, then File > Add to Dock.
