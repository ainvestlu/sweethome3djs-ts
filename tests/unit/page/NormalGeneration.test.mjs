// GeometryInfo3D's generated normals (page-code wave, plan 5, Task 5c, ruling P5-T5c-2): the smoothing of the normals at the vertices the faces share was a walk of a
// linked list of every face of the vertex for each corner of it, with an atan2 for each pair. It is now a counting sort of the corners, the test of each pair of
// corners made once (it is the same both ways), and the atan2 called only for a slope within a relative 1E-9 of the crease's tangent. The answer must not change by a
// bit: the reference here is the previous code, kept as it was, and every mesh, crease angle and near-threshold angle below gives the same normals and indices on both.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadScenePage } from '../support/scene-dump.mjs';

const page = loadScenePage();
const { vec3, GeometryInfo3D } = page;

/** The code of computeNormals before this task (its smoothing branch), on the page's vec3: the normals and the normal indices it generates. */
function previousComputeNormals(creaseAngle, vertices, coordinatesIndices) {
  const normals = [];
  const normalIndices = [];
  const vector1 = vec3.create();
  const vector2 = vec3.create();
  const sharedVertices = [];
  for (let i = 0; i < coordinatesIndices.length; i += 3) {
    const vertex = vertices[coordinatesIndices[i + 1]];
    vec3.sub(vector1, vertices[coordinatesIndices[i + 2]], vertex);
    vec3.sub(vector2, vertices[coordinatesIndices[i]], vertex);
    const normal = vec3.cross(vec3.create(), vector1, vector2);
    for (let j = 0; j < 3; j++) {
      const vertexIndex = coordinatesIndices[i + j];
      sharedVertices[vertexIndex] = { normal, nextVertex: sharedVertices[vertexIndex] };
      normals.push(normal);
      normalIndices.push(normals.length - 1);
    }
  }
  const crossProduct = vec3.create();
  for (let i = 0; i < coordinatesIndices.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const vertexIndex = coordinatesIndices[i + j];
      const normalIndex = normalIndices[i + j];
      const defaultNormal = normals[normalIndex];
      const normal = vec3.create();
      for (let sharedVertex = sharedVertices[vertexIndex]; sharedVertex !== undefined; sharedVertex = sharedVertex.nextVertex) {
        if (sharedVertex.normal === defaultNormal) {
          vec3.add(normal, normal, sharedVertex.normal);
        } else {
          const dotProduct = vec3.dot(sharedVertex.normal, defaultNormal);
          if (dotProduct > 0 || creaseAngle > Math.PI / 2) {
            const angle = Math.abs(Math.atan2(vec3.length(vec3.cross(crossProduct, sharedVertex.normal, defaultNormal)), dotProduct));
            if (angle < creaseAngle - 1E-3) {
              vec3.add(normal, normal, sharedVertex.normal);
            }
          }
        }
      }
      if (vec3.squaredLength(normal) !== 0) {
        vec3.normalize(normal, normal);
      } else {
        vec3.copy(normal, defaultNormal);
        vec3.normalize(normal, normal);
      }
      normals[normalIndex] = normal;
    }
  }
  return { normals: normals.map((normal) => Array.from(normal)), normalIndices };
}

/** The normals and indices GeometryInfo3D.computeNormals gives for the mesh. */
function currentComputeNormals(creaseAngle, vertices, coordinatesIndices) {
  const info = new GeometryInfo3D(GeometryInfo3D.TRIANGLE_ARRAY);
  if (creaseAngle !== undefined) {
    info.setCreaseAngle(creaseAngle);
  }
  const normals = [];
  const normalIndices = [];
  info.computeNormals(vertices, coordinatesIndices, normals, normalIndices);
  return { normals: normals.map((normal) => Array.from(normal)), normalIndices: Array.from(normalIndices) };
}

const bits = (numbers) => numbers.map((n) => (Object.is(n, -0) ? '-0' : String(n)));
/** The two answers must be equal to the bit: the same normals (a NaN or a signed zero included) and the same indices. */
function same(creaseAngle, vertices, coordinatesIndices, message) {
  const previous = previousComputeNormals(creaseAngle === undefined ? 44 * Math.PI / 180 : creaseAngle, vertices, coordinatesIndices);
  const current = currentComputeNormals(creaseAngle, vertices, coordinatesIndices);
  assert.deepStrictEqual(current.normalIndices, Array.from(previous.normalIndices), message);
  assert.strictEqual(current.normals.length, previous.normals.length, message);
  for (let i = 0; i < previous.normals.length; i++) {
    assert.deepStrictEqual(bits(current.normals[i]), bits(previous.normals[i]), `${message}: normal ${i}`);
  }
}

/** A seeded generator (mulberry32). */
function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CREASES = [undefined, 1E-5, 1E-3, 0.0015, 0.01, 0.3, 0.7, 44 * Math.PI / 180, 1, 1.5, Math.PI / 2, Math.PI / 2 + 0.0005, Math.PI / 2 + 0.01, 2, 3, 3.1, Math.PI, 4];

test('random meshes of every vertex count (high and low valences, repeated indices, flat and degenerate faces), every crease angle: the same normals to the bit', () => {
  const next = random(20261215);
  for (let mesh = 0; mesh < 160; mesh++) {
    const vertexCount = 3 + Math.floor(next() * (mesh % 4 === 0 ? 6 : 40));
    const grid = mesh % 3 === 0;
    const vertices = [];
    for (let v = 0; v < vertexCount; v++) {
      vertices.push(grid
        ? vec3.fromValues(Math.floor(next() * 4), Math.floor(next() * 4), Math.floor(next() * 3))
        : vec3.fromValues((next() - 0.5) * 200, (next() - 0.5) * 200, (next() - 0.5) * 200));
    }
    const faceCount = 1 + Math.floor(next() * (mesh % 5 === 0 ? 400 : 60));
    const indices = [];
    for (let i = 0; i < 3 * faceCount; i++) {
      indices.push(Math.floor(next() * vertexCount));
    }
    for (const creaseAngle of CREASES) {
      same(creaseAngle, vertices, indices, `mesh ${mesh} crease ${creaseAngle}`);
    }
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

test('a fan of faces on one vertex (a pole or an apex shared by many faces): the same normals below, at and above the 256 corners whose pairs are kept in a table, and far above', () => {
  const next = random(99);
  for (const rim of [255, 256, 257, 1500]) {
    for (const wobble of [0, 0.05, 0.6]) {
      const vertices = [vec3.fromValues(0, 0, 0)];
      const indices = [];
      for (let i = 0; i <= rim; i++) {
        const angle = 2 * Math.PI * i / rim;
        vertices.push(vec3.fromValues(10 * Math.cos(angle), 10 * Math.sin(angle), wobble * 10 * (next() - 0.5)));
      }
      for (let i = 1; i <= rim; i++) {
        indices.push(0, i, i + 1);
      }
      for (const creaseAngle of rim === 1500 ? [undefined, 1.5, 3] : [undefined, 0.3, 1.5, 3]) {
        same(creaseAngle, vertices, indices, `fan ${rim} wobble ${wobble} crease ${creaseAngle}`);
      }
    }
  }
});
