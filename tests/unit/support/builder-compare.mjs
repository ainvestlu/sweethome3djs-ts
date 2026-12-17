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
const skeleton = (lines) => lines.filter(isNode).map((line) => line.replace(/ [-\d.E ]+$/, ''));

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

/** The appearance line without what the two sides do not share: the texture transform's z scale, and the texture size when `texture` is false. */
const comparable = (line, { texture }) => line
  .replace(/textureTransform=([-\d.E]+(?: [-\d.E]+){15})/, (all, numbers) => `textureTransform=${numbers.split(' ').map((n, i) => (i === 10 ? '*' : n)).join(' ')}`)
  .replace(texture ? /$^/ : /texture=\S+/, 'texture=*');

/**
 * The differences between the lines Java printed and the lines of the page for one case, as texts (empty when they agree).
 * `options.quadShapes`: the indices of the shapes that are a quad (the ground's background quad is shape 1); `options.strokeGeometry: false` skips the stroked geometry and `'tolerance'` compares its bounding box (0.5, the flatness) and area (1 %) only;
 * `options.adaptedLinesShape`: the index of the dimension line's main lines, which the page hides while the line is selected, as there is no line thickness in WebGL (P5-T6-3), where Java draws both;
 * `options.ignoreLabelZ`: the dimension line's text sits at a distance of its font's ascent or descent from the line, which the two font metrics give differently.
 */
export function compareBuilderCase(javaLines, pageLines, { quadShapes = [], strokeGeometry = true, ignoreLabelZ = false, adaptedLinesShape = -1 } = {}) {
  const problems = [];
  const a = canonicalCase(javaLines);
  const b = canonicalCase(pageLines);
  if (b.error !== undefined) {
    return [`the page: ${b.error}`];
  }
  if (JSON.stringify(skeleton(javaLines)) !== JSON.stringify(skeleton(pageLines))) {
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
      if (line.trim() !== pageGroups[i][0].trim()) problems.push(`transform ${i}: ${line.trim()} / ${pageGroups[i][0].trim()}`);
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
  a.shapes.forEach((shape, index) => {
    const other = b.shapes[index];
    const quad = quads.has(index);
    const labelQuad = labels.some((label) => label.quadShape === index);
    if (!sameAppearance(comparable(shape.appearance, { texture: !labelQuad }), comparable(other.appearance, { texture: !labelQuad }), { materialAgainstColour: true })) {
      problems.push(`shape ${index}: appearance ${shape.appearance} / ${other.appearance}`);
    }
    // Java's coloring attributes (`colour=`) are the page's diffuse colour: the colour of the lines is compared, never masked
    const javaColour = parseAppearance(shape.appearance).colour;
    if (javaColour !== undefined && javaColour !== parseAppearance(other.appearance).diffuse) {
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
      if (JSON.stringify(shape.triangles) !== JSON.stringify(other.triangles)) problems.push(`shape ${index}: triangles`);
      if (JSON.stringify(shape.segments) !== JSON.stringify(other.segments)) problems.push(`shape ${index}: segments`);
    }
  });
  return problems;
}
