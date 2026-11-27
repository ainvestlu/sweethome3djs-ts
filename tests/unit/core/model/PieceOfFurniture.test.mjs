// Unit tests of the PieceOfFurniture interface's constants (sh3djs/src/core/model/PieceOfFurniture.ts): the interface has no body of
// its own, its methods are tested through the classes that implement it (CatalogPieceOfFurniture.test.mjs, HomePieceOfFurniture.test.mjs).
// Expected values: PieceOfFurniture.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/PieceOfFurniture.java`),
// cited PF:<line>, and its implementers HomeFurnitureGroup.java, CatalogPieceOfFurniture.java and HomePieceOfFurniture.java, cited HG:,
// CPF: and HPF:.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

test('the constants hold their Java values as soon as the core is loaded, before any piece is made (defect 31)', () => {
  const { PieceOfFurniture } = loadCore();
  assert.equal(PieceOfFurniture.DEFAULT_CUT_OUT_SHAPE, 'M0,0 v1 h1 v-1 z'); // PF:33
  assert.deepEqual(plain(PieceOfFurniture.IDENTITY_ROTATION), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]); // PF:37
  assert.equal(PieceOfFurniture.SHOW_BACK_FACE, 1); // PF:41, 0x01
  assert.equal(PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL, 2); // PF:45, 0x02
});

test('a group returns IDENTITY_ROTATION itself, a piece made without a rotation a copy of it (HG:607-609, CPF:834-835, 1011-1013) (defect 31)', () => {
  const page = loadCore();
  const { PieceOfFurniture, HomeFurnitureGroup, HomePieceOfFurniture, CatalogPieceOfFurniture } = page;
  const identity = PieceOfFurniture.IDENTITY_ROTATION;
  const catalogPiece = new CatalogPieceOfFurniture('Table', null, null, 100, 80, 75, 0, true, null, null, null, 0, null, null, 0, 0, 1,
    false);
  // the constant itself is set (the notEqual below also held when it was undefined, before the fix)
  assert.deepEqual(plain(identity), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  assert.notEqual(catalogPiece.getModelRotation(), identity); // CPF:1013, a deep clone
  assert.deepEqual(plain(catalogPiece.getModelRotation()), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  const group = new HomeFurnitureGroup(pageArray(page, [new HomePieceOfFurniture(catalogPiece)]), 'Group');
  assert.equal(group.getModelRotation(), identity); // HG:608
});

test('a group has no icon and no model, and a home piece\'s name may be set to null: the nullable returns (HG:538-543, 570-576, HPF:557-567)', () => {
  const page = loadCore();
  const { HomeFurnitureGroup, HomePieceOfFurniture, CatalogPieceOfFurniture } = page;
  const catalogPiece = new CatalogPieceOfFurniture('Table', null, null, 100, 80, 75, 0, true, null, null, null, 0, null, null, 0, 0, 1,
    false);
  const piece = new HomePieceOfFurniture(catalogPiece);
  const group = new HomeFurnitureGroup(pageArray(page, [piece]), 'Group');
  assert.equal(group.getIcon(), null); // HG:541-542, "Returns null."
  assert.equal(group.getModel(), null); // HG:573-574, "Returns null."
  piece.setName(null); // HPF:561-566: a null name is stored
  assert.equal(piece.getName(), null);
});
