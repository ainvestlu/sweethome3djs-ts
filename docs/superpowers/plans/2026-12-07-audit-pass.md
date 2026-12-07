# The audit pass after the viewcontroller wave

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** With every model, io and viewcontroller file at stage 3 and no `any` left in the core, audit the core as a whole and correct
what the waves left inside it: the carry items that belong to the core (42's remainder, 70, 57, 21, the test debts 53 and 68), the
closing docs' stale figures, and whatever an independent review of the whole core finds. Page code, vendored code and Steps 2-3 stay
carried.

**Architecture:** The same process and gates as the four viewcontroller plans: behaviour changes only through numbered defects that make
the TypeScript do what the Java at bb90e71 does, every commit passes every gate, every file stays at stage 3 and strict-clean. Tooling and
docs first, then the model sweep, then the style pass, then the independent review and its fix wave, then the close.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3, esbuild 0.25.12, Playwright 1.63.0, OpenJDK 21 (local, expected values only).

**Spec:** `docs/superpowers/specs/2026-11-23-model-refactor-design.md` ("The rule, changed", "Design", "Gates").

What the wave carried is in `docs/REFACTOR.md`, "Next: carried from the viewcontroller wave"; the rulings of viewcontroller plans 1-4 hold
(V1-*, V2-*, V3-*, V4-*), above all V4-T2-F1 (every Java float parameter rounded at entry), V4-T3-C1, V4-T3-F2, V4-T5-F1, V4-D and V4-T7-F3.

## Global Constraints

- **Repo and commits.** `<repo>`, branch `main`, no remote: never push, never amend. Commit with
  `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`, each message ending with exactly
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Counts in messages are measured, after the run.
- **Gates before every commit:** `npm test`; `bin/build` then `bin/check-build`; `npm run e2e` when `sh3djs/dist` or page code changes;
  `npm run audit:signatures` and `npm run coverage:record` with every core edit; `--allow-drop` only with its measured reason. Never commit
  on a failing gate. No Docker, never `npx playwright install`, never deploy `dev/`, no new dependency.
- **Expected values** from the Java at bb90e71, upstream's JUnit, or OpenJDK 21 output under `TZ=UTC` with the program in a fixture's `#`
  lines; never from what the TypeScript returns. No claim ("Java does X", "no witness", "unreachable", "dead") without an OpenJDK run kept
  in a fixture or a proof from the Java's code stated in the ruling.
- **Defects:** a failing test citing the Java, then the fix, then a `docs/FORK.md` section and index row (numeric order); numbering from
  **559**; one commit per defect; tag `(AP-Tn, defect N)`. Every reachable mismatch is fixed, model files included; page and vendored code
  are carried with an asserted divergence.
- **Stage 3 everywhere:** every file stays at 100/100/100 (apart from emitted), on the strict list, no `any`, no JSweet idiom
  (`bin/lib/strict-check.mjs --check`).
- **Rulings** named `AP-T<task>-<n>`, each with its cost if wrong. The user's standing preference: the cleanest code — one style across the
  core, no dead code, no duplicated bridge.
- **Workers:** implementers on sonnet, reviewers on opus (the user, 2026-12-06). No subagents. Scratch outside the repo, kept small. Never
  a poll loop `while pgrep -f "<x>"` (it matches itself); wait on a PID or a file. Before a docs commit, `git diff --stat` and read each doc
  file's deletion count.

## Rulings made writing this plan (each can be undone)

- **AP-A, scope.** The core only (`sh3djs/src/core/`, `core.js` and its d.ts, the tooling under `bin/lib/`, the core's tests). Page code
  (`sh3djs/src/*.js`), vendored libraries (`sh3djs/lib/vendor/`) and Steps 2-3 stay carried (items 12-19, 25-26, 28-29, 33-35, 39-40, 43, 45,
  60-61, 63, 65-66, 72-74). Item 67 (a Java identity hash's order) stays carried: a JS edition cannot reproduce it.
- **AP-B, the model sweep (item 42).** Rather than wait for a controller to reach a class, sweep every public constructor and mutator of
  the 62 model files for a Java `float`/`Float`/float-array parameter stored or used unrounded, and fix each class found (one defect per
  class), the two `HomeFurnitureGroup` constructors and `BackgroundImage.getScale` included. Cost: model edits with no controller witness
  (V4-T2-F1 applies: Java's float semantics at entry, witness or not).
- **AP-C, the style pass (item 70)** brings `model/` and `io/` to the controllers' style (V3-FR-4), then the idiom gate refuses typed
  `@param {`/`@return {` tags and `@private` in strict-listed files, as item 70's closing condition says.
- **AP-D, an independent review of the whole core** (opus) after Tasks 1-4, then one fix wave and one re-review, as a plan's final review.

---

### Task 1: Docs and ledgers

- [ ] Plan 4's parked minor (V4-FR-9): the stale "1025 scenarios" and items 76/52 listed as left at `CLAUDE.md:43-45`,
  `docs/REFACTOR.md:1229-1231`, `:1242`, `:1255`; measure and correct.
- [ ] Confirm that every ruling recorded in the controller ledgers of the viewcontroller plans
  (`.superpowers/sdd/2026-12-02-viewcontroller-batch1/progress.md`, `2026-12-03-viewcontroller-batch2/`, `2026-12-03-viewcontroller-batch3/`, `2026-12-04-viewcontroller-batch4/`) is in
  `docs/REFACTOR.md`; write any missing one under its plan's rulings (with its cost). Report the table (ruling → REFACTOR line).
- [ ] Commit the docs.

### Task 2: The model sweep (AP-B, item 42)

- [ ] For each of the 62 model files, list every public constructor and mutator with a Java `float`/`Float`/float-array parameter
  (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/<Class>.java`) and check the TypeScript rounds it at entry (arrays by V1-T7-1).
  Keep the list as a fixture or a test table.
- [ ] Each class found unrounded: a defect, test first (a double that is not a float, the stored value `Math.fround` of it, a setter given
  the stored float's twin firing nothing), one commit per class. Includes the two `HomeFurnitureGroup` float-angle constructors and
  `BackgroundImage.getScale`.
- [ ] Close item 42.

### Task 3: Bridges, tooling and test debts (items 57, 21, 53, 68)

- [ ] Item 57: the core's `UnsupportedOperationException` bridge (`core.js:73`) becomes an Error with `__classes`, like the other exception
  bridges; its users and tests follow.
- [ ] Item 21: `bin/lib/java-signatures.mjs` follows an alias of an alias to a tuple; a test of the audit on a fixture class.
- [ ] Items 53 and 68: the test debts as they read (undo/redo tests recording the model's own events; plan 3's review debts), each test
  red when the line it pins is reverted.

### Task 4: The style pass of model/ and io/ (AP-C, item 70)

- [ ] Bring every strict-listed `model/` and `io/` file to the controllers' style: no typed `@param {…}`/`@return {…}`, no `@private`, no
  empty doc blocks, `) {` spacing, `as T` casts only, no redundant cast after an `instanceof`. A mechanical pass: no behaviour change,
  every expected line unchanged, the dist differing only where an emitted statement changed (say which).
- [ ] The idiom gate (`bin/lib/strict-check.mjs`) refuses typed tags and `@private` in strict-listed files, tested both ways; close item 70.

### Task 5: The independent review of the whole core (AP-D)

- [ ] An opus reviewer reads the whole core (`sh3djs/src/core/`, `core.js`) for one style, leftover idioms the gate misses, duplicated
  bridges, and Java fidelity at sampled paths (OpenJDK runs), and checks the closing docs against the tree. One fix wave for its findings,
  one re-review.

### Task 6: Close the audit pass

- [ ] `docs/REFACTOR.md`: a section "The audit pass" (what was found and fixed, the measured numbers), its rulings, the carry list updated.
  `docs/FORK.md`: the rows, each `git log --grep` checked. `docs/TYPING.md`: the numbers. `CLAUDE.md` Status: the audit pass done.
- [ ] Run all gates on a clean tree, then commit `docs: the audit pass done`.
