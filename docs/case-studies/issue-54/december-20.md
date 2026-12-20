# December 20 migration audit

[Issue 54](data/issue-54.json) and the [December 20 request](data/dec20-feedback.json) apply to the whole site in [PR 55](https://github.com/konard/konard.github.io/pull/55). The issue has no comments or required children. PR review and inline comment lists were empty. The [December 18 inventory](december-18.md#requirements-decisions-and-evidence) and [December 19 audit](december-19.md) cover the five previous requests. The [research archive](README.md) compares other libraries and implementation plans.

## Requirements and checks

| Request | Decision and evidence |
| --- | --- |
| Share reusable UI, editors and network rendering | Retain the [published integrations](december.md#what-moved-to-the-framework), [shared editor search, tabs, live preview and star compositor](december-19.md). Remove both geometry adjustments. Across src, excluding tests, catalogs, CSS, SVG and LiNo, the diff against main adds 2,231 lines and removes 4,667. |
| Keep all features, defaults, old links, looks and languages | [Framework tests](../../../src/ui/framework.test.js) check the 608 defaults and rules, all 24 palettes and 869 keys per language. The catalog audit matches 47 syntax trees and checks five other integrations. The [geometry tests](../../../src/links/editor-geometry.test.js) exercise eight placements and historical input. |
| Preserve at least 90% of pixels per view, fix visual defects and improve mobile editing | Compare production builds for all ten routes. Check touch targets, text entry, tabs, keyboard focus, language switching, resizing and live previews in [the browser suite](../../../experiments/framework-migration/smoke.mjs). See the captures below. |
| Verify current dependencies, report defects, investigate warnings and incorrect results | [Measurements](data/dec20-verification.json) cover versions, advisories, geometry and previous Scorecard paths. The two new upstream reports include reproductions and acceptance tests. Keep the published full package while the lightweight install is blocked. |
| Document, test and log the entire change in this PR | Main at `793dff9` is an ancestor. [PR checks](https://github.com/konard/konard.github.io/pull/55/checks) cover the repository, production build, CV outputs and browser matrix. [Previous CI investigations](december-18.md#ci-history-measurement) include the history assertion and superseded runs. |

## Native network geometry

With the two site adjustments removed, UI Components 0.10.1 failed two of 35 geometry tests. For `21442431`, rotation 77, bulge 42, mirror angles and rotate bends, one coordinate was 21.33316 instead of 18.23847. For `0011` with frame `1e-9 48 52` and tension 1e-12, it was 20 instead of 47.9999999995.

[UI Components 0.10.2](https://github.com/link-foundation/ui/pull/334) applies the circle tie-break only to built-in positions and accepts the legacy minimum. The site now passes the original scale and no longer forces a grid. Its placement callback supplies the same ordered coordinates to the renderer and solver. All 35 geometry tests and five framework tests passed. The [comparison](../../../experiments/framework-migration/check-curves.mjs) checked all 24,885 samples within 1e-8 with zero differences.

## Editing at 320 × 568

The theme's control rules took precedence over the editor's size rules. In Settings, a checkbox measured 18px, the Motion menu 32px, the first layer tab 32.66px and a search result 36px. Apply minimum dimensions while respecting larger saved sizes. Chromium measured 24.8px for the checkbox and 44px for the other three. This uses the [WCAG target size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) without relying on spacing exceptions. The [focus visibility guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) also informs the landscape tests.

On Network open `/network/?code=112212&lang=ru`, search for `balanceArrows` and press Enter. Compare the checkbox and the menu above it. On English Settings search for `stars3.count` and dispatch Enter while composing text. The old handler canceled the key and jumped to the slider. Both editors now leave [composition events](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing) to the input method. A subsequent ordinary Enter still jumps to the field. The smoke test synthesizes the composing key event and uses Playwright for the ordinary key.

| Before | After |
| --- | --- |
| ![Small checkbox and selector](screenshots/touch-before.png) | ![Larger checkbox and selector](screenshots/touch-after.png) |
| ![Premature jump to slider](screenshots/composition-before.png) | ![Focus remains in search](screenshots/composition-after.png) |

## Installation and review

The lockfile updates UI Components, lru-cache, minimatch, tinyexec, tldts and tldts-core. npm reported no outdated direct dependencies including development tools and zero known vulnerabilities. Indirect versions remain constrained by parents. For example, UI Components pins CodeMirror view and lint, Testing Library pins aria-query and Apache Arrow requests Node types 25. Forcing incompatible versions or adding duplicate copies would lose the shared dependency tree.

- [Release failure report](https://github.com/link-foundation/ui/issues/336). [Release preflight](https://github.com/link-foundation/ui/actions/runs/50535634874/job/155931809302) refused four credentials after [the lightweight split](https://github.com/link-foundation/ui/pull/335). Lines 179–185 of the failed-job log list ui-controls, ui-import-dom, ui-editor and ui-charts. First publication requires upstream authorization. npm returned E404 for ui-controls and still listed ui-devmode 0.1.2.
- [Missing exports report](https://github.com/link-foundation/ui/issues/337). Compare `git grep -hoE "@link-foundation/ui-components/[^']+" -- src | sort -u` with the [export map](https://github.com/link-foundation/ui/blob/60371a809392399e660980d9ff817cc474a5b5be/packages/ui-controls/package.json) and [builder](https://github.com/link-foundation/ui/blob/60371a809392399e660980d9ff817cc474a5b5be/scripts/build-component-packages.mjs). Only four of [18 imports](data/dec20-controls.json) have lightweight equivalents. Navigation, floating controls, embeds and individual brand icons still need the full installation. Retain the tested imports until all entries can resolve from published packages.
- Of the [19 previous Scorecard warnings](data/dec19-scorecard.json), 13 packages remain in the production install and six only in development. Scanning the 43 production JS source maps found three of those packages in browser code, all through d3-force. The external scores remain unresolved. Dependency Review retains its original threshold.
- Local npm reported that package.json's script policy takes precedence over the user setting. The development browser logged a GPU readback performance message. The Chromium production smoke run logged no page errors. In the previous CI logs, run 50312635705 lines 13528–13542 show the already fixed WebKit history assertion and run 50446807076 line 12461 records supersession.

## Production rendering

Comparing main at `793dff9` with `bcb437e`, all [120 Chromium pairs](data/dec20-chromium-comparison.json) exceeded 90% exact pixel agreement. Overall agreement was 99.8846%. 55 captures were identical. The lowest agreement was 95.0948% on default light mobile Settings, with differences in rows 577–843 around the preset controls. The [Chromium smoke run](data/dec20-chromium-smoke.json) passed all 12 checks with no page errors.

| View | Main | PR |
| --- | --- | --- |
| Light mobile Settings | [Before](screenshots/dec20-before-chromium-largest-change.png) | [After](screenshots/dec20-after-chromium-largest-change.png) |
| Desktop Settings | [Before](screenshots/dec20-before-desktop-settings.png) | [After](screenshots/dec20-after-desktop-settings.png) |
| Mobile Network | [Before](screenshots/dec20-before-mobile-network.png) | [After](screenshots/dec20-after-mobile-network.png) |

## Repeat the comparison

Use the [December 19 commands](december-19.md#rendering-and-reproduction) with `SERIES=dec20` for compare.mjs. Use each revision's own lockfile and serve its production build. For the editor screenshots follow the reproduction above. To check upstream availability run `npm view @link-foundation/ui-controls version` and `npm view @link-foundation/ui-devmode version`. The two upstream installation criteria remain open.
