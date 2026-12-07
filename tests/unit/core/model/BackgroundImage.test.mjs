// Unit tests of the core's BackgroundImage constructors and getScale (sh3djs/src/core/model/BackgroundImage.ts).
// Expected values: BackgroundImage.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/BackgroundImage.java`), cited BI:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { javaValues } from '../../support/wizard-trace.mjs';

const page = loadCore();
const { BackgroundImage, URLContent } = page;
const image = new URLContent('test://plan.png');

test('BackgroundImage(Content, 7 floats) creates a visible image that keeps every value', () => {
  // BI:45-52 delegates to the 9-argument constructor with visible = true; BI:57-72 stores every value
  const background = new BackgroundImage(image, 10, 1, 2, 4, 6, 20, 30);
  assert.equal(background.getImage(), image); // BI:77
  assert.equal(background.getScaleDistance(), 10); // BI:84
  assert.equal(background.getScaleDistanceXStart(), 1); // BI:92
  assert.equal(background.getScaleDistanceYStart(), 2); // BI:100
  assert.equal(background.getScaleDistanceXEnd(), 4); // BI:108
  assert.equal(background.getScaleDistanceYEnd(), 6); // BI:116
  assert.equal(background.getXOrigin(), 20); // BI:146
  assert.equal(background.getYOrigin(), 30); // BI:153
  assert.equal(background.isVisible(), true); // BI:49-50 passes true; BI:161 returns !invisible
});

test('BackgroundImage(Content, 7 floats, boolean) keeps the visibility it is given', () => {
  // BI:57-72: invisible = !visible, isVisible() (BI:161) returns !invisible
  assert.equal(new BackgroundImage(image, 10, 1, 2, 4, 6, 20, 30, true).isVisible(), true);
  const hidden = new BackgroundImage(image, 10, 1, 2, 4, 6, 20, 30, false);
  assert.equal(hidden.isVisible(), false);
  assert.equal(hidden.getImage(), image);
  assert.equal(hidden.getXOrigin(), 20);
  assert.equal(hidden.getYOrigin(), 30);
});

test('BackgroundImage.getScale() divides the scale distance by the distance between the two points', () => {
  // BI:123-127 calls the static getScale with its own fields; BI:135-141: scaleDistance / Point2D.distance(xStart, yStart, xEnd, yEnd)
  // the points (0, 0) and (3, 4) are 5 apart: 10 / 5 = 2
  assert.equal(new BackgroundImage(image, 10, 0, 0, 3, 4, 0, 0).getScale(), 2);
  // (1, 2) to (4, 6): the same distance 5; 25 / 5 = 5
  assert.equal(new BackgroundImage(image, 25, 1, 2, 4, 6, 0, 0, false).getScale(), 5);
});

test('BackgroundImage.getScale(5 floats) is the static form of the same division', () => {
  // BI:135-141: scaleDistance / Point2D.distance(scaleDistanceXStart, scaleDistanceYStart, scaleDistanceXEnd, scaleDistanceYEnd)
  assert.equal(BackgroundImage.getScale(10, 0, 0, 3, 4), 2);
  assert.equal(BackgroundImage.getScale(100, 10, 10, 10, 60), 2); // distance 50
  // two equal points: Java float division by 0.0 gives infinity (BI:137-141)
  assert.equal(BackgroundImage.getScale(10, 5, 5, 5, 5), Infinity);
});

test('BackgroundImage keeps a null image, in both constructors (Review Focus 4)', () => {
  // BI:32 `Content image`, BI:61 `this.image = image`: Java stores null without a check; getImage returns it (BI:77-79)
  const visible = new BackgroundImage(null, 10, 0, 0, 3, 4, 1, 2);
  assert.equal(visible.getImage(), null);
  assert.equal(visible.isVisible(), true); // BI:49-50
  assert.equal(visible.getScale(), 2); // BI:123-141, the image takes no part
  const hidden = new BackgroundImage(null, 10, 0, 0, 3, 4, 1, 2, false);
  assert.equal(hidden.getImage(), null);
  assert.equal(hidden.isVisible(), false); // BI:71, BI:161
  assert.equal(hidden.getXOrigin(), 1); // BI:146
  assert.equal(hidden.getYOrigin(), 2); // BI:153
});

test('both constructors take the floats of the doubles given as distances, points and origin (BI:45-72, defect 403)', () => {
  // BI:45-48 and :57-60 `float scaleDistance ... yOrigin`: a double that is not a float (0.3, 94.4, 1/3, 1e-7) is its float (BI:62-68 store it)
  const f = Math.fround;
  const read = (b) => [b.getScaleDistance(), b.getScaleDistanceXStart(), b.getScaleDistanceYStart(), b.getScaleDistanceXEnd(),
    b.getScaleDistanceYEnd(), b.getXOrigin(), b.getYOrigin()];
  const expected = [f(0.3), f(94.4), f(1 / 3), f(1e-7), f(123.4), f(0.7), f(-5.1)];
  assert.deepEqual(read(new BackgroundImage(image, 0.3, 94.4, 1 / 3, 1e-7, 123.4, 0.7, -5.1)), expected);
  assert.deepEqual(read(new BackgroundImage(image, 0.3, 94.4, 1 / 3, 1e-7, 123.4, 0.7, -5.1, false)), expected);
  // the scale of the float twin is the scale of the doubles
  const doubles = new BackgroundImage(image, 0.3, 94.4, 1 / 3, 1e-7, 123.4, 0.7, -5.1);
  const floats = new BackgroundImage(image, ...expected);
  assert.equal(doubles.getScale(), floats.getScale());
  // ... which is Java's float quotient (BI:123-141, printed by OpenJDK 21, tests/unit/fixtures/model-float/java-output.txt), also the static one
  const [javaScale, javaScaleHidden, javaTen, javaOne, javaTwo] = javaValues('BackgroundImage scale of the floats of defect 403', 'model-float');
  assert.equal(doubles.getScale(), javaScale);
  assert.equal(new BackgroundImage(image, 0.3, 94.4, 1 / 3, 1e-7, 123.4, 0.7, -5.1, false).getScale(), javaScaleHidden);
  assert.equal(BackgroundImage.getScale(10, 0, 0, 3, 4), javaTen);
  assert.equal(BackgroundImage.getScale(0.1, 0.3, 94.4, 1 / 3, 123.4), javaOne);
  assert.equal(BackgroundImage.getScale(94.4, 1e-7, 0.7, -5.1, 1 / 3), javaTwo);
});
