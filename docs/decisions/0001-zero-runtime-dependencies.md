# ADR 0001: zero production dependencies

- Status: accepted
- Date: 2026-08-21

## Context

The core needs Unicode segmentation, deterministic geometry, XML serialization, file I/O, and browser downloads. Modern JavaScript and Node.js provide all of these. A geometry or UI framework would save little code while making the privacy and supply-chain surface harder to inspect.

## Decision

Use standard JavaScript only at runtime. Use Node's built-in test runner for unit and integration tests. Keep Playwright as the sole development dependency for real-browser acceptance.

## Consequences

- The published package is small and has no transitive production dependency tree.
- Marching squares and SVG serialization remain directly reviewable.
- We own focused tests for the geometry code.
- Node.js 22 and current evergreen browsers are the supported baseline because they provide stable `Intl.Segmenter` behavior.
