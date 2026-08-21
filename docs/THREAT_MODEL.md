# Threat model

## Assets

- The confidentiality of text supplied by the user.
- The integrity of generated SVG/JSON.
- Browser-tab and CLI availability while processing bounded input.

## Trust boundaries

- CLI arguments and input files are untrusted external input.
- Browser textarea content is untrusted external input.
- The core model is trusted after public-boundary validation.
- The application has no service, account, secret, database, or external API.

## Threats and controls

| Threat | Control | Verification |
| --- | --- | --- |
| Script/XML injection through title or prose | XML-escape every user-derived SVG text value; assign browser text with DOM text APIs | Unit test hostile strings; browser test confirms no dialog or injected node |
| Resource exhaustion from huge text or geometry options | Enforce the specification's input, canvas, contour, and grid bounds at public boundaries | Boundary unit tests |
| Accidental disclosure | No fetch, analytics, storage, remote fonts, or third-party runtime dependencies | Static source review and browser request assertion |
| Path confusion in CLI output | Treat paths as explicit user destinations; do not invent or recursively remove directories | CLI integration tests |

## Accepted risks

- The generated SVG contains selected source words by design. Users must not publish a map when the source itself is confidential.
- Different SVG viewers may substitute fonts. Geometry and text content remain deterministic; rendered glyph metrics are not guaranteed identical.
