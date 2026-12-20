# Source reconciliation

The issue and PR had no comments, reviews, inline threads or sub-issues at intake.
The [HH repository tree](https://github.com/konard/hh-job-application-automation/tree/35d16e6dee402c734a21b910120320e60f6e1258)
had two saved CVs. Its examples README distinguishes the public snapshots from drafts.
The copies in src/data/hh are byte-for-byte GitHub contents API responses for examples/cv.en.lino,
examples/cv.ru.lino and data/technology-aliases.lino at that revision. The last CV changes were
[English](https://github.com/konard/hh-job-application-automation/commit/537fa398663f886b56b9709f9bd663c394c85348)
and [Russian](https://github.com/konard/hh-job-application-automation/commit/b53a692061f646c5792e2af7483bc9885471d416)
on November 3. Check git history per path when refreshing.

Both issue attachments say November 6. The English PDF was generated December 10 and the Russian
PDF November 21. Run `python experiments/cv-source.py Konstantin-Diachenko.pdf ./-.pdf` with
pypdf and the two attachments in issue order. See comparison.txt for fingerprints and results.
Each language contains all 158 checked source entries, including tool lists and every nonblank
description line, after case and non-alphanumeric normalization across page breaks. This checks
coverage in one direction. It does not establish that no newer private HH copy exists.
The PDFs include personal details outside the public CV contract and stay outside git.
Use the site's public name and contacts, its education, portfolio and additional roles, and the
owner correction from [PR 60](https://github.com/konard/konard.github.io/pull/60).
The full LinksPlatform project and its shorter HH full-time period are distinct.
