# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [5.0.6](https://github.com/d-zero-dev/tools/compare/%40d-zero%2Fbeholder%405.0.5...%40d-zero%2Fbeholder%405.0.6) (2027-01-01)

**Note:** Version bump only for package @d-zero/beholder





## [5.0.5](https://github.com/d-zero-dev/tools/compare/%40d-zero%2Fbeholder%405.0.4...%40d-zero%2Fbeholder%405.0.5) (2026-12-24)

### Bug Fixes

* **deps:** update dependency puppeteer to v25.19.0 ([52fc86e](https://github.com/d-zero-dev/tools/commit/52fc86eea62a4b3954f3369f2a874f668c0b6205))
* **deps:** update dependency puppeteer to v26 ([0489779](https://github.com/d-zero-dev/tools/commit/0489779332241dc4f46b512e9a9f07d9e3d7fc95))
* **deps:** update dependency puppeteer to v26.1.0 ([9bba9bd](https://github.com/d-zero-dev/tools/commit/9bba9bd086a703e2b5242729c4c666bcc61ab877))
* **deps:** update dependency puppeteer to v26.2.0 ([c2ceab6](https://github.com/d-zero-dev/tools/commit/c2ceab6f8e7d8b47203eedc10bfd654cdc385453))
* **deps:** update dependency puppeteer to v26.3.0 ([980d14e](https://github.com/d-zero-dev/tools/commit/980d14e7617a582acd37ebbb694ff8bfcca4744f))
* **deps:** update dependency simple-wappalyzer to v1.1.111 ([7b50eed](https://github.com/d-zero-dev/tools/commit/7b50eed30dc3c29cdd5f4f3f1525a3f678c23190))
* **deps:** update dependency simple-wappalyzer to v2 ([ec4349e](https://github.com/d-zero-dev/tools/commit/ec4349e38b742482130197e39195e8740b8f12b2))


## [5.0.4](https://github.com/d-zero-dev/tools/compare/%40d-zero%2Fbeholder%405.0.3...%40d-zero%2Fbeholder%405.0.4) (2026-12-07)

### Bug Fixes

* **beholder:** ignore third-party network resets when scraping ([f9ba826](https://github.com/d-zero-dev/tools/commit/f9ba826d31af416ec68a04fab3bd4cfda73cccce))


## [5.0.3](https://github.com/d-zero-dev/tools/compare/%40d-zero%2Fbeholder%405.0.2...%40d-zero%2Fbeholder%405.0.3) (2026-11-13)

### Bug Fixes

- **beholder:** wait for network idle before HTML snapshot ([e0d1fe5](https://github.com/d-zero-dev/tools/commit/e0d1fe5854bd5c39e30232d0fd92147878473f5b))

## [5.0.2](https://github.com/d-zero-dev/tools/compare/%40d-zero%2Fbeholder%405.0.1...%40d-zero%2Fbeholder%405.0.2) (2026-11-11)

**Note:** Version bump only for package @d-zero/beholder

## [5.0.1](https://github.com/d-zero-dev/tools/compare/%40d-zero%2Fbeholder%405.0.0...%40d-zero%2Fbeholder%405.0.1) (2026-10-28)

### Bug Fixes

- **beholder:** update puppeteer and simple-wappalyzer for security advisories ([424ddb3](https://github.com/d-zero-dev/tools/commit/424ddb357e3ee5ce2799a3cde7ca2b6970402a1b))

# [5.0.0](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@4.2.3...@d-zero/beholder@5.0.0) (2026-09-10)

- feat(beholder)!: report per-viewport image-scan outcome in PageData ([1e69228](https://github.com/d-zero-dev/tools/commit/1e692285f1ef3e0a8a89db695d635c7a2f88ba7c))

### BREAKING CHANGES

- PageData.imageScan is a new required field ({ desktop,
  mobile }: ImageScanCode | null per viewport), following the same
  precedent as the 4.0.0 addition of mainContents/scrollHeight. Anyone
  constructing a PageData object directly (rather than only reading
  scrapeStart()'s result) must add this field.

Scraper#fetchImages now classifies each device preset's outcome via the
new IMAGE_SCAN_CODE vocabulary (0=ok, 1=degraded, 2=nav-unsettled,
3=frame-lost, 4=scroll-height-exceeded, 255=unknown) instead of only
emitting a free-text changePhase message: success records ok/degraded
based on @d-zero/puppeteer-page-scan's new settled result, a
scrollHeight-limit skip records scroll-height-exceeded, and a caught
exception is classified by the new classifyImageScanError (reusing
puppeteer-scroll's isTransientFrameError, plus "Not attached to an
active page"/"Target closed" for reload/goto-specific failures).

#fetchImages opts into @d-zero/puppeteer-page-scan's new
continueOnDegradedNetwork so a page whose network never settles still
yields images (flagged degraded) instead of losing that viewport
outright.

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>

## [4.2.3](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@4.2.2...@d-zero/beholder@4.2.3) (2026-08-14)

### Bug Fixes

- **beholder:** dispose anchor ElementHandles via AsyncDisposableStack ([c47a97b](https://github.com/d-zero-dev/tools/commit/c47a97b75af919c1dec634526146f2726b1be1e6))

## [4.2.2](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@4.2.1...@d-zero/beholder@4.2.2) (2026-08-11)

**Note:** Version bump only for package @d-zero/beholder

## [4.2.1](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@4.2.0...@d-zero/beholder@4.2.1) (2026-08-09)

**Note:** Version bump only for package @d-zero/beholder

# [4.2.0](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@4.1.1...@d-zero/beholder@4.2.0) (2026-08-04)

### Bug Fixes

- **beholder:** resolve main-content selectors by priority, not DOM order ([7f715df](https://github.com/d-zero-dev/tools/commit/7f715df4b5f9aeb608bb0a0c0c45f1b1e4d87736))

### Features

- **beholder:** export main-content selector lists as shared constants ([5dae5c5](https://github.com/d-zero-dev/tools/commit/5dae5c51ec6b0a0ea08706dadbbce85efe35ac69))

## [4.1.1](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@4.1.0...@d-zero/beholder@4.1.1) (2026-07-29)

**Note:** Version bump only for package @d-zero/beholder

# [4.1.0](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@4.0.0...@d-zero/beholder@4.1.0) (2026-07-22)

### Features

- **beholder:** capture console messages and page errors ([f271bbb](https://github.com/d-zero-dev/tools/commit/f271bbb033f8cc6ccb21a3c2981d1c27b684e551))

# [4.0.0](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@3.1.6...@d-zero/beholder@4.0.0) (2026-07-21)

- feat(beholder)!: enrich PageData with mainContents metrics and scrollHeight ([8a0fc72](https://github.com/d-zero-dev/tools/commit/8a0fc72412295a92850b2c2fa2fa8cd8145eb5f6))

### BREAKING CHANGES

- PageData now requires mainContents and scrollHeight fields.

Co-authored-by: Cursor <cursoragent@cursor.com>

## [3.1.6](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@3.1.5...@d-zero/beholder@3.1.6) (2026-07-14)

**Note:** Version bump only for package @d-zero/beholder

## [3.1.5](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@3.1.4...@d-zero/beholder@3.1.5) (2026-07-09)

**Note:** Version bump only for package @d-zero/beholder

## [3.1.4](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@3.1.3...@d-zero/beholder@3.1.4) (2026-07-02)

### Bug Fixes

- **beholder:** update puppeteer to 25.2.1 and adjust internal API tripwire test ([9b0c5a9](https://github.com/d-zero-dev/tools/commit/9b0c5a9695042f151b966eb9a766ef7db0b69e45))

## [3.1.3](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@3.1.2...@d-zero/beholder@3.1.3) (2026-07-01)

**Note:** Version bump only for package @d-zero/beholder

## [3.1.2](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@3.1.1...@d-zero/beholder@3.1.2) (2026-06-18)

**Note:** Version bump only for package @d-zero/beholder

## [3.1.1](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@3.1.0...@d-zero/beholder@3.1.1) (2026-06-18)

### Bug Fixes

- **beholder:** extend #fetchData retryable timeout to 25 min to enclose #fetchImages ([3bcf8d2](https://github.com/d-zero-dev/tools/commit/3bcf8d28b51e213515d88ed1cecb392d1229c03c))
- **beholder:** guard #fetchImages against scrollHeight runaway and detached frame races ([5b5347f](https://github.com/d-zero-dev/tools/commit/5b5347f4ca3888fd030d71cea1c6781cbae784d0))

# [3.1.0](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@3.0.0...@d-zero/beholder@3.1.0) (2026-06-17)

### Features

- **beholder:** expose extractMetaFromDocument for jsdom-backed meta extraction ([a56e21c](https://github.com/d-zero-dev/tools/commit/a56e21c17dcc1e542595a596074c5d8e659c1168))

# [3.0.0](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@2.1.6...@d-zero/beholder@3.0.0) (2026-06-16)

### Bug Fixes

- **beholder:** warn loudly and tripwire-test puppeteer Page.\_client() coverage ([97a07ea](https://github.com/d-zero-dev/tools/commit/97a07ea273e90d50bfede1d68f594ddee9c33268))

- feat(beholder)!: expand meta extraction with frontmatter-keys schema and Wappalyzer tag detection ([6ee7861](https://github.com/d-zero-dev/tools/commit/6ee78617aac3fe3d5c022ccfd0df265de0c5310b))

### Features

- **beholder:** rewrite getAnchorList with single AX tree + parallel describeNode ([#876](https://github.com/d-zero-dev/tools/issues/876)) ([7e5b089](https://github.com/d-zero-dev/tools/commit/7e5b089695bd1e605d63c6faef2e8bf927bd861f))

### BREAKING CHANGES

- `Meta` is restructured from flat keys (`noindex`, `canonical`,
  `'og:type'`, `'twitter:card'`, ...) into a nested shape backed by
  `frontmatter-keys.md`. New required fields: `title`, `jsonLd`,
  `speculationRules`, `originTrial`, `tags`, `others`. `getMeta(page)` now takes
  a context object `getMeta(page, { url, html?, statusCode?, headers? }, timeout?)`.
  Old top-level shortcuts (`canonical`, `alternate`, `noindex`, `nofollow`,
  `noarchive`, `'og:*'`, `'twitter:card'`) are removed; values move to
  `meta.link.canonical`, `meta.robots.*`, `meta.og.*`, `meta.twitter.*` etc.

Changes:

- New `src/meta/` module: `types.ts`, `keys.ts`, `parsers.ts`, `classify.ts`,
  `id-extractors.ts`, `tag-detection.ts`, plus ambient `simple-wappalyzer.d.ts`
- Browser-side `collectHead()` serializes every `<meta>`, `<link>`, structured-data
  `<script>`, `<base>`, `<iframe>` plus a curated set of `window` globals into
  `RawHeadEntry[]`; Node-side `classify()` maps these to typed Meta fields
- `simple-wappalyzer` (MIT) added as a dependency for technology detection;
  detected providers run through `id-extractors.ts` for real ID extraction
  (GA4, GTM, UA, FB Pixel, Hotjar, Clarity, ...)
- Unknown markup is preserved under `Meta.others` (meta/property/httpEquiv/
  itemprop/link/script/iframe buckets) so nothing is silently dropped
- Tests: parsers/classify/id-extractors/tag-detection units + getMeta
  error/timeout fallback

## [2.1.6](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@2.1.5...@d-zero/beholder@2.1.6) (2026-06-15)

### Bug Fixes

- **beholder:** prevent getMeta from hanging on unresponsive pages ([f55bb26](https://github.com/d-zero-dev/tools/commit/f55bb261c1868b40709cbae6aa17d273c5516e74)), closes [#874](https://github.com/d-zero-dev/tools/issues/874)

## [2.1.5](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@2.1.4...@d-zero/beholder@2.1.5) (2026-05-27)

**Note:** Version bump only for package @d-zero/beholder

## [2.1.4](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@2.1.4-alpha.2...@d-zero/beholder@2.1.4) (2026-04-08)

**Note:** Version bump only for package @d-zero/beholder

## [2.1.4-alpha.2](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@2.1.4-alpha.1...@d-zero/beholder@2.1.4-alpha.2) (2026-04-08)

**Note:** Version bump only for package @d-zero/beholder

## [2.1.4-alpha.1](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@2.1.4-alpha.0...@d-zero/beholder@2.1.4-alpha.1) (2026-04-08)

**Note:** Version bump only for package @d-zero/beholder

## [2.1.4-alpha.0](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@2.1.3...@d-zero/beholder@2.1.4-alpha.0) (2026-04-08)

**Note:** Version bump only for package @d-zero/beholder

## [2.1.3](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@2.1.2...@d-zero/beholder@2.1.3) (2026-04-01)

**Note:** Version bump only for package @d-zero/beholder

## [2.1.2](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@2.1.1...@d-zero/beholder@2.1.2) (2026-03-30)

**Note:** Version bump only for package @d-zero/beholder

## [2.1.1](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@2.1.0...@d-zero/beholder@2.1.1) (2026-03-30)

### Bug Fixes

- **beholder:** isolate per-device image extraction to prevent total failure ([f9e4dbc](https://github.com/d-zero-dev/tools/commit/f9e4dbc613ea92d85e178131a67ecb5c8af96e30))

# [2.1.0](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@2.0.1...@d-zero/beholder@2.1.0) (2026-03-24)

### Features

- **beholder:** track requestfailed events and retry on network disconnection ([5d167e3](https://github.com/d-zero-dev/tools/commit/5d167e3417dc3a458bb1dd64691960db9f91d734)), closes [#864](https://github.com/d-zero-dev/tools/issues/864)

## [2.0.1](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@2.0.0...@d-zero/beholder@2.0.1) (2026-03-11)

**Note:** Version bump only for package @d-zero/beholder

# [2.0.0](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.29...@d-zero/beholder@2.0.0) (2026-02-26)

- feat(beholder)!: replace SubProcessRunner with in-process Scraper ([eaf2768](https://github.com/d-zero-dev/tools/commit/eaf276898d96dccf6b504b22b7c8f0234162e82e))

### BREAKING CHANGES

- SubProcessRunner and related event types are removed.
  Use the new Scraper class with scrapeStart(page, url) instead.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>

## [0.1.29](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.28...@d-zero/beholder@0.1.29) (2026-02-24)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.28](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.27...@d-zero/beholder@0.1.28) (2026-02-14)

### Bug Fixes

- **beholder:** fix port bug, remove HEAD body, and integrate beforePageScan ([ad87860](https://github.com/d-zero-dev/tools/commit/ad87860df10737993f8cb7428c7424b101536d8f))

## [0.1.27](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.26...@d-zero/beholder@0.1.27) (2026-02-12)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.26](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.25...@d-zero/beholder@0.1.26) (2026-02-06)

### Bug Fixes

- **beholder:** fix exports path from lib to dist in package.json ([eb348f1](https://github.com/d-zero-dev/tools/commit/eb348f1842be219d1a6dd3b0a107328484b6bf1f))

## [0.1.25](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.24...@d-zero/beholder@0.1.25) (2026-01-23)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.24](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.23...@d-zero/beholder@0.1.24) (2026-01-07)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.23](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.22...@d-zero/beholder@0.1.23) (2025-12-12)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.22](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.21...@d-zero/beholder@0.1.22) (2025-11-25)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.21](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.20...@d-zero/beholder@0.1.21) (2025-11-21)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.20](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.19...@d-zero/beholder@0.1.20) (2025-11-20)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.19](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.18...@d-zero/beholder@0.1.19) (2025-10-31)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.18](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.17...@d-zero/beholder@0.1.18) (2025-10-30)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.17](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.16...@d-zero/beholder@0.1.17) (2025-10-30)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.16](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.15...@d-zero/beholder@0.1.16) (2025-10-29)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.15](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.14...@d-zero/beholder@0.1.15) (2025-10-28)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.14](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.13...@d-zero/beholder@0.1.14) (2025-10-15)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.13](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.12...@d-zero/beholder@0.1.13) (2025-10-15)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.12](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.11...@d-zero/beholder@0.1.12) (2025-10-03)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.11](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.10...@d-zero/beholder@0.1.11) (2025-09-02)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.10](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.9...@d-zero/beholder@0.1.10) (2025-09-01)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.9](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.8...@d-zero/beholder@0.1.9) (2025-07-08)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.8](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.7...@d-zero/beholder@0.1.8) (2025-06-25)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.7](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.6...@d-zero/beholder@0.1.7) (2025-06-18)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.6](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.5...@d-zero/beholder@0.1.6) (2025-05-20)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.5](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.3...@d-zero/beholder@0.1.5) (2025-03-05)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.4](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.3...@d-zero/beholder@0.1.4) (2024-10-30)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.3](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.2...@d-zero/beholder@0.1.3) (2024-10-03)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.2](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.1...@d-zero/beholder@0.1.2) (2024-06-25)

**Note:** Version bump only for package @d-zero/beholder

## [0.1.1](https://github.com/d-zero-dev/tools/compare/@d-zero/beholder@0.1.0...@d-zero/beholder@0.1.1) (2024-06-13)

**Note:** Version bump only for package @d-zero/beholder

# 0.1.0 (2024-05-22)

### Features

- **beholder:** add `@d-zero/beholder` ([99b47c8](https://github.com/d-zero-dev/tools/commit/99b47c8693f6007f2a45dcfa66f4fd4ada42c5b2))
