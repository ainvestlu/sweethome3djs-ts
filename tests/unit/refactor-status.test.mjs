// Unit tests of bin/lib/refactor-status.mjs without --file: the stage table of the core files the three stages take (the model
// files of sh3djs/src/core/model/ and, ruling P5-B of the io wave, the io files of sh3djs/src/core/io/), from a coverage record and
// the strict list (docs/TESTING.md, "Refactoring a class: the three stages"). The record is hand-made, in the shape of
// tests/unit/core/coverage.json; the strict list is given as its paths.
import test from 'node:test';
import assert from 'node:assert/strict';
import { statusLines, STAGED_DIRECTORIES } from '../../bin/lib/refactor-status.mjs';

/** A record entry: covered/total per metric, the set-aside branches of one kind, the emitted branches and the leftovers. */
function entry({ lines = [10, 10], branches = [4, 4], functions = [2, 2], dispatch = 0, superReturn = 0, lazyStatic = 0 } = {}) {
  return {
    lines: { covered: lines[0], total: lines[1] },
    branches: { covered: branches[0], total: branches[1] },
    functions: { covered: functions[0], total: functions[1] },
    setAside: { branches: { fieldDefault: 0, dispatch, lazyStatic: 0, overloadThrow: 0 }, lines: 0, functions: 0 },
    emitted: { superReturn, namespaceMerge: 0 },
    leftovers: { dispatchChain: 0, lazyStatic, fieldDefault: 0 },
  };
}

test('refactor-status stages the model, io, viewcontroller and page files, each directory in its own table and summary line (P5-B)', () => {
  const record = {
    'sh3djs/src/core/model/Wall.ts': entry({ branches: [3, 4], superReturn: 1 }), // 100 % apart from emitted
    'sh3djs/src/core/model/Room.ts': entry({ branches: [3, 4], dispatch: 1 }), // stage 1: one branch set aside
    'sh3djs/src/core/model/Sub/Nested.ts': entry(), // not a file of the directory itself
    'sh3djs/src/core/io/XMLWriter.ts': entry({ lines: [9, 10] }), // stage 0
    'sh3djs/src/core/io/HomeXMLHandler.ts': entry({ lazyStatic: 1 }), // stage 1: a leftover still in the source
    'sh3djs/src/core/io/ObjectXMLExporter.ts': entry(), // stage 2, not on the strict list
    'sh3djs/src/core/viewcontroller/PlanController.ts': entry({ lines: [1, 10] }), // stage 0, on the strict list: stage 0 stays 0
    'sh3djs/src/core/viewcontroller/Controller.ts': entry({ branches: [2, 4], dispatch: 2 }), // stage 1
    'sh3djs/src/core/viewcontroller/sub/Deep.ts': entry(), // not a file of the directory itself
    'sh3djs/src/core.js': entry(), // a script, not a .ts file
    'sh3djs/src/ShapeTools.ts': entry({ branches: [2, 4], dispatch: 2 }), // a page file: stage 1
    'sh3djs/src/Other.ts': entry(), // a page file: stage 2, on the strict list: stage 3
    'sh3djs/src/view/Deep.ts': entry(), // a page file in a subfolder is in the page table too (M-11)
    'sh3djs/src/bridges/Errors.ts': entry(), // a file of the bridges project: its own table, not the page's (P3-T2)
  };
  const strict = ['sh3djs/src/core/model/Wall.ts', 'sh3djs/src/core/viewcontroller/PlanController.ts', 'sh3djs/src/Other.ts', 'sh3djs/src/view/Deep.ts', 'sh3djs/src/bridges/Errors.ts'];
  assert.deepEqual(STAGED_DIRECTORIES, [['sh3djs/src/core/model/', 'model'], ['sh3djs/src/core/io/', 'io'],
    ['sh3djs/src/core/viewcontroller/', 'viewcontroller'], ['sh3djs/src/bridges/', 'bridges'], ['sh3djs/src/', 'page']]);
  const header = (width) => `${'file'.padEnd(width)}  stage  ${'lines'.padEnd(18)}${'branches'.padEnd(18)}${'functions'.padEnd(18)}`
    + 'emitted  leftovers  (covered/total +set aside)';
  assert.deepEqual(statusLines(record, strict), [
    header(7),
    'Wall.ts  3      10/10 +0          3/4 +0            2/2 +0            1        0',
    'Room.ts  1      10/10 +0          3/4 +1            2/2 +0            0        0',
    '2 model files: stage 0 0, stage 1 1, stage 2 0, stage 3 1; set-aside branches: fieldDefault 0, dispatch 1, lazyStatic 0, '
      + 'overloadThrow 0; emitted branches: superReturn 1, namespaceMerge 0; leftovers in the source: dispatchChain 0, lazyStatic 0, '
      + 'fieldDefault 0',
    '',
    header(20),
    'XMLWriter.ts          0      9/10 +0           4/4 +0            2/2 +0            0        0',
    'HomeXMLHandler.ts     1      10/10 +0          4/4 +0            2/2 +0            0        1',
    'ObjectXMLExporter.ts  2      10/10 +0          4/4 +0            2/2 +0            0        0',
    '3 io files: stage 0 1, stage 1 1, stage 2 1, stage 3 0; set-aside branches: fieldDefault 0, dispatch 0, lazyStatic 0, '
      + 'overloadThrow 0; emitted branches: superReturn 0, namespaceMerge 0; leftovers in the source: dispatchChain 0, lazyStatic 1, '
      + 'fieldDefault 0',
    '',
    header(17),
    'PlanController.ts  0      1/10 +0           4/4 +0            2/2 +0            0        0',
    'Controller.ts      1      10/10 +0          2/4 +2            2/2 +0            0        0',
    '2 viewcontroller files: stage 0 1, stage 1 1, stage 2 0, stage 3 0; set-aside branches: fieldDefault 0, dispatch 2, lazyStatic 0, '
      + 'overloadThrow 0; emitted branches: superReturn 0, namespaceMerge 0; leftovers in the source: dispatchChain 0, lazyStatic 0, '
      + 'fieldDefault 0',
    '',
    header(9),
    'Errors.ts  3      10/10 +0          4/4 +0            2/2 +0            0        0',
    '1 bridges files: stage 0 0, stage 1 0, stage 2 0, stage 3 1; set-aside branches: fieldDefault 0, dispatch 0, lazyStatic 0, '
      + 'overloadThrow 0; emitted branches: superReturn 0, namespaceMerge 0; leftovers in the source: dispatchChain 0, lazyStatic 0, '
      + 'fieldDefault 0',
    '',
    header(13),
    'ShapeTools.ts  1      10/10 +0          2/4 +2            2/2 +0            0        0',
    'Other.ts       3      10/10 +0          4/4 +0            2/2 +0            0        0',
    'view/Deep.ts   3      10/10 +0          4/4 +0            2/2 +0            0        0',
    '3 page files: stage 0 0, stage 1 1, stage 2 0, stage 3 2; set-aside branches: fieldDefault 0, dispatch 2, lazyStatic 0, '
      + 'overloadThrow 0; emitted branches: superReturn 0, namespaceMerge 0; leftovers in the source: dispatchChain 0, lazyStatic 0, '
      + 'fieldDefault 0',
  ]);
});

test('refactor-status prints a directory without a file in the record as an empty table with its summary line', () => {
  const lines = statusLines({ 'sh3djs/src/core/model/A.ts': entry() }, []);
  assert.deepEqual(lines.slice(-11, -9), ['file  stage  lines             branches          functions         emitted  leftovers  (covered/total +set aside)',
    '0 io files: stage 0 0, stage 1 0, stage 2 0, stage 3 0; set-aside branches: fieldDefault 0, dispatch 0, lazyStatic 0, '
      + 'overloadThrow 0; emitted branches: superReturn 0, namespaceMerge 0; leftovers in the source: dispatchChain 0, lazyStatic 0, '
      + 'fieldDefault 0']);
});
