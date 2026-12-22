# Interface inventory

Every control of the editor page, grouped by place, with the test that reaches it. It records today's page (en-US texts), taken from
`sh3djs/src/HomePane.js` and the running page (`bin/dev-serve`); the design is `docs/superpowers/specs/2026-12-22-ui-inventory-design.md`.
A control is found by what the user sees (tooltip, role, label, header text, placeholder); the few class names and ids the tests need
are read only in `tests/e2e/support/ui.ts`. A change to a row here is a change to the page: the restyle keeps every row.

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
| 10 | 3 | View from a top point of view | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 11 | 3 | View from a human observer point of view | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 12 | 4 | Can't Undo | disabled | disabled | disabled | disabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected"; "undo after an edit" |
| 13 | 4 | Can't Redo | disabled | disabled | disabled | disabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected"; "undo after an edit" |
| 14 | 5 | Delete selected furniture and walls | disabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 15 | 5 | Cut | disabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected"; "undo after an edit" |
| 16 | 5 | Copy | disabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 17 | 5 | Paste | disabled | disabled | disabled | disabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 18 | 6 | Add catalog selected furniture to home | disabled | disabled | disabled | disabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 19 | 7 | Select objects in plan | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 20 | 7 | Pan in plan | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 21 | 7 | Create walls | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 22 | 7 | Create rooms | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 23 | 7 | Create polylines | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 24 | 7 | Create dimensions | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 25 | 7 | Add texts | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 26 | 8 | Disable magnetism | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 27 | 8 | Lock base plan | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 28 | 8 | Flip horizontally selected objects | disabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 29 | 8 | Flip vertically selected objects | disabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 30 | 9 | Increase the size of selected texts | disabled | disabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 31 | 9 | Decrease the size of selected texts | disabled | disabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 32 | 9 | Toggle bold style in selected texts | disabled | disabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 33 | 9 | Toggle italic style in selected texts | disabled | disabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 34 | 10 | Zoom in | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 35 | 10 | Zoom out | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 36 | 11 | Display information about Sweet Home 3D | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 37 | 12 | Edit preferences | enabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |

Notes:
- Undo's tooltip is "Undo Cut" after a Cut (Redo "Redo Cut" after the Undo), "Can't Undo" and "Can't Redo" otherwise; the test matches the prefix.
- A piece selected enables the text-size and style buttons too (they act on the piece's name text).
- Paste stays disabled until something is cut or copied; "Add catalog selected furniture to home" needs a piece selected in the catalogue.
- "Show application menu" (`#application-menu-toolbar`) is not shown at desktop widths; it belongs to the menus (Task 2).
- The Undo of a Cut brings the home back to unmodified.

## Panes

Test (every row): "panes are present" (`ui-toolbar.spec.ts`).

| Pane | Control | How it is found | Test |
|---|---|---|---|
| Catalogue | category selector (options "All", "Bathroom", ...) | the select `#furniture-category-select` (has an option "All") | "panes are present" |
| Catalogue | search field | placeholder "Search"; typing "Bed" keeps Bed and hides Bath, clearing brings Bath back | "panes are present" |
| Catalogue | category header ("Bathroom", ...) | its text, in the catalogue list | "panes are present" |
| Catalogue | a piece (Bath, Bed, ...) | its name, in the catalogue list | "panes are present" |
| Furniture list | column headers Name, Width, Depth, Height, Visible | header text | "panes are present" |
| Furniture list | a row once a piece is in the home | the piece's name | "panes are present" |
| Plan | drawing canvas | the canvas inside `#home-plan` | "panes are present" |
| Plan | level selector | none: shown only when the home has levels (not tested here) | none |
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

## Right-click menus

Tests: `tests/e2e/ui-menus.spec.ts` ("plan menu on empty space", "plan menu on a wall", "plan menu on a room", "plan menu on a piece", "3D view menu",
"furniture list menu", "furniture list menu on a row", "catalogue menu on a piece", "a menu entry acts"). The menus are built in `sh3djs/src/HomePane.js`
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

Not covered here: the application menu of touch screens (`#application-menu-toolbar`, hidden at desktop widths) and the other entries' actions (they open dialogs: Tasks 3 and 4); the menu of an imported catalogue piece is Task 5's.

The tests read each entry as shown (a hidden entry, separator or sub-menu fails) and each checkable entry's state (`li.checkable`, `li.selected`); an entry without an icon (Sort by, Display column) must show its "✓" when checked. **The restyle must keep a visible mark on a checked entry** (`.checkable.selected`): the icon entries (Aerial view, Virtual visit) show it only as a highlight of their icon, which the tests cannot assert without asserting a colour.

## Dialogs: editing

Tests: `tests/e2e/ui-dialogs-edit.spec.ts` (wall, room), `-2` (compass, text, polyline), `-3` (dimension, level), `-4` (furniture, the close "×", the baseboard dialogs) and `-5` (the choice panels, the plan menu's Modify entries): five files so that each stays under 20 s.
Every dialog is a `JSDialog` (`.dialog-container.visible`, the title in its `.title`, a close "×" in its top bar, OK and Cancel in its buttons panel); its template is in `dev/index.html`.
The selection home holds one wall (0,0)-(400,0), one room 400x300 and one Bed; the label "Kitchen" (100,-100), the polyline (200,-100)-(350,-100) and the dimension line (0,400)-(400,400) with an offset of 50 are added by setup.
A field is found by its label text (`fieldByLabel`; the page has no `for`/`id` link between a label and its field): "occurrence" is which of the equal texts of the dialog it is, in document order (a CSS restyle cannot change it).
A label that names no control of its own finds nothing (the test fails) instead of taking the next field. Each "fields" test asserts, for every control listed, that its label is shown and the control is shown (not removed, `display: none`, `visibility: hidden` or opacity 0), then reads its start value, then that it is enabled or disabled as the column says;
and that the dialog's close "×", OK and Cancel are shown. A disabled control must stay shown (and styled as disabled). Each "Cancel and OK" test types a new value in the field named below, Cancel (item unchanged, home unmodified), again and OK (item changed, home modified), then undoes it with the toolbar.
The observer camera dialog (the visitor's) is Task 4's (ruling UI-P1); the colour, texture and materials pickers the buttons below lead to are Task 4's too.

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
| Section title | Modify baseboard... | shown | always | Modify walls | ui-dialogs-edit: "wall fields" |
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
| Check box or radio | Recompute walls | unchecked | never at the start (disabled; the page enables it from another control) | Modify rooms | ui-dialogs-edit: "room fields" |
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
| Step buttons | "+" and "-" beside Height (cm): (baseboard) | shown, read "+" and "-" | with Add baseboard | Modify rooms | ui-dialogs-edit: "room fields" |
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
| Section title | Modify... | shown | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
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
| Check box or radio | X axis (°): | unchecked | always | Modify furniture | ui-dialogs-edit-4: "furniture fields" |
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
| Button | Join style: | button | never at the start (disabled; the page enables it from another control) | Modify polylines | ui-dialogs-edit-2: "polyline fields" |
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
| Field | Floor thickness (cm): | 12 | always | Modify level | ui-dialogs-edit-3: "level fields" |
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
- The furniture dialog's "Price:" and "Sales tax %:" exist but are hidden; "Modify openings..." is hidden for a piece that is not a door or window. The tests assert they are hidden (a restyle must not start showing them).
- Not covered here: the colour, texture and materials pickers (Task 4), the observer camera dialog (Task 4).

## Defects found

None so far.
