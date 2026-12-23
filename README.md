# Axis

Campaign tracker for the Axis tabletop game: party, lore, sessions, and DM notes.

- Content lives in `data.js`. Claude updates it from `scifi-dnd/BRAIN.md`.
- Health, Willpower, sessions, and notes save on each device and sync between linked ones (`sync.js`, server in `server/sync`).
- After any change, bump `CACHE` in `sw.js` so phones pick up the new version.

## Install on iPhone
Open the site in Safari, tap Share, then Add to Home Screen.

## Install on a Mac
Open the site in Safari, then File > Add to Dock.
