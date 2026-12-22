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
| 12 | 4 | Can't Undo | disabled | disabled | disabled | disabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 13 | 4 | Can't Redo | disabled | disabled | disabled | disabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 14 | 5 | Delete selected furniture and walls | disabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
| 15 | 5 | Cut | disabled | enabled | enabled | enabled | "toolbar order and tooltips"; "toolbar states with nothing selected"; "toolbar states with a wall selected"; "toolbar states with a room selected"; "toolbar states with a piece selected" |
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
| Catalogue | category selector (options "All", "Bathroom", ...) | the select `#furniture-category-select` (an option "All" is checked) | "panes are present" |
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

## Defects found

None so far.
