# Off-Run

Landscape only: portrait mode is never used, because the game can't be played that way (holding a phone upright shows the rotate screen and pauses the race). Don't develop anything for portrait, and don't check, screenshot or time anything in it. Where the code or the docs already handle portrait (skies sized for a screen stood on end, for instance), don't carry that over to new work.

Before committing, run `npm run check` (ESLint and markdownlint) and fix everything it reports; run `npm ci` first if `node_modules` is missing. After changing game code, also run `npm run smoke` (plays every stage in headless Chromium) when Playwright is available. Pull requests can't deploy until the same checks pass in CI. The game must stay plain browser ES modules with no build step: dev tools go in `devDependencies`, never into the files the Pages workflow deploys.

Assign every pull request you open to martinBaillie42, the repo owner: `gh pr create --assignee martinBaillie42`, or `gh pr edit <number> --add-assignee martinBaillie42` if it's already open. Use the login, not `@me`, which in a cloud session can mean a different account.

For graphics work, start with `GRAPHICS_ASSETS.md`. It's an index: each group of graphics has its own checklist in `graphics-assets/` tracking which ones have been restyled, and `graphics-assets/style-references.md` has the target look and the in-game assets that already set it. The sources behind it are in `graphics-assets/style-sources.md`: don't read that whole, search it to check a fact, and append any new reference you use to its end.

Keep context small:

- Open only the files and sections a task needs. Group files link to each other; don't read every one linked.
- `js/art.js` (~480 KB) and `js/main.js` (~130 KB) are too big to read whole. Find code by searching for the function names the checklists give, then read just those lines.
