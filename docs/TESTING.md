# Unit tests of the core

The core (`sh3djs/src/core/`, TypeScript converted once from Java) is covered by node:test suites in `tests/unit/core/`, so that
it can be refactored with a safety net. This page: running them, adding a suite, the coverage record, and the rules.

## Running

    npm ci          # once
    npm test        # compiles the core with source maps, runs every tests/unit/**/*.test.mjs under c8, then checks the record

`npm test` sets `TZ=UTC` and `LANG=LC_ALL=C.UTF-8` for the whole run (the tests are deterministic: no network, no real clock). It
runs `npm run test:suites` (the harness compile, then `c8 node --test`, which also writes the titles of the passed tests to
`.coverage/test-names.json`), then `node bin/lib/coverage-record.mjs --check`, then the record check of the signature audit
(`node bin/lib/java-signatures.mjs --check-record`, below).
c8 12.0.0 (exact pin) writes the text table and `.coverage/coverage-summary.json` (both git-ignored; `npm run test:suites` deletes `.coverage/` first, so the record check can only read this run's summary); the core compiled for the tests
is in `.test-build/` (git-ignored). `bin/check-build` runs `npm test` on its copy of the tracked files too.

The harness is `tests/unit/support/core.mjs`: `loadCore()` returns a fresh global object of the page (a vm context) with the page's
pre-core scripts of `dev/index.html` loaded in its order, then the core. `plain()` and `pageArray()` move arrays between the test's
realm and the page's; `pageObject(page, entries)` makes an Object of the page's realm (what a Java Map is in the JS edition: the core's
dispatchers test `instanceof Object` of the page's realm) and `pageError(page, message?)` an Error of that realm (its `.constructor` is the
page's Error, for `instanceof`). `loadCore({ application: ['UserPreferences.js'] })` also runs, after the core, the named hand-written sources
that `sweethome3d.min.js` appends to it (`APPLICATION_SOURCES` of `bin/lib/build-dist.mjs`, read from there), in their page order: for a
core class that needs one, such as a controller, whose preferences must be a `UserPreferences`. c8 does not measure them. Browser APIs are stubbed minimally in `tests/unit/support/browser-stubs.mjs`; a test that needs a stub names it (`loadCore({ stubs: [...] })`).
`.c8rc.json` includes only `.test-build/SweetHome3D.js`: c8 then reports every `.ts` file of its source map. Do not switch it to
including the `.ts` files with `--exclude-after-remap`: c8 12.0.0 then reports every file at 100 % (a bug).

Controller tests take their doubles from `tests/unit/support/controller-doubles.mjs` (its header lists them): real core classes everywhere,
and doubles only for what the application provides (a `UserPreferences` subclass answering localized strings with their keys, a
recording view factory, recording views, a content manager, an undo-edit recorder). A view the controller picks an overload by
(`instanceof` of an interface) carries the `__interfaces` mark, as JSweet marks implementations.

## Adding a suite

Create `tests/unit/core/<folder>/<Class>.test.mjs` (the folder of the class under `sh3djs/src/core/`), `import test from 'node:test'`,
`assert from 'node:assert/strict'`, and `loadCore` from `../../support/core.mjs`. Then run `npm run coverage:record` and commit the
suite and the changed record together. No retries, skips, sleeps or `any`.

## Expected values

An expected value comes from the Java the core was converted from, at commit bb90e71 (`git show
bb90e71:sh3d/src/com/eteks/sweethome3d/model/Wall.java`), or from upstream's JUnit tests, and the test cites file and line. It is never
only what today's TypeScript returns: a test that copies the output of the code proves nothing about the conversion. The exception is
the methods upstream replaced on purpose in its JS edition (`@Replace`): they are tested as written, citing the adapter
(`git show bb90e71:sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/SweetHome3DJSweetAdapter.java`). A defect a test proves is fixed
minimally and gets a line in `docs/FORK.md`, "Defects fixed after the conversion".

## Ported upstream tests

`tests/unit/core/upstream/<UpstreamName>.test.mjs` are ports of the JUnit tests of upstream's `SweetHome3D-7.5-src.zip` that can run
against the JS core; `docs/FORK.md`, "Upstream JUnit tests", classifies all 28 files (ported or not, with the reason). The originals
of the ported files are in `tests/unit/upstream-junit/` (byte-identical, GPL notice inside, with the resource a port reads).
A port keeps upstream's GPL notice, names the Java file in its header, and has the scenarios and expected values of upstream in
upstream's order, citing the Java line of each. Rules:
- Preferences and catalogue: `tests/unit/support/test-preferences.mjs` (`javaDefaultPreferences(page)`, `javaCatalog`, `javaTexturesCatalog`):
  the values of Java's `DefaultUserPreferences` and the catalogue pieces upstream looks up (Java dimensions), each cited to the Java
  or properties file at bb90e71. Load the page with `loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'] })`.
- A Swing interaction is replaced by the controller call the Swing component's own code makes (cited: `HomePane.createActions`,
  `WizardPane`, a spinner's change listener, a table's selection listener); Swing-only assertions are left out and said so in the port's header.
- Views are the doubles of `controller-doubles.mjs`, with only the answers the controller asks (a plan view's scale and pixel length
  as `PlanComponent` gives them, a home view's enabled actions: a Swing action starts disabled).
- A scenario that fails is a defect of the core (fix it minimally, a line in `docs/FORK.md`) or a porting mistake; it is never weakened.
  Where Java's float arithmetic cannot be matched exactly by doubles, the port says so at that assertion.

`tests/unit/core/DefaultUserPreferences.test.mjs` tests the page's JS preferences (`UserPreferences.js`: `UserPreferences`,
`DefaultUserPreferences`, `RecordedUserPreferences`), which have no Java counterpart: its expectations are what the file says and what
the JSON resources hold (read by the test with `fs`). The page code reads its resources with a synchronous `XMLHttpRequest`, stores
with `localStorage` and schedules with `setTimeout`: `loadCore({ stubs: ['XMLHttpRequest', 'localStorage', 'setTimeout'] })` installs
the minimal stubs of `browser-stubs.mjs` (the XHR answers from `sh3djs/resources/` under the folder `ZIPTools.getScriptFolder()` gives
without a document, and records the URLs; the timers are recorded and never run).

## The coverage record

`tests/unit/core/coverage.json` holds, for every core `.ts` file (`types/` excluded; keys are repo-relative paths, sorted), the
covered/total counts of **lines, branches and functions** that `npm test` measures. It is exact, like the typing ratchet
(`docs/TYPING.md`): `npm test` fails when any count differs from the record, above or below, naming the file, the metric and found
against recorded. Lower coverage is a lost test; higher coverage is a gain that must be written down, in the same commit, so the
record never drifts. The file is validated too (every core file present, no extra key, non-negative integers, covered not above total).

    npm run coverage:record     # runs the suites, then rewrites the record from the run

Never edit it by hand. Two clean runs write byte-identical files (`cmp`).

**Coverage drops.** `--write` prints every file whose covered count (lines, branches or functions) fell against the previous record
(`coverage record: DROP <file> <metric>: covered a of b, was c of d`) and exits 1 without writing, unless `--allow-drop` is passed
(`node bin/lib/coverage-record.mjs --write --allow-drop`, after `npm run test:suites`). A drop needs a stated reason in the commit
message (a deleted dead branch, a function removed with its tests); a lost test is not one.

**Why functions too.** c8 counts comment-only and type-only lines of a `.ts` file as covered, so the line percentage is inflated
(`HomeXMLHandler.ts` shows 43 % of lines with 0 % of functions). Interface-only files (`View.ts`, `ShelfUnit.ts`, ...) have no code and
are recorded at 100/100/100 as they are.

**The 100 % rule.** A core class is refactored only when its file is at 100 % of lines, branches and functions in the record: the
tests then pin its behaviour before any change.

## The signature audit

`tests/unit/core/java-signatures.json` lists every Java constructor and method of the core with what upstream's JSweet adapter did with it
(kept, erased and by which rule, replaced), the TypeScript branch each kept shape reaches, and every call of a constructor or overloaded
method checked against the dispatchers; `docs/AUDIT.md` explains it and lists the findings. It is generated by
`bin/lib/java-signatures.mjs` (`npm run audit:signatures`; the Java is read from git history) and `bin/check-build` checks that the
committed file is what the sources generate, so a change to the core that adds, removes or changes a checked call (or what a dispatcher
does) needs `npm run audit:signatures` in the same commit; the file holds no TS or JS line number, so moving code does not. Its unit tests, `tests/unit/java-signatures.test.mjs`, run on small Java and TypeScript fixtures (part of `npm test`).
A wave-1 entry (a constructor, or a shape of an overloaded name) has either `tests: [...]`, the tests that call it, or `exempt` (the record check fails a wave-1 entry of a kept class with neither, and recounts its totals from the members, not from the stored `summary`): an erased shape nothing calls, or a shape "declared only" (an interface shape that no method of the TS or JS sources implements with that many parameters).

**Referencing a test.** Each item of `tests` is `{"file": "tests/unit/core/model/Wall.test.mjs", "test": "<the exact title>"}`
(a subtest: `"parent > child"`); the test's own code, or a helper of its file, must make the call (a shape the core reaches by
itself, through a `super(...)` chain or an object it builds, does not count). `npm test` ends with the record check
(`node bin/lib/java-signatures.mjs --check-record`, `docs/AUDIT.md`, "The record check"), which reads the titles the run passed
from `.coverage/test-names.json` (written by the reporter `tests/unit/support/test-names-reporter.mjs`): a reference to a missing,
renamed, skipped or failing test fails it, and so do titles from a run made on other test files than the tree's (the file
records their digests: run `npm test` again after editing a test).

**The allowlist.** The entries still waiting for their tests carry `"awaiting": true` (none left since Task 7d: the model, io and viewcontroller packages are tested or exempt). It may only shrink:
the record check fails when an entry with no test reference is not on it, when an entry on it has a reference, and when an entry
is on it that is missing from the allowlist of any committed version of the inventory since the allowlist began (read from git
history, by `npm test` in the repository and by `bin/check-build`): a growth that slipped into a commit fails every later run. Writing a test for an entry:
add the test, put its reference in the entry's `tests`, remove the entry's `"awaiting": true`, run `npm run coverage:record`,
and commit the three together (`npm run audit:signatures` keeps both fields). The wave ends with no `awaiting` left. The live
unverified calls each carry `resolved`, the reason, read by hand, why the call reaches its shape; a new or changed one fails the
check until it is read.

## Rules for page/UI code

What the tests found about the converted core, for whoever writes the page (`docs/FEATURES.md`, Known limits):
- Pass **functions** as collection listeners (`addFurnitureListener`, `addWallsListener`, ...) and keep the one you added to remove it:
  an object is wrapped in a new closure at each call and its removal never matches. Property listeners are fine either way.
- Java comparisons of boxed `Float`/`Integer` values with `!=` are read by value in the JS, which is what the Java means.
- For a font size call `deriveStyle$float`: through the `deriveStyle` dispatcher 0, 1 and 2 are read as an `Alignment`.
- The furniture import and modify wizard does not block, so nothing can wait for the pieces it adds; `getRecentHomes()` is always empty.

## Known npm advisories

`npm audit` reports 4 moderate advisories in c8's dependency chain (glob, minimatch, test-exclude, c8). They are dev-only, and the
patterns they concern are the repo's own globs (`.c8rc.json`), never external input. The only fix npm offers is a downgrade of c8 to an
older major, which is not taken. `java-parser` (the signature audit's Java parser) pins `lodash` and `lodash-es` 4.17.21, which have a high
advisory; `overrides` in `package.json` lifts both to 4.18.1, and `npm audit` then reports nothing more.
