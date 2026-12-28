# Interface inventory

Every control of the editor page, grouped by place, with the test that reaches it. It records today's page (en-US texts), taken from
`sh3djs/src/HomePane.js` and the running page (`bin/dev-serve`); the design is `docs/superpowers/specs/2026-12-22-ui-inventory-design.md`.
A control is found by what the user sees (tooltip, role, label, header text, placeholder); the few class names and ids the tests need
are read only in `tests/e2e/support/ui.ts`. A change to a row here is a change to the page: the restyle keeps every row.

**Using this document at the restyle.** The tests are the 16 inventory files `tests/e2e/ui-*.spec.ts` except `ui-look*.spec.ts` (73 tests; the two look specs read colours and sizes and are not inventory files); each row below names its exact test, and every row names
one (a row that says "none" is a control the page does not have today). The inventory lists what is **covered**; what is **not covered** is listed just below, so nothing is
claimed that is not tested. Each control's shown label or tooltip is its description: the tables carry no separate "what it does" column. The tests check what a user sees
and does (labels, tooltips, which control is shown or disabled, what a click changes), never a colour, a size or a position, so a restyle that keeps every control passes them
**unedited**. A test that fails after the restyle means a control was lost, renamed or moved out of reach: restore it. A test is never edited, weakened or skipped to make the
restyle pass; the one sanctioned edit is the test a defect's row in "Defects found" names, when that defect is fixed. A control the restyle **adds** gets its row here and its test
in the same commit. A page defect found while writing a test is not fixed by it: it is listed in "Defects found" at the end.

What a restyle must keep so that the tests can tell a lost control from a restyled one:
- Every control is **shown**: not removed, not `display: none`, not `visibility: hidden`, not at opacity 0 (hover-revealed or fading controls fail).
- **Native controls are restyled in place** (`appearance: none` and a drawn look on the control itself), never hidden behind drawn ones: a check box, radio button or select
  with `opacity: 0` and a `label::before` in its place fails every "fields" test. The one exception is the browser's colour input over the custom colour preview of the colour picker
  (row "Preview" of "Pickers"), which is transparent today on purpose.
- Icons are background images (`content: ""` on a pseudo-element), as the page does today: a font icon through `content: "\e..."` changes the accessible names of "Choose image...",
  "Delete..." and the like, which the tests find by role and name.
- Text is read from the DOM (`textContent`), so `text-transform` is free; a label's words are not.

**Not covered** (stated so that nobody relies on it; a restyle may break these without a test failing):
- The furniture dialog's "Price:" and "Sales tax %:" shown once a currency is chosen in Preferences (the tests assert them hidden with the default preferences).
- A click on a furniture list column header (sorting) and the catalogue category selector changing the list (the tests assert the selector and its "All" option only).
- The application menu of touch screens (`#application-menu-toolbar`, not shown at desktop widths).
- "Modify openings...", the label the furniture dialog gives to the model transformations button of a deformable door or window (the dialog behind it is the one tested for the Mannequin).
- What the model transformations dialog's preview draws and what "Reset shape", "Front view", "Side view" and "Top view" do to it (a WebGL drawing the page does not keep): the
  tests assert they are shown and enabled, and that a preset shape reads back on the piece.
- The actions of the right-click menu entries that open dialogs beyond opening them, and every drawing (plan, 3D view, previews).

## Toolbar

Tests: `tests/e2e/ui-toolbar.spec.ts` ("toolbar order and tooltips", "toolbar states with nothing selected", "toolbar states with a wall selected",
"toolbar states with a room selected", "toolbar states with a piece selected", "undo after an edit"). The toolbar is `#home-pane-toolbar`: buttons in 12 groups
(a separator between two groups). The selection is made on a home holding one wall, one room and one piece (a Bed); "enabled" and
"disabled" are the buttons' state with that selection. An empty clipboard and no history: Undo, Redo and Paste are disabled in all four.

| # | Group | Tooltip | Nothing | Wall | Room | Piece | Test |
|---|---|---|---|---|---|---|---|
| 1 | 1 | Create a new home | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 2 | 1 | Open a home | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 3 | 1 | Save home | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 4 | 1 | Save home in a different file | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 5 | 2 | Open a home file from this computer (.sh3d, .sh3x) | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 6 | 2 | Download the home as a .sh3d file with all its contents | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 7 | 2 | Import texture | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 8 | 2 | Import furniture | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 9 | 2 | Export to CSV format | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 10 | 2 | Download the plan of each floor as a DXF file, one layer for each kind of thing | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 11 | 3 | View from a top point of view | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 12 | 3 | View from a human observer point of view | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 13 | 4 | Can't Undo | disabled | disabled | disabled | disabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected"; "undo after an edit" |
| 14 | 4 | Can't Redo | disabled | disabled | disabled | disabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected"; "undo after an edit" |
| 15 | 5 | Delete selected furniture and walls | disabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 16 | 5 | Cut | disabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected"; "undo after an edit" |
| 17 | 5 | Copy | disabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 18 | 5 | Paste | disabled | disabled | disabled | disabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 19 | 6 | Add catalog selected furniture to home | disabled | disabled | disabled | disabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 20 | 7 | Select objects in plan | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 21 | 7 | Pan in plan | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 22 | 7 | Create walls | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 23 | 7 | Create rooms | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 24 | 7 | Create polylines | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 25 | 7 | Create dimensions | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 26 | 7 | Add texts | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 27 | 8 | Disable magnetism | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 28 | 8 | Lock base plan | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 29 | 8 | Flip horizontally selected objects | disabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 30 | 8 | Flip vertically selected objects | disabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 31 | 9 | Increase the size of selected texts | disabled | disabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 32 | 9 | Decrease the size of selected texts | disabled | disabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 33 | 9 | Toggle bold style in selected texts | disabled | disabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 34 | 9 | Toggle italic style in selected texts | disabled | disabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 35 | 10 | Zoom in | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 36 | 10 | Zoom out | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 37 | 11 | Display information about Sweet Home 3D | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 38 | 12 | Edit preferences | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |

Notes:
- Undo's tooltip is "Undo Cut" after a Cut (Redo "Redo Cut" after the Undo), "Can't Undo" and "Can't Redo" otherwise; the test matches the prefix.
- A piece selected enables the text-size and style buttons too (they act on the piece's name text).
- Paste stays disabled until something is cut or copied; "Add catalog selected furniture to home" needs a piece selected in the catalogue.
- "Show application menu" (`#application-menu-toolbar`) is not shown at desktop widths and is not covered (see "Not covered" above).
- The Undo of a Cut brings the home back to unmodified.

## Panes

Test (every row but the level selector): "panes are present" (`ui-toolbar.spec.ts`); the level selector's tests are in `ui-dialogs-edit-3.spec.ts`.

| Pane | Control | How it is found | Test |
|---|---|---|---|
| Catalogue | category selector (options "All", "Bathroom", ...) | the select `#furniture-category-select` (has an option "All") | "panes are present" |
| Catalogue | search field | placeholder "Search"; typing "Bed" keeps Bed and hides Bath, clearing brings Bath back | "panes are present" |
| Catalogue | category header ("Bathroom", ...) | its text, in the catalogue list | "panes are present" |
| Catalogue | a piece (Bath, Bed, ...) | its name, in the catalogue list | "panes are present" |
| Furniture list | column headers Name, Width, Depth, Height, Visible | header text | "panes are present" |
| Furniture list | a row once a piece is in the home | the piece's name | "panes are present" |
| Plan | drawing canvas | the canvas inside `#home-plan` | "panes are present" |
| Plan | level selector (the drop-down list over the plan's top right corner) | the select `#level-selector`: hidden while the home has fewer than two levels; then shown, enabled, with one option per level in order ("Level 0", "Level 1") and the selected level chosen; choosing "Level 0" selects that level of the home, choosing "Level 1" puts it back (`HomePane.js:113-139`) | `ui-dialogs-edit-3`: "level selector is hidden without levels"; "level selector" |
| Plan | rulers | none in this page | none |
| 3D view | drawing canvas | `#home-3D-view` | "panes are present" |

## Lighting bar

| Control | How it is found | Test |
|---|---|---|
| Time slider | slider "Time of day" | "lighting bar controls" |
| Date slider | slider "Date" | "lighting bar controls" |
| Place button (shows the place, "0.00° N 0.00° E") | button "Location..." | "lighting bar controls" (opens the place panel, Escape closes it) |
| Place panel: Latitude field | label "Latitude" | "lighting bar controls" |
| Place panel: Longitude field | label "Longitude" | "lighting bar controls" |
| Place panel: Time zone select | label "Time zone" | "lighting bar controls" |
| Light settings button (gear) | button "Light settings" | "lighting bar controls" (opens the gear menu, Escape closes it) |

The gear menu, one row per entry in order (the test compares the whole list):

| # | Entry | Kind | Test |
|---|---|---|---|
| 1 | Quality | group name | "lighting bar controls" |
| 2 | Auto | radio | "lighting bar controls" |
| 3 | Low | radio | "lighting bar controls" |
| 4 | Medium | radio | "lighting bar controls" |
| 5 | High | radio | "lighting bar controls" |
| 6 | Tone mapping | group name | "lighting bar controls" |
| 7 | Neutral | radio | "lighting bar controls" |
| 8 | ACES | radio | "lighting bar controls" |
| 9 | Sky | group name | "lighting bar controls" |
| 10 | Realistic sky | radio | "lighting bar controls" |
| 11 | Plain colour | radio | "lighting bar controls" |
| 12 | Vegetation | group name | "lighting bar controls" |
| 13 | None | radio | "lighting bar controls" |
| 14 | Sparse | radio | "lighting bar controls" |
| 15 | Normal | radio | "lighting bar controls" |
| 16 | Dense | radio | "lighting bar controls" |
| 17 | Trees and bushes | checkbox | "lighting bar controls" |
| 18 | New layout | button | "lighting bar controls" |

## Menu bar (Modern menu mode)

Tests: `tests/e2e/ui-menubar.spec.ts` and `ui-menubar-2.spec.ts` (the bar and the mode, the switch in Preferences), `ui-menubar-3.spec.ts` (the contents), `ui-menubar-4.spec.ts` (every action once, disabled items, the bar follows the toolbar), `ui-menubar-5.spec.ts` (the keyboard) and `ui-menubar-6.spec.ts` (roles, right-click menus), `ui-menubar-8.spec.ts` (labels, listeners, a chosen stale item, sub menus in 1024 by 768), `ui-menubar-7.spec.ts` and `ui-menubar-10.spec.ts` to `ui-menubar-13.spec.ts` (the layout, below) and `ui-menubar-14.spec.ts` (keys of an open menu, ARIA names); none is one of the 16 inventory files, and every other
spec runs in Legacy (`attachGuards` pins `localStorage` `sweethome3djs-ts.menus` to `legacy`), so this section is the Modern page only. The bar is `#home-pane-menubar` (`role="menubar"`, named "Menus" in the page's language
by `HomePane.menuBar.accessibleName`): six buttons, each `role="menuitem"` with `aria-haspopup="menu"` and `aria-expanded`, in the tab order. A menu is a `JSPopupMenu` (`menuBar` option) built each time it opens from the same
`Action` objects as the toolbar and the right-click menus, so an item is enabled, marked, labelled and drawn as its action is. What differs from the right-click menus (which stay as they are):

- **A disabled action is drawn greyed, not left out**; choosing it (click, Enter, Space) does nothing and leaves the menu open (`aria-disabled="true"`). A sub-menu whose items are all disabled is greyed too and does not open.
- Items carry `role="menuitem"`, `menuitemradio` (the modes of the plan, Aerial view / Virtual visit, Display all / selected level, the sort by list) or `menuitemcheckbox` (Bold, Italic, Descending order, the display columns), with `aria-checked`.
- An action's shortcut (Undo, Redo, Cut, Copy, Paste: the ones the page's actions have) is shown at the right edge.
- Two actions that stand for each other are one item: magnetism (Disable / Enable), the lock of the base plan (Lock / Unlock), the background image (Import / Modify, Hide / Show: the first, unless it is disabled and the second is not).

**Layout.** In Modern the left column (catalogue above, furniture list below, and their splitter) runs the full window height; the menu bar and the toolbar start at the right edge of the column's splitter (`--column-edge`, set on `#home-pane` by `HomePane.updateColumnEdge`, so they follow the splitter when it is dragged and when a stored divider position loads), above the plan and the 3D view only. The toolbar is narrower than the window by the column, so its groups of buttons go on a second row when they do not fit, at every window width (at 1280 by 800, 1024 by 768 and 800 by 600 they do; below 940 px the page's own rules make the toolbar a plain block, so Modern makes it a wrapping flex box itself, and no button is off-screen); the plan and the 3D view start below its last row (`--toolbar-bottom`). The two other splitters work as before. Legacy and the touch layout are today's (no bar, the column under the toolbar, the application menu at the bottom): both properties are removed outside Modern. The column never takes the room of the bar: its splitter stops short of the window's right edge by the width of the six buttons (`HomePane.getMenuBarMinWidth`), whether dragged, stored (`MainPaneDividerLocation`, kept as stored: Legacy reads it with its own limit) or squeezed by a narrower window (`ui-menubar-13.spec.ts`). A window resize that moves the column (a wide column in a window made narrower) closes a menu of the bar left open and puts the page back at its left edge. Tests: `ui-menubar-7.spec.ts` ("Modern 1280x800 / 1024x768 / 800x600: the column is full height, ...", every toolbar button inside the toolbar), `ui-menubar-10.spec.ts` ("the column splitter moves the bar and the toolbar with it, ...", nothing of Modern left on the page in Legacy, "a window resize that moves the column closes a menu ...") and `ui-menubar-11.spec.ts` / `ui-menubar-12.spec.ts` ("the other two splitters still move their panes in Modern", "Legacy after a dragged column is a fresh Legacy load, and the touch layout is the same in both modes").

**Keys and names.** A key pressed while the focus is inside an open menu is the menu's: Delete and Ctrl+Z do not reach the plan (Escape closes it). Each button has an id (`home-pane-menubar-button-<n>`) its menu is `aria-labelledby`; an item with a shortcut has `aria-keyshortcuts` (`Control+Z`) and its shortcut text is `aria-hidden`, so the name reads "Undo" (`ui-menubar-14.spec.ts`).

**Keyboard.** Tab reaches the six buttons (after the 3D view: the page's tab order); ArrowLeft and ArrowRight move along the closed bar, round; Enter, Space and ArrowDown open a menu on its first enabled item (ArrowUp on its last); inside a menu
ArrowUp and ArrowDown move (round, over separators; a disabled item takes the focus), Home and End go to the ends, ArrowRight opens a sub-menu on its first item and ArrowLeft closes it (in the menu itself, ArrowLeft and ArrowRight open the previous and next
menu on its first item), Enter and Space choose, Tab closes the menu, Escape closes it and gives the focus back to its button. Pointing at another button while a menu is open opens that one; one menu is open at a time. A right-click on a button opens nothing.
The arrows of a menu are not seen by the plan (a selected wall does not move). Tests: "keyboard on the bar", "keyboard in a menu", "one menu at a time", "roles", "disabled items are drawn greyed and do nothing", "selection follows the toolbar".

**Placement.** Every action of the toolbar (38 buttons) and of the four right-click menus is in exactly one item of the six menus (test "every toolbar and right-click action is in the bar, once"; the catalogue menu's two actions read "Modify furniture..." and "Import furniture..." in that right-click menu, as the home's two do, so the bar gives them their own text, "Modify catalogue piece..." and "Import into catalogue..." (`HomePane.MODIFY_CATALOG_FURNITURE.Popup`, `HomePane.IMPORT_FURNITURE_TO_CATALOG.Popup`): no two items of a bar menu share a label, test "no two items of a menu share a label"). It follows desktop Sweet Home 3D's menus (`HomePane.java`, `createMenuBar`) for the actions this page has: File (new, open, save, preferences; this page's two computer-file actions with open and save),
Edit (undo and redo, the clipboard, delete and select), Furniture (add, modify, group, align, import furniture and textures, sort and display, CSV export), Plan (the modes, magnetism and lock, flip, the modify items and text style, background image, levels, zoom),
3D view (the two cameras, visitor, points of view, levels shown, 3D attributes), Help (About). Where this page differs from desktop: flip, and the lock of the base plan and magnetism (a toolbar button here, a preference there), sit in Plan, with the lock, as on the toolbar; the
levels items are flat as in the right-click menu (desktop has a Levels sub-menu); "Delete selection" is the toolbar's action (desktop's Delete is another action, not on this page); an action the page does not have (print, close, exit, help, photo and video creation,
export to SVG and OBJ, the library imports) is not drawn.

### File

Tests: "menus File, Edit and Furniture". The tests open each menu with each of the four selections and compare the whole list (text, order, state).

| # | Position | Item | Nothing | Wall | Room | Piece | Test |
|---|---|---|---|---|---|---|---|
| 1 | 1 | New | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 2 | 2 | Open... | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 3 | 3 | Open from computer... | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 4 | — | separator | — | — | — | — | "menus File, Edit and Furniture" |
| 5 | 4 | Save, shortcut Ctrl+S (in a text field too; the browser never saves the page) | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 6 | 5 | Save as... | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 7 | 6 | Save to computer | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 8 | 6 | Export to AutoCAD (DXF) | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 9 | — | separator | — | — | — | — | "menus File, Edit and Furniture" |
| 10 | 7 | Preferences... | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |

### Edit

| # | Position | Item | Nothing | Wall | Room | Piece | Test |
|---|---|---|---|---|---|---|---|
| 1 | 1 | Undo (reads "Can't Undo", then "Undo <edit>"), shortcut Ctrl+Z | disabled | disabled | disabled | disabled | "menus File, Edit and Furniture" |
| 2 | 2 | Redo (reads "Can't Redo"), shortcut Ctrl+Y | disabled | disabled | disabled | disabled | "menus File, Edit and Furniture" |
| 3 | — | separator | — | — | — | — | "menus File, Edit and Furniture" |
| 4 | 3 | Cut, shortcut Ctrl+X | disabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 5 | 4 | Copy, shortcut Ctrl+C | disabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 6 | 5 | Paste, shortcut Ctrl+V | disabled | disabled | disabled | disabled | "menus File, Edit and Furniture" |
| 7 | 6 | Paste to group | disabled | disabled | disabled | disabled | "menus File, Edit and Furniture" |
| 8 | 7 | Paste style | disabled | disabled | disabled | disabled | "menus File, Edit and Furniture" |
| 9 | — | separator | — | — | — | — | "menus File, Edit and Furniture" |
| 10 | 8 | Delete selection | disabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 11 | 9 | Select all | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 12 | 10 | Select all at all levels | disabled | disabled | disabled | disabled | "menus File, Edit and Furniture" |

### Furniture

| # | Position | Item | Nothing | Wall | Room | Piece | Test |
|---|---|---|---|---|---|---|---|
| 1 | 1 | Add to home | disabled | disabled | disabled | disabled | "menus File, Edit and Furniture" |
| 2 | 2 | Add to group | disabled | disabled | disabled | disabled | "menus File, Edit and Furniture" |
| 3 | 3 | Modify furniture... | disabled | disabled | disabled | enabled | "menus File, Edit and Furniture" |
| 4 | 4 | Group furniture | disabled | disabled | disabled | disabled | "menus File, Edit and Furniture" |
| 5 | 5 | Ungroup furniture | disabled | disabled | disabled | disabled | "menus File, Edit and Furniture" |
| 6 | — | separator | — | — | — | — | "menus File, Edit and Furniture" |
| 7 | 6 | Align or distribute furniture (sub-menu) | disabled | disabled | disabled | disabled | "menus File, Edit and Furniture" |
| 8 | 6.1-6.11 | sub-menu: Align on top, Align on bottom, Align on left, Align on right, Align on front side, Align on back side, Align on left side, Align on right side, Align side by side, Distribute horizontally, Distribute vertically | disabled | disabled | disabled | disabled | "menus File, Edit and Furniture" |
| 9 | 7 | Reset elevation | disabled | disabled | disabled | enabled | "menus File, Edit and Furniture" |
| 10 | — | separator | — | — | — | — | "menus File, Edit and Furniture" |
| 11 | 8 | Import furniture... | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 12 | 9 | Import texture... | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 13 | — | separator | — | — | — | — | "menus File, Edit and Furniture" |
| 14 | 10 | Sort by (sub-menu) | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 15 | 10.1-10.18 | sub-menu, radio buttons, none marked on a new home: Name, Description, Creator, License, Width, Depth, Height, Abscissa, Ordinate, Elevation, Angle, Level, Model size, Color, Texture, Movability, Type, Visibility | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 16 | 10.19 | sub-menu, after a separator: Descending order (check box, not marked) | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 17 | 11 | Display column (sub-menu) | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 18 | 11.1-11.18 | sub-menu, check boxes: Name, Description, Creator, License, Width, Depth, Height, Abscissa, Ordinate, Elevation, Angle, Level, Model size, Color, Texture, Movable, Door/Window, Visible; marked: Name, Width, Depth, Height, Visible | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 19 | — | separator | — | — | — | — | "menus File, Edit and Furniture" |
| 20 | 12 | Export to CSV format... | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |
| 21 | — | separator | — | — | — | — | "menus File, Edit and Furniture" |
| 22 | 13 | Modify catalogue piece... (the catalogue menu's action, which that right-click menu calls "Modify furniture..."; needs a piece of the user's own selected in the catalogue) | disabled | disabled | disabled | disabled | "menus File, Edit and Furniture" |
| 23 | 14 | Import into catalogue... (the catalogue menu's action, which that right-click menu calls "Import furniture..."; the same wizard as 8) | enabled | enabled | enabled | enabled | "menus File, Edit and Furniture" |

### Plan

Tests: "menus Plan, 3D view and Help".

| # | Position | Item | Nothing | Wall | Room | Piece | Test |
|---|---|---|---|---|---|---|---|
| 1 | 1 | Select (radio, marked) | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 2 | 2 | Pan (radio) | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 3 | 3 | Create walls (radio) | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 4 | 4 | Create rooms (radio) | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 5 | 5 | Create polylines (radio) | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 6 | 6 | Create dimensions (radio) | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 7 | 7 | Add texts (radio) | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 8 | — | separator | — | — | — | — | "menus Plan, 3D view and Help" |
| 9 | 8 | Disable magnetism (reads "Enable magnetism" once disabled) | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 10 | 9 | Lock base plan (reads "Unlock base plan" once locked) | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 11 | 10 | Flip horizontally | disabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 12 | 11 | Flip vertically | disabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 13 | — | separator | — | — | — | — | "menus Plan, 3D view and Help" |
| 14 | 12 | Modify compass... | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 15 | 13 | Modify walls... | disabled | enabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 16 | 14 | Join walls | disabled | disabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 17 | 15 | Reverse walls direction | disabled | enabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 18 | 16 | Split wall | disabled | enabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 19 | 17 | Modify rooms... | disabled | disabled | enabled | disabled | "menus Plan, 3D view and Help" |
| 20 | 18 | Modify polylines... | disabled | disabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 21 | 19 | Modify dimensions... | disabled | disabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 22 | 20 | Modify texts... | disabled | disabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 23 | 21 | Modify text style (sub-menu) | disabled | disabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 24 | 21.1 | sub-menu: Increase size | disabled | disabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 25 | 21.2 | sub-menu: Decrease size | disabled | disabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 26 | 21.3 | sub-menu: Bold (check box) | disabled | disabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 27 | 21.4 | sub-menu: Italic (check box) | disabled | disabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 28 | — | separator | — | — | — | — | "menus Plan, 3D view and Help" |
| 29 | 22 | Import background image... (reads "Modify background image..." once the home has one) | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 30 | 23 | Hide background image (reads "Show background image" when it is hidden) | disabled | disabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 31 | 24 | Delete background image | disabled | disabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 32 | — | separator | — | — | — | — | "menus Plan, 3D view and Help" |
| 33 | 25 | Add level | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 34 | 26 | Add level at same elevation | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 35 | 27 | Modify selected level... | disabled | disabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 36 | 28 | Delete selected level | disabled | disabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 37 | — | separator | — | — | — | — | "menus Plan, 3D view and Help" |
| 38 | 29 | Zoom in | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 39 | 30 | Zoom out | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |

### 3D view

| # | Position | Item | Nothing | Wall | Room | Piece | Test |
|---|---|---|---|---|---|---|---|
| 1 | 1 | Aerial view (radio, marked) | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 2 | 2 | Virtual visit (radio) | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 3 | 3 | Modify virtual visitor... | disabled | disabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 4 | 4 | Store point of view... | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |
| 5 | 5 | Go to point of view (sub-menu of the stored points of view: disabled, with nothing in it, while the home has none) | disabled | disabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 6 | 6 | Delete points of view... | disabled | disabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 7 | — | separator | — | — | — | — | "menus Plan, 3D view and Help" |
| 8 | 7 | Display all levels (radio; needs levels) | disabled | disabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 9 | 8 | Display selected level (radio, marked) | disabled | disabled | disabled | disabled | "menus Plan, 3D view and Help" |
| 10 | 9 | Modify 3D view... | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |

### Help

| # | Position | Item | Nothing | Wall | Room | Piece | Test |
|---|---|---|---|---|---|---|---|
| 1 | 1 | About... | enabled | enabled | enabled | enabled | "menus Plan, 3D view and Help" |

## Right-click menus

Tests: `tests/e2e/ui-menus.spec.ts` ("plan menu on empty space", "plan menu on a wall", "plan menu on a room", "plan menu on a piece", "3D view menu",
"furniture list menu", "furniture list menu on a row", "catalogue menu on a piece", "a menu entry acts", "a sub-menu entry acts"; the menu of a piece of the user's own: `ui-wizards-2` "furniture wizard modify steps"). The menus are built in `sh3djs/src/HomePane.js`
(`createPopupMenus`) with `JSPopupMenu`; four `.popup-menu` elements always exist and one is open while it has the class `visible`. **The page leaves a disabled action out of a menu
instead of greying it**, so every entry listed is enabled, and an entry absent from a list is one that is disabled with that selection (Undo, Redo, Paste, Paste style, Select all at all
levels, Group, Ungroup, Join walls, ... need a history, a clipboard, several items or several levels; Modify furniture... is not offered on a default catalogue piece). The
selection is made through the model, then the menu is opened with a right click on the item (a right click selects nothing, as in desktop Sweet Home 3D, `PlanComponent.java:1279-1293`). Escape closes a menu. The menu also
has a first "×" entry for touch screens (not shown at desktop widths; the test does not list it). The selection is the home of the toolbar tests: a wall, a room and a Bed.

### Plan, on empty space

Reached by: right-click on a place of the plan where nothing is drawn, nothing selected. Test: "plan menu on empty space".

| # | Entry | State | Test |
|---|---|---|---|
| 1 | Select all | enabled | "plan menu on empty space" |
| 2 | — | separator | "plan menu on empty space" |
| 3 | Modify compass... | enabled | "plan menu on empty space" |
| 4 | — | separator | "plan menu on empty space" |
| 5 | Import background image... | enabled | "plan menu on empty space" |
| 6 | — | separator | "plan menu on empty space" |
| 7 | Add level | enabled | "plan menu on empty space" |
| 8 | Add level at same elevation | enabled | "plan menu on empty space" |

### Plan, on a wall

Reached by: a wall selected, right-click on it. Test: "plan menu on a wall".

| # | Entry | State | Test |
|---|---|---|---|
| 9 | Delete selection | enabled | "plan menu on a wall" |
| 10 | Cut | enabled | "plan menu on a wall" |
| 11 | Copy | enabled | "plan menu on a wall" |
| 12 | — | separator | "plan menu on a wall" |
| 13 | Select all | enabled | "plan menu on a wall" |
| 14 | — | separator | "plan menu on a wall" |
| 15 | Modify compass... | enabled | "plan menu on a wall" |
| 16 | Modify walls... | enabled | "plan menu on a wall" |
| 17 | Reverse walls direction | enabled | "plan menu on a wall" |
| 18 | Split wall | enabled | "plan menu on a wall" |
| 19 | — | separator | "plan menu on a wall" |
| 20 | Import background image... | enabled | "plan menu on a wall" |
| 21 | — | separator | "plan menu on a wall" |
| 22 | Add level | enabled | "plan menu on a wall" |
| 23 | Add level at same elevation | enabled | "plan menu on a wall" |

### Plan, on a room

Reached by: a room selected, right-click on it. Test: "plan menu on a room".

| # | Entry | State | Test |
|---|---|---|---|
| 24 | Delete selection | enabled | "plan menu on a room" |
| 25 | Cut | enabled | "plan menu on a room" |
| 26 | Copy | enabled | "plan menu on a room" |
| 27 | — | separator | "plan menu on a room" |
| 28 | Select all | enabled | "plan menu on a room" |
| 29 | — | separator | "plan menu on a room" |
| 30 | Modify compass... | enabled | "plan menu on a room" |
| 31 | Modify rooms... | enabled | "plan menu on a room" |
| 32 | — | separator | "plan menu on a room" |
| 33 | Modify text style ▸ (Increase size, Decrease size, Bold, Italic) | enabled | "plan menu on a room" |
| 34 | — | separator | "plan menu on a room" |
| 35 | Import background image... | enabled | "plan menu on a room" |
| 36 | — | separator | "plan menu on a room" |
| 37 | Add level | enabled | "plan menu on a room" |
| 38 | Add level at same elevation | enabled | "plan menu on a room" |

### Plan, on a piece

Reached by: a piece selected, right-click on it. Test: "plan menu on a piece".

| # | Entry | State | Test |
|---|---|---|---|
| 39 | Delete selection | enabled | "plan menu on a piece" |
| 40 | Cut | enabled | "plan menu on a piece" |
| 41 | Copy | enabled | "plan menu on a piece" |
| 42 | — | separator | "plan menu on a piece" |
| 43 | Select all | enabled | "plan menu on a piece" |
| 44 | — | separator | "plan menu on a piece" |
| 45 | Modify furniture... | enabled | "plan menu on a piece" |
| 46 | Reset elevation | enabled | "plan menu on a piece" |
| 47 | — | separator | "plan menu on a piece" |
| 48 | Modify compass... | enabled | "plan menu on a piece" |
| 49 | — | separator | "plan menu on a piece" |
| 50 | Modify text style ▸ (as in the room menu) | enabled | "plan menu on a piece" |
| 51 | — | separator | "plan menu on a piece" |
| 52 | Import background image... | enabled | "plan menu on a piece" |
| 53 | — | separator | "plan menu on a piece" |
| 54 | Add level | enabled | "plan menu on a piece" |
| 55 | Add level at same elevation | enabled | "plan menu on a piece" |

### 3D view

Reached by: right-click on the 3D view. Test: "3D view menu".

| # | Entry | State | Test |
|---|---|---|---|
| 56 | Aerial view (checked; Virtual visit is not) | enabled | "3D view menu" |
| 57 | Virtual visit | enabled | "3D view menu" |
| 58 | Store point of view... | enabled | "3D view menu" |
| 59 | — | separator | "3D view menu" |
| 60 | Modify 3D view... | enabled | "3D view menu" |

### Furniture list, on empty space

Reached by: right-click below the rows, nothing selected. Test: "furniture list menu".

| # | Entry | State | Test |
|---|---|---|---|
| 61 | Sort by ▸ (none checked in a new home, "Descending order" unchecked; the entries are Name, Description, Creator, License, Width, Depth, Height, Abscissa, Ordinate, Elevation, Angle, Level, Model size, Color, Texture, Movability, Type, Visibility, —, Descending order) | enabled | "furniture list menu" |
| 62 | Display column ▸ (checked: Name, Width, Depth, Height, Visible; the entries are Name, Description, Creator, License, Width, Depth, Height, Abscissa, Ordinate, Elevation, Angle, Level, Model size, Color, Texture, Movable, Door/Window, Visible) | enabled | "furniture list menu" |

### Furniture list, on a row

Reached by: a piece selected, right-click on its row. Test: "furniture list menu on a row".

| # | Entry | State | Test |
|---|---|---|---|
| 63 | Modify furniture... | enabled | "furniture list menu on a row" |
| 64 | Reset elevation | enabled | "furniture list menu on a row" |
| 65 | — | separator | "furniture list menu on a row" |
| 66 | Sort by ▸ (as above) | enabled | "furniture list menu on a row" |
| 67 | Display column ▸ (as above) | enabled | "furniture list menu on a row" |

### Catalogue, on a default piece

Reached by: a piece clicked in the catalogue, right-click on it. Test: "catalogue menu on a piece".

| # | Entry | State | Test |
|---|---|---|---|
| 68 | Add to home | enabled | "catalogue menu on a piece" |
| 69 | — | separator | "catalogue menu on a piece" |
| 70 | Import furniture... | enabled | "catalogue menu on a piece" |

### An entry acts

| # | Entry | What it does | Test |
|---|---|---|---|
| 71 | Delete selection (plan menu on a piece) | removes the selected piece from the home; the test then undoes it with the toolbar Undo and the piece is back | "a menu entry acts" |
| 72 | Display column ▸ Name (furniture list menu) | hides the Name column (its header leaves the list); choosing it again shows it; "Name" of "Sort by" is not the one clicked | "a sub-menu entry acts" |

### Catalogue, on a piece of the user's own

Reached by: a piece imported through the furniture wizard (here "Wizard test box", which the test imports first), right-click on it in the catalogue. Test: `ui-wizards-2: "furniture wizard modify steps"` (it asserts the whole list, then chooses "Modify furniture...").

| # | Entry | State | Test |
|---|---|---|---|
| 73 | Add to home | enabled | "furniture wizard modify steps" |
| 74 | Modify furniture... | enabled (opens the furniture modification wizard, "Wizards") | "furniture wizard modify steps" |
| 75 | — | separator | "furniture wizard modify steps" |
| 76 | Import furniture... | enabled | "furniture wizard modify steps" |

Not covered here: the application menu of touch screens (`#application-menu-toolbar`, hidden at desktop widths) and the other entries' actions beyond the ones above (they open dialogs: "Dialogs: editing", "Dialogs: home and program").

The tests read each entry as shown (a hidden entry, separator or sub-menu fails) and each checkable entry's state (`li.checkable`, `li.selected`); an entry without an icon (Sort by, Display column) must show its "✓" when checked. **The restyle must keep a visible mark on a checked entry** (`.checkable.selected`): the icon entries (Aerial view, Virtual visit) show it only as a highlight of their icon, which the tests cannot assert without asserting a colour.

## Dialogs: editing

Tests: `tests/e2e/ui-dialogs-edit.spec.ts` (wall, room), `-2` (compass, text, polyline), `-3` (dimension, level), `-4` (furniture, the close "×", the baseboard dialogs), `-5` (the choice panels, the plan menu's Modify entries) and `-6` (the model transformations dialog): six files so that each stays under 20 s. The plan's level selector is in `-3` ("Panes").
Every dialog is a `JSDialog` (`.dialog-container.visible`, the title in its `.title`, a close "×" in its top bar, OK and Cancel in its buttons panel); its template is in `dev/index.html`.
The selection home holds one wall (0,0)-(400,0), one room 400x300 and one Bed; the label "Kitchen" (100,-100), the polyline (200,-100)-(350,-100) and the dimension line (0,400)-(400,400) with an offset of 50 are added by setup.
A field is found by its label text (`fieldByLabel`; the page has no `for`/`id` link between a label and its field): "occurrence" is which of the equal texts of the dialog it is, in document order (a CSS restyle cannot change it).
A label that names no control of its own finds nothing (the test fails) instead of taking the next field. Each "fields" test asserts, for every control listed, that its label is shown and the control is shown (not removed, `display: none`, `visibility: hidden` or opacity 0), then reads its start value, then that it is enabled or disabled as the column says;
and that the dialog's close "×", OK and Cancel are shown. A disabled control must stay shown (and styled as disabled). Each "Cancel and OK" test types a new value in the field named below, Cancel (item unchanged, home unmodified), again and OK (item changed, home modified), then undoes it with the toolbar.
The observer camera dialog (the visitor's) is in "Dialogs: home and program" below (ruling UI-P1); the colour, texture and materials pickers the buttons below lead to are in "Pickers".

### Wall: "Modify walls"

Reached by: a wall selected: double-click it in the plan, or the plan menu "Modify walls...". Tests: ui-dialogs-edit: "wall fields"; "wall Cancel and OK" (the field changed: "Thickness (cm):").

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Section title | Start point | shown | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Section title | End point | shown | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Section title | Left side | shown | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Section title | Right side | shown | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Section title | Pattern and color of the top | shown | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Section title | Height | shown | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Button | Modify baseboard... (one for the left side, one for the right) | shown; opens the baseboard dialog | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Field | X (cm): | 0 | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Field | Y (cm): | 0 | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Field | X (cm): (occurrence 2) | 400 | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Field | Y (cm): (occurrence 2) | 0 | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Field | Distance between end points (cm): | 400 | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Check box or radio | Color: | unchecked | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Check box or radio | Texture: | unchecked | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Check box or radio | Matt | checked | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Check box or radio | Shiny | unchecked | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Check box or radio | Color: (occurrence 2) | unchecked | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Check box or radio | Texture: (occurrence 2) | unchecked | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Check box or radio | Matt (occurrence 2) | checked | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Check box or radio | Shiny (occurrence 2) | unchecked | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Button | Pattern in plan: | button | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Check box or radio | Default | checked | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Check box or radio | Color: (occurrence 3) | unchecked | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Check box or radio | Rectangular wall | checked | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Field | Height (cm): | 250 | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Check box or radio | Sloping wall | unchecked | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Field | Height at start: | 250 | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Field | Height at end: | 250 | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Field | Thickness (cm): | 10 | always | Modify walls | ui-dialogs-edit: "wall fields"; "wall Cancel and OK" |
| Field | Arc extent (°): | 0 | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Button | colour button beside "Color:" (left side) (`left-side-color-button`) | shown | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Button | texture button beside "Texture:" (left side) (`left-side-texture-component`) | shown | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Button | colour button beside "Color:" (right side) (`right-side-color-button`) | shown | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Button | texture button beside "Texture:" (right side) (`right-side-texture-component`) | shown | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Button | colour button beside "Color:" (top) (`top-color-button`) | shown | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Step buttons | "+" and "-" beside Thickness (cm): | shown, read "+" and "-" | always | Modify walls | ui-dialogs-edit: "wall fields" |
| Close | × | shown, reads "×" | always | Modify walls | ui-dialogs-edit: "wall fields"; ui-dialogs-edit-4: "wall close button" |
| Button | OK | applies the changes, closes | always | Modify walls | ui-dialogs-edit: "wall fields"; "wall Cancel and OK" |
| Button | Cancel | closes without applying | always | Modify walls | ui-dialogs-edit: "wall fields"; "wall Cancel and OK" |

### Room: "Modify rooms"

Reached by: a room selected: double-click it in the plan, or the plan menu "Modify rooms...". Tests: ui-dialogs-edit: "room fields"; "room Cancel and OK" (the field changed: "Name:").

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Section title | Name and area | shown | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Section title | Floor | shown | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Section title | Ceiling | shown | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Section title | Wall sides around room | shown | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Section title | Wall sides baseboard | shown | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Field | Name: | empty | always | Modify rooms | ui-dialogs-edit: "room fields"; "room Cancel and OK" |
| Check box or radio | Display area | checked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Display floor | checked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Color: | unchecked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Texture: | unchecked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Matt | checked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Shiny | unchecked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Display ceiling | checked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Color: (occurrence 2) | unchecked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Texture: (occurrence 2) | unchecked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Flat ceiling only | checked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Matt (occurrence 2) | checked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Shiny (occurrence 2) | unchecked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Recompute walls | unchecked | follows `controller.isSplitSurroundingWallsNeeded()` (the walls around the room, `JSViewFactory.js:4526`); disabled for the test room | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Color: (occurrence 3) | unchecked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Texture: (occurrence 3) | unchecked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Matt (occurrence 3) | checked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Shiny (occurrence 3) | unchecked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Add baseboard | unchecked | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Wall side color/texture | checked | never at the start (disabled; the page enables it from another control) | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Color: (occurrence 4) | unchecked | never at the start (disabled; the page enables it from another control) | Modify rooms | ui-dialogs-edit: "room fields" |
| Check box or radio | Texture: (occurrence 4) | unchecked | never at the start (disabled; the page enables it from another control) | Modify rooms | ui-dialogs-edit: "room fields" |
| Field | Height (cm): | 7 | never at the start (disabled; the page enables it from another control) | Modify rooms | ui-dialogs-edit: "room fields" |
| Field | Thickness (cm): | 1 | never at the start (disabled; the page enables it from another control) | Modify rooms | ui-dialogs-edit: "room fields" |
| Button | colour button beside "Color:" (floor) (`floor-color-button`) | shown | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Button | texture button beside "Texture:" (floor) (`floor-texture-component`) | shown | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Button | colour button beside "Color:" (ceiling) (`ceiling-color-button`) | shown | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Button | texture button beside "Texture:" (ceiling) (`ceiling-texture-component`) | shown | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Button | colour button beside "Color:" (wall sides) (`wall-sides-color-button`) | shown | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Button | texture button beside "Texture:" (wall sides) (`wall-sides-texture-component`) | shown | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Button | colour button beside "Color:" (baseboard) (`baseboard-color-button`) | shown | never at the start (disabled until Add baseboard) | Modify rooms | ui-dialogs-edit: "room fields" |
| Button | texture button beside "Texture:" (baseboard) (`baseboard-texture-component`) | shown | never at the start (disabled until Add baseboard) | Modify rooms | ui-dialogs-edit: "room fields" |
| Step buttons | "+" and "-" beside Height (cm): (baseboard) | disabled at start, enabled once Add baseboard is ticked (both states asserted); read "+" and "-" | with Add baseboard | Modify rooms | ui-dialogs-edit: "room fields" |
| Close | × | shown, reads "×" | always | Modify rooms | ui-dialogs-edit: "room fields" |
| Button | OK | applies the changes, closes | always | Modify rooms | ui-dialogs-edit: "room fields"; "room Cancel and OK" |
| Button | Cancel | closes without applying | always | Modify rooms | ui-dialogs-edit: "room fields"; "room Cancel and OK" |

### Furniture: "Modify furniture"

Reached by: a piece selected: double-click its row in the furniture list, or the plan or list menu "Modify furniture...". Tests: ui-dialogs-edit-4: "furniture fields"; "furniture Cancel and OK" (the field changed: "Name:").

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Section title | Name | shown | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Section title | Location | shown | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Section title | Color and texture | shown | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Section title | Orientation | shown | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Section title | Size | shown | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Section title | Shininess | shown | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Section title | Vertical rotation around Z axis | shown | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Section title | Horizontal rotation around | shown | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Field | Name: | Bed | always | Modify furniture | ui-dialogs-edit-4: "furniture fields"; "furniture Cancel and OK" |
| Check box or radio | Display name in plan | unchecked | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Field | Description: | empty | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Field | X (cm): | 200 | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Field | Y (cm): | 150 | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Field | Elevation (cm): | 0 | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Check box or radio | Mirrored shape | unchecked | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Check box or radio | Part of base plan | unchecked | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Check box or radio | Unchanged | checked | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Check box or radio | Color: | unchecked | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Check box or radio | Texture: | unchecked | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Check box or radio | Materials: | unchecked | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Field | Angle (°): | 0 | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Check box or radio | X axis (°): | unchecked | always (shown while the roll can be edited) | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Field | rotation angle (°) typed after "X axis (°):" (`roll-input`, a number field) | 0 | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Check box or radio | Y axis (°): | unchecked | always (shown while the pitch can be edited) | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Field | rotation angle (°) typed after "Y axis (°):" (`pitch-input`, a number field) | 0 | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Field | Width (cm): | 144.6 | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Field | Depth (cm): | 193.1 | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Field | Height (cm): | 52.8 | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Check box or radio | Keep proportions | unchecked | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Check box or radio | Unchanged (occurrence 2) | checked | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Check box or radio | Matt | unchecked | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Check box or radio | Shiny | unchecked | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Check box or radio | Visible | checked | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Button | colour button beside "Color:" (`color-button`) | shown | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Button | texture button beside "Texture:" (`texture-component`) | shown | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Button | "Modify..." button beside "Materials:" (`material-component`) | shown | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Close | × | shown, reads "×" | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
| Button | OK | applies the changes, closes | always | Modify furniture | ui-dialogs-edit-4: "furniture fields"; "furniture Cancel and OK" |
| Button | Cancel | closes without applying | always | Modify furniture | ui-dialogs-edit-4: "furniture fields"; "furniture Cancel and OK" |

### Model transformations: furniture dialog button "Modify posture..."

Reached by: a piece with a deformable model (the default catalogue's "Mannequin", which the test adds at (600, 150)): double-click its row in the furniture list, then the button "Modify posture..." of the furniture dialog (a deformable door or window shows "Modify openings..." in its place: not covered). It opens a second dialog over the furniture dialog: "Modify deformation". Tests: ui-dialogs-edit-6: "posture dialog fields"; "posture Cancel and OK" (the field changed: the preset shape "Sitting"). OK in this dialog only chooses the shape: the piece changes when the furniture dialog is applied too.

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Button | Modify posture... (in "Modify furniture") | shown | always, but shown only when the model has deformable parts (`JSViewFactory.js:3583-3601`); "Modify openings..." (the Mannequin is no door or window) stays hidden | Modify furniture | ui-dialogs-edit-6: "posture dialog fields"; "posture Cancel and OK" |
| Title | Modify deformation | shown | always | Modify posture... | ui-dialogs-edit-6: "posture dialog fields" |
| Text | "Drag and drop parts of the 3D model below to move them,or click in the background to change of point of view." | shown | always | Modify posture... | ui-dialogs-edit-6: "posture dialog fields" |
| Picture | the model preview (a canvas) | shown | always | Modify posture... | ui-dialogs-edit-6: "posture dialog fields" |
| Button | Reset shape | shown | always | Modify posture... | ui-dialogs-edit-6: "posture dialog fields" |
| Text | Preset shapes: | shown | always (label and list hidden when the model has no preset shapes; the Mannequin has 13) | Modify posture... | ui-dialogs-edit-6: "posture dialog fields" |
| Select | Preset shapes: | Select... (13 more options: Standing, Standing with arms folded, Standing cross-legged, Walking, Running, Jumping, Dancing, Sitting, Sitting cross-legged, Cross-legged, Lying down, Lying on the back, Lying on the stomach) | always | Modify posture... | ui-dialogs-edit-6: "posture dialog fields"; "posture Cancel and OK" |
| Button | Front view | shown | always | Modify posture... | ui-dialogs-edit-6: "posture dialog fields" |
| Button | Side view | shown | always | Modify posture... | ui-dialogs-edit-6: "posture dialog fields" |
| Button | Top view | shown | always | Modify posture... | ui-dialogs-edit-6: "posture dialog fields" |
| Close | × | shown, reads "×" | always | Modify posture... | ui-dialogs-edit-6: "posture dialog fields" |
| Button | OK | applies the shape to the furniture dialog, closes | always | Modify posture... | ui-dialogs-edit-6: "posture dialog fields"; "posture Cancel and OK" |
| Button | Cancel | closes without applying | always | Modify posture... | ui-dialogs-edit-6: "posture dialog fields"; "posture Cancel and OK" |

### Compass: "Modify compass"

Reached by: right-click on empty plan space, "Modify compass...". Tests: ui-dialogs-edit-2: "compass fields"; "compass Cancel and OK" (the field changed: "North direction (°):").

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Section title | Compass rose | shown | always | Modify compass | ui-dialogs-edit-2: "compass fields" |
| Section title | Geographic location | shown | always | Modify compass | ui-dialogs-edit-2: "compass fields" |
| Field | X (cm): | -100 | always | Modify compass | ui-dialogs-edit-2: "compass fields" |
| Field | Y (cm): | 50 | always | Modify compass | ui-dialogs-edit-2: "compass fields" |
| Field | Diameter (cm): | 100 | always | Modify compass | ui-dialogs-edit-2: "compass fields" |
| Check box or radio | Visible in plan | checked | always | Modify compass | ui-dialogs-edit-2: "compass fields" |
| Field | Latitude (°): | 0.000 | always | Modify compass | ui-dialogs-edit-2: "compass fields" |
| Field | North direction (°): | 0 | always | Modify compass | ui-dialogs-edit-2: "compass fields"; "compass Cancel and OK" |
| Field | Longitude (°): | 0.000 | always | Modify compass | ui-dialogs-edit-2: "compass fields" |
| Field | Time zone: | UTC | always | Modify compass | ui-dialogs-edit-2: "compass fields" |
| Step buttons | "+" and "-" beside Diameter (cm): | shown, read "+" and "-" | always | Modify compass | ui-dialogs-edit-2: "compass fields" |
| Close | × | shown, reads "×" | always | Modify compass | ui-dialogs-edit-2: "compass fields" |
| Button | OK | applies the changes, closes | always | Modify compass | ui-dialogs-edit-2: "compass fields"; "compass Cancel and OK" |
| Button | Cancel | closes without applying | always | Modify compass | ui-dialogs-edit-2: "compass fields"; "compass Cancel and OK" |

### Text (label): "Modify text"

Reached by: a label drawn in the plan: double-click it, or the plan menu "Modify texts..." with it selected (ui-dialogs-edit-5: "plan menu Modify entries"). Tests: ui-dialogs-edit-2: "text fields"; "text Cancel and OK" (the field changed: "Text:").

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Section title | Text and style | shown | always | Modify text | ui-dialogs-edit-2: "text fields" |
| Section title | 3D rendering | shown | always | Modify text | ui-dialogs-edit-2: "text fields" |
| Field | Text: | Kitchen | always | Modify text | ui-dialogs-edit-2: "text fields"; "text Cancel and OK" |
| Check box or radio | Left | unchecked | always | Modify text | ui-dialogs-edit-2: "text fields" |
| Check box or radio | Center | checked | always | Modify text | ui-dialogs-edit-2: "text fields" |
| Check box or radio | Right | unchecked | always | Modify text | ui-dialogs-edit-2: "text fields" |
| Field | Font: | System default | always | Modify text | ui-dialogs-edit-2: "text fields" |
| Field | Size (cm): | 18 | always | Modify text | ui-dialogs-edit-2: "text fields" |
| Button | Color: | button | always | Modify text | ui-dialogs-edit-2: "text fields" |
| Check box or radio | Visible in 3D view | unchecked | always | Modify text | ui-dialogs-edit-2: "text fields" |
| Check box or radio | Horizontal | unchecked | never at the start (disabled; the page enables it from another control) | Modify text | ui-dialogs-edit-2: "text fields" |
| Check box or radio | Vertical | unchecked | never at the start (disabled; the page enables it from another control) | Modify text | ui-dialogs-edit-2: "text fields" |
| Field | Elevation (cm): | 0 | never at the start (disabled; the page enables it from another control) | Modify text | ui-dialogs-edit-2: "text fields" |
| Close | × | shown, reads "×" | always | Modify text | ui-dialogs-edit-2: "text fields" |
| Button | OK | applies the changes, closes | always | Modify text | ui-dialogs-edit-2: "text fields"; "text Cancel and OK" |
| Button | Cancel | closes without applying | always | Modify text | ui-dialogs-edit-2: "text fields"; "text Cancel and OK" |

### Polyline: "Modify polylines"

Reached by: a polyline drawn in the plan: double-click it, or the plan menu "Modify polylines..." with it selected (ui-dialogs-edit-5: "plan menu Modify entries"). Tests: ui-dialogs-edit-2: "polyline fields"; "polyline Cancel and OK" (the field changed: "Thickness (cm):").

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Field | Thickness (cm): | 1 | always | Modify polylines | ui-dialogs-edit-2: "polyline fields"; "polyline Cancel and OK" |
| Button | Arrows: | button | always | Modify polylines | ui-dialogs-edit-2: "polyline fields" |
| Button | Join style: | button | only when the polyline has more than 2 points (`JSViewFactory.js:4819-4823`); disabled for the test polyline | Modify polylines | ui-dialogs-edit-2: "polyline fields" |
| Button | Dash style: | button | always | Modify polylines | ui-dialogs-edit-2: "polyline fields" |
| Field | Dash offset (%): | 0 | never at the start (disabled; the page enables it from another control) | Modify polylines | ui-dialogs-edit-2: "polyline fields" |
| Button | Color: | button | always | Modify polylines | ui-dialogs-edit-2: "polyline fields" |
| Check box or radio | Visible in 3D view | unchecked | always | Modify polylines | ui-dialogs-edit-2: "polyline fields" |
| Close | × | shown, reads "×" | always | Modify polylines | ui-dialogs-edit-2: "polyline fields" |
| Button | OK | applies the changes, closes | always | Modify polylines | ui-dialogs-edit-2: "polyline fields"; "polyline Cancel and OK" |
| Button | Cancel | closes without applying | always | Modify polylines | ui-dialogs-edit-2: "polyline fields"; "polyline Cancel and OK" |

### Dimension: "Modify dimensions"

Reached by: a dimension line drawn in the plan: double-click it, or the plan menu "Modify dimensions..." with it selected (ui-dialogs-edit-5: "plan menu Modify entries"). Tests: ui-dialogs-edit-3: "dimension fields"; "dimension Cancel and OK" (the field changed: "Extension lines (cm):").

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Section title | Start point | shown | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Section title | End point | shown | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Section title | Style | shown | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Section title | 3D rendering | shown | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Field | X (cm): | 0 | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Field | Y (cm): | 400 | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Field | Elevation (cm): | 0 | never at the start (disabled; the page enables it from another control) | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Field | X (cm): (occurrence 2) | 400 | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Field | Y (cm): (occurrence 2) | 400 | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Field | Distance between end points (cm): | 400 | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Field | Extension lines (cm): | 50 | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields"; "dimension Cancel and OK" |
| Check box or radio | Plan dimension | checked | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Check box or radio | Elevation dimension | unchecked | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Field | Font size (cm): | 18 | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Button | Color: | button | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Check box or radio | Visible in 3D view | unchecked | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Check box or radio | Horizontal | checked | never at the start (disabled; the page enables it from another control) | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Check box or radio | Vertical | unchecked | never at the start (disabled; the page enables it from another control) | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Close | × | shown, reads "×" | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields" |
| Button | OK | applies the changes, closes | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields"; "dimension Cancel and OK" |
| Button | Cancel | closes without applying | always | Modify dimensions | ui-dialogs-edit-3: "dimension fields"; "dimension Cancel and OK" |

### Level: "Modify level"

Reached by: the plan menu "Modify selected level..." once a level exists ("Add level" first). Tests: ui-dialogs-edit-3: "level fields"; "level Cancel and OK" (the field changed: "Name:").

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Section title | Levels summary (the edited level is selected): | shown | always | Modify level | ui-dialogs-edit-3: "level fields" |
| Check box or radio | Viewable | checked | always | Modify level | ui-dialogs-edit-3: "level fields" |
| Field | Name: | Level 1 | always | Modify level | ui-dialogs-edit-3: "level fields"; "level Cancel and OK" |
| Field | Elevation (cm): | 262 | always | Modify level | ui-dialogs-edit-3: "level fields" |
| Field | Floor thickness (cm): | 12 | unless the level is at the lowest level's elevation (`JSViewFactory.js:2875-2881`) | Modify level | ui-dialogs-edit-3: "level fields" |
| Field | Height (cm): | 250 | always | Modify level | ui-dialogs-edit-3: "level fields" |
| Table | Levels summary: columns Name, Elevation, Floor thickness, Height; rows Level 1 / 262 / 12 / 250 and Level 0 / 0 / (empty) / 250 | shown | always | Modify level | ui-dialogs-edit-3: "level fields" |
| Button | move level up (no text, `increase-elevation-index-button`) | shown | disabled with no other level at the same elevation | Modify level | ui-dialogs-edit-3: "level fields" |
| Button | move level down (no text, `decrease-elevation-index-button`) | shown | disabled with no other level at the same elevation | Modify level | ui-dialogs-edit-3: "level fields" |
| Step buttons | "+" and "-" beside Elevation (cm): | shown, read "+" and "-" | always | Modify level | ui-dialogs-edit-3: "level fields" |
| Close | × | shown, reads "×" | always | Modify level | ui-dialogs-edit-3: "level fields" |
| Button | OK | applies the changes, closes | always | Modify level | ui-dialogs-edit-3: "level fields"; "level Cancel and OK" |
| Button | Cancel | closes without applying | always | Modify level | ui-dialogs-edit-3: "level fields"; "level Cancel and OK" |

### Wall: the baseboard dialogs ("Modify left baseboard", "Modify right baseboard")

Reached by: the wall dialog's "Modify baseboard..." buttons (one per side, both shown by "wall fields"). Test: ui-dialogs-edit-4: "wall baseboard dialogs": both dialogs' fields, then "Add baseboard" ticked and Cancel on each, then OK on the wall dialog: the wall still has no baseboard.

| Control | Label (en-US) | Starts as | Enabled when | Test |
|---|---|---|---|---|
| Field | Add baseboard | unchecked | always | ui-dialogs-edit-4: "wall baseboard dialogs" |
| Choice | Wall side color/texture | checked | with Add baseboard | ui-dialogs-edit-4: "wall baseboard dialogs" |
| Choice | Color: | unchecked | with Add baseboard | ui-dialogs-edit-4: "wall baseboard dialogs" |
| Choice | Texture: | unchecked | with Add baseboard | ui-dialogs-edit-4: "wall baseboard dialogs" |
| Button | colour button (`baseboard-color-button`) | shown | with Add baseboard | ui-dialogs-edit-4: "wall baseboard dialogs" |
| Button | texture button (`baseboard-texture-component`) | shown | with Add baseboard | ui-dialogs-edit-4: "wall baseboard dialogs" |
| Field | Height (cm): (with its "+" and "-") | 7 | with Add baseboard | ui-dialogs-edit-4: "wall baseboard dialogs" |
| Field | Thickness (cm): | 1 | with Add baseboard | ui-dialogs-edit-4: "wall baseboard dialogs" |
| Close, OK, Cancel | ×, OK, Cancel | shown | always | ui-dialogs-edit-4: "wall baseboard dialogs" |

### Choice panels (combo boxes)

A button that opens a panel of drawn choices (`JSComboBox`: a `.combo-box` holding the button and its `.selection-panel`). Each test opens the panel, asserts every choice shown and the count, closes it with Escape (the dialog stays open) and asserts the panel hidden; the item is unchanged after OK.

| Control | Label | Choices | Starting choice | Enabled when | Test |
|---|---|---|---|---|---|
| Pattern in plan: (wall dialog) | Pattern in plan: | 8 | hatch rising to the right (hatchUp.png, read from the button's image) | always | ui-dialogs-edit-5: "wall pattern choice panel" |
| Arrows: (polyline dialog) | Arrows: | 16 | no arrow at either end (start 0, end 0) | always | ui-dialogs-edit-5: "polyline choice panels" |
| Join style: (polyline dialog) | Join style: | not opened | miter (1) | never for a two-point polyline | ui-dialogs-edit-5: "polyline choice panels" (asserted disabled) |
| Dash style: (polyline dialog) | Dash style: | 5 | solid (0) | always | ui-dialogs-edit-5: "polyline choice panels" |

### Plan menu entries that open these dialogs

| Entry | Selection | Opens | Test |
|---|---|---|---|
| Modify texts... | a label | "Modify text" | ui-dialogs-edit-5: "plan menu Modify entries" |
| Modify polylines... | a polyline | "Modify polylines" | ui-dialogs-edit-5: "plan menu Modify entries" |
| Modify dimensions... | a dimension line | "Modify dimensions" | ui-dialogs-edit-5: "plan menu Modify entries" |

Notes:
- A number field has "+" and "-" step buttons beside it; the tests assert them shown for the wall thickness, the room baseboard height, the compass diameter and the level elevation.
- A double-click in the plan opens the dialog of the item selected under the pointer: with the room selected, a double-click on the Bed opens the room's dialog (the selected item wins), so the furniture test uses the Bed's row in the furniture list.
- The furniture dialog's "Price:" and "Sales tax %:" exist but are hidden with the default preferences, and "Modify openings..." is hidden for a piece that is not a deformable door or window. That is the page's state today, which the tests assert; the states where they are shown are not covered ("Not covered" above).
- The colour, texture and materials pickers and the observer camera dialog are below ("Pickers", "Dialogs: home and program").

## Dialogs: home and program

Tests: `tests/e2e/ui-dialogs-home.spec.ts` (preferences, 3D view), `-2` (virtual visitor, About). Same conventions as "Dialogs: editing" (each control proved shown, opacity included; "occurrence" is the position among equal texts; the close "x", OK and Cancel asserted;
Cancel and OK tests change a field, Cancel leaves the home and the preferences as they were, OK applies it, then the test restores the value). Preferences tests restore what they change (the dev server keeps preferences between specs).

### Preferences: toolbar "Edit preferences"

Reached by: the toolbar button "Edit preferences". Tests: "preferences fields"; "preferences Cancel and OK" (the field changed: "New walls thickness:", 7.5 to 20; read back from the preferences). Title "Preferences"; buttons OK and Cancel; close "x".

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Select | Language: | English; 19 options | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Select | Unit: | Centimeter; 7 options | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Radio | Modern, Legacy (under "Menus:") | Modern checked for a user (the suite pins Legacy, so Legacy is checked there); the choice is the browser's (`localStorage` `sweethome3djs-ts.menus`, applied at OK, no reload): Modern shows the menu bar above the toolbar, Legacy removes it | always | Edit preferences | ui-menubar-2: "mode switch is exact", "Cancel in Preferences leaves the mode as it was" |
| Select | Currency: | Ignore prices; 157 options | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Checkbox | Use sales tax (`localization_en_US.json:27` overrides `localization.json:956`, "Use VAT", for en-US) | unchecked | only once a currency is chosen (EUR enables it) | Edit preferences | ui-dialogs-home: "preferences fields" |
| Checkbox | Visible, under "3D navigation arrows:" | unchecked (occurrence 0) | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Checkbox | Enabled, under "Selection and editing in 3D view:" / "Aerial view centered on selection:" / "Select visitor in plan at 3D move:" / "Magnetism:" | unchecked / checked / checked / checked (occurrences 0 to 3) | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Checkbox | Visible, under "Grid:" | checked (occurrence 2) | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Select | Default font: | System default | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Radio | Catalog icons (under "Furniture icons in plan:") | unchecked | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Radio | Top view (under "Furniture icons in plan:") | checked | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Select | Icon size: | 128x128; 4 options | disabled while Catalog icons is on; Top view enables it again | Edit preferences | ui-dialogs-home: "preferences fields" |
| Radio | Monochrome (under "Room rendering in plan:") | unchecked | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Radio | Floor color or texture (under "Room rendering in plan:") | checked | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Number | New walls thickness: | 7.5, with steppers | always | Edit preferences | ui-dialogs-home: "preferences fields"; "preferences Cancel and OK" (changed: 7.5 to 20, Cancel then OK, restored) |
| Number | New walls height: | 250, with steppers | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Number | New levels floor thickness: | 12, with steppers | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Combo | New walls pattern in plan: | hatchUp.png; choice panel of 8 | always | Edit preferences | ui-dialogs-home: "preferences fields" |
| Hidden on purpose | Furniture catalog view:, Rulers:, Category folders, Searchable list, the rulers box | hidden (a restyle must not show them) | never | Edit preferences | ui-dialogs-home: "preferences fields" |
| Close, OK, Cancel | x, OK, Cancel | shown (the close x reads "×") | always | Edit preferences | ui-dialogs-home: "preferences fields"; "preferences Cancel and OK" |

### 3D view: 3D view menu "Modify 3D view..."

Reached by: right-click in the 3D view, "Modify 3D view...". Tests: "3D view fields"; "3D view Cancel and OK" (the field changed: "Walls transparency:", 0 to 128, read from the home's environment).

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Section title | Ground, Sky, 3D rendering | shown | always | Modify 3D view... | ui-dialogs-home: "3D view fields" |
| Radio | Color: (ground) | checked (occurrence 0) | always | Modify 3D view... | ui-dialogs-home: "3D view fields" |
| Radio | Texture: (ground) | unchecked (occurrence 0) | always | Modify 3D view... | ui-dialogs-home: "3D view fields" |
| Button | ground colour button, ground texture button | shown; open the pickers (Pickers below) | always | Modify 3D view... | ui-dialogs-home: "3D view fields" |
| Checkbox | Background image visible in 3D view (shown on two lines; the test finds it by its first line, "Background image") | unchecked | always | Modify 3D view... | ui-dialogs-home: "3D view fields" |
| Radio | Color: / Texture: (sky) | checked / unchecked (occurrence 1) | always | Modify 3D view... | ui-dialogs-home: "3D view fields" |
| Button | sky colour button, sky texture button | shown; open the pickers | always | Modify 3D view... | ui-dialogs-home: "3D view fields" |
| Slider | Light brightness: (Dark ... Bright) | 208 | always | Modify 3D view... | ui-dialogs-home: "3D view fields" |
| Slider | Walls transparency: (Opaque ... Invisible) | 0 | always | Modify 3D view... | ui-dialogs-home: "3D view fields"; "3D view Cancel and OK" (changed: 0 to 128, Cancel then OK, restored) |
| Close, OK, Cancel | x, OK, Cancel | shown | always | Modify 3D view... | ui-dialogs-home: "3D view fields"; "3D view Cancel and OK" |

### Virtual visitor: 3D menu "Modify virtual visitor..."

Reached by: the toolbar button "View from a human observer point of view", then the 3D view menu "Modify virtual visitor..." (the entry exists only in virtual-visit mode; it is not in the plan's menu). Tests: "virtual visitor fields"; "virtual visitor Cancel and OK" (the field changed: "X (cm):", 50 to 120; the home stays unmodified because desktop Sweet Home 3D applies observer camera changes with no undo and does not mark the home modified); "virtual visitor with a level" (the level box).

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Section title | Location, Angles | shown | always | Modify virtual visitor... | ui-dialogs-home-2: "virtual visitor fields" |
| Number | X (cm): | 50, with steppers | always | Modify virtual visitor... | ui-dialogs-home-2: "virtual visitor fields"; "virtual visitor Cancel and OK" (changed: 50 to 120, Cancel then OK, restored) |
| Number | Y (cm): | 50, with steppers | always | Modify virtual visitor... | ui-dialogs-home-2: "virtual visitor fields" |
| Number | Eyes elevation (cm): | 170, with steppers | always | Modify virtual visitor... | ui-dialogs-home-2: "virtual visitor fields" |
| Number | Body angle (°): | 315, with steppers | always | Modify virtual visitor... | ui-dialogs-home-2: "virtual visitor fields" |
| Number | Head angle (°): | 11.3, with steppers | always | Modify virtual visitor... | ui-dialogs-home-2: "virtual visitor fields" |
| Number | Field of view (°): | 63, with steppers | always | Modify virtual visitor... | ui-dialogs-home-2: "virtual visitor fields" |
| Checkbox | Adjust eyes elevation according to selected level | hidden without a level; checked once the home has one | a level exists | Modify virtual visitor... | ui-dialogs-home-2: "virtual visitor fields"; "virtual visitor with a level" (the box is shown and checked once the home has a level) |
| Close, OK, Cancel | x, OK, Cancel | shown | always | Modify virtual visitor... | ui-dialogs-home-2: "virtual visitor fields"; "virtual visitor Cancel and OK" |

### About: toolbar "Display information about Sweet Home 3D"

Reached by: that toolbar button. Test: "About fields" (opened twice: Close, then the close "x").

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Title | About sweethome3djs-ts | shown | always | About | ui-dialogs-home-2: "About fields" |
| Text | sweethome3djs-ts, An unofficial fork of Sweet Home 3D 7.5.2 JS, the credits (Emmanuel Puybaret's Sweet Home 3D, eTeks's models and textures, JSweet and Java 3D, Three.js, Poly Haven, Meeus, NOAA and the Astronomical Almanac, the replaced libraries), the support notice, the trademark notice, Distributed under ... (since 2026-12-24) | shown | always | About | ui-dialogs-home-2: "About fields" |
| Image | the logo | loaded (natural width above 0) | always | About | ui-dialogs-home-2: "About fields" |
| Links | 13 links (Sweet Home 3D, JSweet, Three.js, Poly Haven, NOAA, the six libraries, the source code, the licence) | each shown, each with an href | always | About | ui-dialogs-home-2: "About fields" |
| Button | Close (the only button; no OK) | shown | always | About | ui-dialogs-home-2: "About fields" |

## Pickers

Tests: `tests/e2e/ui-dialogs-home-3.spec.ts`. Each is opened from its button, shows its controls, and Cancel leaves the button's value as it was.

| Control | Label (en-US) | Starts as | Enabled when | Reached by | Test |
|---|---|---|---|---|---|
| Dialog | Ground color (from the ground colour button of Modify 3D view) | title, close x, OK, Cancel shown | always | the button | ui-dialogs-home-3: "colour picker opens and cancels" |
| Swatches | 212 colour tiles | all shown; none selected for A8A8A8; a click selects one and writes its colour in the field | always | the button | ui-dialogs-home-3: "colour picker opens and cancels" |
| Text | colour field (hexadecimal) | A8A8A8; typing FF0000 shows rgb(255, 0, 0) in the custom preview | always | the button | ui-dialogs-home-3: "colour picker opens and cancels" |
| Preview | custom colour preview, with the browser's colour input over it | shown (the input is present, transparent on purpose) | always | the button | ui-dialogs-home-3: "colour picker opens and cancels" |
| Preview | current colour preview, recent colours | shown | always | the button | ui-dialogs-home-3: "colour picker opens and cancels" |
| Dialog | Ground texture (from the ground texture button) | title, close x, OK, Cancel shown | always | the button | ui-dialogs-home-3: "texture picker opens and cancels" |
| Text | Search | placeholder Search; a word with no match hides every texture | always | the button | ui-dialogs-home-3: "texture picker opens and cancels" |
| List | 31 catalogue textures, recent textures | all shown; a click selects and shows it in the preview | always | the button | ui-dialogs-home-3: "texture picker opens and cancels" |
| Number | X offset (%):, Y offset (%):, Angle (°):, Scale (%): | 0, 0, 0, 100, each with steppers | always | the button | ui-dialogs-home-3: "texture picker opens and cancels" |
| Button | Import... | shown | always | the button | ui-dialogs-home-3: "texture picker opens and cancels" |
| Button | Modify... | shown | only for an imported (modifiable) texture | the button | ui-dialogs-home-3: "texture picker opens and cancels" |
| Button | Delete... | shown; asks (Confirmations) | only for an imported texture | the button | ui-dialogs-home-3: "texture picker opens and cancels" |
| Dialog | Furniture materials (from the Materials button of Modify furniture, here the Bed) | title, close x, OK, Cancel shown | always | the button | ui-dialogs-home-3: "materials dialog opens and cancels" |
| Text | Preview:, Model materials:, Color and texture:, Shininess:, Matt, Shiny | shown | always | the button | ui-dialogs-home-3: "materials dialog opens and cancels" |
| List | 5 materials of the Bed | flgrey, flltbrown, flwhite, ltgrey, sand_stone; the first selected | always | the button | ui-dialogs-home-3: "materials dialog opens and cancels" |
| Radio | Unchanged, Invisible, Color:, Texture: | checked, unchecked, unchecked, unchecked | a material is selected | the button | ui-dialogs-home-3: "materials dialog opens and cancels" |
| Buttons | colour and texture buttons | shown | a material is selected | the button | ui-dialogs-home-3: "materials dialog opens and cancels" |
| Slider | shininess | 1 | a material is selected | the button | ui-dialogs-home-3: "materials dialog opens and cancels" |
| Preview | 3D preview canvas | shown | always | the button | ui-dialogs-home-3: "materials dialog opens and cancels" |

## Confirmations

Tests: `tests/e2e/ui-dialogs-home-4.spec.ts` (points of view, level), `-5` (file dialogs) and `-6` (the save question). A "dialog" is the page's own `JSDialog`; a "browser" one is a native alert, confirm or prompt (the tests answer it through `watchNativeDialogs`; an unexpected one fails the test). The cancelling answer changes nothing.

| Question | Kind and text (en-US) | Buttons | Asked when | Test |
|---|---|---|---|---|
| Save the home? | dialog "Close": "Do you want to save home ...?" / "Modifications will be lost if you don't save them." | Save, Do not save, Cancel, x | New home, Open a home, or Open from this computer, on a modified home | ui-dialogs-home-6: "save confirmation asks" (Cancel and x, three entries); "save confirmation Do not save" (both in -6); ui-dialogs-home-5: "save confirmation Save" (Save stores the design, then the page leaves for the list) |
| Name of a point of view | browser prompt "Give a name to the current point of view:" (default: today's date) | OK stores, Cancel stores nothing | 3D menu "Store point of view..." | ui-dialogs-home-4: "store point of view asks" |
| Points of view to delete | dialog "Delete points of view": "Points of view to delete:", a box per view | OK, Cancel, x (Cancel and x with a view ticked delete nothing, asked or not) | 3D menu "Delete points of view..." (only with a stored view) | ui-dialogs-home-4: "delete points of view asks" |
| Delete the points of view? | dialog "Delete points of view": "Do you really want to delete the selected points of view?" | Delete, Do not delete, x | OK with a view ticked | ui-dialogs-home-4: "delete points of view asks" |
| Delete a level | none: the page deletes at once, as desktop Sweet Home 3D does | | plan menu "Delete selected level" | ui-dialogs-home-4: "delete level asks nothing" |
| Home name | none: the backend page names the home after its design (P6-E removed upstream's prompt); "Save as" posts the design to the backend's promote route and opens the new design's editor | | toolbar "Save home in a different file" (enabled when the host lets the user create) | ui-dialogs-home-5: "save as opens the editor of a new design" |
| Overwrite | none: a design is saved over itself; a save the backend refuses (a newer file, a lost lock, a failure) is told in a message dialog and the home stays modified | Close | Save | backend-save-error.spec.ts: "a 500 from the save is reported, and the home stays modified" |
| Open a home | none: the page goes to the backend's list of designs (after the save question, when the home is modified); there is no Open dialog and no Delete... question | | toolbar "Open a home" | ui-dialogs-home-5: "open goes to the list page" |
| Delete the texture? | dialog "Delete texture": "Do you really want to delete the selected imported texture?" and, under it in small type, "The deleted texture won't appear in the list anymore." (it was a browser confirm; since plan 6, Task 11, P6-D) | Delete deletes, Do not delete keeps | Delete... in the texture picker | ui-dialogs-home-3: "texture delete asks" |
| File is not a home | dialog "Error": `Can't open home "<file>"` and the reason; the only button Close | Close, x | Open from this computer with a non-home file; the home stays | ui-dialogs-home-5: "failed open asks" |

## Wizards

Tests: `tests/e2e/ui-wizards.spec.ts` (background image, texture) and `ui-wizards-2.spec.ts` (furniture). A wizard is the page's `JSWizardDialog` (`sh3djs/src/ui/JSWizardDialog.ts`): a title,
the close "x", a picture band on the left (the step icon, loaded in every step), one step panel at a time and three buttons: "< Go back", "Continue >" (on the last step
"Finish") and "Cancel" (D2, fixed by Weatherglass task 3: it read "Close"). The title is the same in every step. Each test reads the whole text the step shows, proves each field shown
before reading it, opens the wizard, goes through every step, goes Back once, then cancels ("Cancel", or the "x" in one test), and reads the home and both catalogues back
unchanged (`isModified` false included). Cancel tests type into the fields an OK would apply. Finish is in `import-furniture*.spec.ts`. Sizes read in cm (the page's unit here).
Back is disabled on the first step of every wizard; "Cancel" is always enabled.

### Background image wizard: plan menu "Import background image..." (empty space, wall, room, piece) / "Modify background image..." (with an image)

Title "Background image wizard". Tests: `ui-wizards: "background image wizard steps"` (import, from the menu on empty space), `ui-wizards: "background image wizard modify steps"` (modify, the image set by the setup).

| Step | Control | Label (en-US) | Starts as | Enabled when | Test |
|---|---|---|---|---|---|
| 1 | Text | "To choose an image, drag and drop an image in the frame shown below or click on the button Choose image (supported formats: BMP, JPEG, GIF, PNG)." (import); "Change the image to display as plan background if necessary." (once an image is chosen, and in modify) | shown | | "background image wizard steps"; "background image wizard modify steps" |
| 1 | Button | Choose image... (import) / Change image... (after a choice, and in modify) | shown | always (opens the browser's file chooser) | "background image wizard steps"; "background image wizard modify steps" |
| 1 | Picture | the chosen image | loaded after a choice (in modify: the home's image) | | "background image wizard steps"; "background image wizard modify steps" |
| 1 | Button | < Go back | disabled | never on this step | "background image wizard steps"; "background image wizard modify steps" |
| 1 | Button | Continue > | disabled (import), enabled (modify) | once an image is chosen | "background image wizard steps"; "background image wizard modify steps" |
| 2 | Text | "Define the scale of the image, by moving the end points of the drawn line in the image below, and entering the length of this line in the real life, at the current unit. You may use the zoom buttons or enlarge the size of this wizard to view the image at a larger size." | shown | | "background image wizard steps"; "background image wizard modify steps" |
| 2 | Number | Length of drawn line (cm): | empty (import), 100 (modify: the image's scale), with "+" and "-" steppers | always | "background image wizard steps"; "background image wizard modify steps" |
| 2 | Picture | the image with the drawn line | shown; dragging an end point of the line redraws it | always | "background image wizard steps" |
| 2 | Zoom | "Zoom in", "Zoom out" (two `<button>`s with that name as tooltip and accessible name, D3 fixed; icons plan-zoom-in, plan-zoom-out) | shown; zoom in doubles the picture's width, zoom out halves it | always | "background image wizard steps" |
| 2 | Button | < Go back | enabled | always | "background image wizard steps"; "background image wizard modify steps" |
| 2 | Button | Continue > | disabled (import) | once a length is typed (clearing it afterwards leaves it enabled: the field keeps its last value) | "background image wizard steps" (both) |
| 3 | Text | "Define the origin of the image in plan, by clicking at its location in the image below or by changing the values of X and Y." | shown | | "background image wizard steps"; "background image wizard modify steps" |
| 3 | Number | X (cm):, Y (cm): | 0 and 0 (modify: the image's origin, 30 and 40), each with "+" and "-" steppers | always | "background image wizard steps"; "background image wizard modify steps" |
| 3 | Picture | the image with the origin mark | shown; a click in it sets X and Y | always | "background image wizard steps" |
| 3 | Zoom | zoom in, zoom out | as in step 2 | always | "background image wizard steps" |
| 3 | Button | Finish (in place of Continue >), < Go back | enabled | always | "background image wizard steps"; "background image wizard modify steps" |
| all | Button | Cancel and the "x" | enabled; the home keeps no image (import) or its own image (modify) | always | "background image wizard steps" (Cancel); "background image wizard modify steps" (the "x") |

### Texture wizard: toolbar "Import texture"; the texture picker's "Import..." and "Modify..."

Title "Texture import wizard" (toolbar, Import...) or "Texture modification wizard" (Modify..., enabled in the picker for an imported texture only). Tests:
`ui-wizards: "texture wizard steps"` (toolbar), `ui-wizards: "texture wizard from the picker"` (Import... opens the same wizard over the picker and Cancel returns to the picker; Modify... on an imported texture).

| Step | Control | Label (en-US) | Starts as | Enabled when | Test |
|---|---|---|---|---|---|
| 1 | Text | "To create a texture, drag and drop an image in the frame shown below or click on the button Choose image (supported formats: BMP, JPEG, GIF, PNG)." (import); "Change the image used for the texture if necessary." (after a choice, and in modify) | shown | | "texture wizard steps"; "texture wizard from the picker" |
| 1 | Button | Choose image... / Change image... | shown | always (opens the file chooser) | "texture wizard steps"; "texture wizard from the picker" |
| 1 | Button | Find images... | shown (it opens a web page: the tests do not click it) | always | "texture wizard steps" |
| 1 | Picture | the chosen image | loaded after a choice | | "texture wizard steps" |
| 1 | Button | < Go back, Continue > | disabled, disabled (import); disabled, enabled (modify) | Continue > once an image is chosen | "texture wizard steps"; "texture wizard from the picker" |
| 2 | Text | "If the following information isn't correct, update it. The width and the height of the texture should match the size of its image in real life." | shown | | "texture wizard steps"; "texture wizard from the picker" |
| 2 | Text | Name: | the image's file name (texture); in modify the texture's name | always | "texture wizard steps"; "texture wizard from the picker" |
| 2 | List | Category: Floor, Ground, Sky, Wall, User | User (modify: the texture's) | always | "texture wizard steps"; "texture wizard from the picker" |
| 2 | Text | Creator: | empty | always | "texture wizard steps" |
| 2 | Number | Width (cm):, Height (cm): | 20 and 20 (modify: 30 and 40), each with "+" and "-" steppers | always | "texture wizard steps"; "texture wizard from the picker" |
| 2 | Picture | the texture tiled over a block | shown, its background image set | always | "texture wizard steps" |
| 2 | Button | < Go back, Finish (in place of Continue >) | enabled | always | "texture wizard steps"; "texture wizard from the picker" |
| all | Button | Cancel | enabled; the textures catalogue has the same textures | always | "texture wizard steps"; "texture wizard from the picker" |

### Furniture wizard: toolbar "Import furniture"; catalogue menu "Import furniture..." and "Modify furniture..." (a piece of the user's own)

Title "Furniture import wizard" (toolbar and catalogue menu) or "Furniture modification wizard". Tests: `ui-wizards-2: "furniture wizard steps"` (toolbar, a piece for the home),
`ui-wizards-2: "furniture wizard from the catalogue menu"` (a piece for the catalogue), `ui-wizards-2: "furniture wizard modify steps"` (the test first imports one piece through
the wizard, to have one to modify; the page writes it to the dev server's data directory, which the spec puts back). Sizes read for a box of 100 x 20 x 50.

| Step | Control | Label (en-US) | Starts as | Enabled when | Test |
|---|---|---|---|---|---|
| 1 | Text | "To choose the 3D model of the piece of furniture you want to import, drag and drop its file in the frame shown below or click on the button Choose model (supported formats: OBJ, DAE, KMZ, 3DS or a ZIP file containing a file of this type)." (import); "Change the 3D model of the piece of furniture if necessary." (after a choice, and in modify) | shown | | "furniture wizard steps"; "furniture wizard from the catalogue menu"; "furniture wizard modify steps" |
| 1 | Button | Choose model... / Change model... | shown | always (opens the file chooser) | "furniture wizard steps"; "furniture wizard from the catalogue menu"; "furniture wizard modify steps" |
| 1 | Picture | the model preview (3D canvas) | shown | always | "furniture wizard steps" |
| 1 | Button | < Go back, Continue > | disabled, disabled (import); disabled, enabled (modify) | Continue > once a model is read | "furniture wizard steps"; "furniture wizard from the catalogue menu"; "furniture wizard modify steps" |
| 2 | Text | "Check the model is correctly oriented. If it isn't, make it turn with the arrows below until the front view matches to the front part of the piece. Hold the Shift key down while clicking on an arrow to rotate the model at smaller steps." and "If the model rendering looks incorrect, check the following check box to invert its displayed faces." | shown | | "furniture wizard steps"; "furniture wizard from the catalogue menu"; "furniture wizard modify steps" |
| 2 | Picture | Perspective (3D canvas); Front view, Left view, Top view (three pictures, drawn a moment after the model is read) | shown, loaded | always | "furniture wizard steps" |
| 2 | Buttons | "Turn left", "Turn right", "Turn up", "Turn down" (arrow icons; each name is its tooltip and accessible name, D4 fixed); Reset to default orientation (tooltip) | shown; a turn adds the angle turned about its axis to its tooltip ("Turn left (-90°)", "Turn right (90°)"); Reset brings the plain names back | always | "furniture wizard steps"; "furniture wizard modify steps" (shown) |
| 2 | Checkbox | Invert back and front faces | unchecked | always | "furniture wizard steps"; "furniture wizard modify steps" |
| 2 | Checkbox | Hide model edges | unchecked | disabled for the test models (they have no edge colour) | "furniture wizard steps"; "furniture wizard modify steps" |
| 3 | Text | "If the following information isn't correct, update it." | shown | | "furniture wizard steps"; "furniture wizard from the catalogue menu"; "furniture wizard modify steps" |
| 3 | Text | Name: | the model's file name (box); in modify the piece's | always | "furniture wizard steps"; "furniture wizard from the catalogue menu"; "furniture wizard modify steps" |
| 3 | Checkbox | Add to catalog | unchecked; present only for a piece going to the home (toolbar) | always | "furniture wizard steps"; "furniture wizard from the catalogue menu" (absent) |
| 3 | Text | Category: | empty and disabled (toolbar) until Add to catalog is ticked; "User" and enabled (catalogue menu, modify) | see Starts as | "furniture wizard steps"; "furniture wizard from the catalogue menu"; "furniture wizard modify steps" |
| 3 | Text | Creator: | empty | always | "furniture wizard steps"; "furniture wizard from the catalogue menu"; "furniture wizard modify steps" |
| 3 | Number | Width (cm):, Depth (cm):, Height (cm):, Elevation (cm): | 100, 20, 50, 0, each with "+" and "-" steppers; with Keep proportions the other sizes follow a typed width | always | "furniture wizard steps"; "furniture wizard modify steps" |
| 3 | Checkbox | Keep proportions, Door or window, Staircase | checked, unchecked, unchecked | always | "furniture wizard steps"; "furniture wizard modify steps" |
| 3 | Checkbox | Movable | checked | not while Door or window or Staircase is ticked (`updateMovableEnabled`); unticking them frees it again | "furniture wizard steps" (both cases); "furniture wizard modify steps" (starts enabled) |
| 3 | Button | Color: (colour button) | shown; opens the "Furniture color" picker over the wizard, whose Cancel leaves the wizard as it was | always | "furniture wizard steps" |
| 3 | Button | Clear color | shown | always | "furniture wizard steps"; "furniture wizard modify steps" |
| 3 | Picture | the model preview | shown | always | "furniture wizard steps" |
| 4 | Text | "The image below shows the icon used as piece icon in the catalog and the plan. If its angle of view isn't correct, make it turn with the mouse." | shown | | "furniture wizard steps"; "furniture wizard from the catalogue menu"; "furniture wizard modify steps" |
| 4 | Picture | the icon preview (3D canvas); turning it with the mouse is not asserted: a WebGL canvas cannot be read back and the wizard exposes no state of it | shown | always | "furniture wizard steps" |
| 4 | Button | < Go back, Finish (in place of Continue >) | enabled | always | "furniture wizard steps"; "furniture wizard from the catalogue menu"; "furniture wizard modify steps" |
| all | Button | Cancel | enabled; the home and the catalogue are as they were | always | "furniture wizard steps"; "furniture wizard from the catalogue menu"; "furniture wizard modify steps" |

## Defects found

| # | Where | What | Reproduce |
|---|---|---|---|
| D1 | About dialog | the message string (`HomePane.about.message`, `sh3djs/resources/localization*.json`) carried an inline `style` attribute that the page's CSP (`style-src 'self'`) blocked (`style-src-attr`, raised by `lib/sweethome3d.min.js`), so the title lost its bold, large style and each opening gave 1 browser event, 1 console error and (the first time) 1 report. **Fixed (Weatherglass task 2):** the 19 localization files that held it now carry `class="about-title"` and the stylesheet gives that class the size and weight. "About fields" now expects no event, no console error and no report from opening About, and the title's computed `font-weight` 700. | open About: no CSP event, console error or report; the title is bold and large |
| D2 | Every wizard | the button that cancels reads "Close": `JSWizardDialog.appendButtons` (then in `sh3djs/src/toolkit.js`, now `sh3djs/src/ui/JSWizardDialog.ts`) takes its text from `InternalFrameTitlePane.closeButtonAccessibleName`, while `WizardPane.cancelOption` says "Cancel", the word the other dialogs and desktop Sweet Home 3D use. It does cancel; the tests asserted "Close". **Fixed (Weatherglass task 3):** the button takes `WizardPane.cancelOption`, "Cancel" in English (localized in 19 of the 22 localization files; the others fall back to English), and `expectWizardButtons` expects it. | open any wizard, read its last button (the one edit was the `'Close'` of `expectWizardButtons` in `tests/e2e/support/ui.ts`) |
| D3 | Background image wizard, steps 2 and 3 | the zoom in and zoom out controls are `<div>`s with a background image: no text, no tooltip, no role, so a keyboard or screen reader user cannot reach them. **Fixed (Weatherglass task 3):** two `<button type='button' previewZoomIn / previewZoomOut>` named from `HomePane.ZOOM_IN.Name` / `ZOOM_OUT.Name` (title and `aria-label`, localized), the icon still the inline background image. | Plan menu, Import background image..., choose an image, Continue >: try to reach the two zoom icons below the image with the Tab key or read them with a screen reader. (the one edit was `expectZoom` of `ui-wizards.spec.ts`, which now finds the buttons by role and name) |
| D4 | Furniture wizard, step 2 | the four turn buttons have an empty `title` until they are used (the tooltip then shows only the angle), so they have no accessible name; the reset button has one. **Fixed (Weatherglass task 3):** each turn button has `title` and `aria-label` "Turn left" / "Turn right" / "Turn up" / "Turn down" (new `ImportedFurnitureWizardStepsPanel.TURN_*.ShortDescription` keys in `localization.json`; the other languages fall back to that English text), and after a turn its tooltip is `<name> (<angle>°)`. | Import furniture, choose a model, Continue >: hover or Tab to the four arrow buttons: no tooltip, no name; turn one and its tooltip shows only the angle (the edits were the turn-button `title` checks of `ui-wizards-2.spec.ts`, "furniture wizard steps", and the four expected angle tooltips and the turnUp reset check of "the four steps" in `import-furniture.spec.ts`, which asserted the old bare angles) |
