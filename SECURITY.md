# Security policy

## Supported versions

| Version | Supported |
| --- | --- |
| 0.1.x | Yes |

## Reporting a vulnerability

Please use the repository's [private security advisory form](https://github.com/KanadeK/prose-topo/security/advisories/new). Do not open a public issue for an undisclosed vulnerability.

Include the affected input or option, observed output, environment, and a minimal reproduction. The maintainer will acknowledge a complete report within seven days and will coordinate disclosure after a fix is available.

## Security boundary

ProseTopo has no backend, credentials, accounts, database, analytics, or network integration. Its relevant boundaries are untrusted CLI/browser text, generated SVG/JSON, bounded computation, and explicit filesystem destinations. See [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md).
