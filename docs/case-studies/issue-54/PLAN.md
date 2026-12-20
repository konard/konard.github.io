# Issue 54 work plan

Objective: migrate the site's reusable UI to link-foundation/ui in PR #55,
preserve every existing feature, compare rendering, report framework gaps with
working adapters, and collect the research and verification here.

## December 20 requirements and verification

The [December 20 audit](december-20.md) covers the sixth owner request. Earlier checklists document prior releases.

- [x] Inventory the issue, required children, all three PR feedback channels and the published package versions.
- [x] Remove both geometry adjustments with UI Components 0.10.2. Verify all 24,885 geometry cases and the minimum saved scale.
- [x] Check both mobile editors for small controls and premature navigation during text composition. Add regressions and before and after captures.
- [x] Check catalogs, versions, advisories, production editor behavior and the 90% pixel threshold on every Chromium comparison.
- [ ] Obtain published lightweight packages and the remaining 14 exports. See [336](https://github.com/link-foundation/ui/issues/336) and [337](https://github.com/link-foundation/ui/issues/337).
- [ ] Clear the remaining third-party Scorecard warnings without weakening Dependency Review.

## December 19 requirements and verification

The [December 19 audit](december-19.md) includes the fifth owner request and links the earlier requirement inventories.

- [x] Recheck the issue, required children, all PR feedback channels, main and the latest published dependency versions.
- [x] Integrate the releases covering 323, 324, the localization part of 325 and 330. Remove geometry exclusions and custom trail drawing.
- [x] Exercise keyboard navigation, all applicable search results, focus handoff, live previews and component placement at five viewport sizes.
- [x] Verify catalogs, defaults, palettes, fitted geometry and production screenshots against main. Record the checks and report newly reproduced framework gaps.
- [x] Obtain upstream support for the two compatibility cases in [332](https://github.com/link-foundation/ui/issues/332) without consumer adjustments.
- [ ] Remove the residual optional install paths in [333](https://github.com/link-foundation/ui/issues/333) and clear the remaining third-party project warnings.

## December 18 requirements and verification

The [December 18 audit](december-18.md) adds the fourth owner request and supersedes the earlier checklists.

- [x] Read issue, child issue list and all feedback channels. Merge main through `793dff9` and preserve the ownership and automation updates.
- [x] Check direct versions and integrate the releases covering 314–317. Test settings, layer updates, steps and fitted paths.
- [x] Improve mobile live previews, editor search, touch controls and keyboard focus. Add production smoke coverage and before/after screenshots.
- [x] Compare both production builds across routes, presets, viewports and themes. Record the worst differences and tooling failures.
- [x] Trace warnings and report the remaining reproducible gaps upstream. Preserve feature behavior with consumer adapters.
- [ ] Obtain published support for the outstanding contracts in 322–324, remove the corresponding consumer implementations and verify the full paths again.
- [ ] Resolve the dependency tree warnings tracked in 325 and in the test-only dependency graph.

## December 16 requirements and verification

The [December audit](december.md) maps the issue, all three owner requests and the
published framework releases to evidence. The sections below this checklist are
dated records of previous runs.

- [x] Review all issue and PR discussion, inline comments and reviews. Check for
      linked children and compare the latest upstream changes with each gap.
- [x] Merge the six new main commits. Preserve the CV target editor, page count
      help, routing, print styles, default preferences and historical URLs.
- [x] Check all direct dependencies against the registry, remove obsolete
      workarounds and test the released controls, notation, sharing, navigation,
      embeds, audio, materials, network editor and painted solver.
- [x] Compare all routes in Chromium and Firefox against the new main. Check
      the 90% floor for each capture and the delayed-font regression in EN/RU.
- [x] Record reproduction steps, automated checks, browser evidence and
      upstream reports 314–317 with working consumer adapters.
- [ ] Replace the remaining compatibility implementations once the four
      upstream contracts are available in a release. This is a separate
      acceptance criterion even when the site and CI pass.

## November 5 requirements and verification

- [x] Read issue 54, comments, PR conversations, inline comments and reviews;
      inspect related upstream migration issue 66 and its dependencies.
- [x] Inventory reusable UI, persistence, URLs, rendering and site content;
      record baseline screenshots and contract tests before replacements.
- [x] Research current framework APIs and alternatives from primary sources;
      record source revisions, solutions and tradeoffs for every requirement.
- [x] Integrate reproducibly pinned packages, settings engines, select controls,
      color positioning, catalogs, palette tokens, notation parser and inspector.
- [x] Report every observed missing generic feature or bug upstream; retain
      full site functionality through explicit, tested compatibility adapters.
- [ ] Full support for every reusable UI feature upstream: blocked by the
      frame, network/material/audio and publication
      gaps in reports 209–211. PR 213's select, normalization and directional
      stepping/continuous typing APIs and PR 214's browser packaging fixes are adopted; panel
      translation and RGB APIs now exist but do not supply rendering providers.
      Reporting them and keeping working adapters does not complete this item.
- [x] Compare desktop/mobile, themes, presets and pages in real browsers;
      commit baseline/final evidence and automated migration checks.
- [x] Review line counts and deletions, complete focused checks, and preserve
      implementation and evidence as atomic commits.
- [x] Verify main is an ancestor of the prepared branch; review the entire PR
      diff, update its title/body with evidence and Fixes #54,
      and confirm the working tree is clean.
- [ ] Mark ready after the full-support requirement is met. Until then,
      retain the draft and explicitly report the unfinished criterion.

Final CI is tracked by the current-commit checks on PR 55. The initial failed
run is preserved in the case study. All checks must pass on the corrected
commit before this draft's implementation work can be reported as verified;
passing checks still do not complete the separate upstream-support criterion.

## Initial findings

- Issue 54 and PR 55 have no feedback comments or reviews as of 2026-11-05.
- Upstream issue 66 describes a migration based on an older site revision.
  Its licensing prerequisite restricts copying site code upstream, not using
  framework code here. No site code will be relicensed or copied upstream.
- `@link-foundation/ui-settings` returns npm E404. A source snapshot is needed
  until upstream publishes the workspace packages.
- Framework classic frames do not represent this site's individual corners,
  edges, states, element levels and fit limits. Replacing these outright would
  remove existing behavior; this gap needs an upstream report and an adapter.

## CI restart: November 6

- [x] Refresh issue and all three PR comment channels; compare current SHA and
      run times, download all three recent non-passing runs, inspect actual logs.
- [x] Confirm latest main is already an ancestor; no merge/conflict is pending.
- [x] Identify current-head failures: gallery API screenshot times out after
      logging its font wait; the keyboard audit passes after 18 minutes but consumes most of the
      single WebKit job, causing cancellation before later suites run.
- [x] Draft native gallery capture and isolate the unchanged WebKit keyboard
      suite in a separate matrix entry with unique concurrency/artifact names.
- [x] Verify focused regressions fail against the original workflow and pass
      after the fix; check static rules and production Chromium gallery capture.
- [x] Push implementation only to the prepared branch. Current-commit CI remains
      tracked on PR 55; inspect every check and preserve any new failure logs
      before making further corrections. Record the final outcome in the PR
      description after every check finishes.
- [x] Refresh upstream support/publication evidence; keep any still-blocked
      acceptance criteria explicit and leave the PR unmerged.
- [x] Review the final implementation diff and update the PR description with
      regressions, evidence and remaining blockers. Keep final CI status in the
      PR description and confirm a clean working tree before reporting results.

## Re-audit: November 9

- [x] Read the owner's 2026-11-09 PR comment: confirm full delivery and move
      everything general upstream through issues.
- [x] Refresh upstream: 209–212 closed, PRs 216–218 merged; repack all eleven
      archives from the single revision `b4baef4`; update the lockfile
      integrity, manifest test and docs. Focused tests and the build pass.
- [x] Compare every remaining site module with upstream at `b4baef4`.
      Separate general mechanisms from site content.
- [x] File granular behavior-only requests 221–235 (publication, sound,
      governor, backgrounds, frames CSS, materials, network renderer, solver,
      configurations, editor, settings panel, charts, layout, icons and embeds).
      Preserve the bodies in `upstream-requests/` and link them on upstream
      issue 66.
- [ ] Full upstream support: blocked until requests 222–235 are implemented
      and npm publication (221) is done by a maintainer. The owner's licensing
      decision would allow a direct port instead of independent
      reimplementation.
- [ ] Delete the consumer implementations listed in each request once upstream
      ships them, against the existing browser suites.

## Released-package migration: November 20

The issue and owner feedback in PR 55 require all of the following. The
November 5–9 sections record earlier iterations and their status at the time.

- [x] Replace the source archives with the published framework packages and
      verify a lockfile-only install and production browser imports.
- [x] Audit the whole site, including controls, panels, storage/sharing, frame
      styling, audio, backgrounds, navigation, charts, icons, embeds and
      network configuration, rendering, editing, exports and solving.
- [x] Adopt compatible upstream implementations, including associative-network
      enumeration, editing primitives, raster encoding and worker transport.
      Remove the corresponding consumer code and retain site content and
      design choices.
- [ ] Migrate the remaining reusable rendering and editor components, and the
      appearance, settings, chart, layout and embed providers. The released
      contracts are missing behavior listed in upstream #271–#276.
- [x] Report every surviving reproducible framework bug and missing feature
      upstream. Preserve site behavior with tested draft workarounds while
      documenting the upstream contract each workaround requires.
- [x] Compare identical before/after states automatically. Verify at least
      90% exact visual agreement, inspect large changes manually, and record
      any small fixes to spacing or behavior with screenshots and repros.
- [x] Keep the case study, code, tests, logs and repository documentation
      consistent. Preserve issue research, alternatives, solution plans and
      verification evidence in this directory.
- Track final-commit CI and the closing reference in PR 55. Keep the draft
  unmerged while the reusable framework work remains blocked.
