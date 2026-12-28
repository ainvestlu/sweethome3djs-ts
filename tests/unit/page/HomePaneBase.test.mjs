// The home's pane (sh3djs/src/ui/HomePane.ts and the classes it is made of; page-code wave, plan 7, step 4) beside the base's class: every scene of home-pane-scenes.mjs gives the base's lines, but
// for the differences told in CORRECTED.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import zlib from 'node:zlib';
import { SCENES, sceneLines } from '../support/home-pane-scenes.mjs';
import { homePanePage } from '../support/home-pane-page.mjs';

const page = homePanePage();
const base = new Map();
let lines = [];
for (const line of zlib.gunzipSync(fs.readFileSync(new URL('../fixtures/page/home-pane/base-output.txt.gz', import.meta.url))).toString().trimEnd().split('\n')) {
  if (line.startsWith('# ')) base.set(line.slice(2), lines = []);
  lines.push(line);
}

/** The base's lines without those `dropped` answers true for. */
const without = (dropped) => (given) => given.filter((line, index) => !dropped(line, index, given));
/** The cursor of the plan after a piece is dropped on it: the base gave it none (undefined). */
const cursor = (given) => given.map((line) => (line === 'plan cursor undefined' ? 'plan cursor default' : line));
/** How many listeners each piece of the catalogue has: none now, the catalogue listens for its pieces (HomePane.test.mjs drags a piece added later). */
const unlistened = (given) => given.map((line) => (/^\d\/\d( \d\/\d)+$/.test(line) ? line.replace(/\d\/\d/g, '0/0') : line));

/** What a scene gives now where the base gave something else: a function of the base's lines. */
const CORRECTED = {
  // an action of the base's list no key or button ran by itself: the Escape key gives the drag up (scene 'a piece dragged, then the escape key')
  'the actions': without((line) => line.startsWith('EscapeDragFromFurnitureCatalog')),
  'what each action calls': without((line) => line.startsWith('-- EscapeDragFromFurnitureCatalog')),
  'the clipboard': (given) => given.map((line) => (line === 'true undefined' ? 'true null' : line)),
  // over the furniture list the base also sent the plan a mouse at 0, 0
  'a piece dragged to the plan': (given) => cursor(without((line) => line === 'moveMouse(0, 0)')(given)),
  'a piece dragged by a finger': cursor,
  'a piece dragged on a level not viewable': cursor,
  // the cursor is given back when the drag is given up, not at the next move besides
  'a piece dragged, then the escape key': without((line, index, all) => line === 'plan cursor default' && all.slice(0, index).filter((one) => one === line).length === 1),
  'a piece dragged in Edge': unlistened,
  'the pieces added to the catalogue': unlistened,
  // the boxes are read themselves, not by an index written in them; and the unit tests' DOM knows no `:checked`, so there the base asked about no point of view at all
  'the dialogs': (given) => {
    const unasked = given.lastIndexOf('div class="dialog-container buttons-2 visible" {display: block}', given.indexOf('false'));
    const plain = given.map((line) => line.replace(/ value="[01]"/, '').replace('deleteCameras([undefined])', 'deleteCameras([Camera Garden])'));
    // the body of a message says it is one, so its text can be selected
    let message = false;
    const said = plain.map((line) => {
      message = line.startsWith('div class="dialog-container') ? line.startsWith('div class="dialog-container small ') : message;
      return message ? line.replace('class="dialog-body"', 'class="dialog-body dialog-message"') : line;
    });
    return [...said.slice(0, unasked), 'no dialog', ...said.slice(given.indexOf('false'))];
  },
  // the type says which answer it is; `true` was read as this one
  'what the pane answers alone': (given) => given.map((line) => (line === 'confirmOpenDamagedHome true' ? 'confirmOpenDamagedHome 1' : line)),
};
/** The 3D view is asked once what is under the pointer; the base asked twice, for the level and for the place. */
const askedOnce = without((line, index, given) => line.startsWith('pick ') && line === given[index - 1]);
/** An element made by Dom has its type and its source as attributes, one the base made as properties. */
const plain = (line) => line.replace(/ type="?button"?/g, '').replace(/ src="([^"]*)"/g, ' src=$1');

/** What the pane has besides the base's: the actions of the containers (PlanComponent.test.mjs and ShellJoining.test.mjs) and the plan as a DXF file (DxfPlan.test.mjs), a line of their own each and a word in the lists of all of them. */
const ADDED = /^\s*(-- |button .*toolbar-button-|li .*data-action=")?((JOIN|TURN)_SHELLS|EXPORT_TO_DXF)\b/;
const indent = (line) => line.length - line.trimStart().length;
/** The button of the DXF plan, clicked by a scene: its line and what follows it, up to the next button's. */
const inClick = (line, index, given) => given.slice(0, index + 1).findLast((one) => one.startsWith('-- ')) === '-- toolbar-button-EXPORT_TO_DXF';
/** An item of a menu goes with what is in it, the lines further to the right. */
const inAdded = (line, index, given) => {
  const item = given.slice(0, index).findLastIndex((one) => /^\s*li /.test(one));
  return item >= 0 && indent(given[item]) < indent(line) && ADDED.test(given[item]);
};
const withoutAdded = (given) => given.filter((line, index) => !ADDED.test(line) && !inAdded(line, index, given) && !inClick(line, index, given)).map((line) => line.replace(/ ((JOIN|TURN)_SHELLS|EXPORT_TO_DXF)[+-]/g, ''));

/** The key of Save, which the base left to the browser (HomePane.test.mjs). */
const withoutSaveKey = (line) => (/^SAVE: /.test(line) ? line.replace(' AcceleratorKey=control S |', '') : line.replace(/ aria-keyshortcuts="Control\+S"/, ''));

/** The shortcut shown in its item of the menu, and its text. */
const inSaveKey = (line, index, all) => [0, 1].some((back) => /class="shortcut"/.test(all[index - back]) && all.slice(0, index).findLast((one) => /^\s*li /.test(one)).includes('data-action="SAVE"'));

/** Whether two lines are the same but for the last digits of the float a number was kept in. */
function same(line, expected) {
  if (line === expected) return true;
  const number = /-?\d+(?:\.\d+)?/g;
  const [ours, theirs] = [line ?? '', expected ?? ''].map((text) => (text.match(number) ?? []).map(Number));
  return (line ?? '').replace(number, '#') === (expected ?? '').replace(number, '#') && ours.every((value, index) => Math.abs(value - theirs[index]) <= 1e-3 * Math.max(1, Math.abs(theirs[index])));
}

test('the fixture holds every scene', () => {
  assert.deepEqual([...base.keys()], SCENES.map(({ name }) => name));
});

for (const scene of SCENES) {
  test(`as at the base: ${scene.name}`, () => {
    const expected = (CORRECTED[scene.name] ?? ((given) => given))(askedOnce(base.get(scene.name))).map(plain);
    const drawn = withoutAdded(sceneLines(page, scene).flatMap((line) => line.split('\n'))).map(plain).filter((line, index, all) => !inSaveKey(line, index, all)).map(withoutSaveKey);
    const at = Array.from({ length: Math.max(drawn.length, expected.length) }).findIndex((_, index) => !same(drawn[index], expected[index]));
    assert.equal(at, -1, `line ${at}: ${drawn[at]} where the base has ${expected[at]}`);
  });
}
