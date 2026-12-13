# The page-code wave, plan 1: the pipeline, the gates and a CSP-strict dev page

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the build, the unit harness and every gate ready for page files written in strict TypeScript, prove it on the first
page file (`ShapeTools`), serve the dev page with no inline style or script under a strict Content-Security-Policy, measure what
the later plans need, and delete the two page files that no bundle ships.

**Architecture:** The page keeps classic global scripts, target ES5 and `outFile` (measured: the page is ES5 already, and modules
would mean rewriting the core's global access, the vm harness and the bundle order). `sh3djs/tsconfig.core.json` becomes the
**logic** project: the core plus every converted page file that holds logic (tested at 100 % under the coverage record). DOM and
WebGL files will form a **view** project that references it (created by the first plan that converts one; e2e-covered). During the
wave converted TypeScript compiles first and the remaining JavaScript is concatenated after it, in today's bundle order; files are
converted leaves first, so a converted file never needs a declaration of unconverted JavaScript.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3, esbuild 0.25.12, Playwright 1.63.0, PHP (dev harness only),
OpenJDK 21.0.13 (expected values only).

**Spec:** `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`, section 8 (the editor wave) and section 10 (item 3). The
survey behind this plan (measured at 2ee1153): the wave has eight plans — P1 this one; P2 the rename of the `java.*`/`javax.*`/`sun.*`
namespaces; P3 foundations (core.js and the logic leaves); P4 3D; P5 catalogues, preferences, the recorder and the section-5 contract
with its dev mock; P6 toolkit and widgets; P7 PlanComponent, HomeComponent3D, HomePane; P8 JSViewFactory, the application, close.

## Global Constraints

- **Repo and commits.** `<repo>`, branch `main`, no remote: never push, never amend. Commit with
  `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`, each message ending with exactly
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Counts in messages are measured, after the run.
- **Gates before every commit:** `timeout 1500 npm test`; `bin/build` then `bin/check-build`; `node bin/lib/strict-check.mjs --check`;
  `timeout 900 npm run e2e` when `sh3djs/dist`, `dev/` or page code changes; `npm run audit:signatures` and `npm run coverage:record`
  with every core or page-TS edit (the record in the same commit as the test change); `--allow-drop` only with its measured reason;
  `grep -c '^## Next: carried from the viewcontroller wave' docs/REFACTOR.md` prints 1.
  No Docker, never `npx playwright install`, never deploy `dev/`, no new dependency.
- **Converted page files** meet the core's bar from birth: on `sh3djs/strict-files.json`, `tsc --strict` clean, no `any`, no JSweet
  idiom, the audit pass's one style (a return type on every method, `T[]`, double quotes, no typed JSDoc tags), and, for logic files,
  100/100/100 in the coverage record (apart from `emitted`). Expected values come from the Java at bb90e71
  (`git show bb90e71:sh3d/src/...`), run with OpenJDK 21, cited as file:line, never from what our TypeScript returns.
- **Page JavaScript not yet converted** is edited only where this plan says.
- **Upstream text** (licences, catalogues, `localization.json`, `sh3djs/resources/`) is never edited.
- **Defects** found on the way: a failing test citing the reference, the fix, a `docs/FORK.md` section and index row; numbering from
  **601**; tag `(P1-Tn, defect N)`.
- **Rulings** named `P1-T<task>-<n>`, each with its cost if wrong, under the column-0 heading `## The page-code wave, plan 1` that Task 1
  creates in `docs/REFACTOR.md` (inserted before `## Next: carried from the viewcontroller wave`). The user's standing preference: the
  cleanest code, no dead code.
- **Workers:** implementers on sonnet, reviewers on opus; each task in a worktree under the scratchpad (node_modules symlinked), merged
  into `main` one at a time; e2e port 127.0.0.1:8295 (if busy, wait; never kill another process). /tmp is RAM-backed: keep scratch
  small. Every long command under `timeout`; never a `while pgrep -f` loop.

## Rulings made writing this plan (each can be undone)

- **P1-A, global scripts.** Classic scripts, ES5, `outFile`, the existing bundle names (`core.min.js`, `triangulator.min.js`,
  `graphics2d.min.js`, `zip.min.js`, `recorderworker.min.js`, `sweethome3d.min.js`). Cost if wrong: a later move to modules redoes the
  build and the harness.
- **P1-B, the logic project is `tsconfig.core.json` widened** (renamed `tsconfig.logic.json`), not a second project, until a DOM file is
  converted: TypeScript refuses a project with no inputs (TS18003), so the view project is created by the plan that converts its first
  file (P3, `graphics2d`). Cost: none; the split is a rename plus a reference.
- **P1-C, "use strict" stays a check, not an emit,** while JavaScript files remain in the bundle (the page has implicit globals that
  would throw: `HomePane.js:1881`, `:1889`, `:1910`; `scene3d.js`'s `doubleToFloatConverter`). P8 turns `alwaysStrict` on once the last
  JavaScript file is gone. Cost: none until then.
- **P1-D, deletions.** `viewHome.js` and `viewModel.js` are in no bundle (dead upstream embeds): deleted here, closing carry item 65.
  `IncrementalHomeRecorder.js` (upstream's online mode, outside the section-5 contract) is deleted in P5 with the contract work, which
  replaces the code that selects it. Opening a local `.sh3x` is not in section 5: only "Export .sh3x" stays (P8). Cost if wrong: the
  upstream embeds come back from git history.
- **P1-E, the page's CSP.** The dev router serves every HTML page with `default-src 'self'; script-src 'self'; style-src 'self';
  img-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`.
  `worker-src blob:` and `img-src blob:` stay only until P5 makes the recorder's worker its own file (then `worker-src 'self'`). Inline
  `style` attributes set from script (`element.style.x =`) are allowed by section 8 and by CSP (CSSOM is not inline style). A
  `securitypolicyviolation` listener in every e2e page fails the test. Cost: a dialog that builds `style='…'` strings shows unstyled
  under the CSP until its file is converted; the e2e guard names it, and the task records each one it meets as a P1 ruling with the
  file that will fix it.
  *Amended 2026-12-13 (Task 3 review): `connect-src 'self' blob:` and a dev-only `report-uri /__csp-report`; see `docs/REFACTOR.md`, P1-E1 and P1-T3-7.*

## Review Focus

1. A page file converted to TypeScript loaded in the bundle in the wrong order (before a class it extends at load time): the editor
   must start; e2e covers it, and Task 2's build check refuses a converted file placed after a file that uses it at load.
2. The vm unit harness loading the converted `ShapeTools` from the compiled logic build and not from the deleted `.js`: a test that
   would pass on the old JavaScript must not be the only proof; the record shows `sh3djs/src/ShapeTools.ts` at 100/100/100.
3. A CSP violation anywhere in the 11 e2e tests (inline handler, `style='…'` string, blob worker): the guard fails the test, and the
   two allowances of P1-E are the only ones.
4. `bin/check-build` on a clean checkout: the committed dist equals a fresh build after the pipeline change (no stale bundle, no file
   order drift).
5. The gates walking page `.ts` files: `count-any`, `strict-check --check` and `--history`, `refactor-status`, `coverage-record`, and
   `java-signatures` each see `ShapeTools.ts`; a deliberately added `any` or `innerHTML` in it fails (a test of the gate).

---

### Task 1: the logic project, the bundle and the first converted file (`ShapeTools`)

**Files:**
- Rename: `sh3djs/tsconfig.core.json` → `sh3djs/tsconfig.logic.json` (every reference: `bin/build`, `bin/lib/build-dist.mjs`,
  `bin/lib/strict-check.mjs`, `bin/check-build`, `package.json` scripts, `tests/unit/support/*`, docs)
- Create: `sh3djs/src/ShapeTools.ts` (from `sh3djs/src/ShapeTools.js`, deleted)
- Modify: `bin/lib/build-dist.mjs` (`APPLICATION_SOURCES` drops `ShapeTools.js`; the logic outFile already precedes the JS)
- Modify: `sh3djs/src/core/types/sweethome3djs.d.ts` (drop any declaration `ShapeTools.ts` now provides)
- Create: `tests/unit/page/ShapeTools.test.mjs`, fixture `tests/unit/fixtures/page/shapetools.txt`
- Modify: `docs/REFACTOR.md` (the `## The page-code wave, plan 1` heading and this plan's rulings P1-A … P1-E)

**Interfaces:**
- Produces: `sh3djs/tsconfig.logic.json` (compiles `src/core/**` and every page `.ts` listed in its `files`, in load order);
  `ShapeTools` global with the members its callers use (`getShape`, the stroke helpers: grep `ShapeTools\.` in `sh3djs/src/*.js`:
  JSViewFactory 2, ModelManager 2, Object3DBranch 2, PlanComponent 17, Polyline3D 2), same names as today (the `java.*` rename is P2).

- [ ] **Step 1:** Write `tests/unit/page/ShapeTools.test.mjs` against today's `ShapeTools.js` loaded by the harness: one test per public
  member the page calls, expected values printed by the Java at bb90e71 (`sh3d/src/com/eteks/sweethome3d/j3d/ShapeTools.java`, run with
  OpenJDK 21 and the SVG path parser used by libraries plan 1's Batik fixtures, `docs/TESTING.md`), the program in the fixture's `#`
  lines, coordinates as raw float/double bits. Tests pass on the JavaScript (it matched Java) or fail with a cited defect.
- [ ] **Step 2:** Convert `ShapeTools.js` to `ShapeTools.ts` (strict, one style, `java.awt.geom` names as today), add it to
  `tsconfig.logic.json` after the core, delete the `.js`, rebuild: `bin/build`, `bin/check-build`.
- [ ] **Step 3:** The harness loads it from the logic build (`tests/unit/support/core.mjs`: `ShapeTools.js` no longer in
  `APPLICATION_SOURCES`); the tests of Step 1 pass unchanged; `npm run coverage:record` shows `sh3djs/src/ShapeTools.ts` 100/100/100.
- [ ] **Step 4:** `strict-files.json` lists `sh3djs/src/ShapeTools.ts`; `timeout 900 npm run e2e` (11).
- [ ] **Step 5: Commit** `build: the logic project; ShapeTools in strict TypeScript (P1-T1)`.

### Task 2: the gates over page TypeScript

**Files:**
- Modify: `bin/lib/core-files.mjs` (a `logicFiles(root)` that returns the core's files plus the page `.ts` files of
  `tsconfig.logic.json`; `coreFiles` callers switched where they mean "every strict file"), `bin/lib/count-any.mjs`,
  `bin/lib/strict-check.mjs`, `bin/lib/refactor-status.mjs`, `bin/lib/coverage-record.mjs`, `bin/lib/java-signatures.mjs`
  (`:3007` reads page `.ts` too; a typed page call is matched like a core call; hand resolutions of `ShapeTools.js` calls dropped),
  `.c8rc.json`, `sh3djs/typing-debt.json` if its scope line names the core only
- Modify: `bin/lib/strict-check.mjs` idiom table, for page `.ts` files: refuses `innerHTML`, `outerHTML`, `insertAdjacentHTML`,
  `style=` inside a string literal, `setAttribute("style"`, `alert(`, `confirm(`, `prompt(`, `eval(`, `new Function(`
- Modify: `bin/lib/build-dist.mjs`: a load-order check (a converted file's load-time `extends`/`Object.create` target must be defined
  earlier in the bundle), failing the build with the two names
- Test: `tests/unit/tools/*.test.mjs` (the existing tool tests: one case per new refusal, one per walker seeing a page `.ts`)

- [ ] **Step 1:** Failing tool tests: a scratch page `.ts` with an `any`, an `innerHTML`, a `style='…'` string, an `alert(` each make the
  gate fail with the file and line; `refactor-status` lists page `.ts` files; `count-any` counts them.
- [ ] **Step 2:** Implement; every existing gate stays green on the real tree.
- [ ] **Step 3:** `npm run audit:signatures`: the inventory reads `ShapeTools.ts`; `bin/check-build` (`--check`, `--check-record --git`).
- [ ] **Step 4: Commit** `build: the gates read page TypeScript; page bans (P1-T2)`.

### Task 3: the dev page without inline style or script, served under a strict CSP

**Files:**
- Create: `dev/editor.css` (the 420-line inline `<style>` of `dev/index.html:36-456`, and classes for the 5 `style="…"` attributes:
  `:472`, `:474`, `:636`, `:962`, `:1000`)
- Create: `dev/main.js` (the inline bootstrap of `dev/index.html:1607-1631`; becomes TypeScript with the application in P8) reading
  its configuration from `<script type="application/json" id="editor-config">` (not executed)
- Modify: `dev/index.html`, `bin/lib/dev-router.php` (the CSP header of P1-E on every HTML answer), `bin/dev-serve` if it lists files
- Modify: `tests/e2e/support/guards.ts` (a `securitypolicyviolation` listener added by an init script; any violation fails the test
  with its directive and source), `tests/e2e/smoke.spec.ts` (the `export` test switches to local-file mode through the JSON
  configuration, not by rewriting a script with a regex)
- Modify: `bin/lib/build-dist.mjs` if `dev/` files are copied

- [ ] **Step 1:** Failing e2e: with the CSP header on, the guard reports today's violations; record each (directive, file:line).
- [ ] **Step 2:** Move the style and the bootstrap out; the e2e of Step 1 passes for the page itself. Each violation that comes from page
  JavaScript (a `style='…'` string in a dialog, `toolkit.js`'s templates) is either inside P1-E's allowances or recorded as ruling
  `P1-T3-n` naming the plan that removes it; none is silenced by widening the policy.
- [ ] **Step 3:** `timeout 900 npm run e2e` (11 pass, guard on).
- [ ] **Step 4: Commit** `dev: no inline style or script; the dev page under a strict CSP (P1-T3)`.

### Task 4: delete the unshipped embeds (closes item 65)

**Files:**
- Delete: `sh3djs/src/viewHome.js`, `sh3djs/src/viewModel.js`
- Modify: `bin/lib/java-signatures.mjs` and its records (their calls marked `live: false` go), `docs/REFACTOR.md` (item 65 closed with
  its *Closed in the page-code wave, plan 1* note), any doc listing the 45 files

- [ ] **Step 1:** `grep -rn 'viewHome\|viewModel' --include=*.mjs --include=*.ts --include=*.json --include=*.html . | grep -v node_modules`
  lists every reference; each goes or is updated.
- [ ] **Step 2:** All gates; `npm run audit:signatures` regenerates the inventory without them.
- [ ] **Step 3: Commit** `page: delete the unshipped viewHome and viewModel embeds (P1-T4, item 65)`.

### Task 5: measurements for the later plans (no gate)

**Files:**
- Create: `docs/PAGE-WAVE.md` (measured facts the next plans size from; regenerated by the commands it names)
- Create: `bin/lib/measure-page.mjs` (prints the tables below)

- [ ] **Step 1:** e2e reach: run the 11 e2e tests with Playwright JS coverage (`page.coverage.startJSCoverage`) on an unminified bundle
  build and list, per page file, the functions the suite reaches (risk R4 of the survey).
- [ ] **Step 2:** branch counts: per page file, the branches a mechanical conversion would put under the record (c8 over the current
  unit run of the page files), so P3-P8 can size their tasks (risk R6).
- [ ] **Step 3:** localized HTML: every `localization.json` key whose value holds a tag, with its tag set (risk R3), for P6's renderer.
- [ ] **Step 4: Commit** `docs: page-wave measurements (P1-T5)`.

### Task 6: close, final review and its fix wave

**Files:** `docs/REFACTOR.md` (the plan's closing account; the carry list: item 65 closed; the next plan, P2), `docs/TESTING.md`
(page tests, the fixture), `docs/TYPING.md` (the logic project, page files on the strict list), `docs/INSTALL.md` (the dev page and
its CSP), `docs/superpowers/specs/2026-12-12-editor-conversion-design.md` (a dated note under Decisions: the page-code wave renames the
`java.*` names to plain TypeScript names, user decision 2026-12-13), `CLAUDE.md` (Status), `README.md` (status line; the opening
work-in-progress note stays).

- [ ] **Step 1:** An independent review of the whole plan's diff (opus), with this plan, the spec and the Review Focus.
- [ ] **Step 2:** One fix wave, then a re-review of the fixes.
- [ ] **Step 3:** The docs above, figures measured after the last fix. Every gate.
- [ ] **Step 4: Commit** `docs: the page-code wave, plan 1, done`.
