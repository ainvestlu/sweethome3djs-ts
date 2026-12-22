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

Tests: `tests/e2e/ui-dialogs-edit.spec.ts` (wall, room, furniture), `tests/e2e/ui-dialogs-edit-2.spec.ts` (compass, text, polyline) and `tests/e2e/ui-dialogs-edit-3.spec.ts` (dimension, level):
three files so that each stays under 20 s. Every dialog is a `JSDialog` (`.dialog-container.visible`, the title in its `.title`, OK and Cancel in its buttons panel, a close "×" in its top bar); its template is in `dev/index.html`.
The selection home holds one wall (0,0)-(400,0), one room 400x300 and one Bed; the label "Kitchen" (100,-100), the polyline (200,-100)-(350,-100) and the dimension line (0,400)-(400,400) with an offset of 50 are added by setup. A field is found by its label text
(`fieldByLabel`; the page has no `for`/`id` link between a label and its field): "occurrence" is which of the equal texts of the dialog it is, in the order shown. Each "fields" test asserts the field is shown (not `display: none`, `visibility: hidden` or opacity 0) before it reads its start value.
Each "Cancel and OK" test types a new value in the field named below, Cancel (item unchanged, home unmodified), again and OK (item changed, home modified), then undoes it with the toolbar. Every dialog also shows OK and Cancel (every test clicks them; each is asserted to read exactly "OK" / "Cancel"). The dialog's close "×" is part of the widget, covered by Task 4.
The observer camera dialog (the 3D view menu's "Modify 3D view..." is not it; the visitor's) belongs to Task 4 (ruling UI-P1).

### Wall: "Modify walls"

Reached by: a wall selected: double-click it in the plan; or the plan menu "Modify walls...". Tests: ui-dialogs-edit: "wall fields"; "wall Cancel and OK" (the field changed: "Thickness (cm):").

| Control | Label (en-US) | What it does | Reached by | Enabled when | Test |
|---|---|---|---|---|---|
| Section | Start point | groups the fields below | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Field | X (cm): | starts as: 0 | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Field | Y (cm): | starts as: 0 | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Section | End point | groups the fields below | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Field | X (cm): (occurrence 2) | starts as: 400 | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Field | Y (cm): (occurrence 2) | starts as: 0 | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Field | Distance between end points (cm): | starts as: 400 | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Section | Left side | groups the fields below | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Choice | Color: | starts as: radio, unchecked | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Choice | Texture: | starts as: radio, unchecked | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Choice | Matt | starts as: radio, checked | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Choice | Shiny | starts as: radio, unchecked | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Button | Modify baseboard... (left) | starts as: button | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Section | Right side | groups the fields below | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Choice | Color: (occurrence 2) | starts as: radio, unchecked | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Choice | Texture: (occurrence 2) | starts as: radio, unchecked | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Choice | Matt (occurrence 2) | starts as: radio, checked | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Choice | Shiny (occurrence 2) | starts as: radio, unchecked | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Button | Modify baseboard... (right) | starts as: button | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Section | Pattern and color of the top | groups the fields below | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Button | Pattern in plan: | starts as: button | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Choice | Default | starts as: radio, checked | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Choice | Color: (occurrence 3) | starts as: radio, unchecked | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Section | Height | groups the fields below | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Choice | Rectangular wall | starts as: radio, checked | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Field | Height (cm): | starts as: 250 | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Choice | Sloping wall | starts as: radio, unchecked | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Field | Height at start: | starts as: 250 | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Field | Height at end: | starts as: 250 | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Field | Thickness (cm): | starts as: 10 | Modify walls | always | ui-dialogs-edit: "wall fields"; "wall Cancel and OK" |
| Field | Arc extent (°): | starts as: 0 | Modify walls | always | ui-dialogs-edit: "wall fields" |
| Button | OK | applies the changes, closes | Modify walls | always | ui-dialogs-edit: "wall Cancel and OK" |
| Button | Cancel | closes without applying | Modify walls | always | ui-dialogs-edit: "wall fields"; "wall Cancel and OK" |

### Room: "Modify rooms"

Reached by: a room selected: double-click it in the plan; or the plan menu "Modify rooms...". Tests: ui-dialogs-edit: "room fields"; "room Cancel and OK" (the field changed: "Name:").

| Control | Label (en-US) | What it does | Reached by | Enabled when | Test |
|---|---|---|---|---|---|
| Section | Name and area | groups the fields below | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Field | Name: | starts as: empty | Modify rooms | always | ui-dialogs-edit: "room fields"; "room Cancel and OK" |
| Check box | Display area | starts as: checked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Section | Floor | groups the fields below | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Check box | Display floor | starts as: checked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Color: | starts as: radio, unchecked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Texture: | starts as: radio, unchecked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Matt | starts as: radio, checked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Shiny | starts as: radio, unchecked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Section | Ceiling | groups the fields below | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Check box | Display ceiling | starts as: checked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Color: (occurrence 2) | starts as: radio, unchecked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Texture: (occurrence 2) | starts as: radio, unchecked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Check box | Flat ceiling only | starts as: checked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Matt (occurrence 2) | starts as: radio, checked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Shiny (occurrence 2) | starts as: radio, unchecked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Section | Wall sides around room | groups the fields below | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Check box | Recompute walls | starts as: unchecked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Color: (occurrence 3) | starts as: radio, unchecked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Texture: (occurrence 3) | starts as: radio, unchecked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Matt (occurrence 3) | starts as: radio, checked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Shiny (occurrence 3) | starts as: radio, unchecked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Section | Wall sides baseboard | groups the fields below | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Check box | Add baseboard | starts as: unchecked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Wall side color/texture | starts as: radio, checked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Color: (occurrence 4) | starts as: radio, unchecked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Choice | Texture: (occurrence 4) | starts as: radio, unchecked | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Field | Height (cm): | starts as: 7 | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Field | Thickness (cm): | starts as: 1 | Modify rooms | always | ui-dialogs-edit: "room fields" |
| Button | OK | applies the changes, closes | Modify rooms | always | ui-dialogs-edit: "room Cancel and OK" |
| Button | Cancel | closes without applying | Modify rooms | always | ui-dialogs-edit: "room fields"; "room Cancel and OK" |

### Furniture: "Modify furniture"

Reached by: a piece selected: double-click its row in the furniture list; or the plan or list menu "Modify furniture...". Tests: ui-dialogs-edit: "furniture fields"; "furniture Cancel and OK" (the field changed: "Name:").

| Control | Label (en-US) | What it does | Reached by | Enabled when | Test |
|---|---|---|---|---|---|
| Section | Name | groups the fields below | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Field | Name: | starts as: Bed | Modify furniture | always | ui-dialogs-edit: "furniture fields"; "furniture Cancel and OK" |
| Check box | Display name in plan | starts as: unchecked | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Field | Description: | starts as: empty | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Field | Price: | starts as: not shown (price column off) | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Field | Sales tax %: | starts as: not shown (price column off) | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Section | Location | groups the fields below | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Field | X (cm): | starts as: 200 | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Field | Y (cm): | starts as: 150 | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Field | Elevation (cm): | starts as: 0 | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Check box | Mirrored shape | starts as: unchecked | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Check box | Part of base plan | starts as: unchecked | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Section | Color and texture | groups the fields below | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Choice | Unchanged | starts as: radio, checked | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Choice | Color: | starts as: radio, unchecked | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Choice | Texture: | starts as: radio, unchecked | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Choice | Materials: | starts as: radio, unchecked (its "Modify..." button beside) | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Section | Orientation | groups the fields below | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Field | Angle (°): | starts as: 0 | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Choice | X axis (°): | starts as: radio, unchecked (number field beside: 0) | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Choice | Y axis (°): | starts as: radio, unchecked (number field beside: 0) | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Section | Size | groups the fields below | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Field | Width (cm): | starts as: 144.6 | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Field | Depth (cm): | starts as: 193.1 | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Field | Height (cm): | starts as: 52.8 | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Check box | Keep proportions | starts as: unchecked | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Field | Modify openings... (door or window only) | starts as: not shown for a bed | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Section | Shininess | groups the fields below | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Choice | Unchanged (occurrence 2) | starts as: radio, checked | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Choice | Matt | starts as: radio, unchecked | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Choice | Shiny | starts as: radio, unchecked | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Check box | Visible | starts as: checked | Modify furniture | always | ui-dialogs-edit: "furniture fields" |
| Button | OK | applies the changes, closes | Modify furniture | always | ui-dialogs-edit: "furniture Cancel and OK" |
| Button | Cancel | closes without applying | Modify furniture | always | ui-dialogs-edit: "furniture fields"; "furniture Cancel and OK" |

### Compass: "Modify compass"

Reached by: right-click on empty plan space, "Modify compass..." (nothing selected needed). Tests: ui-dialogs-edit-2: "compass fields"; "compass Cancel and OK" (the field changed: "North direction (°):").

| Control | Label (en-US) | What it does | Reached by | Enabled when | Test |
|---|---|---|---|---|---|
| Section | Compass rose | groups the fields below | Modify compass | always | ui-dialogs-edit-2: "compass fields" |
| Field | X (cm): | starts as: -100 | Modify compass | always | ui-dialogs-edit-2: "compass fields" |
| Field | Y (cm): | starts as: 50 | Modify compass | always | ui-dialogs-edit-2: "compass fields" |
| Field | Diameter (cm): | starts as: 100 | Modify compass | always | ui-dialogs-edit-2: "compass fields" |
| Check box | Visible in plan | starts as: checked | Modify compass | always | ui-dialogs-edit-2: "compass fields" |
| Section | Geographic location | groups the fields below | Modify compass | always | ui-dialogs-edit-2: "compass fields" |
| Field | Latitude (°): | starts as: 0.000 | Modify compass | always | ui-dialogs-edit-2: "compass fields" |
| Field | North direction (°): | starts as: 0 | Modify compass | always | ui-dialogs-edit-2: "compass fields"; "compass Cancel and OK" |
| Field | (north direction preview) | starts as: canvas shown | Modify compass | always | ui-dialogs-edit-2: "compass fields" |
| Field | Longitude (°): | starts as: 0.000 | Modify compass | always | ui-dialogs-edit-2: "compass fields" |
| Field | Time zone: | starts as: UTC (a list of the time zones) | Modify compass | always | ui-dialogs-edit-2: "compass fields" |
| Button | OK | applies the changes, closes | Modify compass | always | ui-dialogs-edit-2: "compass Cancel and OK" |
| Button | Cancel | closes without applying | Modify compass | always | ui-dialogs-edit-2: "compass fields"; "compass Cancel and OK" |

### Text (label): "Modify text"

Reached by: a label drawn in the plan: double-click it. Tests: ui-dialogs-edit-2: "text fields"; "text Cancel and OK" (the field changed: "Text:").

| Control | Label (en-US) | What it does | Reached by | Enabled when | Test |
|---|---|---|---|---|---|
| Section | Text and style | groups the fields below | Modify text | always | ui-dialogs-edit-2: "text fields" |
| Field | Text: | starts as: Kitchen (a text area) | Modify text | always | ui-dialogs-edit-2: "text fields"; "text Cancel and OK" |
| Choice | Left | starts as: radio, unchecked | Modify text | always | ui-dialogs-edit-2: "text fields" |
| Choice | Center | starts as: radio, checked | Modify text | always | ui-dialogs-edit-2: "text fields" |
| Choice | Right | starts as: radio, unchecked | Modify text | always | ui-dialogs-edit-2: "text fields" |
| Field | Font: | starts as: System default (a list of fonts) | Modify text | always | ui-dialogs-edit-2: "text fields" |
| Field | Size (cm): | starts as: 18 | Modify text | always | ui-dialogs-edit-2: "text fields" |
| Button | Color: | starts as: button | Modify text | always | ui-dialogs-edit-2: "text fields" |
| Section | 3D rendering | groups the fields below | Modify text | always | ui-dialogs-edit-2: "text fields" |
| Check box | Visible in 3D view | starts as: unchecked | Modify text | always | ui-dialogs-edit-2: "text fields" |
| Choice | Horizontal | starts as: radio, unchecked | Modify text | always | ui-dialogs-edit-2: "text fields" |
| Choice | Vertical | starts as: radio, unchecked | Modify text | always | ui-dialogs-edit-2: "text fields" |
| Field | Elevation (cm): | starts as: 0 | Modify text | always | ui-dialogs-edit-2: "text fields" |
| Button | OK | applies the changes, closes | Modify text | always | ui-dialogs-edit-2: "text Cancel and OK" |
| Button | Cancel | closes without applying | Modify text | always | ui-dialogs-edit-2: "text fields"; "text Cancel and OK" |

### Polyline: "Modify polylines"

Reached by: a polyline drawn in the plan: double-click it. Tests: ui-dialogs-edit-2: "polyline fields"; "polyline Cancel and OK" (the field changed: "Thickness (cm):").

| Control | Label (en-US) | What it does | Reached by | Enabled when | Test |
|---|---|---|---|---|---|
| Field | Thickness (cm): | starts as: 1 | Modify polylines | always | ui-dialogs-edit-2: "polyline fields"; "polyline Cancel and OK" |
| Button | Arrows: | starts as: button (a choice of arrow styles) | Modify polylines | always | ui-dialogs-edit-2: "polyline fields" |
| Button | Join style: | starts as: button (a choice of join styles) | Modify polylines | always | ui-dialogs-edit-2: "polyline fields" |
| Button | Dash style: | starts as: button (a choice of dash styles) | Modify polylines | always | ui-dialogs-edit-2: "polyline fields" |
| Field | Dash offset (%): | starts as: 0 | Modify polylines | always | ui-dialogs-edit-2: "polyline fields" |
| Button | Color: | starts as: button | Modify polylines | always | ui-dialogs-edit-2: "polyline fields" |
| Check box | Visible in 3D view | starts as: unchecked | Modify polylines | always | ui-dialogs-edit-2: "polyline fields" |
| Button | OK | applies the changes, closes | Modify polylines | always | ui-dialogs-edit-2: "polyline Cancel and OK" |
| Button | Cancel | closes without applying | Modify polylines | always | ui-dialogs-edit-2: "polyline fields"; "polyline Cancel and OK" |

### Dimension: "Modify dimensions"

Reached by: a dimension line drawn in the plan: double-click it. Tests: ui-dialogs-edit-3: "dimension fields"; "dimension Cancel and OK" (the field changed: "Extension lines (cm):").

| Control | Label (en-US) | What it does | Reached by | Enabled when | Test |
|---|---|---|---|---|---|
| Section | Start point | groups the fields below | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Field | X (cm): | starts as: 0 | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Field | Y (cm): | starts as: 400 | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Field | Elevation (cm): | starts as: 0 | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Section | End point | groups the fields below | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Field | X (cm): (occurrence 2) | starts as: 400 | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Field | Y (cm): (occurrence 2) | starts as: 400 | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Field | Distance between end points (cm): | starts as: 400 | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Field | Extension lines (cm): | starts as: 50 | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields"; "dimension Cancel and OK" |
| Choice | Plan dimension | starts as: radio, checked | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Choice | Elevation dimension | starts as: radio, unchecked | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Section | Style | groups the fields below | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Field | Font size (cm): | starts as: 18 | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Button | Color: | starts as: button | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Section | 3D rendering | groups the fields below | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Check box | Visible in 3D view | starts as: unchecked | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Choice | Label orientation: Horizontal | starts as: radio, checked | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Choice | Vertical | starts as: radio, unchecked | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields" |
| Button | OK | applies the changes, closes | Modify dimensions | always | ui-dialogs-edit-3: "dimension Cancel and OK" |
| Button | Cancel | closes without applying | Modify dimensions | always | ui-dialogs-edit-3: "dimension fields"; "dimension Cancel and OK" |

### Level: "Modify level"

Reached by: the plan menu "Modify selected level..." once a level exists ("Add level" first). Tests: ui-dialogs-edit-3: "level fields"; "level Cancel and OK" (the field changed: "Name:").

| Control | Label (en-US) | What it does | Reached by | Enabled when | Test |
|---|---|---|---|---|---|
| Check box | Viewable | starts as: checked | Modify level | always | ui-dialogs-edit-3: "level fields" |
| Field | Name: | starts as: Level 1 | Modify level | always | ui-dialogs-edit-3: "level fields"; "level Cancel and OK" |
| Field | Elevation (cm): | starts as: 262 | Modify level | always | ui-dialogs-edit-3: "level fields" |
| Field | Floor thickness (cm): | starts as: 12 | Modify level | always | ui-dialogs-edit-3: "level fields" |
| Field | Height (cm): | starts as: 250 | Modify level | always | ui-dialogs-edit-3: "level fields" |
| Section | Levels summary (the edited level is selected): | groups the fields below | Modify level | always | ui-dialogs-edit-3: "level fields" |
| Field | (levels table) | starts as: columns Name, Elevation, Floor thickness, Height; rows Level 1 / 262 / 12 / 250 and Level 0 / 0 / (empty) / 250 | Modify level | always | ui-dialogs-edit-3: "level fields" |
| Button | (move level up) | starts as: button, no text (named increase-elevation-index-button) | Modify level | always | ui-dialogs-edit-3: "level fields" |
| Button | (move level down) | starts as: button, no text (named decrease-elevation-index-button) | Modify level | always | ui-dialogs-edit-3: "level fields" |
| Button | OK | applies the changes, closes | Modify level | always | ui-dialogs-edit-3: "level Cancel and OK" |
| Button | Cancel | closes without applying | Modify level | always | ui-dialogs-edit-3: "level fields"; "level Cancel and OK" |

Notes:
- A number field has "+" and "-" step buttons beside it (the tests assert them for the wall thickness, the compass diameter and the level elevation).
- A double-click in the plan opens the dialog of the item selected under the pointer: with the room selected, a double-click on the Bed opens the room's dialog (the selected item wins), so the furniture test uses the Bed's row in the furniture list.
- The furniture dialog's "Price:" and "Sales tax %:" exist but are hidden; "Modify openings..." is hidden for a piece that is not a door or window. The tests assert they are hidden (a restyle must not start showing them).

## Defects found

None so far.
