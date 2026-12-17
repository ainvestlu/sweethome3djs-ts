// The comparison of a builder case (polyline, label, dimension line, ground: page-code wave, plan 5, Task 6) as Java's and as the page's dump print it.
//
// Everything Java builds is compared as it is printed, but for what the base is ruled to build otherwise (docs/REFACTOR.md, P5-T6-1 to P5-T6-4):
//  - the text of a label: Java measures the font with its own metrics (AWT) and the page with the canvas's, so the label's texture size, its transform and the
//    transform of the dimension line's text cannot agree (P5-T6-1). What does not depend on the text agrees: the label's placement P = M * Base^-1, where M is the
//    transform group of the label and Base its `labelBaseLine`, is compared within a tolerance;
//  - the label's quad and the ground's background quad: Java3D's `Box` face is a triangle strip, the page's quad two indexed triangles of the other winding (P5-T6-2),
//    compared as the set of corners; the label texture's size is not compared;
//  - the texture transform of an appearance is a 3x3 matrix in the page and a 4x4 in Java, whose z scale (the 11th number) is not what a drawing reads;
//  - the outline Java strokes with Marlin (OpenJDK 21) and the page with Pisces (ruling L2-C of the libraries wave): a case with a curved join or a round cap
//    is compared as its nodes and appearances (`strokeGeometry: false`).
import { canonicalCase, parseAppearance, sameAppearance } from './scene-dump.mjs';

const isNode = (line) => /^\s*(BranchGroup|Group|SharedGroup|Link|TransformGroup|Shape)\b/.test(line);
const skeleton = (lines, flattenGroups = false, groupsAsBranches = false) => {
  const dropped = [];
  const kept = [];
  for (const line of lines.filter(isNode)) {
    const indent = line.length - line.trimStart().length;
    while (dropped.length > 0 && dropped[dropped.length - 1] >= indent) {
      dropped.pop();
    }
    if (flattenGroups && line.trim() === 'Group') {
      dropped.push(indent);
    } else {
      kept.push(' '.repeat(indent - 2 * dropped.length) + (groupsAsBranches && line.trim() === 'Group' ? 'BranchGroup' : line.trimStart()));
    }
  }
  return kept.map((line) => line.replace(/ [-\d.E ]+$/, ''));
};

/** The 16 numbers of a transform group line, row by row. */
const matrixOf = (line) => line.trim().replace(/^TransformGroup /, '').split(' ').map(Number);

function multiply(a, b) {
  const out = new Array(16).fill(0);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      for (let k = 0; k < 4; k++) out[4 * i + j] += a[4 * i + k] * b[4 * k + j];
    }
  }
  return out;
}

/** The inverse of a 4x4 matrix (Gauss-Jordan). */
function invert(m) {
  const a = [];
  for (let i = 0; i < 4; i++) a.push([...m.slice(4 * i, 4 * i + 4), ...[0, 1, 2, 3].map((j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < 4; c++) {
    let pivot = c;
    for (let r = c + 1; r < 4; r++) if (Math.abs(a[r][c]) > Math.abs(a[pivot][c])) pivot = r;
    [a[c], a[pivot]] = [a[pivot], a[c]];
    const d = a[c][c];
    for (let j = 0; j < 8; j++) a[c][j] /= d;
    for (let r = 0; r < 4; r++) {
      if (r !== c) {
        const f = a[r][c];
        for (let j = 0; j < 8; j++) a[r][j] -= f * a[c][j];
      }
    }
  }
  return a.flatMap((row) => row.slice(4));
}

/** What the lines of one case say about its labels: for each `BranchGroup label` (in order), the index of its quad shape and its transform group line. */
function labelsOf(lines) {
  const labels = [];
  let shapes = 0;
  lines.forEach((line, index) => {
    if (line.trim() === 'Shape') {
      shapes++;
    } else if (line.trim() === 'BranchGroup label') {
      labels.push({ quadShape: shapes, groupLine: lines.findIndex((l, i) => i > index && /^\s*TransformGroup/.test(l)) });
    }
  });
  const bases = lines.filter((line) => line.trim().startsWith('labelBaseLine ')).map((line) => line.trim().split(' ').slice(1).map(Number));
  return labels.map((label, i) => ({ ...label, base: bases[i] }));
}

/** The bounding box (min and max of x, y, z) and the area of the triangles of a shape. */
function extent(triangles) {
  const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  let area = 0;
  for (const triangle of triangles) {
    const [a, b, c] = triangle.split(' ;; ').map((corner) => corner.split(' | ')[0].split(' ').map(Number));
    for (const point of [a, b, c]) point.forEach((x, k) => { box[k] = Math.min(box[k], x); box[k + 3] = Math.max(box[k + 3], x); });
    const u = b.map((x, k) => x - a[k]);
    const v = c.map((x, k) => x - a[k]);
    area += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2;
  }
  return [box, area];
}

/** For each shape, in node order, whether a `visible false` line follows its appearance (the shape is not drawn). */
function hiddenShapes(lines) {
  const hidden = [];
  lines.forEach((line) => {
    if (line.trim() === 'Shape') {
      hidden.push(false);
    } else if (line.trim() === 'visible false') {
      hidden[hidden.length - 1] = true;
    }
  });
  return hidden;
}

/** The placement P = M * Base^-1 of each label of a case (16 numbers, row by row): what the label's transform does besides its text's size. */
export function placementsOf(lines) {
  return labelsOf(lines).map((label) => multiply(matrixOf(lines[label.groupLine]), invert(label.base)));
}

/** The corners (position and normal) of the triangles of a shape, as a sorted set of text. */
const corners = (triangles) => [...new Set(triangles.flatMap((t) => t.split(' ;; ').map((corner) => corner.split(' | ').slice(0, 2).join(' | '))))].sort();

/** The angle, in degrees, within which the normals of a smoothed surface are Java's (P5-T7-1): the measured largest is 7 degrees. */
const NORMAL_ANGLE = 10;

/** The triangles as compared under the options `normals` and `slivers` of `compareBuilderCase`. */
function solid(triangles, normals, slivers, positions = 'exact') {
  if (normals === 'exact' && slivers === 'compared' && positions === 'exact') {
    return triangles;
  }
  return triangles
    .filter((triangle) => slivers === 'compared' || extent([triangle])[1] > 1e-4)
    .map((triangle) => triangle.split(' ;; ').map((corner) => {
      const [position, normal, texture] = corner.split(' | ');
      const rounded = (text, decimals) => (text === '-' ? text : text.split(' ').map((x) => (Math.round(Number(x) * 10 ** decimals) / 10 ** decimals).toFixed(decimals)).join(' '));
      const where = positions === 'exact' ? position : rounded(position, 3);
      if (normals === 'exact') {
        return [where, normal, texture].join(' | ');
      }
      return [where, normals === 'none' || normals === 'angle' ? '*' : rounded(normal, 5), rounded(texture, 2)].join(' | ');
    }).join(' ;; '))
    .sort();
}

/**
 * The largest angle, in degrees, between a normal of Java's triangles and the nearest normal of the page's at the same corner (the same position and texture
 * coordinates), over the corners of the triangles that have an area; `Infinity` when a corner has no counterpart. A smoothed surface's normals are the generator's own
 * (carry item 99), so they differ by an angle, and a flipped or a wrong normal is far more than that.
 */
function largestNormalAngle(javaTriangles, pageTriangles) {
  const cornersOf = (triangles) => {
    const map = new Map();
    for (const triangle of triangles.filter((t) => extent([t])[1] > 1e-4)) {
      for (const corner of triangle.split(' ;; ')) {
        const [position, normal, texture] = corner.split(' | ');
        const key = `${position.split(' ').map((x) => Number(x).toFixed(3)).join(' ')} | ${texture === undefined || texture === '-' ? '-' : texture.split(' ').map((x) => Number(x).toFixed(2)).join(' ')}`;
        map.set(key, [...(map.get(key) ?? []), normal.split(' ').map(Number)]);
      }
    }
    return map;
  };
  const javaCorners = cornersOf(javaTriangles);
  const pageCorners = cornersOf(pageTriangles);
  let largest = 0;
  for (const [key, javaNormals] of javaCorners) {
    for (const normal of javaNormals) {
      const angles = (pageCorners.get(key) ?? []).map((other) => {
        const dot = normal.reduce((sum, x, k) => sum + x * other[k], 0) / (Math.hypot(...normal) * Math.hypot(...other));
        return (Math.acos(Math.max(-1, Math.min(1, dot))) * 180) / Math.PI;
      });
      largest = Math.max(largest, angles.length === 0 ? Infinity : Math.min(...angles));
    }
  }
  return largest;
}

/** The segments as compared under the option `positions` of `compareBuilderCase`. */
const lines = (segments, positions) => (positions === 'exact'
  ? segments
  : segments.map((segment) => segment.replace(/-?\d+(?:\.\d+)?(?:E-?\d+)?/g, (x) => (Math.round(Number(x) * 1000) / 1000).toFixed(3))));

/** For each shape, in node order, whether a `pickable false` line follows its appearance (a ray does not stop at the shape): the cases of the pieces print it (P5-T8-2). */
function unpickableShapes(lines) {
  const unpickable = [];
  lines.forEach((line) => {
    if (line.trim() === 'Shape') {
      unpickable.push(false);
    } else if (line.trim() === 'pickable false') {
      unpickable[unpickable.length - 1] = true;
    }
  });
  return unpickable;
}

/** The appearance line without what the two sides do not share: the texture transform's z scale, and the texture size when `texture` is false; a line with no `texgen` says `texgen=-` when `pieces` (a shape that does not generate texture coordinates). */
const comparable = (line, { texture, pieces = false }) => (pieces && !line.includes(' texgen=') ? `${line} texgen=-` : line)
  .replace(/textureTransform=([-\d.E]+(?: [-\d.E]+){15})/, (all, numbers) => `textureTransform=${numbers.split(' ').map((n, i) => (i === 10 ? '*' : n)).join(' ')}`)
  .replace(texture ? /$^/ : /texture=\S+/, 'texture=*');

/**
 * The differences between the lines Java printed and the lines of the page for one case, as texts (empty when they agree).
 * `options.quadShapes`: the indices of the shapes that are a quad (the ground's background quad is shape 1); `options.strokeGeometry: false` skips the stroked geometry and `'tolerance'` compares its bounding box (0.5, the flatness) and area (1 %) only;
 * `options.adaptedLinesShape`: the index of the dimension line's main lines, which the page hides while the line is selected, as there is no line thickness in WebGL (P5-T6-3), where Java draws both;
 * `options.flattenGroups`: a room's floor and ceiling are each a `Group` in Java (it holds the filled shape and, in the drawing mode Java3D's outline needs, the outline shape); the page's room holds the filled shape itself (P5-T7-1);
 * `options.unsetDefaults`: an appearance attribute printed `-` is Java3D's default (a transparency of 0, a black emissive colour), as `sameAppearance` reads it (P5-T7-9);
 * `options.normals`: `'float'` compares the normals rounded to five decimals (Java computes a normal in float, the page in double: the two differ by an ulp) and the texture coordinates to two decimals (a curved wall's are float sums in Java), `'angle'` does not compare them as numbers but each normal of Java's must have one of the page's at the same corner within 10 degrees (the smoothing of a curved wall's normals is the generator's, carry item 99), `'none'` does not compare them;
 * `options.positions: 'float'` compares the positions rounded to three decimals (a ceiling that slopes along a curved wall takes its height from Java's float arithmetic, the page's is a double: the two differ by a float ulp, 3e-5, ruling P5-T7-2);
 * `options.slivers: 'ignored'` leaves out the triangles that have no area (a zero area, up to 1e-4 square units: they draw nothing);
 * `options.pieces`: the cases of the pieces of furniture: the model the model manager loads is a `Group` in the page and a `BranchGroup` in Java (the model manager's own ruling), the shapes a ray does not stop at (`pickable false`) are compared, and a shape with no `texgen` is one that does not generate texture coordinates;
 * `options.exemptions`: per shape index, the appearance attributes left out of the comparison (each is a ruling that names it: the pieces' P5-T8-1 and P5-T8-2);
 * `options.ignoreLabelZ`: the dimension line's text sits at a distance of its font's ascent or descent from the line, which the two font metrics give differently.
 */
export function compareBuilderCase(javaLines, pageLines, { quadShapes = [], strokeGeometry = true, ignoreLabelZ = false, adaptedLinesShape = -1, flattenGroups = false, unsetDefaults = false, pieces = false, exemptions = {}, normals = 'exact', slivers = 'compared', positions = 'exact' } = {}) {
  const problems = [];
  const a = canonicalCase(javaLines);
  const b = canonicalCase(pageLines);
  if (b.error !== undefined) {
    return [`the page: ${b.error}`];
  }
  if (JSON.stringify(skeleton(javaLines, flattenGroups, pieces)) !== JSON.stringify(skeleton(pageLines, flattenGroups, pieces))) {
    return ['the nodes differ'];
  }
  const labels = labelsOf(javaLines);
  const pageLabels = labelsOf(pageLines);
  const quads = new Set([...quadShapes, ...labels.map((label) => label.quadShape)]);
  const labelGroups = new Set(labels.map((label) => label.groupLine));
  const javaGroups = javaLines.map((line, index) => [line, index]).filter(([line]) => /^\s*TransformGroup/.test(line));
  const pageGroups = pageLines.map((line, index) => [line, index]).filter(([line]) => /^\s*TransformGroup/.test(line));
  javaGroups.forEach(([line, index], i) => {
    const label = labels.findIndex((l) => l.groupLine === index);
    if (label < 0) {
      // the sign of a zero is not what a drawing reads (a mirrored piece's matrix has -0.0 in Java): a transform is compared with its zeros unsigned
      const unsigned = (text) => text.trim().replace(/(^| )-0\.0(?= |$)/g, '$10.0');
      if (unsigned(line) !== unsigned(pageGroups[i][0])) problems.push(`transform ${i}: ${line.trim()} / ${pageGroups[i][0].trim()}`);
    } else {
      const placement = (lines, l) => multiply(matrixOf(lines[l.groupLine]), invert(l.base));
      const p = placement(javaLines, labels[label]);
      const q = placement(pageLines, pageLabels[label]);
      if (!p.every((x, k) => (ignoreLabelZ && k === 11) || Math.abs(x - q[k]) <= 1e-4 * (1 + Math.abs(x)))) problems.push(`label ${label}: placement ${p.map((x) => x.toFixed(4))} / ${q.map((x) => x.toFixed(4))}`);
    }
  });
  if (labelGroups.size !== labels.length) problems.push('two labels share a transform group');
  const javaHidden = hiddenShapes(javaLines);
  const pageHidden = hiddenShapes(pageLines);
  javaHidden.forEach((hidden, index) => {
    if (hidden !== pageHidden[index] && !(index === adaptedLinesShape && pageHidden[index])) problems.push(`shape ${index}: hidden ${hidden} / ${pageHidden[index]}`);
  });
  if (pieces) {
    const javaUnpickable = unpickableShapes(javaLines);
    const pageUnpickable = unpickableShapes(pageLines);
    javaUnpickable.forEach((unpickable, index) => {
      if (unpickable !== pageUnpickable[index]) problems.push(`shape ${index}: unpickable ${unpickable} / ${pageUnpickable[index]}`);
    });
  }
  a.shapes.forEach((shape, index) => {
    const other = b.shapes[index];
    const quad = quads.has(index);
    const labelQuad = labels.some((label) => label.quadShape === index);
    const exempt = (line) => (exemptions[index] ?? []).reduce((text, key) => text.replace(new RegExp(` ${key}=.*?(?= \\w+=|$)`), ''), line);
    if (!sameAppearance(exempt(comparable(shape.appearance, { texture: !labelQuad, pieces })), exempt(comparable(other.appearance, { texture: !labelQuad, pieces })), { materialAgainstColour: true, unsetDefaults })) {
      problems.push(`shape ${index}: appearance ${shape.appearance} / ${other.appearance}`);
    }
    // Java's coloring attributes (`colour=`) are the page's diffuse colour: the colour of the lines is compared, never masked
    const javaColour = parseAppearance(shape.appearance).colour;
    if (!pieces && javaColour !== undefined && javaColour !== parseAppearance(other.appearance).diffuse) {
      problems.push(`shape ${index}: colour ${javaColour} / ${parseAppearance(other.appearance).diffuse}`);
    }
    if (quad) {
      if (JSON.stringify(corners(shape.triangles)) !== JSON.stringify(corners(other.triangles))) problems.push(`shape ${index}: the quad's corners differ`);
    } else if (strokeGeometry === 'tolerance' && shape.triangles.length === 0) {
      const [javaBox] = extent(shape.segments.map((segment) => `${segment} ;; ${segment.split(' ;; ')[0]}`));
      const [pageBox] = extent(other.segments.map((segment) => `${segment} ;; ${segment.split(' ;; ')[0]}`));
      if (!javaBox.every((x, k) => Math.abs(x - pageBox[k]) <= 0.5)) problems.push(`shape ${index}: outline segments ${javaBox} / ${pageBox}`);
    } else if (strokeGeometry === 'tolerance') {
      const [javaBox, javaArea] = extent(shape.triangles);
      const [pageBox, pageArea] = extent(other.triangles);
      if (!javaBox.every((x, k) => Math.abs(x - pageBox[k]) <= 0.5) || Math.abs(javaArea - pageArea) > 0.01 * javaArea) problems.push(`shape ${index}: outline ${javaBox} ${javaArea} / ${pageBox} ${pageArea}`);
    } else if (strokeGeometry) {
      if (JSON.stringify(solid(shape.triangles, normals, slivers, positions)) !== JSON.stringify(solid(other.triangles, normals, slivers, positions))) problems.push(`shape ${index}: triangles`);
      if (normals === 'angle' && largestNormalAngle(shape.triangles, other.triangles) > NORMAL_ANGLE) problems.push(`shape ${index}: normals turned by more than ${NORMAL_ANGLE} degrees`);
      if (JSON.stringify(lines(shape.segments, positions)) !== JSON.stringify(lines(other.segments, positions))) problems.push(`shape ${index}: segments`);
    }
  });
  return problems;
}

/**
 * The differences between Java's lines and the page's for a piece that shows a box (its model is not there: the wait box, or the red box of a model that failed): Java's `Box` is six
 * shapes of triangle strips and the page's `Box3D` one shape of indexed triangles, along other diagonals (P5-T1-3; `SceneDump.test.mjs` pins it), so the box is compared as its set of
 * corners (position and normal) and its diffuse colour, the ambient colour within 0.01 (Java's `Color.darker()` is 0.698 of the colour, the page's 0.7: P5-T8-3), and the rest of the
 * scene as `compareBuilderCase` does with the box's shapes taken out.
 */
export function compareBoxCase(javaLines, pageLines) {
  const problems = [];
  const a = canonicalCase(javaLines);
  const b = canonicalCase(pageLines);
  if (b.error !== undefined) {
    return [`the page: ${b.error}`];
  }
  // the box is the model's shapes: all the shapes but the last (the selection box)
  const javaBox = a.shapes.slice(0, -1);
  const pageBox = b.shapes.slice(0, -1);
  if (pageBox.length !== 1) {
    return [`the page's box is ${pageBox.length} shapes`];
  }
  const colourOf = (shape, key) => parseAppearance(shape.appearance)[key].split(' ').map(Number);
  for (const shape of javaBox) {
    if (colourOf(shape, 'diffuse').join(' ') !== colourOf(pageBox[0], 'diffuse').join(' ')) problems.push(`box diffuse ${colourOf(shape, 'diffuse')} / ${colourOf(pageBox[0], 'diffuse')}`);
    if (!colourOf(shape, 'ambient').every((x, k) => Math.abs(x - colourOf(pageBox[0], 'ambient')[k]) <= 0.01)) problems.push(`box ambient ${colourOf(shape, 'ambient')} / ${colourOf(pageBox[0], 'ambient')}`);
  }
  if (JSON.stringify(corners(javaBox.flatMap((shape) => shape.triangles))) !== JSON.stringify(corners(pageBox[0].triangles))) problems.push('the box corners differ');
  const withoutBox = (lines, boxShapes) => {
    // the lines of the scene with the box's shapes (the first `boxShapes` Shape blocks) left out
    const out = [];
    let shapes = 0;
    let skipping = false;
    for (const line of lines) {
      if (line.trim() === 'Shape') {
        skipping = shapes++ < boxShapes;
      }
      if (/^\s*(BranchGroup|Group|SharedGroup|Link|TransformGroup)\b/.test(line)) {
        skipping = false;
      }
      if (!skipping) out.push(line);
    }
    return out;
  };
  const skeletonOf = (lines) => skeleton(lines.filter((line) => !/^\s*(Group)$/.test(line.trim()) || true), false, true);
  const javaScene = skeletonOf(withoutBox(javaLines, javaBox.length)).filter((line) => !/^\s*TransformGroup/.test(line));
  const pageScene = skeletonOf(withoutBox(pageLines, 1)).filter((line) => !/^\s*TransformGroup/.test(line));
  if (JSON.stringify(javaScene.filter((line) => line.trim() !== 'BranchGroup' && line.trim() !== 'Group')) !== JSON.stringify(pageScene.filter((line) => line.trim() !== 'BranchGroup' && line.trim() !== 'Group'))) problems.push('the nodes differ');
  const matrices = (lines) => lines.filter((line) => /^\s*TransformGroup/.test(line)).map((line) => line.trim().replace(/(^| )-0\.0(?= |$)/g, '$10.0'));
  if (JSON.stringify(matrices(javaLines)) !== JSON.stringify(matrices(pageLines))) problems.push(`transforms ${matrices(javaLines)} / ${matrices(pageLines)}`);
  return problems;
}
