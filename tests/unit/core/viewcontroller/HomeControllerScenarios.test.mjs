// The scenarios of tests/unit/fixtures/home-controller/scenarios.txt, played on the core's HomeController and compared, line by line, with what OpenJDK 21
// printed for the bb90e71 HomeController (viewcontroller wave, plan 3, Task 7). tests/unit/support/hc-scenarios.mjs describes the commands and the lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore } from '../../support/core.mjs';
import { testPreferences } from '../../support/controller-doubles.mjs';
import { playScenario, readScenarios } from '../../support/hc-scenarios.mjs';
import { javaSection, withoutRuntimeNpeMessages, withUndoExceptions } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });

// the scenarios whose NullPointerException the core throws itself, with Java's message: compared whole
const exactMessages = new Set([
  'newHome without an application fails on the missing application',
  'exit without an application',
  'drop with a level without an application fails',
  'exit stops on a home that is null',
  'exit asks first and stops on a null home when none is modified',
  'drop with a level and no elevation of a piece fails unboxing the elevation',
  'drop with a level of a list that is not a piece fails the cast whatever follows',
  'paste style without a clipboard item fails at the first item',
  'paste to group without a clipboard fails at the furniture of the clipboard',
  'hiding or showing a background image of a home that has none fails reading its image',
]);
const scenarios = readScenarios(fs.readFileSync(new URL('../../fixtures/home-controller/scenarios.txt', import.meta.url), 'utf8'));
for (const { name, commands } of scenarios) {
  test(`${name} (printed by OpenJDK 21)`, () => {
    const core = withUndoExceptions(playScenario(page, commands, () => testPreferences(page)))
      .map((line) => line.replace(/^X (IllegalArgumentException|IllegalStateException): /, 'X java.lang.$1: '));
    if (exactMessages.has(name)) {
      assert.deepEqual(core, javaSection(name, 'home-controller'));
    } else {
      assert.deepEqual(...withoutRuntimeNpeMessages(core, javaSection(name, 'home-controller')));
    }
  });
}

// The divergences: scenarios whose Java lines the core cannot print, because of code that is not HomeController's (docs/REFACTOR.md, V3-T7-3 and V3-T7-4, carried).
// java-divergences.txt is what OpenJDK 21 prints for divergences.txt; the core's lines are the same but for the ones each scenario names, which are asserted here so that
// neither side can move unnoticed.
const divergences = readScenarios(fs.readFileSync(new URL('../../fixtures/home-controller/divergences.txt', import.meta.url), 'utf8'));
const javaDivergences = fs.readFileSync(new URL('../../fixtures/home-controller/java-divergences.txt', import.meta.url), 'utf8').split('\n');
const javaDivergence = (title) => {
  const start = javaDivergences.indexOf(`@ ${title}`);
  const end = javaDivergences.findIndex((line, i) => i > start && line.startsWith('@ '));
  return javaDivergences.slice(start + 1, end < 0 ? undefined : end).filter((line) => line !== '');
};
const DIVERGENCES = {
  // LengthUnit.getMagnetizedMeterLength is `Math.round(length / precision) * precision` with doubles in LengthUnit.js (page code, line 165), where Java's is a float product
  // (LengthUnit.java:1038): 303 * 0.1f is 30.300001f, 303 * 0.1 rounds to the float 30.3
  "magnetism rounds the height of a new piece with Java's floats": (java) => java.map((line) => line.replace('h=30.300001', 'h=30.3')),
  // PlanController's size-in-plan listener scales the depth and the height in plan of a resized piece by `scale * piece.getDepthInPlan()` (PlanController.java:2537-2538),
  // floats, where PlanController.ts (plan 4's file) multiplies doubles: the door of 200.3 resized from 90.04 to 90 is 200.21103 high in plan for Java, 200.21101 for the core
  'a door resized in a group scales its size in plan with Java\'s floats': (java) => java.map((line) => line.replace('R 200.21103', 'R 200.21101')
    .replace('R 10.01555', 'R 10.015549').replace('h=200.21103', 'h=200.21101')),
};
for (const { name, commands } of divergences) {
  test(`the divergence "${name}": the core prints Java's lines but the ones it names (printed by OpenJDK 21)`, () => {
    const core = withUndoExceptions(playScenario(page, commands, () => testPreferences(page)));
    const java = javaDivergence(name);
    assert.notDeepEqual(core, java);
    assert.deepEqual(core, DIVERGENCES[name](java));
  });
}

// The sweeps (random states and drops, seeded in scratch; sweeps.txt is their data): java-sweeps.txt is what OpenJDK 21 prints for sweeps.txt, compared line by line.
const sweepLines = fs.readFileSync(new URL('../../fixtures/home-controller/java-sweeps.txt', import.meta.url), 'utf8').split('\n');
const javaSweep = (title) => {
  const start = sweepLines.indexOf(`@ ${title}`);
  const end = sweepLines.findIndex((line, i) => i > start && line.startsWith('@ '));
  return sweepLines.slice(start + 1, end < 0 ? undefined : end).filter((line) => line !== '');
};
for (const { name, commands } of readScenarios(fs.readFileSync(new URL('../../fixtures/home-controller/sweeps.txt', import.meta.url), 'utf8'))) {
  test(`${name} (printed by OpenJDK 21)`, () => {
    assert.deepEqual(withUndoExceptions(playScenario(page, commands, () => testPreferences(page))), javaSweep(name));
  });
}
