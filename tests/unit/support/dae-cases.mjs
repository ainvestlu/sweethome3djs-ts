// The DAE (COLLADA) models that the DAELoader tests load besides the corpus of tests/unit/fixtures/page/models/ (page-code wave, plan 5, Task 4): each is a few lines of XML that the Java
// DAELoader of bb90e71 (Java3D 1.6.2) and the page's loader both read, so that tests/unit/page/DAELoader.test.mjs can compare the scenes. The Java side reads them as archives:
// `node tests/unit/support/dae-cases.mjs <dir>` writes `<dir>/<name>.zip` for the corpus' DAE models and for these, and a case list (name TAB archive path TAB dae) to
// `<dir>/cases-dae.txt`, the input of the Java program of tests/unit/fixtures/page/models/3ds-dae-java-output.txt.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { archiveOf, corpusFolders } from './model-corpus.mjs';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

/** A COLLADA document: the parts of the root element after its asset. */
export const collada = (body, { version = '1.4.1', asset = '<asset><up_axis>Y_UP</up_axis></asset>', prolog = '<?xml version="1.0" encoding="utf-8"?>\n' } = {}) =>
  `${prolog}<COLLADA xmlns="http://www.collada.org/2005/11/COLLADASchema" version="${version}">${asset}${body}</COLLADA>`;
/** A mesh source of floats (`stride` of them per element). */
export const source = (id, values, stride = 3) => `<source id="${id}"><float_array id="${id}-array" count="${values.length}">${values.join(' ')}</float_array>`
  + `<technique_common><accessor source="#${id}-array" count="${values.length / stride}" stride="${stride}"/></technique_common></source>`;
export const geometry = (id, body) => `<geometry id="${id}" name="${id}-name"><mesh>${body}</mesh></geometry>`;
export const library = (kind, body) => `<library_${kind}>${body}</library_${kind}>`;
export const scene = (nodes, extra = '') => `${library('visual_scenes', `<visual_scene id="scene">${nodes}</visual_scene>`)}${extra}<scene><instance_visual_scene url="#scene"/></scene>`;
export const instance = (id, name = '') => `<node id="node-${id}" name="node-${id}"><instance_geometry url="#${id}"${name === '' ? '' : ` name="${name}"`}/></node>`;

const POINTS = [0, 0, 0, 10, 0, 0, 10, 10, 0, 0, 10, 0, 5, 15, 2];
const NORMALS = [0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, -1, 0.6, 0.8, 0];
const UV = [0, 0, 1, 0, 1, 1, 0, 1, 0.5, 2];
const input = (semantic, sourceId, offset) => `<input semantic="${semantic}" source="#${sourceId}" offset="${offset}"/>`;
const p = (...values) => `<p>${values.join(' ')}</p>`;
/** A mesh of the source `id`-pos and the vertices `id`-vert, with the sources and the primitive element given. */
const mesh = (id, { sources = '', vertexInputs = '', primitive }) => geometry(id, `${source(`${id}-pos`, POINTS)}${sources}<vertices id="${id}-vert"><input semantic="POSITION" source="#${id}-pos"/>${vertexInputs}</vertices>${primitive}`);
const prim = (tag, inputs, body, attributes = '') => `<${tag}${attributes} count="1">${inputs}${body}</${tag}>`;
const vertex = (id) => input('VERTEX', `${id}-vert`, 0);
const model = (geometries, nodes, { extra = '', asset } = {}) => collada(`${library('geometries', geometries)}${scene(nodes, extra)}`, asset === undefined ? {} : { asset });
const nodesOf = (...ids) => ids.map((id) => instance(id)).join('');

const effect = (id, shading, extra = '') => `<effect id="${id}"><profile_COMMON>${extra}<technique sid="common">${shading}</technique></profile_COMMON></effect>`;
const colour = (kind, values) => `<${kind}><color>${values.join(' ')}</color></${kind}>`;
const floatOf = (kind, value) => `<${kind}><float>${value}</float></${kind}>`;
const material = (id, effectId, name = `${id}-name`) => `<material id="${id}" name="${name}"><instance_effect url="#${effectId}"/></material>`;
const bind = (...pairs) => `<bind_material><technique_common>${pairs.map(([symbol, target]) => `<instance_material symbol="${symbol}" target="#${target}"/>`).join('')}</technique_common></bind_material>`;
/** Three triangles of the points, one for each material symbol. */
const triangles = (id, symbols) => mesh(id, { primitive: symbols.map((symbol, i) => prim('triangles', vertex(id), p(...[0, 1, 2].map((k) => (k + i) % 5)), ` material="${symbol}"`)).join('') });
const effectsModel = (effects, materials, symbols, bindings, asset) => collada(`${library('effects', effects)}${library('materials', materials)}${library('geometries', triangles('g', symbols))}`
  + `${scene(`<node id="n" name="n"><instance_geometry url="#g" name="inst">${bindings}</instance_geometry></node>`)}`, asset === undefined ? {} : { asset });
const SKETCHUP = (tool) => `<asset><contributor><authoring_tool>${tool}</authoring_tool></contributor><up_axis>Y_UP</up_axis></asset>`;
const GLASS = effect('glass', `<phong>${colour('diffuse', [0.5, 0.5, 0.5, 1])}${colour('transparent', [0.2, 0.4, 0.6, 0.7])}${floatOf('transparency', 0.5)}</phong>`);
const withEffect = (asset) => effectsModel(GLASS, material('glass-material', 'glass'), ['m'], bind(['m', 'glass-material']), asset);
const cube = (id) => mesh(id, { primitive: prim('triangles', vertex(id), p(0, 1, 2, 0, 2, 3, 0, 3, 4)) });
const SPLIT = (cases) => cases;

/** The extra cases: name to the files of the archive (`model.dae` and its images). */
export const DAE_CASES = SPLIT({
  // triangles with normals and texture coordinates given by the primitive's own inputs (offsets 1 and 2), two <p> in one element
  'triangles': {
    'model.dae': model(mesh('g', {
      sources: source('g-nor', NORMALS) + source('g-uv', UV, 2),
      primitive: prim('triangles', `${vertex('g')}${input('NORMAL', 'g-nor', 1)}${input('TEXCOORD', 'g-uv', 2)}`, p(0, 0, 0, 1, 1, 1, 2, 2, 2) + p(0, 1, 0, 2, 1, 2, 3, 2, 3)),
    }), nodesOf('g')),
  },
  // no normals in the first geometry (the base's handler started with empty arrays, not none), then a polylist of a quad and a triangle
  'no-normals': {
    'model.dae': model(cube('g') + mesh('h', { primitive: prim('polylist', vertex('h'), `<vcount>4 3</vcount>${p(0, 1, 2, 3, 1, 2, 4)}`) }), nodesOf('g', 'h')),
  },
  // normals and texture coordinates given by the <vertices> element, in the first and in the second geometry
  'normals-in-vertices': {
    'model.dae': model(mesh('g', {
      sources: source('g-nor', NORMALS) + source('g-uv', UV, 2),
      vertexInputs: '<input semantic="NORMAL" source="#g-nor"/><input semantic="TEXCOORD" source="#g-uv"/>',
      primitive: prim('triangles', vertex('g'), p(0, 1, 2, 0, 2, 3)),
    }) + mesh('h', {
      sources: source('h-nor', NORMALS),
      vertexInputs: '<input semantic="NORMAL" source="#h-nor"/>',
      primitive: prim('triangles', vertex('h'), p(1, 2, 3)),
    }), nodesOf('g', 'h')),
  },
  // a geometry that gives normals in its inputs after the VERTEX input, one before it, and one whose normals source is missing
  'normals-order': {
    'model.dae': model(mesh('g', { sources: source('g-nor', NORMALS), primitive: prim('triangles', `${input('NORMAL', 'g-nor', 1)}${vertex('g')}`, p(0, 0, 1, 1, 2, 2)) })
      + mesh('h', { sources: source('h-nor', NORMALS), primitive: prim('triangles', `${vertex('h')}${input('NORMAL', 'missing', 1)}`, p(0, 0, 1, 1, 2, 2)) })
      + mesh('i', { primitive: prim('triangles', `${vertex('i')}`, p(0, 1, 2)) }), nodesOf('g', 'h', 'i')),
  },
  // strips, fans, polygons with a hole, lines and line strips
  'strips-fans': {
    'model.dae': model(mesh('g', { primitive: prim('tristrips', vertex('g'), p(0, 1, 2, 3) + p(1, 2, 4)) }) + mesh('h', { primitive: prim('trifans', vertex('h'), p(0, 1, 2, 3, 4)) }), nodesOf('g', 'h')),
  },
  // polygons: several <p>, then a polygon with a hole (<ph>), which the page cuts as two polygons, and a <p> beside a <ph>, which Java refuses (and the page too)
  'polygons': {
    'model.dae': model(mesh('g', { primitive: prim('polygons', vertex('g'), p(0, 1, 2, 3) + p(1, 2, 4)) }), nodesOf('g')),
  },
  'polygons-hole': {
    'model.dae': model(mesh('g', { primitive: prim('polygons', vertex('g'), '<ph><p>0 1 2 3 4</p><h>1 2 4</h></ph>') }), nodesOf('g')),
  },
  'polygons-mixed': {
    'model.dae': model(mesh('g', { primitive: prim('polygons', vertex('g'), p(0, 1, 2, 3) + '<ph><p>0 1 2 3 4</p><h>1 2 4</h></ph>') }), nodesOf('g')),
  },
  // lines, then line strips with texture coordinates and without, and a lines element with an empty index set (which is ignored); a cube first, which is read as any first geometry is
  'lines': {
    'model.dae': model(cube('c') + mesh('g', { primitive: prim('lines', vertex('g'), p(0, 1, 1, 2, 2, 3)) })
      + mesh('j', { primitive: prim('lines', vertex('j'), '<p></p>') }), nodesOf('c', 'g', 'j')),
  },
  'linestrips': {
    'model.dae': model(cube('c') + mesh('h', { sources: source('h-uv', UV, 2), primitive: prim('linestrips', `${vertex('h')}${input('TEXCOORD', 'h-uv', 1)}`, p(0, 0, 1, 1, 2, 2) + p(3, 3, 4, 4)) })
      + mesh('i', { primitive: prim('linestrips', vertex('i'), p(0, 1, 2) + p(2, 3)) }), nodesOf('c', 'h', 'i')),
  },
  // texture coordinates of three values (u v w): only u and v count
  'texcoord-stride-3': {
    'model.dae': model(mesh('g', { sources: source('g-uv', [0, 0, 5, 1, 0, 5, 1, 1, 5, 0, 1, 5, 2, 2, 5], 3), primitive: prim('triangles', `${vertex('g')}${input('TEXCOORD', 'g-uv', 1)}`, p(0, 0, 1, 1, 2, 2)) }), nodesOf('g')),
  },
  // a primitive without vertices (no VERTEX input) is ignored; one with no index, which Java refuses and the page keeps
  'no-vertices': { 'model.dae': model(mesh('g', { primitive: prim('triangles', input('NORMAL', 'g-pos', 0), p(0, 1, 2)) }) + cube('i'), nodesOf('g', 'i')) },
  'empty-triangles': { 'model.dae': model(mesh('h', { primitive: prim('triangles', vertex('h'), '') }) + cube('i'), nodesOf('h', 'i')) },
  // every shading model and the colours of each, the transparency forms, double-sided, the names given to the appearances
  'effects': {
    'model.dae': effectsModel(
      effect('phong', `<phong>${colour('emission', [0.1, 0.2, 0.3, 1])}${colour('ambient', [0.2, 0.2, 0.2, 1])}${colour('diffuse', [0.8, 0.4, 0.2, 1])}${colour('specular', [0.5, 0.6, 0.7, 1])}${floatOf('shininess', 20)}</phong>`)
      + effect('lambert', `<lambert>${colour('diffuse', [0.1, 0.9, 0.3, 1])}${colour('transparent', [1, 1, 1, 1])}</lambert>`)
      + effect('blinn', `<blinn>${colour('transparent', [0.3, 0.6, 0.9, 1])}${floatOf('transparency', 0.25)}</blinn>`)
      + effect('constant', `<constant>${colour('emission', [0.9, 0.8, 0.1, 1])}</constant>`)
      + effect('constant-plain', '<constant><transparent opaque="RGB_ZERO"><color>0.2 0.3 0.4 1</color></transparent></constant>')
      + effect('rgb', `<phong><transparent opaque="RGB_ZERO"><color>0.5 0.25 0.1 1</color></transparent>${floatOf('transparency', 0.5)}</phong>`)
      + effect('rgb-plain', '<phong><transparent opaque="RGB_ZERO"><color>0.5 0.25 0.1 1</color></transparent></phong>')
      + effect('empty', '<blinn></blinn>')
      + effect('sided', '<phong></phong><extra><technique profile="MAX3D"><double_sided>1</double_sided></technique></extra>')
      + effect('other-profile', '<phong></phong><extra><technique profile="OTHER"><double_sided>1</double_sided></technique></extra>')
      + effect('not-sided', '<phong></phong><extra><technique profile="MAYA"><double_sided>0</double_sided></technique></extra>'),
      ['phong', 'lambert', 'blinn', 'constant', 'constant-plain', 'rgb', 'rgb-plain', 'empty', 'sided', 'other-profile', 'not-sided'].map((id) => material(`${id}-material`, id)).join(''),
      ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'],
      bind(...['phong', 'lambert', 'blinn', 'constant', 'constant-plain', 'rgb', 'rgb-plain', 'empty', 'sided', 'other-profile', 'not-sided'].map((id, i) => [String.fromCharCode(97 + i), `${id}-material`]))),
  },
  // effects that only set the emission, or only the shininess (after an effect that has a transparent colour): the other colours are the material's defaults, not black
  'effect-emission-only': {
    'model.dae': effectsModel(effect('p', `<phong>${colour('diffuse', [0.5, 0.5, 0.5, 1])}${colour('transparent', [1, 1, 1, 1])}</phong>`) + effect('e', `<phong>${colour('emission', [0.1, 0.2, 0.3, 1])}</phong>`)
      + effect('s', `<blinn>${floatOf('shininess', 30)}</blinn>`),
      material('m0', 'p') + material('m1', 'e') + material('m2', 's'), ['a', 'b', 'c'], bind(['a', 'm0'], ['b', 'm1'], ['c', 'm2'])),
  },
  // a number that is not one is 0 (Java's Float.parseFloat throws): "1x" is not 1
  'float-garbage': {
    'model.dae': model(geometry('g', `${source('g-pos', [0, 0, 0, 10, 0, 0, '1x', '2e', 0])}<vertices id="g-vert"><input semantic="POSITION" source="#g-pos"/></vertices>${prim('triangles', vertex('g'), p(0, 1, 2))}`), nodesOf('g')),
  },
  // SketchUp before 7.1 reverses the transparency; later versions, other tools and unreadable versions do not
  'sketchup-6': { 'model.dae': withEffect(SKETCHUP('Google SketchUp 6.4.112')) },
  'sketchup-7-0': { 'model.dae': withEffect(SKETCHUP('Google SketchUp 7.0.9')) },
  'sketchup-7': { 'model.dae': withEffect(SKETCHUP('Google SketchUp 7')) },
  'sketchup-7-1': { 'model.dae': withEffect(SKETCHUP('Google SketchUp 7.1.6')) },
  'sketchup-8': { 'model.dae': withEffect(SKETCHUP('Google SketchUp 8.0.4')) },
  'sketchup-unknown': { 'model.dae': withEffect(SKETCHUP('Google SketchUp')) },
  'sketchup-bad': { 'model.dae': withEffect(SKETCHUP('Google SketchUp Pro')) },
  'other-tool': { 'model.dae': withEffect(SKETCHUP('Blender')) },
  // a texture: the image, its surface and its sampler, the model in a folder (an image beside it, one above, one with a ./ and one missing)
  'texture': {
    'parts/sub/model.dae': collada(`${library('images', '<image id="i1"><init_from>tex.png</init_from></image><image id="i2"><init_from>../up.png</init_from></image>'
      + '<image id="i3"><init_from>./../../root.png</init_from></image><image id="i4"><init_from>./deeper/none.png</init_from></image>')}`
      + `${library('effects', ['i1', 'i2', 'i3', 'i4'].map((id) => effect(`e-${id}`, '<phong><diffuse><texture texture="smp" texcoord="UV"/></diffuse></phong>',
        `<newparam sid="surf"><surface type="2D"><init_from>${id}</init_from></surface></newparam><newparam sid="smp"><sampler2D><source>surf</source></sampler2D></newparam>`)).join(''))}`
      + `${library('materials', ['i1', 'i2', 'i3', 'i4'].map((id) => material(`m-${id}`, `e-${id}`)).join(''))}`
      + `${library('geometries', triangles('g', ['a', 'b', 'c', 'd']))}`
      + scene(`<node id="n" name="n"><instance_geometry url="#g">${bind(['a', 'm-i1'], ['b', 'm-i2'], ['c', 'm-i3'], ['d', 'm-i4'])}</instance_geometry></node>`)),
    'parts/sub/tex.png': PNG,
    'parts/up.png': PNG,
    'root.png': PNG,
  },
  // the image beside a model at the top of the archive, and the unit, the axes
  'texture-top': {
    'model.dae': collada(`${library('images', '<image id="i1"><init_from>tex.png</init_from></image>')}`
      + `${library('effects', effect('e', '<phong><diffuse><texture texture="smp"/></diffuse></phong>', '<newparam sid="surf"><surface type="2D"><init_from>i1</init_from></surface></newparam><newparam sid="smp"><sampler2D><source>surf</source></sampler2D></newparam>'))}`
      + `${library('materials', material('m', 'e'))}${library('geometries', triangles('g', ['a']))}`
      + scene(`<node id="n"><instance_geometry url="#g">${bind(['a', 'm'])}</instance_geometry></node>`)),
    'tex.png': PNG,
  },
  'axis-z': { 'model.dae': model(cube('g'), nodesOf('g'), { asset: '<asset><unit meter="0.01" name="centimeter"/><up_axis>Z_UP</up_axis></asset>' }) },
  'axis-x': { 'model.dae': model(cube('g'), nodesOf('g'), { asset: '<asset><unit meter="2.5"/><up_axis>X_UP</up_axis></asset>' }) },
  'axis-none': { 'model.dae': model(cube('g'), nodesOf('g'), { asset: '<asset><unit name="meter"/></asset>' }) },
  'subject': { 'model.dae': model(cube('g'), nodesOf('g'), { asset: '<asset><subject>a table</subject><up_axis>Y_UP</up_axis></asset>' }) },
  // nodes: the transforms of every kind, children, an instance_node used twice, a node with no name and no id, geometries of one node
  'nodes': {
    'model.dae': model(cube('g') + mesh('h', { primitive: prim('triangles', vertex('h'), p(1, 2, 3)) }),
      `<node id="a" name="a"><translate>1 2 3</translate><rotate>0 1 0 45</rotate><scale>2 1 1</scale><matrix>1 0 0 5 0 1 0 6 0 0 1 7 0 0 0 1</matrix>`
      + '<node id="b"><lookat>0 0 0 1 1 1 0 1 0</lookat><instance_geometry url="#g" name="piece"/><instance_geometry url="#h"/></node></node>'
      + '<node><rotate>0 0 0 30</rotate><instance_geometry url="#h"/></node>'),
  },
  // a node of the nodes library instantiated twice (a shared group), and one from another document, which is ignored
  'instance-node': {
    'model.dae': model(cube('g'), '<node id="c" name="c"><translate>5 0 0</translate><instance_node url="#a"/><instance_node url="#a"/><instance_node url="outside.dae#a"/></node>',
      { extra: library('nodes', '<node id="a" name="a"><instance_geometry url="#g"/></node>') }),
  },
  'controller': {
    'model.dae': model(cube('g'), '<node id="n" name="n"><instance_controller url="#ctl" name="skinned"/><instance_controller url="outside"/></node>',
      { extra: '<library_controllers><controller id="ctl"><skin source="#g"><bind_shape_matrix>1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1</bind_shape_matrix></skin></controller><controller id="outside"><skin source="g"/></controller></library_controllers>' }),
  },
  // nodes of a library only (no instance of the scene), no visual scene at all, and a visual scene that is not the one instantiated
  'no-scene-instance': { 'model.dae': collada(`${library('geometries', cube('g'))}${library('nodes', instance('g'))}`) },
  'other-scene': { 'model.dae': collada(`${library('geometries', cube('g'))}${library('visual_scenes', `<visual_scene id="s1">${instance('g')}</visual_scene>`)}<scene><instance_visual_scene url="#s2"/><instance_visual_scene url="s1"/></scene>`) },
  'empty-scene': { 'model.dae': collada(`${scene('')}`) },
  // files that break what the loader expects
  'no-root': { 'model.dae': '<?xml version="1.0"?><other version="1.4.1"/>' },
  'version-1-5': { 'model.dae': collada(scene(''), { version: '1.5.0' }) },
  'data-element': { 'model.dae': collada(`${library('images', '<image id="i"><data>00ff</data></image>')}${scene('')}`) },
  'missing-geometry': { 'model.dae': model(cube('g'), '<node id="n"><instance_geometry url="#nothing"/></node>') },
  'missing-controller-source': { 'model.dae': model(cube('g'), '<node id="n"><instance_controller url="#nothing"/></node>') },
  'missing-node': { 'model.dae': model(cube('g'), '<node id="n"><instance_node url="#nothing"/></node>') },
  'missing-material': { 'model.dae': effectsModel(GLASS, material('glass-material', 'glass'), ['m'], bind(['m', 'nothing'])) },
  'missing-effect': { 'model.dae': effectsModel(GLASS, material('glass-material', 'nothing'), ['m'], bind(['m', 'glass-material'])) },
  'node-cycle': { 'model.dae': model(cube('g'), '<node id="a" name="a"><instance_node url="#b"/></node><node id="b" name="b"><instance_node url="#a"/><instance_geometry url="#g"/></node>') },
  'node-self': { 'model.dae': model(cube('g'), '<node id="a" name="a"><instance_node url="#a"/><instance_geometry url="#g"/></node>') },
  'matrix-short': { 'model.dae': model(cube('g'), '<node id="a"><matrix>1 0 0 1</matrix><instance_geometry url="#g"/></node>') },
  'rotate-short': { 'model.dae': model(cube('g'), '<node id="a"><rotate>0 1 0</rotate><instance_geometry url="#g"/></node>') },
  'scale-short': { 'model.dae': model(cube('g'), '<node id="a"><scale>2</scale><instance_geometry url="#g"/></node>') },
  'translate-short': { 'model.dae': model(cube('g'), '<node id="a"><translate>1 2</translate><instance_geometry url="#g"/></node>') },
  'bad-float': {
    'model.dae': model(geometry('g', `${source('pos', [0, 0, 0, 10, 'oops', 0, 10, 10, 0])}<vertices id="vert"><input semantic="POSITION" source="#pos"/></vertices>${prim('triangles', input('VERTEX', 'vert', 0), p(0, 1, 2))}`), nodesOf('g')),
  },
  'bad-integer': { 'model.dae': model(mesh('g', { primitive: prim('triangles', vertex('g'), p(0, 'one', 2)) }), nodesOf('g')) },
  'bad-offset': { 'model.dae': model(mesh('g', { primitive: prim('triangles', '<input semantic="VERTEX" source="#g-vert" offset="first"/>', p(0, 1, 2)) }), nodesOf('g')) },
  // an attribute the element must have (the url of an instance), an instance_node outside every node
  'missing-url': { 'model.dae': model(cube('g'), '<node id="n"><instance_geometry/></node>') },
  'instance-node-outside-node': { 'model.dae': model(cube('g'), nodesOf('g'), { extra: library('nodes', '<instance_node url="#node-g"/>') }) },
  // a texture whose sampler is not declared, an accessor with no stride, a VERTEX input that names no vertices, NORMAL and TEXCOORD inputs that name no source
  'texture-no-sampler': {
    'model.dae': collada(`${library('effects', effect('e', '<phong><diffuse><texture texture="nothing"/></diffuse><transparent><color>1 1 1 1</color></transparent></phong>'))}`
      + `${library('materials', material('m', 'e'))}${library('geometries', triangles('g', ['a']))}`
      + scene(`<node id="n"><instance_geometry url="#g">${bind(['a', 'm'])}</instance_geometry></node>`)),
  },
  'accessor-no-stride': {
    'model.dae': model(cube('c') + mesh('g', { sources: source('g-uv', UV, 2).replace(' stride="2"', ''), primitive: prim('triangles', `${vertex('g')}${input('TEXCOORD', 'g-uv', 1)}`, p(0, 0, 1, 1, 2, 2)) }), nodesOf('c', 'g')),
  },
  'vertex-unknown': { 'model.dae': model(cube('c') + mesh('g', { primitive: prim('triangles', input('VERTEX', 'nothing', 0), p(0, 1, 2)) }), nodesOf('c', 'g')) },
  'inputs-unknown': {
    'model.dae': model(cube('c') + mesh('g', { primitive: prim('triangles', `${vertex('g')}${input('NORMAL', 'nothing', 1)}${input('TEXCOORD', 'nothing', 2)}`, p(0, 0, 0, 1, 1, 1, 2, 2, 2)) }), nodesOf('c', 'g')),
  },
  // a material bound to a symbol that no primitive has (it gives its appearance to every shape of the instance), and a geometry of another document, which leaves the stack of the groups short (Java refuses the file)
  'instance-material-other-symbol': { 'model.dae': effectsModel(GLASS, material('glass-material', 'glass'), ['m'], bind(['other', 'glass-material'])) },
  // an instance_material directly in a node that holds an instance_node (the shapes under the link get the appearance)
  'instance-material-in-node': {
    'model.dae': model(cube('g'), '<node id="a" name="a"><instance_node url="#b"/>' + bind(['m', 'glass-material']) + '</node>',
      { extra: library('effects', GLASS) + library('materials', material('glass-material', 'glass')) + library('nodes', '<node id="b"><instance_geometry url="#g"/></node>') }),
  },
  'instance-geometry-external': {
    'model.dae': model(cube('g'), '<node id="a" name="a"><instance_node url="#b"/><instance_geometry url="other.dae#g">' + bind(['m', 'glass-material']) + '</instance_geometry></node>',
      { extra: library('effects', GLASS) + library('materials', material('glass-material', 'glass')) + library('nodes', '<node id="b"><instance_geometry url="#g"/></node>') }),
  },
  // an input of the primitive names a source that does not exist after a <vertices> that gives normals and texture coordinates (Java gives the primitive none of them)
  'inputs-missing-after-vertices': {
    'model.dae': model(mesh('g', {
      sources: source('g-nor', NORMALS) + source('g-uv', UV, 2),
      vertexInputs: '<input semantic="NORMAL" source="#g-nor"/><input semantic="TEXCOORD" source="#g-uv"/>',
      primitive: prim('triangles', `${vertex('g')}${input('NORMAL', 'nothing', 1)}${input('TEXCOORD', 'nothing', 2)}`, p(0, 0, 0, 1, 1, 1, 2, 2, 2)),
    }), nodesOf('g')),
  },
  // a position source of 10 floats, whose last one does not make a vector (Java reads the three whole vectors)
  'positions-partial': {
    'model.dae': model(geometry('g', `${source('g-pos', [0, 0, 0, 10, 0, 0, 10, 10, 0, 7], 3).replace('count="3" stride', 'count="4" stride')}<vertices id="g-vert"><input semantic="POSITION" source="#g-pos"/></vertices>`
      + prim('triangles', vertex('g'), p(0, 1, 2))), nodesOf('g')),
  },
  // two materials, one without a name, that give the same effect to two shapes (Java sets the name of the appearance they share to null)
  'material-no-name': {
    'model.dae': effectsModel(GLASS, material('named', 'glass') + '<material id="nameless"><instance_effect url="#glass"/></material>', ['a', 'b'], bind(['a', 'named'], ['b', 'nameless'])),
  },
  // a document that declares ISO-8859-1 and is stored so: the names read as they are written
  'declared-latin1': {
    'model.dae': Buffer.from(model(cube('g'), '<node id="n" name="café à l\'eau"><instance_geometry url="#g" name="pièce"/></node>').replace('encoding="utf-8"', 'encoding="ISO-8859-1"'), 'latin1'),
  },
  // a document with no XML declaration whose bytes are ISO-8859-1 (not UTF-8)
  'undeclared-latin1': {
    'model.dae': Buffer.from(model(cube('g'), '<node id="n" name="café"><instance_geometry url="#g" name="pièce"/></node>').replace('<?xml version="1.0" encoding="utf-8"?>\n', ''), 'latin1'),
  },
  'truncated-xml': { 'model.dae': model(cube('g'), nodesOf('g')).slice(0, -30) },
  'doctype': { 'model.dae': model(cube('g'), nodesOf('g')).replace('<COLLADA', '<!DOCTYPE COLLADA []>\n<COLLADA') },
  // a name with characters that are not ASCII
  'unicode-names': { 'model.dae': model(cube('g'), '<node id="n" name="café à l’eau"><instance_geometry url="#g" name="pièce"/></node>') },
});

/** The archive of a case. */
export const archiveOfCase = (files) => archiveOf(Object.fromEntries(Object.entries(files).map(([name, data]) => [name, Buffer.from(data)])));

/** Every case: `{ name, bytes }`. */
export const daeCases = () => Object.entries(DAE_CASES).map(([name, files]) => ({ name: `dae-${name}`, bytes: archiveOfCase(files) }));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = path.resolve(process.argv[2]);
  fs.mkdirSync(dir, { recursive: true });
  const lines = [];
  const all = [...corpusFolders().filter(({ name }) => name.startsWith('dae-')).map(({ name, files }) => ({ name, bytes: archiveOf(files) })), ...daeCases()];
  for (const { name, bytes } of all) {
    fs.writeFileSync(path.join(dir, `${name}.zip`), bytes);
    lines.push(`${name}\t${path.join(dir, `${name}.zip`)}\tdae`);
  }
  fs.writeFileSync(path.join(dir, 'cases-dae.txt'), `${lines.join('\n')}\n`);
}
