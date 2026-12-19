# December 16 migration audit

Historical record. The four reports below shipped by [December 18](december-18.md).

[Issue 54](https://github.com/konard/konard.github.io/issues/54) asks for a full migration draft, working alternatives for missing features, similar or improved rendering and upstream support for all reusable UI. [PR 55](https://github.com/konard/konard.github.io/pull/55) contains the site changes. Four contracts still need published upstream support. The site continues to work through the adapters below. The [plan](PLAN.md), [November research](README.md) and [first published-package comparison](released-packages.md) preserve earlier decisions and alternatives.

## Acceptance and evidence

| Request | Implementation and evidence |
| --- | --- |
| Read every requirement, including later discussion | The [issue](data/issue-54.json) has no child issues or comments. The [earlier discussion](data/pr-conversation-comments.json), [reuse request](https://github.com/konard/konard.github.io/pull/55#issuecomment-6741627503), [visual threshold](https://github.com/konard/konard.github.io/pull/55#issuecomment-7048299794) and [December review](https://github.com/konard/konard.github.io/pull/55#issuecomment-7764138875) cover the entire site, including network tools, defaults, package currency, evidence and CI. The review and inline threads were empty at the start of this pass. |
| Integrate main and preserve the site | Merge `e8b0dc7` includes all six commits through [089eb44](https://github.com/konard/konard.github.io/commit/089eb44e4b0440a49282dd1e1d4e84de373dfadc). Keep the CV target editor, aliases, pagination advice and printed content in both languages. The catalog regression caught a shortened introduction. The structural audit compares 49 files to main, allowing the explicit chart sound attribute, and checks keys in three components with changed behavior. |
| Use current releases | Nine direct UI packages and five additional UI packages are locked to npm releases. The editor uses `ui-components@0.8.0`, `ui-core@0.2.3`, `ui-settings@0.2.1` and `ui-i18n@0.1.1`. The remaining direct packages are `ui-animation@0.2.1`, `ui-devmode@0.1.2`, `ui-sound@0.2.2`, `ui-themes@0.2.3` and `ui-tokens@0.2.1`. On December 16, `npm outdated --include=dev --json` returned `{}` and `npm audit --json` reported zero vulnerabilities. The lockfile respects dependencies' own version ranges. |
| Preserve all defaults and both locales | The framework tests compare all 608 rules and defaults, all 24 palette variants and 866 messages per locale. The editor schema probe compares all 86 field keys, defaults, ranges, steps and choices. Both middle cuts must stay zero. The home page, navigation landmarks, CV targets and print disclosures now use the same catalogs as other pages. |
| Meet the visual threshold, improve small defects and test interactions | [Visual protocol and results](#visual-protocol-and-results) and the [production smoke log](data/december-chromium-smoke.json) cover every route and the delayed-font navigation defect. The [focused checks](logs/december-validation.log) include 346 network and 23 sound/component tests, native browser downloads, shared URLs and touch editing. |
| Minimize reusable site code, report every observed gap and keep working alternatives | The [adoption table](#what-moved-to-the-framework) records all six November follow-ups. The network source tree alone has 424 insertions and 1,279 deletions against main, including tests. Old scorer routines needed to reproduce historical experiments live only under `experiments/issue-43-baseline`. The [remaining contracts](#remaining-contracts) are still open. |
| Keep the change in one PR, record failures and verify automation | [CI investigation](#ci-investigation) gives the failure lines, reproductions and regression checks. [PR checks](https://github.com/konard/konard.github.io/pull/55/checks) are authoritative for the current commit. |

## What moved to the framework

| Published work | Use on the site and verification |
| --- | --- |
| [Painted solver](https://github.com/link-foundation/ui/issues/271) | The worker and synchronous fallback use the same shared search and painted scorer. `painted-frame.js` projects the actual SVG segments, fitted frame, joins, marker outlines and cuts. Cache one row per link during a job. Tests check that manual turns, spacing bounds, cuts and 365 previously clear drawings survive. [Clearance probe](data/painted-clearance.json) |
| [Notation](https://github.com/link-foundation/ui/issues/272) | The shared parsers accept seven historical forms and reject the nested invalid record. Shared formatting, ranking, enumeration, renaming and edit operations retain existing gallery numbering, seeds and localized errors. [Public API probe](data/december-contracts.json) |
| [Network editor](https://github.com/link-foundation/ui/issues/273) | Use the legacy profile, marker definitions, available controls, URL synchronization, template destinations, worker transport and raster encoder. Keep the site's preset labels, fine slider steps and glyph geometry. Verify real downloads, keyboard releases, touch IDs, URL reloads and pointer ownership. [Geometry comparison](data/december-network.jsonl) |
| [Embeds and icons](https://github.com/link-foundation/ui/issues/274) | Published provider lifecycles handle VK, X and Telegram. Keep archived posts and localized source links. The simulated Telegram widget reports ready once at 214px. Use eight published brand marks, with Simple Icons and the site's text mark for remaining contacts. The widget tests use controlled responses. |
| [Sound, effects and materials](https://github.com/link-foundation/ui/issues/275) | Use the shared sound bus, player and interaction bindings, quality watcher, batched rain cadence, offscreen filter suppression and liquid refraction. Preserve opt-in sound, the 31 patches, the shared canvas, skin artwork, custom frame selectors and dimensions. [Offline audio rendering](data/december-audio.json) measured a peak of 0.3155 in the stacked case. |
| [Settings, layout and charts](https://github.com/link-foundation/ui/issues/276) | Shared settings parsing, validation, defaults, differences and saved-look comfort protect existing preferences. Published controls own select menus, numeric editing and color positioning. Scroll navigation observes late changes in both bars. Keep the site-specific previews, measured columns, effective motion toggle and React chart content in the overlay outside clipped frames. |

The old solver counted some clean drawings as collisions. A doubled tip segment could give a false crossing. The common scorer now checks actual paint and uses weighted severity, so count ceilings test counts and comparisons of improvement still test cost. In `00 30 02` no cut is needed. A constrained `22 13 31` exercises necessary middle cuts. In `22 11` a dense independent measurement puts the bar-to-curve clearance just under one unit at ±90°. The solver moves to ±91° at one unit and preserves ±90° with a 0.75-unit requirement.

## Remaining contracts

Each report contains a public-API reproduction, expected behavior and proposed regression coverage. A passing site test does not establish that the corresponding package supports it.

- [Solver steps, #314](https://github.com/link-foundation/ui/issues/314) returns ±10° with a 13° step and 10° search. Snap relative to the starting angles before scoring and before persistence. Remove the adapter when range endpoints and mirrored candidates honor the step. [Reproduction](solver-step.md)
- [Legacy geometry, #315](https://github.com/link-foundation/ui/issues/315) places `2211` vertically and ignores self-loop leaving angles in `11`. Keep the site's fitted curves and independent angle controls. A global rotation would also change other layouts. [Reproduction](legacy-geometry.md)
- [Column measurements, #316](https://github.com/link-foundation/ui/issues/316) gives the opposite placement for the third section with the site's 46px rows. Keep the existing initial-height estimator until the column planner accepts measured host heights. [Reproduction](host-measurements.md)
- [Shared star canvas, #317](https://github.com/link-foundation/ui/issues/317) clears the first layer when the second draws. Keep one canvas and one clock to preserve additive blending and avoid extra full-screen buffers. [Reproduction](star-layers.md)

## Visual protocol and results

Compare main at `089eb44` with the production code at `9e1b995`. The first baseline build used cached dependencies while the registry was unavailable. A clean install from main's exact lockfile reproduced all 133 baseline files byte for byte. Both sides used the same browser binaries, clock, seed, paused motion, English locale and saved looks. External requests were blocked. Each browser covered ten routes, three looks, two themes and both 1280 × 800 and 390 × 844. The comparison rejects missing headings, changed titles, runtime errors, new horizontal overflow or any capture below 90% exact RGBA agreement. Pixelmatch counts are an additional diagnostic.

| Browser | Identical frames | Exact pixels overall | Lowest frame | Evidence |
| --- | ---: | ---: | ---: | --- |
| Chromium | 88/120 | 99.9308% | 97.8147% | [All samples](data/december-chromium-comparison.json) · [Before](screenshots/december-before-chromium-largest-change.png) · [After](screenshots/december-after-chromium-largest-change.png) |
| Firefox | 88/120 | 99.9240% | 97.8287% | [All samples](data/december-firefox-comparison.json) · [Before](screenshots/december-before-firefox-largest-change.png) · [After](screenshots/december-after-firefox-largest-change.png) |

The largest differences in each engine cover only rows 49–79 or 50–80 on mobile Art. The active page became visible. Blog also has small changes around the select indicator. Each report includes the first and last differing row. Control counts include framework form inputs and can change without altering visible controls.

To reproduce the original defect, open `/research/?lang=en` at 390px, hold web fonts until the initial scroll, release them and switch to Russian. The initial scroll used fallback widths. Observe the link positions after each change. The smoke suite checks the current link's center within one pixel in both languages.

| Locale | Before | After |
| --- | --- | --- |
| English | ![English before](screenshots/navigation-before-en.png) | ![English after](screenshots/navigation-after-en.png) |
| Russian | ![Russian before](screenshots/navigation-before-ru.png) | ![Russian after](screenshots/navigation-after-ru.png) |

## CI investigation

- The registry published `links-notation@0.34.0` during validation. The CV target editor now uses it for the bilingual position dictionary and imported job titles. The lockfile keeps `lino-objects-codec@1.3.2` on its declared `^0.33.0` parser range. All 16 focused tests for CV targets and stored notation passed together. A fresh `npm outdated --include=dev --json` returned `{}` and `npm audit` found zero vulnerabilities.
- [49905374786](https://github.com/konard/konard.github.io/actions/runs/49905374786) lines 340–342 show the Docker registry rejecting the actionlint pull. The workflow now checks the pinned release archive's SHA-256. Lines 6232–6234 show Prettier rejecting the generated catalog. The generator now formats its output.
- [49906546516](https://github.com/konard/konard.github.io/actions/runs/49906546516) lines 11747 and 11783 and [49908430520](https://github.com/konard/konard.github.io/actions/runs/49908430520) lines 13200 and 13236 show the Firefox download event timeout in both browser scripts. In a blank page Firefox 162 wrote a complete WebP directly, while PNG emitted the Playwright event. [Minimal probe](../../../experiments/framework-migration/firefox-downloads.mjs) and [logged signatures](logs/december-validation.log).
- Both suites verify the downloaded file in an isolated directory. The native fallback is limited to Firefox WebP and checks the requested filename and RIFF length. The editor suite also checks the signature, decoded dimensions and transparency. WebP is last because Playwright can leave that navigation pending. Browsers without a WebP encoder still exercise the explicit PNG suggestion, consistent with [canvas encoding behavior](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob).
- [49913695062](https://github.com/konard/konard.github.io/actions/runs/49913695062) passed all four browser jobs. The unit suite had five failures. Lines 14624–14733 show that the small settings writer omitted quotes around colors and the Vite transform tried to parse a `.lino?url` module. Match the released codec for colors, reserved prefixes and empty strings, read the old spelling too, and leave raw and URL requests to Vite. Lines 14737–14764 show jsdom serializing the same two-axis scale as `scale(-1)` and preferring a light theme. Check the normalized CSS and set the intended dark theme for the two gallery assertions. The issue 21 tests still check switching between light and dark. All five failures reproduced locally and the [54 focused tests](logs/december-validation.log) passed after the fixes.
- Dependency Review flagged low OpenSSF project scores on transitive packages. Those project scores are external. Keep the review threshold enabled and track advisories separately with npm audit. The workstation's user-level npm script configuration also emits a precedence warning. This repository declares its allowed scripts in package.json.

## Repeat the checks

Use a checkout of main at the recorded revision on port 4174 and the PR on port 4173. Build each with its lockfile. The following commands run from the PR checkout. Set `BROWSER_PATH` only for a matching local browser executable.

```sh
npm ci
npm run build
npm outdated --include=dev --json
npm audit --json
node experiments/framework-migration/audit-messages.mjs
node experiments/framework-migration/released-contracts.mjs
node experiments/framework-migration/network-contracts.mjs
node experiments/framework-migration/painted-clearance.mjs
node experiments/framework-migration/star-layers.mjs
node experiments/framework-migration/firefox-downloads.mjs
npx vitest run --maxWorkers=1 src/links src/sound src/components/Sound src/ui
npx vitest run --maxWorkers=1 src/lino-47.test.js src/pages/network.test.jsx src/skins.frames.test.jsx src/pages/network-21.test.jsx src/settings/settings.test.js
npx vitest run --maxWorkers=1 src/cv/targets.test.jsx src/lino-47.test.js
BASE=http://127.0.0.1:4173 npm run test:ui:migration
for engine in chromium firefox; do
  ENGINE="$engine" BASE=http://127.0.0.1:4174 PHASE=baseline node experiments/framework-migration/renderings.mjs
  ENGINE="$engine" BASE=http://127.0.0.1:4173 PHASE=after node experiments/framework-migration/renderings.mjs
  ENGINE="$engine" SERIES=december node experiments/framework-migration/compare.mjs
  ENGINE="$engine" BASE=http://127.0.0.1:4173 node experiments/network-e2e.mjs
done
```
