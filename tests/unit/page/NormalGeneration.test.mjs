// GeometryInfo3D's generated normals (page-code wave, plan 5, Task 5c, ruling P5-T5c-2): the smoothing of the normals at the vertices the faces share was a walk of a
// linked list of every face of the vertex for each corner of it, with an atan2 for each pair. It is now a counting sort of the corners, the test of each pair of
// corners made once (it is the same both ways), and the atan2 called only for a slope within a relative 1E-9 of the crease's tangent. The answer must not change by a
// bit: the reference here is the previous code, kept as it was, and every mesh, crease angle and near-threshold angle below gives the same normals and indices on both.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { vec3, GeometryInfo3D, same, CREASES, NORMAL_SHARDS } from '../support/normal-generation.mjs';

// The two long tests (the random meshes and the fans on one vertex) are NormalGeneration0..3.test.mjs, a quarter each (tests/unit/support/normal-generation.mjs), so that the suites run on several cores
test('every shard file of the two long tests is there', () => {
  for (let part = 0; part < NORMAL_SHARDS; part++) {
    const file = path.join(path.dirname(fileURLToPath(import.meta.url)), `NormalGeneration${part}.test.mjs`);
    assert.match(fs.readFileSync(file, 'utf8'), new RegExp(`registerNormalShard\\(${part}\\);`), file);
  }
});

test('a fan of faces round a vertex, their normals at angles within 1E-6 of the crease less 1E-3 (the slope band): the same decision as the atan2 gives', () => {
  for (const creaseAngle of [0.3, 0.7, 44 * Math.PI / 180, 1.2, 1.5, Math.PI / 2 - 0.0005, 2, 3]) {
    const limit = creaseAngle - 1E-3;
    const vertices = [vec3.fromValues(0, 0, 0), vec3.fromValues(1, 0, 0), vec3.fromValues(0, 1, 0)];
    const indices = [0, 1, 2];
    // a second face turned about the x axis by the angle: its normal makes that angle with the first one
    for (const delta of [0, 1E-14, 1E-12, 1E-10, 1E-9, 3E-9, 1E-8, 1E-7, 1E-6]) {
      for (const sign of [-1, 1]) {
        const angle = limit + sign * delta;
        const faceVertices = [...vertices, vec3.fromValues(0, -Math.cos(angle), Math.sin(angle))];
        same(creaseAngle, faceVertices, [0, 1, 2, 1, 0, 3], `crease ${creaseAngle} angle ${angle}`);
        // the same turned the other way, and scaled (a longer cross product: the slope is the same, the float rounding of the products differs)
        const scaled = [vec3.fromValues(0, 0, 0), vec3.fromValues(300, 0, 0), vec3.fromValues(0, 300, 0), vec3.fromValues(0, -300 * Math.cos(angle), -300 * Math.sin(angle))];
        same(creaseAngle, scaled, [0, 1, 2, 1, 0, 3], `scaled crease ${creaseAngle} angle ${angle}`);
      }
    }
  }
});

test('the edges: a mesh of one face, faces with repeated or equal vertices, flat faces, huge and tiny coordinates, NaN and infinite ones', () => {
  const v = (x, y, z) => vec3.fromValues(x, y, z);
  const meshes = [
    [[v(0, 0, 0), v(1, 0, 0), v(0, 1, 0)], [0, 1, 2]],
    [[v(0, 0, 0), v(1, 0, 0), v(0, 1, 0)], [0, 1, 2, 0, 1, 2, 2, 1, 0]],
    [[v(0, 0, 0), v(1, 0, 0), v(2, 0, 0)], [0, 1, 2, 2, 1, 0]],
    [[v(0, 0, 0), v(1, 0, 0), v(0, 1, 0)], [0, 0, 1, 0, 1, 1, 2, 2, 2]],
    [[v(1e30, 0, 0), v(0, 1e30, 0), v(0, 0, 1e30), v(1e-30, 0, 0), v(0, 1e-30, 0)], [0, 1, 2, 1, 2, 3, 2, 3, 4, 0, 3, 4]],
    [[v(1e20, 1e20, 0), v(-1e20, 1e20, 0), v(0, -1e20, 1e20), v(0, 0, -1e20)], [0, 1, 2, 0, 2, 3, 1, 3, 2]],
    [[v(NaN, 0, 0), v(1, 0, 0), v(0, 1, 0), v(0, 0, 1)], [0, 1, 2, 1, 2, 3, 3, 2, 1]],
    [[v(Infinity, 0, 0), v(1, 0, 0), v(0, 1, 0), v(0, 0, 1)], [0, 1, 2, 1, 2, 3, 3, 2, 1]],
    [[v(0, 0, 0), v(1e19, 0, 0), v(0, 1e19, 0), v(0, 0, 1e19)], [0, 1, 2, 0, 1, 3, 0, 2, 3]],
  ];
  for (const [vertices, indices] of meshes) {
    for (const creaseAngle of CREASES) {
      same(creaseAngle, vertices, indices, `${indices} crease ${creaseAngle}`);
    }
  }
  // no faces at all, and a vertex array with unused vertices
  same(undefined, [v(0, 0, 0)], [], 'no face');
  same(1, [v(0, 0, 0), v(1, 0, 0), v(0, 1, 0), v(5, 5, 5), v(6, 6, 6)], [0, 1, 2], 'unused vertices');
});

test('a crease angle of zero or less keeps the runs of equal faces (the other branch, unchanged)', () => {
  const info = new GeometryInfo3D(GeometryInfo3D.TRIANGLE_ARRAY);
  info.setCreaseAngle(0);
  const normals = [];
  const normalIndices = [];
  const vertices = [vec3.fromValues(0, 0, 0), vec3.fromValues(1, 0, 0), vec3.fromValues(0, 1, 0), vec3.fromValues(1, 1, 0)];
  info.computeNormals(vertices, [0, 1, 2, 2, 1, 3], normals, normalIndices);
  assert.strictEqual(normals.length, 1);
  assert.deepStrictEqual(Array.from(normalIndices), [0, 0, 0, 0, 0, 0]);
});
