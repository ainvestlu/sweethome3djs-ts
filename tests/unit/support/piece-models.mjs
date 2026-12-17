// The small models of the piece of furniture cases (page-code wave, plan 5, Task 8), written as OBJ text so that no model file is committed: the archive of each is
// what the page loads from a URL and what the Java program unpacks and loads as a file (`node tests/unit/support/piece-cases.mjs models <dir>` writes them, with the
// archives of the catalogue and the corpus, in <dir>/archives).
import { archiveOf } from './model-corpus.mjs';
import { modelArchive } from './modelmanager-cases.mjs';

/** A window of one pane that turns around a hinge: a frame, the hinge's reference node and the pane (`sweethome3d_window_pane_on_hinge_1`, which the model manager makes transparent). */
const WINDOW = `g frame
usemtl flltgrey
v 0 0 0
v 2 0 0
v 2 2 0
v 0 2 0
v 0 0 0.2
v 2 0 0.2
f 1 2 3 4
f 1 2 6 5
g sweethome3d_hinge_1
usemtl flltgrey
v 0 0 0.1
v 0 0.01 0.1
v 0.01 0 0.1
f 7 8 9
g sweethome3d_window_pane_on_hinge_1
usemtl flltgrey
v 0.2 0.2 0.1
v 1.8 0.2 0.1
v 1.8 1.8 0.1
v 0.2 1.8 0.1
f 10 11 12 13
`;

/** A lamp: a body and its light source (`sweethome3d_light_source`, which is shown only while the light is selected). */
const LIGHT = `g body
usemtl flgrey
v 0 0 0
v 1 0 0
v 1 1 0
v 0 1 0
v 0 0 1
v 1 0 1
f 1 2 3 4
f 1 2 6 5
g sweethome3d_light_source
usemtl flgrey
v 0.4 0.4 0.4
v 0.6 0.4 0.4
v 0.6 0.6 0.4
v 0.4 0.6 0.4
f 7 8 9 10
`;

/** Two materials (flblonde and flgrey) of two shapes, one with texture coordinates: what the colour, texture and material cases change. */
const TWO = `mtllib two.mtl
g blonde
usemtl flblonde
v 0 0 0
v 1 0 0
v 1 1 0
v 0 1 0
vt 0 0
vt 1 0
vt 1 1
vt 0 1
f 1/1 2/2 3/3 4/4
g grey
usemtl flgrey
v 0 0 1
v 1 0 1
v 1 1 1
v 0 1 1
f 5 6 7 8
`;
const TWO_MTL = `newmtl flblonde
Kd 0.8 0.6 0.3
Ks 0.5 0.5 0.5
Ns 64
newmtl flgrey
Kd 0.5 0.5 0.5
Ks 0.2 0.2 0.2
Ns 32
`;

/** Two shapes whose materials leave things unset: `nokd` has no diffuse colour (a specular colour and a shininess only), `nons` has no shininess. */
const BARE = `mtllib bare.mtl
g first
usemtl nokd
v 0 0 0
v 1 0 0
v 1 1 0
v 0 1 0
f 1 2 3 4
g second
usemtl nons
v 0 0 1
v 1 0 1
v 1 1 1
v 0 1 1
f 5 6 7 8
`;
const BARE_MTL = `newmtl nokd
Ks 0.3 0.3 0.3
Ns 50
newmtl nons
Kd 0.2 0.4 0.6
Ks 0.4 0.4 0.4
`;

/** The models made here: name to OBJ text. */
export const PIECE_MODELS = { 'piece-window': WINDOW, 'piece-light': LIGHT, 'piece-two': TWO, 'piece-bare': BARE };
const MATERIAL_LIBRARIES = { 'piece-two': ['two.mtl', TWO_MTL], 'piece-bare': ['bare.mtl', BARE_MTL] };

/** The archive of a model of the cases: one made here, or one of the catalogue or the corpus. */
export const pieceModelArchive = (name, text = undefined) => (name in PIECE_MODELS ? archiveOf({ [`${name}.obj`]: Buffer.from(text ?? PIECE_MODELS[name]), ...(name in MATERIAL_LIBRARIES ? { [MATERIAL_LIBRARIES[name][0]]: Buffer.from(MATERIAL_LIBRARIES[name][1]) } : {}) }) : modelArchive(name));
