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

test('a label whose text is null is drawn as an empty text, which has no size: nothing is drawn', () => {
  const page = loadScenePage(APPLICATION);
  const home = new page.Home();
  const label = new page.Label('Text', 0, 0);
  label.setStyle(new page.TextStyle('Serif', 18, false, false, page.TextStyle.Alignment.CENTER));
  label.setPitch(0);
  label.setText(null);
  home.addLabel(label);
  const label3D = new page.Label3D(label, home, javaDefaultPreferences(page), true);
  assert.equal(label3D.getChildren().length, 0);
});
