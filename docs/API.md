# Public API contract

The package is ECMAScript modules and requires Node.js 22 or a modern browser with `Intl.Segmenter`.

```js
import {
  InputError,
  analyzeText,
  renderSvg,
  generateProseTopo,
} from "prose-topo";
```

## `generateProseTopo(text, options?)`

The convenience entry point. Returns:

```js
{
  svg: "<svg ...>",
  legend: {
    version: 1,
    title: "...",
    options: { width, height, levels, theme },
    summary: { paragraphs, sentences, tokens, uniqueTokens },
    levels: [/* numeric elevations */],
    tokens: [/* traceable token occurrences */]
  }
}
```

Supported options:

```js
{
  width: 1200,
  height: 800,
  levels: 9,
  theme: "atlas", // "atlas" | "ink" | "night"
  title: "ProseTopo"
}
```

The function validates the public boundary and throws `InputError` for invalid text or options. It is deterministic and performs no I/O.

## `analyzeText(text, options?)`

Returns the intermediate model used to create both outputs. It is public so callers can inspect token positions and contour polylines without parsing SVG.

## `renderSvg(model)`

Renders a model returned by `analyzeText`. It trusts that internal model and does not repeat public input validation.

## Stability

The three functions, `InputError`, and the JSON legend fields documented above are the v0.x public surface. Internal geometry modules are not exported.
