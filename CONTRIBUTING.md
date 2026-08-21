# Contributing

ProseTopo favors small, explainable changes over speculative features.

## Setup

```bash
npm ci --ignore-scripts
npx playwright install chromium
npm run verify
```

## Change workflow

1. Open an issue or explain the user-visible problem in the pull request.
2. Add or change the narrowest test that demonstrates the behavior.
3. Confirm the test fails for the intended reason.
4. Implement the minimum change that makes it pass.
5. Run the narrow test, then `npm run verify` once before review.
6. Update the public API/specification only when the contract actually changes.

Do not add network calls, telemetry, runtime dependencies, semantic claims, silent fallbacks, or broad error catches. Public input validation belongs at the API, CLI, and browser boundaries; internal geometry trusts its validated model.

## Commit scope

Use focused commits and stage explicit paths. Do not include generated caches, Playwright reports, unrelated formatting, or contributor trailers for people who did not author the change.
