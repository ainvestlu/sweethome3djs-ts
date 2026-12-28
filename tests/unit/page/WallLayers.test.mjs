// The layers of a wall (sh3djs/src/WallLayers.ts, written for this fork, no Java original): a wall may say what it is made of, from its left side to its right side, and
// the 3D view (Wall3D) shows it wherever the wall is cut: its top, its ends, around its doors and windows.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadScenePage } from '../support/scene-dump.mjs';
import { pageArray } from '../support/core.mjs';
import { javaDefaultPreferences } from '../support/test-preferences.mjs';

const LAYERS = '10 60:#e3b84f 20:#b98a55 10';

function layeredWall({ layers = LAYERS, window = false } = {}) {
  const page = loadScenePage();
  const home = new page.Home();
  const wall = new page.Wall(0, 0, 600, 0, 20, 250);
  wall.setProperty(page.WallLayers.PROPERTY, layers);
  home.addWall(wall);
  if (window) {
    const piece = new page.HomeDoorOrWindow(new page.CatalogDoorOrWindow(null, 'Window', null, null, null, null, null, null, null, null, 100, 20, 100, 0, 1, true,
      page.PieceOfFurniture.DEFAULT_CUT_OUT_SHAPE, 1, 0, false, true, pageArray(page, []), null, false, null, null, true, true, true, null, null, null, null));
    piece.setX(300);
    piece.setY(0);
    piece.setElevation(100);
    home.addPieceOfFurniture(piece);
  }
  return { page, home, wall, wall3D: new page.Wall3D(wall, home, javaDefaultPreferences(page), false) };
}

/** The area of the triangles under a node; `up` counts those that look up only. */
function area(page, node, up = false) {
  let sum = 0;
  const walk = (n) => {
    if (!(n instanceof page.Shape3D)) {
      Array.from(n.getChildren()).forEach(walk);
      return;
    }
    for (const geometry of n.getGeometries()) {
      const { vertices, vertexIndices } = geometry;
      for (let i = 0; i < vertexIndices.length; i += 3) {
        const [a, b, c] = [0, 1, 2].map((k) => vertices[vertexIndices[i + k]]);
        const u = [0, 1, 2].map((k) => b[k] - a[k]);
        const v = [0, 1, 2].map((k) => c[k] - a[k]);
        const cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        if (!up || cross[1] > 1e-3) {
          sum += Math.hypot(...cross) / 2;
        }
      }
    }
  };
  walk(node);
  return Math.round(sum);
}

const layerShapes = (wall3D) => Array.from(wall3D.getChildren()).slice(9);

test('each inner layer is drawn in its colour, on the top and at the ends of the wall only', () => {
  const { page, wall3D } = layeredWall();
  const [insulation, board, ...others] = layerShapes(wall3D);
  assert.equal(others.length, 0);
  assert.deepEqual([insulation, board].map((shape) => Array.from(shape.getAppearance().getDiffuseColor(), (c) => Math.round(c * 255))), [[0xe3, 0xb8, 0x4f], [0xb9, 0x8a, 0x55]]);
  // 12 of the 20 cm: the top, the bottom and the two ends, no face inside the wall
  assert.equal(area(page, insulation), 2 * 600 * 12 + 2 * 250 * 12);
  assert.equal(area(page, board), 2 * 600 * 4 + 2 * 250 * 4);
});

test('the sides keep their whole face, and with the layers they cover the top once', () => {
  const { page, wall3D } = layeredWall();
  const children = Array.from(wall3D.getChildren());
  for (const side of [0, 1]) {
    // the group of the side: the long face and the two ends of a layer of 2 cm
    assert.equal(area(page, children[4 + side]), 600 * 250 + 2 * 250 * 2);
  }
  assert.equal(children.filter((_, i) => i !== 8).reduce((sum, child) => sum + area(page, child, true), 0), 600 * 20);
});

test('a window shows the layers all around its hole', () => {
  const { page, wall3D } = layeredWall({ window: true });
  // the sill, the head and the two sides of the hole; the sides go all the way up, and the blocks under and over the window have theirs (hidden, as in any wall)
  assert.equal(area(page, layerShapes(wall3D)[0]), 2 * 600 * 12 + 2 * 250 * 12 + 2 * 100 * 12 + 2 * 250 * 12 + 2 * (100 + 50) * 12);
});

test('a wall without layers, bent, or with layers that cannot be read is drawn in two halves as before', () => {
  for (const layers of [null, '', '10', '10 60 10', '10 60:red 10', '10 -5:#e3b84f 10', '0 0:#e3b84f 0', 'x 60:#e3b84f 10', '10 60:#e3b84f 10:#e3b84f', `1 ${'1:#e3b84f '.repeat(9)}1`]) {
    const { page, wall, wall3D } = layeredWall({ layers });
    assert.equal(page.WallLayers.of(wall), null, String(layers));
    assert.equal(layerShapes(wall3D).length, 0, String(layers));
    assert.equal(area(page, Array.from(wall3D.getChildren())[4]), 600 * 250 + 2 * 250 * 10, String(layers));
  }
  const { page, wall, wall3D } = layeredWall();
  wall.setArcExtent(1);
  wall3D.update();
  assert.equal(area(page, layerShapes(wall3D)[0]), 0);
});

test('the layers of a wall on a level that is not viewable are not drawn, and are again once it is', () => {
  const { page, home, wall, wall3D } = layeredWall();
  const level = new page.Level('0', 0, 12, 250);
  home.addLevel(level);
  wall.setLevel(level);
  wall3D.update();
  const drawn = area(page, layerShapes(wall3D)[0]);
  assert.ok(drawn > 0);
  level.setViewable(false);
  wall3D.update();
  assert.equal(area(page, layerShapes(wall3D)[0]), 0);
  level.setViewable(true);
  wall3D.update();
  assert.equal(area(page, layerShapes(wall3D)[0]), drawn);
});

test('two layers only, the outer and the inner one', () => {
  const { page, wall3D } = layeredWall({ layers: '25 75' });
  const children = Array.from(wall3D.getChildren());
  assert.equal(children.length, 9);
  assert.equal(area(page, children[4]), 600 * 250 + 2 * 250 * 5);
  assert.equal(area(page, children[5]), 600 * 250 + 2 * 250 * 15);
});

test('the layers follow the thickness of the wall, and turn with it when its direction is reversed', () => {
  const { page, wall, wall3D } = layeredWall({ layers: '10 60:#e3b84f 30' });
  wall.setThickness(10);
  wall3D.update();
  assert.equal(area(page, layerShapes(wall3D)[0]), 2 * 600 * 6 + 2 * 250 * 6);
  page.WallLayers.reverse(wall);
  assert.equal(wall.getProperty(page.WallLayers.PROPERTY), '30 60:#e3b84f 10');
  const plain = new page.Wall(0, 0, 100, 0, 10, 250);
  page.WallLayers.reverse(plain);
  assert.equal(plain.getProperty(page.WallLayers.PROPERTY), null);
});
