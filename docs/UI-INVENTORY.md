# Interface inventory

Every control of the editor page, grouped by place, with the test that reaches it. It records today's page (en-US texts), taken from
`sh3djs/src/HomePane.js` and the running page (`bin/dev-serve`); the design is `docs/superpowers/specs/2026-12-22-ui-inventory-design.md`.
A control is found by what the user sees (tooltip, role, label, header text, placeholder); the few class names and ids the tests need
are read only in `tests/e2e/support/ui.ts`. A change to a row here is a change to the page: the restyle keeps every row.

## Toolbar

Tests: `tests/e2e/ui-toolbar.spec.ts` ("toolbar order and tooltips", "toolbar states with nothing selected", "... with a wall selected",
"... with a room selected", "... with a piece selected", "undo after an edit"). The toolbar is `#home-pane-toolbar`: buttons in 12 groups
(a separator between two groups). The selection is made on a home holding one wall, one room and one piece (a Bed); "enabled" and
"disabled" are the buttons' state with that selection. An empty clipboard and no history: Undo, Redo and Paste are disabled in all four.

| # | Group | Tooltip | Nothing | Wall | Room | Piece | Test |
|---|---|---|---|---|---|---|---|
| 1 | 1 | Create a new home | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 2 | 1 | Open a home | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 3 | 1 | Save home | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 4 | 1 | Save home in a different file | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 5 | 2 | Open a home file from this computer (.sh3d, .sh3x) | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 6 | 2 | Download the home as a .sh3d file with all its contents | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 7 | 2 | Import texture | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 8 | 2 | Import furniture | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 9 | 2 | Export to CSV format | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 10 | 3 | View from a top point of view | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 11 | 3 | View from a human observer point of view | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 12 | 4 | Can't Undo | disabled | disabled | disabled | disabled | "toolbar order and tooltips", "toolbar states with ..." |
| 13 | 4 | Can't Redo | disabled | disabled | disabled | disabled | "toolbar order and tooltips", "toolbar states with ..." |
| 14 | 5 | Delete selected furniture and walls | disabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 15 | 5 | Cut | disabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 16 | 5 | Copy | disabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 17 | 5 | Paste | disabled | disabled | disabled | disabled | "toolbar order and tooltips", "toolbar states with ..." |
| 18 | 6 | Add catalog selected furniture to home | disabled | disabled | disabled | disabled | "toolbar order and tooltips", "toolbar states with ..." |
| 19 | 7 | Select objects in plan | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 20 | 7 | Pan in plan | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 21 | 7 | Create walls | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 22 | 7 | Create rooms | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 23 | 7 | Create polylines | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 24 | 7 | Create dimensions | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 25 | 7 | Add texts | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 26 | 8 | Disable magnetism | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 27 | 8 | Lock base plan | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 28 | 8 | Flip horizontally selected objects | disabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 29 | 8 | Flip vertically selected objects | disabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 30 | 9 | Increase the size of selected texts | disabled | disabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 31 | 9 | Decrease the size of selected texts | disabled | disabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 32 | 9 | Toggle bold style in selected texts | disabled | disabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 33 | 9 | Toggle italic style in selected texts | disabled | disabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 34 | 10 | Zoom in | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 35 | 10 | Zoom out | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 36 | 11 | Display information about Sweet Home 3D | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |
| 37 | 12 | Edit preferences | enabled | enabled | enabled | enabled | "toolbar order and tooltips", "toolbar states with ..." |

Notes:
- Undo's tooltip is "Undo Cut" after a Cut (Redo "Redo Cut" after the Undo), "Can't Undo" and "Can't Redo" otherwise; the test matches the prefix.
- A piece selected enables the text-size and style buttons too (they act on the piece's name text).
- Paste stays disabled until something is cut or copied; "Add catalog selected furniture to home" needs a piece selected in the catalogue.
- "Show application menu" (`#application-menu-toolbar`) is not shown at desktop widths; it belongs to the menus (Task 2).
- The Undo of a Cut brings the home back to unmodified.

## Panes

Test: "panes are present" (`ui-toolbar.spec.ts`).

| Pane | Control | How it is found | Test |
|---|---|---|---|
| Catalogue | category selector (first option "All") | the select with option "All" | "panes are present" |
| Catalogue | search field | placeholder "Search" | "panes are present" (typing "Bed" keeps Bed and hides Bath; clearing brings Bath back) |
| Catalogue | category header ("Bathroom", ...) | text | "panes are present" |
| Catalogue | a piece (Bath, Bed, ...) | its name | "panes are present" |
| Furniture list | column headers Name, Width, Depth, Height, Visible | header text | "panes are present" |
| Furniture list | a row once a piece is in the home | the piece's name | "panes are present" |
| Plan | drawing canvas | the plan's canvas | "panes are present" |
| Plan | level selector | none: shown only when the home has levels (not tested here) | |
| Plan | rulers | none in this page | |
| 3D view | drawing canvas | the 3D view's canvas | "panes are present" |

## Lighting bar

Test: "lighting bar controls" (`ui-toolbar.spec.ts`).

| Control | How it is found | Test |
|---|---|---|
| Time slider | slider "Time of day" | "lighting bar controls" |
| Date slider | slider "Date" | "lighting bar controls" |
| Place button (shows the place, "0.00° N 0.00° E") | button "Location..." | opens the place panel; Escape closes it |
| Place panel fields: Latitude, Longitude, Time zone | labels | each visible once the panel is open |
| Light settings button (gear) | button "Light settings" | opens the gear menu; Escape closes it |

The gear menu's entries, in order (groups, then their options; Quality, Tone mapping and Sky are radio groups, the vegetation group
adds a checkbox and a button): Quality (Auto, Low, Medium, High), Tone mapping (Neutral, ACES), Sky (Realistic sky, Plain colour),
Vegetation (None, Sparse, Normal, Dense, Trees and bushes, New layout).

## Defects found

None so far.
