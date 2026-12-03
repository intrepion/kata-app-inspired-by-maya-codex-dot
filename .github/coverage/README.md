# Kinframe authored coverage

Run with Node.js 24, from the repository root:

```sh
npm ci --prefix .github/coverage
npm --prefix .github/coverage run coverage
```

This report measures both authored TypeScript runtime modules plus the local preview server, excluding generated JavaScript and test/build tooling. The shipped model suite runs unchanged alongside the editor and loopback HTTP regressions. DOM boundaries are stand-ins; editor tests verify SVG markup and state rather than browser rendering. Unloaded authored code contributes zero coverage.
