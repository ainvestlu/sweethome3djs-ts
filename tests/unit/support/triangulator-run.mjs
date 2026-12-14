// Runs one corpus case (tests/unit/support/triangulator-corpus.mjs) through the page's Triangulator, as GeometryInfo3D calls it (scene3d.js: the
// vertices are gl-matrix vec3, the texture and normal indices are empty arrays when the geometry has none), and prints the result the way the Java
// program prints Java3D's: the triangles' coordinate indices, then `\tT:` the texture ones and `\tN:` the normal ones when the case has them.
// Each case runs under a time limit (vm's `timeout`, which interrupts a loop that does not end): a case over it is `!TIMEOUT`.
import vm from 'node:vm';
import { loadCore, plain } from './core.mjs';

export const CASE_TIME_LIMIT_MS = 20000;

export function makeRunner() {
  const page = loadCore();
  vm.runInContext(`globalThis.__triangulate = function (c) {
    var vertices = [];
    for (var i = 0; i < c.coordinates.length; i += 3) vertices.push(vec3.fromValues(c.coordinates[i], c.coordinates[i + 1], c.coordinates[i + 2]));
    var tri = [], tex = [], nor = [];
    new Triangulator().triangulate(vertices, c.indices.slice(), c.texture.slice(), c.normals.slice(), c.strips === null ? null : c.strips.slice(), tri, tex, nor);
    return { coordinates: tri, texture: tex, normals: nor };
  };
  globalThis.__run = function () { globalThis.__result = globalThis.__triangulate(globalThis.__case); };`, page);
  const script = new vm.Script('__run()');
  return {
    page,
    /** {coordinates, texture, normals} (arrays), or {error} for an exception thrown by the page (its class name: the message is the engine's) or {timeout: true}. */
    run(c) {
      page.__case = c;
      page.__result = undefined;
      try {
        script.runInContext(page, { timeout: CASE_TIME_LIMIT_MS });
      } catch (e) {
        if (e && e.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT') return { timeout: true };
        return { error: e && e.name };
      }
      const r = page.__result;
      return { coordinates: plain(r.coordinates), texture: plain(r.texture), normals: plain(r.normals) };
    },
  };
}

/** The result as the Java program prints it. */
export function printResult(r) {
  if (r.timeout) return '!TIMEOUT';
  if (r.error) return `!${r.error}`;
  let text = r.coordinates.join(' ');
  if (r.texture.length > 0) text += `\tT:${r.texture.join(' ')}`;
  if (r.normals.length > 0) text += `\tN:${r.normals.join(' ')}`;
  return text;
}
