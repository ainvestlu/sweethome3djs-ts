# Menus: a Modern menu bar beside the Legacy toolbar

The owner, 2026-12-23: "include both menu modes, legacy and modern - in the public version", then "I was thinking about new
menus! icons/text", and chose **menu bar + toolbar** for Modern. A small change: the short design.

## Why

The editor offers its actions only as an icon toolbar and four right-click menus: an action is found by recognising its
icon or by right-clicking the right pane. Desktop Sweet Home 3D has a menu bar (File, Edit, Furniture, Plan, 3D view,
Help) whose items show icon, text and shortcut. The Modern mode brings that menu bar back, in the Weatherglass look, over
the toolbar; the Legacy mode keeps today's page (toolbar only) for those who know it.

## Goals

- **Modern** (the default): a menu bar of six menus above the toolbar, each item an action of the page with its icon,
  its text and its shortcut when the action has one, enabled and selected exactly as the action is (the same `Action`
  objects as the toolbar and the right-click menus). The toolbar stays as it is.
- **Legacy**: the page as today, no menu bar.
- The mode is chosen in Preferences («Menus: Modern / Legacy»), takes effect at once (no reload) and is remembered in the
  browser (`localStorage`, key `sweethome3djs-ts.menus`, values `modern` / `legacy`).
- Every action of the toolbar and of the four right-click menus is in the menu bar (the same submenus: align and
  distribute, sort, display property), so nothing is reachable only by icon or only by right-click.
- Keyboard: the menu buttons are reachable with Tab; Enter, Space or ArrowDown opens a menu; arrows move inside it and
  between menus; Escape closes it and returns focus to its button. Roles `menubar`, `menu`, `menuitem`.
- The inventory (`docs/UI-INVENTORY.md`) gets a "Menu bar" section, every menu and item a row, each checked by a test.

## Non-goals and anti-goals

- No new actions, no change to what an action does, no new icons (items use the actions' own `SMALL_ICON`).
- The toolbar is not shortened or relabelled in either mode.
- Anti-goal: an item whose enabled state or selection differs from its toolbar button or right-click item.
- No second look: the earlier idea of a Classic stylesheet beside Weatherglass is dropped (the owner meant menus).

## Approaches

1. **Build the menus from the existing `JSPopupMenu` and `addActionToMenu` (chosen).** The touch layout's application
   menu (`HomePane.js`, `SHOW_APPLICATION_MENU`, about line 1359) already builds one long menu from the actions with the
   builder; the menu bar is six buttons, each opening a `JSPopupMenu` built the same way. Enabled state, selection, icons,
   submenus and the Weatherglass menu styles come for free.
2. A new menu component with its own rendering. More control over keyboard handling, but a second menu implementation to
   style and test, and the risk of drifting from the actions' state.
3. Native `<menu>`/`<details>` markup. No icons in the native look, inconsistent across browsers.

## Constraints

- Strict CSP (`style-src 'self'`, no inline script); the repo's rules (CLAUDE.md); each spec file under 20 s.
- **The e2e suite pins Legacy by default** (as it pins the lighting place and time): the existing specs, the pixel specs
  included, see today's layout, so no picture is recorded again. The menu bar's specs set Modern themselves.
- The inventory specs pass unedited in Legacy; the new menu-bar specs prove Modern.
- The layout: in Modern the panes start below the menu bar (the bar's height taken from the panes, as the toolbar's is);
  nothing overlaps at 1024×768 and at the touch layout, where the application menu button keeps doing what it does today
  (the menu bar is not shown in the touch layout: one menu entry point there).

## Decided by me (the owner handed over the how)

- Approach 1. Default Modern for users, Legacy for the e2e suite. The switch in Preferences (reachable from both modes:
  the toolbar's Preferences button). Menu contents follow desktop Sweet Home 3D's menus, restricted to the actions this
  page has; an action the desktop menus place that the page does not have is left out, not drawn disabled.
- Two plan tasks: (1) the bar, the mode and its setting, the layout, Legacy pinned in the suite, the Preferences row;
  (2) the full menu contents, the keyboard, the inventory section and its tests.

## Left to the builder

The exact placement of each action in the six menus where desktop Sweet Home 3D's menus and this page's actions differ
(written down in the inventory), separator positions, and the menu bar's height within the Weatherglass tokens.

## Addendum 2026-12-23: full-height left column (Modern)

The owner, confirmed on a sketch: "i'd prefer if the left menu went to the top, and the top menu started right of the
left menu". In Modern the left column (catalogue above, furniture list below) runs the full window height, and the menu
bar and toolbar sit to its right, above the plan and the 3D view only. Legacy and the touch layout are unchanged; the
splitters keep working and the bar's left edge follows the column's splitter. Plan Task 3.
