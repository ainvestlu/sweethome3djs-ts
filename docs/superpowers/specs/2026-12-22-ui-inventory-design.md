# The interface inventory: every control and dialog, listed and tested

Approved by the owner on 2026-12-22 ("yes"). A small change: the short design.

## Why

The owner wants the editor to lose its "Java feeling" (the grey Swing-era chrome: toolbar, catalogue headers, dialogs with
tiny +/- spinners, the outlined OK button), but **not a total revamp**: keep the icons, the layout and every feature. Before
any restyle, every control and dialog the page offers is written down and covered by a browser test, so the restyle cannot
lose one silently. The restyle itself (its look is the owner's to choose, from mockups) is a later design; this one only
builds its safety net.

## Goals

- `docs/UI-INVENTORY.md`: every control of the editor page, grouped by place (toolbar, catalogue, furniture list, plan,
  3D view, lighting bar, right-click menus, dialogs), each with its label or tooltip as the user sees it (en-US), what it does,
  and how to reach it (which button, which menu, which selection makes it enabled).
- New e2e spec files that reach every entry of the inventory through the real UI (clicks, keyboard, right-clicks, never by
  calling the controllers directly) and check:
  - every toolbar button is present with its tooltip, and enabled or disabled as the inventory says for an empty home and,
    where it differs, with a wall, a room and a piece selected;
  - every right-click menu opens where the inventory says and lists its items in order, with separators, each enabled or
    disabled as listed;
  - every dialog opens from its entry point, shows its title, every field with its label and its starting value, and closes
    by Cancel (nothing changed: the home is not modified) and by OK (the change asked for is made: one field per dialog
    changed and read back from the home);
  - the wizards (background image, import texture, import furniture) open and step forward and back;
  - the catalogue, the furniture list, the plan, the 3D view and the lighting bar's controls are present.
- Each new spec file runs in at most 20 seconds (the owner: tests must not take longer than development), registered in
  `SPEC_SECONDS` (`bin/lib/run-e2e.mjs`); split into several files by place.

## Non-goals and anti-goals

- No change to the look, the layout or the behaviour of the page. The page's code and CSS are untouched; a defect found on the
  way is recorded in the inventory (and in `docs/FORK.md` if fixed), not restyled around.
- No pixel comparison of the chrome: the look is what the restyle changes. (The 3D view's pixel specs stay as they are.)
- Anti-goal: tests that pin the look (colours, sizes, fonts, CSS classes used only for styling). Tests find controls by
  what the user sees (role, label, tooltip text, title) or by the page's stable `data-name` attributes, so that the restyle
  passes them without edits.
- No new feature, no "not offered" feature brought back (Print, Export to SVG/OBJ, photo, video stay not offered).

## Constraints

- The project's rules (`CLAUDE.md`): the gates of a commit, no `@ts-ignore`/`@ts-nocheck`, the commit identity, e2e through
  `npm run e2e` (four processes, ports 8320-8323), Chromium 1243, no `npx playwright install`.
- The specs use the e2e conventions already in place (`tests/e2e/support/`: guards for console errors and unexpected 404s,
  `constants.ts`); no retries, no skips, no sleeps longer than what a step needs to settle (wait for a state, not a time).
- The restyle that follows must keep every inventory test passing unedited; a test that must change at the restyle is a
  test that pinned the look, and is a defect of this work.

## Approaches

1. **(Chosen) One document plus a few specs by place.** The document is the human list; the specs read the same list and
   check it in the browser. Simple, readable, every failure names the control.
2. A generated inventory (crawl the DOM and the templates, write the list): complete by construction, but it lists what
   the page has, not what it should have, so it cannot tell a lost control from one never there. Rejected.
3. Screenshot every dialog and compare: catches everything, but every restyle change fails it. Rejected (it pins the look).

## Left to the builder

- The exact split of the specs (by place, each under 20 s), and whether a spec reads the entries from a shared table in
  `tests/e2e/support/` or lists them inline.
- Which field per dialog the OK check changes (one whose effect the home exposes).
- The enabled/disabled states per selection, taken from what the page does today (the inventory records today's page).
