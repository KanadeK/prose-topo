# Architecture

```mermaid
flowchart LR
    T[Untrusted UTF-8 text] --> B[Boundary validation]
    B --> S[Unicode segmentation]
    S --> L[Deterministic peak layout]
    L --> F[Scalar field]
    F --> C[Marching squares]
    C --> M[Inspectable model]
    M --> V[Accessible SVG]
    M --> J[JSON legend]
    CLI[CLI adapter] --> B
    WEB[Browser adapter] --> B
```

## Layers

1. **Core (`src/core/`)** — pure functions for segmentation, layout, scalar-field construction, contours, and SVG. It performs no filesystem, DOM, or network I/O.
2. **CLI (`src/cli.js`)** — argument parsing and UTF-8 file I/O. It translates `InputError` into exit code 2 and lets unexpected failures surface.
3. **Static demo (`site/`)** — DOM bindings, local downloads, and presentation. It imports the built browser module and never sends the passage anywhere.

## Geometry model

- Paragraph centers are placed on a deterministic golden-angle spiral around the canvas center.
- Sentences occupy arcs around their paragraph center.
- Tokens occupy stable positions along each sentence arc, with hash-derived bounded jitter to avoid mechanical alignment.
- Every token adds a Gaussian peak. Repeated normalized tokens gain amplitude, so recurring words form visually stronger ranges.
- A modest paragraph envelope connects nearby peaks without erasing token identity.
- Marching squares samples the scalar grid at evenly spaced elevations. Ambiguous cells use the cell-center value, making the choice deterministic.

## Reproducibility

No system time, random source, locale default, filesystem order, or floating-point serialization shortcut may influence output. Numeric SVG and JSON values are rounded by the renderer to stable precision.

## Dependency policy

Production uses the JavaScript standard library only. Playwright is a development dependency solely for real-browser acceptance. This keeps the CLI install small and the privacy claim inspectable.
