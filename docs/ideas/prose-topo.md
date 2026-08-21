# ProseTopo — idea brief

## One sentence

Turn prose into deterministic, printable topographic SVG maps where word occurrences form peaks, repeated words form ranges, sentence boundaries form passes, and paragraphs form islands.

## Who it is for

- Writers and educators who want a visual artifact from a passage without uploading the text.
- Generative-art makers who need deterministic, editable SVG rather than a screenshot.
- Developers who want a small, inspectable text-to-geometry example.

## Why this direction

Most adjacent projects either generate contours from noise, project a large corpus into a landscape, or turn word counts into a single path. ProseTopo instead maps one passage to a traceable scalar field and exposes both the SVG and the word-to-peak legend.

## Non-negotiable properties

1. The same normalized input and options produce byte-identical output.
2. Every visible peak can be traced to a token occurrence in JSON.
3. English, Chinese, and mixed-script prose are segmented without whitespace assumptions.
4. The CLI and browser use the same core generator.
5. Text never leaves the local process or browser tab.

## Deliberate tradeoff

This is a creative tool, not a high-frequency operational painkiller. Its strength is an immediately legible visual result, a distinctive shareable demo, and an algorithm that remains small enough to understand.
