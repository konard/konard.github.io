# December 19 migration audit

[PR 55](https://github.com/konard/konard.github.io/pull/55) targets [issue 54](data/issue-54.json).
The [latest request](data/dec19-feedback.json) repeats the need for full reuse, current dependencies, a polished mobile experience, error reporting, repository-wide checks and documentation in one PR. There were no issue comments, required children, inline comments or reviews at the start of this pass. The [December 18 inventory](december-18.md#requirements-decisions-and-evidence) maps the first four requests. The [research archive](README.md) compares alternatives for settings, localization, rendering, sound and the inspector.

## Requirements and findings

| Requirement | Implementation and evidence |
| --- | --- |
| Use shared packages for reusable UI and network rendering | Keep the [existing integrations](december.md#what-moved-to-the-framework). Adopt the released star, search, preview and geometry APIs below. Run the [contract probe](data/dec19-contracts.txt) against the installed packages. |
| Keep all features, defaults, old URLs and languages | The [framework tests](../../../src/ui/framework.test.js) check 608 defaults and rules, 24 palettes and the catalogs. The audit expands translations and matches 47 files to main's syntax trees, then checks the key lists for five changed integrations including the moved preview label. The contract probe reads all 869 entries per language. |
| Fix visual and interaction defects across devices, including live previews | Verify every applicable search destination, keyboard handoff, touch controls and preview updates. The [Chromium](data/dec19-chromium-smoke.json) and [Firefox](data/dec19-firefox-smoke.json) production checks logged no page errors. See the [earlier navigation, spacing and history fixes](december-18.md) and the new measurements below. |
| Preserve at least 90% exact visual agreement and investigate differences | Use paired production builds with the same fonts, viewport, motion, seed and controlled external content. Check each sample separately, plus headings, titles, page errors and overflow. |
| Use current dependencies, investigate warnings and report framework gaps | Refresh the lockfile within dependency constraints and check the published versions. Report [geometry](https://github.com/link-foundation/ui/issues/332) and [installation](https://github.com/link-foundation/ui/issues/333) separately with reproductions. Both upstream requirements remain open. |
| Verify the whole repository in one PR | Use [current CI](https://github.com/konard/konard.github.io/pull/55/checks) for the full suite, CVs, browser matrix and audits. The [previous failures](december-18.md#ci-history-measurement) include log lines, root cause and reproduction. |

## Moving the remaining editor paths

[UI Animation 0.4.0](https://github.com/link-foundation/ui/pull/327) centers each star's horizontal stretch. Supply the ratio as one plus the extra trail length. The compositor now draws all four layers directly. The layer tests check centered rectangles, per-star depth and reuse of sprites when settings change.

[UI Components 0.10.1](https://github.com/link-foundation/ui/pull/328) supplies search targets, tab navigation and a compact network preview. Search for `corner.controlScale` on Settings. The previous loop stopped at the first matching level. The [regression test](../../../src/pages/settings.test.jsx) expects buttons, fields, tabs, chips, menus and navigation once each. Keep the website's availability rules and translated field descriptors. Grouping and matching are shared by both editors.

On Network, search for Line width, adjust it, collapse and reopen the preview, then focus its button and widen the viewport to 1280px. The focus target would disappear when the preview unmounted. The original figure now accepts programmatic focus and the shared control returns focus there. This follows the [WAI-ARIA guidance on keeping keyboard focus predictable](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#kbd_focus_discernable_predictable). The [browser test](../../../experiments/framework-migration/smoke.mjs) checks the focused element after resizing.

The [MCP measurements](data/dec19-visibility.json) contain viewport width, height, control ID, label top, control bottom and sticky preview bottom in CSS pixels. Both controls cleared the preview and fit on screen at all five sizes from 320 × 568 to 768 × 1024, including 568 × 320 landscape. At 640 × 320, the Network label started at 227.64px below a preview ending at 190.78px. The Settings label started at 224.14px below a preview ending at 201.56px.

| Before | After |
| --- | --- |
| [Phone network](screenshots/editor-before.png) | [Live drawing](screenshots/editor-dec19.png) |
| [Obscured Network control](screenshots/landscape-network-before.png) | [Network](screenshots/landscape-network-dec19.png) |
| [Obscured Settings control](screenshots/landscape-settings-before.png) | [Settings](screenshots/landscape-settings-dec19.png) |

## Geometry and saved frames

[The endpoint release](https://github.com/link-foundation/ui/pull/331) supplies both endpoint directions and covers the previous zero-tension, lens and neutral bend cases. The editor now uses shared cubics for every configuration. The site supplies ordered coordinates to keep placement identical to its solver, and paints its own captions and marker joins. The independent solver geometry remains the oracle in [the tests](../../../src/links/editor-geometry.test.js).

The [comparison log](data/dec19-geometry.jsonl) groups failures by configuration, then gives the totals before and after the adapter change. Ten of 24,885 cases reversed a lens when the circular layout applied a second tie-break to the callback coordinates. Use the Cartesian profile with the already ordered positions. The callback still handles all eight placement choices. The comparison now includes all 5,601 formerly excluded cases and checks every control point and marker direction within 1e-8. There were zero mismatches or skips.

A separate regression loads `00 11` with frame `1e-9 48 52` and tension `1e-12`. The provider discarded the minimum scale and gave x = 20 instead of 47.9999999995. Move only that inclusive boundary one floating-point increment above the shared reader's exclusive limit. [Report 332](https://github.com/link-foundation/ui/issues/332) includes a standalone reproduction for both adjustments. Native support without either adjustment is still outstanding.

## Dependencies and verification

[UI i18n 0.1.2](https://github.com/link-foundation/ui/pull/329) separates localization from lint tools. The production tree now contains 11 of the [35 previously flagged packages](data/dec18-scorecard.json), down from 31. Ten paths come through CodeMirror or D3 and one through the Vue converter. Some packages also appear independently in development tools. Four earlier paths were exclusive to jsdom. These are third-party project scores. The [optional integration request](https://github.com/link-foundation/ui/issues/333) gives the paths and an installation test. Keep Dependency Review enabled at its existing threshold.

The [clean CI install at 37b513e](https://github.com/konard/konard.github.io/actions/runs/50446807076/job/155655734901) identified a deprecated Secretlint preset at job log line 240. Secretlint 14 includes the rules. Remove the redundant installation, keep the same rule ID and check the scanner with a synthetic GitHub token on stdin. The fixture generated one finding and a clean package manifest generated none.

The same job at lines 540–558 reported [19 external scores](data/dec19-scorecard.json). Ten paths go through the framework, three through the site's existing d3-force package and six through development tools (jsdom, Vitest and the Actions artifact client). This is a fresh dependency comparison. The count of 11 above answers a different question about how many projects from the previous report still occur in the production installation. The older list excludes d3-dispatch, d3-quadtree, d3-timer and unzip-stream, while the new review excludes @lezer/html. The scores are external and remain unresolved.

The refresh also updates js-yaml to 5.6.1. Direct npm outdated output was empty and npm audit counted zero vulnerabilities. Some indirect packages have newer releases beyond their parent constraints, including pinned CodeMirror versions. The local npm script-policy message reflects the project allowScripts setting taking precedence over the environment. The site has no automatic package release.

The 84 focused tests passed. Firefox used the matching local Playwright 1.65.2 driver for revision 1572 as in the [previous audit](december-18.md). Local Linux WebKit passed the focus handoff and was stopped at the inspector check when the container approached its memory limit. Use the macOS WebKit editor job for the complete check.

## Rendering and reproduction

[All 120 Chromium comparisons](data/dec19-chromium-comparison.json) against `793dff9` cleared 90% exact pixel agreement. 57 were identical, aggregate agreement was 99.8920% and the minimum was 95.0948% on default light mobile Settings. The visible movement was confined to the Presets card, starting at row 577. The [before](screenshots/dec18-before-chromium-largest-change.png) and [after](screenshots/dec18-after-chromium-largest-change.png) PNGs, desktop Settings and phone Network pairs were byte-identical to their December 18 counterparts, so those files are reused.

Use Node 24 or later and run `npm ci` and `npm run build` on each revision. Serve main on port 4174 and this branch on port 4173 with Vite preview. Install the matching Playwright browsers for the integration checks. Run the following in the PR checkout. The editor capture requires the Playwright MCP executable.

```sh
npm outdated --include=dev --json
npm audit --json
npm ls --omit=dev --all
node experiments/framework-migration/audit-messages.mjs
UI_PACKAGES="$PWD/node_modules/@link-foundation" node experiments/framework-migration/proposed-contracts.mjs
node experiments/framework-migration/check-curves.mjs
node_modules/.bin/vitest run --maxWorkers=1 src/links/editor-geometry.test.js src/ui src/visuals/layers.test.jsx src/pages/settings.test.jsx src/pages/network.test.jsx
BASE=http://127.0.0.1:4173 npm run test:ui:migration
ENGINE=firefox BASE=http://127.0.0.1:4173 npm run test:ui:migration
BASE=http://127.0.0.1:4173 PHASE=dec19 node experiments/framework-migration/editor-review.mjs
BASE=http://127.0.0.1:4173 PHASE=landscape-dec19 node experiments/framework-migration/editor-review.mjs
BASE=http://127.0.0.1:4174 PHASE=baseline node experiments/framework-migration/renderings.mjs
BASE=http://127.0.0.1:4173 PHASE=after node experiments/framework-migration/renderings.mjs
SERIES=dec19 node experiments/framework-migration/compare.mjs
```
