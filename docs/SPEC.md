# ProseTopo v0.1 specification

Status: accepted for implementation on 2026-08-21.

## Problem

Text visualizers commonly stop at word clouds or opaque embeddings. ProseTopo must produce a real geometric artifact from a single passage: a deterministic contour map whose source words and positions remain inspectable.

## Functional scope

### Core generator

Given non-empty UTF-8 text and bounded options, the generator must:

1. Normalize line endings and split blank-line-separated paragraphs.
2. Segment sentences and word-like tokens with `Intl.Segmenter`.
3. Count case-folded tokens while retaining their original display spelling.
4. Place paragraph islands, sentence arcs, and token peaks deterministically.
5. Accumulate the peaks into a scalar grid.
6. Extract contour segments for evenly spaced levels with marching squares.
7. Render a standalone, accessible SVG and a traceable JSON legend.

The SVG must include a title, description, contour paths, labels, and a small legend. The JSON must include normalized options, summary counts, contour levels, and each token occurrence's display text, normalized key, paragraph/sentence/token indexes, frequency, coordinates, amplitude, and spread.

### CLI

`prose-topo render <input>` must read UTF-8 text and write SVG. Options:

- `--output <file>`: required SVG destination.
- `--legend <file>`: optional JSON destination.
- `--theme atlas|ink|night`: default `atlas`.
- `--width <number>` and `--height <number>`: SVG dimensions.
- `--levels <number>`: contour count.
- `--title <text>`: accessible title and map heading.

`prose-topo sample <directory>` must generate the bundled bilingual sample map and legend.

Expected input or argument errors print one concise message to stderr and exit 2. Unexpected errors are not swallowed.

### Browser demo

The static demo must work without a server-side component. It provides:

- A labeled text area preloaded with the bundled sample.
- Theme and contour controls.
- A generate action with an announced status.
- An inline SVG preview.
- SVG and JSON download actions.
- A compact token legend that proves traceability.

The interface must remain usable at 320, 768, 1024, and 1440 CSS pixels and with keyboard-only navigation.

## Boundary limits

- Input: 1–100,000 Unicode code points after line-ending normalization.
- Canvas: width 480–2400, height 360–1800.
- Contours: 3–18.
- Grid: derived internally and capped at 180 × 135 samples.
- Title: 1–160 Unicode code points.

Validation belongs only at the public API, CLI, and browser input boundaries.

## Out of scope

- Semantic embeddings, sentiment analysis, or claims about literary meaning.
- Raster export, 3D terrain, accounts, cloud storage, telemetry, or network calls.
- A visual editor for moving individual peaks.
- Font embedding or perfect line-breaking across all SVG viewers.

## Success criteria

### Local acceptance

- A fresh install passes `npm ci --ignore-scripts`.
- `npm run verify` passes formatting checks, unit/integration tests, build, browser tests, package dry-run, and a high-severity production dependency audit.
- `npm run sample` creates a non-empty SVG and JSON from the bundled passage.
- Repeating the same command produces byte-identical files.
- The browser demo renders the sample without console or page errors and both downloads work.

### Publication acceptance

- A public GitHub repository exists under the authenticated owner.
- The default branch contains only the intended project history and CI is green.
- GitHub Pages serves the working demo.
- Tag `v0.1.0` and a GitHub Release contain the packaged tarball and example artifacts.
- The repository description, topics, license, screenshots, and bilingual README are present.
- Only after those gates pass, a Gmail message is sent to the user's own mailbox with the repository, demo, release, and acceptance commands.

## Failure policy

Each failed gate is fixed at its cause and rerun narrowly first. The complete `npm run verify` gate is rerun once after all narrow fixes. Publication and email are blocked while any required gate is red.
