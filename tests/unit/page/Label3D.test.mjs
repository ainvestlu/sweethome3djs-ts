// Label3D (page-code wave, plan 5, Task 6, rulings P5-T6-n of docs/REFACTOR.md): the 3D label, a strict TypeScript class since this task.
// Java is the oracle (Label3D.java of bb90e71 on Java3D 1.6.2, the cases lb1 to lb6 of scene-cases.txt, staged). The text of a label is measured with the font's
// metrics, Java's (AWT) and the page's (the canvas's), which cannot agree (P5-T6-1): what depends on them is tested against the page's own formulas and the canvas
// stub's metrics (0.6 of the size a character, an ascent of 0.9 and a descent of 0.2), and what does not (the placement, the nodes, the selection) against Java.
import test from 'node:test';
import assert from 'node:assert/strict';
import { casesOf, differences, pageCases } from '../support/builder-oracle.mjs';
import { placementsOf } from '../support/builder-compare.mjs';
import { loadScenePage } from '../support/scene-dump.mjs';
import { APPLICATION } from '../support/scene-cases.mjs';
import { javaDefaultPreferences } from '../support/test-preferences.mjs';

const diffs = await differences('label');
const scenes = await pageCases('label');
const shapes = (id) => scenes.get(id).filter((line) => line.trim() === 'Shape').length;

test('every label case is built by Java and by the page, stage by stage', () => {
  assert.deepEqual(casesOf('label').map((c) => c.id), ['lb1', 'lb2', 'lb3', 'lb4', 'lb5', 'lb6']);
  assert.equal(diffs.size, 21);
  assert.deepEqual([...diffs.keys()], [...scenes.keys()]);
});

for (const id of ['lb1', 'lb2', 'lb3', 'lb4', 'lb5', 'lb6']) {
  test(`${id}: the page's scene is Java's after every stage but for the text: the nodes, the label's placement (position, pitch, angle, elevation), the appearances, the selection shape`, () => {
    for (const [key, differences] of diffs) {
      if (key.startsWith(`${id}.`)) {
        assert.deepEqual(differences, [], key);
      }
    }
  });
}

test('a label without pitch, without style or with an empty text is not drawn, and is drawn again when it gets them', () => {
  assert.equal(shapes('lb1.6'), 0);
  assert.equal(shapes('lb4.0'), 0);
  assert.equal(shapes('lb4.1'), 2);
  assert.equal(shapes('lb5.2'), 0);
  assert.equal(shapes('lb6.1'), 0);
  assert.equal(shapes('lb6.0'), 2);
});

test('the text drawn is sized by the canvas\'s metrics: "Hello" in Serif 18 is a 256 x 128 texture, its quad 54 wide and 18 (the font\'s size) deep, set back by the baseline', () => {
  const lines = scenes.get('lb1.0');
  assert.ok(lines.some((line) => line.includes('texture=256x128')));
  const transform = lines.find((line) => line.trim().startsWith('TransformGroup ')).trim().split(' ').slice(1).map(Number);
  assert.ok(Math.abs(transform[0] - 54) < 1e-4);
  assert.ok(Math.abs(transform[10] - 18) < 1e-4);
  // the baseline of one line: (textHeight / 2 - baseLineShift) / fontScale with a text height of 50, a shift of 38.5 and a scale of 50 / 18
  assert.ok(Math.abs(transform[11] - -4.86) < 1e-4);
  // lines are 50 high in the image, the quad is as deep as their number times the font's size
  const three = scenes.get('lb2.0').find((line) => line.trim().startsWith('TransformGroup ')).trim().split(' ').slice(1).map(Number);
  assert.ok(Math.abs(three[10] - 60) < 1e-4);
});

test('the placement of a label is its position, its pitch and its angle, whatever its text: a pitch of pi / 2 stands it up, an angle turns it around the vertical axis', () => {
  const [flat] = placementsOf(scenes.get('lb1.0'));
  // x 0, elevation 0.1 above the ground for a flat label near it, y 0
  assert.deepEqual([flat[3], flat[7], flat[11]].map((x) => Math.round(x * 1000) / 1000), [0, 0.1, 0]);
  const [upright] = placementsOf(scenes.get('lb1.2'));
  assert.ok(Math.abs(upright[3] - 100) < 1e-3);
  assert.ok(Math.abs(upright[7] - 20) < 1e-3);
  assert.ok(Math.abs(upright[11] - 50) < 1e-3);
  assert.ok(Math.abs(upright[5]) < 1e-6);
});

/** A page whose canvases give no 2D context after `good` canvases that do (what a browser that refuses canvas does). */
function pageWithBrokenCanvas(good) {
  const page = loadScenePage(APPLICATION);
  const make = page.document.elements.canvas;
  let made = 0;
  page.document.elements.canvas = () => {
    const canvas = make();
    if (made++ >= good) {
      canvas.getContext = () => null;
    }
    return canvas;
  };
  return page;
}

const labelOn = (page) => {
  const home = new page.Home();
  const label = new page.Label('Text', 0, 0);
  label.setStyle(new page.TextStyle('Serif', 18, false, false, page.TextStyle.Alignment.CENTER));
  label.setPitch(0);
  home.addLabel(label);
  return () => new page.Label3D(label, home, javaDefaultPreferences(page), true);
};

test('a browser with no 2D canvas context refuses the label with an error, at the measuring canvas and at the text\'s canvas', () => {
  assert.throws(labelOn(pageWithBrokenCanvas(0)), { message: 'The browser gives no 2D canvas context' });
  assert.throws(labelOn(pageWithBrokenCanvas(1)), { message: 'The browser gives no 2D canvas context' });
});

test('defect 811: a label of a home file that has no <text> has a null text and is not drawn, where the base threw from text.replace (Label3D.js:90)', () => {
  const page = loadScenePage(APPLICATION);
  const preferences = javaDefaultPreferences(page);
  const handler = new page.HomeXMLHandler(preferences);
  handler.homeUrl = 'test://home.sh3d';
  page.XmlReader.parse('<?xml version="1.0"?><home version="7400"><label x="10" y="20" pitch="0"><textStyle fontSize="18" alignment="CENTER"/></label></home>', handler);
  const home = handler.getHome();
  const label = home.getLabels()[0];
  assert.equal(label.getText(), null);
  assert.equal(label.getPitch(), 0);
  const label3D = new page.Label3D(label, home, preferences, true);
  assert.equal(label3D.getChildren().length, 0);
});

test('defect 808 must not make an unchanged matrix look changed: 10 updates of a label with nothing changed fire no TRANSFORM event, and a moved label fires one', () => {
  const page = loadScenePage(APPLICATION);
  const home = new page.Home();
  const label = new page.Label('Text', 0, 0);
  label.setStyle(new page.TextStyle('Serif', 18, false, false, page.TextStyle.Alignment.CENTER));
  label.setPitch(0);
  home.addLabel(label);
  const label3D = new page.Label3D(label, home, javaDefaultPreferences(page), true);
  let count = 0;
  const watch = (node) => {
    if (node instanceof page.TransformGroup3D) node.addPropertyChangeListener('TRANSFORM', () => { count++; });
    if (typeof node.getChildren === 'function') node.getChildren().forEach(watch);
  };
  watch(label3D);
  for (let i = 0; i < 10; i++) label3D.update();
  assert.equal(count, 0);
  label.setX(100);
  label3D.update();
  assert.ok(count > 0);
});

test('the text is drawn from the last line up, each line aligned, filled with the label\'s colour and then stroked with its outline colour (Label3D.java drawing calls)', () => {
  const page = loadScenePage(APPLICATION);
  const home = new page.Home();
  const label = new page.Label('a\nbb\nccc', 0, 0);
  label.setStyle(new page.TextStyle('Serif', 20, false, false, page.TextStyle.Alignment.RIGHT));
  label.setPitch(0);
  label.setColor(0xFF8000);
  label.setOutlineColor(0x0010FF);
  home.addLabel(label);
  const label3D = new page.Label3D(label, home, javaDefaultPreferences(page), true);
  const find = (node) => (typeof node.getAppearance === 'function' && node.getAppearance().getTextureImage() != null ? node.getAppearance().getTextureImage() : (node.getChildren?.() ?? []).map(find).find((x) => x != null));
  const canvas = find(label3D);
  const calls = canvas.getContext('2d').calls;
  const named = (name) => calls.filter((call) => call[0] === name);
  assert.deepEqual(named('fillText').map((call) => call[1]), ['ccc', 'bb', 'a']);
  assert.deepEqual(named('strokeText').map((call) => call[1]), ['ccc', 'bb', 'a']);
  assert.deepEqual(calls.filter((call) => call[0] === 'set fillStyle').map((call) => call[1]), ['rgb(255,128,0)']);
  assert.deepEqual(calls.filter((call) => call[0] === 'set strokeStyle').map((call) => call[1]), ['rgb(0,16,255)']);
  // right aligned: the shorter lines are moved right by the difference of widths (a character is 0.6 of the 50 high font wide: 30), then back and up by the font height (50 in the stub's metrics, as the lines of the text texture are)
  const translations = named('translate').map((call) => [call[1], call[2]]);
  assert.deepEqual(translations.slice(1, 3), [[0, 0], [-0, -50]]);
  assert.deepEqual(translations[3], [30, 0]);
});

test('Task 6 fix round 1 (I1): a label is drawn in the colour the user chose, so its branch says its shapes are not tone mapped', () => {
  const page = loadScenePage(APPLICATION);
  assert.equal(labelOn(page)().isToneMapped(), false);
});
