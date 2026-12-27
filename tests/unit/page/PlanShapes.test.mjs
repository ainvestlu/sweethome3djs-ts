// PlanShapes (sh3djs/src/ui/PlanShapes.ts: the handles and marks of the plan; the page-code wave, plan 7, step 2). Each shape was compared segment by segment with the base's static fields
// (git show edcffadb:sh3djs/src/PlanComponent.js) when it was converted; plan-pixels.spec.ts draws them. Here: that every one exists, its box, and that the turned ones are the turn of theirs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { PlanShapes, AffineTransform, PathIterator } = loadCore({ stubs: ['document', 'canvas'] });
const box = (shape) => { const b = shape.getBounds2D(); return [b.getX(), b.getY(), b.getWidth(), b.getHeight()].map((v) => Math.round(v * 1000) / 1000); };
const segments = (shape) => {
  const found = [];
  for (const it = shape.getPathIterator(null); !it.isDone(); it.next()) { const c = [0, 0, 0, 0, 0, 0]; found.push([it.currentSegment(c), ...c.map((v) => Math.round(v * 1000) / 1000 + 0)]); }
  return found;
};

test('the handles made of lines have the size they are drawn at', () => {
  assert.deepEqual(box(PlanShapes.ELEVATION_INDICATOR), [-2.5, -5, 5, 10]);
  assert.deepEqual(box(PlanShapes.FURNITURE_HEIGHT_INDICATOR), [-2.5, -6, 5, 12]);
  assert.deepEqual(box(PlanShapes.FURNITURE_RESIZE_INDICATOR), [-4, -4, 14, 14]);
  assert.deepEqual(box(PlanShapes.LIGHT_POWER_INDICATOR), [-8, -3.5, 12, 3.5]);
  assert.deepEqual(box(PlanShapes.WALL_ORIENTATION_INDICATOR), [-4, -4, 8, 8]);
  assert.deepEqual(box(PlanShapes.WALL_AND_LINE_RESIZE_INDICATOR), [5, -2, 7, 4]);
  assert.deepEqual(box(PlanShapes.CAMERA_ELEVATION_INDICATOR), [-2.5, -4, 5, 8]);
  assert.deepEqual(box(PlanShapes.COMPASS_RESIZE_INDICATOR), [-1.5, -6, 13.5, 12]);
  assert.deepEqual(box(PlanShapes.DIMENSION_LINE_MARK_END), [-5, -5, 10, 10]);
  assert.deepEqual(box(PlanShapes.ARROW), [-5, -2, 5, 4]);
  assert.equal(PlanShapes.DIMENSION_LINE_HEIGHT_INDICATOR, PlanShapes.FURNITURE_HEIGHT_INDICATOR);
});

test('an open mark is not closed and the three bars of the light are', () => {
  const closings = (shape) => segments(shape).filter(([type]) => type === PathIterator.SEG_CLOSE).length;
  assert.equal(closings(PlanShapes.ARROW), 0);
  assert.equal(closings(PlanShapes.LIGHT_POWER_INDICATOR), 3);
  assert.deepEqual(segments(PlanShapes.ARROW).map(([type, x, y]) => [type, x, y]),
    [[PathIterator.SEG_MOVETO, -5, -2], [PathIterator.SEG_LINETO, 0, 0], [PathIterator.SEG_LINETO, -5, 2]]);
});

test('the turned handles are the turn of the furniture\'s and the compass\'s', () => {
  const turned = (shape, angle) => segments(shape.createTransformedShape(AffineTransform.getRotateInstance(angle)));
  assert.deepEqual(segments(PlanShapes.CAMERA_YAW_ROTATION_INDICATOR), turned(PlanShapes.FURNITURE_ROTATION_INDICATOR, -Math.PI / 4));
  assert.deepEqual(segments(PlanShapes.CAMERA_PITCH_ROTATION_INDICATOR), turned(PlanShapes.FURNITURE_PITCH_ROTATION_INDICATOR, Math.PI));
  assert.deepEqual(segments(PlanShapes.DIMENSION_LINE_HEIGHT_ROTATION_INDICATOR), turned(PlanShapes.COMPASS_ROTATION_INDICATOR, Math.PI / 2));
  // the roll handle is the pitch one mirrored about the diagonal: (x, y) goes to (-y, -x)
  const pitch = segments(PlanShapes.FURNITURE_PITCH_ROTATION_INDICATOR).filter(([type]) => type <= PathIterator.SEG_LINETO).map(([, x, y]) => [0 - y, 0 - x]);
  assert.deepEqual(segments(PlanShapes.FURNITURE_ROLL_ROTATION_INDICATOR).filter(([type]) => type <= PathIterator.SEG_LINETO).map(([, x, y]) => [x, y]), pitch);
});

test('the camera and the compass are about one unit wide', () => {
  assert.deepEqual(box(PlanShapes.CAMERA_HUMAN_BODY), [-0.5, -0.425, 1, 0.85]);
  assert.deepEqual(box(PlanShapes.CAMERA_BODY), [-0.5, -0.5, 1, 1]);
  assert.equal(box(PlanShapes.CAMERA_HUMAN_HEAD)[3], 1.1);
  const [x, , width] = box(PlanShapes.COMPASS);
  assert.ok(Math.abs(x + width / 2) < 0.001, 'centred');
  assert.ok(width > 1.19 && width < 1.23, String(width));
});
