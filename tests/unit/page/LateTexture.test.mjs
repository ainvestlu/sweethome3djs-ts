// Defect 837 (page-code wave, plan 5, Task 8): a texture that arrives after its appearance was given a colour, no texture or another texture is ignored, in the one helper
// the builders share (Object3DBranch: loadAppearanceTexture, clearAppearanceTexture) and in the piece of furniture, which counts it for its loading end all the same.
// The base set the image whenever it arrived (Wall3D.js, Room3D.js, Ground3D.js, HomePieceOfFurniture3D.js, as Java's texture observers do): the colour or the texture chosen last
// was overwritten until the next update. The texture manager is held: its observers are kept and answered by hand, in the order the test wants.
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
