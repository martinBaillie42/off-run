# Timer settings changelog

The start time and the time added at each checkpoint (`TIME_START` and
`TIME_BONUS` in `js/main.js`). Newest first. Add an entry each time they change,
with the reason.

| Date | Start time | Into stage 2 | Into stage 3 | Into stage 4 | Into stage 5 | Total over a full run |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-10 | 60 s | +58 s | +56 s | +54 s | +52 s | 280 s |
| 2026-12-02 (or earlier) | 75 s | +66 s | +64 s | +62 s | +60 s | 327 s |

## 2026-12-10: tightened after dev-mode testing

Set from playtesting in dev mode: the old defaults with the start time lowered
to 67 s and ALL TIMES at 89% came out at 60 / 58 / 56 / 54 / 52 s. Those
results are now the defaults, with ALL TIMES back at 100%. Each checkpoint
still gives 2 s less than the one before.

## 2026-12-02 (or earlier): first recorded values

75 s to start, then +66, +64, +62 and +60 s into stages 2 to 5. These were
in place by 2026-12-02; the history before that isn't in this clone.
