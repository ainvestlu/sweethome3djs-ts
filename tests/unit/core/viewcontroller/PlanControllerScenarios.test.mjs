// The scenarios of tests/unit/fixtures/plan-controller/scenarios.txt, played on the core's PlanController and compared, line by line, with what OpenJDK 21
// printed for the bb90e71 PlanController (viewcontroller wave, plan 4, Task 1: the gesture harness, ruling V4-C). tests/unit/support/plan-scenarios.mjs
// describes the commands and the lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore } from '../../support/core.mjs';
import { playScenario, readScenarios, RESERVED_IDS } from '../../support/plan-scenarios.mjs';
import { javaSection, withoutRuntimeNpeMessages, withUndoExceptions } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'] });

// the scenarios whose exception the core throws itself, with Java's message: compared whole (the harness's own refusal; a later task lists its own)
const exactMessages = new Set(['the harness refuses an id of its own and a second use of an id',
  'a null property given to addPropertyChangeListener or removePropertyChangeListener is a NullPointerException',
  'a wall with a height at end but no height of its own cannot be split, a wall with neither is',
  'the diagonal length of a room of two points throws Java\'s exception, called on the room drawing state (coverage)',
  'the diagonal of a room of two points typed in the room drawing state throws Java\'s ArrayIndexOutOfBoundsException (defect 547)',
  // the null paths of stage 3 (V4-T9-F1): the core throws Java's message itself
  'joining with no free wall in the selection fails on the first wall that is not there',
  'toggling the viewability of the selected level with no level selected is a NullPointerException on selectedLevel (V4-T9)',
  'making the selected level the only viewable one with no level selected is a NullPointerException on selectedLevel (V4-T9)',
  'making all levels viewable with no level selected keeps null as the level to select back on undo and redo (V4-T9)',
  'adding a level at the elevation of the selected level with levels but none selected is a NullPointerException on referencedLevel (V4-T9)',
  'deleting the selected level with no level selected (V4-T9)',
  'the name of the selected piece of furniture at a point is a NullPointerException when the piece has no name (V4-T9)',
  'a drag started twice and then stopped leaves the drag and drop state with no dragged items: a NullPointerException on enter and on the next move (V4-T9)']);
const scenarios = readScenarios(fs.readFileSync(new URL('../../fixtures/plan-controller/scenarios.txt', import.meta.url), 'utf8'));
for (const { name, commands } of scenarios) {
  test(`${name} (printed by OpenJDK 21)`, () => {
    const core = withUndoExceptions(playScenario(page, commands))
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
    'wall w1 0 0 10 0 7.5 250']);
  const refused = lines.filter((line) => line.startsWith('X '));
  assert.equal(refused.length, RESERVED_IDS.length + 2);
  assert.ok(refused.every((line) => /^X IllegalArgumentException: id \S+ is reserved or already used$/.test(line)));
});

test('the harness refuses an enumeration constant the enumeration lacks and an i32: that is not an int, and passes an int above 2^24 whole (M6 of the final review)', () => {
  const lines = playScenario(page, ['new', 'call c.setMode e:NO_SUCH', 'call c.updateEditableProperty e:NO_SUCH n:1', 'call c.pressMouse 1 1 1 false false false false e:NO_SUCH',
    'level l1 Ground 0 12 250', 'call l1.setElevationIndex i32:2.5', 'call l1.setElevationIndex i32:2147483648', 'call l1.setElevationIndex i32:2147483647']);
  assert.deepEqual(lines.filter((line) => line.startsWith('X ')), [
    'X Error: No enum constant PlanController.Mode.NO_SUCH', 'X Error: No enum constant PlanController.EditableProperty.NO_SUCH',
    'X Error: No enum constant View.PointerType.NO_SUCH', 'X Error: i32: is not an int: i32:2.5', 'X Error: i32: is not an int: i32:2147483648']);
});

// The divergences: scenarios the core cannot pass because of page code (docs/REFACTOR.md, plan 4: items 72 and 73). The state-class divergences of Tasks 1 and 4 are all fixed (defects 479, 495, 511, 525, 533, 536). java-divergences.txt is what OpenJDK 21 prints for divergences.txt; the core's lines
// are the same but for the ones each scenario names, asserted here so that neither side can move unnoticed. The task that fixes one moves its scenario to scenarios.txt.
const divergences = readScenarios(fs.readFileSync(new URL('../../fixtures/plan-controller/divergences.txt', import.meta.url), 'utf8'));
const javaDivergences = fs.readFileSync(new URL('../../fixtures/plan-controller/java-divergences.txt', import.meta.url), 'utf8').split('\n');
const javaDivergence = (title) => {
  const start = javaDivergences.indexOf(`@ ${title}`);
  assert.ok(start >= 0, `no section "@ ${title}" in java-divergences.txt`);
  const end = javaDivergences.findIndex((line, i) => i > start && line.startsWith('@ '));
  return javaDivergences.slice(start + 1, end < 0 ? undefined : end).filter((line) => line !== '');
};
/** The lines of Java with each [java text, core text] pair replaced. */
const swap = (java, pairs) => java.map((line) => pairs.reduce((text, [from, to]) => text.replace(from, to), line));
const DIVERGENCES = {
  // the area text of a room: page code (LengthUnit.js, item 72) formats 51.235 m2 as 51.24 where Java's DecimalFormat, which rounds the double 51.235 (51.23499999999999943...) half even, prints 51.23
  'the area of a room is formatted with the half-even rounding of a double, as Java formats the double 51.235': (java) => swap(java, [["'51.23 m²'", "'51.24 m²'"]]),
  // the length of a wall in a tool tip: page code (LengthUnit.js, item 73) formats the tie 100.25 half up (100.3) where Java's DecimalFormat rounds it half even (100.2), and NaN with its unit where Java prints NaN alone
  'the length of a wall in a tool tip is formatted as Java\'s DecimalFormat does: a tie rounded half even and NaN without its unit (item 73)': (java) => swap(java, [
    ['wallLengthToolTipFeedback=100.2 cm', 'wallLengthToolTipFeedback=100.3 cm'], ['wallLengthToolTipFeedback=NaN<br>', 'wallLengthToolTipFeedback=NaN cm<br>']]),
  // the typed length beyond the maximum in inches: page code (LengthUnit.js, item 73 (c)) answers the double 99974.4 (footToCentimeter(3280)) where Java's float product is 99974.40625, which prints 99974.41
  'a typed wall length beyond the maximum in inches is clamped to the maximum of Java\'s float product, 99974.40625 (item 73)': (java) => swap(java, [[/99974\.41/g, '99974.4']]),
};
for (const { name, commands } of divergences) {
  test(`the divergence "${name}": the core prints Java's lines but the ones it names (printed by OpenJDK 21)`, () => {
    const core = withUndoExceptions(playScenario(page, commands));
    const java = javaDivergence(name);
    assert.notDeepEqual(core, java);
    assert.deepEqual(core, DIVERGENCES[name](java));
  });
}

/** The verbs an interpreter dispatches: the labels of the cases of its exec, at the indentation its switch has (6 spaces), from the source text between <code>from</code> and <code>to</code>. */
function dispatchedVerbs(source, from, to, quote) {
  const body = source.slice(source.indexOf(from), source.indexOf(to, source.indexOf(from)));
  const verbs = new Set();
  for (const line of body.split('\n').filter((l) => /^ {6}case /.test(l))) {
    for (const [, verb] of line.matchAll(new RegExp(`case ${quote}(\\w+)${quote}:`, 'g'))) {
      verbs.add(verb);
    }
  }
  return verbs;
}
const javaProgram = fs.readFileSync(new URL('../../fixtures/plan-controller/java-output.txt', import.meta.url), 'utf8').split('\n').filter((line) => line.startsWith('#'))
  .map((line) => line.replace(/^# ?/, '')).join('\n');
const jsInterpreter = fs.readFileSync(new URL('../../support/plan-scenarios.mjs', import.meta.url), 'utf8');
const javaVerbs = dispatchedVerbs(javaProgram, 'static void exec(', '\n  }\n', '"');
const jsVerbs = dispatchedVerbs(jsInterpreter, 'const exec = (tk) =>', 'for (const command of commands)', "'");

test('the two interpreters dispatch the same verbs (read from their exec switches), and there are some', () => {
  assert.ok(jsVerbs.size > 20);
  assert.deepEqual([...javaVerbs].sort(), [...jsVerbs].sort());
});

test('every verb, option, flag and token of the scenario language is played by a scenario of scenarios.txt or divergences.txt', () => {
  const commands = [...scenarios, ...divergences].flatMap((scenario) => scenario.commands);
  const words = commands.flatMap((command) => command.split(/\s+/));
  const verbs = new Set(commands.map((command) => command.split(/\s+/)[0]));
  for (const verb of jsVerbs) {
    assert.ok(verbs.has(verb), `verb ${verb}`);
  }
  for (const word of ['unit=', 'magnetism=', 'wallthickness=', 'wallheight=', 'floorthickness=', 'wallpattern=', 'roomfloorcolor=', 'missing=', 'empty=', 'viewable=', 'arc=', 'start=', 'end=', 'level=',
    'thickness=', 'closed=', 'kind=', 'movable=', 'resizable=', 'clicks=', 'wallthickness=', 'walldistance=', 'deformable=', 'shelves=', 'boxes=', 'mirrored=', 'pitch=']) {
    assert.ok(words.some((w) => w.startsWith(word)), `option ${word}`);
  }
  for (const word of ['shift', 'align', 'dup', 'magnet', 'home', 'plan', 'null', 'true', 'false', 'add', 'remove']) {
    assert.ok(words.includes(word), `word ${word}`);
  }
  for (const token of [/^d:/, /^c:/, /^n:/, /^e:/, /^s:/, /^i:/, /^list:/, /^ts:/, /^tex:/, /^tex2:/, /^bb:/, /^bg:/, /^fa:/, /^fa2:/, /^da:/, /^da2:/]) {
    assert.ok(words.some((w) => token.test(w)), `token ${token}`);
  }
  for (const target of ['c.', 'home.', 'prefs.', 'view.', 'w1.']) {
    assert.ok(words.some((w) => w.startsWith(target)), `target ${target}`);
  }
});
