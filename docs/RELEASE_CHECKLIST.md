# v0.1.0 release checklist

## Local gate

- [x] `npm ci --ignore-scripts`
- [x] `npx playwright install chromium`
- [x] `npm run verify`
- [x] `git diff --check`
- [x] `git status --short` is empty
- [x] `git shortlog -sne HEAD` contains only intended contributors

## Public gate

- [ ] Repository is public with description, website, topics, and MIT license
- [ ] `main` is the default branch
- [ ] CI is green on Node 22/24 and Chromium
- [ ] Pages workflow is green and the demo responds successfully
- [ ] `v0.1.0` tag points to the reviewed `main` commit
- [ ] Release contains the tarball, example SVG, and example JSON
- [ ] README badges and public links resolve

## Notification gate

- [ ] Gmail is sent only after every public item above is confirmed
