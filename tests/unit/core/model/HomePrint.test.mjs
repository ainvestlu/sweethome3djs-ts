// Unit tests of the core's HomePrint constructors (sh3djs/src/core/model/HomePrint.ts).
// Expected values: HomePrint.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomePrint.java`), cited HP:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { HomePrint, Level } = page;
const { PaperOrientation } = HomePrint;

/** The values of a print, through its getters (HP:112-200). */
function paper(print) {
  return [print.getPaperOrientation(), print.getPaperWidth(), print.getPaperHeight(), print.getPaperTopMargin(),
    print.getPaperLeftMargin(), print.getPaperBottomMargin(), print.getPaperRightMargin()];
}

test('HomePrint(13 arguments) prints no list of levels', () => {
  // HP:56-71: this(..., furniturePrinted, planPrinted, null /* printedLevels */, view3DPrinted, planScale, headerFormat, footerFormat)
  const print = new HomePrint(PaperOrientation.LANDSCAPE, 842, 595, 20, 15, 10, 5, true, false, true, 0.5, 'header', 'footer');
  assert.deepEqual(paper(print), [PaperOrientation.LANDSCAPE, 842, 595, 20, 15, 10, 5]);
  assert.equal(print.isFurniturePrinted(), true); // HP:161
  assert.equal(print.isPlanPrinted(), false); // HP:168
  assert.equal(print.getPrintedLevels(), null); // HP:100-102, HP:176
  assert.equal(print.isView3DPrinted(), true); // HP:183
  assert.equal(print.getPlanScale(), 0.5); // HP:191
  assert.equal(print.getHeaderFormat(), 'header'); // HP:198
  assert.equal(print.getFooterFormat(), 'footer');
  const noScale = new HomePrint(PaperOrientation.PORTRAIT, 595, 842, 0, 0, 0, 0, false, true, false, null, null, null);
  assert.equal(noScale.getPlanScale(), null);
  assert.equal(noScale.getHeaderFormat(), null);
  assert.equal(noScale.getFooterFormat(), null);
});

test('HomePrint(14 arguments) keeps the printed levels in an unmodifiable list', () => {
  // HP:77-107: printedLevels != null ? Collections.unmodifiableList(printedLevels) : null
  const level = new Level('Level 0', 0, 12, 250);
  const levels = pageArray(page, [level]);
  const print = new HomePrint(PaperOrientation.REVERSE_LANDSCAPE, 842, 595, 20, 15, 10, 5, false, true, levels, false, 2, 'h', 'f');
  assert.deepEqual(paper(print), [PaperOrientation.REVERSE_LANDSCAPE, 842, 595, 20, 15, 10, 5]);
  assert.equal(print.isFurniturePrinted(), false);
  assert.equal(print.isPlanPrinted(), true);
  assert.deepEqual(plain(print.getPrintedLevels()), [level]);
  assert.equal(print.isView3DPrinted(), false);
  assert.equal(print.getPlanScale(), 2);
  assert.equal(print.getHeaderFormat(), 'h');
  assert.equal(print.getFooterFormat(), 'f');
  const none = new HomePrint(PaperOrientation.PORTRAIT, 595, 842, 0, 0, 0, 0, false, true, null, false, null, null, null);
  assert.equal(none.getPrintedLevels(), null);
});

test('HomePrint keeps a null paper orientation in both constructors (Review Focus 4)', () => {
  // HP:38 `PaperOrientation paperOrientation`, an object in Java: HP:91 stores null without a check, HP:112-114 returns it
  const short = new HomePrint(null, 595, 842, 1, 2, 3, 4, true, true, true, null, null, null);
  assert.deepEqual(paper(short), [null, 595, 842, 1, 2, 3, 4]);
  assert.equal(short.getPrintedLevels(), null);
  const long = new HomePrint(null, 595, 842, 1, 2, 3, 4, true, true, null, true, 1.5, 'h', null);
  assert.deepEqual(paper(long), [null, 595, 842, 1, 2, 3, 4]);
  assert.equal(long.getPlanScale(), 1.5);
  assert.equal(long.getFooterFormat(), null);
});

test('HomePrint.PaperOrientation lists PORTRAIT, LANDSCAPE, REVERSE_LANDSCAPE in that order', () => {
  // HP:34: enum PaperOrientation {PORTRAIT, LANDSCAPE, REVERSE_LANDSCAPE}; ordinal() is the declaration order
  assert.deepEqual([PaperOrientation.PORTRAIT, PaperOrientation.LANDSCAPE, PaperOrientation.REVERSE_LANDSCAPE], [0, 1, 2]);
  assert.deepEqual([0, 1, 2].map((ordinal) => PaperOrientation[ordinal]), ['PORTRAIT', 'LANDSCAPE', 'REVERSE_LANDSCAPE']); // name()
});

test('both constructors take the floats of the doubles given as paper sizes, margins and plan scale (HP:56-104, defect 402)', () => {
  // HP:57-62 and :78-83 `float paperWidth ... paperRightMargin`, HP:66 and :88 `Float planScale`: a double that is not a float
  // (0.3, 94.4, 1/3, 1e-7) is its float (HP:92-97 and :104 store them)
  const f = Math.fround;
  const expected = [PaperOrientation.PORTRAIT, f(0.3), f(94.4), f(1 / 3), f(1e-7), f(612.1), f(792.7)];
  const short = new HomePrint(PaperOrientation.PORTRAIT, 0.3, 94.4, 1 / 3, 1e-7, 612.1, 792.7, true, true, true, 0.7, null, null);
  assert.deepEqual(paper(short), expected);
  assert.equal(short.getPlanScale(), f(0.7));
  const long = new HomePrint(PaperOrientation.PORTRAIT, 0.3, 94.4, 1 / 3, 1e-7, 612.1, 792.7, true, true, null, true, 1 / 3, null, null);
  assert.deepEqual(paper(long), expected);
  assert.equal(long.getPlanScale(), f(1 / 3));
  // a null plan scale stays null (a Float)
  assert.equal(new HomePrint(PaperOrientation.PORTRAIT, 1, 2, 3, 4, 5, 6, true, true, true, null, null, null).getPlanScale(), null);
  assert.equal(new HomePrint(PaperOrientation.PORTRAIT, 1, 2, 3, 4, 5, 6, true, true, null, true, null, null, null).getPlanScale(), null);
});
