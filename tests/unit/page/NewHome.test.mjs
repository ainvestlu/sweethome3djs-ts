// SweetHome3DJSApplication.createHome (sh3djs/src/ui/SweetHome3DJSApplication.ts): what a new home of the page starts with. The lighting design,
// docs/superpowers/specs/2026-12-21-lighting-design.md, section 10 and ruling L-O: "New homes get the Grass texture as ground texture
// (SweetHome3DJSApplication.createHome); existing homes keep their ground"; the controller's ruling P-F22: the texture is looked up by its catalogue id,
// polyhaven#leafy_grass, in the loaded textures catalogue, and without it the ground stays as today; the owner's decision of 2026-12-21 (ruling T4-E): a new
// home is at latitude 0, longitude 0, in UTC.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ three: true });
// the application's constructor installs the document's listeners: the page has no window or document to listen to here
page.addEventListener = () => {};
page.document = { addEventListener() {} };
const { VegetationLayout, SweetHome3DJSApplication, TexturesCatalog, TexturesCategory, CatalogTexture, URLContent, Home } = page;

/** An application whose preferences hold a textures catalogue of <textures> ([category, id, name] each); its new home. */
function newHome(textures, configuration = undefined) {
  const catalog = new TexturesCatalog();
  for (const [category, id, name] of textures) {
    catalog.add(new TexturesCategory(category), new CatalogTexture(id, name, new URLContent(`http://x/${name}.jpg`), 200, 150, 'Poly Haven'));
  }
  const preferences = { getNewWallHeight: () => 250, getTexturesCatalog: () => catalog };
  const application = new SweetHome3DJSApplication(configuration);
  application.getUserPreferences = () => preferences;
  return { home: application.createHome(), catalog };
}

test('S10, ruling P-F22: a new home\'s ground texture is the catalogue\'s natural Grass (found by its id), with its image and size', () => {
  const { home, catalog } = newHome([['Floor', 'eTeks#grass', 'grass'], ['Ground', 'polyhaven#gravel_floor', 'Gravel'], ['Ground', 'polyhaven#leafy_grass', 'Grass']]);
  const ground = home.getEnvironment().getGroundTexture();
  assert.ok(ground !== null);
  assert.equal(ground.getCatalogId(), 'polyhaven#leafy_grass');
  assert.equal(ground.getName(), 'Grass');
  assert.equal(ground.getWidth(), 200);
  assert.equal(ground.getHeight(), 150);
  const grass = catalog.getCategories().find((c) => c.getName() === 'Ground').getTextures().find((t) => t.getId() === 'polyhaven#leafy_grass');
  assert.equal(ground.getImage(), grass.getImage());
});

test('ruling P-F22: without the natural Grass in the catalogue (another Grass, or none) the new home\'s ground is today\'s: no texture, the default colour', () => {
  const today = new Home(250).getEnvironment();
  for (const textures of [[], [['Floor', 'eTeks#grass', 'Grass']], [['Ground', 'polyhaven#gravel_floor', 'Gravel']]]) {
    const { home } = newHome(textures);
    assert.equal(home.getEnvironment().getGroundTexture(), null, JSON.stringify(textures));
    assert.equal(home.getEnvironment().getGroundColor(), today.getGroundColor());
  }
});

test('the rest of a new home is as before: the compass at 0, 0, UTC (ruling T4-E), the configuration\'s default name, not modified', () => {
  const { home } = newHome([['Ground', 'polyhaven#leafy_grass', 'Grass']], { defaultHomeName: 'home-x' });
  assert.equal(home.getCompass().getLatitude(), 0);
  assert.equal(home.getCompass().getLongitude(), 0);
  assert.equal(home.getCompass().getTimeZone(), 'UTC');
  assert.equal(home.getName(), 'home-x');
  assert.equal(home.isModified(), false);
  assert.equal(home.getWallHeight(), 250);
});

test('ruling P-F22, the page\'s order: a catalogue read after the first home (the server mode reads the preferences after it is made) gives that home its Grass when it comes, once, if the ground is still plain and the home not modified', () => {
  for (const [touch, expected] of [[() => {}, 'polyhaven#leafy_grass'], [(home) => home.setModified(true), null], [(home) => home.getEnvironment().setGroundColor(0x112233), 'polyhaven#leafy_grass']]) {
    const { home, catalog } = newHome([]);
    assert.equal(home.getEnvironment().getGroundTexture(), null);
    touch(home);
    catalog.add(new TexturesCategory('Floor'), new CatalogTexture('eTeks#grass', 'Grass', new URLContent('http://x/g.jpg'), 100, 100, 'eTeks'));
    assert.equal(home.getEnvironment().getGroundTexture(), null, 'another texture: nothing');
    catalog.add(new TexturesCategory('Ground'), new CatalogTexture('polyhaven#leafy_grass', 'Grass', new URLContent('http://x/Grass.jpg'), 200, 150, 'Poly Haven'));
    const ground = home.getEnvironment().getGroundTexture();
    assert.equal(ground === null ? null : ground.getCatalogId(), expected);
    // once: the listener is gone (a second catalogue read, a language change, deletes and adds the textures again)
    const texture = catalog.getCategories().find((c) => c.getName() === 'Ground').getTextures()[0];
    home.getEnvironment().setGroundTexture(null);
    home.setModified(false);
    catalog.delete(texture);
    catalog.add(new TexturesCategory('Ground'), texture);
    assert.equal(home.getEnvironment().getGroundTexture(), null);
  }
});

test('ruling P-F22: a home whose ground was given a texture before the catalogue came keeps it', () => {
  const { home, catalog } = newHome([]);
  const mine = new page.HomeTexture(new CatalogTexture('x#mine', 'Mine', new URLContent('http://x/mine.jpg'), 100, 100, 'X'));
  home.getEnvironment().setGroundTexture(mine);
  catalog.add(new TexturesCategory('Ground'), new CatalogTexture('polyhaven#leafy_grass', 'Grass', new URLContent('http://x/Grass.jpg'), 200, 150, 'Poly Haven'));
  assert.equal(home.getEnvironment().getGroundTexture(), mine);
});

test('the vegetation design, section 2, ruling V-C: a new home grows `normal` with a seed of its own (1 to 2147483647), and is not modified by it', () => {
  const seeds = new Set();
  for (let k = 0; k < 5; k++) {
    const { home } = newHome([]);
    const setting = VegetationLayout.read(home);
    assert.equal(setting.density, 'normal');
    assert.equal(setting.woody, false, 'ruling GW-1: grass and flowers, no trees and bushes');
    assert.ok(!home.getProperty(VegetationLayout.PROPERTY).includes('woody'));
    assert.ok(Number.isInteger(setting.seed) && setting.seed >= 1 && setting.seed <= 2147483647);
    assert.equal(home.isModified(), false);
    seeds.add(setting.seed);
  }
  assert.ok(seeds.size > 1, 'a new seed each time');
});
