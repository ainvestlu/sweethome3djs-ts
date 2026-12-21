// Unit tests of bin/lib/vegetation-catalog.mjs (the lighting plan, Task 5; the lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md, section 10:
// "a committed list, sh3djs/resources/vegetation-list.json, names the chosen ids and their category ("Trees", "Shrubs and hedges", "Plants"); a tool builds
// VegetationCatalog.json with the zips and icons into an asset folder from <asset folder>/catalogue/"). The tool reads <catalogue>/PolyHavenCatalog.json, models/
// and icons/ and the list, writes <out>/vegetation/VegetationCatalog.json (the listed pieces only, ids kept, the category of the list, the paths
// assets/vegetation/models/<id>.zip!/model.obj and assets/vegetation/icons/<id>.png), copies those files, and exits 1 naming any listed id that is missing.
// The fixture tests/unit/fixtures/vegetation-catalogue/ holds three fake pieces (a bush, a tree, a chair) in the converted catalogue's format.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TOOL = join(ROOT, 'bin', 'lib', 'vegetation-catalog.mjs');
const FIXTURE = join(ROOT, 'tests', 'unit', 'fixtures', 'vegetation-catalogue');
const COMMITTED_LIST = join(ROOT, 'sh3djs', 'resources', 'vegetation-list.json');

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
  return { dir, list, out: join(dir, 'assets') };
};

test('the listed pieces only, in the order of the list, renumbered from 1: ids kept, the category of the list, the asset paths, every other key as the catalogue has it', () => {
  const { dir, list, out } = scratchWithList({ Trees: ['alpha_tree'], 'Shrubs and hedges': ['beta_bush'] });
  try {
    const { code, stderr } = run(['--catalogue', FIXTURE, '--out', out, '--list', list]);
    assert.equal(code, 0, stderr);
    const catalogue = JSON.parse(readFileSync(join(out, 'vegetation', 'VegetationCatalog.json'), 'utf8'));
    const keys = Object.keys(catalogue).filter((key) => key.includes('#') && /#\d+$/.test(key));
    assert.deepEqual([...new Set(keys.map((key) => key.split('#').pop()))].sort(), ['1', '2'], 'two pieces, numbered 1 and 2');
    assert.equal(catalogue['id#1'], 'polyhaven#alpha_tree');
    assert.equal(catalogue['category#1'], 'Trees');
    assert.equal(catalogue['model#1'], 'assets/vegetation/models/alpha_tree.zip!/model.obj');
    assert.equal(catalogue['icon#1'], 'assets/vegetation/icons/alpha_tree.png');
    assert.equal(catalogue['name#1'], 'Alpha Tree');
    assert.equal(catalogue['width#1'], '300');
    assert.equal(catalogue['height#1'], '450');
    assert.equal(catalogue['creator#1'], 'Someone Else');
    assert.equal(catalogue['id#2'], 'polyhaven#beta_bush');
    assert.equal(catalogue['category#2'], 'Shrubs and hedges');
    assert.equal(catalogue['model#2'], 'assets/vegetation/models/beta_bush.zip!/model.obj');
    assert.equal(catalogue['icon#2'], 'assets/vegetation/icons/beta_bush.png');
    assert.equal(catalogue['tags#2'], 'nature, plants');
    // the same keys per piece as the catalogue gives it
    const source = JSON.parse(readFileSync(join(FIXTURE, 'PolyHavenCatalog.json'), 'utf8'));
    const keysOf = (document, index) => Object.keys(document).filter((key) => key.endsWith(`#${index}`)).map((key) => key.split('#')[0]).sort();
    assert.deepEqual(keysOf(catalogue, 1), keysOf(source, 2));
    assert.deepEqual(keysOf(catalogue, 2), keysOf(source, 1));
    // the catalogue's own keys: an id and a name of its own, the provider and licence of the source
    assert.equal(catalogue.id, 'PolyHaven#Vegetation');
    assert.equal(catalogue.provider, 'polyhaven.com');
    assert.equal(catalogue.license, 'CC0 (Poly Haven)');
    assert.equal(typeof catalogue.name, 'string');
    assert.ok(!JSON.stringify(catalogue).includes('gamma_chair'), 'a piece the list does not name is left out');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the models and icons of the listed pieces are copied, byte for byte, and nothing else', () => {
  const { dir, list, out } = scratchWithList({ Trees: ['alpha_tree'], Plants: ['beta_bush'] });
  try {
    assert.equal(run(['--catalogue', FIXTURE, '--out', out, '--list', list]).code, 0);
    assert.deepEqual(readdirSync(join(out, 'vegetation')).sort(), ['VegetationCatalog.json', 'icons', 'models']);
    assert.deepEqual(readdirSync(join(out, 'vegetation', 'models')).sort(), ['alpha_tree.zip', 'beta_bush.zip']);
    assert.deepEqual(readdirSync(join(out, 'vegetation', 'icons')).sort(), ['alpha_tree.png', 'beta_bush.png']);
    for (const file of ['models/alpha_tree.zip', 'models/beta_bush.zip', 'icons/alpha_tree.png', 'icons/beta_bush.png']) {
      assert.deepEqual(readFileSync(join(out, 'vegetation', file)), readFileSync(join(FIXTURE, file)), file);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a second run replaces the vegetation folder (a piece taken off the list is gone) and leaves the rest of the asset folder alone', () => {
  const { dir, list, out } = scratchWithList({ Trees: ['alpha_tree'], Plants: ['beta_bush'] });
  try {
    assert.equal(run(['--catalogue', FIXTURE, '--out', out, '--list', list]).code, 0);
    writeFileSync(join(out, 'other.txt'), 'kept');
    writeFileSync(list, JSON.stringify({ description: 'test', categories: { Plants: ['beta_bush'] } }));
    assert.equal(run(['--catalogue', FIXTURE, '--out', out, '--list', list]).code, 0);
    assert.deepEqual(readdirSync(join(out, 'vegetation', 'models')), ['beta_bush.zip']);
    assert.equal(readFileSync(join(out, 'other.txt'), 'utf8'), 'kept');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a listed id that is not in the catalogue: exit 1, its name on stderr, and no catalogue written', () => {
  const { dir, list, out } = scratchWithList({ Trees: ['alpha_tree', 'delta_tree'], Plants: ['beta_bush'] });
  try {
    const { code, stderr } = run(['--catalogue', FIXTURE, '--out', out, '--list', list]);
    assert.equal(code, 1);
    assert.match(stderr, /delta_tree/);
    assert.ok(!existsSync(join(out, 'vegetation', 'VegetationCatalog.json')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a listed id whose model or icon file is missing: exit 1 and its name', () => {
  const { dir, list, out } = scratchWithList({ Trees: ['alpha_tree'] });
  const catalogue = join(dir, 'catalogue');
  try {
    for (const [missing, kept] of [['models', 'icons'], ['icons', 'models']]) {
      rmSync(catalogue, { recursive: true, force: true });
      mkdirSync(join(catalogue, kept), { recursive: true });
      mkdirSync(join(catalogue, missing), { recursive: true });
      writeFileSync(join(catalogue, 'PolyHavenCatalog.json'), readFileSync(join(FIXTURE, 'PolyHavenCatalog.json')));
      const file = kept === 'models' ? 'alpha_tree.zip' : 'alpha_tree.png';
      writeFileSync(join(catalogue, kept, file), readFileSync(join(FIXTURE, kept, file)));
      const { code, stderr } = run(['--catalogue', catalogue, '--out', out, '--list', list]);
      assert.equal(code, 1, `${missing} missing`);
      assert.match(stderr, /alpha_tree/);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('an id twice in the list, a category that is not one of the three, or a name that is not a plain id: exit 1 naming it', () => {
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
    const { code, stderr } = run(['--catalogue', FIXTURE, '--out', join(dir, 'assets')]);
    assert.equal(code, 1);
    assert.match(stderr, /jacaranda_tree/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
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
