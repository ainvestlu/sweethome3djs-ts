// Unit tests of bin/lib/vegetation-catalog.mjs (the assets-in-repo brief, ruling AR-1: the converted Poly Haven models are committed as ONE catalogue in
// assets/polyhaven/, and the tool writes that folder from a converter output). The tool reads <catalogue>/PolyHavenCatalog.json, models/ and icons/ and the list
// sh3djs/resources/vegetation-list.json, writes <out>/PolyHavenCatalog.json (every piece, the listed ones under the list's category, the paths relative to the page:
// assets/polyhaven/models/<id>.zip!/model.obj and assets/polyhaven/icons/<id>.png), copies the models and icons, and exits 1 naming any problem of the data.
// The fixture tests/unit/fixtures/vegetation-catalogue/ holds three fake pieces (a bush, a tree, a chair) in the converted catalogue's format.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TOOL = join(ROOT, 'bin', 'lib', 'vegetation-catalog.mjs');
const FIXTURE = join(ROOT, 'tests', 'unit', 'fixtures', 'vegetation-catalogue');
const COMMITTED_LIST = join(ROOT, 'sh3djs', 'resources', 'vegetation-list.json');
const COMMITTED_CATALOGUE = join(ROOT, 'assets', 'polyhaven');

/** The pieces of a furniture catalogue's JSON: index -> {key: value}. */
const piecesOf = (document) => {
  const pieces = new Map();
  for (const [key, value] of Object.entries(document)) {
    const match = /^(.+)#(\d+)$/.exec(key);
    if (match !== null) {
      if (!pieces.has(match[2])) pieces.set(match[2], {});
      pieces.get(match[2])[match[1]] = value;
    }
  }
  return pieces;
};

/** Runs the tool with <args>; returns its exit code and outputs. */
const run = (args) => {
  const result = spawnSync(process.execPath, [TOOL, ...args], { encoding: 'utf8' });
  return { code: result.status, stdout: result.stdout, stderr: result.stderr };
};

/** A scratch folder with a list file of <categories>; removed by the caller. */
const scratchWithList = (categories) => {
  const dir = mkdtempSync(join(tmpdir(), 'vegetation-test-'));
  const list = join(dir, 'list.json');
  writeFileSync(list, JSON.stringify({ description: 'test', categories }));
  return { dir, list, out: join(dir, 'polyhaven') };
};

test('every piece is kept in the order of the catalogue, renumbered from 1: the listed ones under the list\'s category, the others under their own, the asset paths, every other key as the catalogue has it', () => {
  const { dir, list, out } = scratchWithList({ Trees: ['alpha_tree'], 'Shrubs and hedges': ['beta_bush'] });
  try {
    const { code, stderr } = run(['--catalogue', FIXTURE, '--out', out, '--list', list]);
    assert.equal(code, 0, stderr);
    const catalogue = JSON.parse(readFileSync(join(out, 'PolyHavenCatalog.json'), 'utf8'));
    const keys = Object.keys(catalogue).filter((key) => /#\d+$/.test(key));
    assert.deepEqual([...new Set(keys.map((key) => key.split('#').pop()))].sort(), ['1', '2', '3'], 'three pieces, numbered 1 to 3');
    assert.equal(catalogue['id#1'], 'polyhaven#beta_bush');
    assert.equal(catalogue['category#1'], 'Shrubs and hedges');
    assert.equal(catalogue['model#1'], 'assets/polyhaven/models/beta_bush.zip!/model.obj');
    assert.equal(catalogue['icon#1'], 'assets/polyhaven/icons/beta_bush.png');
    assert.equal(catalogue['tags#1'], 'nature, plants');
    assert.equal(catalogue['id#2'], 'polyhaven#alpha_tree');
    assert.equal(catalogue['category#2'], 'Trees');
    assert.equal(catalogue['model#2'], 'assets/polyhaven/models/alpha_tree.zip!/model.obj');
    assert.equal(catalogue['icon#2'], 'assets/polyhaven/icons/alpha_tree.png');
    assert.equal(catalogue['name#2'], 'Alpha Tree');
    assert.equal(catalogue['width#2'], '300');
    assert.equal(catalogue['height#2'], '450');
    assert.equal(catalogue['creator#2'], 'Someone Else');
    assert.equal(catalogue['id#3'], 'polyhaven#gamma_chair');
    assert.equal(catalogue['category#3'], 'Poly Haven - Furniture', 'a piece the list does not name keeps its own category');
    assert.equal(catalogue['model#3'], 'assets/polyhaven/models/gamma_chair.zip!/model.obj');
    // the same keys per piece as the catalogue gives it
    const source = piecesOf(JSON.parse(readFileSync(join(FIXTURE, 'PolyHavenCatalog.json'), 'utf8')));
    const written = piecesOf(catalogue);
    for (const [from, to] of [['1', '1'], ['2', '2'], ['3', '3']]) {
      assert.deepEqual(Object.keys(written.get(to)).sort(), Object.keys(source.get(from)).sort());
    }
    // the catalogue's own keys are the source's
    assert.equal(catalogue.id, 'PolyHaven#Models');
    assert.equal(catalogue.provider, 'polyhaven.com');
    assert.equal(catalogue.license, 'CC0 (Poly Haven)');
    assert.equal(typeof catalogue.name, 'string');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the models and icons of every piece are copied, byte for byte, and nothing else', () => {
  const { dir, list, out } = scratchWithList({ Trees: ['alpha_tree'], Plants: ['beta_bush'] });
  try {
    assert.equal(run(['--catalogue', FIXTURE, '--out', out, '--list', list]).code, 0);
    assert.deepEqual(readdirSync(out).sort(), ['PolyHavenCatalog.json', 'icons', 'models']);
    assert.deepEqual(readdirSync(join(out, 'models')).sort(), ['alpha_tree.zip', 'beta_bush.zip', 'gamma_chair.zip']);
    assert.deepEqual(readdirSync(join(out, 'icons')).sort(), ['alpha_tree.png', 'beta_bush.png', 'gamma_chair.png']);
    for (const file of ['models/alpha_tree.zip', 'models/gamma_chair.zip', 'icons/alpha_tree.png', 'icons/beta_bush.png']) {
      assert.deepEqual(readFileSync(join(out, file)), readFileSync(join(FIXTURE, file)), file);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a second run replaces the catalogue, the models and the icons (a piece gone from the converter output is gone) and leaves the rest of the folder alone', () => {
  const { dir, list, out } = scratchWithList({ Trees: ['alpha_tree'], Plants: ['beta_bush'] });
  try {
    assert.equal(run(['--catalogue', FIXTURE, '--out', out, '--list', list]).code, 0);
    writeFileSync(join(out, 'other.txt'), 'kept');
    writeFileSync(join(out, 'models', 'stale.zip'), 'old');
    assert.equal(run(['--catalogue', FIXTURE, '--out', out, '--list', list]).code, 0);
    assert.deepEqual(readdirSync(join(out, 'models')).sort(), ['alpha_tree.zip', 'beta_bush.zip', 'gamma_chair.zip']);
    assert.equal(readFileSync(join(out, 'other.txt'), 'utf8'), 'kept');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

/** A copy of the fixture catalogue in <dir>/catalogue whose JSON is <edit>(parsed JSON); returns its path. */
const editedCatalogue = (dir, edit) => {
  const catalogue = join(dir, 'catalogue');
  mkdirSync(join(catalogue, 'models'), { recursive: true });
  mkdirSync(join(catalogue, 'icons'), { recursive: true });
  for (const id of ['alpha_tree', 'beta_bush', 'gamma_chair']) {
    writeFileSync(join(catalogue, 'models', `${id}.zip`), readFileSync(join(FIXTURE, 'models', `${id}.zip`)));
    writeFileSync(join(catalogue, 'icons', `${id}.png`), readFileSync(join(FIXTURE, 'icons', `${id}.png`)));
  }
  const document = JSON.parse(readFileSync(join(FIXTURE, 'PolyHavenCatalog.json'), 'utf8'));
  writeFileSync(join(catalogue, 'PolyHavenCatalog.json'), JSON.stringify(edit(document)));
  return catalogue;
};

test('a listed id that is not in the catalogue: exit 1, its name on stderr, and nothing written', () => {
  const { dir, list, out } = scratchWithList({ Trees: ['alpha_tree', 'delta_tree'], Plants: ['beta_bush'] });
  try {
    const { code, stderr } = run(['--catalogue', FIXTURE, '--out', out, '--list', list]);
    assert.equal(code, 1);
    assert.match(stderr, /delta_tree/);
    assert.ok(!existsSync(out));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a piece (listed or not) whose model or icon file is missing: exit 1 and its name', () => {
  const { dir, list, out } = scratchWithList({ Trees: ['alpha_tree'] });
  try {
    for (const [file, id] of [['models/gamma_chair.zip', 'gamma_chair'], ['icons/gamma_chair.png', 'gamma_chair'], ['models/alpha_tree.zip', 'alpha_tree'], ['icons/beta_bush.png', 'beta_bush']]) {
      const catalogue = editedCatalogue(dir, (document) => document);
      rmSync(join(catalogue, file));
      const { code, stderr } = run(['--catalogue', catalogue, '--out', out, '--list', list]);
      assert.equal(code, 1, file);
      assert.match(stderr, new RegExp(id), file);
      assert.ok(!existsSync(out));
      rmSync(catalogue, { recursive: true, force: true });
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('an id twice in the catalogue (two pieces with the same id, as two catalogues would load it) is refused: exit 1 naming it', () => {
  const { dir, list, out } = scratchWithList({ Trees: ['alpha_tree'] });
  try {
    const catalogue = editedCatalogue(dir, (document) => ({ ...document, 'id#4': 'polyhaven#alpha_tree', 'name#4': 'Again', 'category#4': 'Poly Haven - Trees', 'model#4': 'polyhaven/models/alpha_tree.zip!/model.obj', 'icon#4': 'polyhaven/icons/alpha_tree.png' }));
    const { code, stderr } = run(['--catalogue', catalogue, '--out', out, '--list', list]);
    assert.equal(code, 1);
    assert.match(stderr, /alpha_tree.*twice|twice.*alpha_tree/);
    assert.ok(!existsSync(out));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a piece whose id is not polyhaven# and a plain name, or whose model entry is not a plain file name: exit 1 naming it', () => {
  const { dir, list, out } = scratchWithList({ Trees: ['alpha_tree'] });
  try {
    for (const [edit, named] of [
      [(d) => ({ ...d, 'id#3': 'polyhaven#../gamma_chair' }), /\.\.\/gamma_chair/],
      [(d) => ({ ...d, 'id#3': 'other#gamma_chair' }), /other#gamma_chair/],
      [(d) => ({ ...d, 'model#3': 'polyhaven/models/gamma_chair.zip!/../x.obj' }), /gamma_chair/],
    ]) {
      const catalogue = editedCatalogue(dir, edit);
      const { code, stderr } = run(['--catalogue', catalogue, '--out', out, '--list', list]);
      assert.equal(code, 1);
      assert.match(stderr, named);
      rmSync(catalogue, { recursive: true, force: true });
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a piece whose id has capitals (the converter has 34, ArmChair_01) is kept, its files are copied and its paths written', () => {
  const { dir, list, out } = scratchWithList({ Trees: ['alpha_tree'] });
  try {
    const catalogue = editedCatalogue(dir, (document) => ({ ...document, 'id#3': 'polyhaven#Gamma_Chair_01', 'model#3': 'polyhaven/models/Gamma_Chair_01.zip!/model.obj', 'icon#3': 'polyhaven/icons/Gamma_Chair_01.png' }));
    writeFileSync(join(catalogue, 'models', 'Gamma_Chair_01.zip'), readFileSync(join(FIXTURE, 'models', 'gamma_chair.zip')));
    writeFileSync(join(catalogue, 'icons', 'Gamma_Chair_01.png'), readFileSync(join(FIXTURE, 'icons', 'gamma_chair.png')));
    const { code, stderr } = run(['--catalogue', catalogue, '--out', out, '--list', list]);
    assert.equal(code, 0, stderr);
    const written = JSON.parse(readFileSync(join(out, 'PolyHavenCatalog.json'), 'utf8'));
    assert.equal(written['id#3'], 'polyhaven#Gamma_Chair_01');
    assert.equal(written['model#3'], 'assets/polyhaven/models/Gamma_Chair_01.zip!/model.obj');
    assert.equal(written['icon#3'], 'assets/polyhaven/icons/Gamma_Chair_01.png');
    assert.ok(existsSync(join(out, 'models', 'Gamma_Chair_01.zip')) && existsSync(join(out, 'icons', 'Gamma_Chair_01.png')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('--out equal to, inside or around --catalogue: exit 2 before anything is deleted', () => {
  const { dir, list } = scratchWithList({ Trees: ['alpha_tree'] });
  try {
    const catalogue = editedCatalogue(dir, (document) => document);
    mkdirSync(join(catalogue, 'inner'));
    for (const out of [catalogue, join(catalogue, 'inner'), join(catalogue, 'models'), dir, join(catalogue, '..', 'catalogue', '.')]) {
      const { code, stderr } = run(['--catalogue', catalogue, '--out', out, '--list', list]);
      assert.equal(code, 2, out);
      assert.match(stderr, /--out/);
      assert.ok(existsSync(join(catalogue, 'models', 'alpha_tree.zip')), `${out}: the source is intact`);
      assert.ok(existsSync(join(catalogue, 'icons', 'alpha_tree.png')));
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('--out whose models or icons folder is, or leads into, the catalogue\'s (a symbolic link): exit 2 before anything is deleted', () => {
  const { dir, list } = scratchWithList({ Trees: ['alpha_tree'] });
  try {
    const catalogue = editedCatalogue(dir, (document) => document);
    for (const sub of ['models', 'icons']) {
      const out = join(dir, `linked-${sub}`);
      mkdirSync(out);
      symlinkSync(join(catalogue, sub), join(out, sub));
      const { code, stderr } = run(['--catalogue', catalogue, '--out', out, '--list', list]);
      assert.equal(code, 2, sub);
      assert.match(stderr, /--out/);
      assert.ok(existsSync(join(catalogue, 'models', 'alpha_tree.zip')) && existsSync(join(catalogue, 'icons', 'alpha_tree.png')), `${sub}: the source is intact`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('--out whose models or icons folder is where the catalogue\'s own models or icons link to (the dangerous direction): exit 2, every source file intact', () => {
  const { dir, list } = scratchWithList({ Trees: ['alpha_tree'] });
  try {
    for (const sub of ['models', 'icons']) {
      const base = join(dir, sub);
      mkdirSync(base);
      const catalogue = editedCatalogue(base, (document) => document);
      const out = join(base, 'out');
      mkdirSync(join(out, sub), { recursive: true });
      const before = readdirSync(join(catalogue, sub)).sort();
      rmSync(join(catalogue, sub), { recursive: true });
      symlinkSync(join(out, sub), join(catalogue, sub));
      for (const name of before) writeFileSync(join(out, sub, name), readFileSync(join(FIXTURE, sub, name)));
      const { code, stderr } = run(['--catalogue', catalogue, '--out', out, '--list', list]);
      assert.equal(code, 2, sub);
      assert.match(stderr, /--out/);
      assert.deepEqual(readdirSync(join(out, sub)).sort(), before, `${sub}: every source file is still there`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('an id twice in the list, or a category that is not one of the three: exit 1 naming it', () => {
  for (const [categories, named] of [
    [{ Trees: ['alpha_tree'], Plants: ['alpha_tree'] }, /alpha_tree/],
    [{ Flowers: ['alpha_tree'] }, /Flowers/],
    [{ Trees: ['../alpha_tree'] }, /\.\.\/alpha_tree/],
  ]) {
    const { dir, list, out } = scratchWithList(categories);
    try {
      const { code, stderr } = run(['--catalogue', FIXTURE, '--out', out, '--list', list]);
      assert.equal(code, 1, JSON.stringify(categories));
      assert.match(stderr, named);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

test('usage: --catalogue and --out are needed (exit 2), and without --list the committed list is read', () => {
  assert.equal(run([]).code, 2);
  assert.equal(run(['--catalogue', FIXTURE]).code, 2);
  assert.equal(run(['--out', '/nowhere']).code, 2);
  assert.equal(run(['--catalogue', FIXTURE, '--out']).code, 2);
  assert.equal(run(['--catalogue', FIXTURE, '--out', '/nowhere', '--what']).code, 2);
  const dir = mkdtempSync(join(tmpdir(), 'vegetation-test-'));
  try {
    // the fixture has none of the committed ids: the first one is named
    const { code, stderr } = run(['--catalogue', FIXTURE, '--out', join(dir, 'polyhaven')]);
    assert.equal(code, 1);
    assert.match(stderr, /jacaranda_tree/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the committed catalogue (assets/polyhaven/): every id once, every model and icon file there, the 24 listed ids under their list category and nowhere else, paths as the page serves them', () => {
  const list = JSON.parse(readFileSync(COMMITTED_LIST, 'utf8')).categories;
  const document = JSON.parse(readFileSync(join(COMMITTED_CATALOGUE, 'PolyHavenCatalog.json'), 'utf8'));
  const pieces = [...piecesOf(document).values()];
  const ids = pieces.map((piece) => piece.id);
  assert.equal(new Set(ids).size, ids.length, 'no id twice');
  assert.equal(pieces.length, 521);
  for (const piece of pieces) {
    const id = piece.id.slice('polyhaven#'.length);
    assert.equal(piece.model, `assets/polyhaven/models/${id}.zip!/model.obj`);
    assert.equal(piece.icon, `assets/polyhaven/icons/${id}.png`);
    assert.ok(existsSync(join(COMMITTED_CATALOGUE, 'models', `${id}.zip`)), `${id} model`);
    assert.ok(existsSync(join(COMMITTED_CATALOGUE, 'icons', `${id}.png`)), `${id} icon`);
  }
  const listed = new Map(Object.entries(list).flatMap(([category, names]) => names.map((name) => [`polyhaven#${name}`, category])));
  assert.equal(listed.size, 24);
  for (const piece of pieces) {
    const category = listed.get(piece.id);
    if (category === undefined) assert.match(piece.category, /^Poly Haven - /, piece.id);
    else assert.equal(piece.category, category, piece.id);
  }
  assert.deepEqual(readdirSync(join(COMMITTED_CATALOGUE, 'models')).length, 521);
  assert.deepEqual(readdirSync(join(COMMITTED_CATALOGUE, 'icons')).length, 521);
});

test('the committed list: the 24 ids the owner was proposed (the lighting plan, Task 5, step 3) in the three categories, none twice, none of the left-out ones', () => {
  const list = JSON.parse(readFileSync(COMMITTED_LIST, 'utf8'));
  assert.deepEqual(Object.keys(list.categories), ['Trees', 'Shrubs and hedges', 'Plants']);
  assert.deepEqual(list.categories.Trees, ['jacaranda_tree', 'island_tree_01', 'island_tree_02', 'island_tree_03', 'tree_small_02', 'searsia_lucida',
    'searsia_burchellii', 'quiver_tree_01', 'othonna_cerarioides', 'fir_sapling', 'pine_sapling_small']);
  assert.deepEqual(list.categories['Shrubs and hedges'], ['shrub_01', 'shrub_02', 'shrub_03', 'shrub_04', 'shrub_sorrel_01', 'wild_rooibos_bush']);
  assert.deepEqual(list.categories.Plants, ['potted_plant_01', 'potted_plant_02', 'potted_plant_04', 'planter_box_01', 'fern_02', 'grass_medium_01', 'grass_medium_02']);
  const ids = Object.values(list.categories).flat();
  assert.equal(new Set(ids).size, 24);
  for (const left of ['fir_tree_01', 'pine_tree_01', 'fir_sapling_medium', 'pine_sapling_medium']) assert.ok(!ids.includes(left), left);
});
