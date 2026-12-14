# The page-code wave, plan 4: the files that save, open and configure

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert into strict TypeScript the page files that save and open homes and hold the settings and catalogues:
`ContentDigestManager.js`, `DefaultTexturesCatalog.js`, `DefaultFurnitureCatalog.js`, `UserPreferences.js` (with
`DefaultUserPreferences`, `DefaultPatternTexture`, `RecordedUserPreferences`), `HomeRecorder.js` (split into a worker half and a page
half, the save worker becoming its own file) and `DirectHomeRecorder.js`, each against its Java original where one exists, with the
defects found fixed and numbered.

**Architecture:** Every converted file but the worker half joins the logic project (`sh3djs/tsconfig.logic.json`), appended to its
`files` in dependency order, one file per global (P3b-D) under `sh3djs/src/` (the page files of the logic project live there, as
`ShapeTools.ts` and `LengthUnit.ts`). The ambient `UserPreferences` and `DefaultUserPreferences` classes of the logic project's
declaration file go when their sources compile in (about 40 core files type against them, so no downstream project can hold them).
`HomeRecorder` is split: the zip writing the save worker runs becomes `HomeZipWriter` in the recorder project, loaded by a worker
entry file of its own (no blob, item 79); `HomeRecorder` (page half) extends nothing the worker needs and lives in the logic project.
`IncrementalHomeRecorder.js` stays JavaScript: it reads `HomePane` and `FurnitureTablePanel` at load (not yet converted, later in the
bundle) and a `private static` of `PlanController`; it waits for the view files (ruling P4-B).

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3, esbuild 0.25.12, Playwright 1.63.0, OpenJDK 21.0.13 (expected values
only; the Java of bb90e71 run in the existing harness).

**Spec:** `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`, section 8 ("the save worker becomes its own file") and its
dated note of 2026-12-13. Base: `main` at the commit that adds this plan (after `docs: the page-code wave, plan 3c, done` and its merge
72591bc); Task 1 records its id in P4-T1-1. Survey: the measurements this plan quotes (lines, consumers, coverage) were taken at 72591bc.

## Global Constraints

- **Repo and commits.** `<repo>`, branch `main`; the repository has a public remote, which only the owner pushes to: workers never
  push, never amend. Commit with `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`,
  each message ending with exactly `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` (the owner's standing rule for this
  project, whatever model wrote the commit). Counts in messages are measured, after the run.
- **Gates before every commit, each commit passing them alone:** `timeout 1500 npm test`; `bin/build` then `bin/check-build`;
  `node bin/lib/strict-check.mjs --check`; `timeout 900 npm run e2e` after the last code edit; `npm run audit:signatures` and
  `npm run coverage:record` with every TypeScript edit, the record in the same commit (`--allow-drop` only with its measured reason in
  the message); `node bin/lib/bridge-names.mjs --check --family all` and `npm run names:java` print `total: 0`;
  `grep -c '^## Next: carried from the viewcontroller wave' docs/REFACTOR.md` prints 1. No Docker, never `npx playwright install`,
  never deploy `dev/`, no new npm dependency.
- **Converted files** meet the core's bar from birth: on `sh3djs/strict-files.json`, `tsc --strict` clean, no `any`, no JSweet idiom,
  the audit pass's one style, the page bans of P1-T2-1, 100/100/100 in the coverage record (apart from `emitted`), in exactly one project,
  keep-names in the bundle, both global-names gates, each file its own load-order part. The upstream header stays under the line of
  P1-T1-7 (`Converted from Sweet Home 3D JS 7.5.2's <file> on <date>, modified for sweethome3djs-ts (docs/FORK.md); upstream's header
  follows.`).
- **Expected values** (P3b-E's order): (1) the Java at bb90e71 (`git show bb90e71:sh3d/src/...`: `ContentDigestManager.java`,
  `DefaultFurnitureCatalog.java`, `DefaultTexturesCatalog.java` with their `.properties`, `UserPreferences.java`,
  `DefaultUserPreferences.java` with `DefaultUserPreferences.properties`, `PatternsCatalog.java`, `HomeFileRecorder.java`), cited
  file:line, values printed by the OpenJDK 21 harness and committed as fixtures with their `#` program lines; (2) OpenJDK 21 for a JDK
  class a member stands for (`MessageDigest`, `Locale.toString`, `SimpleDateFormat`, `java.util.zip` readers); (3) where neither exists
  (the browser persistence, the async API, the worker), the base JavaScript, cited by line. Never from what the TypeScript returns.
- **Names:** P3-A's rules and the owner's decision (2026-12-13): Java-style names become plain TypeScript names; the Java-pinned tests
  keep naming the Java class they are checked against. Members a string reaches (`this.controller[this.controllerMethod]`,
  `getLocalizedString(ClassOf, key)` with `__class`) are kept or replaced by a typed table, ruled per task.
- **Page JavaScript not yet converted** is edited only to rename references and to delete a `// Requires <file>` line.
- **Upstream text** (licences, catalogues, `localization*.json`, `sh3djs/resources/`) is never edited.
- **Behaviour does not change** except by a numbered defect: a failing test citing the reference, the fix, a `docs/FORK.md` section and
  index row, numbering from **658**; tag `(P4-Tn, defect N)`. A defect's page effect is described as it is (latent if no page path
  reaches it). Saved homes: a home saved by the base opens unchanged and one saved after opens in the base (the golden round trips and
  the e2e baseline "opens a home saved before the conversion").
- **Rulings** named `P4-T<task>-<n>`, each with its cost if wrong, under the column-0 heading `## The page-code wave, plan 4` that Task 1
  creates in `docs/REFACTOR.md` (after plan 3c's section, before `## Next: carried from the viewcontroller wave`). Inherited: P1-A to
  P3c-G and their task rulings. The owner's standing preference: the cleanest code, no dead code (P3b-H).
- **Workers:** implementers on sonnet, reviewers on opus; each task in a worktree under the scratchpad (node_modules symlinked), merged
  into `main` one at a time; e2e on 127.0.0.1:8295 (if busy, run other gates and retry; never kill another process; 127.0.0.1:8080 and
  :8317 are the owner's). Every command in the foreground under `timeout`: no Monitor, no background shell, no `sleep` or wait loop; no
  process left behind. The system temp folder is RAM-backed: keep scratch small.

## Rulings made writing this plan (each can be undone)

- **P4-A, the projects.** `ContentDigestManager`, the catalogues, the preferences and `HomeRecorder` (page half), `DirectHomeRecorder`:
  the logic project, appended in that order (the catalogues and the page half read the digest manager; `UserPreferences` builds the
  catalogues; `DirectHomeRecorder` extends `HomeRecorder`). `HomeZipWriter` and the worker entry: the recorder project (the worker chain
  loads `zip.min.js` and `recorderworker.min.js` only, no bridges, no logic). Cost: a project is a config and a table row.
- **P4-B, `IncrementalHomeRecorder` waits.** It reads `HomePane.*`, `FurnitureTablePanel.*` at load and `PlanController`'s `private static
  SCALE_VISUAL_PROPERTY`; neither the logic project (earlier in the bundle) nor the view project (compiled before those page files)
  can hold it. It is built only when `writeHomeEditsURL` is set (no e2e path); its JSON keys stay pinned by `recorder-keys.test`
  (item 12). It is listed in the carry list with its blockers. Cost: 744 lines stay JavaScript until the view files are converted.
- **P4-C, the `HomeRecorder` name.** The page class takes the name: `src/HomeRecorder.ts` holds `class HomeRecorder` and, after it,
  `namespace HomeRecorder { Type }` (moved from `core/model/HomeRecorder.ts`, whose empty `interface HomeRecorder {}` goes: the class
  is the type; TS2433 forbids a namespace merging with a class in another file). The signature inventory's `HomeRecorder` rows follow
  the move (`audit:signatures`); if the inventory cannot follow without exempting a row, Task 6 keeps the class in
  `core/model/HomeRecorder.ts` instead and rules why. The worker half is `HomeZipWriter`. Cost: a file move, compiler-checked.
- **P4-D, the worker is its own file (item 79).** `lib/recorderworker.min.js` is loaded by `new Worker(...)` from its URL with an entry
  of the recorder project that listens for the page's messages; the blob text, its `importScripts` of `URLContent.js`/`HomeRecorder.js`
  (stale since P3b-T4-9) and the CSP's temporary `worker-src blob:` go; the dev router and the e2e CSP guard allow `worker-src 'self'`
  only. The page sends the worker data records (`{ url }` or `{ blob }`), not class instances (a structured clone drops prototypes).
  Cost: a host serving `lib/` elsewhere passes the worker's URL (a configuration value).
- **P4-E, `DirectHomeRecorder` converted, its protocol kept.** It talks to the dev PHP scripts (`writeData.php`, `listHomes.php`,
  `deleteHome.php`, which delete by GET); the contract of spec section 5 (no write by GET) is Step 2's server, which replaces these calls.
  The GET delete is kept and listed in the carry list for Step 2; its three IndexedDB copies use the shared helper of Task 5. Cost: one
  task whose protocol Step 2 replaces.
- **P4-F, the storage URLs once.** The `localstorage:` and `indexeddb://db/store?key=` parsers and the IndexedDB open/upgrade code,
  copied in `HomeRecorder`, `DirectHomeRecorder`, `UserPreferences` and the recorder project's URL contents, become one typed module of
  the recorder project (both chains read it), written in Task 5 and adopted by Tasks 6-7. Cost: none.
- **P4-G, carried items.** 84 (a three-letter language: what `Locales.getDefault()` gives `UserPreferences`), 26 (`getPhotoRenderer`,
  `setPhotoRenderer`, `PHOTO_RENDERER`: declared by the declaration file and called by the photo and video controllers, missing in the
  page class: added as Java's), 45 (re-measured; closed if already fixed by defects 361-362), 17 and 39 (the catalogue: Java-checked
  defects), 13 (`__proto__` in `searchContents`: fixed in Task 6), 77 (closes with Task 6: no JavaScript left in the worker chain),
  79 (Task 6), 91 (the `%` escaping of `CoreTools.format` callers kept).

## Review Focus

1. **Homes saved and opened.** The split moves the save to a worker file: a home saved after Task 6 must open byte-for-byte equal in
   content (entries, names, order, compression levels) to one saved at the base, and the base must open it (golden round trips, the
   e2e worker save and baseline). A failed content fetch during a save must end the save with an error, never hang or zip an error page.
2. **Preferences kept.** A user's stored preferences (localStorage, IndexedDB, server) written by the base are read after the
   conversion with every value (units, language, magnetism, recent homes, ...); a corrupt stored value is reported, not a silent stop.
3. **The catalogue.** Every piece and texture of the default catalogues has the same dimensions (to the float), flags, sashes, lights,
   shelves, dates and texts as Java's `DefaultFurnitureCatalog` reads them from its `.properties` (items 17, 39), and as the base,
   but for the numbered defects.
4. **The type swap.** Removing the ambient `UserPreferences` declaration may expose differences the declaration hid: every core file
   compiles against the real class, no member is lost (the declaration's member list is the checklist), the page's 13 readers run.
5. **Script order and globals.** New files of the logic project each a load-order part; the worker chain reads no bridge or logic global
   (`chainProblems`) and runs from its own URL under `worker-src 'self'`; the smoke probe lists the globals added and removed.

---

### Task 1: pre-flight, stubs and the harness

**Files:** `tests/unit/support/core.mjs` (a converted page file is compiled in, so `loadCore({ application: [...] })` stops naming it:
drop the names as each task converts its file, as plan 3b dropped `'CoreTools.js'`); `tests/unit/support/browser-stubs.mjs` (or the
module the stubs live in): `crypto.subtle.digest` (SHA-1, SHA-256), `Worker` from a URL (message passing, `terminate`), an IndexedDB
cursor and version change if missing; each new stub one case in `tests/e2e/stub-fidelity.spec.ts` (P3b-F); `docs/REFACTOR.md` (the
section; P4-T1-1 records the base).

- [ ] **Step 1:** The stubs, each with its fidelity case comparing Chromium's answers to the stub's on the same call sequence.
- [ ] **Step 2:** Every gate; commit `test: the stubs plan 4 needs, with their fidelity cases (P4-T1)`.

### Task 2: `ContentDigestManager`

**Files:** create `sh3djs/src/ContentDigestManager.ts`; delete `ContentDigestManager.js`; the logic project's `files`;
`APPLICATION_SOURCES`; tests `tests/unit/page/ContentDigestManager.test.mjs`; FORK; the record and strict list.

**Known defects to pin first:** the file sets `ModelManager.instance = null` (`ContentDigestManager.js:36`) where it means its own
singleton; a failed request in `getURLContentDigest` (no `error` listener, no status check) leaves the caller waiting forever and an
error answer's body is digested; without `crypto.subtle` (an insecure origin) `computeContentDigest` throws inside an async callback.
The IE 11 branches (`msCrypto`, `digest.result`) are below the page's floor (P3b-H).

- [ ] **Step 1:** Expected values: Java's `ContentDigestManager.java` on archive entries (the digest of a zip's entries, the
  `LICENSE.TXT` rule, entry order) and SHA-1 from `MessageDigest`; the base for the async API.
- [ ] **Step 2:** The defects, each failing first; the conversion; every gate; commit(s) tagged `(P4-T2, defect N)`.

### Task 3: the two catalogues

**Files:** create `sh3djs/src/DefaultTexturesCatalog.ts`, `sh3djs/src/DefaultFurnitureCatalog.ts` (the shared `getOptionalString`,
`getKey` and `PropertyKey` helpers once); delete the `.js`; tests; a Java differential fixture: bb90e71's `DefaultFurnitureCatalog.java`
and `DefaultTexturesCatalog.java` read their `.properties` in the OpenJDK 21 harness, every piece and texture printed (dimensions as
floats, flags, sashes, light sources, shelves, creation date, texts), and the TypeScript reading the page's JSON catalogue prints the
same lines; items 17 and 39 as defects.

- [ ] **Step 1:** The fixture and the differential test on the base JavaScript (divergences asserted as ours, Java's value cited).
- [ ] **Step 2:** Each divergence a numbered defect; the conversion; every gate; commits tagged `(P4-T3, defect N)`.

### Task 4: `UserPreferences`, `DefaultUserPreferences`, `DefaultPatternTexture`

**Files:** create `sh3djs/src/UserPreferences.ts`, `DefaultUserPreferences.ts`, `DefaultPatternTexture.ts`; the declaration file loses
its `UserPreferences` and `DefaultUserPreferences` classes in the same commit (its member list is the checklist: no member lost); about
56 test files stop naming `'UserPreferences.js'` (mechanical); tests against `UserPreferences.java`, `DefaultUserPreferences.java` and
its `.properties` (existing `test-preferences.mjs` cites); items 84, 26, 45.

- [ ] **Step 1:** Coverage of the base to 100 % of what the Java oracle defines (the persistence class apart, Task 5).
- [ ] **Step 2:** The defects (items 84, 26 as Java's), the conversion, the declaration removal; every gate; commits tagged
  `(P4-T4, defect N)`.

### Task 5: `RecordedUserPreferences` and the storage module

**Files:** create the recorder project's storage module (P4-F: the typed `localstorage:` / `indexeddb://` URL parser and the IndexedDB
open, upgrade, get, put, delete and list helpers; the recorder project's URL contents adopt it), `sh3djs/src/RecordedUserPreferences.ts`;
tests (one case per stored preference: written by the base, read back after; corrupt values; a full storage).

**Known defects to pin first:** `readPreferences` parses a corrupt stored value outside its `try` in the XHR and IndexedDB paths, so
`addListeners` never runs and the preferences stop persisting; `writePreferences` retries a failing write every 10 s forever and marks
the properties written before the write succeeds; the localStorage branch deletes its pending flag twice.

- [ ] **Step 1:** The storage module with its tests; the recorder project's contents adopt it (no behaviour change, or a defect).
- [ ] **Step 2:** The defects, the conversion; every gate; commits tagged `(P4-T5, defect N)`.

### Task 6: `HomeRecorder` split and the worker file

**Files:** create `sh3djs/src/recorder/HomeZipWriter.ts` and the worker entry (recorder project), `sh3djs/src/HomeRecorder.ts` (logic
project, P4-C); delete `HomeRecorder.js` and `core/model/HomeRecorder.ts` (or keep it per P4-C); `bin/lib/build-dist.mjs`
(`RECORDER_WORKER_SOURCES` empty: item 77 closes), `bin/lib/dev-router.php` and the e2e CSP guard (P4-D), `smoke.spec.ts`'s globals,
`class-names.test`, `global-names.test`, `load-order.test`, `core.test`; tests against `HomeFileRecorder.java` (entry names, order,
naming of contents), the golden round trips, the 26 zip call-site tests.

**Known defects to pin first:** `readHome` calls `observer.progression(percentage)` where the signature is `(part, info, percentage)`;
`writeZipEntry` has no `error` listener and no status check (a failed fetch hangs the save; a 404 page is zipped as a model or
texture); a digest error in `replaceHomeContents`' localStorage branch keeps the home from ever opening, its IndexedDB branch hangs with
no `indexedDB` and no `homeError`, and the cache flag is set before the digests finish; `generateZip` throws inside an async callback;
item 13 (`__proto__`).

- [ ] **Step 1:** The defects, each failing first, on the base.
- [ ] **Step 2:** The split and the worker file; every gate (the e2e worker save and baseline unchanged); commits tagged
  `(P4-T6, defect N)`.

### Task 7: `DirectHomeRecorder`

**Files:** create `sh3djs/src/DirectHomeRecorder.ts`; delete the `.js`; tests through the storage stubs and the async XHR stub (save,
list, delete; the e2e "save as, list, delete" unchanged); the carry list (P4-E: the GET delete for Step 2).

- [ ] **Step 1:** Coverage of the base; the defects found; the conversion adopting the storage module; every gate; commit tagged `(P4-T7)`.

### Task 8: close, final review and its fix wave

**Files:** `docs/REFACTOR.md` (closing account, measured; carry items 13, 17, 26, 39, 45, 77, 79, 84 updated; `IncrementalHomeRecorder`
listed with its blockers), `docs/TESTING.md`, `docs/TYPING.md`, `docs/FORK.md`, `docs/PAGE-WAVE.md` (regenerated), `CLAUDE.md` (Status),
`README.md`.

- [ ] **Step 1:** An independent review of the whole plan's diff on opus, with the Review Focus: it saves and opens the fixture homes in
  Chromium at the base and at the close (and across: base-saved opened by the close, close-saved opened by the base) and compares the
  archives' entries, and reads stored preferences written by the base.
- [ ] **Step 2:** One fix wave, then a re-review of the fixes.
- [ ] **Step 3:** The docs, figures measured after the last fix. Every gate. Commit `docs: the page-code wave, plan 4, done`.
