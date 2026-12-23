# Weatherglass: the editor's new look (UI-1 part 2)

The owner chose the look ("weatherglass, go on", 2026-12-22) from the Weatherglass mockups and asked for no draft to read
("why draft to read? implement!"). A small change: the short design.

## Why

The editor still looks like the Swing application it was ported from: grey chrome, Arial, bevelled buttons, tiny native
spinners, white dialogs with an outlined OK button. The owner wants "that Java feeling" gone, **not a total revamp**: the
icons, the layout and every feature stay ("the icons are okay ... it keeps the use and feel"). The lighting bar
(`sh3djs/lib/lighting-bar.css`) already wears the Weatherglass look; the rest of the editor should match it.

## Goals

- One look across the page: toolbar, menus, catalogue, furniture list, splitters, plan frame, 3D frame, tooltips, right-click
  menus, every dialog and wizard, the fields inside them (text, number spinners, check boxes, radio buttons, selects,
  sliders, colour and texture pickers), the lighting bar.
- Every control of `docs/UI-INVENTORY.md` still there, shown, enabled as today and named as today: the 73 inventory tests and
  the rest of the e2e suite pass **unedited**, except the four sanctioned edits below.
- Fix the four defects the inventory found (D1-D4), each with the test edit its row names.
- The five parked wording minors of the inventory review (UI-FR-2) are settled in the first task.

## Non-goals and anti-goals

- No new layout, no moved or merged controls, no new icons, no icon font, no framework, no build step for CSS.
- Not a theme switch: one look. (A light variant can come later from the same tokens.)
- Anti-goal: a control that a restyle hides, fades in on hover, or replaces with a drawn copy (the inventory's rules: shown,
  native controls restyled in place with `appearance: none`, icons stay background images on pseudo-elements with
  `content: ""`).
- No font download: Inter is used when the machine has it.

## The look (from the mockups)

| Token | Value |
|---|---|
| `--wg-chrome` (toolbar, menus, headers) | `#141a24` |
| `--wg-panel`, `--wg-panel-2` (catalogue, list, dialog bodies) | `#1a212d`, `#222a38` |
| `--wg-key` (spinner button fill) | `#323d51` |
| `--wg-error` (error text on the dark surfaces) | `#ff9a9a` |
| `--wg-line` (borders, separators) | `rgba(255,255,255,0.10)` |
| `--wg-text`, `--wg-muted` | `#f2f4f8`, `rgba(242,244,248,0.62)` |
| `--wg-accent`, `--wg-accent-text` (default button, focus, slider fill) | `#f0c070`, `#1b1404` |
| `--wg-active` (selected row, pressed toggle) | `rgba(240,192,112,0.18)` |
| `--wg-plan` (plan background, stays light for drawing contrast) | `#f7f8fa` |
| `--wg-dialog` (dialog surface, glass) | `rgba(20,26,36,0.94)` with a backdrop blur |
| `--wg-radius`, `--wg-radius-lg` | `8px`, `12px` |
| `--wg-font` | `Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` |

- Toolbar icons (dark line art made for a light background) are shown on the dark chrome with
  `filter: invert(1) hue-rotate(180deg)`, which keeps their hues; disabled buttons keep a lower opacity than enabled ones
  but stay visible (never 0).
- The plan stays light (`--wg-plan`); its selection colour (`#home-plan::selection`, read by `PlanComponent` through
  `getComputedStyle`) becomes a deeper amber that reads on the light plan (`#c98a1a`), not the chrome's `#f0c070`.
- Focus: a 2 px amber ring (`outline`) on every focusable control; never removed.

## Approaches

1. **Tokens, rules recoloured in place (chosen).** One `:root` block of custom properties at the top of
   `sweethome3djs.css`; every existing rule there and in `dev/editor.css` takes its colour, font and radius from them;
   `lighting-bar.css` moves onto the same tokens. One rule per selector, no specificity fights; the diff shows each change
   where it applies.
2. A separate `weatherglass.css` loaded last, overriding the old rules. Easy to drop, upstream rules untouched; but every
   override must out-specify its original (Swing-era selectors with ids and `!important` already exist), the old values
   stay as dead weight, and the fork is a complete fork (the owner, 2026-12-21), so there is no upstream CSS to keep
   mergeable.
3. Rebuild the components (new toolkit markup). A revamp: the owner ruled it out.

## Constraints

- CSP `style-src 'self'`: no inline styles introduced (the D1 fix removes the one that exists).
- The repo's rules (CLAUDE.md): strict TypeScript, no `@ts-ignore`/`@ts-nocheck`, every spec under 20 s, e2e through the
  lock, never deploy `dev/`.
- The tests are never edited, except: D1 (`takeKnownAboutViolations` and its two calls, "About fields" expects no
  violation), D2 (`'Close'` → `'Cancel'` in `expectWizardButtons`), D3 (`expectZoom` finds two named buttons), D4 (the
  turn-button `title` checks expect a name before use). A control the restyle adds gets its inventory row and its test in
  the same commit.
- Each task ends with the full e2e suite green and a screenshot set (toolbar, catalogue, a dialog, a wizard, the lighting
  bar) for the owner's look at 8080 at the end.

## Decided by me (the owner handed over the how)

- Approach 1; Inter without download; the icon invert filter; the deeper plan amber; three tasks:
  1. tokens + page chrome (toolbar, menus, catalogue, list, splitters, frames, tooltips, right-click menus) + the UI-FR-2
     minors;
  2. dialogs and fields (buttons, spinners, check boxes, radios, selects, sliders, pickers) + D1;
  3. wizards + D2, D3, D4.

## Left to the builder

Exact per-selector values within the tokens (hover shades, shadow depth), how spinner arrows are drawn (`appearance: none`
plus background images, on the control itself), and the order of the rules inside each file.
