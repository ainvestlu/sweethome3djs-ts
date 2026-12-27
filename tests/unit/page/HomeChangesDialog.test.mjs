// HomeChangesDialog (sh3djs/src/ui/HomeChangesDialog.ts, written for this fork, no Java original): the dialog of the changes of a newer version. The values are the design's: a check box for each
// change, by kind, ticked as HomeComparison says; ticking ticks what is needed and says for what; a name of the design is only ever put in as text. The e2e suite runs it in Chromium
// (tests/e2e/backend-pull.spec.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { installTemplateDom } from '../support/template-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout'] });
installTemplateDom(page);
page.Locales.setDefault('en');
class Preferences extends page.UserPreferences {
  getLocalizedString(resourceClass, resourceKey) {
    return `${resourceClass}.${resourceKey}`;
  }

  getLanguage() {
    return 'en';
  }
}
const preferences = new Preferences();
const make = (tag, attributes = {}, children = []) => {
  const made = page.document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) made.setAttribute(name, value);
  for (const child of children) made.appendChild(typeof child === 'string' ? page.document.createTextNode(child) : child);
  return made;
};
const templateOf = (...children) => {
  const template = page.document.createElement('template');
  for (const child of children) template.content.appendChild(child);
  return template;
};
const runTimers = () => {
  for (const [callback] of page.timers.splice(0)) callback();
};
const changesTemplate = () => templateOf(make('p', { 'data-name': 'message' }), make('div', { 'data-name': 'changes' }));
const textOf = (element) => (element.nodeType === 3 ? element.nodeValue : [...element.childNodes].map(textOf).join(''));
preferences.getLengthUnit = () => page.LengthUnit.METER;
const home = (body) => `<?xml version='1.0'?><home version='7400'>${body}</home>`;

/** The dialog shown for three homes: its lines, the ids ticked, a press of the box of an id, and what it saved. */
function shown(base, newer, mine) {
  const saved = [];
  const dialog = new page.HomeChangesDialog(preferences, changesTemplate(), new page.HomeComparison(home(base), home(newer), home(mine)), (ticks) => saved.push([...ticks]));
  dialog.displayView();
  runTimers();
  const all = page.document.body.querySelectorAll('.dialog-container');
  const root = all[all.length - 1];
  const boxes = () => root.querySelectorAll('input');
  return {
    root, saved,
    lines: () => [...root.querySelectorAll('label')].map(textOf),
    headings: () => [...root.querySelectorAll('h3')].map(textOf),
    ticked: () => [...boxes()].filter((box) => box.checked).map((box) => box.getAttribute('data-name')),
    press: (id) => {
      const box = [...boxes()].find((one) => one.getAttribute('data-name') === id);
      box.checked = !box.checked;
      box.dispatch('change');
    },
    ok: () => { root.querySelector('.dialog-ok-button').click(); runTimers(); },
    cancel: () => { root.querySelector('.dialog-cancel-button').click(); runTimers(); }
  };
}

test('each change has a line under its kind, with its name or its length, its level and what taking it does', () => {
  const { root, headings, lines, cancel } = shown(
    "<compass x='1'/><level id='L' name='Ground'/><level id='U' name='Attic'/><label id='t' level='U'><text>old</text></label><room id='r' name='Hall'/>",
    `<compass x='2'/><level id='L' name='Ground'/><level id='U' name='Attic'/><wall id='w' level='L' xStart='0' yStart='0' xEnd='350' yEnd='0'/><polyline id='p'/><label id='t' level='U'><text>${'x'.repeat(70)}</text></label>`,
    "<compass x='1'/><level id='L' name='Ground'/><label id='t' level='L'><text>mine</text></label><room id='r' name='Hall'/>");
  assert.deepEqual(headings(), ['Compass', 'Walls', 'Rooms', 'Polylines', 'Texts']);
  assert.deepEqual(lines(), ['Changed', 'Added: 3.50 m (Ground)', 'Deleted: Hall', 'Added: no name',
    `Changed: ${'x'.repeat(60)}… (Attic)Also changed here: taking it replaces what this page hasBrings back the level Attic`]);
  assert.match(textOf(root), /The ticked changes are taken whole/);
  assert.match(textOf(root), /Save with the ticked changes/);
  cancel();
});

test('ticking ticks what is needed and says for what, unticking unticks what needs it; Save is told the ticks, Keep editing nothing', () => {
  const dialog = shown("<level id='L' name='Ground'/>", "<level id='L' name='Ground'/><level id='U' name='Attic'/><pieceOfFurniture id='a' name='Sofa' level='U'/><pieceOfFurniture id='b' name='&lt;img src=x&gt;'/>", "<level id='L' name='Ground'/>");
  assert.deepEqual(dialog.ticked(), ['level/U', 'furniture/a', 'furniture/b']);
  assert.equal(dialog.lines()[0], 'Added: AtticNeeded by Sofa');
  assert.equal(dialog.lines()[2], 'Added: <img src=x>');
  dialog.press('level/U');
  assert.deepEqual(dialog.ticked(), ['furniture/b']);
  assert.equal(dialog.lines()[0], 'Added: Attic');
  dialog.press('furniture/a');
  assert.deepEqual(dialog.ticked(), ['level/U', 'furniture/a', 'furniture/b']);
  dialog.ok();
  assert.deepEqual(dialog.saved, [['level/U', 'furniture/a', 'furniture/b']]);
  const closed = shown('', "<room id='r'/>", '');
  closed.cancel();
  assert.deepEqual(closed.saved, []);
});

test('a deleted level says how many objects of the page alone go with it; no change at all is said, and may be saved', () => {
  const level = "<level id='L' name='Ground'/>";
  const dialog = shown(`${level}<level id='U' name='Attic'/>`, level, `${level}<level id='U' name='Attic'/><label id='own' level='U'/>`);
  assert.deepEqual(dialog.lines(), ['Deleted: AtticAlso changed here: taking it replaces what this page hasObjects of this page that go with it: 1']);
  assert.deepEqual(dialog.ticked(), []);
  dialog.cancel();
  const same = shown('', '', '');
  assert.match(textOf(same.root), /This page already has every change of the newer version\./);
  same.ok();
  assert.deepEqual(same.saved, [[]]);
});

test('a page template without the element of the changes is told by its name', () => {
  assert.throws(() => new page.HomeChangesDialog(preferences, templateOf(make('p', { 'data-name': 'message' })), new page.HomeComparison(home(''), home(''), home('')), () => {}),
    (error) => error instanceof page.IllegalStateError && /no element named changes/.test(String(error.message)));
});
