# Weatherglass restyle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The editor page wears the Weatherglass look (dark glass chrome, amber accent, Inter/system font, rounded fields)
with every control of `docs/UI-INVENTORY.md` still shown, enabled and named as today, and the inventory's defects D1-D4 fixed.

**Architecture:** One `:root` block of `--wg-*` custom properties at the top of `sh3djs/lib/sweethome3djs.css`; the existing
rules there, in `dev/editor.css` and in `sh3djs/lib/lighting-bar.css` are recoloured in place from those tokens (no
override stylesheet). Four small page-code fixes (D1-D4) in `sh3djs/src/toolkit.js`, `sh3djs/src/JSViewFactory.js` and the
localization files. A new e2e spec, `ui-look.spec.ts`, pins the look's tokens and its accessibility floor.

**Tech Stack:** plain CSS (custom properties, `appearance: none`, `backdrop-filter`), the page's JavaScript, Playwright 1.63.0.

**Spec:** `docs/superpowers/specs/2026-12-23-weatherglass-design.md`

## Global Constraints

- Tokens, exact values: `--wg-chrome: #141a24`, `--wg-panel: #1a212d`, `--wg-panel-2: #222a38`,
  `--wg-line: rgba(255,255,255,0.10)`, `--wg-text: #f2f4f8`, `--wg-muted: rgba(242,244,248,0.62)`, `--wg-accent: #f0c070`,
  `--wg-accent-text: #1b1404`, `--wg-active: rgba(240,192,112,0.18)`, `--wg-plan: #f7f8fa`, `--wg-dialog: rgba(20,26,36,0.94)`,
  `--wg-radius: 8px`, `--wg-radius-lg: 12px`,
  `--wg-font: Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`, `--wg-plan-selection: #c98a1a`.
- Every control stays **shown**: never `display: none`, `visibility: hidden` or `opacity: 0` on a control the inventory lists;
  disabled controls at opacity 0.4 or more.
- Native controls are restyled **in place** (`appearance: none` on the `input`/`select` itself); no control hidden behind a
  drawn copy (the one exception: the colour picker's transparent colour input over its preview, as today).
- Icons stay background images (on the element or a pseudo-element with `content: ""`); no icon font, no new icon files
  except drawn spinner/select arrows as CSS gradients or `data:` SVG in the CSS.
- No inline `style` attribute and no inline script anywhere (CSP `style-src 'self'`); setting `element.style.x` from script
  stays allowed (CSSOM).
- The tests are not edited, except exactly: D1 `takeKnownAboutViolations` and its two calls in
  `tests/e2e/ui-dialogs-home-2.spec.ts`; D2 the `'Close'` in `expectWizardButtons` of `tests/e2e/support/ui.ts`; D3 `expectZoom`
  in `tests/e2e/ui-wizards.spec.ts`; D4 the turn-button `title` checks of "furniture wizard steps" in
  `tests/e2e/ui-wizards-2.spec.ts`. New tests go in the new `tests/e2e/ui-look.spec.ts` only.
- Each spec file runs in at most 20 s; a new spec file gets its time in `SPEC_SECONDS` of `bin/lib/run-e2e.mjs`.
- Gates of every commit (repo `CLAUDE.md`): `bin/build` (after any change under `sh3djs/` or `dev/`), `bin/check-build`, then
  `flock <scratch>/e2e.lock npm run e2e`. Never `npx playwright install`, never `@ts-ignore`
  or `@ts-nocheck`. Commits with `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com"`,
  message ending `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push, never amend.
- `docs/UI-INVENTORY.md` stays true: a row whose control changes element or name (D3's zoom buttons, D4's names, D2's text)
  is updated in the commit that changes it; D1-D4's "Defects found" rows say "Fixed" with the commit's task.

## Review Focus

1. A toolbar button's icon must stay legible on the dark chrome in all three states (enabled, hover, disabled) and in the
   selected (pressed) state of the mode buttons (Select, Create walls, ...): `ui-look.spec.ts` "toolbar states stay visible".
2. Text contrast in dialogs: labels, field text and disabled field text on the glass dialog surface, at least 4.5:1 for
   enabled text, 3:1 for disabled: `ui-look.spec.ts` "dialog text contrast".
3. Keyboard focus must stay visible after the restyle (a 2 px `--wg-accent` outline on buttons, fields, list rows):
   `ui-look.spec.ts` "focus ring".
4. Number spinners drawn with `appearance: none` must still step with their arrows and the keyboard (the inventory's
   `expectSteppers` covers clicks; the look must not shrink their hit area below 12 px): `ui-look.spec.ts` "spinner arrows".
5. The plan's selection colour comes from CSS through `getComputedStyle` (`PlanComponent.js:47`, `:3127`): it must read
   `--wg-plan-selection` and the plan background `--wg-plan` from the computed style: `ui-look.spec.ts` "plan colours".

---

### Task 1: Tokens and the page chrome, plus the inventory's wording minors

**Files:**
- Modify: `sh3djs/lib/sweethome3djs.css` (the `:root` block at the top; toolbar, application menu, pop-up and context menus,
  tooltips, the catalogue tree and list, the furniture table, splitters)
- Modify: `dev/editor.css` (body font and background, `#home-plan` and its `::selection`, the frames of the plan and 3D view,
  panes and splitters, the catalogue pane)
- Modify: `sh3djs/lib/lighting-bar.css` (its own colour literals replaced by the same `--wg-*` tokens; look unchanged:
  `lighting-bar.spec.ts` must pass unedited)
- Create: `tests/e2e/ui-look.spec.ts`; Modify: `bin/lib/run-e2e.mjs` (`SPEC_SECONDS`)
- Modify: `docs/UI-INVENTORY.md`, `CLAUDE.md`, `docs/TESTING.md` (the UI-FR-2 minors below)

**Interfaces:**
- Produces: the `--wg-*` custom properties on `:root` (Global Constraints), used by Tasks 2 and 3; `ui-look.spec.ts` with the
  helpers `contrast(fg: string, bg: string): number` (WCAG relative-luminance ratio of two computed `rgb()`/`rgba()` colours,
  alpha composited over the given background) and `computed(locator, property): Promise<string>`, reused by Tasks 2 and 3.

- [ ] **Step 1: Write the failing look tests** in `tests/e2e/ui-look.spec.ts` (one page for the file, opened with `openUi`
  and `buildSelectionHome` from `support/ui.ts`, guards attached as the inventory specs do):
  - "tokens": `getComputedStyle(document.documentElement).getPropertyValue('--wg-chrome').trim()` is `#141a24`, and likewise
    `--wg-accent` `#f0c070`, `--wg-plan` `#f7f8fa`.
  - "chrome": `#home-pane-toolbar` background colour `rgb(20, 26, 36)`; `body` font-family starts with `Inter`.
  - "toolbar states stay visible": for each `#home-pane-toolbar` button: computed `opacity` ≥ 0.4, `visibility` visible,
    `display` not none; with nothing selected, Cut (disabled) has opacity ≥ 0.4 and < Select's.
  - "focus ring": Tab to the first toolbar button; its computed `outline-style` is `solid`, `outline-width` `2px`,
    `outline-color` `rgb(240, 192, 112)`.
  - "plan colours": `#home-plan` background `rgb(247, 248, 250)`; the `::selection` background of `#home-plan`
    (`getComputedStyle(el, '::selection').backgroundColor`) is `rgb(201, 138, 26)`.
- [ ] **Step 2: Run it and see it fail**: `flock <scratch>/e2e.lock npm run e2e -- tests/e2e/ui-look.spec.ts`
  → FAIL on "tokens" (empty property).
- [ ] **Step 3: Add the `:root` tokens and recolour the chrome.** Dark chrome (`--wg-chrome`) for the toolbar and menus,
  panels (`--wg-panel`, `--wg-panel-2`) for the catalogue and furniture list, `--wg-line` separators, `--wg-text`/`--wg-muted`
  text, `--wg-active` for selected rows and pressed toggles, `--wg-radius` buttons, `--wg-font` everywhere `Arial`/`sans-serif`
  stood. Toolbar icons: `filter: invert(1) hue-rotate(180deg)` on `.toolbar .toolbar-button`; the filter also inverts the
  button's own background and border, so give those their pre-inverted values (a transparent background on the chrome; the
  hover and selected fills written as the inverse of the wanted `--wg-active` look, a comment saying so). Disabled: keep
  `grayscale(100%)`, opacity 0.45. Focus: `:focus-visible { outline: 2px solid var(--wg-accent); outline-offset: 1px; }` on
  buttons, inputs, selects and the list rows. `#home-plan`: background `var(--wg-plan)`, `::selection` `var(--wg-plan-selection)`.
  The plan and 3D view frames: `--wg-line` borders instead of `gray`.
- [ ] **Step 4: The UI-FR-2 minors** (the inventory review's five parked findings):
  1. `docs/UI-INVENTORY.md` quotes "them, or click" where the test's text is "them,or click": quote the text the test asserts.
  2. The test that chooses a preset at once: a one-line comment giving the real reason choosing it without waiting is safe
     (read the page code that applies it; if it is not safe, say so in the report instead) — a comment only, no assertion changed.
  3. The "the Bed's dialog" comment names the dialog it really opens; the near-vacuous "Modify openings..." hidden check gets a
     comment stating it is listed under "Not covered".
  4. The OK read-back asserting only "not none": a comment naming the value it would read and why only "not none" is stable.
  5. The "Not covered" parenthesis in `CLAUDE.md` and `docs/TESTING.md` lists the same items as the inventory's "Not covered".
  These are comments and documentation only; no assertion of any test changes.
- [ ] **Step 5: Gates**: `bin/build`, `bin/check-build`, then the full `npm run e2e` through the lock → all pass, including
  `ui-look.spec.ts` and every inventory and lighting spec unedited. Add `ui-look.spec.ts` to `SPEC_SECONDS` with its measured time.
- [ ] **Step 6: Commit** `feat(ui): Weatherglass tokens and page chrome (UI-1 part 2, task 1)`.

### Task 2: Dialogs and fields, plus D1

**Files:**
- Modify: `sh3djs/lib/sweethome3djs.css` (`.dialog-*`, `.wizard`* frame left to Task 3, buttons, text and number fields,
  spinners, check boxes, radio buttons, selects, sliders, the colour and texture pickers, tabs, the model preview frame)
- Modify: `sh3djs/resources/localization*.json` (the 19 files whose `HomePane.about.message` holds
  `<span style="font-size:x-large; font-weight:bold">`: the attribute becomes `class="about-title"`), `sweethome3djs.css`
  (`.about-title { font-size: x-large; font-weight: bold; }`)
- Modify: `tests/e2e/ui-dialogs-home-2.spec.ts` (D1's sanctioned edit), `tests/e2e/ui-look.spec.ts`, `docs/UI-INVENTORY.md`

**Interfaces:**
- Consumes: the `--wg-*` tokens and `contrast`/`computed` of Task 1.

- [ ] **Step 1: Write the failing tests**:
  - `ui-look.spec.ts` "dialog surface": open Modify walls... on the selection home's wall; the dialog's computed background
    is `rgba(20, 26, 36, 0.94)`, its border radius `12px`; its OK button background `rgb(240, 192, 112)` and text
    `rgb(27, 20, 4)`.
  - "dialog text contrast": in that dialog, every visible `label` and every enabled `input`'s text against the dialog
    surface (composited over `--wg-chrome`) ≥ 4.5; one disabled field's text ≥ 3.
  - "spinner arrows": a number field of that dialog has computed `appearance` `none`; its step arrows (whatever element draws
    them) have a box at least 12 px high; ArrowUp in the field raises its value by its step.
  - D1, in `ui-dialogs-home-2.spec.ts`: `takeKnownAboutViolations` and its two calls are replaced by a check that opening
    About adds no CSP event, console error or report (`guards.cspViolations`, `guards.consoleErrors`, `takeCspReports()` all
    unchanged), and the title "Sweet Home 3D" in the About dialog has computed `font-weight` 700.
- [ ] **Step 2: Run** `ui-look.spec.ts` and `ui-dialogs-home-2.spec.ts` through the lock → FAIL ("dialog surface"; About
  still raises its violation).
- [ ] **Step 3: Restyle dialogs and fields** from the tokens: glass surface `--wg-dialog` with
  `backdrop-filter: blur(12px)`, `--wg-radius-lg` corners, a `--wg-line` border; title bar on `--wg-chrome`; the default
  button (`.default-capable` of OK/Finish) filled `--wg-accent` with `--wg-accent-text`, the others outlined `--wg-line`;
  fields on `--wg-panel-2` with `--wg-text`, `--wg-radius` corners; `appearance: none` on check boxes, radios, selects and
  number inputs with drawn marks/arrows (CSS gradients or `data:` SVG); sliders' track and thumb in `--wg-accent`.
- [ ] **Step 4: D1**: the 19 localization strings carry `class="about-title"` instead of the inline style; add the CSS rule;
  the inventory's D1 row says "Fixed (Weatherglass task 2)".
- [ ] **Step 5: Gates** as Task 1 Step 5 → all pass (`bin/build` rebuilds the resources).
- [ ] **Step 6: Commit** `feat(ui): Weatherglass dialogs and fields; the About title without an inline style (D1)`.

### Task 3: Wizards, plus D2, D3, D4

**Files:**
- Modify: `sh3djs/lib/sweethome3djs.css` (the wizard frame, its steps, image panels and the turn and zoom buttons)
- Modify: `sh3djs/src/toolkit.js:606` (D2), `sh3djs/src/JSViewFactory.js` (D3: the `previewZoomIn`/`previewZoomOut`
  elements at :132, :153 and their setup at :248-:290 and :434-:480; D4: the turn buttons at :937-:947 and where their title
  is rewritten after a turn)
- Modify: `sh3djs/resources/localization.json` (D4: four new English keys, below)
- Modify: `tests/e2e/support/ui.ts` (D2), `tests/e2e/ui-wizards.spec.ts` (D3), `tests/e2e/ui-wizards-2.spec.ts` (D4),
  `tests/e2e/ui-look.spec.ts`, `docs/UI-INVENTORY.md`

**Interfaces:**
- Consumes: the tokens and helpers of Task 1, the dialog styles of Task 2.

- [ ] **Step 1: Write the failing tests** (the sanctioned edits):
  - D2: `expectWizardButtons` expects `'Cancel'` for the cancel button.
  - D3: `expectZoom` finds the two controls with `getByRole('button', { name: 'Zoom in' })` and `{ name: 'Zoom out' }` inside
    the step panel, checks each is shown and has `title` equal to its name, keeps the zoom-doubles/halves checks, and still
    reads the icon (computed `background-image` contains `plan-zoom-in` / `plan-zoom-out`).
  - D4: before any turn, the four turn buttons have `title` `Turn left`, `Turn right`, `Turn up`, `Turn down`; after a turn
    the title is `<name> (<angle>°)` (`Turn left (-90°)`, `Turn right (0°)`, `Turn right (90°)`, `Turn up (-90°)`,
    `Turn down (90°)`), and reset brings back the plain names; each button's accessible name stays its plain name
    (`getByRole('button', { name: 'Turn left', exact: true })` resolves).
  - `ui-look.spec.ts` "wizard surface": the furniture wizard's frame has the dialog surface of Task 2 and its Continue >
    button the accent fill.
- [ ] **Step 2: Run** the three wizard specs and `ui-look.spec.ts` through the lock → FAIL.
- [ ] **Step 3: D2**: `JSWizardDialog.prototype.appendButtons` uses `@{OptionPane.cancelButton.textAndMnemonic}` (the word the
  other dialogs show: "Cancel", localized in every language).
- [ ] **Step 4: D3**: the two zoom controls become `<button type='button' previewZoomIn>` / `previewZoomOut` (same marks,
  so the page's lookups keep working), each with `title` and `aria-label` from `HomePane.ZOOM_IN.Name` /
  `HomePane.ZOOM_OUT.Name` (localized), icon still set through `style.backgroundImage`; the CSS keeps their size and look.
- [ ] **Step 5: D4**: add `ImportedFurnitureWizardStepsPanel.TURN_LEFT.ShortDescription` "Turn left", `TURN_RIGHT` "Turn right",
  `TURN_UP` "Turn up", `TURN_DOWN` "Turn down" to `localization.json` (the other languages fall back to it; check that the
  page's bundle lookup does fall back, else add them to `localization_en_US.json` too and say so in the report); each
  turn button gets `aria-label` = its name and `title` = its name, and the code that writes the angle into the title writes
  `<name> (<angle>°)` instead (the stored `title` of `this.turnButtons` is the name).
- [ ] **Step 6: Restyle the wizard frame** from the tokens (as the dialogs, Task 2), steps and image panels on `--wg-panel`,
  the turn and zoom buttons as small `--wg-radius` buttons with the invert filter of the toolbar icons.
- [ ] **Step 7: Inventory**: rows of the zoom controls (now buttons with names), the turn buttons (names), the wizard cancel
  button ("Cancel"); D2, D3, D4 rows say "Fixed (Weatherglass task 3)".
- [ ] **Step 8: Gates** as Task 1 Step 5 → all pass.
- [ ] **Step 9: Commit** `feat(ui): Weatherglass wizards; Cancel, named zoom and turn buttons (D2-D4)`.

### After the tasks

Whole-branch review (opus), its fix wave, then screenshots at 1280×800 of the editor, Modify walls..., the furniture wizard
step 2 and the lighting bar into `.superpowers/` (never committed), the branch served on 8080 for the owner, and the owner
pinged. Merge only on the owner's yes.
