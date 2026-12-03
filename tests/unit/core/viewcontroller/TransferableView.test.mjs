// Unit tests of the core's TransferableView.DataType (sh3djs/src/core/viewcontroller/TransferableView.ts).
// Expected values: TransferableView.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/TransferableView.java`), cited TV:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { TransferableView } = loadCore();
const { DataType } = TransferableView;

test('TransferableView.DataType(String) is a protected constructor, called by a subclass, that keeps the name as name() and toString() (TV:31-50)', () => {
  // TV:32: not an enumeration, to be able to extend DataType; TV:38: the constructor is protected, so a subclass calls it
  class HtmlData extends DataType {
    constructor() {
      super('HTML');
    }
  }
  const type = new HtmlData();
  assert.equal(type.name(), 'HTML'); // TV:42-44
  assert.equal(type.toString(), 'HTML'); // TV:46-49
  assert.ok(type instanceof DataType);
  assert.notEqual(new HtmlData(), type); // two values, not an enumeration
});

test('TransferableView.DataType.PLAN_IMAGE and FURNITURE_LIST are the two predefined types (TV:33-34)', () => {
  assert.equal(DataType.PLAN_IMAGE.name(), 'PLAN_IMAGE');
  assert.equal(DataType.FURNITURE_LIST.name(), 'FURNITURE_LIST');
  // TV:33-34 `public static final DataType PLAN_IMAGE = new DataType("PLAN_IMAGE")`: instances of the class, two distinct values, named
  // by toString
  assert.ok(DataType.PLAN_IMAGE instanceof DataType && DataType.FURNITURE_LIST instanceof DataType);
  assert.notEqual(DataType.PLAN_IMAGE, DataType.FURNITURE_LIST);
  assert.deepEqual([DataType.PLAN_IMAGE.toString(), DataType.FURNITURE_LIST.toString()], ['PLAN_IMAGE', 'FURNITURE_LIST']); // TV:46-49
});
