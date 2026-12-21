// ComputerFiles (sh3djs/src/ComputerFiles.js, written for this fork, no Java original): the file names and the CSV text of "Open from computer",
// "Save to computer" and "Export to CSV". The values are the ones the feature promises (docs/FEATURES.md), not read from the code's output:
// Sweet Home 3D desktop reads a zip with a Home.xml entry named .sh3d (DefaultHomeInputStream.java:266-305 at bb90e71), and the CSV columns are the
// table's (FurnitureTablePanel.js). The DOM functions (chooseFile, download) are covered by tests/e2e/computer-files.spec.ts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ application: ['ComputerFiles.js'] });
const { ComputerFiles } = page;

test('homeNameFromFile drops a home extension of any case and a folder, nothing else', () => {
  assert.equal(ComputerFiles.homeNameFromFile('Casa ñ.sh3d'), 'Casa ñ');
  assert.equal(ComputerFiles.homeNameFromFile('Casa.SH3X'), 'Casa');
  assert.equal(ComputerFiles.homeNameFromFile('dir/Casa.sh3d'), 'Casa');
  assert.equal(ComputerFiles.homeNameFromFile('plan.v2.txt'), 'plan.v2.txt');
  assert.equal(ComputerFiles.homeNameFromFile('.sh3d'), '.sh3d');
});

test('homeFileName: the home name, else the opened file name, else "home", always with .sh3d', () => {
  assert.equal(ComputerFiles.homeFileName('Casa', 'default', undefined), 'Casa.sh3d');
  assert.equal(ComputerFiles.homeFileName('Casa.sh3x', 'default', undefined), 'Casa.sh3d');
  assert.equal(ComputerFiles.homeFileName('default', 'default', 'first'), 'first.sh3d');
  assert.equal(ComputerFiles.homeFileName(null, 'default', 'first.sh3x'), 'first.sh3d');
  assert.equal(ComputerFiles.homeFileName(null, 'default', ''), 'home.sh3d');
  assert.equal(ComputerFiles.homeFileName('', undefined, undefined), 'home.sh3d');
});

test('csvField quotes a field with a comma, a quote or a line break and doubles its quotes', () => {
  assert.equal(ComputerFiles.csvField('plain'), 'plain');
  assert.equal(ComputerFiles.csvField('a,b'), '"a,b"');
  assert.equal(ComputerFiles.csvField('say "hi"'), '"say ""hi"""');
  assert.equal(ComputerFiles.csvField('a\nb'), '"a\nb"');
  assert.equal(ComputerFiles.csvField('a\rb'), '"a\rb"');
});

test('furnitureCsv: BOM, titles of the visible columns, a row per piece, groups followed by their pieces', () => {
  const { Home, HomePieceOfFurniture, HomeFurnitureGroup, CatalogPieceOfFurniture } = page;
  const catalog = (name, w) => new CatalogPieceOfFurniture(name, null, null, w, 40, 50, 0, true, null, null, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 0, null, null, 0, 0, 1, false);
  const home = new Home();
  const a = new HomePieceOfFurniture(catalog('Mesa, "grande"', 120.456));
  const b = new HomePieceOfFurniture(catalog('Silla', 40));
  const c = new HomePieceOfFurniture(catalog('Lámpara', 10));
  home.addPieceOfFurniture(a);
  home.addPieceOfFurniture(new HomeFurnitureGroup([b, c], 'Grupo'));
  home.setFurnitureVisibleProperties(['NAME', 'WIDTH', 'MOVABLE', 'BOGUS']);
  const csv = ComputerFiles.furnitureCsv(home, (column) => `T-${column}`);
  assert.equal(csv, '\uFEFFT-NAME,T-WIDTH,T-MOVABLE\r\n"Mesa, ""grande""",120.46,true\r\nGrupo,40,true\r\nSilla,40,true\r\nLámpara,10,true\r\n');
});

test('pieceValue gives an empty text for what a piece lacks, and for an unknown column', () => {
  const { HomePieceOfFurniture, CatalogPieceOfFurniture } = page;
  const piece = new HomePieceOfFurniture(new CatalogPieceOfFurniture('X', null, null, 10, 10, 10, 0, true, null, null, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 0, null, null, 0, 0, 1, false));
  for (const column of ['CATALOG_ID', 'DESCRIPTION', 'CREATOR', 'LICENSE', 'LEVEL', 'COLOR', 'TEXTURE', 'PRICE', 'VALUE_ADDED_TAX_PERCENTAGE', 'VALUE_ADDED_TAX', 'PRICE_VALUE_ADDED_TAX_INCLUDED', 'NOPE']) {
    assert.equal(ComputerFiles.pieceValue(piece, column), '', column);
  }
  piece.setColor(0xFF00AA);
  assert.equal(ComputerFiles.pieceValue(piece, 'COLOR'), '#FF00AA');
  piece.setColor(0x0000AA);
  assert.equal(ComputerFiles.pieceValue(piece, 'COLOR'), '#0000AA');
  assert.equal(ComputerFiles.pieceValue(piece, 'ANGLE'), '0');
  assert.equal(ComputerFiles.pieceValue(piece, 'DOOR_OR_WINDOW'), 'false');
});
