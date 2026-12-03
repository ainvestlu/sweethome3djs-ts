// Unit tests of the core's ExportableView.FormatType (sh3djs/src/core/viewcontroller/ExportableView.ts).
// Expected values: ExportableView.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/ExportableView.java`), cited EV:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { ExportableView } = loadCore();
const { FormatType } = ExportableView;

test('ExportableView.FormatType(String) keeps the name it is given, as name() and toString() (EV:42-53)', () => {
  const type = new FormatType('XLS');
  assert.equal(type.name(), 'XLS'); // EV:46-48
  assert.equal(type.toString(), 'XLS'); // EV:51-53
  // a FormatType is a class, not an enumeration: two with the same name are two values, and it can be extended (EV:35)
  assert.notEqual(new FormatType('XLS'), type);
  class Extended extends FormatType {}
  assert.equal(new Extended('ODS').name(), 'ODS');
});

test('ExportableView.FormatType.SVG and CSV are the two predefined types (EV:37-38)', () => {
  assert.equal(FormatType.SVG.name(), 'SVG');
  assert.equal(FormatType.CSV.name(), 'CSV');
  // EV:37-38 `public static final FormatType SVG = new FormatType("SVG")`: instances of the class, two distinct values, named by toString
  assert.ok(FormatType.SVG instanceof FormatType && FormatType.CSV instanceof FormatType);
  assert.notEqual(FormatType.SVG, FormatType.CSV);
  assert.deepEqual([FormatType.SVG.toString(), FormatType.CSV.toString()], ['SVG', 'CSV']); // EV:51-53
});
