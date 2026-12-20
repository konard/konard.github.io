# konard.github.io

Personal website of Konstantin Diachenko ([@konard](https://github.com/konard)): a public biography and CV with infographics.
It is published at https://konard.github.io.

The site is in English and Russian, and has light and dark themes.

- The language comes from `?lang=en|ru`, then the remembered choice, then the browser.
- The theme follows the system until it is switched in the top bar.

`/cv/?role=<position>&style=<classic|compact|technical|academic>&lang=<en|ru>` opens the editor for one of 14 position profiles, or the full record without `role`.
Its **Download standard PDF** button links to the PDF printed at deploy time, `/cv/pdf/konstantin-diachenko-<position>-<style>-<lang>.pdf`.

### Customize a CV

On `/cv/`, choose the experience profile, style and language first. Use **Target position** to add one or more desired roles. The first is the headline. Other targets are listed separately. Removing all targets restores the standard download. Customization leaves all employment records intact.

- Only verify names that genuinely describe the same work. Click **Suggested** to mark a name **Verified by me**, then **Include**. Clearing verification also clears inclusion. Each selected name appears once in the About me disclosure and once as a skills keyword. Prompt design is an optional skill.
- Use **New synonym** to add a suggestion. The browser saves choices locally for each profile, style and language. Removing a target keeps its list for later use. The URL and the shared catalog contain no personal edits.
- To merge harvested titles, open **Import from position-titles.lino** under the relevant target, enter the market or source and paste the harvested lines, for example `title 'Platform Engineer'` and `title SRE` on separate lines. Choose **Review**, then accept individual suggestions. The source and date added stay with each entry. Acceptance alone never publishes a title.
- Use **Print / PDF** for a custom copy. Check pagination after adding text. The standard downloads retain their original page limits.

Use **Search or type any job title** for a title outside the 120 bilingual pairs. The extension in `src/data/market-titles.lino` lists the English title, the Russian title and additional suggestions on each line.

**Overview** opens the site at `/`. **CV** opens the visual editor at `/cv/`, including for saved configurations. Choose **Standard CV** to view the original printable layout or use `/cv/?standard=1`. Its download is the unmodified copy.

For an application, start with **All** and **Classic**. Choose **Russia · HH experience** for the complete bilingual source in the selected language, including the photo, dates, descriptions, tools, skills and about section. The two-page US résumé uses a shorter selection on Letter paper. The original US preset is also available. Choosing a position profile or Compact narrows the job list in both reference layouts. Use **Facts → Source material → All employers** to include the rest. Switch to the document root in the left tree to return to the market chooser. The [comparison and print checks](dev/log/issues/62/pulls/63/README.md) explain the privacy and attribution choices.

1. In **Design**, choose a market preset, paper size and margins. Click text on the page to rewrite it. Select a block or its parent to change the order, hide it or adjust its appearance. Use the tree to select nested or hidden blocks. Choose **All** to change a property across that kind of block, including earlier overrides of that property. Include `{text}` in a shared text template to preserve each block’s wording. Switch back to a single block for exceptions.
2. In **Vacancy**, enter the company and desired position. Paste the requirements or open a TXT, Markdown, HTML, selectable PDF or DOCX file. Choose **Tailor CV** and review the matches and gaps. Files stay in the browser. The limit is 10 MiB, 100 PDF pages and 60,000 extracted characters.
3. In **Facts**, select work statements, switch between direct and business wording and add new facts. Pin an exception to keep it when changing vacancies. Reset a manually edited block to resume using the source wording.
4. Save named versions in **Copies**. Edits and supported matches stay in this browser by profile, style and language. The original vacancy text is temporary. Use **Preview** and **Print / PDF** for the current copy. Clear the targets to restore the standard download. Your edits stay available.

See the [case study and reproduction steps](dev/log/issues/58/pulls/61/README.md) for the source checks, matching rules, preset assumptions and tests.

The version 1 dictionary in `src/data/position-synonyms.lino` follows the [automation project’s position rules](https://github.com/konard/hh-job-application-automation/pull/154). Pair each English rule with a Russian rule, using the translation as the first synonym. Keep `include_in_about false` for opt-in review. The site adds provenance and seniority metadata in `src/cv/targets.js` so the shared file needs no extra fields.

Run `npm test -- run src/cv/targets.test.jsx` for the focused checks. With the development server running on port 3000 and Playwright Chromium installed, `node experiments/cv-targets.mjs` checks both languages and saves screenshots and PDFs in `/tmp`.

`/art/#symbols` opens the gallery of link networks. Click a card to open
`/network/?code=<pairs>`: edit its notations and links, style the SVG, reduce
overlaps experimentally, and download or share the picture. Its URL preserves
the network and image settings, including the theory notation. The editor supports
any finite link count, symmetric start/end/middle markers and cuts, and circle,
grid, dice, playing-card, spiral and deterministic force placements. Circle is
automatic for 1–4 links, hexagonal placement after four.
Each link has a card with its references, color, turns and four gap overrides.
Aligned references follow a straight route at zero turns; manual turns remain
editable, and individual resets restore zero. Next/Previous traverse networks
across link counts. Random real network samples only references to existing links.
Automatic spacing considers painted lines and markers with a configurable
clearance. Sharp arrows stay pointed at acute angles and compensate their
painted tip length by default; rounded corners and legacy lengths are available.

It is a React 19 app built with [Vite](https://vite.dev) and tested with [Vitest](https://vitest.dev), with hand-written SVG/CSS charts.
The daily GitHub calendar and Habr cards can refresh from public services. Other
indicators use committed snapshots, with effective dates and sources in each
page's footer. The calendar retains its first-party snapshot if a mirror disagrees.

## Development

Use Node.js 24 or newer. The commit hook checks all maintained Python and shell
scripts, so install its linters before committing:

```bash
python -m pip install ruff==0.17.3 shellcheck-py==0.11.0.1
```

```bash
npm ci
npm start          # dev server at http://localhost:3000
npm run test:ci    # unit, data and workflow tests
npm run check      # ESLint, Prettier, file size limits and secret scan
python scripts/check-python.py && ruff check . && ruff format --check .
git ls-files -z '*.sh' '.husky/*' ':(exclude)dev/log/**' ':(exclude)docs/**' | xargs -0 shellcheck
npm run build      # production build in build/
npm run test:network:browser # editor and real downloads; ENGINE=firefox|webkit also supported
npm run test:network:issue19 # history, loops, layouts, clipboard and touch regressions
npm run test:network:issue25 # automatic spacing, native arrow pixels, per-link cards and mobile layouts
npm run test:network:issue29 # paired sliders, preserved manual layouts and mirrored reference spacing
npm run test:indicators:browser # daily calendar, source lines, social fallback and mobile layouts
npm run test:network:issue35 # continuous middles, explicit cuts, Apply/share and SVG downloads
npm run test:network:issue37 # own-shaft crossings, 20 seeded networks, pointer focus and worker responsiveness
npm run test:network:issue41 # simple default turns, 20 seeded networks, Apply/share and SVG downloads
npm run test:network:issue43 # neutral zero geometry, network size transitions and random real networks
npm run build:cv   # prints every CV of build/ to build/cv/pdf/ (needs `npx playwright install chromium`)
```

When updating dependencies, review install scripts on every locked platform,
including optional macOS packages. `package.json` records reviews in
`allowScripts`, pinned to the reviewed versions; the regression suite requires a
fresh review when a dependency with install scripts changes version.

`npm run build:cv` fails if:

- a CV for a position takes more than 2 pages;
- a compact CV takes more than 1 page;
- a PDF has no text layer;
- a part of the CV is positioned, which would put its text out of reading order for ATS parsers.

`npm run build:cv -- --verbose rust` prints only the Rust CVs and lists their page counts.

## Updating the data

| What                                                          | Where                                                   |
| ------------------------------------------------------------- | ------------------------------------------------------- |
| Jobs (EN/RU texts, dates, bullets for the CV, tags and roles) | `src/data/experience.js`                                |
| Positions: their jobs, skills, products and CV strengths      | `src/data/positions.js`                                 |
| Education, skills, publications, contacts, featured projects  | `src/data/profile.js` (hand-curated)                    |
| GitHub, npm, crates.io, NuGet and Stack Overflow numbers      | `src/data/github.lino` (generated)                      |
| Daily calendar and personal public source attribution         | `src/data/indicators.lino` (generated)                  |
| Per-language repository source lines                          | `src/data/repositories.lino` (generated)                |
| Habr articles and the blog archive                            | `src/data/habr.lino`, `src/data/posts.lino` (generated) |

The generated files are nested [Links Notation](https://github.com/link-foundation/links-notation) written by [lino-objects-codec](https://github.com/link-foundation/lino-objects-codec) (issue #47); `scripts/lino-data.cjs` reads and writes them, and the `lino-data` plugin of `vite.config.js` turns them into plain objects when the site is built.

To refresh the generated data:

```bash
node experiments/collect-public-profile.mjs # anonymous profile; never use an authenticated self response
node experiments/collect-repositories.cjs docs/case-studies/issue-33/data
node experiments/collect-organizations.cjs docs/case-studies/issue-33/data
node experiments/collect-indicators.cjs      # annual history and public contribution discovery
node experiments/collect-public-calendar.mjs # exact anonymous GitHub profile graph
npm run build:data                          # rebuilds website data from the saved evidence
```

The [issue 33 case study](docs/case-studies/issue-33/README.md) documents the full
refresh, including registry/community/social collectors, public visibility checks,
the repository census and pinned cloc setup. Run that census before rebuilding
new repository snapshots. Data tests reject stale generated files, missing
repository measurements and authenticated private profile settings.

## Deployment

`.github/workflows/github-pages.yml` lints the workflows (actionlint), runs `npm run check` and `npm audit`, then the tests and the build, for pull requests and for pushes to `main`.
It also checks Python and shell helpers, documentation links, workflow security
with zizmor, and JavaScript, Python and Actions with CodeQL. A weekly run audits
the committed lockfile and rechecks the documentation links, which rot without commits. Documentation-only changes skip browser/PDF builds;
`pipeline-status` rejects failures and unexpected skips in every required job;
only in a run that a newer push superseded do the jobs it cancelled warn instead.
A browser matrix checks the network editor, clipboard, touch editing and actual image downloads in Chromium, Firefox and WebKit.
The `test` job prints the CV PDFs with `npm run build:cv`, then uploads the tested build as the GitHub Pages artifact.
On `main`, the `deploy` job publishes exactly that artifact through the Pages deployment API with `.github/actions/deploy-pages`, which retries transient failures to create the deployment (one HTTP 500 failed `actions/deploy-pages@v5` in issue #51), then `scripts/check-deployed-site.sh` fails the run unless https://konard.github.io serves the app.
The probe checks the built commit, JavaScript asset and PDF signature, with a
finite retry budget for CDN propagation. Artifact uploads retry transient network
failures up to three times and fail on authorization errors or missing evidence.
Read jobs cancel superseded runs; deployments share a non-cancelling writer group.

GitHub Pages must be set to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
The generated site is never committed to `docs/`; that directory holds the case studies.

## Case studies

- [`issue-1`](docs/case-studies/issue-1/README.md): the research, requirements, alternatives and decisions behind the site.
- [`issue-7`](docs/case-studies/issue-7/README.md): repositories by field, roles, research and link visuals.
- [`issue-9`](docs/case-studies/issue-9/README.md): link networks, the problem solving diagram and the ecosystem.
- [`issue-11`](docs/case-studies/issue-11/README.md): the experience synced with hh.ru, a CV per position in EN/RU, the PDF styles and the themes.
- [`issue-13`](docs/case-studies/issue-13/README.md): the rain on Safari, the settings page, the liquid glass and futuristic skins, only real references, the full associative stack and the R → R² notation.
- [`issue-15`](docs/case-studies/issue-15/README.md): the new defaults and a test that every setting is applied, the settings layout, the sound design, background layers, each corner of the futuristic frames, presets and saved looks, phones and every screen.
- [`issue-17`](docs/case-studies/issue-17/README.md): the network editor, notation parsers, SVG styling, image downloads, share links and experimental overlap reduction, with browser screenshots.
- [`issue-19`](docs/case-studies/issue-19/README.md): Safari history and clipboard fixes, symmetric loop/marker geometry, middle cuts, scalable arrangements and cross-browser regression evidence.
- [`issue-25`](docs/case-studies/issue-25/README.md): painted-shape spacing, acute arrow tips, balanced endpoints and per-link configuration cards, with archived reports and browser evidence.
- [`issue-27`](docs/case-studies/issue-27/README.md): continuous equal closed gaps, numeric editing, historical URL compatibility and keyboard controls.
- [`issue-29`](docs/case-studies/issue-29/README.md): paired sliders, individual resets, preserved manual layouts and symmetric automatic references, with the inherited requirement audit and cross-browser evidence.
- [`issue-33`](docs/case-studies/issue-33/README.md): dated public indicators, repository and personal source lines, the exact GitHub calendar, social embeds and a complete associative ecosystem audit.
- [`issue-35`](docs/case-studies/issue-35/README.md): continuous link middles during automatic spacing, explicit cut preservation and native browser regressions.
- [`issue-37`](docs/case-studies/issue-37/README.md): self-crossing detection, local spacing with fixed link positions, 20 seeded networks, pointer focus and cancellable background spacing.
- [`issue-41`](docs/case-studies/issue-41/README.md): straight default references, preserved manual turns and reciprocal routes, exhaustive small-network checks and before/after screenshots.
- [`issue-43`](docs/case-studies/issue-43/README.md): neutral reference geometry at zero turns, network traversal across sizes, random real networks and a complete requirement/evidence audit.
- [`issue-54`](docs/case-studies/issue-54/december-20.md) covers the published Link Foundation UI packages, mobile editor checks, network geometry, screenshot comparisons across all routes and remaining upstream reports.
