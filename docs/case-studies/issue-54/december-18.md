# December 18 migration audit

[PR 55](https://github.com/konard/konard.github.io/pull/55) now includes the six commits through [main at 793dff9](https://github.com/konard/konard.github.io/commit/793dff9525a335ab1f27cda561528fe49a367c9d). The four December 16 reports shipped. **Full upstream coverage remains blocked.** The site still supplies parts of the geometry, trail drawing and editor interactions described below. Keep the PR unmerged.

## Requirements, decisions and evidence

[Issue 54](data/issue-54.json) had no child issues or comments. The [December 16 inventory](december.md) maps the [reuse](https://github.com/konard/konard.github.io/pull/55#issuecomment-6741627503), [visual parity](https://github.com/konard/konard.github.io/pull/55#issuecomment-7048299794) and [repository-wide verification](https://github.com/konard/konard.github.io/pull/55#issuecomment-7764138875) requests. The [new request](https://github.com/konard/konard.github.io/pull/55#issuecomment-7842010324) adds ergonomics, live previews and mobile support. [Feedback and upstream reports](data/dec18-feedback.json) preserve the texts. Review and inline comment lists were empty.

| Requirement | Solution and verification |
| --- | --- |
| Move common features to published UI packages and minimize host code | Retain the [published integrations](december.md#what-moved-to-the-framework). Replace local step correction, column allocation, the star clock and compatible fitted geometry with the new releases below. The [geometry follow-up](#geometry-follow-up) tests all eight placement choices. |
| Keep all features, defaults, old links, visuals and both languages | Merge `ad5c2e4` preserves main's ownership wording and CI change detection. Resolve the package conflicts with the updated Vite and UI dependency set. Tests compare all 608 defaults and rules, all 24 palette variants and the two 869-entry catalogs. The syntax audit checks 47 unchanged component trees and localized keys in five changed integrations. The [earlier editor schema and export audit](december.md) remains applicable. |
| Improve rough edges and make configuration easier on phones and larger devices | Search localized controls by name or stored key, jump into the correct tab, preview edits, collapse the phone preview, restore focus and enlarge touch targets. [Chromium](data/dec18-chromium-smoke.json), [Firefox](data/dec18-firefox-smoke.json) and [WebKit](data/dec18-webkit-smoke.json) exercise the production build. |
| Compare renderings and meet the 90% floor | Use the same frozen inputs on both revisions. Check each sample separately, then inspect the largest differences. See the [results](#rendering-comparison). |
| Report all observed failures, warnings and incorrect results while keeping a working migration draft | Preserve the exact solver curves where shared results differ. Record the dependency warning paths, local tooling mismatch and new reports below. The [earlier false collision and download investigations](december.md#ci-investigation) include regression tests and log lines. |
| Check every direct dependency, run automated checks and keep the work in this PR | Updated UI Components to 0.9.1, UI Animation to 0.3.0, Lucide React to 1.94.0 and Playwright to 1.66.1. The registry check returned no outdated direct dependencies, including development tools. npm audit reported zero known vulnerabilities. The [current CI checks](https://github.com/konard/konard.github.io/pull/55/checks) cover production, unit tests, real browsers and PDF exports. |
| Analyze alternatives and ensure all reusable features have upstream support | The [research archive](README.md) compares alternatives for each subsystem. The following sections explain the new decisions and give the tests that would allow removing each adapter. Reports alone leave the upstream requirement open. |

## Newly published behavior

- [Solver step bounds](https://github.com/link-foundation/ui/issues/314) shipped in [318](https://github.com/link-foundation/ui/pull/318). The solver respects each turn's origin and step. The regression in `solver-43.test.js` covers the narrow range that used to admit an off-grid endpoint. A second consumer snap could change the drawing after scoring, so it was removed.
- [Legacy geometry](https://github.com/link-foundation/ui/issues/315) shipped in [320](https://github.com/link-foundation/ui/pull/320). Shared legacy control availability and fitted circular paths now cover 2211, independent loop angles and the compatible cases below. Preview and exports share one SVG. The host still paints its captions and compensates for marker joins.
- [Column measurements](https://github.com/link-foundation/ui/issues/316) shipped in [321](https://github.com/link-foundation/ui/pull/321). Pass the site's measured heights to the shared column planner. Live DOM rebalancing would move a group to another column during an edit.
- [One backing store](https://github.com/link-foundation/ui/issues/317) shipped in [319](https://github.com/link-foundation/ui/pull/319). The two-layer probe now records one clear followed by both sprites. The shared clock, canvas sizing, blending and sprite drawing replace the former site loop. Switching a disabled layer on must build its sprites. Tests also cover keeping the same sprites during changes to brightness and motion.

## Remaining contracts and workarounds

1. In 0.9.0, [legacy layout and manual edits](https://github.com/link-foundation/ui/issues/322) needed the original solver. At `0201`, a one-degree manual turn removed the automatic 45° overlap bend. At −45°, the expected line is straight. At `0012&rotation=77`, the shared and historical renderers place the second loop on opposite sides. Five self-references use rows instead of the original centre-out hexagon. The provider also rounds fractional padding and angles. The [path log](data/dec18-network.jsonl) includes painted site endpoints, so small marker compensation differences are expected. The [separate unpainted comparison](data/dec18-curves.json) compares all control points against the geometry used by the solver before compensation. The probe enumerates every one- and two-link input and takes deterministic samples for larger inputs. Across 7,955 cases, 5,069 delegated paths agreed to within 1e-8 and 2,886 used the historical renderer. The latter count includes conservative exclusions, not just known mismatches. [Version 0.9.1 removes most restrictions](#geometry-follow-up).
2. [Per-star stretch](https://github.com/link-foundation/ui/issues/323). A single layer-wide factor shifts the centre and gives every star the same trail. For layers with trails the transform paints a centred rectangle scaled by depth, speed and heading on the shared canvas. A single per-star horizontal scale with a centred anchor would remove the special pass. The test switches the effect on and off and inspects three different sprites.
3. [Host editor controls](https://github.com/link-foundation/ui/issues/324). The published panel offers filtering and internal keyboard tabs. A jump list keeps the site previews, saved looks, and independent section resets visible while exposing fields from inactive tabs. Exposing these targets and a compact preview slot would let both React editors share the behavior with other UI consumers.
4. [Install dependencies](https://github.com/link-foundation/ui/issues/325). The [checks job](https://github.com/konard/konard.github.io/actions/runs/50310234931/job/155186554995) logged 35 OpenSSF project scores below 3 at lines 609–643. Annotations alone exposed only ten. The [full list](data/dec18-scorecard.json) records one short dependency path per warning. Four appear only under jsdom. Of the 31 in the production install tree, 20 paths go through localization tooling, ten through components and one through the inspector. Installation does not establish inclusion in a browser bundle. Separate runtime localization from extraction and lint tooling upstream. Keep the review threshold enabled and respect parent dependency ranges.

## Geometry follow-up

The [upstream change for 322](https://github.com/link-foundation/ui/pull/326) adds a host placement callback, preserves fractional imports and applies manual turns relative to the neutral overlap bend. Pass the original placement to the framework to keep the solver and exported drawing on exactly the same coordinates. Even the mathematically equivalent change from 270° to −90° flipped a loop in `01001323` because the outward projection was tied.

A saved order also exposed an error in the original site adapter. Open `/network/?code=1100&order=+2++1+&lang=en` and compare with `order=2+1`. Repeated spaces parsed as extra zero IDs. The provider discarded the order, putting the cyan loop on the left. The solver put it on the right. At `3f8c938` the browser returned unequal SVGs and the regression test measured a 60-unit shift. Read whitespace-delimited IDs the same way as the solver.

[Before](screenshots/order-before.png) · [After](screenshots/order-after.png)

An initial unguarded check of the merged sources found 298 mismatches among 12,805 configurations. Zero tension caused 286 of these. Deriving gap directions from a handle with zero length collapsed two endpoints into one. Twelve more reversed a lens. Additional boundary cases exposed inconsistent handling of near-parallel and antiparallel spans. [Report 330](https://github.com/link-foundation/ui/issues/330) gives the six reproductions, expected coordinates and proposed changes. The editor uses the solver for at-risk shapes so these differences do not reach exports.

The [0.9.1 raw provider measurements](data/dec18-network-091.jsonl) match the first eleven cases within 3e−14. The last six show the differences in report 330. The [expanded integration check](data/dec18-curves-091.json) compares all control points **and** the start, middle and end directions within 1e−8. It covers every one- and two-link input for small-graph profiles, plus deterministic samples spread over the full code range for larger graphs. It caps force layouts at five inputs per size. Of 24,885 cases, 19,284 ran through the provider and 5,601 through the compatibility path. The count of exclusions includes conservative guards. Applying this same adapter to 0.9.0 produced 5,390 mismatches. The released 0.9.1 produced zero. All 32 geometry tests passed, including repeated spaces and every placement option. Playwright MCP returned equal SVGs for the two URLs. The [browser test](../../../experiments/framework-migration/smoke.mjs) also requires a different result for `order=1+2`.

## Testing the proposed APIs

The [isolated check](../../../experiments/framework-migration/proposed-contracts.mjs) exercised the JavaScript changes of [327 at c20e0e8](https://github.com/link-foundation/ui/pull/327), [328 at ceb61a8](https://github.com/link-foundation/ui/pull/328) and [329 at f9dbb67](https://github.com/link-foundation/ui/pull/329) in a temporary copy of the packages. To repeat it, provide the absolute path of a UI packages directory containing those changes and installed dependencies in `UI_PACKAGES`, then run `node experiments/framework-migration/proposed-contracts.mjs`. The experiment loads the candidate sources independently of the lockfile.

- Both 869-entry catalogs parsed identically and all 1,738 lookups agreed with the site's runtime.
- A 10px sprite drawn with horizontal scales of 1 and 2.5 had left offsets of −5 and −12.5. The proposed scale is a multiplier, so the existing trail extension must be added to 1.
- The compact preview followed edits across a collapse and reopen. Leaving the stacked viewport removed it and returned keyboard focus to the original. The tab helper wrapped focus and left Tab alone. Search resolved `stars3.count` and `corner.buttonTlSize` by key and translated label in both languages.

These checks establish candidate behavior only. Production uses registry releases.

## Editor checks and research

At 390 × 844 open `/network/?code=112212&lang=en` and scroll to Line width. On main the bottom of the preview was over 7,000 pixels above the viewport. The compact copy appears after the figure leaves view, uses the export SVG as an image to avoid duplicate IDs, and disappears when the two-column layout returns. The test changes the slider, verifies the decoded preview changed, checks visibility in portrait and landscape, then collapses and reopens it.

[Before](screenshots/editor-before.png) · [After](screenshots/editor-after.png) · [Settings search](screenshots/settings-search.png)

On `/settings/`, type `stars3.count` and press Enter. The third layer opens and the slider receives focus. Left and Right wrap, Home and End reach the extremes. In the background preview, the hidden settings become inert and Escape returns focus to the opener. The checks include Russian at 320px and editing at 390, 640, 768 and 1280px.

A separate check of the actual search position found that sticky previews obscured two labels in landscape. At 640 × 320 on `1ea9650`, searching for `corner.buttonTlSize` placed Size at y=152 behind a sample ending at y=202. Line width landed at y=163 behind a preview ending at y=191. The initial test manually centered the slider, masking the defect. The new assertion checks both label and control immediately after Enter, before any manual scrolling. It failed on the old build. Reserving scroll space on the whole row moved the labels to y=224 and y=228 in Chromium. A short screen also limits the height of the corner sample and allows it to scroll. Chromium, Firefox and WebKit passed the updated checks.

[Network before](screenshots/landscape-network-before.png) · [Network after](screenshots/landscape-network-after.png) · [Settings before](screenshots/landscape-settings-before.png) · [Settings after](screenshots/landscape-settings-after.png)

- The [WAI-ARIA tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) describes a single tab stop with directional movement. Automatic selection fits the already-loaded local controls.
- [WCAG guidance on obscured focus](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) identifies sticky content as a risk. Scroll margins and a collapsible preview keep space for the active row. A second full-height preview would cover controls in landscape.
- [WCAG target sizing](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) describes 24 CSS pixels with exceptions. The new search input and preview action have a 44px minimum at the default font size. Touch sliders and tabs use at least 40px, checkboxes approximately 25px and reset buttons 36px. These focused checks do not certify every device or WCAG criterion.

## Rendering comparison

Compare the lockfile builds at `793dff9` and `9d436b8`. Each engine covers ten routes, three saved presets, light and dark themes and desktop and phone sizes. The captures freeze the clock, randomness, motion and external requests. The exact metric counts identical RGBA pixels including antialiasing. A separate pixelmatch count uses threshold 0.1. Titles and headings must agree and no new page errors or horizontal overflow are allowed.

| Engine | Identical frames | Overall exact | Lowest exact | Evidence |
| --- | ---: | ---: | ---: | --- |
| Chromium | 56/120 | 99.8832% | 95.0948% | [All samples](data/dec18-chromium-comparison.json) · [Before](screenshots/dec18-before-chromium-largest-change.png) · [After](screenshots/dec18-after-chromium-largest-change.png) |
| Firefox | 72/120 | 99.9239% | 97.8287% | [All samples](data/dec18-firefox-comparison.json) · [Before](screenshots/dec18-before-firefox-largest-change.png) · [After](screenshots/dec18-after-firefox-largest-change.png) |

The first Firefox pass revealed an unintended 16px gap above Notations. The empty sticky row was receiving the same grid gap as a full panel. The new smoke assertion failed with an offset of 16px at `9d436b8`. Apply spacing only between panels. All three engines passed the assertion and all 12 network captures each for Chromium and Firefox were refreshed at `a328ac1`. [Extra gap](screenshots/dock-gap-before.png) · [After correction](screenshots/dock-gap-after.png)

The largest remaining Firefox change was in the mobile Art navigation strip, rows 50–80. The largest Chromium change was confined to rows 577–843 of mobile settings. The tighter space between the preset heading and actions shifts the cards by a fraction of a pixel. The title, introduction and buttons remain visible. [Desktop settings before](screenshots/dec18-before-desktop-settings.png) and [after](screenshots/dec18-after-desktop-settings.png) accompany the [phone network before](screenshots/dec18-before-mobile-network.png) and [after](screenshots/dec18-after-mobile-network.png).

The local Firefox 159 binary timed out waiting for the Motion select on the PR and the footer on unchanged main when launched by Playwright 1.66.1, which expects Firefox revision 1589. Pairing installed revision 1572 with its matching cached Playwright 1.65.2 for both sides restored rendering without changing the app or test timeouts. CI uses the locked Playwright and its own matching browsers. The local headless Chromium captures logged a WebGL driver readback performance warning on both builds. npm also reported that the local script policy gives precedence to the project's `allowScripts` field. Neither environmental warning called for weakening project checks.

## CI history measurement

The [macOS WebKit editor job](https://github.com/konard/konard.github.io/actions/runs/50312635705/job/155195199905) at `0083bda` counted one history write during a drag. The full run log at lines 13528–13542 points to `experiments/issue-19-browser.mjs:83`. Line 14231 records the consequent skipped test job. The two superseded runs explicitly identify cancellation by a newer commit at lines 13717–13718 of [50310234931](https://github.com/konard/konard.github.io/actions/runs/50310234931) and 12860–12861 of [50311933180](https://github.com/konard/konard.github.io/actions/runs/50311933180).

The failed assertion logged only a count. The local reproduction traced the URL and the pointer state. Delaying the 400ms setup debounce to 750ms and dispatching pointerdown 420ms after clearing the counter reproduced the same failure. The write contained `sourceAngle=55&targetAngle=65&tension=0.7&bulge=65` and preceded pointerdown. The test had assumed 500ms was sufficient to flush the previous edit. It now waits for `bulge=65` in the URL, then measures all 120 slider changes and the hold period. On failure it prints the actual writes. The retry check also waits for the injected failed write before releasing the quota. The debounce and all test timeouts are unchanged in ordinary runs.

Use `SLOW_HISTORY=1` with the command below to repeat the delayed case. Replacing the first URL wait with the old 500ms sleep demonstrates the previous false positive. The [history unit tests](../../../src/pages/network-history.test.jsx) separately cover callbacks due at press time, held inputs, release coalescing and retry.

## Reproduction

Build both checkouts with their respective lockfiles and serve main on port 4174 and this branch on 4173. Use a matching installed browser for each Playwright release. The MCP capture script uses an installed `playwright-mcp` executable.

```sh
npm outdated --include=dev --json
npm audit --json
SLOW_HISTORY=1 CAPTURE_DIR=browser-results/screenshots/issue19 RESULT_DIR=browser-results/data/issue19 npm run test:network:issue19
node experiments/framework-migration/audit-messages.mjs
node experiments/framework-migration/network-contracts.mjs
node experiments/framework-migration/check-curves.mjs
node experiments/framework-migration/star-layers.mjs
node_modules/.bin/vitest run --maxWorkers=1 src/links/editor-geometry.test.js src/links/solver-43.test.js src/ui src/visuals/layers.test.jsx src/pages/settings.test.jsx
BASE=http://127.0.0.1:4174 PHASE=before node experiments/framework-migration/editor-review.mjs
BASE=http://127.0.0.1:4173 PHASE=after node experiments/framework-migration/editor-review.mjs
BASE=http://127.0.0.1:4173 PHASE=order-after node experiments/framework-migration/editor-review.mjs
BASE=http://127.0.0.1:4173 PHASE=landscape-after node experiments/framework-migration/editor-review.mjs
for engine in chromium firefox; do
  ENGINE="$engine" BASE=http://127.0.0.1:4173 npm run test:ui:migration
  ENGINE="$engine" BASE=http://127.0.0.1:4174 PHASE=baseline node experiments/framework-migration/renderings.mjs
  ENGINE="$engine" BASE=http://127.0.0.1:4173 PHASE=after node experiments/framework-migration/renderings.mjs
  ENGINE="$engine" SERIES=dec18 node experiments/framework-migration/compare.mjs
done
```
