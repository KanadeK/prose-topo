# Implementation plan

## Phase 1 — contract and repository

- Persist the idea, competitive boundary, specification, API, architecture, and threat model.
- Initialize the standalone Git repository on a feature branch.

Gate: the scope and publication definition of done are explicit before implementation.

## Phase 2 — tested core

- Write failing tests for segmentation, input limits, deterministic layout, scalar field, marching squares, escaping, and whole-output determinism.
- Implement only enough core code to make those tests pass.

Gate: unit tests prove English/Chinese/mixed input and real non-empty contours.

## Phase 3 — adapters and product surface

- Add the CLI, sample passage, build script, static browser demo, and downloadable outputs.
- Add integration and browser tests.

Gate: CLI and browser both exercise the built shared core.

## Phase 4 — delivery assets

- Add bilingual documentation, contribution/security guidance, CI, Pages workflow, release notes, examples, and screenshots.
- Run package and clean-install verification.

Gate: `npm run verify` succeeds from the repository state intended for publication.

## Phase 5 — public release

- Review the diff and contributor identity.
- Merge the feature branch to `main`, create the public repository, push, and verify CI.
- Enable and verify Pages, create `v0.1.0`, publish release artifacts, and check public links.
- Email the user only after every public gate is confirmed.
