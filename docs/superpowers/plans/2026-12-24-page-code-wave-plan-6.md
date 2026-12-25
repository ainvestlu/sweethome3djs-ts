# The page-code wave, plan 6: the backend contract, the toolkit and the small components

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Start the last stretch of the page-code wave. The page files still in plain JavaScript become strict TypeScript, so the
editor meets a host's JavaScript rules before it is embedded in a logged-in backend. Plan 6 does three things:
- the editor speaks the backend contract, and `dev/` serves a localhost mock of it in place of upstream's PHP scripts;
- the toolkit (`toolkit.js`) is converted;
- the small components that build on it are converted: `ColorButton`, `TextureChoiceComponent`, `ModelPreviewComponent`,
  `ModelMaterialsComponent`, `FurnitureCatalogListPanel` and `FurnitureTablePanel`.

`IncrementalHomeRecorder.js` is deleted (P6-F). The rest is plan 7's (the last section).

**Architecture:**
- A ninth project, `ui` (`sh3djs/tsconfig.ui.json`, files under `sh3djs/src/ui/`), holds the converted DOM code. Its output is
  appended to `sweethome3d.min.js` after the `three` project and before the page JavaScript that is left (`APPLICATION_SOURCES`).
  So a JavaScript file not yet converted can still extend or call a converted class at load (P6-A).
- The contract's logic (`BackendSettings`, `BackendSession`, `BackendTexts`, `BackendHomeRecorder`) joins the logic project. Its
  controller, `BackendHomeController`, joins `ui`.
- Every converted file is split in two:
  - a logic half (`<Name>Model.ts`, or a module with no DOM), tested first, at 100/100/100 in the coverage record;
  - a DOM half, on the strict list, exercised by the e2e suite (P6-B).
- No HTML text is ever parsed:
  - dialog skeletons are `<template>` elements of the page, cloned and localized by `Templates`;
  - Swing's `<html>` labels are turned into nodes by `SwingHtml` and `Dom` (P6-C).

**Tech Stack:**
- Node 24, node:test, c8 12.0.0;
- typescript 5.9.3, esbuild 0.25.12;
- Playwright 1.63.0 with the installed Chromium 1243;
- PHP 8.4 with `zip` and `xmlreader`, for the localhost mock only (it runs inside `bin/dev-serve`'s router, never deployed).

**Spec:**
- `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`: section 5 (the contract), section 8 (the editor wave) and
  section 10, step 3.
- Its non-goal "Import of 3D models stays off" is superseded by the owner's decision of 2026-12-24: the import wizard (built
  2026-12-22) stays on, and its uploads go through the contract's resource endpoint. Task 1 adds that dated note to the spec.
- The owner's decisions of 2026-12-24 also hold that every page file left is converted before the editor goes live, with no
  exception folder and no ratchet left open.

**Base:** `main` at the commit that adds this plan (after 2baf434e). Task 1 records its id in P6-T1-1.

## Global Constraints

- **Repo and commits.**
  - `<worktree>`, branch `page-code-6`, merged into `main` by the owner. Workers never push and never amend.
  - Commit with `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`.
  - Each message ends with exactly `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. This is the owner's standing rule for
    this project, whatever model wrote the commit.
  - Counts in messages are measured after the run.
- **Gates before every commit, each commit passing them alone**, in this order (`CLAUDE.md`, "The gates of a commit"). Every
  command runs under the lock `<scratch>/e2e.lock`:
  - `npm ci` once per worktree;
  - `bin/build` after any change in `sh3djs/src`, `dev/` or the resources;
  - `npm run audit:signatures` after a core edit;
  - ONE unit run: `flock <scratch>/e2e.lock timeout 1800 bin/check-build --write-record` in a commit that changes tests, or
    `flock <scratch>/e2e.lock timeout 1800 bin/check-build` otherwise;
  - `flock <scratch>/e2e.lock timeout 900 npm run e2e`, after the last code edit (four processes, ports 8320-8323);
  - `node bin/lib/bridge-names.mjs --check --family all` and `npm run names:java` print `total: 0`;
  - `grep -c '^## Next: carried from the viewcontroller wave' docs/REFACTOR.md` prints 1.

  While working, the quick loop is `flock <scratch>/e2e.lock timeout 1500 npm test`. One spec is run with
  `flock <scratch>/e2e.lock timeout 300 npm run e2e -- tests/e2e/<file>` (one process, port 8320).

  No Docker. Never `npx playwright install`. Never deploy `dev/`. No new npm dependency.
- **The editor's rules (the spec, section 8, verbatim):**
  - "Every file becomes TypeScript under `sh3djs/src/`, on the strict list (`tsc --strict` clean, no `any`, the strict check's
    idioms), like the core."
  - "No `innerHTML`, `outerHTML` or `insertAdjacentHTML` [...]: DOM built with `createElement` and `textContent`. No inline `style`
    attributes or `style='…'` strings: classes in the stylesheet, or `element.style.x =` in code. No inline script in any page."
  - No `@ts-ignore`, `@ts-nocheck` or `@ts-expect-error` is added. The typing ratchet (`sh3djs/typing-debt.json`) stays at `any` 0.
- **Converted files** meet the bar of plans 4 and 5 from birth, except as P6-B says:
  - on `sh3djs/strict-files.json`, `tsc --strict` clean, no JSweet idiom, the audit pass's one style;
  - the page bans of P1-T2-1, as Task 1 widens them;
  - in exactly one project, keep-names in the bundle, both global-names gates, each file its own load-order part;
  - the upstream header kept under the line of P1-T1-7 (`Converted from Sweet Home 3D JS 7.5.2's <file> on <date>, modified for
    sweethome3djs-ts (docs/FORK.md); upstream's header follows.`).
- **The contract (the spec, section 5).** Every point below holds from Task 7 on:
  - a design is addressed by an id the host owns, never by a name or a path;
  - every write is a `POST` carrying the CSRF token in a header (the lock release by `sendBeacon` carries it as the form field
    `_token`); nothing is written by `GET`;
  - resources are stored under their sha256, and a hash already held is not uploaded again;
  - every content URL inside a saved `Home.xml` is relative (`resources/<sha256>.<ext>`, or `jar:resources/<sha256>.<ext>!/<entry>`),
    never a host and never a path into the editor build;
  - the edit lock is renewed by an activity ping sent only after real pointer or keyboard input, and released by `sendBeacon`;
  - every save names the file it started from, and a 409 keeps the unsaved work;
  - a 401 or 419 keeps the unsaved work (the IndexedDB recovery) and asks to log in again;
  - "Export .sh3x" (Save to computer) stays.
- **Expected values:**
  - the base JavaScript, cited by file and line, for what a converted file did (its DOM, its calls to the controllers, its events);
  - the spec's section 5 for the contract;
  - Java's Swing class (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/swing/<File>.java`) where a logic half computes what
    Java computes (a spinner's format and step, a table's sort, a colour's text). Cite it file:line; OpenJDK 21 prints the value
    when the logic is not plain.

  Never from what the TypeScript returns.
- **Names:** P3-A's rules and the owner's decision of 2026-12-13. The converted classes keep their page names (`JSDialog`,
  `JSSpinner`, `ColorButton`, ...), because the remaining JavaScript and the inventory specs reach them.
- **Page JavaScript not yet converted** is edited only:
  - to rename references and to delete a `// Requires <file>` line;
  - to remove the part a task converts;
  - to make the edits P6-G lists.
- **Upstream text** (licences, catalogues, `localization*.json`, `sh3djs/resources/`) is never edited. New strings go in the fork's
  own texts table (`BackendTexts`, as `ShadowLinesModel`'s table).
- **Behaviour does not change except by a numbered defect, or by the rulings P6-D, P6-E, P6-F and P6-J.** Each defect has:
  - a test that fails at the base for the defect's own reason, citing the reference;
  - the fix;
  - a `docs/FORK.md` section and index row;
  - a number from **857** and the tag `(P6-Tn, defect N)`.
- **The e2e suite:**
  - The inventory specs (the 16 `tests/e2e/ui-*.spec.ts` files other than `ui-look*` and `ui-menubar*`), the Weatherglass look
    specs and the menu bar specs pass unedited. The only exceptions are the tests listed by name in P6-D and P6-E, which change
    only as those rulings say.
  - Every spec file a task adds or splits runs in at most 20 s alone and is entered in `SPEC_SECONDS` (`bin/lib/run-e2e.mjs`).
  - Tests must not take longer than development.
  - The recorded pictures are never recorded again: no `RENDER_UPDATE_SCENE_PIXELS`, `RENDER_UPDATE_SCENE_PICKING` or
    `RENDER_UPDATE_MODEL_CANVASES`. A task whose pictures change stops and reports, and the owner approves the before and after first.
- **Rulings** are named `P6-T<task>-<n>`, each with its cost if wrong.
  - They go under the column-0 heading `## The page-code wave, plan 6`, which Task 1 creates in `docs/REFACTOR.md` after
    "Weatherglass" and before `## Next: carried from the viewcontroller wave`.
  - Inherited: P1-A to P5-F and their task rulings, the Three.js drawing's T3-A to T3-E, Weatherglass's T1-1 to T3-4.
  - The owner's standing preference: the cleanest code, no dead code (P3b-H).
- **Workers:**
  - Implementers run on sonnet, reviewers on opus. Implementers never dispatch subagents.
  - Each task runs in a worktree under the scratchpad (node_modules symlinked) and is merged into the branch one at a time.
  - The e2e suite takes ports 8320-8323 under `<scratch>/e2e.lock`; ports 8080 and 8317 are the owner's. Never kill another process.
  - Every command runs in the foreground under `timeout`: no Monitor, no background shell, no `sleep` or wait loop, and no
    `while pgrep -f ...` (it matches itself). No process is left behind.
  - The system temp folder is RAM-backed: keep scratch small.

## The backend contract as this plan builds it

**Settings.** The page passes them in its `<script type="application/json" id="editor-config">` block, as
`{"mode": "backend", "backend": {...}}`. The mode `"local-file"` stays; the mode `"server"` (the PHP scripts) goes.
`BackendSettings.read` checks every field:

| Field | Type | Rule |
|---|---|---|
| `designId` | number | a positive safe integer |
| `designName` | string | 1 to 200 characters; shown as the home's name |
| `csrfToken` | string | 1 to 200 characters of `[A-Za-z0-9._~+/=-]` |
| `csrfHeader` | string | an HTTP token; default `X-CSRF-TOKEN` |
| `currentFile` | number or null | the id of the stored file the page opened; null for a design with no file yet |
| `readOnly` | null or `{reason, holder, since}` | `reason` is `rights`, `frozen` or `lock`. `holder` and `since` (ISO 8601) are both set for `lock` and both null otherwise |
| `canCreate` | boolean | whether "Save as" may make a new design |
| `pingSeconds` | number | an integer from 1 to 600; default 10 |
| `resourcePrefix` | string | one path segment and a slash, `^[a-z0-9_-]+/$`; default `resources/` |
| `urls.file`, `urls.lock`, `urls.lockRelease`, `urls.resources`, `urls.preferences`, `urls.list`, `urls.login` | string | resolved against the page's URL; only the page's own origin is accepted |
| `urls.promote` | string or null | likewise; null when `canCreate` is false |

**What the mock answers** (`bin/lib/dev-backend.php`, called by `bin/lib/dev-router.php`):
- `GET /` and `GET /?design=<id>` serve `index.html`, with the settings of design `<id>` written into the config block
  (`json_encode` with `JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT`). Design 1 exists from the start, with no file.
  A visitor with no session gets the session of the user `dev`.
- `GET /designs`: the list page, an HTML page with no inline script or style. It links to `/?design=<id>` and has a "New design"
  POST form (its CSRF token in a hidden input).
- Files:
  - `GET /designs/<id>/file[?version=<n>]` answers the zip, or 404.
  - `POST /designs/<id>/file` saves the request body. Its headers are the CSRF header and `X-Started-From: <file id>|none`. The
    answers are:
    - 200 `{"file": <id>}`;
    - 409 `{"error": "lock"|"stale", "current": <id>|null, "holder": <name>|null, "since": <iso>|null}`;
    - 413 or 422 `{"message": <text>}`;
    - 401 when there is no session, 419 when the token is wrong.
- `POST /designs/<id>/promote` makes a new design from the posted zip and answers `{"design": <id>, "editor": "/?design=<id>"}`.
- The lock:
  - `POST /designs/<id>/lock` takes or renews it: 200 `{"expires": <iso>, "newerFile": <id>|null}`, or 409 `{"holder", "since"}`.
  - `POST /designs/<id>/lock/release` releases it (a form with `_token`); it answers 204.
- Resources:
  - `POST /resources` takes the file and answers `{"url": "resources/<sha256>.<ext>"}`.
  - `HEAD` and `GET /resources/<sha256>.<ext>` serve it.
  - A PNG or JPEG is checked by its first bytes; a zip by its entry names and sizes; OBJ, MTL and DAE are text without NUL; a 3DS
    file by its chunk header.
- `GET` and `POST /preferences`.
- `GET /login?user=<dev|other>&return=<path>` makes a session and redirects to `return` (a path on this origin only).
- Test hooks, localhost only like everything here:
  - `POST /__mock/session/expire` drops the caller's session;
  - `POST /__mock/designs` seeds a design from a zip and answers its id;
  - `GET /__mock/state` answers the lock holders and current files as JSON;
  - `GET /?design=<id>&ping=<seconds>` writes that `pingSeconds` into the settings.
- Checks on every saved zip:
  - entry names without `..`, a leading `/` or a backslash;
  - only `Home.xml` and the entries the editor writes beside it;
  - size caps of 32 MiB per request, 16 MiB per entry, 64 MiB uncompressed;
  - `Home.xml` read with `XMLReader` without network or entities;
  - every content attribute (the list is `HomeXMLExporter`'s content attributes, cited) is
    `resources/<64 hex>.<ext>` or `jar:resources/<64 hex>.<ext>!/<entry>` naming a stored resource.
- Storage is under `$RUN/data/`:
  - `designs.json`, written with `LOCK_EX`;
  - `designs/<id>/<file id>.sh3x`;
  - `resources/<sha256>.<ext>`;
  - `preferences.json`.

  Every name is made by the mock. Nothing under `data/` is served as a static file.

## Rulings made writing this plan (each can be undone)

- **P6-A, the `ui` project.** It is the ninth row of `PROJECTS` (`bin/lib/core-files.mjs`):
  - `{ name: 'ui', config: 'sh3djs/tsconfig.ui.json', references: [the other eight], script: 'sweethome3d.min.js', outFile: 'UI.js' }`;
  - `bin/lib/build-dist.mjs` concatenates `UI.js` after `Three.js` and before `APPLICATION_SOURCES`;
  - files under `sh3djs/src/ui/`, one global per file (P3b-D), appended to `files` in dependency order.

  A JavaScript file can then extend a converted class at load (`X.prototype = Object.create(JSComponent.prototype)` and
  `JSComponent.call(this, ...)` work on tsc's ES5 classes). A converted file never reads a global of the JavaScript that is left:
  there are no ambient declarations of unconverted page code. So the order of conversion follows the references (survey, Task 1).
  Task 1 measures whether `ui` needs `skipLibCheck` (it reads `three`'s declarations through `HTMLCanvas3D`). If it does, it is
  ruled as T3-E was.

  Cost: a config and a table row.
- **P6-B, logic and DOM halves (the spec, section 8: "logic is split from DOM and WebGL code (`*-core` files), the logic files are
  tested to 100 % lines, branches and functions under the fork's coverage record; DOM and WebGL code is exercised by the fork's
  e2e suite").**
  - Each converted file's computations move to a logic half with no DOM, named in its task, and tested first, at 100/100/100.
  - The DOM half is on the strict list and in the coverage record at what the unit suites reach. The record is exact, so no
    number moves silently. The e2e suite drives it.
  - A DOM half keeps no computation its task's logic half could hold. The reviewer checks this line by line.

  Cost if wrong: plans 4 and 5 held their DOM files at 100 % through stubs. If the owner wants that bar for the DOM halves too, each
  task adds a stubbed DOM suite, roughly doubling its tests (an owner question, below).
- **P6-C, templates and labels; no HTML text is parsed.**
  - Each dialog skeleton is a `<template id="<name>-template">` in `dev/index.html`; the ten `div.dialog-template` become
    `<template>`.
  - `Templates.instantiate` clones the template's content. It replaces every `@{Class.key}`:
    - in text nodes, through `TemplateText`;
    - in the attributes `title`, `placeholder`, `aria-label` and `value`, as plain text.
  - A label holding Swing's `<html>` is built by `Dom.swingLabel` from `SwingHtml.parse`: only the tags Task 1's survey finds in
    the localization files become elements (from an allowlist); an unknown tag keeps its text and loses its tag; entities are
    decoded to text.
  - A home, texture, level or catalogue name always goes in through `textContent`.
  - Task 1 widens the page bans to these sinks: `DOMParser`, `createContextualFragment`, `setHTMLUnsafe`, `srcdoc`, a write of
    `.style` or `.style.cssText`, and `document.writeln`.

  Cost: the templates stay in the page, so a host page carries them (an owner question for Step 2, below).
- **P6-D, the browser's alert, confirm and prompt become in-page dialogs.**
  - The page bans (P1-T2-1) refuse them in a `.ts` file.
  - A view method the core calls for a synchronous answer returns the "no" answer at once (`false`, or `null`). It then acts
    when the dialog is answered, as upstream's `HomePane.showDeletedCamerasDialog` already does.
  - The texts are the same localized strings.
  - The tests that answered a browser dialog change only how they answer: they click the in-page dialog's button with the same
    text. In plan 6 these are:
    - `ui-dialogs-home-3.spec.ts` "texture delete asks" (Task 11);
    - the recovery question of `AutoRecoveryManager` (Task 8; no inventory test today).

  Cost if wrong: if the owner prefers the browser dialogs, the page ban is lifted for those calls by a ruling instead.
- **P6-E, upstream's server dialogs are removed (the spec, section 5).** Removed: the open dialog with its list of homes and its
  delete question, the "Home name" prompt, the overwrite question and the "No home to open" alert. In the backend mode:
  - "Create a new home" and "Open a home" ask the save question, then go to `urls.list`;
  - "Save" saves the design;
  - "Save as" posts to `urls.promote` and opens the new design's editor (enabled only when `canCreate`);
  - the toolbar and the menus keep every entry, label and enabled state.

  The tests of the removed dialogs are replaced in Task 7 by tests of the contract:
  - `ui-dialogs-home-5.spec.ts`: "open with no stored home says so", "save asks for a name", "overwrite asks", "open dialog and
    its delete question" and "save confirmation Save";
  - `smoke.spec.ts`: "save, reload, open" and "save as, list, delete";
  - `home-files.spec.ts`: "final review A, I2" and "final review B, I2: Save stores the modified home on the server (asking its
    name)...";
  - `baseline.spec.ts`: "opens a home saved before the conversion" (seeded through `/__mock/designs`).

  `docs/UI-INVENTORY.md` follows: its rows change and keep the same tests' names where the test stays.

  Cost if wrong: the dialogs come back from git history.
- **P6-F, `IncrementalHomeRecorder.js` is deleted, not converted.**
  - It sends edit records to `writeHomeEditsURL` by home name. The contract stores whole zips and has no such endpoint.
  - Only a `writeHomeEditsURL` configuration builds it, and no page sets one.
  - Its activity ping is redone by `BackendSession`.
  - Carry items 12 and 95 close.

  Cost if wrong: 744 lines come back from git history and get converted.
- **P6-G, the JavaScript edits allowed beyond renames.**
  - Task 3: each HTML string passed to `JSComponent` or `JSDialog` by a file still in JavaScript becomes a page template; the
    caller passes `document.getElementById("<name>-template")`. A string built from runtime values becomes a template with
    `data-name` slots that the caller fills through `textContent`. The level selector's `innerHTML` (`HomePane.js:130`) becomes
    `textContent` (Task 3's defect).
  - Task 7:
    - `SweetHome3DJSApplication.js` loses `DirectRecordingHomeController`, the `writeHomeEditsURL` branch and the server
      branches of its configuration, and builds `BackendHomeController` and `BackendHomeRecorder` when `configuration.backend`
      is set;
    - `dev/main.js` reads the backend mode.
  - Task 8: `AutoRecoveryManager` moves out of `SweetHome3DJSApplication.js`.

  Each is listed in its commit.

  Cost: none.
- **P6-H, the mock lives in the router, in PHP.**
  - `bin/dev-serve` keeps `php -S`, so the policy headers, the path rules, the report collector and the e2e set-up stay as they
    are.
  - No `.php` file is left in the docroot. The router answers 404 to any path ending in `.php`.

  Cost: the mock is tested over HTTP by `backend-contract.spec.ts`, not by the unit record.
- **P6-I, relative resource URLs.**
  - `BackendHomeRecorder.getHomeXMLHandler()` returns a handler whose `parseContent` (protected,
    `core/io/HomeXMLHandler.ts:1738`) maps two forms against the resource base: `<resourcePrefix>…`, and
    `jar:<resourcePrefix>…!/<entry>`. Every other relative value stays a zip entry, as Java's.
  - On save, every content that is not yet a stored resource is uploaded once: imported, catalogue (the build's `lib/resources/`),
    blob, or an entry of a legacy home. A `HEAD` with its hash comes first. Its name in `Home.xml` becomes the relative form, set
    through `savedContentNames` of `writeHomeToZip`.
  - The saved zip holds `Home.xml` and no content entry.
  - On open, an absolute URL is accepted only when it is on the page's own origin and under the build's `lib/resources/` (legacy
    homes), and it is rewritten at the next save. Any other absolute URL is refused, naming it (carry item 111).

  Cost: none.
- **P6-J, read-only.**
  - When `readOnly` is set, "Save" and "Save as" are disabled, no lock is taken and no ping is sent. A banner names the reason (for
    a lock: the holder and the time).
  - Editing in the plan and the 3D view is not blocked. "Save to computer" keeps the work.

  Cost if wrong: blocking every edit is a later change to the views (an owner question).
- **P6-K, the 409's way out.** The 409 dialog offers "Save as a new design" (when `canCreate`), "Save to computer" and "Keep
  editing". The spec's "compare with the newer file and take changes by hand" is the host's pull view, a feature rather than a
  conversion: it is listed for Step 2, not built here.

  Cost: none for the conversion.
- **P6-L, carried items.** Task 1's survey lists the open items that name a file of this plan; each is fixed by the task of its
  file or closed by a ruling there. Known now:
  - 12 and 95: Task 7, by P6-F;
  - 19 and 122's `listHomes.php` part: Task 7 (the PHP scripts are gone);
  - 94: Task 7 (no delete by `GET`);
  - 97 (the worker's replies cross): Task 5;
  - 111: Task 5;
  - 110 (a failed image never counts as loaded; `ModelPreviewComponent.getImage` waits for it): Task 12;
  - Weatherglass's deferred minor "the spinner's invalid red is set inline by `toolkit.js`": Task 10.

  Items 15, 33, 40, 74, 83, 106, 107, 109, 116 and 117 name files of plan 7.

## Review Focus

1. **Unsaved work is never lost.** A session that ends (401 or 419 on a save or a ping), a lock taken by someone else (409), a
   failed resource upload or a closed tab: the work stays in the IndexedDB recovery, and the person is told what happened. A newer
   stored file is never overwritten, and nothing fails silently. Tests: Task 4 (classification), Task 5 (a failed upload ends the
   save before the zip is sent), Task 8 (`backend-recovery.spec.ts`).
2. **Dialogs and pickers are unchanged.**
   - Every dialog, picker and menu shows the same fields, labels, starting values and keyboard behaviour (Enter, Escape, Tab,
     arrows) as before.
   - A Swing `<html>` label shows its line breaks and bold text and never runs markup.
   - A home, texture or level name `<img src=x onerror=alert(1)>` shows as that text.

   Tests: the inventory specs, unedited; `SwingHtml.test.mjs` (Task 2); the hostile-name e2e case (Task 3).
3. **A saved design stands alone.**
   - Every content URL in a saved `Home.xml` is a zip entry or the relative resource form.
   - No `http`, host name or `lib/resources/` path is written.
   - A content uploaded twice is stored once.
   - A design reopens from the mock after the resources are served from another base.

   Tests: Task 5 (`BackendHomeRecorder.test.mjs`), Task 6 (the mock refuses an absolute URL), Task 7 (save, reload, open).
4. **Hostile or broken answers.** A 500 HTML page where JSON is expected, a truncated zip, a resource 404 or an answer that never
   comes: each ends in a reported error, never a hang, and server HTML is never parsed or shown as markup. Tests: Task 4
   (`classify`), Task 5 (truncated zip, resource 404), Task 7 (a 500 from a routed request in the e2e).
5. **Script order and globals.**
   - Each new `ui` file is a load-order part, and the rest of `toolkit.js` and `SweetHome3DJSApplication.js` loads after it.
   - The smoke probe lists the globals added and removed.
   - The policy guard sees no violation, also in a cloned template and in the mock's list page.

   Tests: Tasks 2 and 3 (`load-order.test`, `smoke.spec.ts`), Task 6 (`csp-guard.spec.ts` over `/designs`).

---

### Task 1: pre-flight, survey and the widened bans

**Files:**
- `docs/REFACTOR.md`: the section, P6-T1-1 (the base) and the survey.
- `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`: the dated note about model import (decision of 2026-12-24).
- `bin/lib/strict-check.mjs`: the page bans of P6-C, and `pageHtmlProblems` over `dev/*.html`.
- `tests/unit/strict-check.test.mjs`.

- [ ] **Step 1: The survey, recorded in the section.**
  - Every HTML string passed to `JSComponent` or `JSDialog`, file:line, each marked static or built from runtime values.
  - Every `alert`, `confirm` and `prompt`, with the test that answers it.
  - The open carry items that name a file of the wave.
  - The Swing tags found in the values of `sh3djs/resources/localization*.json` (the allowlist of `SwingHtml`).
  - The policy sources the page uses beyond `'self'` (`data:` and `blob:` of `img-src`, `blob:` of `connect-src`), each with the
    code that needs it.
  - Whether an empty `ui` project that references `three` compiles without `skipLibCheck`.
  - The order of conversion, from the references between the 13 files. Measured at 2baf434e:
    - `toolkit` and `ModelPreviewComponent`, `FurnitureCatalogListPanel` and `PlanComponent` name none of the others;
    - `ColorButton` and `TextureChoiceComponent` name `toolkit`; `FurnitureTablePanel` names `JSTreeTable`;
    - `ModelMaterialsComponent` names `ModelPreviewComponent`, `ColorButton` and `toolkit`;
    - `HomeComponent3D` names `PlanComponent`; `HomePane` names `HomeComponent3D` and `toolkit`;
    - `JSViewFactory` names all of them; `SweetHome3DJSApplication` names `HomePane`, `JSViewFactory` and `toolkit`.
- [ ] **Step 2: Write the failing tool tests** in `tests/unit/strict-check.test.mjs`:
  - "pageBanProblems refuses the HTML parsers and style writes": a page `.ts` holding each of `new DOMParser()`,
    `range.createContextualFragment(s)`, `el.setHTMLUnsafe(s)`, `frame.srcdoc = s`, `el.style = "x"`, `el.style.cssText = "x"` and
    `document.writeln(s)` gets one problem each. `el.style.display = "none"` and `el.style.setProperty("--x", v)` get none.
  - "pageHtmlProblems refuses inline code in a page": a `style` attribute, an `onclick` attribute, a `<script>` without `src` (but
    not `type="application/json"`) and a `javascript:` URL each give one problem, also inside a `<template>`. `dev/index.html` gives
    none.
- [ ] **Step 3:** Run them: they fail. Implement both in `bin/lib/strict-check.mjs` (`--check` reads `dev/*.html` too). Run them:
  they pass.
- [ ] **Step 4:** Every gate. Commit `test: plan 6's survey, the HTML-parser and style-write bans, the page HTML check (P6-T1)`.

### Task 2: the `ui` project, `TemplateText`, `SwingHtml`, `Dom` and `Templates`

**Files:**
- Create:
  - `sh3djs/tsconfig.ui.json`;
  - `sh3djs/src/ui/TemplateText.ts` and `SwingHtml.ts` (logic halves);
  - `sh3djs/src/ui/Dom.ts` and `Templates.ts` (DOM halves).
- Modify:
  - `PROJECTS` and `bin/lib/build-dist.mjs` (P6-A);
  - the load-order, global-names and class-names tests;
  - `smoke.spec.ts` (the globals added).
- Test: `tests/unit/page/TemplateText.test.mjs`, `SwingHtml.test.mjs`, `Templates.test.mjs`.

**Interfaces:**
- Produces, each a class of static methods as `ShapeTools`:
  - `TemplateText.substitute(text: string, lookup: (resourceClass: string, key: string) => string): string`;
  - `SwingHtml.parse(label: string): SwingHtml.Node[]`, where `type Node = { kind: "text", text: string } | { kind: "break" } |
    { kind: <an allowlisted tag>, children: Node[] }`;
  - `SwingHtml.toPlainText(label: string): string`;
  - `Dom.element<K extends keyof HTMLElementTagNameMap>(tag: K, props?: Dom.Props, children?: (Node | string)[]):
    HTMLElementTagNameMap[K]` (`Props`: `className`, `name`, `dataName`, `type`, `title`, `value`, `id`, `htmlFor`, `role`,
    `ariaLabel`, `disabled`, `checked`, `tabIndex`);
  - `Dom.swingLabel(parent: Element, label: string): void`;
  - `Dom.clear(element: Element): void`;
  - `Templates.instantiate(template: HTMLTemplateElement, preferences: UserPreferences): DocumentFragment`.

- [ ] **Step 1: Write the failing tests.**
  - "substitute replaces every place holder with the lookup's text": `"@{A.b} x @{C.d.e}"` gives the lookup's answers for
    `("A", "b")` and `("C", "d.e")`. A text without `@{` comes back as it was. A `@{` with no `}` stays.
  - "a label without <html> is one text node": `parse("a < b")` is `[{kind: "text", text: "a < b"}]`.
  - "Swing labels keep their breaks and bold": `parse("<html>A<br>B <b>C</b></html>")` is text A, break, text "B ", then bold
    holding text C.
  - "entities are text": `&lt;img&gt;`, `&amp;`, `&nbsp;`, `&#233;` and `&#xE9;` decode to `<img>`, `&`, U+00A0, `é`, `é`.
  - "an unknown tag keeps its text, never an element": `<html><img src=x onerror=alert(1)>t<script>u</script></html>` gives the
    texts `t` and `u` and no element node.
  - "every label of the localization files parses": `toPlainText` of each `<html>` value of the 21 `localization*.json` files
    equals the result of `HomePane.js:2923`'s regular expression on it (cited), for every value.
  - "instantiate localizes text and the four attributes": run under the DOM stubs of `browser-stubs.mjs` (add a `template` stub
    with its fidelity case in `stub-fidelity.spec.ts`, P3b-F).
- [ ] **Step 2:** Run them: they fail with "TemplateText is not defined".
- [ ] **Step 3:** Implement the four files. The project's first files; every gate that walks `PROJECTS` sees them.
- [ ] **Step 4:** Run them: they pass. `bin/build`. The smoke spec lists the four globals.
- [ ] **Step 5:** Every gate. Commit `feat(ui): the ui project, TemplateText and SwingHtml at 100 %, Dom and Templates (P6-T2)`.

### Task 3: `JSComponent` and `JSDialog`, and the templates sweep

**Files:**
- Create `sh3djs/src/ui/JSComponent.ts` and `JSDialog.ts`, and delete their part of `toolkit.js` (`toolkit.js:22-496`).
- Logic half `sh3djs/src/ui/DialogModel.ts`: the key handling (Enter applies unless the focus is in a text area or on a button,
  Escape cancels) and the stacking order of open dialogs, from `toolkit.js`.
- `dev/index.html`: every template of the survey, and the ten `div.dialog-template` as `<template>`.
- The JavaScript callers (P6-G): `ColorButton.js`, `ModelMaterialsComponent.js`, `TextureChoiceComponent.js`, `HomePane.js`,
  `JSViewFactory.js`, `SweetHome3DJSApplication.js`, and the rest of `toolkit.js`.
- Tests: `tests/unit/page/DialogModel.test.mjs`, and a new `tests/e2e/hostile-names.spec.ts`.

**Interfaces:**
- Consumes: Task 2.
- Produces:
  - `class JSComponent { constructor(preferences: UserPreferences, template: HTMLTemplateElement | HTMLElement | null,
    useElementAsRootHTMLElement?: boolean) }`, keeping every public member of `toolkit.js:22-264` with its name. An
    `HTMLElement` given without `useElementAsRootHTMLElement` is a legacy `div` template, refused with an `IllegalArgumentError`
    after the sweep, so no caller is missed.
  - `JSComponent.substituteWithLocale(preferences, text): string`, kept for the remaining JavaScript, text only.
  - `class JSDialog extends JSComponent`, with `toolkit.js:266-496`'s members and its `behavior` record typed
    `JSDialog.Behavior` (`applier`, `disposer`, `initializer`, `size`).

- [ ] **Step 1: Write the failing tests.** `DialogModel.test.mjs`:
  - "Enter applies from a text field but not from a text area or a button";
  - "Escape cancels the top dialog only";
  - "the last opened dialog is on top, and closing it gives the top back to the one before".

  `hostile-names.spec.ts` (at most 20 s):
  - "a hostile level name is text": a level named `<img src=x onerror=window.__pwned=1>` shows that text in the level selector and
    the level dialog. `window.__pwned` stays undefined and no policy report comes.
- [ ] **Step 2:** Run them: they fail (the level selector sets the name through `innerHTML`, `HomePane.js:130`, a defect from 857).
- [ ] **Step 3:** The conversion and the sweep.
  - Every `innerHTML` of the two classes goes, and every caller's string template becomes a page template (P6-G).
  - The level selector line of `HomePane.js` is fixed with `textContent` as the defect.
- [ ] **Step 4:** Run the tests and `ui-dialogs-*`, `ui-wizards*`, `ui-look*`, `ui-menubar*` and `csp-guard`: they pass unedited.
- [ ] **Step 5:** Every gate. Commit(s) tagged `(P6-T3, defect N)`.

### Task 4: `BackendSettings`, `BackendSession` and `BackendTexts`

**Files:**
- Create `sh3djs/src/BackendSettings.ts`, `BackendSession.ts` and `BackendTexts.ts` (logic project, appended after
  `RecordedUserPreferences`).
- Tests: `tests/unit/page/BackendSettings.test.mjs`, `BackendSession.test.mjs`, `BackendTexts.test.mjs`.

**Interfaces:**
- Produces:
  - `interface BackendSettings` with the fields of the settings table, `urls` resolved to absolute URLs.
  - `BackendSettings.read(json: unknown, pageUrl: string): BackendSettings`. It throws an `IllegalArgumentError` whose message
    names the first bad field.
  - `interface BackendResponse { status: number; contentType: string; text: string }`.
  - `type BackendOutcome`:
    - `{ kind: "ok", json: unknown }`;
    - `{ kind: "session-ended" }`;
    - `{ kind: "conflict", error: "lock" | "stale", current: number | null, holder: string | null, since: string | null }`;
    - `{ kind: "refused", message: string }`;
    - `{ kind: "failed", status: number }`.
  - `BackendSession.classify(response: BackendResponse): BackendOutcome`.
  - `interface BackendTransport { send(method: "GET" | "HEAD" | "POST", url: string, body: Blob | null, headers: Record<string,
    string>, done: (response: BackendResponse) => void): void; beacon(url: string, form: FormData): boolean }`, with
    `BackendSession.XHR_TRANSPORT`, the page's `XMLHttpRequest` and `navigator.sendBeacon`.
  - `interface BackendClock { now(): number; setTimeout(task: () => void, ms: number): number; clearTimeout(id: number): void }`.
  - `interface BackendSessionListener { lockLost(holder: string | null, since: string | null): void; sessionEnded(): void;
    newerFile(fileId: number): void }`.
  - `class BackendSession { constructor(settings, transport, clock, listener); headers(): Record<string, string>;
    noteInput(): void; start(): void; stop(): void }`.
  - `BackendTexts.get(language: string): BackendTexts.Texts`, with the keys of the banners and dialogs of Tasks 7 and 8, in the
    languages of `ShadowLinesModel`'s table, English as fallback.

- [ ] **Step 1: Write the failing tests.**

  `BackendSettings.test.mjs`:
  - "reads the mock's settings": the mock's JSON for design 1 at `http://127.0.0.1:8320/` gives `designId` 1 and `urls.file`
    `http://127.0.0.1:8320/designs/1/file`.
  - "refuses a design id that is not a positive safe integer": 0, -1, 1.5, `"1"` and 2^53 each throw a message naming `designId`.
  - "refuses a URL of another origin": `https://example.org/x`, `//example.org/x`, `javascript:x` and `data:,x` each throw,
    naming the field.
  - "refuses a resource prefix that is not one segment and a slash": `""`, `"/"`, `"../"`, `"a/b/"` and `"res"`.
  - "pingSeconds defaults to 10 and stays within 1 to 600".
  - "readOnly: holder and since are set exactly for a lock".

  `BackendSession.test.mjs`, with a fake clock and transport:
  - "start takes the lock with one POST carrying the CSRF header and no body".
  - "a read-only session takes no lock and sends no ping".
  - "no input, no ping": three intervals without `noteInput` send nothing after the first request.
  - "input then an interval sends one renewal": the next interval with no input sends none.
  - "a renewal answered 409 tells lockLost(holder, since) and stops pinging".
  - "a 401 or a 419 tells sessionEnded once and stops pinging".
  - "a renewal naming a newer file tells newerFile once per id".
  - "stop sends one beacon with `_token` and clears the timers": a second `stop` sends nothing.
  - "classify": a 200 JSON answer is ok; a 200 `text/html` answer is failed and never parsed; 401 and 419 are session-ended; a
    409 with `{error: "stale", current: 7}` is a conflict with current 7; 413 and 422 are refused, with the message cut to 300
    characters and taken as text; a 500 HTML page is failed 500; status 0 is failed 0.

  `BackendTexts.test.mjs`:
  - "every language has every key".
- [ ] **Step 2:** Run them: they fail.
- [ ] **Step 3:** Implement the three files.
- [ ] **Step 4:** Run them: they pass at 100/100/100.
- [ ] **Step 5:** Every gate. Commit `feat: the backend settings, session and texts, at 100 % (P6-T4)`.

### Task 5: `BackendHomeRecorder` and the preferences' headers

**Files:**
- Create `sh3djs/src/BackendHomeRecorder.ts` (logic project, after `DirectHomeRecorder`).
- Modify:
  - `sh3djs/src/RecordedUserPreferences.ts`: an optional `requestHeaders` configuration, sent with every write;
  - `sh3djs/src/core/model/HomeRecorder.ts`: a request id in the worker's message and reply (item 97, a defect).
- Tests: `tests/unit/page/BackendHomeRecorder.test.mjs`, and additions to `RecordedUserPreferences.test.mjs` and
  `HomeRecorder.test.mjs`. Use the async request, `crypto` and worker stubs.

**Interfaces:**
- Consumes: Task 4.
- Produces:
  - `class BackendHomeRecorder extends HomeRecorder { constructor(configuration: HomeRecorderConfiguration, settings:
    BackendSettings, session: BackendSession, transport: BackendTransport) }`, with:
    - `readDesign(version: number | null, observer: BackendHomeRecorder.ReadObserver): void`;
    - `writeDesign(home: Home, observer: BackendHomeRecorder.WriteObserver): AbortableOperation`;
    - `promote(home: Home, observer: BackendHomeRecorder.PromoteObserver): AbortableOperation`;
    - `getCurrentFile(): number | null`.
  - `ReadObserver { homeLoaded(home: Home): void; noFile(): void; sessionEnded(): void; homeError(error: Error): void }`.
  - `WriteObserver { homeSaved(fileId: number): void; conflict(outcome): void; sessionEnded(): void; refused(message: string):
    void; failed(message: string): void }`.
  - `PromoteObserver { promoted(editorUrl: string): void } & Omit<WriteObserver, "homeSaved">`.

- [ ] **Step 1: Write the failing tests.**
  - "reads the current file, or version N": the requests are `GET urls.file` and `GET urls.file?version=3`.
  - "a design with no file opens as a new home": a 404 tells `noFile`.
  - "a truncated zip or a resource 404 is a homeError, never a hang".
  - "resource contents resolve against the resource base": `resources/<sha>.png`, and `jar:resources/<sha>.zip!/a.obj` keeps its
    entry. The values `0` and `1/model.obj` stay zip entries.
  - "an absolute URL of another origin is refused, naming it (item 111)".
  - "a same-origin `lib/resources/` URL of a legacy home opens, and is uploaded and made relative at the next save".
  - "save uploads each content once": `HEAD` 404 then `POST urls.resources`; a `HEAD` 200 skips the `POST`; two pieces sharing a
    model make one upload.
  - "the saved Home.xml holds only relative resource URLs": no `http`, no `127.0.0.1`, no `lib/resources/`, and no content entry
    in the zip.
  - "save posts the zip with the CSRF header and X-Started-From": `none` for a new design, else `currentFile`.
  - "200 {file: 12} makes 12 the next save's X-Started-From".
  - "409, 401, 419, 422 and an HTML 500 reach the observer's matching method": the home stays modified, and nothing is parsed from
    HTML.
  - "a failed upload ends the save before the zip is sent".
  - "promote posts the zip to urls.promote and tells the editor URL, which must be on the page's origin".
  - "two saves in flight on one recorder each get their own worker reply (item 97)": it fails at the base.
  - "the preferences are written with the session's CSRF header".
- [ ] **Step 2:** Run them: they fail.
- [ ] **Step 3:** Implement P6-I and the two changes.
- [ ] **Step 4:** Run them: they pass at 100/100/100.
- [ ] **Step 5:** Every gate. Commit(s) tagged `(P6-T5, defect N)`.

### Task 6: the mock of the contract

**Files:**
- Create `bin/lib/dev-backend.php`, called by `bin/lib/dev-router.php` before its static rules.
- Create `dev/designs.css`, the list page's stylesheet.
- Create `tests/e2e/backend-contract.spec.ts` (at most 20 s; split if not).
- `bin/dev-serve`: the help text.

**Interfaces:**
- Produces the HTTP contract of "The backend contract as this plan builds it". The PHP scripts stay this task; they go in Task 7.

- [ ] **Step 1: Write the failing spec** (Playwright's `request`, no page):
  - "a new design has no file";
  - "a write without the token is 419, without a session 401, by GET 405";
  - "save, then a save from a stale file is 409 stale";
  - "a second user's lock is 409 with the holder";
  - "a PNG is stored once under its hash, and HEAD finds it";
  - "a resource that is not what it claims is 422";
  - "a zip with `../a`, a backslash or a `/` entry is 422";
  - "a Home.xml naming an absolute URL or a missing resource is 422";
  - "a body over the cap is 413";
  - "preferences round-trip";
  - "any `.php` path is 404, and `data/` is never served";
  - "login redirects only to a path on this origin";
  - "the settings block cannot be closed by a design name holding `</script>`".

  `csp-guard.spec.ts` gains "the list page runs under the policy, with no violation".
- [ ] **Step 2:** Run it: it fails.
- [ ] **Step 3:** Implement the mock.
- [ ] **Step 4:** Run it and `csp-guard.spec.ts`: they pass. The full suite is unchanged (the page still uses the PHP scripts).
- [ ] **Step 5:** Every gate. Commit `feat(dev): a localhost mock of the backend contract (P6-T6)`.

### Task 7: the editor on the contract; the PHP scripts and `IncrementalHomeRecorder` deleted

**Files:**
- Create `sh3djs/src/ui/BackendHomeController.ts`.
- Delete `dev/writeData.php`, `dev/listHomes.php`, `dev/deleteHome.php` and `sh3djs/src/IncrementalHomeRecorder.js`.
- Modify:
  - `SweetHome3DJSApplication.js` and `dev/main.js` (P6-G);
  - `sh3djs/src/DirectHomeRecorder.ts`: its server URLs go, and it keeps `localstorage://` and `indexeddb://`, which the recovery
    uses;
  - `bin/lib/dev-router.php`: the save-script rules go;
  - `dev/index.html`: `{"mode": "backend"}`;
  - `bin/lib/dev-config.mjs`;
  - `CLAUDE.md`: the "Never deploy `dev/`" rule describes the mock.
- e2e: the tests of P6-E, and `support/data-dir.ts` for the new layout of `data/`.
- Tests: `tests/unit/page/BackendHomeController.test.mjs` (controller doubles); `DirectHomeRecorder.test.mjs` loses the server
  cases.

**Interfaces:**
- Consumes: Tasks 3 to 6.
- Produces:
  - `class BackendHomeController extends HomeController { constructor(home: Home, application: HomeApplication, viewFactory:
    ViewFactory, recorder: BackendHomeRecorder, settings: BackendSettings, navigator: BackendHomeController.Navigator) }`, with
    `newHome()`, `open()`, `save(postSaveTask?)`, `saveAs(postSaveTask?)`, `close()`, and `openFromComputer()`,
    `saveToComputer()`, `exportToCSV()` ported from `SweetHome3DJSApplication.js:504-636`.
  - `interface Navigator { go(url: string): void }`: `window.location.assign` in the page, a double in the tests.
  - The progress dialogs use `JSDialog`.

- [ ] **Step 1: Write the failing tests.**
  - "new home and open ask the save question, then go to the list": they do not go on Cancel.
  - "save sends the design and marks the home saved; a read-only design does not save".
  - "save as promotes and goes to the new editor; without canCreate the action is disabled".
  - "the home is named after designName".

  e2e (replacing P6-E's tests; each file at most 20 s):
  - "save, reload, open": the design reopens from the mock, and `/__mock/state` names one file.
  - "save as makes a new design and opens it".
  - "open goes to the list page, whose link opens the design".
  - "a home saved before the conversion opens": seeded through `/__mock/designs`, its URLs given this process's port as
    `support/home-fixture.ts` does.
  - "a 500 from the save is reported, and the home stays modified".
- [ ] **Step 2:** Run them: they fail.
- [ ] **Step 3:** The controller, the wiring and the deletions. Close carry items 12, 19, 94, 95 and the PHP part of 122.
- [ ] **Step 4:** The full e2e suite: the inventory, look and menu bar specs pass unedited, except P6-E's list. Update
  `docs/UI-INVENTORY.md`'s rows.
- [ ] **Step 5:** Every gate. Commit(s) tagged `(P6-T7, defect N)`.

### Task 8: the contract's UI, and `AutoRecoveryManager` in TypeScript

**Files:**
- Create `sh3djs/src/ui/BackendBanner.ts` (the read-only, lock-lost and newer-file banner) and `ui/BackendDialogs.ts` (the 409
  and the log-in-again dialogs).
- Create `ui/AutoRecoveryManager.ts`, moved from `SweetHome3DJSApplication.js:887-1237`, and its logic half `ui/RecoveryModel.ts`.
  The recovery key is `design-<id>`. The started-from file is stored with the recovered home as the home property
  `sweethome3djs-ts.backend.startedFrom`, and a recovered home saves from it.
- Templates in `dev/index.html`; rules in `sh3djs/lib/sweethome3djs.css` on the `--wg-*` tokens.
- Tests: `tests/unit/page/RecoveryModel.test.mjs`, and the existing `AutoRecoveryManager.test.mjs` moved onto the TypeScript.
- Create `tests/e2e/backend-session.spec.ts` and `backend-recovery.spec.ts`, each at most 20 s.

**Interfaces:**
- Consumes: Tasks 3, 4, 5 and 7. `BackendSessionListener` is implemented by the banner and the controller.
- Produces `BackendDialogs.showConflict(outcome, choices: { saveAsNew: (() => void) | null; saveToComputer: () => void })` and
  `BackendDialogs.showSessionEnded(loginUrl: string, keep: (done: () => void) => void)`.

- [ ] **Step 1: Write the failing tests.** `RecoveryModel.test.mjs`:
  - "a recovered home keeps the file it started from";
  - "the recovery of another design is not offered";
  - "an older recovery than the stored file is offered with its time".

  `backend-session.spec.ts`:
  - "opening takes the lock": `/__mock/state` names `dev`.
  - "a second user opens read-only, with the holder and time in the banner, and Save disabled".
  - "a save after a lost lock shows the 409 dialog with its three choices": Keep editing leaves the home modified; Save to computer
    downloads a `.sh3x`.
  - "no input, no ping; input, one ping" (`pingSeconds` 1 through the mock's `?ping=1`).
  - "closing the page releases the lock".

  `backend-recovery.spec.ts`:
  - "an expired session keeps the work, asks to log in, and the design reopens with the recovered work after login". The question
    is the in-page dialog (P6-D). The first save goes through the 409 check against the file it started from.
- [ ] **Step 2:** Run them: they fail.
- [ ] **Step 3:** Implement. `confirm` (`SweetHome3DJSApplication.js:972`) becomes an in-page dialog (P6-D).
- [ ] **Step 4:** Run them: they pass. Run the full suite.
- [ ] **Step 5:** Every gate. Commit(s) tagged `(P6-T8, defect N)`.

### Task 9: `JSWizardDialog`, `JSImageResizingDialog`, `JSPopupMenu` and `JSComboBox`

**Files:**
- Create `sh3djs/src/ui/JSWizardDialog.ts`, `JSImageResizingDialog.ts`, `JSPopupMenu.ts`, `JSComboBox.ts` (`toolkit.js:497-1478`
  and `1920-2142` at the base) and the logic half `ui/PopupMenuModel.ts`.
- Tests: `tests/unit/page/PopupMenuModel.test.mjs`.

**Interfaces:**
- Produces the four classes with their base members. `JSPopupMenu.Builder` and `JSComboBox`'s options record are typed
  (`JSComboBox.Options`: `nullable`, `selectionChanged`, `nameFunction`, `render`). A renderer builds nodes; it never returns HTML
  text.
- `PopupMenuModel`:
  - `visibleItems(items: PopupMenuModel.Item[]): PopupMenuModel.Item[]`: separators collapsed at the ends and in pairs, as
    `toolkit.js` does (cited);
  - `nextEnabled(items, index, step: 1 | -1): number`: arrow keys skip separators and disabled items and wrap;
  - `subMenuSide(anchor, menuSize, viewport): "left" | "right"`.

- [ ] **Step 1: Write the failing tests:** "separators collapse at the ends and in pairs"; "arrows skip disabled items and
  separators and wrap"; "a sub-menu opens on the side with room".
- [ ] **Step 2:** Run them: they fail.
- [ ] **Step 3:** The conversion. `toolkit.js:962`'s check mark is set with `textContent` (`"✓"` or U+00A0).
- [ ] **Step 4:** Run them, `ui-menus`, `ui-wizards*`, `ui-menubar*` and the import specs: they pass unedited.
- [ ] **Step 5:** Every gate. Commit(s) tagged `(P6-T9, defect N)`.

### Task 10: `JSSpinner` and `JSTreeTable`; `toolkit.js` deleted

**Files:**
- Create `sh3djs/src/ui/JSSpinner.ts` and `JSTreeTable.ts`, and the logic halves `ui/SpinnerModel.ts` and `ui/TreeTableModel.ts`.
- Delete `toolkit.js` and its `APPLICATION_SOURCES` entry.
- The spinner's invalid state becomes the class `invalid` on `--wg-error`, in place of the inline red (Weatherglass's deferred
  minor).

**Interfaces:**
- `SpinnerModel`:
  - `parse(text: string, format: Format, nullable: boolean): number | null | "invalid"`;
  - `step(value: number | null, delta: number, min: number, max: number, stepSize: number): number`: clamped, and floats as Java's
    `SpinnerNumberModel` (`javax/swing/SpinnerNumberModel.java`, cited through OpenJDK 21);
  - `format(value: number | null, format: Format): string`.
- `TreeTableModel`:
  - `rows<T>(roots: T[], children: (row: T) => T[], expanded: (row: T) => boolean): TreeTableModel.Row<T>[]` (depth and
    has-children kept);
  - `sort<T>(rows, compare, descending: boolean)`, stable as Java's `Collections.sort`;
  - `columnWidths(...)` as `toolkit.js` computes them (cited).

- [ ] **Step 1: Write the failing tests:**
  - "a spinner parses the formats of `LengthUnit` and refuses junk": cases from `LengthUnit`'s formats, in the four units;
  - "a step stays within min and max, in floats";
  - "a nullable spinner accepts empty";
  - "rows follow expansion";
  - "the sort is stable and descending reverses it";
  - "column widths".
- [ ] **Step 2:** Run them: they fail.
- [ ] **Step 3:** The conversion.
- [ ] **Step 4:** Run them, `ui-dialogs-*`, `ui-look*` and `ui-toolbar`: they pass unedited.
- [ ] **Step 5:** Every gate. Commit(s) tagged `(P6-T10, defect N)`.

### Task 11: `ColorButton` and `TextureChoiceComponent`

**Files:**
- Create `sh3djs/src/ui/ColorButton.ts`, `JSColorChooser.ts`, `JSColorChooserDialog.ts`, `TextureChoiceComponent.ts` and
  `JSTextureDialog.ts`, and delete the two `.js` files.
- Logic halves: `ui/ColorChooserModel.ts` and `ui/TextureChoiceModel.ts`.

**Interfaces:**
- `ColorChooserModel`:
  - `parseHex(text): number | null`;
  - `toHex(rgb): string` (`#RRGGBB`, as the base);
  - `addRecent(recent: number[], color: number, max: number): number[]`.
- `TextureChoiceModel`:
  - `addRecent(recent: HomeTexture[], texture, max): HomeTexture[]`: equality as `HomeTexture.equals`;
  - `filterCatalogue(textures, category, search)`.
- `TextureChoiceComponent.confirmDeleteSelectedCatalogTexture()` returns `false` and asks in an in-page dialog. On OK it deletes the
  texture as `TextureChoiceController.deleteSelectedCatalogTexture` does after a yes (P6-D).

- [ ] **Step 1: Write the failing tests:** "hex in and out"; "recent colours keep the newest first, without duplicates, up to
  the max"; "recent textures likewise"; "the catalogue filter".
- [ ] **Step 2:** Run them: they fail.
- [ ] **Step 3:** The conversion. A catalogue texture's image is built with `Dom.element("img")` (`TextureChoiceComponent.js:134`).
- [ ] **Step 4:** Run them and `ui-dialogs-home-3`, where only "texture delete asks" answers the in-page dialog (P6-D). Then
  `ui-look*`.
- [ ] **Step 5:** Every gate. Commit(s) tagged `(P6-T11, defect N)`.

### Task 12: `ModelPreviewComponent`

**Files:**
- Create `sh3djs/src/ui/ModelPreviewComponent.ts` and delete the `.js`.
- Logic half `ui/ModelPreviewModel.ts`: yaw, pitch and distance from pointer and wheel deltas, with limits as the base
  (`ModelPreviewComponent.js`, cited).

**Interfaces:**
- `ModelPreviewModel.rotate(state: ModelPreviewModel.State, dx: number, dy: number): State`.
- `ModelPreviewModel.zoom(state, wheelDelta: number): State`.
- `ModelPreviewModel.State`: `yaw`, `pitch`, `distanceFactor`.

- [ ] **Step 1: Write the failing tests:**
  - "rotation wraps yaw and clamps pitch as the base";
  - "zoom clamps the distance".
  - Item 110: "an image that fails to decode ends the preview's wait": an e2e case in `model-canvases.spec.ts`, which must stay
    within 20 s, else a new file.
- [ ] **Step 2:** Run them: they fail (item 110 at the base).
- [ ] **Step 3:** The conversion and the fix.
- [ ] **Step 4:** Run them, `model-canvases`, `import-furniture*` and `ui-wizards-2`. The recorded pictures must stay
  byte-identical; if one moves, stop and report.
- [ ] **Step 5:** Every gate. Commit(s) tagged `(P6-T12, defect N)`.

### Task 13: `ModelMaterialsComponent`

**Files:**
- Create `sh3djs/src/ui/ModelMaterialsComponent.ts` and `JSModelMaterialsSelectorDialog.ts`, and delete the `.js`.
- Logic half `ui/ModelMaterialsModel.ts`: the material list's names and order, and the radio state for each material (unchanged,
  invisible, colour, texture) as the base computes them (cited).

- [ ] **Step 1: Write the failing tests:** "the list shows the model's materials in the base's order and names"; "each
  material's radio state follows its modification".
- [ ] **Step 2:** Run them: they fail.
- [ ] **Step 3:** The conversion. `ModelMaterialsComponent.js:37` and `:414-417` are built with `Dom`.
- [ ] **Step 4:** Run them, `ui-dialogs-home-3` ("materials dialog opens and cancels") and `ui-look*`: they pass unedited.
- [ ] **Step 5:** Every gate. Commit(s) tagged `(P6-T13, defect N)`.

### Task 14: `FurnitureCatalogListPanel` and `FurnitureTablePanel`

**Files:**
- Create `sh3djs/src/ui/FurnitureCatalogListPanel.ts` and `FurnitureTablePanel.ts`, and delete the `.js` files.
- Logic halves: `ui/CatalogListModel.ts` and `ui/FurnitureTableModel.ts`.

**Interfaces:**
- `CatalogListModel`:
  - `filter(pieces: CatalogPieceOfFurniture[], category: FurnitureCategory | null, search: string): CatalogPieceOfFurniture[]`, the
    base's matching (cited);
  - `tooltipLines(piece, preferences): string[]`.
- `FurnitureTableModel`:
  - `cellText(piece: HomePieceOfFurniture, property: string, preferences): string`: each column's text, as
    `FurnitureTablePanel.js` renders it, in place of the cell's `innerHTML` at `FurnitureTablePanel.js:426`;
  - `sortedRows(home, property, descending)`, with `FurnitureTable.java`'s comparators (cited);
  - `expandedRows(...)` for `EXPANDED_ROWS_VISUAL_PROPERTY`.

- [ ] **Step 1: Write the failing tests:**
  - "the filter matches name, category and creator as the base";
  - "each column's text, for a piece of each kind (a group, a door, a light, a piece with a price)";
  - "the sort per column, ascending and descending, stable";
  - "expanded rows survive a reload of the property".
- [ ] **Step 2:** Run them: they fail.
- [ ] **Step 3:** The conversion. A cell with a colour or a texture is built with `Dom`; any piece name goes through `textContent`.
- [ ] **Step 4:** Run them and the inventory, look and import specs: they pass unedited.
- [ ] **Step 5:** Every gate. Commit(s) tagged `(P6-T14, defect N)`.

### Task 15: close, final review and its fix wave

**Files:**
- `docs/REFACTOR.md`: the closing account, measured, and the carry items updated.
- `docs/TESTING.md`: the mock and its specs; the logic and DOM halves.
- `docs/TYPING.md` and `docs/FORK.md`.
- `docs/PAGE-WAVE.md`, regenerated by `bin/lib/measure-page.mjs`.
- `docs/INSTALL.md`: the mock replaces the PHP scripts.
- `CLAUDE.md` (Status, and the `dev/` rule) and `README.md`.

- [ ] **Step 1:** An independent review of the whole plan's diff on opus, with the Review Focus. It saves, reloads, promotes,
  locks, expires and recovers designs on the mock in Chromium, and opens every dialog and picker at the base and at the close side
  by side.
- [ ] **Step 2:** One fix wave, then a re-review of the fixes.
- [ ] **Step 3:** The docs, with figures measured after the last fix: page `.js` files and lines left, `innerHTML`-family uses left,
  tests, coverage files, the e2e count and the bundle's size.
- [ ] **Step 4:** Every gate. Commit `docs: the page-code wave, plan 6, done`.

---

## Plan 7 scope (in order)

The rest of the wave: about 19 700 lines in five files. It is likely two plans: 7a covers PlanComponent and HomeComponent3D, 7b the
rest.

1. **The pre-flight.**
   - A plan-view picture spec (`plan-pixels.spec.ts`): fixture homes drawn by the plan, recorded at the base, run twice
     byte-identical, at most 20 s.
   - The ruling for a class converted in parts: the TypeScript class holds the converted members, and the members not yet converted
     stay as `X.prototype.m = function` in the `.js` file, which loads after `ui`. They are declared to the class by an
     `interface X` merge, typed exactly, which shrinks each part and is gone at the last part. The last part's step checks
     `grep -c '^interface PlanComponent'` prints 0.
2. **`PlanComponent`** (6 763 lines) in six parts by responsibility:
   - 34-1047: the class, statics, enums, listeners, validate;
   - 1048-1988: mouse, touch, keyboard, actions, cursors;
   - 1989-2941: bounds, fonts, background, grid, other levels;
   - 2942-4134: rooms and walls;
   - 4135-5282: furniture, polylines, dimension lines, labels, compass;
   - 5283-6763: feedback, camera, scroll and scale, tooltips, icons.

   Logic halves for the geometry (bounds, text bounds, wall areas, the conversions, `getIndicator`), checked against
   `PlanComponent.java`. Items 74, 106 and 116.
3. **`HomeComponent3D`** (2 977) in two parts:
   - 40-1020: the component, navigation panel, listeners and camera geometry. Logic half: the approximate bounds and the distances,
     checked against `HomeComponent3D.java`.
   - 1021-2977: input, keys, the scene tree and its listeners, `Object3DBranchFactory`.

   Items 83, 107, 109 and 117.
4. **`HomePane`** (3 319) in three parts:
   - 33-1135: the class, actions, menus;
   - 1136-2395: toolbar, popups, the menu bar, splitters;
   - 2396-3319: the catalogue's drag and drop, and the dialogs and messages.

   P6-D applies to `showError`, `showMessage` and `showStoreCameraDialog`; `ui-dialogs-home-4.spec.ts` "store point of view asks"
   changes how it answers.
5. **`JSViewFactory`** (6 199) as one file per view, named after Java's Swing panel, with a thin factory:
   - `LevelPanel`, `CompassPanel`, `ObserverCameraPanel`, `LabelPanel`;
   - `WallPanel`, `RoomPanel`, `BaseboardChoiceComponent`;
   - `PolylinePanel`, `DimensionLinePanel`, `ImportedTextureWizardStepsPanel`;
   - `HomeFurniturePanel`, `UserPreferencesPanel`;
   - `BackgroundImageWizardStepsPanel`;
   - `ImportedFurnitureWizardStepsPanel`;
   - the factory.

   Items 15, 33 and 40; Weatherglass's dead `turnModel` branch; the wizard alerts (P6-D).
6. **`SweetHome3DJSApplication`**'s rest (`LocalFileHomeController`, the application) and an `EditorBootstrap.ts` that replaces
   `dev/main.js`. `APPLICATION_SOURCES` is then empty, and `alwaysStrict` turns on (P1-C).
7. **The close:**
   - the policy narrowed to what the survey's sources still need;
   - the host's question of where the editor's markup lives (P6-C);
   - the final review of the whole wave.
