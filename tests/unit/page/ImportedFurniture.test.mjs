// ImportedFurniture (sh3djs/src/view/ImportedFurniture.ts, the view project): the pure parts of the Import furniture wizard (spec
// docs/superpowers/specs/2026-12-22-import-wizard-design.md, section 3). There is no Java original except the lines cited below, all at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/swing/<file>`): FileContentManager.java (FCM) for the name of a piece and
// ImportedFurnitureWizardStepsPanel.java (IFWSP) for the rotation and the size that follows it. The other expected values come from the spec
// (section 3.1, the files the wizard reads) and from the rulings of the plan's pre-flight (IW-P3: a path is stored as written; IW-P11).
import test from 'node:test';
import assert from 'node:assert/strict';
import { zipOf } from '../support/zip-builder.mjs';
import { plain } from '../support/core.mjs';
import { modelPage } from '../support/model-corpus.mjs';
import { archiveOfCase, loadObj } from '../support/obj-cases.mjs';

const page = modelPage();
const { ImportedFurniture, ZipArchive, FurnitureCatalog, FurnitureCategory, BlobURLContent, Group3D } = page;
const f = Math.fround;
const IDENTITY = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const bytes = (text) => new Uint8Array(Buffer.from(text));

/** The entries of a ZIP, name to text (entries are read back with the page's ZipArchive). */
function entriesOf(zip) {
  const archive = ZipArchive.read(zip);
  return Object.fromEntries(archive.entries(/(?:)/).map((entry) => [entry.name, Buffer.from(entry.bytes()).toString('latin1')]));
}

/** The model of the files, loaded by the OBJ loader of a page of its own (a loader keeps what it loaded), with that page's ImportedFurniture. */
function loaded(files) {
  const own = modelPage();
  const outcome = loadObj(own, archiveOfCase(files));
  assert.deepEqual(outcome.thrown, []);
  return { model: outcome.model, ImportedFurniture: own.ImportedFurniture, page: own };
}

/** A box of 100 x 50 x 20 (x, y, z), loaded by the page's OBJ loader. */
function box() {
  const text = 'v 0 0 0\nv 100 0 0\nv 100 50 0\nv 0 50 0\nv 0 0 20\nv 100 0 20\nv 100 50 20\nv 0 50 20\n'
    + 'f 1 2 3 4\nf 5 6 7 8\nf 1 2 6 5\nf 3 4 8 7\nf 1 4 8 5\nf 2 3 7 6\n';
  return loaded({ 'm.obj': text });
}

test('kindOf tells a model, an archive, a material, an image and any other file by its extension, whatever its case (spec 3.1)', () => {
  const kinds = (names) => names.map((name) => ImportedFurniture.kindOf(name));
  assert.deepEqual(kinds(['Chair.OBJ', 'a.dae', 'b.3ds']), ['model', 'model', 'model']);
  assert.deepEqual(kinds(['x.zip', 'y.KMZ']), ['archive', 'archive']);
  assert.deepEqual(kinds(['m.mtl']), ['material']);
  assert.deepEqual(kinds(['t.png', 't.JPG', 't.jpeg', 't.gif', 't.bmp']), ['image', 'image', 'image', 'image', 'image']);
  assert.deepEqual(kinds(['readme.txt', 'noext']), ['other', 'other']);
});

test('presentationName is the name without its last extension, as FileContentManager.getPresentationName (FCM:503-509)', () => {
  const names = (list) => list.map((name) => ImportedFurniture.presentationName(name));
  // FCM:505-507: lastIndexOf('.') and substring(0, pointIndex), which leaves a name with no point as it is and empties '.hidden' (point at 0)
  assert.deepEqual(names(['box.zip', 'a.b.obj', 'noext', '.hidden']), ['box', 'a.b', 'noext', '']);
});

test('modelEntry is the first .obj, else .dae, else .3ds entry, not counting folders, hidden names and __MACOSX (spec 3.1)', () => {
  const entry = (list) => ImportedFurniture.modelEntry(list);
  assert.equal(entry(['__MACOSX/._model.obj', 'textures/', '._a.obj', 'b.dae', 'dir/c.OBJ', 'd.3ds']), 'dir/c.OBJ');
  assert.equal(entry(['a.3ds', 'b.dae']), 'b.dae');
  assert.equal(entry(['a.3ds']), 'a.3ds');
  assert.equal(entry(['x/__MACOSX/b.obj', 'second.obj', 'first.obj']), 'second.obj'); // archive order, a __MACOSX folder at any depth
  assert.equal(entry([]), null);
  assert.equal(entry(['x.txt']), null);
});

test('modelArchive stores a file named by any of the keys of an MTL (map_Kd, map_Ka, map_Ks, map_d, map_bump, bump, norm, refl) at its path, and by no other key (spec 3.1)', () => {
  const keys = ['map_Kd', 'map_Ka', 'map_Ks', 'map_d', 'map_bump', 'bump', 'norm', 'refl'];
  const mtl = `${keys.map((key, i) => `${key} t${i}\\img${i}.png`).join('\n')}\nmap_Ns t9\\img9.png\nmap_Kd\nKd 1 1 1\n`;
  const files = [{ name: 'm.obj', bytes: bytes('mtllib m.mtl\nv 0 0 0\n') }, { name: 'm.mtl', bytes: bytes(mtl) },
    ...[0, 1, 2, 3, 4, 5, 6, 7, 9].map((i) => ({ name: `img${i}.png`, bytes: bytes(`I${i}`) }))];
  const entries = entriesOf(ImportedFurniture.modelArchive(files, new Date(2026, 11, 22)).bytes);
  for (let i = 0; i < 8; i++) {
    assert.equal(entries[`t${i}\\img${i}.png`], `I${i}`, keys[i]);
  }
  assert.equal(Object.hasOwn(entries, 't9\\img9.png'), false); // map_Ns is not one of the keys
  // an mtllib line in an MTL and a map line in an OBJ name nothing
  const other = ImportedFurniture.modelArchive([{ name: 'm.obj', bytes: bytes('map_Kd d\\img0.png\n') }, { name: 'm.mtl', bytes: bytes('mtllib e\\img0.png\n') },
    { name: 'img0.png', bytes: bytes('I') }], new Date(2026, 11, 22));
  assert.deepEqual(Object.keys(entriesOf(other.bytes)).sort(), ['img0.png', 'm.mtl', 'm.obj']);
});

test('modelArchive zips the model file with the MTL and image files chosen with it, and stores a file an OBJ or an MTL names by a path at that path as written (spec 3.1, IW-P3)', () => {
  const obj = 'mtllib parts\\box.mtl\nv 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n';
  const files = [
    { name: 'box.obj', bytes: bytes(obj) },
    { name: 'box.mtl', bytes: bytes('newmtl m\nmap_Kd tex/wood.png\n') },
    { name: 'wood.png', bytes: bytes('PNG') },
    { name: 'readme.txt', bytes: bytes('hello') },
  ];
  const archive = ImportedFurniture.modelArchive(files, new Date(2026, 11, 22));
  assert.equal(archive.entry, 'box.obj');
  assert.equal(archive.name, 'box');
  const entries = entriesOf(archive.bytes);
  // the loaders look an entry up as written: the MTL as `parts\box.mtl` (backslash kept), the texture as `tex/wood.png`
  assert.deepEqual(Object.keys(entries).sort(), ['box.mtl', 'box.obj', 'parts\\box.mtl', 'tex/wood.png', 'wood.png']);
  assert.equal(entries['box.obj'], obj);
  assert.equal(entries['parts\\box.mtl'], 'newmtl m\nmap_Kd tex/wood.png\n');
  assert.equal(entries['tex/wood.png'], 'PNG');
  assert.equal(entries['wood.png'], 'PNG');
  assert.equal(Object.hasOwn(entries, 'readme.txt'), false);
});

test('modelArchive refuses to write a path with .. or an absolute path, and keeps a file name with spaces (IW-P3, IW-P11)', () => {
  const files = [
    { name: 'm.obj', bytes: bytes('mtllib ..\\evil.mtl /abs/evil.mtl C:\\evil.mtl my model.mtl\nmtllib x y\nmtllib my model.mtl\nv 0 0 0\n') },
    { name: 'evil.mtl', bytes: bytes('newmtl e\nmap_Kd ../up.png\nmap_Ka /abs/up.png\nmap_Ks D:\\up.png\nmap_Kd -s 1 1 1 sub dir/my tex.png\nmap_d -o 0 0 0 up.png\nmap_Kd -unknown 1 up.png\nmap_Kd -unknown 1 none.png\nmap_Kd up.png ..\n') },
    { name: 'my model.mtl', bytes: bytes('newmtl m\nmap_Kd   other.png\n') },
    { name: 'up.png', bytes: bytes('U') },
    { name: 'my tex.png', bytes: bytes('T') },
    { name: 'other.png', bytes: bytes('O') },
  ];
  const entries = entriesOf(ImportedFurniture.modelArchive(files, new Date(2026, 11, 22)).bytes);
  // the whole mtllib line is the file name with spaces when no word of it is a chosen file; each map line gives its shortest chosen end
  assert.deepEqual(Object.keys(entries).sort(), ['evil.mtl', 'm.obj', 'my model.mtl', 'my tex.png', 'other.png', 'sub dir/my tex.png', 'up.png']);
  for (const name of Object.keys(entries)) {
    assert.equal(name.includes('..') || name.startsWith('/') || /^[A-Za-z]:/.test(name), false, name);
  }
});

test('modelArchive reads a DAE or a 3DS file and an MTL without an OBJ model: they are zipped at their own names (spec 3.1)', () => {
  const dae = ImportedFurniture.modelArchive([{ name: 'Table.DAE', bytes: bytes('<COLLADA/>') }, { name: 'tex.JPG', bytes: bytes('J') }], new Date(2026, 11, 22));
  assert.deepEqual([dae.entry, dae.name, Object.keys(entriesOf(dae.bytes)).sort()], ['Table.DAE', 'Table', ['Table.DAE', 'tex.JPG']]);
  const max = ImportedFurniture.modelArchive([{ name: 'a.3ds', bytes: bytes('x') }], new Date(2026, 11, 22));
  assert.deepEqual([max.entry, max.name], ['a.3ds', 'a']);
});

test('modelArchive uses a chosen ZIP as it is, with its first model entry and its own name (spec 3.1)', () => {
  const zip = new Uint8Array(zipOf([{ name: 'm/chair.obj', data: Buffer.from('v 0 0 0') }, { name: 'm/chair.mtl', data: Buffer.from('newmtl a') }]));
  const archive = ImportedFurniture.modelArchive([{ name: 'chair.zip', bytes: zip }], new Date(2026, 11, 22));
  assert.equal(archive.bytes, zip); // the same bytes
  assert.deepEqual([archive.entry, archive.name], ['m/chair.obj', 'chair']);
  const kmz = ImportedFurniture.modelArchive([{ name: 'Sofa.KMZ', bytes: new Uint8Array(zipOf([{ name: 'doc.kml', data: Buffer.from('<kml/>') }, { name: 'models/sofa.dae', data: Buffer.from('<COLLADA/>') }])) }],
    new Date(2026, 11, 22));
  assert.deepEqual([kmz.entry, kmz.name], ['models/sofa.dae', 'Sofa']);
});

test('modelArchive answers "read" for a ZIP that has no model or cannot be read, and "format" for files that are not one model or one archive (spec 3.1)', () => {
  const time = new Date(2026, 11, 22);
  const modelArchive = (files) => ImportedFurniture.modelArchive(files, time);
  const noModel = new Uint8Array(zipOf([{ name: 'readme.txt', data: Buffer.from('x') }]));
  assert.equal(modelArchive([{ name: 'empty.zip', bytes: noModel }]), 'read');
  const broken = new Uint8Array(4 + 60).fill(0xFF);
  broken.set([0x50, 0x4B, 0x03, 0x04]);
  assert.equal(modelArchive([{ name: 'broken.zip', bytes: broken }]), 'read');
  const one = { name: 'a.obj', bytes: bytes('v 0 0 0') };
  assert.equal(modelArchive([]), 'format');
  assert.equal(modelArchive([{ name: 'readme.txt', bytes: bytes('x') }]), 'format');
  assert.equal(modelArchive([one, { name: 'b.obj', bytes: bytes('v 0 0 0') }]), 'format');
  assert.equal(modelArchive([{ name: 'a.zip', bytes: noModel }, { name: 'b.png', bytes: bytes('P') }]), 'format');
  assert.equal(modelArchive([{ name: 'a.zip', bytes: noModel }, { name: 'b.zip', bytes: noModel }]), 'format');
  assert.equal(modelArchive([{ name: 'm.mtl', bytes: bytes('newmtl a') }]), 'format');
  assert.equal(modelArchive([one, { name: 'a.dae', bytes: bytes('x') }]), 'format');
});

test('modelArchive answers "read" when the files cannot be zipped (an entry name too long for a ZIP)', () => {
  const name = `${'x'.repeat(70000)}.obj`;
  assert.equal(ImportedFurniture.modelArchive([{ name, bytes: bytes('v 0 0 0') }], new Date(2026, 11, 22)), 'read');
});

test('entryURL is jar:, the archive URL, !/ and the entry encoded as Java\'s URLEncoder does, with %20 for a space and / kept (spec 3.1)', () => {
  assert.equal(ImportedFurniture.entryURL('blob:x', "my chair/a(1)!~'.obj"), 'jar:blob:x!/my%20chair/a%281%29%21%7E%27.obj');
  // URLEncoder leaves letters, digits and . - * _ alone, and writes the UTF-8 bytes of the other characters
  assert.equal(ImportedFurniture.entryURL('blob:y', 'Ab0.-*_/é+&.dae'), 'jar:blob:y!/Ab0.-*_/%C3%A9%2B%26.dae');
});

test('turn multiplies the turn by the rotation, the turn on the left, each entry a float (IFWSP:325-331, 346-348, 363-365, 380-382)', () => {
  const c = Math.cos(-Math.PI / 2);
  // IFWSP:330-331: leftRotation.rotY(-90 degrees), then leftRotation.mul(oldTransform); Transform3D.rotY sets [cos 0 sin; 0 1 0; -sin 0 cos]
  assert.deepEqual(plain(ImportedFurniture.turn(IDENTITY, 'Y', -90)), [[f(c), 0, -1], [0, 1, 0], [1, 0, f(c)]]);
  // IFWSP:364-365: rotX(90 degrees) multiplies the old rotation on its left: Y then X is not X then Y
  const yThenX = ImportedFurniture.turn(ImportedFurniture.turn(IDENTITY, 'Y', 90), 'X', 90);
  const expected = [[0, 0, 1], [1, 0, 0], [0, 1, 0]];
  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < 3; column++) {
      assert.ok(Math.abs(yThenX[row][column] - expected[row][column]) < 1e-6, `${row},${column}`);
    }
  }
  // four quarter turns come back
  let rotation = IDENTITY;
  for (let i = 0; i < 4; i++) {
    rotation = ImportedFurniture.turn(rotation, 'Y', 90);
  }
  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < 3; column++) {
      assert.ok(Math.abs(rotation[row][column] - IDENTITY[row][column]) < 1e-6, `${row},${column}`);
    }
  }
  // IFWSP:364: rotX(-1 degree under Shift) sets m12 = -sin
  assert.equal(ImportedFurniture.turn(IDENTITY, 'X', 1)[1][2], f(-Math.sin(Math.PI / 180)));
  // the entries are floats
  assert.equal(ImportedFurniture.turn(IDENTITY, 'Y', 1)[0][2], f(Math.sin(Math.PI / 180)));
});

test('sizeAfterRotation gives the size of the model under the new rotation, the old one undone and the size scaled (IFWSP:1804-1838)', () => {
  const { model, ImportedFurniture } = box();
  const quarter = ImportedFurniture.turn(IDENTITY, 'Y', 90);
  const near = (actual, expected) => {
    assert.equal(actual.length, 3);
    for (let i = 0; i < 3; i++) {
      assert.ok(Math.abs(actual[i] - expected[i]) < 1e-3, `${i}: ${actual[i]} for ${expected[i]}`);
    }
  };
  // 1806-1832: a quarter turn about Y swaps the width and the depth
  near(ImportedFurniture.sizeAfterRotation(model, IDENTITY, quarter, 100, 50, 20), [20, 50, 100]);
  // the sizes asked for are scaled: a model made 200 wide turns 200 deep
  near(ImportedFurniture.sizeAfterRotation(model, IDENTITY, quarter, 200, 50, 20), [20, 50, 200]);
  // back from the old rotation to the identity
  near(ImportedFurniture.sizeAfterRotation(model, quarter, IDENTITY, 20, 50, 200), [200, 50, 20]);
});

test('sizeAfterRotation gives null for an empty model (IFWSP:1834-1836: the IllegalArgumentException of an empty model is ignored)', () => {
  assert.equal(ImportedFurniture.sizeAfterRotation(new Group3D(), IDENTITY, ImportedFurniture.turn(IDENTITY, 'Y', 90), 100, 50, 20), null);
});

test('sizeAfterRotation gives null when the old rotation cannot be undone', () => {
  const { model, ImportedFurniture } = box();
  assert.equal(ImportedFurniture.sizeAfterRotation(model, [[0, 0, 0], [0, 0, 0], [0, 0, 0]], IDENTITY, 100, 50, 20), null);
});

/** A model of one shape per material name. */
function modelOf(...names) {
  const text = `mtllib m.mtl\nv 0 0 0\nv 1 0 0\nv 0 1 0\n${names.map((name) => `usemtl ${name}\nf 1 2 3\n`).join('')}`;
  const mtl = names.map((name) => `newmtl ${name}\nKd 1 0 0\n`).join('');
  return loaded({ 'm.obj': text, 'm.mtl': mtl });
}

test('hasEdgeColorMaterial tells whether a material of the model has a name that starts with edge_color (ModelManager.EDGE_COLOR_MATERIAL_PREFIX)', () => {
  const has = (...names) => {
    const { model, ImportedFurniture } = modelOf(...names);
    return ImportedFurniture.hasEdgeColorMaterial(model);
  };
  assert.equal(has('edge_color0'), true);
  assert.equal(has('red', 'edge_colorX'), true);
  assert.equal(has('red'), false);
  assert.equal(has('my_edge_color'), false);
  assert.equal(ImportedFurniture.hasEdgeColorMaterial(new Group3D()), false);
});

test('hasEdgeColorMaterial looks into a shared group and a shape with no appearance', () => {
  const { Group3D, Link3D, SharedGroup3D, Shape3D } = page;
  const shared = new SharedGroup3D();
  shared.addChild(new Shape3D());
  const root = new Group3D();
  root.addChild(new Link3D(shared));
  assert.equal(ImportedFurniture.hasEdgeColorMaterial(root), false); // a shape with no appearance has no material
  const named = modelOf('edge_color1');
  const { Group3D: NamedGroup, Link3D: NamedLink, SharedGroup3D: NamedShared } = named.page;
  const sharedNamed = new NamedShared();
  sharedNamed.addChild(named.model);
  const rootNamed = new NamedGroup();
  rootNamed.addChild(new NamedLink(sharedNamed));
  assert.equal(named.ImportedFurniture.hasEdgeColorMaterial(rootNamed), true);
  assert.equal(ImportedFurniture.hasEdgeColorMaterial(new Link3D(null)), false);
});

test('defaultCategory is the catalog\'s category of that name, else a new category the catalog does not hold', () => {
  const catalog = new FurnitureCatalog();
  const user = new FurnitureCategory('User');
  catalog.add(user, new page.CatalogPieceOfFurniture('A', null, null, 40, 40, 90, 0, true, null, null, null, 0, null, null, 0, 0, 1, false));
  assert.equal(ImportedFurniture.defaultCategory(catalog, 'User'), catalog.getCategory(0));
  assert.equal(catalog.getCategory(0).getName(), user.getName());
  const empty = new FurnitureCatalog();
  const created = ImportedFurniture.defaultCategory(empty, 'User');
  assert.equal(created.getName(), 'User');
  assert.equal(empty.getCategoriesCount(), 0);
  assert.equal(ImportedFurniture.defaultCategory(catalog, 'Other').getName(), 'Other');
  assert.equal(catalog.getCategoriesCount(), 1);
});

test('iconContent turns the data URL of a PNG into the content of a blob of type image/png', async () => {
  const content = ImportedFurniture.iconContent('data:image/png;base64,iVBORw0KGgo=');
  assert.ok(content instanceof BlobURLContent);
  const blob = await new Promise((resolve) => content.getBlob({ blobReady: resolve, blobError: () => resolve(null), urlError: () => resolve(null) }));
  assert.equal(blob.type, 'image/png');
  assert.deepEqual([...new Uint8Array(await blob.arrayBuffer())], [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  // the length of the base64 text decides the last bytes: no padding, one or two characters of padding
  const read = async (url) => {
    const c = ImportedFurniture.iconContent(url);
    const b = await new Promise((resolve) => c.getBlob({ blobReady: resolve, blobError: () => resolve(null), urlError: () => resolve(null) }));
    return [...new Uint8Array(await b.arrayBuffer())];
  };
  assert.deepEqual(await read('data:image/png;base64,QUJD'), [0x41, 0x42, 0x43]);
  assert.deepEqual(await read('data:image/png;base64,QUI='), [0x41, 0x42]);
  assert.deepEqual(await read('data:image/png;base64,QQ=='), [0x41]);
});

test('modelArchive stores an mtllib file name with its blanks exactly as the OBJ loader asks for it (two spaces in a row)', () => {
  const files = [{ name: 'm.obj', bytes: bytes('mtllib sub\\my  model.mtl\nv 0 0 0\n') }, { name: 'my  model.mtl', bytes: bytes('newmtl a\n') }];
  const entries = entriesOf(ImportedFurniture.modelArchive(files, new Date(2026, 11, 22)).bytes);
  assert.deepEqual(Object.keys(entries).sort(), ['m.obj', 'my  model.mtl', 'sub\\my  model.mtl']);
});

test('modelArchive reads the lines of an OBJ ended by CR or CRLF, and stores both files of an mtllib line that names two (Task 1 re-review)', () => {
  const obj = 'mtllib sub/a.mtl sub/b.mtl\rmtllib x/c.mtl\r\nv 0 0 0\n';
  const files = [{ name: 'm.obj', bytes: bytes(obj) }, { name: 'a.mtl', bytes: bytes('newmtl a\n') }, { name: 'b.mtl', bytes: bytes('newmtl b\n') },
    { name: 'c.mtl', bytes: bytes('newmtl c\n') }];
  const entries = entriesOf(ImportedFurniture.modelArchive(files, new Date(2026, 11, 22)).bytes);
  assert.deepEqual(Object.keys(entries).sort(), ['a.mtl', 'b.mtl', 'c.mtl', 'm.obj', 'sub/a.mtl', 'sub/b.mtl', 'x/c.mtl']);
  assert.equal(entries['sub/b.mtl'], 'newmtl b\n');
});

test('modelArchive reports "read" only for the ZIP library\'s own failures: any other error is thrown (a file with no bytes is a bug)', () => {
  assert.throws(() => ImportedFurniture.modelArchive([{ name: 'a.obj', bytes: null }], new Date(2026, 11, 22)), { name: 'TypeError' });
  assert.throws(() => ImportedFurniture.modelArchive([{ name: 'a.zip', bytes: null }], new Date(2026, 11, 22)), { name: 'TypeError' });
});
