// The scenarios of tests/unit/fixtures/plan-controller/scenarios.txt, played on the core's PlanController and compared, line by line, with what OpenJDK 21
// printed for the bb90e71 PlanController (viewcontroller wave, plan 4, Task 1: the gesture harness, ruling V4-C). tests/unit/support/plan-scenarios.mjs
// describes the commands and the lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore } from '../../support/core.mjs';
import { testPreferences } from '../../support/controller-doubles.mjs';
import { playScenario, readScenarios, RESERVED_IDS } from '../../support/plan-scenarios.mjs';
import { javaSection, withoutRuntimeNpeMessages, withUndoExceptions } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'] });

// the scenarios whose exception the core throws itself, with Java's message: compared whole (the harness's own refusal; a later task lists its own)
const exactMessages = new Set(['the harness refuses an id of its own and a second use of an id']);
const scenarios = readScenarios(fs.readFileSync(new URL('../../fixtures/plan-controller/scenarios.txt', import.meta.url), 'utf8'));
for (const { name, commands } of scenarios) {
  test(`${name} (printed by OpenJDK 21)`, () => {
    const core = withUndoExceptions(playScenario(page, commands, () => testPreferences(page)))
      .map((line) => line.replace(/^X (IllegalArgumentException|IllegalStateException): /, 'X java.lang.$1: '));
    if (exactMessages.has(name)) {
      assert.deepEqual(core, javaSection(name, 'plan-controller'));
    } else {
      assert.deepEqual(...withoutRuntimeNpeMessages(core, javaSection(name, 'plan-controller')));
    }
  });
}

test('the harness refuses the ids of its own names, the n<digits> ones and an id used twice (its scenario, and every reserved name)', () => {
  const lines = playScenario(page, ['new', ...RESERVED_IDS.map((id) => `wall ${id} 0 0 10 0 7.5 250`), 'wall n12 0 0 10 0 7.5 250', 'wall w1 0 0 10 0 7.5 250',
    'wall w1 0 0 10 0 7.5 250'], () => testPreferences(page));
  const refused = lines.filter((line) => line.startsWith('X '));
  assert.equal(refused.length, RESERVED_IDS.length + 2);
  assert.ok(refused.every((line) => /^X IllegalArgumentException: id \S+ is reserved or already used$/.test(line)));
});

// The divergences: scenarios the core cannot pass yet (docs/REFACTOR.md, plan 4, Task 1's findings: the core passes doubles where Java passes floats to the
// plan view's feedback calls, and a magnetised room point is a different float). java-divergences.txt is what OpenJDK 21 prints for divergences.txt; the core's lines
// are the same but for the ones each scenario names, asserted here so that neither side can move unnoticed. The task that fixes one moves its scenario to scenarios.txt.
const divergences = readScenarios(fs.readFileSync(new URL('../../fixtures/plan-controller/divergences.txt', import.meta.url), 'utf8'));
const javaDivergences = fs.readFileSync(new URL('../../fixtures/plan-controller/java-divergences.txt', import.meta.url), 'utf8').split('\n');
const javaDivergence = (title) => {
  const start = javaDivergences.indexOf(`@ ${title}`);
  const end = javaDivergences.findIndex((line, i) => i > start && line.startsWith('@ '));
  return javaDivergences.slice(start + 1, end < 0 ? undefined : end).filter((line) => line !== '');
};
const DIVERGENCES = {
  // the wall's end point is computed in doubles and given to the view as it is (the model's setXEnd rounds it): 186.60254 and 238.56407 are the floats Java gives
  'escape in the middle of a wall drawn at an angle restores the home and posts no edit': (java) => java
    .map((line) => line.replace('Wall n1 186.60254 150.0', 'Wall n1 double(186.60254037844388) 150.0').replace('Wall n1 238.56407 180.0', 'Wall n1 double(238.5640646055102) 180.0')),
  // the room's magnetised points: the first is a double in the view's feedback, the last is a different float in the model too (Java 173.2051, the core 173.20508)
  'a room drawn by points with the magnetism on': (java) => java
    .map((line) => line.replace('Room n1 299.64478 173.0', 'Room n1 double(299.64478970941576) 173.0').replace('Room n1 0.0 173.2051 false', 'Room n1 0.0 double(173.2050807568879) false')
      .replace(/173\.2051\b/g, '173.20508')),
  // the point a typed length and angle give is given to the view as a double (-125.0 is -124.99999999999999 in the core)
  'a wall lengthened by typing its length and its angle, then undo': (java) => java
    .map((line) => line.replace('Wall n1 216.50635 -125.0 false', 'Wall n1 double(216.50635094610968) double(-124.99999999999999) false')
      .replace('makePointVisible 216.50635 -125.0', 'makePointVisible double(216.50635094610968) double(-124.99999999999999)')),
};
for (const { name, commands } of divergences) {
  test(`the divergence "${name}": the core prints Java's lines but the ones it names (printed by OpenJDK 21)`, () => {
    const core = withUndoExceptions(playScenario(page, commands, () => testPreferences(page)));
    const java = javaDivergence(name);
    assert.notDeepEqual(core, java);
    assert.deepEqual(core, DIVERGENCES[name](java));
  });
}
