// ModelPreviewModel (sh3djs/src/ui/ModelPreviewModel.ts: what the 3D model preview decides with no DOM; the page-code wave, plan 6, Task 12, ruling P6-B), against the base's
// ModelPreviewComponent.js (git show 78d70cf7:sh3djs/src/ModelPreviewComponent.js, cited MPC:<line>). The values are worked out by hand from those lines (the arithmetic is
// written in each test), and ModelPreview.test.mjs runs the base itself beside the class and compares what the two do.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { ModelPreviewModel, Transformation } = page;
const near = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-6, `${message ?? ''} ${actual} is not ${expected}`);
const matrix = (m) => Array.from(m);

test('rotation wraps yaw and clamps pitch as the base', () => {
  const start = ModelPreviewModel.initial();
  // MPC:433-438: the view starts at yaw PI / 8, pitch -PI / 16, scale 1
  assert.deepEqual({ ...start }, { yaw: Math.PI / 8, pitch: -Math.PI / 16, distanceFactor: 1 });
  // MPC:374 and :380: the yaw loses 0.02 per pixel across and the pitch 0.02 per pixel down: 10 across and 5 down is -0.2 and -0.1
  const dragged = ModelPreviewModel.rotate(start, 10, 5, true);
  near(dragged.yaw, Math.PI / 8 - 0.2);
  near(dragged.pitch, -Math.PI / 16 - 0.1);
  assert.equal(dragged.distanceFactor, 1);
  // MPC:382: a bounded pitch stays between -PI / 4 and 0 (a drag up by 100 pixels asks for -PI / 16 + 2, a drag down by 100 for -PI / 16 - 2)
  assert.equal(ModelPreviewModel.rotate(start, 0, -100, true).pitch, 0);
  assert.equal(ModelPreviewModel.rotate(start, 0, 100, true).pitch, -Math.PI / 4);
  // MPC:385: the pitch of a deformable model is free to go round
  near(ModelPreviewModel.rotate(start, 0, -100, false).pitch, -Math.PI / 16 + 2);
  near(ModelPreviewModel.rotate(start, 0, 100, false).pitch, -Math.PI / 16 - 2);
  // MPC:374: nothing wraps the yaw of a drag (1000 pixels across are 20 radians, more than three turns); only the animation's step is taken modulo a turn (MPC:944)
  assert.equal(ModelPreviewModel.rotate(start, 1000, 0, true).yaw, Math.PI / 8 - 20);
  // MPC:941-944: at 5 rounds a minute 6 s are half a turn; 70 s are 35 PI / 3 radians, which modulo 2 PI is 5 PI / 3
  near(ModelPreviewModel.turn(start, 6000, 5).yaw, Math.PI / 8 + Math.PI);
  near(ModelPreviewModel.turn(start, 70000, 5).yaw, Math.PI / 8 + 5 * Math.PI / 3);
  assert.equal(ModelPreviewModel.turn(start, 70000, 5).pitch, -Math.PI / 16);
  assert.equal(ModelPreviewModel.turn(start, 70000, 5).distanceFactor, 1);
});

test('zoom clamps the distance', () => {
  const start = ModelPreviewModel.initial();
  // MPC:394: the scale is multiplied by exp(delta * 0.02) and kept between 0.5 and 1.3
  assert.equal(ModelPreviewModel.zoom(start, 0).distanceFactor, 1);
  near(ModelPreviewModel.zoom(start, 10).distanceFactor, Math.exp(0.2));
  near(ModelPreviewModel.zoom(start, -10).distanceFactor, Math.exp(-0.2));
  assert.equal(ModelPreviewModel.zoom(start, -100).distanceFactor, 0.5);
  assert.equal(ModelPreviewModel.zoom(start, 100).distanceFactor, 1.3);
  // the factor is applied to the scale the view has, and the angles stay
  const near1 = ModelPreviewModel.zoom({ yaw: 1, pitch: -0.5, distanceFactor: 0.8 }, 10);
  near(near1.distanceFactor, 0.8 * Math.exp(0.2));
  assert.equal(near1.yaw, 1);
  assert.equal(near1.pitch, -0.5);
  // MPC:119-124: two fingers 100 pixels apart that come to 200 halve the scale (the clamp at 0.5), and to 50 double it (the clamp at 1.3)
  assert.equal(ModelPreviewModel.pinch(start, 100, 200).distanceFactor, 0.5);
  assert.equal(ModelPreviewModel.pinch(start, 100, 50).distanceFactor, 1.3);
  near(ModelPreviewModel.pinch(start, 100, 90).distanceFactor, 100 / 90);
  near(ModelPreviewModel.scaleBy({ yaw: 0, pitch: 0, distanceFactor: 0.9 }, 1.1).distanceFactor, 0.99);
  // the wheel: MPC:149, the browser's deltaY halved, else the legacy wheelDelta turned round and divided by 3
  assert.equal(ModelPreviewModel.wheelAmount(20, 99), 10);
  assert.equal(ModelPreviewModel.wheelAmount(0, 99), 0);
  assert.equal(ModelPreviewModel.wheelAmount(undefined, 30), -10);
});

test('the view platform is the scale after the yaw after the pitch after the distance of a scene 2 units wide', () => {
  // MPC:500-516: the distance is 1.4 / tan(PI / 8) = 3.3800 (a field of view of PI / 4 over 1.4, half of the scene's width, plus margin)
  const distance = 1.4 / Math.tan(Math.PI / 8);
  const straight = matrix(ModelPreviewModel.viewPlatformTransform({ yaw: 0, pitch: 0, distanceFactor: 1 }));
  assert.equal(straight.length, 16);
  near(straight[14], distance);
  near(straight[0], 1);
  near(straight[5], 1);
  near(straight[10], 1);
  // a scale of 2 scales the whole matrix, the distance included
  const doubled = matrix(ModelPreviewModel.viewPlatformTransform({ yaw: 0, pitch: 0, distanceFactor: 2 }));
  near(doubled[0], 2);
  near(doubled[14], 2 * distance);
  // a yaw of PI / 2 turns the distance from the z axis to the x axis (gl-matrix's rotateY: x' = x cos + z sin)
  const yawed = matrix(ModelPreviewModel.viewPlatformTransform({ yaw: Math.PI / 2, pitch: 0, distanceFactor: 1 }));
  near(yawed[12], distance);
  near(yawed[14], 0);
  // a pitch of -PI / 2 (rotateX: y' = y cos - z sin, z' = y sin + z cos) takes the distance to the y axis, upwards
  const pitched = matrix(ModelPreviewModel.viewPlatformTransform({ yaw: 0, pitch: -Math.PI / 2, distanceFactor: 1 }));
  near(pitched[13], distance);
  near(pitched[14], 0);
});

test('a model is fitted in a box 1.8 wide, and a snapshot waits for the textures 5 seconds at most', () => {
  // MPC:564 and :677: 1.8 over the largest side, whichever it is
  near(ModelPreviewModel.fitScale(2, 1, 1), 0.9);
  near(ModelPreviewModel.fitScale(1, 4, 2), 0.45);
  near(ModelPreviewModel.fitScale(1, 1, 9), 0.2);
  assert.equal(ModelPreviewModel.fitScale(0.5, 0.9, 0.9), 2);
  // MPC:713: ready when loaded, or after 5000 ms
  assert.equal(ModelPreviewModel.snapshotReady(true, 0), true);
  assert.equal(ModelPreviewModel.snapshotReady(false, 4999), false);
  assert.equal(ModelPreviewModel.snapshotReady(false, 5000), true);
  assert.equal(ModelPreviewModel.SNAPSHOT_POLL_MS, 50);
  assert.equal(ModelPreviewModel.distance(0, 0, 3, 4), 5);
  assert.equal(ModelPreviewModel.distance(2, 2, 2, 2), 0);
});

test('the pivot of a dragged node is where its centre is at the canvas', () => {
  // MPC:201-202: x from -1 to 1 maps to 0 to the width, y from -1 (bottom) to 1 (top) to the height to 0
  assert.deepEqual({ ...ModelPreviewModel.pivotPixel(0, 0, 200, 100) }, { x: 100, y: 50 });
  assert.deepEqual({ ...ModelPreviewModel.pivotPixel(1, 1, 200, 100) }, { x: 200, y: 0 });
  assert.deepEqual({ ...ModelPreviewModel.pivotPixel(-1, -1, 200, 100) }, { x: 0, y: 100 });
});

test('a hinge turns and a rail slides around the largest dimension of its node, as the axes lie at the screen', () => {
  const { pivotRotation, inverse } = ModelPreviewModel;
  const rotateX = (angle) => page.mat4.fromXRotation(page.mat4.create(), angle);
  const rotateY = (angle) => page.mat4.fromYRotation(page.mat4.create(), angle);
  const identity = page.mat4.create();
  const rotation = (rail, size, screen) => matrix(pivotRotation(rail, size, screen));
  const aboutX = (angle) => matrix(rotateX(angle));
  const aboutY = (angle) => matrix(rotateY(angle));
  const same = (actual, expected, message) => actual.forEach((value, index) => near(value, expected[index], `${message} [${index}]`));
  const none = matrix(identity);
  // the tallest dimension (MPC:232-241): the y axis at the screen decides, `yAxis[2] < 0` for a hinge and `yAxis[1] > 0` for a rail
  same(rotation(false, [1, 5, 2], identity), aboutX(-Math.PI / 2), 'hinge, tall, y axis facing');
  same(rotation(true, [1, 5, 2], identity), aboutX(Math.PI / 2), 'rail, tall, y axis up');
  same(rotation(false, [1, 5, 2], rotateX(-Math.PI / 2)), aboutX(Math.PI / 2), 'hinge, tall, y axis away');
  same(rotation(true, [1, 5, 2], rotateX(Math.PI)), aboutX(-Math.PI / 2), 'rail, tall, y axis down');
  // the deepest dimension (MPC:242-249): the z axis decides, `zAxis[2] < 0` for a hinge and `zAxis[0] > 0` for a rail; the rotation stays the identity otherwise
  same(rotation(false, [1, 2, 5], identity), none, 'hinge, deep, z axis facing');
  same(rotation(true, [1, 2, 5], identity), none, 'rail, deep, z axis facing');
  same(rotation(false, [1, 2, 5], rotateY(Math.PI)), aboutX(Math.PI), 'hinge, deep, z axis away');
  same(rotation(true, [1, 2, 5], rotateY(Math.PI / 2)), aboutX(Math.PI), 'rail, deep, z axis to the side');
  // the widest (MPC:250-260), and every tie: the x axis decides, `xAxis[2] < 0` for a hinge and `xAxis[0] > 0` for a rail
  same(rotation(false, [5, 2, 1], identity), aboutY(Math.PI / 2), 'hinge, wide, x axis facing');
  same(rotation(true, [5, 2, 1], identity), aboutY(-Math.PI / 2), 'rail, wide, x axis right');
  same(rotation(false, [5, 2, 1], rotateY(Math.PI / 2)), aboutY(-Math.PI / 2), 'hinge, wide, x axis away');
  same(rotation(true, [5, 2, 1], rotateY(Math.PI)), aboutY(Math.PI / 2), 'rail, wide, x axis left');
  same(rotation(false, [2, 2, 2], identity), aboutY(Math.PI / 2), 'a cube is the wide case');
  // the size is the node's, in the model's axes, so a dimension can come out negative: its length counts (MPC:222-224)
  same(rotation(false, [-5, 2, 1], identity), aboutY(Math.PI / 2), 'negative width');
  same(rotation(true, [1, -5, 2], identity), aboutX(Math.PI / 2), 'negative height');
  // a matrix has an inverse, or the product with null throws a TypeError, as in the base
  same(matrix(inverse(rotateY(Math.PI / 3))), aboutY(-Math.PI / 3), 'inverse');
  assert.throws(() => inverse(page.mat4.create().fill(0)), (ex) => ex.name === 'TypeError');
});

test('a drag makes the slide of a rail by the distance the pointer went and the turn of a hinge by the angle it made around the pivot', () => {
  const { dragTransform } = ModelPreviewModel;
  const pivot = { x: 0, y: 0 };
  // MPC:316-319: the rail goes -5 (the pointer went right and down: 3 and 4, so 5 away) when the pointer goes right, +5 when it goes left, and nothing when it goes straight down
  assert.equal(matrix(dragTransform(true, pivot, { x: 10, y: 10 }, { x: 13, y: 14 }))[14], -5);
  assert.equal(matrix(dragTransform(true, pivot, { x: 10, y: 10 }, { x: 7, y: 6 }))[14], 5);
  assert.equal(matrix(dragTransform(true, pivot, { x: 10, y: 10 }, { x: 10, y: 14 }))[14], 0);
  assert.equal(matrix(dragTransform(true, pivot, { x: 10, y: 10 }, { x: 10, y: 14 }))[0], 1);
  // MPC:320-323: atan2(pivot.y - y, x - pivot.x) now minus the same for the last point: the pointer at (10, 0) then (0, 10) around (0, 0): atan2(-10, 0) - atan2(0, 10) = -PI / 2
  const quarter = matrix(dragTransform(false, pivot, { x: 10, y: 0 }, { x: 0, y: 10 }));
  near(quarter[1], -1);
  near(quarter[0], 0);
  near(quarter[4], 1);
  // the same angle with the pivot elsewhere: the pointer goes round (30, 20) from (40, 20) to (30, 30): atan2(-10, 0) - atan2(0, 10)
  near(matrix(dragTransform(false, { x: 30, y: 20 }, { x: 40, y: 20 }, { x: 30, y: 30 }))[1], -1);
});

test('what moves in a piece is what the bounds of its model did', () => {
  // MPC:340-352: the centre in x and in z (the piece's y), the lowest point (the piece's elevation) and the three sizes
  const change = ModelPreviewModel.boundsChange([-1, 0, -2], [1, 2, 2], [0, 1, -1], [4, 5, 3]);
  assert.deepEqual({ ...change }, { x: 2, y: 1, elevation: 1, width: 4, depth: 4, height: 4 });
  assert.deepEqual({ ...ModelPreviewModel.boundsChange([0, 0, 0], [2, 2, 2], [0, 0, 0], [2, 2, 2]) }, { x: 0, y: 0, elevation: 0, width: 2, depth: 2, height: 2 });
});

test('a deformable group stands for the transformation of its name, a matrix and its rows are each other\'s', () => {
  const suffix = page.ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX;
  assert.equal(ModelPreviewModel.transformationName(`hinge_door${suffix}`), 'hinge_door');
  assert.equal(ModelPreviewModel.transformationName(`${suffix}${suffix}`), suffix);
  // MPC:360: a name shorter than the suffix is cut at a negative length, which gives nothing
  assert.equal(ModelPreviewModel.transformationName('ab'), '');
  // MPC:811-816: the rows are the 3 x 4 matrix of the transformation, the 4 x 4 matrix of the group has its translation in the last column of the rows
  const rows = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]];
  const asMatrix = matrix(ModelPreviewModel.transformationMatrix(rows));
  assert.deepEqual(asMatrix, [1, 5, 9, 0, 2, 6, 10, 0, 3, 7, 11, 0, 4, 8, 12, 1]);
  assert.deepEqual(JSON.parse(JSON.stringify(ModelPreviewModel.transformationRows(asMatrix))), rows);
});

test('a moved group replaces the transformation of its name in the list of the piece, and is added to it otherwise', () => {
  const rowsOf = (list) => Array.from(list, (transformation) => [transformation.getName(), JSON.parse(JSON.stringify(transformation.getMatrix()))]);
  const moved = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 7, 8, 9, 1];
  const first = new Transformation('a', [[1, 0, 0, 1], [0, 1, 0, 1], [0, 0, 1, 1]]);
  const second = new Transformation('b', [[1, 0, 0, 2], [0, 1, 0, 2], [0, 0, 1, 2]]);
  const row = (x, y, z) => [[1, 0, 0, x], [0, 1, 0, y], [0, 0, 1, z]];
  // MPC:356-370: the one of the same name leaves, the new one comes last, and the list given is not changed
  const given = [first, second];
  assert.deepEqual(rowsOf(ModelPreviewModel.replaceTransformation(given, 'a', moved)), [['b', row(2, 2, 2)], ['a', row(7, 8, 9)]]);
  assert.deepEqual(rowsOf(given), [['a', row(1, 1, 1)], ['b', row(2, 2, 2)]]);
  assert.deepEqual(rowsOf(ModelPreviewModel.replaceTransformation(given, 'c', moved)), [['a', row(1, 1, 1)], ['b', row(2, 2, 2)], ['c', row(7, 8, 9)]]);
  // no transformation yet: the list starts with the new one; only the first of two of the same name leaves
  assert.deepEqual(rowsOf(ModelPreviewModel.replaceTransformation(null, 'a', moved)), [['a', row(7, 8, 9)]]);
  assert.deepEqual(rowsOf(ModelPreviewModel.replaceTransformation([first, second, first], 'a', moved)), [['b', row(2, 2, 2)], ['a', row(1, 1, 1)], ['a', row(7, 8, 9)]]);
});

test('the matrices of a pivot: the translation to the centre, the view rotations, the matrix from the origin of a hinge and of a ball, the step around the pivot and the inverse that may not exist', () => {
  const { mat4: m } = page;
  const near = (matrix, expected) => matrix.forEach((v, i) => assert.ok(Math.abs(v - expected[i]) < 1e-5, `${i}: ${v} != ${expected[i]}`));
  const translation = ModelPreviewModel.translationTo([1, 2, 3]);
  near(translation, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 2, 3, 1]);
  // a yaw of a quarter turn and no pitch: the rotation about y, and the inverse that undoes it
  const rotations = ModelPreviewModel.viewRotations({ yaw: Math.PI / 2, pitch: 0, distanceFactor: 1 });
  near(rotations.yaw, [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1]);
  near(rotations.pitch, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  near(rotations.atScreen, [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1]);
  // the hinge: the translation, then the inverse of the transform to the model (turned in place), then the rotation
  const toModel = m.fromYRotation(m.create(), Math.PI / 2);
  const hinge = ModelPreviewModel.hingeFromOrigin(translation, toModel, m.fromXRotation(m.create(), Math.PI));
  near(toModel, m.invert(m.create(), m.fromYRotation(m.create(), Math.PI / 2)), 'the argument is inverted in place');
  const expectedHinge = m.clone(translation);
  m.mul(expectedHinge, expectedHinge, toModel);
  m.mul(expectedHinge, expectedHinge, m.fromXRotation(m.create(), Math.PI));
  near(hinge, expectedHinge);
  // a matrix with no inverse stays as it is, as in the base
  const flat = Float32Array.of(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1);
  const kept = ModelPreviewModel.hingeFromOrigin(translation, flat, m.create());
  assert.equal(flat[0], 0);
  near(kept.slice(0, 11), Array(11).fill(0));
  assert.equal(ModelPreviewModel.inverseOrNull(flat), null);
  near(ModelPreviewModel.inverseOrNull(translation), [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -1, -2, -3, 1]);
  // the ball: the translation, the inverse given, the yaw then the pitch
  const ball = ModelPreviewModel.ballFromOrigin(translation, m.create(), rotations);
  const expectedBall = m.clone(translation);
  m.mul(expectedBall, expectedBall, rotations.yaw);
  m.mul(expectedBall, expectedBall, rotations.pitch);
  near(ball, expectedBall);
  // the step around the pivot: from * step * to
  const step = m.fromZRotation(m.create(), 0.5);
  const around = ModelPreviewModel.aroundPivot(translation, step, ModelPreviewModel.inverse(translation));
  const expected = m.clone(step);
  m.mul(expected, expected, ModelPreviewModel.inverse(translation));
  m.mul(expected, translation, expected);
  near(around, expected);
  near(around.slice(0, 3), [Math.cos(0.5), Math.sin(0.5), 0]);
});
