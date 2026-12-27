# Page-code wave, plan 7: the last five page files

**Goal.** `PlanComponent.js`, `HomeComponent3D.js`, `HomePane.js`, `JSViewFactory.js` and `SweetHome3DJSApplication.js` (19,687 lines) become strict TypeScript in `sh3djs/src/ui/`, and
`APPLICATION_SOURCES` is empty. The scope and its order are "Plan 7 scope (in order)" of `2026-12-24-page-code-wave-plan-6.md`; this file adds only how it is run and where it stands.

**Rules for every part.**
- The behaviour is the base's, byte for byte in the pictures (`plan-pixels.spec.ts`, `scene-pixels.spec.ts`). A fix is a numbered defect (the next is 870) with a test seen failing first.
- What can be computed without the page goes to a logic half (`...Model.ts`, `...Geometry.ts`), at 100 % coverage and checked against the Java class of the same name.
- No `any`, no directive, no cast that only silences the checker, no `innerHTML` in a converted member.
- A class converted in parts: ruling 1 of the scope (the `interface X` merge, gone at the last part).
- A part is done when `npm test`, its e2e specs and both picture specs pass; a file is done when `bin/check-build --write-record` passes too.

## Steps

- [x] 1. The pre-flight: `plan-pixels.spec.ts`, 16 pictures recorded at `edcffadb`, compared byte for byte in a second run (15 s).
- [ ] 2. `PlanComponent` in six parts; items 74, 106, 116.
- [ ] 3. `HomeComponent3D` in two parts; items 83, 107, 109, 117.
- [ ] 4. `HomePane` in three parts; the native dialogs of `showError`, `showMessage`, `showStoreCameraDialog` replaced (P6-D).
- [ ] 5. `JSViewFactory`, one file per view; items 15, 33, 40.
- [ ] 6. The application's rest and `EditorBootstrap.ts`; `alwaysStrict` on.
- [ ] 7. The close: the policy narrowed, the documents, the whole wave reviewed, a new import into the host.
