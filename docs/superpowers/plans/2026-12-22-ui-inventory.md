# The interface inventory Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** List every control and dialog of the editor page in `docs/UI-INVENTORY.md` and cover each by a browser test that the
later restyle must pass unedited.

**Architecture:** One shared helper module (`tests/e2e/support/ui.ts`) holds every way the tests find a control, so the specs
read like the inventory and any structural hook lives in one place. Five spec files by place (toolbar and panes, menus, edit
dialogs, home dialogs, wizards), each at most 20 s. The document's rows name the test that checks them.

**Tech Stack:** Playwright 1.63.0 (Chromium 1243), TypeScript, the e2e harness of `bin/lib/run-e2e.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-22-ui-inventory-design.md`

## Global Constraints

- The page is untouched: no change in `sh3djs/`, `dev/`, the CSS or the resources. Files this plan may change: `tests/e2e/**`,
  `docs/**`, `bin/lib/run-e2e.mjs` (`SPEC_SECONDS` only), `CLAUDE.md` (Status only).
- A defect found in the page is not fixed here: it gets a row in the inventory's "Defects found" section (what, where, how to
  reproduce) and its test checks the rest of that control; the implementer reports it as a concern.
- Controls are found by what the user sees: role, accessible name, label text, tooltip (`title`), dialog title, or the page's
  `data-name` attributes. A class name or element structure is used only inside `tests/e2e/support/ui.ts`, and only one the
  page's code creates (`sh3djs/src/toolkit.js`, `HomePane.js`), never a class that exists only in a stylesheet. No colour,
  size, font or position is asserted, except the order of entries (toolbar groups, menu items).
- Each new spec file at most 20 s alone on an idle machine, its number in `SPEC_SECONDS` (`bin/lib/run-e2e.mjs`).
- Waits are for a state (a locator visible, hidden, enabled), never a fixed time; no retries, no `test.skip`, no `test.only`.
- Every spec attaches the guards (`attachGuards(page, EN_404_PATHS)`, `tests/e2e/support/guards.ts`) and ends each test
  with no dialog and no menu open.
- Labels are the en-US texts the page shows (the config's `locale: 'en-US'`).
- Setup (building a home with a wall, a room and a piece; selecting them) may use `page.evaluate` on the page's
  `application`; the control under test is always reached through the UI (click, keyboard, right-click).
- Gates of a commit (`CLAUDE.md`): no `bin/build` needed (no source change); `bin/check-build` once; then
  `npm run e2e` (under the shared e2e lock when several runs share the machine). No gate type-checks `tests/e2e` (Playwright strips
  the types; `npx tsc -p tsconfig.json` fails today on the missing Node types of every spec): write no `any`, and check that
  `npx tsc --noEmit -p tsconfig.json` reports no error in the new files other than the Node-types ones (TS2307 `node:*`,
  TS2580/TS2304 `process`, `Buffer`, `__dirname`, `require`).
- Commit identity: `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`, message
  ending `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never amend, never push.

## Review Focus

1. **A test that pins the look.** A locator on a styling class, a fixed pixel position or a colour would fail at the restyle
   even though nothing was lost. Every task's reviewer greps its spec for `.locator('.` and `nth(` outside `ui.ts`.
2. **A disabled check that passes because the control is missing.** `toBeDisabled()` on a locator that matches nothing
   fails, but a count or attribute read can return a vacuous answer: every state check first asserts the control is visible
   (Task 1's `expectButtonState`).
3. **A Cancel check that proves nothing.** Cancel with no field changed leaves the home unmodified whatever Cancel does:
   each Cancel test changes the same field the OK test changes, then cancels, then reads the home back unchanged (Tasks 3, 4).
4. **One test's leftover dialog breaking the next.** Each spec's `afterEach` asserts that no dialog and no menu is open
   (`expectNothingOpen`, Task 1), so a test that leaves one fails itself, not its neighbour.
5. **Timeouts under load.** The suite runs on four processes beside a busy machine: no wait shorter than Playwright's default
   expect timeout, and each spec builds its home once (`beforeAll`), not per test.

---

## File Structure

- `tests/e2e/support/ui.ts`: the helpers (Task 1), the one place that knows how the page builds toolbar buttons, menus and
  dialogs.
- `tests/e2e/ui-toolbar.spec.ts`: the toolbar and the panes (catalogue, furniture list, plan, 3D view, lighting bar) (Task 1).
- `tests/e2e/ui-menus.spec.ts`: the right-click menus (Task 2).
- `tests/e2e/ui-dialogs-edit.spec.ts`: the dialogs that edit a selected item (Task 3).
- `tests/e2e/ui-dialogs-home.spec.ts`: the dialogs about the home and the program, the pickers and the confirmations (Task 4).
- `tests/e2e/ui-wizards.spec.ts`: the three wizards (Task 5).
- `docs/UI-INVENTORY.md`: the list, one section per spec, plus "Defects found" (created in Task 1, a section added by each task).

Where things are built in the page (read-only): the toolbar and the menus in `sh3djs/src/HomePane.js`; the dialogs in
`sh3djs/src/JSViewFactory.js`, their markup templates in `dev/index.html` (`*-dialog-template`), the dialog and menu widgets
in `sh3djs/src/toolkit.js` (`JSDialog`, `JSWizardDialog`, `JSPopupMenu`); the lighting bar in `sh3djs/src/three/LightingBar*.ts`
and `LocationPanel*.ts`; existing helpers to reuse: `openEditor` (`tests/e2e/support/scene-page.ts`), `wizardDialog`,
`openAndChoose`, `catalogMenu` (`tests/e2e/support/import-fixtures.ts`).

The inventory's row format, in every section:

```markdown
| Control | Label or tooltip (en-US) | What it does | Reached by | Enabled when | Test |
|---|---|---|---|---|---|
| Undo | Undo / Can't Undo | undoes the last edit | toolbar, 4th group | an edit was made | ui-toolbar: "toolbar states with a wall selected" |
```

---

### Task 1: the helpers, the toolbar and the panes

**Files:**
- Create: `tests/e2e/support/ui.ts`, `tests/e2e/ui-toolbar.spec.ts`, `docs/UI-INVENTORY.md`
- Modify: `bin/lib/run-e2e.mjs` (`SPEC_SECONDS`: `'ui-toolbar.spec.ts'`)

**Interfaces:**
- Produces, in `tests/e2e/support/ui.ts`:
  - `type MenuEntry = { readonly label: string; readonly enabled: boolean } | { readonly separator: true }`
  - `openUi(page: Page): Promise<Guards>`: goes to `/`, waits as `openEditor` does, attaches the guards with `EN_404_PATHS`.
  - `buildSelectionHome(page: Page): Promise<void>`: through `page.evaluate`, adds to the open home one wall (0,0)-(400,0),
    one room (0,0)-(400,0)-(400,300)-(0,300) and one piece of the default catalogue ("Bed"), leaves nothing selected, and
    resets the home's modified state to false.
  - `select(page: Page, what: 'nothing' | 'wall' | 'room' | 'piece'): Promise<void>`: sets the selection (setup, evaluate).
  - `toolbarButton(page: Page, tooltip: string): Locator` (a tooltip that changes with state, like "Undo" / "Can't Undo",
    is matched by the string given).
  - `toolbarTooltips(page: Page): Promise<readonly (string | '|')[]>`: the toolbar's tooltips in order, `'|'` for a group
    separator.
  - `expectButtonState(button: Locator, enabled: boolean): Promise<void>`: asserts visible, then enabled or disabled.
  - `expectNothingOpen(page: Page): Promise<void>`: no visible dialog and no visible popup menu.
  - `homeModified(page: Page): Promise<boolean>`.
- Consumed by Tasks 2-5.

- [ ] **Step 1: Write the inventory's toolbar and panes sections from the page today.** Read `HomePane.js` (toolbar
  creation and the actions' enabled rules) and run the page (`bin/dev-serve --no-polyhaven --port 8330`, Chromium) to record
  each button's tooltip, group and enabled state with nothing selected, a wall, a room, a piece selected, and after one edit
  (Undo). Panes: catalogue (category selector, search field, category headers, a piece), furniture list (column headers,
  a row once a piece is in the home), plan (canvas, rulers if shown), 3D view (canvas), lighting bar (time slider, date
  slider, place button, gear button, and the controls of the place panel and the gear menu). One row per control, "Test" filled
  with the test title of Step 2.

- [ ] **Step 2: Write `tests/e2e/ui-toolbar.spec.ts`** with these tests (one page, `beforeAll` opens it and builds the home):
  - `"toolbar order and tooltips"`: `toolbarTooltips(page)` equals the inventory's list exactly (an array literal in the spec,
    the same order as the document).
  - `"toolbar states with nothing selected"`, `"... with a wall selected"`, `"... with a room selected"`, `"... with a piece
    selected"`: for each button of the inventory, `expectButtonState(button, expected)` with that selection.
  - `"undo after an edit"`: one edit through the UI (Cut the selected piece), then the Undo button is enabled with tooltip
    "Undo ...", and clicking it brings the piece back (home's furniture count read back).
  - `"panes are present"`: each pane control of the inventory is visible; the catalogue's search field filters (type "Bed",
    a "Bed" piece visible, a "Bath" piece hidden; clear it again).
  - `"lighting bar controls"`: the bar's sliders and buttons are visible; the place button opens the place panel and Escape
    or its close control closes it; the gear opens its menu, whose entries equal the inventory's list.
  - `afterEach`: `expectNothingOpen(page)`.

- [ ] **Step 3: See each test fail once.** For each test, change one expected value (a tooltip, a state, an order) and run
  `npx playwright test tests/e2e/ui-toolbar.spec.ts`; the failure names that control. Restore the value. Note the five
  failures (test, message) in the task report.

- [ ] **Step 4: Run it and time it.** `npx playwright test tests/e2e/ui-toolbar.spec.ts` passes; its time at most 20 s; put
  the time (rounded up) in `SPEC_SECONDS`.

- [ ] **Step 5: Gates and commit.** `bin/check-build`; the e2e suite under the flock (136+ tests, all pass). Commit
  `test: the interface inventory, toolbar and panes (docs/UI-INVENTORY.md, ui-toolbar.spec.ts)`.

### Task 2: the right-click menus

**Files:**
- Create: `tests/e2e/ui-menus.spec.ts`
- Modify: `tests/e2e/support/ui.ts` (add the two functions below), `docs/UI-INVENTORY.md` ("Right-click menus"),
  `bin/lib/run-e2e.mjs`

**Interfaces:**
- Consumes: Task 1's `openUi`, `buildSelectionHome`, `select`, `expectNothingOpen`, `MenuEntry`.
- Produces: `popupMenu(page: Page, target: Locator, position?: { x: number; y: number }): Promise<readonly MenuEntry[]>`
  (right-clicks, waits for the menu, returns its entries in order, sub-menus as their label only);
  `chooseMenuItem(page: Page, label: string): Promise<void>` (clicks a visible menu entry by label; the menu closes).

- [ ] **Step 1: Inventory section.** From `HomePane.js`'s popup menus and the page: the plan's menu (empty area; on a wall;
  on a room; on a piece), the 3D view's menu, the furniture list's menu (empty; on a row), the catalogue's menu (on a
  default piece; on an imported piece is Task 5's), each entry with its enabled state there, separators as rows "—".
- [ ] **Step 2: Write `tests/e2e/ui-menus.spec.ts`**, one test per menu and target of the inventory:
  `"plan menu on empty space"`, `"plan menu on a wall"`, `"plan menu on a room"`, `"plan menu on a piece"`,
  `"3D view menu"`, `"furniture list menu"`, `"furniture list menu on a row"`, `"catalogue menu on a piece"`: each
  `expect(await popupMenu(...)).toEqual([...])` with the inventory's entries; then Escape closes it. Plus `"a menu entry
  acts"`: on a piece, choose "Delete" (or the inventory's equivalent label) and the home has one piece fewer; undo it.
  `afterEach`: `expectNothingOpen`.
- [ ] **Step 3: See each fail once** (one changed entry per test), restore, note them in the report.
- [ ] **Step 4: Run, time (≤ 20 s), `SPEC_SECONDS`.**
- [ ] **Step 5: Gates and commit** `test: the interface inventory, right-click menus (ui-menus.spec.ts)`.

### Task 3: the dialogs that edit a selected item

**Files:**
- Create: `tests/e2e/ui-dialogs-edit.spec.ts`
- Modify: `tests/e2e/support/ui.ts` (below), `docs/UI-INVENTORY.md` ("Dialogs: editing"), `bin/lib/run-e2e.mjs`

**Interfaces:**
- Consumes: Tasks 1-2's helpers.
- Produces: `dialogByTitle(page: Page, title: string): Locator`; `fieldByLabel(dialog: Locator, label: string): Locator`
  (the input, select or checkbox the label names; label text as shown, colon optional);
  `closeDialog(dialog: Locator, button: 'OK' | 'Cancel'): Promise<void>` (clicks it, waits until the dialog is hidden).

- [ ] **Step 1: Inventory section.** For each dialog: its entry points (double-click, menu, toolbar), title, every field in
  order with its label and its starting value for the selection home, every button. Dialogs: wall, room, furniture
  (modify furniture), level (needs "Add level" first, then modify level), compass, text (label; add one with the text tool or
  setup), polyline and dimension (each added by setup, then opened by double-click), the observer camera (modify the
  visitor) if it edits the selected visitor.
- [ ] **Step 2: Write `tests/e2e/ui-dialogs-edit.spec.ts`.** Per dialog, two tests:
  - `"<dialog> fields"`: open it from its first entry point; title and every field (label, starting value) equal the
    inventory's; Cancel.
  - `"<dialog> Cancel and OK"`: change one field (the inventory names which: wall thickness, room name, piece name, level
    name, compass North direction, text's text, polyline thickness, dimension's offset), Cancel, read the item back
    unchanged and `homeModified` false; open again, change the same field, OK, read the item back changed; undo it.
  - `afterEach`: `expectNothingOpen`.
- [ ] **Step 3: See each fail once**, restore, note them.
- [ ] **Step 4: Run, time (≤ 20 s; if over, split the file into `ui-dialogs-edit.spec.ts` and `ui-dialogs-edit-2.spec.ts`
  by dialog), `SPEC_SECONDS`.**
- [ ] **Step 5: Gates and commit** `test: the interface inventory, editing dialogs (ui-dialogs-edit.spec.ts)`.

### Task 4: the home and program dialogs, the pickers and the confirmations

**Files:**
- Create: `tests/e2e/ui-dialogs-home.spec.ts`
- Modify: `docs/UI-INVENTORY.md` ("Dialogs: home and program", "Pickers", "Confirmations"), `bin/lib/run-e2e.mjs`

**Interfaces:**
- Consumes: Tasks 1-3's helpers (no new helper unless a picker needs one; if so, in `ui.ts`, named in the report).

- [ ] **Step 1: Inventory section.** Preferences, the 3D view's attributes (modify 3D view), the observer camera (if not
  Task 3's), About, the colour picker (from a colour button in the wall or room dialog), the texture picker (from a texture
  button) and the materials dialog (from the furniture dialog's materials button), and each confirmation the page asks
  (new home with a modified one, delete a level, delete cameras if offered, a failed open): entry point, title, fields,
  buttons.
- [ ] **Step 2: Write `tests/e2e/ui-dialogs-home.spec.ts`**, per dialog `"<dialog> fields"` and, where it changes the home or
  the preferences, `"<dialog> Cancel and OK"` (Preferences: the new walls' thickness, read back from the preferences;
  3D view: the ground colour or the walls' transparency, read from the home); for the pickers `"<picker> opens and
  cancels"` (open from its button, the picker's controls present, Cancel leaves the button's value); for each confirmation
  `"<confirmation> asks"` (its text and buttons; the cancelling answer changes nothing). `afterEach`: `expectNothingOpen`.
- [ ] **Step 3: See each fail once**, restore, note them.
- [ ] **Step 4: Run, time (≤ 20 s, split like Task 3 if over), `SPEC_SECONDS`.**
- [ ] **Step 5: Gates and commit** `test: the interface inventory, home dialogs, pickers and confirmations (ui-dialogs-home.spec.ts)`.

### Task 5: the wizards, and the documents

**Files:**
- Create: `tests/e2e/ui-wizards.spec.ts`
- Modify: `docs/UI-INVENTORY.md` ("Wizards", an opening paragraph on how to use the document at the restyle), `docs/TESTING.md`
  (the e2e section: the five specs and the rule that the restyle passes them unedited), `CLAUDE.md` (Status: one sentence),
  `bin/lib/run-e2e.mjs`

**Interfaces:**
- Consumes: Tasks 1-4's helpers; `wizardDialog`, `openAndChoose`, `catalogMenu` and the fixtures of
  `tests/e2e/support/import-fixtures.ts`.

- [ ] **Step 1: Inventory section.** The background image wizard (plan menu or its entry point), Import texture and Import
  furniture (toolbar and catalogue menu, including "Modify furniture..." on an imported piece): each step's title, fields
  and buttons (Back, Next/Finish, Cancel) and their enabled states.
- [ ] **Step 2: Write `tests/e2e/ui-wizards.spec.ts`**: per wizard `"<wizard> steps"`: open it, check the first step's
  controls, choose a file (the fixtures already used by the import specs; a small PNG for the image wizards), Next through
  every step checking each step's controls, Back once, Cancel; the home and the catalogue are unchanged. The import specs
  already check Finish; this spec does not repeat it. `afterEach`: `expectNothingOpen`.
- [ ] **Step 3: See each fail once**, restore, note them.
- [ ] **Step 4: Run, time (≤ 20 s), `SPEC_SECONDS`.**
- [ ] **Step 5: Documents.** The inventory's opening paragraph (what it is, that each row names its test, that the restyle
  must keep every test passing unedited and add a row for anything it adds); `docs/TESTING.md`; `CLAUDE.md` Status: one
  sentence (`docs/UI-INVENTORY.md`, the five specs, the e2e count).
- [ ] **Step 6: Gates and commit** `test: the interface inventory, wizards; the documents`.
