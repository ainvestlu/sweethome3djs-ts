// The dump of a 3D scene (page-code wave, plan 5, ruling P5-C): one text format, printed by the Java program of the oracle (the `#` lines of
// tests/unit/fixtures/page/scene3d/java-output.txt: Java3D 1.6.2's scene graph, built by the bb90e71 classes) and by this module for the `scene3d`
// graph of the page (scene3d.js at the base, then sh3djs/src/view/scene3d.ts), so that a task compares what the page builds with what Java builds.
//
// A case is `case <id>`, the scene's lines, `end <id>`; an error is a line `!<class>: <message>`. The scene's lines are one node per line, two spaces
// of indentation for each level of depth (the root is at depth 1):
//
//   BranchGroup | Group | SharedGroup  a group (Object3DBranch and its subclasses are BranchGroups)
//   Link                                a link: the shared group it points at follows, one level deeper
//   TransformGroup <m00 m01 ... m33>    a transform group and its 4 x 4 matrix, row by row
//   Shape                               a shape: first its appearance, then each geometry
//     appearance ambient=<r g b> diffuse=<r g b> emissive=<r g b> specular=<r g b> shininess=<f> transparency=<f> cull=<NONE|BACK|FRONT>
//                backFaceNormalFlip=<bool> texture=<WxH|none> [textureTransform=<16 floats, row by row>]
//                [texgen=<planeS>/<planeT>]  (the pieces' cases print it when the shape generates its texture coordinates; `material=-` when no colour is set; `-` for an attribute the shape does not have)
//     pickable false                    the shape is not pickable (the cases of the pieces of furniture print it, after the appearance)
//     appearance none                   a shape with no appearance
//     geometry <triangles|lines> source=<the class that holds it> vertices=<n> indices=<n|->
//       coordinates <3 floats per vertex>          normals <3 floats per vertex | ->
//       textureCoordinates <2|3>: <floats | ->     coordinateIndices <ints | ->
//       normalIndices <ints | ->                   textureCoordinateIndices <ints | ->   (`-` also when they are the coordinate indices)
//       triangles <count>   then one line per triangle: three corners separated by ` ;; `, each `x y z | nx ny nz | u v` (`-` for an absent part)
//       segments <count>    then one line per segment: two corners, in the same form
//   <Class> unsupported                 a node the format does not know
//
// Every float is `Float.toString`'s text (`-0.0` and `1.0E-5` included). Strips and fans are expanded into triangles in Java3D's own order, quads by the convention below
// (a quad i, i+1, i+2, i+3 is the triangles (i, i+1, i+2) and (i, i+2, i+3): the split is this format's convention, on both sides, Java3D defines none, so a planar quad
// and a pair of triangles along the other diagonal draw one surface and print different triangles, as the Box and Box3D do); the raw arrays are printed too, because what a geometry holds is
// what the drawing reads. The data of a geometry may be stored in another order by another implementation (Java3D's `NormalGenerator`, the page's
// `GeometryInfo3D`): `canonicalCase` therefore compares the triangles (each turned to start at its smallest corner, orientation kept) and the
// segments (each with its smaller corner first) of all the shapes of a case as sorted lists, apart from the raw arrays.
import { loadCore } from './core.mjs';

const SCENE_APPLICATION = [];

/**
 * Loads the page with the scene graph and, when `application` names more of the page's sources, those (in page order), with the browser stubs the
 * builders read while they load (Label3D.js makes a canvas at load) and the models and textures read (the asynchronous requests, a Blob).
 */
export function loadScenePage(application = SCENE_APPLICATION) {
  return loadCore({ application, stubs: ['asyncXMLHttpRequest', 'document', 'canvas', 'getComputedStyle', 'blob'] });
}

const row = (m, i) => [m[i], m[i + 4], m[i + 8], m[i + 12]];

export function dumpScene(page, root, { labels = false, pieces = false } = {}) {
  const { Floats } = page;
  const f = (v) => Floats.toString(v);
  const fs = (list) => Array.from(list, f).join(' ');
  const f3 = (v) => `${f(v[0])} ${f(v[1])} ${f(v[2])}`;
  const out = [];

  const cullName = (cull) => (cull === undefined ? '-' : ['NONE', 'BACK', 'FRONT'][cull]);

  function appearance(indent, a) {
    if (a === null || a === undefined) {
      out.push(`${indent}appearance none`);
      return;
    }
    const colour = (v) => (v === undefined || v === null ? '-' : f3(v));
    let line = `${indent}appearance`;
    if ([a.ambientColor, a.diffuseColor, a.emissiveColor, a.specularColor, a.shininess].every((v) => v === undefined)) {
      line += ' material=-';
    } else {
      line += ` ambient=${colour(a.ambientColor)} diffuse=${colour(a.diffuseColor)} emissive=${colour(a.emissiveColor)} specular=${colour(a.specularColor)}`
        + ` shininess=${a.shininess === undefined ? '-' : f(a.shininess)}`;
    }
    line += ` transparency=${a.transparency === undefined ? '-' : f(a.transparency)} cull=${cullName(a.cullFace)}`;
    line += ` backFaceNormalFlip=${a.backFaceNormalFlip === undefined ? '-' : String(a.backFaceNormalFlip)}`;
    const image = a.textureImage;
    line += image === undefined || image === null ? ' texture=none' : ` texture=${image.width}x${image.height}`;
    const t = a.textureTransform;
    if (t !== undefined && t !== null) {
      // the page keeps a 3 x 3 matrix (column major) for the 2D transform: its 4 x 4 form puts the translation in the last column
      line += ` textureTransform=${fs([t[0], t[3], 0, t[6], t[1], t[4], 0, t[7], 0, 0, 1, 0, 0, 0, 0, 1])}`;
    }
    const g = a.textureCoordinatesGeneration;
    if (pieces && g !== undefined && g !== null) {
      line += ` texgen=${fs(g.planeS)}/${fs(g.planeT)}`;
    }
    out.push(line);
    if (a.isVisible() === false) {
      // an appearance that is not drawn (the selection lines of an unselected item): a line of its own, as the Java program prints it, so that the appearance line stays the same
      out.push(`${indent}visible false`);
    }
  }

  function geometry(indent, g) {
    const isLines = g instanceof page.IndexedLineArray3D;
    const isTriangles = g instanceof page.IndexedTriangleArray3D;
    if (!isLines && !isTriangles) {
      out.push(`${indent}geometry unsupported source=${g.constructor.name}`);
      return;
    }
    const kind = isLines ? 'lines' : 'triangles';
    const vertices = g.vertices;
    const normals = g.normals === undefined || g.normals === null || g.normals.length === 0 ? null : g.normals;
    const tex = g.textureCoordinates ?? null;
    const ci = g.vertexIndices;
    const ni = g.normalIndices ?? null;
    const ti = g.textureCoordinateIndices ?? null;
    out.push(`${indent}geometry ${kind} source=${g.constructor.name} vertices=${vertices.length} indices=${ci.length}`);
    out.push(`${indent}  coordinates ${fs(vertices.flatMap((v) => Array.from(v)))}`);
    out.push(`${indent}  normals ${normals === null ? '-' : fs(normals.flatMap((v) => Array.from(v)))}`);
    const tsize = tex === null || tex.length === 0 ? 0 : tex[0].length;
    out.push(`${indent}  textureCoordinates ${tsize === 0 ? '-' : `${tsize}: ${fs(tex.flatMap((v) => Array.from(v)))}`}`);
    out.push(`${indent}  coordinateIndices ${ci.join(' ')}`);
    out.push(`${indent}  normalIndices ${ni === null || ni.length === 0 ? '-' : ni.join(' ')}`);
    out.push(`${indent}  textureCoordinateIndices ${ti === null || ti.length === 0 ? '-' : ti.join(' ')}`);
    const per = isLines ? 2 : 3;
    // a geometry with no normal indices, or no texture coordinate indices, has no normals, or no texture coordinates, for the drawing (`hasTextureCoordinates`)
    const withNormals = normals !== null && ni !== null && ni.length > 0;
    const withTexture = tsize > 0 && ti !== null && ti.length > 0;
    const corner = (k) => {
      const c = ci[k];
      // an index past its array is printed as `?`: what a geometry holds is what the drawing reads, a hole included
      const nPart = !withNormals ? '-' : normals[ni[k]] === undefined ? '?' : f3(normals[ni[k]]);
      const tPart = !withTexture ? '-' : tex[ti[k]] === undefined ? '?' : fs(tex[ti[k]]);
      return `${vertices[c] === undefined ? '?' : f3(vertices[c])} | ${nPart} | ${tPart}`;
    };
    const count = Math.floor(ci.length / per);
    out.push(`${indent}  ${isLines ? 'segments' : 'triangles'} ${count}`);
    for (let i = 0; i < count; i++) {
      out.push(`${indent}    ${Array.from({ length: per }, (_, k) => corner(i * per + k)).join(' ;; ')}`);
    }
  }

  function node(indent, n) {
    if (n instanceof page.Shape3D) {
      out.push(`${indent}Shape`);
      appearance(`${indent}  `, n.getAppearance());
      if (pieces && !n.isPickable()) {
        out.push(`${indent}  pickable false`);
      }
      for (const g of n.getGeometries()) {
        geometry(`${indent}  `, g);
      }
    } else if (n instanceof page.TransformGroup3D) {
      const m = page.mat4.create();
      n.getTransform(m);
      out.push(`${indent}TransformGroup ${fs([...row(m, 0), ...row(m, 1), ...row(m, 2), ...row(m, 3)])}`);
      n.getChildren().forEach((c) => node(`${indent}  `, c));
    } else if (n instanceof page.BranchGroup3D) {
      // a Label3D is marked: its transformation holds the text's size, which the oracle's fonts do not give (normalizeLabels)
      out.push(`${indent}BranchGroup${page.Label3D !== undefined && n instanceof page.Label3D ? ' label' : ''}`);
      n.getChildren().forEach((c) => node(`${indent}  `, c));
    } else if (n instanceof page.SharedGroup3D) {
      out.push(`${indent}SharedGroup`);
      n.getChildren().forEach((c) => node(`${indent}  `, c));
    } else if (n instanceof page.Link3D) {
      out.push(`${indent}Link`);
      node(`${indent}  `, n.getSharedGroup());
    } else if (n instanceof page.Group3D) {
      out.push(`${indent}Group`);
      n.getChildren().forEach((c) => node(`${indent}  `, c));
    } else {
      out.push(`${indent}${n.constructor.name} unsupported`);
    }
  }

  node('  ', root);
  if (labels) {
    // the base line transformation of each Label3D, in node order, as the Java program prints it (a private field of Label3D there too)
    const baseLines = (n) => {
      if (page.Label3D !== undefined && n instanceof page.Label3D && n.baseLineTransform !== null && n.baseLineTransform !== undefined) {
        const m = n.baseLineTransform;
        out.push(`  labelBaseLine ${fs([...row(m, 0), ...row(m, 1), ...row(m, 2), ...row(m, 3)])}`);
      }
      if (n instanceof page.Group3D) {
        n.getChildren().forEach(baseLines);
      }
    };
    baseLines(root);
  }
  return out.join('\n');
}

/** The cases of a dump (the Java program's output or `dumpScene`'s, wrapped by `dumpCase`): a Map from the case id to its scene's lines. */
export function parseDump(text) {
  const cases = new Map();
  let id = null;
  let lines = [];
  for (const line of text.split('\n')) {
    if (line.startsWith('#') || line === '') {
      continue;
    }
    if (line.startsWith('case ')) {
      id = line.slice(5);
      lines = [];
    } else if (line.startsWith('end ') && line.slice(4) === id) {
      cases.set(id, lines);
      id = null;
    } else if (id !== null) {
      lines.push(line);
    }
  }
  return cases;
}

/** A case in the dump's form: `case <id>`, the scene, `end <id>`. */
export const dumpCase = (id, sceneText) => `case ${id}\n${sceneText}\nend ${id}\n`;

/**
 * What a case's scene holds that does not depend on how a geometry is stored (see the header). Two forms:
 *  - `shapes`: one entry per Shape node, in node order, `{ appearance, triangles, segments }` (each sorted): the form to compare whenever the two
 *    skeletons (the node lines) are equal, so that geometry in the wrong shape, or an appearance on the wrong triangles, is seen (`sameShapes`);
 *  - `appearances`, `triangles`, `segments`: the merged form, the appearances in node order and the sorted triangles and segments of all the shapes.
 *    It is for the one case ruled to need it, the Box (P5-T1-3: Java3D's `Box` is six strips, the page's `Box3D` one shape), and for a count.
 * A line starting with `!` (an error) is returned as `error`.
 */
export function canonicalCase(lines) {
  const error = lines.find((line) => line.trim().startsWith('!'));
  if (error !== undefined) {
    return { error: error.trim() };
  }
  const appearances = [];
  const triangles = [];
  const segments = [];
  const shapes = [];
  let target = null;
  let shape = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (shape === null && /^(appearance|triangles |segments )/.test(line)) {
      // the lines of a fragment that has no Shape line belong to one implicit shape
      shape = { appearance: null, triangles: [], segments: [] };
      shapes.push(shape);
    }
    if (line === 'Shape') {
      shape = { appearance: null, triangles: [], segments: [] };
      shapes.push(shape);
    } else if (line.startsWith('appearance')) {
      appearances.push(line);
      shape.appearance = line;
    } else if (line.startsWith('triangles ')) {
      target = [triangles, shape.triangles];
    } else if (line.startsWith('segments ')) {
      target = [segments, shape.segments];
    } else if (line.includes(' ;; ')) {
      // the sign of a zero is not what the drawing reads: Java3D's NormalGenerator gives `-0.0` where the page's gives `0.0` (recorded in SceneDump.test.mjs)
      const corners = line.replace(/(^| )-0\.0(?= |$)/g, '$10.0').split(' ;; ');
      if (corners.length === 3) {
        // keep the orientation: rotate to start at the smallest corner
        const start = corners.indexOf([...corners].sort()[0]);
        const text = [corners[start], corners[(start + 1) % 3], corners[(start + 2) % 3]].join(' ;; ');
        target.forEach((list) => list.push(text));
      } else {
        const text = [...corners].sort().join(' ;; ');
        target.forEach((list) => list.push(text));
      }
    }
  }
  shapes.forEach((one) => {
    one.triangles.sort();
    one.segments.sort();
  });
  return { appearances, triangles: triangles.sort(), segments: segments.sort(), shapes };
}

/**
 * The per-shape comparison of two canonical cases (`canonicalCase`), for scenes whose skeletons are equal: for each shape, in node order,
 * whether its appearance agrees (`sameAppearance`, with `options`) and whether its triangles and its segments are equal. Returns null when the
 * two have not the same number of shapes (compare the merged form then, if the case is ruled for it).
 */
export function sameShapes(a, b, options = {}) {
  if (a.shapes.length !== b.shapes.length) {
    return null;
  }
  return a.shapes.map((x, index) => ({
    index,
    appearance: sameAppearance(x.appearance, b.shapes[index].appearance, options),
    triangles: x.triangles.length === b.shapes[index].triangles.length && x.triangles.every((t, i) => t === b.shapes[index].triangles[i]),
    segments: x.segments.length === b.shapes[index].segments.length && x.segments.every((t, i) => t === b.shapes[index].segments[i]),
  }));
}

/** The attributes of an `appearance` line: `{ ambient: '0.2 0.2 0.2', ..., texture: 'none' }`. */
export function parseAppearance(line) {
  const attributes = {};
  for (const match of line.replace(/^appearance\s*/, '').matchAll(/(\w+)=(.*?)(?= \w+=|$)/g)) {
    attributes[match[1]] = match[2];
  }
  return attributes;
}

/**
 * Whether two appearance lines agree on every attribute both give: an attribute printed `-` on one side (the page does not set a Java default's
 * attribute, as the emissive colour or a transparency of 0) is not compared. `material=-` stands for the four colours and the shininess: a side
 * that prints it and a side that sets a colour are different appearances (Java's coloring attributes against a material), unless
 * `options.materialAgainstColour` allows it, which `SceneDump.test.mjs` does for the one shape the base is recorded to build so (the wall's selection shape, P5-T1-4 d).
 * With `options.unsetDefaults` an attribute printed `-` is the Java3D default (a transparency of 0, a black emissive colour), so a side that sets the default
 * and a side that does not agree, and a side that sets another value does not (P5-T7-9: the walls and the rooms).
 */
export function sameAppearance(a, b, options = {}) {
  const x = parseAppearance(a);
  const y = parseAppearance(b);
  const MATERIAL = ['ambient', 'diffuse', 'emissive', 'specular', 'shininess'];
  // the selection shape: Java's coloring attributes and a transparency of 0.6, the page's diffuse colour drawn opaque (P5-T7-9, c)
  const selection = options.materialAgainstColour === true && (x.material === '-') !== (y.material === '-');
  if (options.unsetDefaults === true && !selection) {
    for (const [key, value] of [['transparency', '0.0'], ['emissive', '0.0 0.0 0.0'], ['backFaceNormalFlip', 'false']]) {
      if (x[key] === '-' && y[key] !== undefined) x[key] = value;
      if (y[key] === '-' && x[key] !== undefined) y[key] = value;
    }
  }
  for (const key of new Set([...Object.keys(x), ...Object.keys(y)])) {
    if (key === 'material' || (key === 'transparency' && selection && options.unsetDefaults === true)) {
      continue;
    }
    if (MATERIAL.includes(key) && (x.material === '-' || y.material === '-')) {
      if (x.material === y.material || options.materialAgainstColour === true) {
        continue;
      }
      if ((x[key] ?? '-') !== '-' || (y[key] ?? '-') !== '-') {
        return false;
      }
      continue;
    }
    if (x[key] !== undefined && y[key] !== undefined && x[key] !== '-' && y[key] !== '-' && x[key] !== y[key]) {
      return false;
    }
  }
  return true;
}
