# QA report — October 13, 2026

The complete website was built and exercised locally. The implemented pages and local test suites pass after fixes. **Live Gemini generation, actual inbox delivery and Namecheap/Apache operation remain owner-side deployment checks.** No production credential was supplied and no real email was sent.

## Executed checks

| Area | Actual result | Evidence |
|---|---|---|
| Static source | **924 checks, 0 failures** | `qa/static-results.json`, `tools/qa_static.py` |
| Routes/layout | **15 pages × 10 widths = 150 checks**, HTTP 200, no horizontal overflow or broken images | `qa/browser-results.json` |
| Accessibility | **0 automated axe violations** on 15 pages, open assistant and open project brief, WCAG 2 A/AA, 2.1 A/AA and 2.2 A/AA rule tags | Browser report, axe-core 4.10.3 |
| Browser interactions | **18 grouped flows passed** | Browser report and script |
| Resilience/keyboard | **8 additional checks passed** | `qa/resilience-results.json` |
| Final interaction checks | **3 checks passed**: scroll-to-latest, brief accessibility and duplicate brief submission | `qa/final-interaction-results.json` |
| PHP API | **36 checks passed** | `qa/api-results.json`, `tools/qa_api.py` |
| Syntax/data | Four PHP files linted; both application JS files syntax-checked; JSON/JSON-LD/manifest/XML parsed | CLI results and static suite |
| Public cleanup | No prohibited old identity/project strings in public contents or filenames; original logo SHA-256 preserved; no configured Gemini secret file | Static suite |
| Release archives | Root structure, CRC, source-file equality, private-file exclusions and SHA-256 checks performed by packager | Delivered `package-verification.json`, `SHA256SUMS.txt` |

Viewports: **320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920 px**. Assistant additionally checked at 768×400 landscape. Browser automation used Chromium and Playwright 1.62.1. PHP was 8.4.26. Visual review covered desktop/mobile layouts and the assistant. Screenshots are in the source archive's `qa/` folder.

The static suite checks links, anchors, local assets, image dimensions/alt attributes, unique IDs, one H1, metadata/canonicals, exact leadership schema, source-scoped metrics, equal browser/server knowledge and sitemap count. It uses Python's HTML parser for structural checks; a full external HTML standards validator was not run. Accessibility automation and keyboard smoke tests do not constitute a complete manual screen-reader or conformance audit. Safari/iOS and Firefox were not independently exercised.

## Interaction and failure coverage

Contact: service/case CTA prefill, empty/invalid input, consent, mocked EmailJS acceptance and separate auto-reply, mocked failure preserving entered text. No provider inbox claim is made.

Assistant: open/close/Escape, focus return and Tab/Shift+Tab loop, Enter/Shift+Enter, empty input, 4,000-character limit, five rapid submissions producing one request, company leadership/work/metrics/research/pricing grounding, malicious model text rendered inert, real no-key 503 recovery, simulated 429, reload restoration and separate sessions, reviewed transcript/explicit consent, reset confirmation/cancellation, actual disabled-mail 502, responsive bounds and reduced motion. Offline mode preserves messages. A stalled request releases controls after the 32-second timeout, verified with an accelerated browser clock.

PHP: rejected methods, unsupported content type, hostile Origin, malformed/oversized JSON, invalid field/history types, scoped factual answers and leadership prompt override, missing-key failure, strict consent (boolean true only), missing transcript, Reply-To injection, honeypot, actual `mail()` acceptance **through a local synthetic capture transport**, fixed recipient/Reply-To/body inspection, locked rate limiting/Retry-After and spoofed forwarded-IP resistance. Private paths were tested through the development router, not Apache.

There were no JavaScript page exceptions or unexpected browsing failures in the automated pass. The browser report contains expected console network errors from deliberate **500, 503, 429 and 502** failure tests. These were generated to verify recovery and are not concealed as a completely empty console log.

## Measured local performance

Lighthouse **12.8.2**, headless Chromium, local PHP server, default simulated mobile profile and desktop preset, homepage. These measurements are laboratory results, not production field/Core Web Vitals data.

| Metric | Mobile | Desktop |
|---|---:|---:|
| Performance | **99** | **100** |
| Accessibility | **100** | **100** |
| Best practices | **100** | **100** |
| SEO | **100** | **100** |
| Largest Contentful Paint | **2.1 s** | **0.4 s** |
| First Contentful Paint | **1.2 s** | **0.4 s** |
| Total Blocking Time | **0 ms** | **0 ms** |
| Cumulative Layout Shift | **0** | **0** |

Reports: `qa/lighthouse-mobile.json` and `qa/lighthouse-desktop.json`. Accessible-name mismatch audit passes after remediation. No field INP result is claimed. Development PHP does not apply Apache compression/cache rules; confirm their behavior on Namecheap. Production latency, hosting load and third-party service behavior can change scores.

## Findings corrected

- Replaced arrow glyphs that rendered as missing characters with inline SVG.
- Removed card ARIA labels that hid their visible link text; aligned chat launcher accessible name with its visible label.
- Added explicit modal keyboard wrapping after the additional resilience test exposed focus leaving the dialog.
- Separated contact/admin and auto-reply throttle IDs; preserved independently truthful acceptance/error states.
- Validated malformed history/field/consent types and maintained source-scoped factual responses.
- Disclosed EmailJS's local request timestamp and removed unsupported attachment/office/legacy claims.

## Deferred external verification

1. **Gemini:** endpoint and real request implementation exist; no credential was available for successful provider generation. Model availability, response quality, quota and free-tier/billing status must be checked with the owner's project. Attempts to read provider documentation/list models in this environment returned 403, not a successful model validation.
2. **EmailJS:** existing identifiers preserved; success/failure transport responses were mocked. Account connectivity, template settings and actual delivery remain unverified.
3. **PHP mail:** synthetic local capture acceptance and disabled-transport failure passed. Namecheap sender policy, SPF/DKIM, routing, spam treatment and inbox receipt remain unverified.
4. **Apache/Namecheap:** no Apache runtime was available here. Redirects, real private-file denials, caching, compression, SSL and host-specific directives need the deployment checks in `DEPLOYMENT.md`.
5. **Business content:** PDF metrics are not independently verified. Owner should confirm evidence and publishing rights, current contact ownership and legal-policy suitability as documented in `CONTENT_VERIFICATION.md`.

No deployment, live-site change, search submission, repository push or external message was performed.
