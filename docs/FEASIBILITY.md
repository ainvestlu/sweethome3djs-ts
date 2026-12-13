# Feasibility: where each change lives, size of the code, questions for a demo

Input for Step 2 (securing, logins, typed JS) and Step 3 (the user's workflow habits). Measured on 2026-11-20 from the repo root; the code figures below were remeasured on 2026-12-13 (libraries wave, plan 1 closed; the file counts again after the page-code wave, plan 1, Task 4).

## Where each kind of change lives

| Change | Files | Needs a rebuild? |
|---|---|---|
| Toolbar, menus, shortcuts | `sh3djs/src/HomePane.js` (2881 lines), `sh3djs/src/SweetHome3DJSApplication.js` (934), markup in `dev/index.html` | yes for the JS files, which `bin/build` bundles into `dist/lib/sweethome3d.min.js`; only the markup in `dev/index.html` needs no rebuild (restart `bin/dev-serve`, which copies `dev/` at start) |
| Dialogs (modify furniture, room, wall, preferences) | `sh3djs/src/JSViewFactory.js` (5097) | yes, `bin/build` |
| Furniture catalogue content | `sh3djs/resources/DefaultFurnitureCatalog.json` (committed source, 100 items); loader `sh3djs/src/DefaultFurnitureCatalog.js` (1167) | yes |
| Catalogue list and search UI | `sh3djs/src/FurnitureCatalogListPanel.js` (523) | yes |
| Snapping, magnetism, placement, wall drawing | `sh3djs/src/core/viewcontroller/PlanController.ts` (14942 lines, TypeScript) | yes, `bin/build` |
| 2D plan drawing | `sh3djs/src/PlanComponent.js` (6766) | yes |
| 3D view | `sh3djs/src/HomeComponent3D.js` (2956), `sh3djs/src/scene3d.js` (1737), `Wall3D.js`, `Room3D.js`, `HomePieceOfFurniture3D.js` | yes |
| Save, open, list, delete | `sh3djs/src/HomeRecorder.js`, `DirectHomeRecorder.js`, `IncrementalHomeRecorder.js` | yes, `bin/build` |
| The server scripts that store homes | `dev/*.php` (upstream's, to be replaced in Step 2) | no rebuild: `bin/dev-serve` copies `dev/` at start, so restart it |

The model, controllers and IO are TypeScript (`sh3djs/src/core/{model,viewcontroller,io}`, converted once from the Java core), compiled by
`tsc` at each build; the views are hand-written JS in `sh3djs/src`. A behaviour change in snapping or in a dialog's
logic is a TypeScript edit, still followed by `bin/build` (a few seconds); a change to how something looks or is wired is a JS edit.

## Rebuild time

`bin/build`: about 4 s on this machine (tsc and esbuild from `npm ci`; nothing is downloaded), output byte-reproducible
(`bin/check-build`). Edit-build-reload is fast enough for interactive work (`docs/INSTALL.md`), but `bin/dev-serve` copies `dist/` and `dev/` only at start: after a build, restart it (`--keep` keeps the saved homes) or it keeps serving the old code.

## Measured code, for the Step 2 study

| Measure | Value | Command |
|---|---|---|
| Hand-written JS, `sh3djs/src/*.js` | 42 files, 55 574 lines | `ls sh3djs/src/*.js \| wc -l; wc -l sh3djs/src/*.js \| tail -1` |
| Largest: PlanComponent, JSViewFactory, core.js, HomeComponent3D, HomePane, toolkit, UserPreferences, Triangulator | 6766, 5097, 3966, 2956, 2881, 2455, 2167, 2054 | `wc -l sh3djs/src/*.js \| sort -rn \| head` |
| TypeScript core `sh3djs/src/core/**/*.ts` (186 core files, 76 of them our own libraries in `lib/`, + 1 declaration file in `types/`; measured 2026-12-13) | 72 345 lines; compiled by tsc into one build intermediate that is not kept (minified `dist/lib/sweethome3d.min.js`: 2 103 862 bytes) | `find sh3djs/src/core -name '*.ts' \| xargs wc -l \| tail -1` |
| `innerHTML` in `sh3djs/src` | 67 uses in 11 files (measured 2026-12-13; `viewHome.js` and `viewModel.js` are deleted); 0 in the compiled core | `grep -F -o innerHTML sh3djs/src/*.js \| wc -l`; `grep -c innerHTML sh3djs/src/*.js` |
| `outerHTML`, `insertAdjacentHTML`, `document.write` | 0 in src, 0 in the compiled core | same with `grep -F -o` |
| `eval(`, `new Function` | 0 in src, 0 in the compiled core | same |
| Inline scripts in `dev/index.html` | 0 (the bootstrap is `dev/main.js`, which reads the JSON configuration of `index.html`); 7 `<script>` elements: the 5 bundles, the JSON configuration and `main.js` | `grep -n "<script" dev/index.html` |
| Inline event handlers (`onclick=` ...) in `dev/index.html` | 0 | `grep -n -i -E ' on[a-z]+=' dev/index.html` |
| Inline `style="..."` attributes in `dev/index.html` | 0 (`dev/editor.css` holds the rules; matters for a strict CSP) | `grep -c 'style="' dev/index.html` |
| `.onxxx = ` property handlers in src | a handful (JSViewFactory 2, URLContent, UserPreferences 1 each): not inline, but listed for the typing pass | `grep -c -E "\.on(click\|load\|change\|mouse[a-z]*\|key[a-z]*)\s*=" sh3djs/src/*.js` |

Reading for Step 2:
- The typing and CSP rules (no `innerHTML`, no inline script) need work on 67 uses (the inline script is gone). The `innerHTML` uses are the real cost; the compiled core has none.
- The core is now TypeScript source (`sh3djs/src/core/`, non-strict, target ES5). JSweet wrote it for TypeScript 3.7; since 2026-11-22
  it builds with TypeScript 5.9.3 (`docs/FORK.md`, "TypeScript 5.9.3"). `tsc --strict --noEmit` on it reports 9 409 errors (5.9.3, 2026-11-22).
- `tsc` strict plus JSDoc on 55 574 hand-written lines in 42 files (plus one converted file) is a large step; start with the files we will change (`HomePane`, `JSViewFactory`,
  `SweetHome3DJSApplication`, the recorders).

## Questions for a workflow demo

Plain language, for a session where the user shows their current workflow on a real project:

1. How do you start a plan: draw the room first, or place the furniture and let the room follow? How do you enter the walls: typing lengths, or clicking?
2. How should the furniture catalogue be organised and searched? How many different items do you really use in a week?
3. How do you set the size of a piece: typing numbers, or dragging handles?
4. Which pieces should the editor place or adjust for you automatically, and which should stay fully manual?
5. Which behaviours of the editor should be configurable?
6. How do you place and align pieces: snap to wall, snap to the neighbour, distance from the corner? What annoys you in Sweet Home 3D's snapping when you try it?
7. Which views do you need: plan, 3D, others? Do you need dimensions generated automatically?
8. What does the output have to be: a printed plan, a PDF, an export for another tool?
9. Which keyboard shortcuts and mouse gestures do you use all the time, so your hands do not have to relearn them?
10. Which 3D view matters most to you: realistic images, or simply a clear plan? Do you need the finishes (colour, material) shown on the pieces?
11. Do you work on several versions of one plan, and how do you keep, compare and reopen them?
