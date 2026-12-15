// What the Max3DSLoader and DAELoader tests compare with the Java loaders' scenes (page-code wave, plan 5, Task 4): the Java side is tests/unit/fixtures/page/models/3ds-dae-java-output.txt.
// The scene graphs are compared node by node (`skeleton`), then shape by shape: the shapes of a 3DS model come in the order of Java's identity hash of the materials (a hash order, carry item 67)
// and so are matched whatever their order, each page shape to a Java shape with the same appearance and the same triangles; the shapes of a DAE model come in the order of its file, which is compared (`ordered`).
import { canonicalCase, sameAppearance } from './scene-dump.mjs';

const NODE = /^\s*(Group|BranchGroup|SharedGroup|Link|TransformGroup|Shape)/;

/** The node lines of a dump (Java's root is a BranchGroup, the page's a Group); the sign of a zero in a transform is not what the drawing reads. */
export const skeleton = (lines) => lines.filter((line) => NODE.test(line)).map((line) => line.replace('BranchGroup', 'Group').replace(/(^| )-0\.0(?= |$)/g, '$10.0'));

const withoutTextureSize = (appearance) => appearance.replace(/texture=\d+x\d+/, 'texture=image');

/** The number of shapes of a dump. */
export const shapeCount = (lines) => lines.filter((line) => line.trim() === 'Shape').length;

/** A triangle or segment of a canonical case as it reads without the normals: each corner's position and texture coordinates. A triangle of two equal points does not count (Java3D's triangulator drops what the page's keeps). */
function withoutNormals(text) {
  const corners = text.split(' ;; ').map((corner) => corner.split(' | '));
  if (corners.length === 3 && new Set(corners.map(([position]) => position)).size < 3) {
    return null;
  }
  return corners.map(([position, , texture]) => `${position} | ${texture}`).sort().join(' ;; ');
}

/**
 * The shapes of the page's dump that no shape of Java's dump matches (a shape matches a still unmatched one of Java's with the same appearance, `options.appearance` for `sameAppearance`, and the
 * same triangles and segments, with their normals unless `options.normals` is false: the page's GeometryInfo3D and Java3D's NormalGenerator differ there, carry item 99). An empty list is a scene
 * equal to Java's. With `ordered`, the n-th shape of the page is compared with the n-th of Java's.
 */
export function unmatchedShapes(page, java, { appearance = {}, normals = true, ordered = false } = {}) {
  const geometry = (shape) => [shape.triangles, shape.segments].map((list) => (normals ? list : list.map(withoutNormals).filter((text) => text !== null).sort()).join('\n')).join('\n--\n');
  const javaShapes = [...canonicalCase(java).shapes];
  const unmatched = [];
  const same = (shape, other) => sameAppearance(withoutTextureSize(shape.appearance), withoutTextureSize(other.appearance), appearance) && geometry(shape) === geometry(other);
  if (ordered) {
    const pageShapes = canonicalCase(page).shapes;
    const differing = (index) => index >= pageShapes.length || index >= javaShapes.length || !same(pageShapes[index], javaShapes[index]);
    return Array.from({ length: Math.max(pageShapes.length, javaShapes.length) }, (_, index) => index).filter(differing).map((index) => pageShapes[index] ?? javaShapes[index]);
  }
  for (const shape of canonicalCase(page).shapes) {
    const index = javaShapes.findIndex((other) => same(shape, other));
    if (index < 0) {
      unmatched.push(shape);
    } else {
      javaShapes.splice(index, 1);
    }
  }
  return unmatched.length === 0 && javaShapes.length === 0 ? [] : [...unmatched, ...javaShapes];
}
