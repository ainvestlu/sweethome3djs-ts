# The 3D drawing on Three.js: `HTMLCanvas3D.js` replaced

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The editor's three 3D canvases (the home's 3D view, the model preview of the furniture dialog, the top-view icons of the plan) are drawn
by Three.js on WebGL 2, through a strict TypeScript `HTMLCanvas3D` with the same public methods, and `sh3djs/src/HTMLCanvas3D.js` is deleted.

**Architecture:** The scene graph (`scene3d.ts`), the builders and the loaders do not change. Four new classes convert that graph into Three.js
objects and follow its listeners. They sit in a project of their own, `three` (`sh3djs/tsconfig.three.json`), compiled into
`sweethome3d.min.js` after the view project. Three.js itself is one more page script, `lib/three.min.js`, which esbuild bundles from an entry
file that names the classes used, as the one global `Three`.

**Tech Stack:** `three` 0.187.0 (MIT) and `@types/three` 0.187.0, both exact devDependencies; TypeScript 5.9.3, esbuild 0.25.12, node:test, c8 12.0.0,
Playwright 1.63.0 with the installed Chromium.

**Spec:** `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`, section 8 (every page file strict TypeScript, WebGL code exercised by the
e2e suite), and ruling P5-T9-11 of `docs/REFACTOR.md` (the owner's decision of 2026-12-17: Three.js, WebGL 2, the file replaced, not converted).

## Rulings made before the start

- **T3-A, the look stays today's.** Same lights, same colours, no shadow, no tone mapping, no colour-space conversion. New looks, textures and
  furniture come later. Cost if wrong: a later plan changes the materials in one file.
- **T3-B, Three.js's own materials, no copied shader:** `MeshLambertMaterial` without a specular colour, `MeshPhongMaterial` with one,
  `MeshBasicMaterial` when unlit, `LineBasicMaterial` for lines. Highlights differ slightly from today's (Blinn-Phong instead of Phong). A copy of
  the old shader would be thrown away by the look work. Cost if wrong: one custom material.
- **T3-C, the global keeps its name `HTMLCanvas3D`** and its public methods, so no caller changes. Cost if wrong: a rename.
- **T3-D, WebGL 2 is required.** Without it the constructor throws `"No WebGL"`, as it did without WebGL 1. Cost if wrong: an old device has no 3D view.
- **T3-E, `skipLibCheck` in the `three` project only:** the third-party declarations do not compile at the ES5 library level; our files in
  that project are still checked in full. Cost if wrong: a wrong third-party type goes unseen.
- **T3-F, defects are numbered from 845.** The rule of the last plan holds: the page is never worse than before; a difference is either a numbered
  fix, or kept as it was, or listed "For the owner" with both behaviours and a recommendation.

## Global Constraints

- Every gate of plan 5's "Global Constraints" (`docs/superpowers/plans/2026-12-15-page-code-wave-plan-5.md`) binds here, each commit passing alone:
  `npm test`, `bin/build` then `bin/check-build`, `strict-check.mjs --check`, `npm run e2e`, the coverage record and signature inventory regenerated in
  the same commit, the two name gates at 0, the carry heading once.
- New dependencies: exactly `three` 0.187.0 and `@types/three` 0.187.0, `--save-dev --save-exact`. No add-on of `three/addons`.
- `three.min.js` carries Three.js's MIT notice in its header, and `licenses/three/LICENSE` is copied into `dist/licenses/`.
- New files: `tsc --strict` clean, no `any`, on `sh3djs/strict-files.json`, 100/100/100 in the coverage record. No inline script or style; the
  Content-Security-Policy of the dev page does not change.
- Commits as AInvest, the trailer line of plan 5, never amended, never pushed by a worker. No private name, company, path or tool in a tracked file.
- Ports 8080 and 8317 are reserved; 8295 is the e2e suite's.

## Review Focus

1. A mirrored piece (a transform with a negative determinant): Three.js turns the visible side by itself, and the builders already do it. It must
   not be drawn inside out. (Task 3)
2. Several transparent surfaces one behind the other (two windows, a glass door): the far one shows through the near one from both sides. (Task 4)
3. Closing and opening homes many times: the drawing keeps no graphics memory and no listener. (Today each time leaves 1.36 MB and listeners of the
   preferences behind, carry item 108, not traced: the drawing's share goes here, the views' share waits for their own plans.) (Task 3)
4. A click on a piece seen through a window, on a piece partly outside the picture, and after a resize of the window, selects what is under the
   mouse. (Task 4)
5. The browser loses the graphics context (sleep, driver restart): the view comes back by itself. (Task 4)

## Files

| File | Holds |
|---|---|
| `sh3djs/src/three/three-entry.mjs` | the `export { ... } from 'three'` list |
| `sh3djs/src/types/three-global.d.ts` | the global `Three` and its type names |
| `sh3djs/tsconfig.three.json` | the project, references as the view project's plus `view` |
| `sh3djs/src/three/ThreeTextures.ts` | one Three.js texture per image, counted uses, loading state |
| `sh3djs/src/three/ThreeMaterials.ts` | an `Appearance3D` as a material, and its updates |
| `sh3djs/src/three/ThreeScene.ts` | the scene graph as Three.js objects, its listeners, its release |
| `sh3djs/src/three/HTMLCanvas3D.ts` | canvas, camera, drawing, images, picking |

---

### Task 1: The pictures and answers of today's drawing

Recorded before anything changes, so the new drawing is compared with facts.

**Files:** Modify `tests/e2e/scene-pixels.spec.ts`. Create `tests/e2e/scene-picking.spec.ts`, `tests/e2e/model-canvases.spec.ts`, and their fixtures under `tests/e2e/fixtures/`.

**Produces:** fixtures `scene-pixels/*.png` (new: `transparent-front`, `transparent-back`, `mirrored-transparent`, `lines-and-label`),
`scene-picking/<home>-<view>.json` (for a grid of points every 20 px: the item's kind and index, or null), `model-canvases/*.png` (the model
preview of one plain, one textured and one transparent catalogue piece; the 128 px plan icon of the same three).

- [ ] **Step 1:** Extend the built home of the pixel spec in a second home: two windows in line, a glass door, a mirrored piece with a transparent part, a selected dimension line, a label. Record its four images with `RENDER_UPDATE_SCENE_PIXELS=1`; the nine existing images do not change.
- [ ] **Step 2:** Write the picking spec: `getClosestSelectableItemAt` over the grid, in the aerial and visitor views of the built home, equal to the JSON; one real mouse click per kind (wall, room, piece, window) that checks the selection.
- [ ] **Step 3:** Write the model canvas spec: the preview through `ModelPreviewComponent`, the icon through `PlanComponent.PieceOfFurnitureModelIcon`, each compared byte for byte.
- [ ] **Step 4:** Run `npm run e2e` twice: the same result both times. All gates. Commit `tests: what the 3D drawing answers today, before it changes`.

### Task 2: Three.js in the build

**Files:** Create the entry, the declaration file, `tsconfig.three.json`, `licenses/three/LICENSE`. Modify `package.json`, `package-lock.json`, `bin/lib/core-files.mjs` (`PROJECTS`), `bin/lib/build-dist.mjs`, `bin/lib/ascii-check.mjs` if its rule applies, `dev/index.html`, and the tests that list the scripts (`core-files`, `load-order`, `class-names`, `ascii-check`).

**Interfaces — Produces:** the page global `Three`; the type namespace `ThreeTypes` (`ThreeTypes.Mesh`, ...); `PROJECTS` entry `{ name: 'three', config: 'sh3djs/tsconfig.three.json', references: [..., 'view'], script: 'sweethome3d.min.js', outFile: 'Three.js' }`.

- [ ] **Step 1:** Failing tests: `dist/lib/three.min.js` run alone in a bare context gives `Three.REVISION === '187'` and every name of the entry; its header holds the MIT notice; `dist/licenses/three/LICENSE` equals the package's; the dev page loads it before `sweethome3d.min.js`; two builds give the same bytes.
- [ ] **Step 2:** Build it: `esbuild --bundle --minify --format=iife --global-name=Three`, the global-name and load-order gates knowing the one name `Three`. The unit harness (`tests/unit/support/core.mjs`) loads the same script for a suite that asks for it.
- [ ] **Step 3:** The project compiles with its first file in Task 3; until then the config lists the declaration files only. Nothing is drawn differently: every e2e image is unchanged.
- [ ] **Step 4:** All gates. Commit `build: Three.js 0.187.0 as a page script, and the project of the new drawing`.

### Task 3: The scene graph as Three.js objects

**Files:** Create `ThreeTextures.ts`, `ThreeMaterials.ts`, `ThreeScene.ts`; tests `tests/unit/page/ThreeTextures.test.mjs`, `ThreeMaterials.test.mjs`, `ThreeScene.test.mjs` (real Three.js objects in Node; no WebGL needed).

**Interfaces — Produces:**

```ts
class ThreeTextures {
  constructor(repaint: () => void);
  acquire(image: TextureImage, transform: mat3 | undefined): ThreeTypes.Texture;
  release(texture: ThreeTypes.Texture): void;   // disposed at the last use
  isLoadingCompleted(): boolean;
  dispose(): void;
}
class ThreeMaterials {
  constructor(textures: ThreeTextures);
  create(appearance: Appearance3D, geometry: IndexedGeometryArray3D): ThreeTypes.Material;
  update(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments, propertyName: string): void;
  setAmbientLight(color: vec3): void;
  setIgnoreShininess(ignoreShininess: boolean): void;
}
class ThreeScene {
  constructor(materials: ThreeMaterials, repaint: () => void);
  readonly scene: ThreeTypes.Scene;
  readonly background: ThreeTypes.Scene;
  setRoot(root: Node3D, onprogression?: (part: string, info: string, percentage: number) => void): void;
  getNode(object: ThreeTypes.Object3D): Shape3D;
  forEachPickable(visit: (object: ThreeTypes.Mesh | ThreeTypes.LineSegments, node: Shape3D) => void): void;
  dispose(): void;                               // removes every listener it added
}
```

Expected values come from `HTMLCanvas3D.js` at the plan's base, cited by line, and from Java3D where the base is wrong.

- [ ] **Step 1: Textures.** Tests, then code: one texture per `url` (`prepareTexture`, 931-962), a clone per texture transform sharing the image; repeat wrapping, `LinearFilter` and `LinearMipmapNearestFilter`, flipped, `NoColorSpace`; an image still loading keeps `isLoadingCompleted()` false, then asks one repaint; an image with no source counts as loaded. WebGL 2 repeats a texture of any size, so the resize to a power of two goes.
- [ ] **Step 2: Materials.** Tests, then code, from this table and `drawGeometry` (1184-1360):

| Appearance | Material |
|---|---|
| triangles, normals, illumination unset or ≥ 1, all three specular parts > 0 and shininess set | `MeshPhongMaterial` |
| the same without them, or `ignoreShininess` | `MeshLambertMaterial` |
| illumination < 1, or no normals | `MeshBasicMaterial` |
| lines | `LineBasicMaterial`; a texture on a line is kept as a map |
| texture | `map`, colour white, no ambient term |
| no texture | colour = diffuse, `emissive` = material ambient × ambient light |
| transparency t > 0, or a transparent image | `transparent`, opacity 1 - t, premultiplied blending; t = 1 is not drawn |
| `visible` false | not drawn, and not pickable |

  Every property name of the base's appearance listener (589-637) updates the object in place; only a change of material class makes a new one.
- [ ] **Step 3: Sides and normals.** A test for each of `CULL_BACK`, `CULL_FRONT`, `CULL_NONE` × normal flip on/off × mirrored or not: the visible side and the lit normal are the base's (Review Focus 1). The side follows the determinant of the object's world matrix, and is set again when a transform above it changes.
- [ ] **Step 4: The graph.** Tests, then code: groups, transform groups, links (a shared group twice gives two objects and one geometry), shapes of several geometries, backgrounds (their own scene, lit by the same lights), directional and ambient lights under transforms. De-indexed buffers; generated coordinates from `planeS`/`planeT`, and x, y when a textured geometry has none; a geometry without an index gives nothing. One buffer per `IndexedGeometryArray3D`, released at its last use. World matrices are computed only for what changed.
- [ ] **Step 5: Listeners and release.** Tests: child added and removed, transform, geometry, appearance, light colour: the object changes and exactly one repaint is asked. `dispose()` leaves no listener on any node or appearance and no buffer or texture alive (Review Focus 3); the base never removed most of its listeners (`removeNodeListeners`, 902-925, looks for a property they do not have): defect 845.
- [ ] **Step 6:** All gates (nothing uses the classes yet; every image is unchanged). Commit `feat: the 3D scene graph as Three.js objects`.

### Task 4: `HTMLCanvas3D` on Three.js, and the old file deleted

**Files:** Create `sh3djs/src/three/HTMLCanvas3D.ts`, `tests/unit/page/HTMLCanvas3D.test.mjs`. Delete `sh3djs/src/HTMLCanvas3D.js`. Modify `bin/lib/build-dist.mjs`, `tests/e2e/smoke.spec.ts` (it asks for a `webgl` context), the unit suites that load the old file, and the image fixtures.

**Interfaces — Produces:** `new HTMLCanvas3D(canvasId: string | HTMLCanvasElement, offscreen?: boolean)` with every public or package method of the base: `getCanvas`, `getHTMLElement`, `getDepthBits`, `setFieldOfView`, `setFrontClipDistance`, `setBackClipDistance`, `getViewPlatformTransform`, `setViewPlatformTransform`, `updateViewportSize`, `setScene`, `getScene`, `getFramesPerSecond`, `repaint`, `getVirtualWorldToImageTransform`, `isLoadingCompleted`, `getImage`, `clear`, `setProjectionPolicy`, `setIgnoreShininess`, `getClosestShapeAt`; the statics `PARALLEL_PROJECTION` 0 and `PERSPECTIVE_PROJECTION` 1. A member no file calls is not carried over.

- [ ] **Step 1: Drawing.** Tests with a recording renderer, then code: the CSS background as clear colour, the background pass with planes 0.001 and 1 and no translation, the depth cleared, the scene with the base's two projections; the camera's matrices set directly; one frame per repaint however many are asked; `setScene` reports progress and draws after a 0 ms timer, or on `getImage` when offscreen.
- [ ] **Step 2: Picking.** `getClosestShapeAt(x, y)` draws the visible pickable objects, each in its own flat colour, into a 1 × 1 target through `camera.setViewOffset`, and reads that pixel. One draw per click, nothing kept, right after a resize too (Review Focus 4).
- [ ] **Step 3: Images, release, lost context.** `getImage` draws when needed and gives the canvas's image; `clear()` disposes everything and leaves the canvas usable by a new `HTMLCanvas3D`; after `webglcontextrestored` one repaint is asked (Review Focus 5, an e2e test with `WEBGL_lose_context`).
- [ ] **Step 4: The switch.** Delete the old file and its entry in `APPLICATION_SOURCES`. Run the e2e suite: picking answers equal Task 1's JSON, but for single grid points on an edge, listed in the report. Every image is compared with the old one: a table of the share of pixels off by more than 8 levels and by more than 32, and the cause of each area, looked at by eye. Transparent surfaces keep their order (Review Focus 2). Only then are the images recorded again.
- [ ] **Step 5:** A wrong area is fixed, not recorded. What is better than before is numbered (normals under an uneven resize, for one); what is a matter of taste is listed for the owner.
- [ ] **Step 6:** All gates. Commit `feat: the 3D view, the model preview and the plan icons are drawn by Three.js`.

### Task 5: Speed, memory, final review and documents

- [ ] **Step 1: Measure** base against new, three runs each in alternating order, with the home of P5-T9-10 (300 walls, 100 rooms, 500 pieces): open and draw, a frame in both views and its JavaScript part, moving a piece, editing a wall, a room, the walls' transparency, a pick, 50 openings and closings of a home. Nothing may be more than 10 % slower; above that, find the cause and fix it (shared materials, fewer objects per model, skipped matrix updates). The renderer used is stated with the figures.
- [ ] **Step 2: Final review** of the whole diff by two independent reviewers, A behaviour in the browser (real mouse, both versions side by side, the Review Focus) and B code and records; one fix wave; one re-review.
- [ ] **Step 3: Documents:** `docs/REFACTOR.md` ("The 3D drawing on Three.js": account, rulings, figures, the carry list: item 16 closed, item 108 measured again), `docs/FORK.md` (defects, the new script and its licence), `docs/TESTING.md`, `docs/TYPING.md`, `docs/INSTALL.md` (WebGL 2, the new script), `docs/PAGE-WAVE.md` regenerated, `CLAUDE.md`, `README.md`. Commit `docs: the 3D drawing on Three.js, done`.
