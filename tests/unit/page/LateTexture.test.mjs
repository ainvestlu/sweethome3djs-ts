// Defect 837 (page-code wave, plan 5, Task 8): a texture that arrives after its appearance was given a colour, no texture or another texture is ignored, in the one helper
// the builders share (Object3DBranch: loadAppearanceTexture, clearAppearanceTexture) and in the piece of furniture, which counts it for its loading end all the same.
// The base set the image whenever it arrived (Wall3D.js, Room3D.js, Ground3D.js, HomePieceOfFurniture3D.js, as Java's texture observers do): the colour or the texture chosen last
// was overwritten until the next update. Defect 840 (Task 9) is the same for the background image of the ground, which has its own observer. The texture manager is held: its observers are kept and answered by hand, in the order the test wants.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadScenePage } from '../support/scene-dump.mjs';
import { APPLICATION } from '../support/scene-cases.mjs';
import { javaDefaultPreferences } from '../support/test-preferences.mjs';

/** A page whose texture manager answers nothing until told: `pending` holds the observers in the order they were asked. */
function heldPage() {
  const page = loadScenePage(APPLICATION);
  const pending = [];
  page.TextureManager.getInstance().loadTexture = (...args) => pending.push(args[args.length - 1]);
  const texture = (name) => new page.HomeTexture(new page.CatalogTexture(name, new page.URLContent(`http://textures.test/${name}.png`), 100, 100), 0, 0, 0, 1, false, true);
  return { page, pending, texture };
}

/** The texture images of the shapes under a node. */
function images(page, node) {
  const found = [];
  const walk = (n) => {
    if (n instanceof page.Shape3D) {
      if (n.getAppearance() != null && n.getAppearance().getTextureImage() != null) {
        found.push(n.getAppearance().getTextureImage());
      }
    } else if (n.getChildren !== undefined) {
      Array.from(n.getChildren()).forEach(walk);
    }
  };
  walk(node);
  return found;
}

/** The four builders, each with a texture it asks for, a way to give it a colour and a way to give it another texture. */
function builders() {
  return {
    wall(held) {
      const { page, texture } = held;
      const home = new page.Home();
      const wall = new page.Wall(0, 0, 600, 0, 10, 250);
      wall.setLeftSideTexture(texture('one'));
      home.addWall(wall);
      const wall3D = new page.Wall3D(wall, home, javaDefaultPreferences(page), false);
      return {
        root: wall3D,
        colour: () => {
          wall.setLeftSideTexture(null);
          wall.setLeftSideColor(0xFF0000);
          wall3D.update();
        },
        other: () => {
          wall.setLeftSideTexture(texture('two'));
          wall3D.update();
        }
      };
    },
    room(held) {
      const { page, texture } = held;
      const home = new page.Home();
      const room = new page.Room([[0, 0], [400, 0], [400, 300], [0, 300]]);
      room.setFloorTexture(texture('one'));
      home.addRoom(room);
      const room3D = new page.Room3D(room, home, null, false, false);
      return {
        root: room3D,
        colour: () => {
          room.setFloorTexture(null);
          room.setFloorColor(0xFF0000);
          room3D.update();
        },
        other: () => {
          room.setFloorTexture(texture('two'));
          room3D.update();
        }
      };
    },
    ground(held) {
      const { page, texture } = held;
      const home = new page.Home();
      home.getEnvironment().setGroundTexture(texture('one'));
      const ground = new page.Ground3D(home, -1000, -1000, 2000, 2000, false);
      return {
        root: ground,
        colour: () => {
          home.getEnvironment().setGroundTexture(null);
          home.getEnvironment().setGroundColor(0xFF0000);
          ground.update();
        },
        other: () => {
          home.getEnvironment().setGroundTexture(texture('two'));
          ground.update();
        }
      };
    }
  };
}

for (const [name, make] of Object.entries(builders())) {
  test(`defect 837, ${name}: a texture that arrives after a colour was chosen does not replace the colour`, () => {
    const held = heldPage();
    const { page, pending } = held;
    const error = page.TextureManager.getInstance().getErrorImage();
    const built = make(held);
    const first = pending.splice(0);
    assert.ok(first.length > 0, 'the texture is asked for');
    built.colour();
    first.forEach((observer) => observer.textureUpdated(error));
    assert.deepEqual(images(page, built.root), [], 'no texture after the colour');
  });

  test(`defect 837, ${name}: a texture that arrives after another texture was chosen, and after that one, does not replace it`, () => {
    const held = heldPage();
    const { page, pending } = held;
    const wait = page.TextureManager.getInstance().getWaitImage();
    const error = page.TextureManager.getInstance().getErrorImage();
    const built = make(held);
    const first = pending.splice(0);
    built.other();
    const second = pending.splice(0);
    assert.ok(first.length > 0 && second.length > 0);
    second.forEach((observer) => observer.textureUpdated(wait));
    first.forEach((observer) => observer.textureUpdated(error));
    const found = images(page, built.root);
    assert.ok(found.length > 0 && found.every((image) => image === wait), 'the texture chosen last stays');
  });
}

/** A ground with a background image `one` that loads, its area (holes taken off), and the rectangle its background image is drawn on (`null` when it is not visible). */
function groundWithImage() {
  const held = heldPage();
  const { page, pending } = held;
  const home = new page.Home();
  home.getEnvironment().setBackgroundImageVisibleOnGround3D(true);
  const image = (name) => new page.BackgroundImage(new page.URLContent(`http://textures.test/${name}.png`), 100, 0, 0, 100, 0, 0, 0, true);
  home.setBackgroundImage(image('one'));
  const ground = new page.Ground3D(home, -1000, -1000, 2000, 2000, false);
  const area = () => {
    const { vertices, vertexIndices } = ground.getChild(0).getGeometries()[0];
    let sum = 0;
    for (let i = 0; i < vertexIndices.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => vertices[vertexIndices[i + k]]);
      sum += Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])) / 2;
    }
    return Math.round(sum);
  };
  const quad = () => ground.getChild(1).getChild(0).getAppearance();
  return { page, pending, home, image, ground, area, quad };
}

test('defect 840: the background image of the ground that arrives after it was removed digs no hole in the ground, loaded or not', () => {
  // base: Ground3D.js:116-136, an observer with no check: the area of the ground went from 4000000 to 3999975, under an image that is not visible
  for (const arrives of ['textureUpdated', 'textureError']) {
    const { page, pending, home, ground, area, quad } = groundWithImage();
    const [first] = pending.splice(0);
    home.setBackgroundImage(null);
    ground.update();
    assert.equal(area(), 4000000);
    first[arrives]({ width: 5, height: 5 });
    assert.equal(area(), 4000000, arrives);
    assert.ok(quad().isVisible() === false && quad().getTextureImage() == null, arrives);
    assert.ok(page.TextureManager.getInstance().getErrorImage() != null);
  }
});

test('defect 840: the background image chosen last stays, whatever the order in which the images arrive', () => {
  const { pending, home, image, ground, area, quad } = groundWithImage();
  const [first] = pending.splice(0);
  home.setBackgroundImage(image('two'));
  ground.update();
  const [second] = pending.splice(0);
  const a = { width: 5, height: 5 };
  const b = { width: 10, height: 10 };
  second.textureUpdated(b);
  assert.equal(area(), 4000000 - 100);
  first.textureUpdated(a);
  assert.equal(area(), 4000000 - 100);
  assert.ok(quad().getTextureImage() === b && quad().isVisible());
  // an image that fails shows the error image in its place, as before
  home.setBackgroundImage(image('three'));
  ground.update();
  pending.splice(0)[0].textureError();
  assert.notEqual(quad().getTextureImage(), b);
});
