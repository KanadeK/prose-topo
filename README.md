# ProseTopo

[![CI](https://github.com/KanadeK/prose-topo/actions/workflows/ci.yml/badge.svg)](https://github.com/KanadeK/prose-topo/actions/workflows/ci.yml)
[![Pages](https://github.com/KanadeK/prose-topo/actions/workflows/pages.yml/badge.svg)](https://kanadek.github.io/prose-topo/)
[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

**Turn prose into deterministic, traceable topographic SVG maps.** Words become peaks, repeated words rise higher, sentence structure sets their paths, and paragraphs form islands.

[Live demo](https://kanadek.github.io/prose-topo/) · [中文说明](README.zh-CN.md) · [Example SVG](examples/generated/prose-topo-sample.svg) · [JSON legend](examples/generated/prose-topo-sample.json)

![The running ProseTopo browser studio with a bilingual passage and generated contour map](docs/images/prose-topo-demo.png)

## Why it is different

ProseTopo is not a word-cloud skin or a noise generator with a text box. It builds a bounded scalar field from Unicode word occurrences, extracts real contour geometry with marching squares, and returns a JSON record for every peak. The same normalized text and options produce byte-identical SVG and JSON.

- **Traceable:** every point records its source word, frequency, paragraph, sentence, coordinates, amplitude, and spread.
- **Local:** the CLI and static demo make no network request with your text.
- **Editable:** output is standalone SVG, not a canvas screenshot.
- **Unicode-aware:** `Intl.Segmenter` handles English, Chinese, and mixed-script prose without assuming spaces.
- **Shared core:** CLI and browser import the same zero-runtime-dependency generator.

See [the differentiation research](docs/RESEARCH.md) for adjacent projects and rejected ideas. ProseTopo makes no claim that terrain reveals literary meaning; it is transparent generative art.

## Try it

The fastest route is the [browser demo](https://kanadek.github.io/prose-topo/). It runs entirely in the tab.

From source:

```bash
git clone https://github.com/KanadeK/prose-topo.git
cd prose-topo
npm ci --ignore-scripts
npm run build
node dist/cli.js sample examples/generated
```

Render your own UTF-8 file:

```bash
node dist/cli.js render passage.txt \
  --output map.svg \
  --legend map.json \
  --theme atlas \
  --levels 9 \
  --title "My passage"
```

The packaged CLI is also attached to each GitHub Release. It is not presented as an npm-registry publication.

```bash
npm install --global https://github.com/KanadeK/prose-topo/releases/download/v0.1.0/prose-topo-0.1.0.tgz
prose-topo --help
```

## Library API

```js
import { generateProseTopo } from "prose-topo";

const { svg, legend } = generateProseTopo(
  "River river meets the mountain. 山回应河流。",
  { theme: "ink", levels: 7, title: "Confluence" },
);
```

The public contract is documented in [docs/API.md](docs/API.md). Supported options are:

| Option | Default | Range |
| --- | --- | --- |
| `width` | `1200` | 480–2400 integer |
| `height` | `800` | 360–1800 integer |
| `levels` | `9` | 3–18 integer |
| `theme` | `atlas` | `atlas`, `ink`, `night` |
| `title` | `ProseTopo` | 1–160 Unicode code points |

Input is limited to 100,000 Unicode code points. Expected boundary failures throw `InputError`; the CLI reports them without a stack and exits 2. Unexpected failures surface normally.

## How the terrain is made

1. Locale-stable word and sentence segmentation preserves original spelling while counting case-folded keys.
2. Paragraph centers follow a deterministic golden-angle layout; sentences and tokens form bounded arcs around them.
3. Each word occurrence contributes a Gaussian peak. Frequency raises its amplitude.
4. A capped scalar grid keeps work bounded; marching squares extracts 3–18 elevations.
5. One model renders both accessible SVG and the traceable JSON legend.

Read [the architecture](docs/ARCHITECTURE.md), [threat model](docs/THREAT_MODEL.md), and [official references](docs/REFERENCES.md) for details.

## Verify the release

Requirements: Node.js 22 or 24 and a supported Chromium runtime.

```bash
npm ci --ignore-scripts
npx playwright install chromium
npm run verify
```

`npm run verify` checks repository formatting and syntax, runs 12 Node tests and 5 real-browser tests, rebuilds the demo, regenerates the bilingual example, performs an npm package dry-run, and audits production dependencies at high severity.

Individual gates:

```bash
npm run lint
npm test
npm run test:e2e
npm run sample
npm run package:check
npm run audit:prod
```

If a gate fails, follow the narrow repair flow in [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) before rerunning the complete gate once.

## Project boundaries

The v0.1 release deliberately excludes semantic embeddings, sentiment claims, raster export, 3D terrain, cloud storage, accounts, telemetry, and a drag-to-edit canvas. These are not hidden placeholders.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md) for the test-first workflow and [SECURITY.md](SECURITY.md) for private vulnerability reporting. The project is released under the [MITNC-1.0](LICENSE).
