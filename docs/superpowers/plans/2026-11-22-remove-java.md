# Remove Java (Step 1b) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The editor core becomes TypeScript source in this repo, built with Node tools only; Java, JSweet, Ant and the JDK leave the repo and the build, with day-one behaviour proven identical.

**Architecture:** One last JSweet run gives `bundle.ts`; a one-off script splits it into one file per top-level declaration under `sh3djs/src/core/<package>/`, compiled by `tsc` (`outFile`, global scripts, ordered `files` list). Phase A proves byte-identical `dist/` with TS 3.7.4 ES3; phase A2 replaces Ant and the Java resource tool with a Node build and committed resources; phase B moves to TS 5.9.3 ES5, proven by a categorised compiler diff, then the `any` debt is recorded and ratcheted.

**Tech Stack:** TypeScript 3.7.4 then 5.9.3 (exact pins), esbuild 0.25.12, Node 24, bash, Playwright 1.63.0 (installed Chromium 1243), PHP 8.4 `php -S` (dev harness only).

**Spec:** `docs/superpowers/specs/2026-11-22-remove-java-design.md` (read it; it carries the measured facts and the reasons).

## Global Constraints

- Repo `<repo>`, branch `main`, no remote: never push.
- Commit identity: `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit ...`, message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- npm versions exact (`--save-exact`): `esbuild` 0.25.12, `@playwright/test` 1.63.0, `typescript` 3.7.4 (Tasks 2–4), then 5.9.3 (Task 5 on; the host application pins 5.9.3).
- Never run `npx playwright install`. No Docker. No network downloads in the build.
- Gates after every task: `npm ci`, `bin/build`, `bin/check-build`, `npm run e2e` (all tests pass, no retries/skips/sleeps).
- `sh3djs/dist/` stays committed and is what `bin/check-build` compares; commit sources and output together.
- Proof baseline: commit `bb90e71` (its `sh3djs/dist/lib/**` and `sh3djs/lib/generated/SweetHome3D.js`).
- Every converted core file keeps the upstream GPL header; JSweet's "DO NOT MODIFY: this source code has been automatically generated from Java" line is replaced by: `Converted from the Sweet Home 3D 7.5 Java sources with JSweet 3.2.0 on 2026-11-22, modified for sweethome3djs-ts (docs/FORK.md).`
- No logic change in any task except Task 5's constructor reordering (behaviour-preserving, proven by the diff).
- Never deploy or serve `dev/` beyond 127.0.0.1. `.superpowers/` is never committed.
- Source encoding: Java was read as ISO-8859-1; the split and every file copy work on bytes (Buffer), never re-decoding text.

## Review Focus

1. A home saved by the pre-conversion build must still open after every phase (file format and reader unchanged) → Task 1 adds the fixture test.
2. Undo/redo (not exercised by the smoke tests) must keep working → Task 1 adds it.
3. A non-English UI must load its frozen translations (resources freeze in Task 3) → Task 1 adds a Spanish-locale test.
4. Static initializers and class order: a wrong order breaks only code paths the e2e never reaches → Task 2's byte proof, Task 5's diff categories.
5. Non-ASCII bytes in comments/strings of the converted sources (ISO-8859-1 Java) must survive the split → Task 2's split-exactness check compares bytes.

---

### Task 1: Baseline e2e tests on the current (Java) build

Tests that the later tasks must keep green, written and passing **before** anything changes.

**Files:**
- Modify: `tests/e2e/smoke.spec.ts` (or a new `tests/e2e/baseline.spec.ts` reusing the same harness patterns)
- Create: `tests/e2e/fixtures/home-bb90e71/` (the files `dev/writeData.php` wrote for one saved home, made with the bb90e71 build)

**Interfaces:**
- Consumes: the harness of `smoke.spec.ts` (`openEditor`, `listHomes`, `planPointOnScreen`, `application.getHomes()`, the run dir `RENDER_E2E_RUN_DIR` with `data/`).
- Produces: three tests later tasks run unchanged.

- [ ] **Step 1: Make the fixture with the current build.** Run `bin/dev-serve`, draw 4 walls, 1 room, add 1 piece of furniture resized to 60 cm width, save as `Casa Fixture ñ`; copy what landed in the run dir's `data/` into `tests/e2e/fixtures/home-bb90e71/` (README line in that folder: made with bb90e71, how, date). Home.xml holds absolute `http://127.0.0.1:8295/...` URLs: the e2e port is 8295, keep it.
- [ ] **Step 2: Test `opens a home saved before the conversion`:** copy the fixture into the run dir's `data/` before it runs; `listHomes()` contains `Casa Fixture ñ`; open it through the UI's Open; assert walls 4, rooms 1, furniture 1 with width 60.
- [ ] **Step 3: Test `undo and redo`:** draw one wall in a new home; walls 1; undo (UI action or its keyboard shortcut) → walls 0; redo → walls 1, same start/end coordinates as before the undo.
- [ ] **Step 4: Test `Spanish UI`:** a separate browser context with `locale: 'es-ES'`; open the editor; a visible menu or toolbar label equals the Spanish string from upstream's Spanish translation (pick one, write its translation key in a comment), and the English one is absent.
- [ ] **Step 5: Run** `npm run e2e` → all tests pass (6 old + 3 new). Run `bin/check-build` → passes (no output change).
- [ ] **Step 6: Commit** `test(e2e): baseline before the Java removal (old home, undo/redo, Spanish UI)`.

### Task 2: Phase A — convert to TypeScript, prove identical output

**Files:**
- Create: `bin/lib/split-core.mjs` (one-off; deleted in Task 4, kept in history)
- Create: `sh3djs/src/core/{model,tools,viewcontroller,io}/*.ts`, `sh3djs/src/core/types/*.d.ts`, `sh3djs/src/core/zz-static-init.ts` (name of your choice; the trailing static-initializer block)
- Create: `sh3djs/tsconfig.core.json`
- Modify: `package.json` / `package-lock.json` (`typescript` 3.7.4 exact devDependency)
- Modify: `sh3djs/build.xml` (the `transpiledLibraries` JSweet run for the application is replaced by `tsc -p tsconfig.core.json` writing `lib/generated/SweetHome3D.js`; `geom.js`, `batik-svgpathparser.js`, `swingundo.js` stay as committed files in `lib/generated/` and are no longer re-extracted), `bin/build` (no Java staging for the core)
- Modify: `sh3djs/lib/generated/SweetHome3D.js` (rebuilt: differs from bb90e71 only by the per-file header comments)
- Modify: `docs/FORK.md` (section "Conversion to TypeScript": date, JSweet 3.2.0, commands, both proofs and their results)

**Interfaces:**
- Produces: `sh3djs/tsconfig.core.json` — `compilerOptions`: `target` "ES3", `outFile` (the build passes or sets the path), `types` [], no `lib` override, non-strict; `files`: the declaration files first, then every core file in `bundle.ts` order, the static-init file last. Later tasks only change `target`, the TS version and add files.
- Produces: `split-core.mjs <bundle.ts> <bundle.d.ts> <candy typings dir> <out dir>`; exits non-zero when the exactness check fails.

- [ ] **Step 1: Final JSweet run.** In a scratch copy of the tree (as `bin/check-build` does: tracked files + symlinked `node_modules`/`.tools`), run the existing build with JSweet's build directory kept (disable the `<delete dir="${jsweet-build}"/>` lines in the copy only). Keep `jsweet/ts/bundle.ts`, `jsweet/ts/bundle.d.ts` and `jsweet/jsweet.tmp/candies/typings/META-INF/resources/typings/{j4ts-awtgeom,j4ts-swingundo,j4ts-batik-svgpathparser,bigjs}/*/bundle.d.ts`.
- [ ] **Step 2: Check the starting point.** `tsc` 3.7.4 `--target ES3 --outFile out.js bundle.d.ts bundle.ts <4 candy d.ts>` → no error, `cmp out.js` with bb90e71's `sh3djs/lib/generated/SweetHome3D.js` → identical. (Measured 2026-11-22; if it no longer holds, stop and report.)
- [ ] **Step 3: Write `split-core.mjs`.** Top-level declarations (column 0 `class`/`abstract class`/`interface`/`enum`/`namespace`, `export` optional) become files; a `namespace X` right after `class X` goes in X's file; the doc comment above a declaration goes with it; the trailing statements after the last declaration go in the static-init file. Folder = Java package of the `.java` file of the same name under `sh3d/src/com/eteks/sweethome3d/{model,tools,viewcontroller,io}`; a name with no such file (e.g. `AspectRatio_`) goes with the declaration it belongs to, each such case listed in `docs/FORK.md`. Each file = the notice header (Global Constraints wording) + the bytes of its slice. Exactness check: the slices in `files` order, headers removed, concatenate to `bundle.ts` byte for byte. Declarations: `bundle.d.ts` → `types/sweethome3djs.d.ts`, each candy → `types/<candy>.d.ts`, licence headers kept.
- [ ] **Step 4: Run it** into `sh3djs/src/core/` → exactness check passes; `tsc -p sh3djs/tsconfig.core.json` (3.7.4) compiles without error.
- [ ] **Step 5: Wire the build** (`build.xml`, `bin/build`): the core comes from `tsc`; the application no longer runs JSweet. Run `bin/build`.
- [ ] **Step 6: Byte proof.** `git diff --stat bb90e71 -- sh3djs/dist` → empty. `lib/generated/SweetHome3D.js` differs from bb90e71 only in comment lines (show it: strip comments from both with a small Node script or esbuild without minify-syntax, then `cmp`). Any other difference stops the task.
- [ ] **Step 7: Gates:** `bin/check-build` passes; `npm run e2e` → 9 passed.
- [ ] **Step 8: Docs** (`docs/FORK.md` conversion section with commands and the two proof results) and **commit** `refactor: the editor core is TypeScript source (converted once with JSweet), identical output`.

### Task 3: Phase A2 part 1 — Node build, frozen resources, vendored libraries, licences in dist

**Files:**
- Create: `bin/lib/build-dist.mjs` (what Ant's `applicationDist` did)
- Create: `sh3djs/resources/**` (today's `lib/resources/**` build output, committed as source)
- Create: `sh3djs/lib/vendor/{geom.js,batik-svgpathparser.js,swingundo.js}` (moved from `lib/generated/`)
- Create: `licenses/sweethome3d/` (from `sh3d/`: `COPYING.TXT`, `LICENSE.TXT`, `THIRDPARTY-LICENSE-*`), `licenses/sweethome3djs/` (from `sh3djs/`: its `COPYING*`, `LICENSE*`, `THIRDPARTY-LICENSE-*`)
- Modify: `bin/build` (bash + `tsc` + `node bin/lib/build-dist.mjs`; no Ant), `bin/check-build` (compares `sh3djs/dist` only; `sh3djs/lib/generated/` no longer exists), `.gitignore` (`sh3djs/lib/resources/` entry goes; nothing generated under `sh3djs/` except scratch)
- Delete from git: `sh3djs/lib/generated/`

**Interfaces:**
- Consumes: `sh3djs/tsconfig.core.json` (Task 2).
- Produces: `bin/build` writes `sh3djs/dist/` from `sh3djs/src` (incl. `core/`), `sh3djs/lib/**`, `sh3djs/resources/`, `licenses/`; `SweetHome3D.js` is an intermediate in `$TMPDIR/render-build.XXXXXX`. `dist/licenses/{sweethome3d,sweethome3djs}/` is new output.

- [ ] **Step 1: Freeze resources.** Run the current build with `json-build`/`lib/resources` kept (scratch copy as in Task 2) and copy `lib/resources/**` byte for byte into `sh3djs/resources/`; it must equal the committed `dist/lib/resources/**` (`diff -r`).
- [ ] **Step 2: Move** the three vendored libraries and the licence files (`git mv` where the source is tracked); record each vendored library's origin jar and licence in `docs/FORK.md` (read the licence inside each jar under `sh3djs/tools/JSweet/lib/`).
- [ ] **Step 3: Write `build-dist.mjs`** reproducing every output of `applicationDist` (concatenation lists of `applicationConcat` and `recorderWorkerConcat`, the esbuild `--minify` calls, the licence headers prepended to each minified file exactly as the Ant filterchains did, the copied files, `resources/`), plus the copy of `licenses/` into `dist/licenses/`. Read file lists and header rules from `sh3djs/build.xml` before deleting it in Task 4.
- [ ] **Step 4: Rewrite `bin/build`** to `tsc` + `build-dist.mjs`; drop Ant and Java from it; keep its scratch dir and reproducibility (sorted inputs, `zip-normalize.mjs` if any zip is still produced — none should be: resources are copied).
- [ ] **Step 5: Proof.** `bin/build`, then `git diff --stat bb90e71 -- sh3djs/dist` lists only the added `sh3djs/dist/licenses/**`; nothing else differs.
- [ ] **Step 6: Gates:** `bin/check-build`, `npm run e2e` → 9 passed. **Commit** `build: Node-only build; resources and vendored libraries committed; licences shipped in dist`.

### Task 4: Phase A2 part 2 — delete Java, JSweet, Ant and their tooling; docs

**Files:**
- Delete: `sh3d/` (licences already moved), `sh3djs/tools/JSweet/`, `sh3djs/tools/json/`, `sh3djs/tools/JSDocTemplate/`, `sh3djs/build.xml`, `sh3djs/install/viewer/`, `sh3djs/test/` (manual pages and their resources), `sh3djs/src/*.properties` (frozen as JSON in Task 3), `bin/lib/split-core.mjs`, `bin/lib/zip-normalize.mjs` if nothing uses it any more
- Modify: `bin/lib/tools.sh` (Ant, Temurin and JSweet-home provisioning removed; delete the file if nothing is left), `.gitignore` (`.tools/`, `sh3djs/tools/JSweet/build/`, `sh3djs/install/*` entries that no longer apply)
- Modify: `bin/check-build` (fails when `git ls-files` lists any `*.java`, `*.jar` or `build.xml`)
- Modify: `README.md`, `CLAUDE.md`, `docs/INSTALL.md` (prerequisites: Node, npm, PHP for the harness; no JDK/Ant), `docs/FORK.md` (left-out/removed list, licences layout), `docs/FEASIBILITY.md` and `docs/FEATURES.md` (every "Java"/"rebuild Java" statement now says TypeScript in `sh3djs/src/core/`)

- [ ] **Step 1: Delete** the listed paths; `bin/build` must not reference any of them.
- [ ] **Step 2: Guard** in `bin/check-build`; prove it fails on a scratch copy holding a dummy `X.java`, then passes without it.
- [ ] **Step 3: Fresh-machine check:** move `.tools/` aside (`mv .tools <scratch>/tools-aside` in the scratchpad), `npm ci`, `bin/build`, `bin/check-build` → all pass without it; `git diff --stat bb90e71 -- sh3djs/dist` still only lists `dist/licenses/**`. Put `.tools/` back only if something outside this repo needs it (nothing should: then delete it).
- [ ] **Step 4: Docs** as listed; `grep -rniE 'java|jsweet|\bant\b|jdk|temurin' README.md CLAUDE.md docs/*.md bin/` → only historical mentions (FORK.md's conversion record, the GPL notice wording).
- [ ] **Step 5: Gates** and **commit** `chore: remove Java, JSweet and Ant (the core is TypeScript)`.

### Task 5: Phase B — TypeScript 5.9.3, proven by a categorised compiler diff

**Files:**
- Modify: `sh3djs/src/core/**/*.ts` (only the constructors behind the 30 TS 5.9.3 errors: 24 × TS17009, 2 × TS2873, 2 × TS1530, 2 × TS1529)
- Modify: `sh3djs/tsconfig.core.json` (`target` "ES5"), `package.json` / lock (`typescript` 5.9.3 exact, 3.7.4 gone)
- Modify: `sh3djs/dist/**` (rebuilt), `docs/FORK.md` (section "TypeScript 5.9.3": the diff categories)

- [ ] **Step 1: Fix the 30 errors** without changing behaviour (e.g. `super(...)` first in each overload branch, field initialisations after it with the same values); the sources must still compile on 3.7.4 (`npx tsc@3.7.4` from the installed devDependency, before swapping the pin).
- [ ] **Step 2: Compile twice** with the same options except the compiler: 3.7.4 `--target ES5` and 5.9.3 `--target ES5`, both `removeComments` the same. Diff the two outputs.
- [ ] **Step 3: Categorise every difference** (helper functions, emitted shape of a construct, the reordered constructors, …): count, one example, why equivalent; write the table into `docs/FORK.md`. A difference that fits no equivalent category stops the task (report it).
- [ ] **Step 4: Swap the pin** to 5.9.3, `bin/build`; `node --check` (via `bin/check-build`) on every dist file.
- [ ] **Step 5: Gates:** `bin/check-build`, `npm run e2e` → 9 passed. **Commit** `build: the core compiles with TypeScript 5.9.3 (ES5)`.

### Task 6: The typing debt, recorded and ratcheted

**Files:**
- Create: `docs/TYPING.md` (counts, how to measure, how to lower them)
- Create: `bin/lib/count-any.mjs` (counts `any` in `sh3djs/src/core/**/*.ts`, excluding `types/`: `: any`, `<any>`, `as any`, `any[]` and `any` as a type argument; comments and strings not counted)
- Modify: `bin/check-build` (fails when the count is above the number recorded in `docs/TYPING.md` or a small committed file it reads, e.g. `sh3djs/src/core/ANY_COUNT`), `CLAUDE.md` (rule: the count never rises; a commit that removes `any`s lowers the number)

- [ ] **Step 1: Test the counter** on a fixture string set (node:test, `tests/unit/count-any.test.mjs`, run by `npm test`): `const a: any`, `<any>x`, `x as any`, `Array<any>`, `any[]` count 1 each; `// any`, `"any"`, `company`, `anyway` count 0.
- [ ] **Step 2: Implement** `count-any.mjs`; `npm test` passes.
- [ ] **Step 3: Record** the current count and `tsc --strict --noEmit -p sh3djs/tsconfig.core.json` error count in `docs/TYPING.md` (the strict count is recorded, not ratcheted).
- [ ] **Step 4: Ratchet** in `bin/check-build`; prove it fails on a scratch copy with one added `any`, passes without.
- [ ] **Step 5: Gates** (+ `npm test`) and **commit** `chore: record the core's any debt and forbid it from growing`.
