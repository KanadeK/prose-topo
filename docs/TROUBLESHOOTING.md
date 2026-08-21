# Failure repair flow

Fix the failing gate at its cause, rerun that narrow gate, then run `npm run verify` once after all narrow fixes pass. Do not skip tests or weaken assertions to make a release green.

## Install fails

1. Confirm `node --version` is 22.x or 24.x and `npm --version` succeeds.
2. Run `npm ci --ignore-scripts`; do not hand-edit `package-lock.json`.
3. If npm reports a lock mismatch, restore the committed lockfile or use a fresh clone, then rerun the command.
4. If only the browser binary is missing, run `npx playwright install chromium` and rerun `npm run test:e2e`.

## Formatting or syntax check fails

Run `npm run lint` and fix only the reported file and line. The check requires LF endings, a final newline, no trailing whitespace, valid JSON, and valid JavaScript syntax.

## A Node test fails

- Core geometry: `npm run test:core`
- CLI/file behavior: `npm run test:integration`
- One test by name: `node --test --test-name-pattern="part of the test name"`

Inspect the first failing assertion. Determinism failures usually mean time, randomness, default locale, filesystem order, or unrounded serialization entered the core. Boundary failures should be fixed in the public API/CLI/browser adapter, not repeated inside geometry modules.

## A browser test fails

1. Run `npm run build`.
2. Run the named test: `npx playwright test --grep "test name"`.
3. Inspect `test-results/<test>/trace.zip` with `npx playwright show-trace <path>`.
4. For port 4173 conflicts, identify the process first. Stop it only if it is a stale ProseTopo preview; otherwise use a separate shell/session rather than killing an unrelated process.
5. Rerun `npm run test:e2e` after the narrow case passes.

Console errors, page errors, external requests, missing downloads, injected nodes, and horizontal overflow are product failures. They must not be filtered out of the test.

## CLI exits 2

Exit 2 is an expected input or argument failure. Read the single stderr line and correct the input, theme, dimensions, contour count, title, or required `--output` option. A missing input/output directory is a real filesystem error and remains visible with exit 1; create the intended directory explicitly.

## Package check fails

Run `npm run build`, then `npm run package:check`. Confirm that `dist/`, `examples/`, both READMEs, and `LICENSE` are present. Do not add source caches, reports, or `node_modules` to the package allowlist.

## Pages fails after local success

1. Confirm repository Settings → Pages uses **GitHub Actions** as the source.
2. Open the Pages workflow and inspect whether build, artifact upload, or deployment failed.
3. Fix the workflow or source on `main`; do not upload `dist/` manually.
4. Rerun the failed workflow and verify the public URL in a fresh request.

## Release workflow fails

Do not announce or email a release while it is red. Inspect `gh run view --log-failed`, fix the cause on `main`, rerun the full local gate, and cut the next valid semantic version tag. A Release is complete only when its tarball, example SVG, and example JSON are publicly downloadable.
