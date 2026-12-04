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
const exactMessages = new Set([]);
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
