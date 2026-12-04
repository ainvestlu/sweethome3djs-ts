# sweethome3djs-ts: project rules

A browser home-design editor, forked once from Sweet Home 3D JS 7.5.2 + Sweet Home 3D 7.5 (GPL v2+; the Java core was converted once to TypeScript). Own repo, standalone
(inside another repository it is git-ignored). Spec: `docs/superpowers/specs/2026-11-20-render-fork-design.md`.

## Rules
- **One-time fork.** No upstream tracking or merging; imported once, sources and checksums in `docs/FORK.md`. Keep every upstream
  licence notice.
- **Never deploy `dev/`.** It holds upstream's PHP scripts (`writeData.php`, `listHomes.php`, `deleteHome.php`): no auth,
  arbitrary file write from `$_GET['path']`, delete via GET. Localhost only. Nothing is deployed until Step 2's design is built.
- **Rebuild after any change** in `sh3djs/src` (the TypeScript core in `sh3djs/src/core/` included): `npm run build`, then `npm run check:build`
  must pass; commit sources and the generated output (`sh3djs/dist/`, committed and compared by `bin/check-build`) together.
- **Typing ratchet:** the `any` count and the `@ts-expect-error` count of `sh3djs/src/core` (`types/` excluded) never rise above and must equal
  `sh3djs/typing-debt.json` (`bin/check-build` fails when higher or lower); a commit that removes `any`s or directives lowers the numbers in the
  same commit. Never write `@ts-ignore` or `@ts-nocheck` (any one fails the check). `docs/TYPING.md`.
- **Core unit tests** (`tests/unit/core/`, `docs/TESTING.md`): every expected value comes from the Java at bb90e71
  (`git show bb90e71:sh3d/src/...`) or upstream's JUnit tests, cited as file:line in the test, never only from what the TypeScript returns
  today (`@Replace` methods are tested as written, citing the adapter). The coverage record `tests/unit/core/coverage.json` (lines,
  branches, functions and set-aside counts per core file) is exact: `npm test` fails when the run is above or below it; regenerate it only with
  `npm run coverage:record`, in the commit that changes the tests. A core class is refactored in three stages, each its own commit(s)
  passing every gate: 1. cover (100 % of lines and functions and of the real branches; the four leftover kinds, field-default
  guards, dispatch operands Java cannot reach, lazy statics and overload throws, are set aside by the checker
  `bin/lib/set-aside.mjs`, never by hand, and the record's `setAside` stores the counts); 2. remove the leftovers (100 % / 100 % / 100 %, nothing set aside, no leftover left in the source, which the record's
  `leftovers` counts, every stage-1 test unchanged); in every stage, two branches of tsc's ES5 output no call runs (`super(...) || this`, a namespace's `X || (X = {})`) are
  recorded apart by the checker as `emitted` and left out of the 100 % (Ruling H, 2026-11-25); 3. refactor (100 % / 100 % / 100 % before and after every commit; the stage-3 commit adds the file to the strict list
  `sh3djs/strict-files.json`, sorted, which it never leaves: each listed file compiles with no `tsc --strict` error,
  `docs/TYPING.md`, "The strict list"). `npm run refactor:status` shows each model file's and each `io/` file's stage (3 = stage 2 and on the strict list) (`docs/TESTING.md`, "Refactoring a class: the three stages"). A core edit regenerates the signature inventory
  (`npm run audit:signatures`) and the coverage record (`npm run coverage:record`) in the same commit; `npm test` also refuses a drop
  in coverage unless `--allow-drop` is given with a reason in the commit (`docs/TESTING.md`).
- **Pins:** npm versions exact (`esbuild` 0.25.12, `typescript` 5.9.3, `@playwright/test` 1.63.0, `--save-exact`). No Docker. Never run
  `npx playwright install` (Chromium 1243 is already installed).
- **Commit identity:** `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit ...`; end messages with the
  Co-Authored-By line. The GitHub remote is created by the user.
- `.superpowers/` (controller scratch) is git-ignored: never commit it.

## Status
Step 1 (fork and build) is done: the upstream code is imported, `bin/build` builds it (Node only: tsc and esbuild, no Java, no Ant),
`bin/dev-serve` serves a localhost harness and the e2e smoke test passes. Step 1b (remove Java) is done: Java, JSweet and Ant are
removed, the core is TypeScript in `sh3djs/src/core/` and builds with TypeScript 5.9.3 (target ES5), and its typing debt is recorded and
ratcheted (`docs/TYPING.md`). Gates, from the repo root: `npm ci`, `npm test` (the unit suites under c8, then the exact coverage record), `bin/build`, `bin/check-build` (it runs the typing ratchet, the signature inventory check (`--check`), `npm test` and the history check of the allowlist (`--check-record --git`) on its copy of the tracked files, pins the upstream JUnit originals by sha256, and runs `bin/lib/strict-check.mjs`: `--check` on the copy, the strict list well formed and strict-clean, and `--history` against the repository, no file ever listed has left it), `npm run e2e`.
Step 1c (core unit tests, first wave) is done: `docs/TESTING.md` (suites, coverage record, ported upstream JUnit tests), `docs/AUDIT.md`
(signature audit), `docs/FORK.md` (the defects fixed).
Step 1d (model refactor, `docs/REFACTOR.md`) is done, in four plans: all 62 model files at stage 3 (`npm run refactor:status`, every one on the strict list), defects 16-219 fixed (105-219 by plan 4, 210-219 in its final review's fix round, `docs/FORK.md`), typing debt 2244 `any` at its close (`sh3djs/typing-debt.json`; 0 in the model). The io wave (2026-11-30 to 2026-12-01, `docs/REFACTOR.md`, "The io wave") is done: the 4 files of `sh3djs/src/core/io/` (`XMLWriter`, `ObjectXMLExporter`, `HomeXMLExporter`, `HomeXMLHandler`) are at stage 3 and on the strict list, defects 220-290 fixed (Step 1d and the io wave: 16-290), typing debt 1840 `any` (0 in the model and in `io/`), and a saved home now writes and reads Java's floats (`3.1415927`, ruling P5-C). The viewcontroller wave's plan 1 (2026-12-02 to 2026-12-03, `docs/REFACTOR.md`, "The viewcontroller wave, plan 1") is done: 30 of the 45 `viewcontroller/` files at stage 3 and on the strict list (the views and interfaces, `LocalizedUndoableEdit`, the photo, video and wizard families, the choice and catalogue controllers; `npm run refactor:status` shows them), defects 291-339 fixed (Step 1d, the io wave and plan 1: 16-339; 338-339 came in plan 1's final review fix round), typing debt 1536 `any` (0 in the model, in `io/` and in those 30 files), and the model's Java `float` parameters (item 23) now round to floats. The viewcontroller wave's plan 2 (2026-12-03, `docs/REFACTOR.md`, "The viewcontroller wave, plan 2") is done: 40 of the 45 `viewcontroller/` files at stage 3 and on the strict list (plan 1's 30 and the ten controllers `CompassController`, `ObserverCameraController`, `Home3DAttributesController`, `LevelController`, `UserPreferencesController`, `PolylineController`, `LabelController`, `DimensionLineController`, `WallController` and `RoomController`; `npm run refactor:status` shows them), defects 340-396 fixed (Step 1d, the io wave and plans 1-2: 16-396; 395-396 came in plan 2's final review fix wave), typing debt 1387 `any` (0 in the model, in `io/` and in those 40 files), and the model floats those controllers reach (`Level`, `TextStyle`, `Baseboard`, `HomeEnvironment`) now round to floats. The viewcontroller wave's plan 3 (2026-12-03 to 2026-12-04, `docs/REFACTOR.md`, "The viewcontroller wave, plan 3") is done: 44 of the 45 `viewcontroller/` files at stage 3 and on the strict list (plan 2's 40 and `HomeController3D`, `FurnitureController`, `HomeFurnitureController` and `HomeController`; the 45th, `PlanController`, is at stage 0), defects 397-449 fixed (Step 1d, the io wave and plans 1-3: 16-449), typing debt 727 `any` (all in `PlanController`; 0 in the model, in `io/` and in those 44 files), the model floats those controllers reach rounded (defects 397-407), and the strict check (`bin/lib/strict-check.mjs --check`) now also refuses an `any` and a JSweet idiom in a listed file. The next plan is viewcontroller plan 4 (`PlanController` alone, 19140 lines), after an audit pass over plans 1-3, from `docs/REFACTOR.md`, "Next plan (viewcontroller plan 4): carried from plan 3" (plan 3's rulings, V3-A to V3-F, V3-T1-1 to V3-T8-N: "Rulings of viewcontroller plan 3"; plan 2's, V2-A to V2-T7-N and V2-FR-1 to V2-FR-3: "Rulings of viewcontroller plan 2"; plan 1's: "Rulings of viewcontroller plan 1"; the io wave's: "Rulings of the io wave"; plan 4's of Step 1d: "Rulings of plan 4").
Steps 2 (security and logins study, host backend, typed JS) and 3 (a custom interface) are pending.
