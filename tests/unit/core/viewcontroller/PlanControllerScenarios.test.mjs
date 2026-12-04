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
  'a wall with a height at end but no height of its own cannot be split, a wall with neither is']);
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

// The divergences: scenarios the core cannot pass yet (docs/REFACTOR.md, plan 4, Task 1's findings: the core passes doubles where Java passes floats to the
// plan view's feedback calls, and a magnetised room point is a different float). java-divergences.txt is what OpenJDK 21 prints for divergences.txt; the core's lines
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
/** The lines of Java with the first line that holds <code>from</code> changed to hold <code>to</code>. */
const swapFirst = (java, [from, to]) => {
  const at = java.findIndex((line) => line.includes(from));
  assert.ok(at >= 0, `no line holds ${from}`);
  return java.map((line, i) => (i === at ? line.replace(from, to) : line));
};
const TYPED_WALL = [['Wall n1 216.50635 -125.0 false', 'Wall n1 double(216.50635094610968) double(-124.99999999999999) false'],
  ['makePointVisible 216.50635 -125.0', 'makePointVisible double(216.50635094610968) double(-124.99999999999999)']];
const DIVERGENCES = {
  // the wall's end point is computed in doubles and given to the view as it is (the model's setXEnd rounds it): 186.60254 and 238.56407 are the floats Java gives
  'escape in the middle of a wall drawn at an angle restores the home and posts no edit': (java) => swap(java,
    [['Wall n1 186.60254 150.0', 'Wall n1 double(186.60254037844388) 150.0'], ['Wall n1 238.56407 180.0', 'Wall n1 double(238.5640646055102) 180.0']]),
  // the room's magnetised points: the first is a double in the view's feedback, the last is a different float in the model too (Java 173.2051, the core 173.20508)
  'a room drawn by points with the magnetism on': (java) => swap(java, [['Room n1 299.64478 173.0', 'Room n1 double(299.64478970941576) 173.0'],
    ['Room n1 0.0 173.2051 false', 'Room n1 0.0 double(173.2050807568879) false'], [/173\.2051\b/g, '173.20508']]),
  // the point a typed length and angle give is given to the view as a double (-125.0 is -124.99999999999999 in the core)
  'a wall lengthened by typing its length and its angle, escaped, then an undo with nothing to undo': (java) => swap(java, TYPED_WALL),
  // the same, at the first line that holds each text (the committed wall's second makePointVisible of 216.50635 -125.0 is a float on both sides): the first point of the wall, then the one the committed wall's next wall starts from
  'a wall lengthened by typing its length and its angle and committed by a click, then undo and redo': (java) => [...TYPED_WALL,
    ['Wall n2 341.50635 91.50635 false', 'Wall n2 double(341.50634908080104) double(91.50635012364475) false'],
    ['makePointVisible 341.50635 91.50635', 'makePointVisible double(341.50634908080104) double(91.50635012364475)']].reduce((lines, pair) => swapFirst(lines, pair), java),
  'a wall drawn in inches': (java) => swap(java, [['Wall n1 100.33 0.0 false', 'Wall n1 double(100.33) 0.0 false']]),
  // the area text of a room: page code (LengthUnit.js, item 72) formats 51.235 m2 as 51.24 where Java's DecimalFormat, which rounds the double 51.235 (51.23499999999999943...) half even, prints 51.23
  'the area of a room is formatted with the half-even rounding of a double, as Java formats the double 51.235': (java) => swap(java, [["'51.23 m²'", "'51.24 m²'"]]),
};
// The 16 gestures of the state classes (Tasks 5-7) that the core does not play as Java does: the lines the core prints are kept in core-state-gestures.txt, so that a change on either side shows,
// and a task that fixes a state class moves its scenarios to scenarios.txt (ruling V4-T4-4).
const storedCore = new Map();
{
  let current = null;
  for (const line of fs.readFileSync(new URL('../../fixtures/plan-controller/core-state-gestures.txt', import.meta.url), 'utf8').split('\n')) {
    if (line.startsWith('@ ')) {
      current = [];
      storedCore.set(line.slice(2), current);
    } else if (current !== null && line !== '' && !line.startsWith('#')) {
      current.push(line);
    }
  }
}
for (const [title, lines] of storedCore) {
  DIVERGENCES[title] = () => lines;
}
// The five kinds of difference the state classes still have (ruling V4-T4-4): a line where the core differs from Java must be of one of them, so that a regeneration of core-state-gestures.txt
// after a partial fix cannot freeze a new wrong line.
const STATE_DIFFERENCES = [/^V setAlignmentFeedback /, /^M \S+ [XY]_(START|END) /, /^M \S+ (NAME_ANGLE|AREA_ANGLE) /, /^V getTextBounds '[^']*' TextStyle\([0-9.]+ false false CENTER\) \S+ \S+ 1\.8325957$/, /^M d2 PITCH /];
for (const { name, commands } of divergences) {
  test(`the divergence "${name}": the core prints Java's lines but the ones it names (printed by OpenJDK 21)`, () => {
    const core = withUndoExceptions(playScenario(page, commands));
    const java = javaDivergence(name);
    assert.notDeepEqual(core, java);
    assert.deepEqual(core, DIVERGENCES[name](java));
    if (storedCore.has(name)) {
      assert.equal(core.length, java.length);
      core.forEach((line, i) => {
        assert.ok(line === java[i] || STATE_DIFFERENCES.some((kind) => kind.test(line)), `line ${i} differs from Java and is of none of the named kinds: ${line}`);
      });
    }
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
  for (const word of ['unit=', 'magnetism=', 'wallthickness=', 'wallheight=', 'floorthickness=', 'wallpattern=', 'roomfloorcolor=', 'viewable=', 'arc=', 'start=', 'end=', 'level=',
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
