# Kinframe authored coverage

Run with Node.js 24, from the repository root:

```sh
npm ci --ignore-scripts --no-audit --no-fund --prefix .github/coverage
npm --prefix .github/coverage run coverage
```

This report measures both authored TypeScript runtime modules plus the local preview server, excluding generated JavaScript and test/build tooling. The model suite runs alongside the editor and loopback HTTP regressions. DOM boundaries are stand-ins; editor tests verify SVG markup and state rather than browser rendering. Unloaded authored code contributes zero coverage.


The expanded suite measures 167/167 lines and 217/224 branches (96.87%). Seven defensive alternatives remain in the denominator:

- Three playback expressions cannot observe stopped state: the stop path returns before them, and the start path has just assigned `playing = true`. The tests check start, stop, and a stale animation callback instead.
- All internal puppet rendering calls explicitly provide the ghost argument. Defaults for view are normalized by presets and project validation before the renderer sees them.
- The last-key deletion guard sits behind a disabled button. The test verifies the one-key button state without bypassing it.
- The preview server has a secondary containment guard after filtering disallowed segments and directory separators.
