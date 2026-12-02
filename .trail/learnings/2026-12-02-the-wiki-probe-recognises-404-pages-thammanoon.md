---
title: "The wiki probe recognises 404 pages by their heading text, so a reworded 404 page makes it record dead routes as working"
author: Thammanoon
date: 2026-12-02
branch: fix/wiki-probe-404-heading
id: l-16e5194d
scope: repo
status: active
src: agent
touches:
  - tests/wiki-screenshots/signature.ts
  - tests/wiki-screenshots/manifest.ts
  - unit/wiki-screenshots/signature.test.ts
---

## Decided
- 2026-12-02: the frontend's 404 page (moved inside the shell on 2026-11-13) reads "This address doesn't lead to a page". The probe only knew "We can't find that page", so 4 dead routes were recorded as ok for every role and capture saved 404 screenshots into the wiki. Added the new heading to the not-found pattern and removed the dead routes from the manifest.

## Watch out
- When the frontend rewords its 404 / permission-denied / error headings (messages/en.json), update the outcome patterns too, or the probe silently marks those pages ok.
- role-matrix.json is git-ignored probe output: fixing it by hand only helps locally. The manifest is the route list; rerun wiki:probe after changing it.
- A manifest entry with wikiTarget writes straight into wiki pages' images, so a dead route there puts a 404 image on a live wiki page.

In the code:
- tests/wiki-screenshots/signature.ts (OUTCOME_PATTERNS, decideOutcome)
- tests/wiki-screenshots/manifest.ts
- unit/wiki-screenshots/signature.test.ts
