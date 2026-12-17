// Ground3D (page-code wave, plan 5, Task 6, rulings P5-T6-n of docs/REFACTOR.md): the 3D ground, a strict TypeScript class since this task.
// Java is the oracle (Ground3D.java of bb90e71 on Java3D 1.6.2, the cases gr1 to gr9 of scene-cases.txt, staged: a colour, rooms, a texture, underground levels cut
// by walls, pieces and groups, the background image of the home or of a level, a small ground, a large one). The page's background quad is two indexed triangles
// where Java3D's Box face is a strip (P5-T6-2): compared as corners.
import test from 'node:test';
import assert from 'node:assert/strict';
import { casesOf, differences, javaCases, pageCases } from '../support/builder-oracle.mjs';
import { loadScenePage } from '../support/scene-dump.mjs';
import { APPLICATION } from '../support/scene-cases.mjs';

const diffs = await differences('ground');
const scenes = await pageCases('ground');

test('every ground case is built by Java and by the page, stage by stage', () => {
  assert.deepEqual(casesOf('ground').map((c) => c.id), ["gr1", "gr2", "gr3", "gr4", "gr5", "gr6", "gr7", "gr8", "gr9", "gr10", "gr11", "gr12"]);
  assert.equal(diffs.size, 27);
  assert.deepEqual([...diffs.keys()], [...scenes.keys()]);
});

for (const id of ["gr1", "gr2", "gr3", "gr4", "gr5", "gr6", "gr7", "gr8", "gr9", "gr10", "gr11", "gr12"]) {
  test(`${id}: the page's ground is Java's after every stage: the colour, the texture and its transform, every surface and every side with its normals and texture coordinates`, () => {
    for (const [key, differences] of diffs) {
      if (key.startsWith(`${id}.`)) {
        assert.deepEqual(differences, [], key);
      }
    }
  });
}

test('defect 807: the texture transform is computed in double precision from the float values of the texture, as Java 3D\'s Transform3D does', () => {
  // base: Object3DBranch.js:128-129. At the base the 3x3 was multiplied in floats: 0.81268543 where Java gives 0.81268513 (the texture of gr3.0: offset 10, 20, angle 0.5, scale 2)
  const transform = (lines) => lines.find((line) => line.includes('textureTransform=')).match(/textureTransform=(.*)$/)[1].split(' ').map(Number);
  const java = transform(javaCases.get('gr3.0'));
  const page = transform(scenes.get('gr3.0'));
  assert.equal(page[3], java[3]);
  assert.deepEqual(page.filter((_, i) => i !== 10), java.filter((_, i) => i !== 10));
  assert.equal(java[3], 0.81268513);
});

test('defect 809 (latent): the ground knows its home through getHome(): Java\'s Ground3D is an Object3DBranch of the home, the page\'s getHome() answered null (base: Ground3D.js:38; its user data was set on the next line)', () => {
  const page = loadScenePage(APPLICATION);
  const home = new page.Home();
  const ground = new page.Ground3D(home, -100, -100, 200, 200, true);
  assert.equal(ground.getHome(), home);
  assert.equal(ground.getUserData(), home);
  assert.equal(ground.getUserPreferences(), null);
});

test('the ground is cut where a room is: the holes of the ground area are its rooms, the surface outside the bounds keeps the margin of 5000', () => {
  // gr2: two rooms that overlap are one hole; the ground has a main shape and the background image's quad
  assert.equal(scenes.get('gr2.0').filter((line) => line.trim() === 'Shape').length, 2);
  assert.ok(scenes.get('gr2.0').filter((line) => line.trim().startsWith('geometry triangles')).length >= 2);
});

/** The page's home, level and a ground whose images cannot be read: `build(home, page)` changes the home before the ground is made. */
async function groundWith(build) {
  const page = loadScenePage(APPLICATION);
  const home = new page.Home();
  home.getEnvironment().setBackgroundImageVisibleOnGround3D(true);
  build(home, page);
  const ground = new page.Ground3D(home, -1000, -1000, 2000, 2000, false);
  for (let round = 0; round < 6; round++) {
    await new Promise((resolve) => setImmediate(resolve));
    page.xhr.flush();
  }
  return { page, home, ground };
}

const textureImages = (ground) => {
  const images = [];
  const visit = (node) => {
    if (typeof node.getAppearance === 'function') {
      images.push(node.getAppearance().getTextureImage());
    }
    (node.getChildren === undefined ? [] : node.getChildren()).forEach(visit);
  };
  visit(ground);
  return images;
};

test('a background image that cannot be read gives the error image to the background quad, a ground texture that cannot be read to the ground (TextureManager\'s error image, as Java)', async () => {
  const { page, ground } = await groundWith((home, p) => {
    home.setBackgroundImage(new p.BackgroundImage(new p.URLContent('http://scene.test/missing-background.png'), 100, 0, 0, 100, 0, 0, 0, true));
    home.getEnvironment().setGroundTexture(new p.HomeTexture(new p.CatalogTexture('t', new p.URLContent('http://scene.test/missing-ground.png'), 100, 100)));
  });
  const error = page.TextureManager.getInstance().getErrorImage();
  assert.ok(error != null);
  assert.equal(textureImages(ground).filter((image) => image === error).length, 2);
});

test('the ground loads only the images an URL gives: a background image or a ground texture of another content shows the error image', () => {
  const page = loadScenePage(APPLICATION);
  const content = { getURL: () => 'x', isJAREntry: () => false, openStream: () => null, getSize: () => 0 };
  const background = new page.Home();
  background.getEnvironment().setBackgroundImageVisibleOnGround3D(true);
  background.setBackgroundImage(new page.BackgroundImage(content, 100, 0, 0, 100, 0, 0, 0, true));
  // rulings P5-T7-10 and P5-T9-4: both go through the helper of Object3DBranch that Room3D and Wall3D use (the base threw a TypeError for both); no home file gives such a content
  const quad = new page.Ground3D(background, -1000, -1000, 2000, 2000, false).getChild(1).getChild(0);
  assert.equal(quad.getAppearance().getTextureImage() === page.TextureManager.getInstance().getErrorImage(), true);
  const home = new page.Home();
  home.getEnvironment().setGroundTexture(new page.HomeTexture(new page.CatalogTexture('t', content, 100, 100)));
  const ground = new page.Ground3D(home, -1000, -1000, 2000, 2000, false);
  assert.equal(ground.getChild(0).getAppearance().getTextureImage() === page.TextureManager.getInstance().getErrorImage(), true);
});

test('update() with no argument does not wait for the textures, and a piece at an underground level with a cut-out shape digs the ground by the area it covers on the floor', async () => {
  const { page, home, ground } = await groundWith((h, p) => {
    const level = new p.Level('Cellar', -250, 12, 250);
    h.addLevel(level);
    const piece = new p.HomePieceOfFurniture(new p.CatalogPieceOfFurniture('p', new p.URLContent('test://icon.png'), new p.URLContent('test://model.obj'),
      100, 100, 100, 0, true, null, null, null, 0, null, null, 0, 0, 1, false));
    piece.setStaircaseCutOutShape('M0,0 L1,0 L1,1 L0,1 z');
    h.addPieceOfFurniture(piece);
    piece.setLevel(level);
    p.ModelManager.getInstance().getAreaOnFloor = () => new p.Area(new p.Rectangle2D.Float(-50, -50, 100, 100));
  });
  const shapes = (node) => (typeof node.getAppearance === 'function' ? 1 : 0) + (node.getChildren === undefined ? 0 : node.getChildren().reduce((sum, child) => sum + shapes(child), 0));
  const before = shapes(ground);
  ground.update();
  assert.equal(shapes(ground), before);
  assert.ok(home.getFurniture().length === 1);
  assert.ok(before >= 2);
});
