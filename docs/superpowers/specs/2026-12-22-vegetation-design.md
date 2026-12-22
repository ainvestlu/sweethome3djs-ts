# Generated vegetation around the house (design)

Date: 2026-12-22. Base: `main` after the merge of the branch `lighting`: the home's 3D view lit by the real sun, moon and sky
(`HomeLighting`, `sh3djs/src/three/`), physically based materials, sun shadows at Medium and High with `ShadowRegion`, lamps limited to their
room by room tags, the time and season bar with its settings menu (`LightingBar`), five natural ground textures with Grass for new homes
(`NaturalGround`), a Hedge in the committed garden catalogue, and trees, shrubs and plants of the committed Poly Haven catalogue (`assets/polyhaven/`, served by default by
`bin/dev-serve`; AR-1). Its design is `docs/superpowers/specs/2026-12-21-lighting-design.md` (cited as L§n).

The owner's decisions are binding: generated vegetation around the house is "a separate small step after the lighting plan", the 3D view is
to look photorealistic, and no draft waits for the owner ("why draft to read? implement!"): every open choice is a ruling (V-A ...), listed at
the end with what it costs if wrong, and the owner judges the result in the served editor.

## 1. Goal

Around a home, the 3D view draws grass tufts, flowers, bushes and trees that nobody placed: a per-home setting (off, sparse, normal, dense)
and a seed, so the same home shows the same garden each time it opens. The plants are a decoration of the 3D view, drawn in a few draw calls
whatever their number, lit and shadowed like the rest, never picked, never in the plan, the furniture list or the saved furniture.

Not in this work: wind or any animation (the view draws only when something changes), terrain or slopes (the ground of Sweet Home 3D is flat
at elevation 0), plants in the 2D plan, editing one generated plant, the import wizard, which asset models are committed (the owner's call,
L§10).

## 2. The setting (rulings V-A, V-B, V-C)

- **A decoration, not furniture** (V-A). The generated plants are not `HomePieceOfFurniture`: the plan, the furniture list, its CSV export,
  undo and the saved furniture stay exactly as the user drew them. Only the 3D view of the home (`HomeComponent3D`, through `HomeLighting`)
  draws them; the model preview and the plan icons do not.
- **Stored in the home** (V-B): one home property, `sweethome3djs-ts.vegetation` (`Home.setProperty`, written to `Home.xml` as a
  `<property>` and read back by the existing exporter and handler, kept by Java's Sweet Home 3D, which keeps unknown properties). Its value is
  `<density> <seed>`: density one of `off`, `sparse`, `normal`, `dense`; seed a whole number from 1 to 2147483647 in decimal, no leading
  zero; then an optional ` woody` (trees and bushes too; owner's decision 2026-12-22, ruling GW-1). A missing value, or one that does not match
  `^(off|sparse|normal|dense) ([1-9][0-9]*)( woody)?$` with the seed in range, reads as off with
  no seed. Turning off keeps the seed (`off 12345`), so turning on again gives the same garden. The lighting's own settings stay in
  `localStorage` (L§8): they belong to the machine, the vegetation to the home. Without the word `woody` the garden is grass and flowers only: no generated
  tree and no generated bush (GW-1). A home saved before GW-1 (`normal 7`) therefore reads as grass and flowers only, its trees and bushes gone until the
  "Trees and bushes" box is ticked; its tufts and flowers do not move (same seed, same places).
- **Change:** not undoable (as the time of day, L-L); a choice in the menu sets the property and marks the home modified, and `HomeController` counts the
  property among its not undoable modifications, so an undo back to the saved state keeps the home modified (FW-5).
- **Defaults** (V-C): a new home (`SweetHome3DJSApplication.createHome`) gets `normal` (grass and flowers, no `woody`, GW-1) and a new seed (`VegetationLayout.newSeed(Math.random)`:
  1 + floor(random × 2147483646)); setting the property does not mark the new home modified. A home opened without the property (every home
  saved before this step, every Java home) shows none until the user turns it on; turning on a home with no seed makes one.
- **UI** (V-L): a fourth group in the bar's settings menu (L§9), "Vegetation" (es "Vegetación", fr "Végétation"), radios None, Sparse,
  Normal, Dense (es Ninguna, Escasa, Normal, Densa; fr Aucune, Clairsemée, Normale, Dense), a checkbox "Trees and bushes" (es "Árboles y arbustos", fr "Arbres et arbustes"; GW-1) under the radios, checked when the setting has `woody`, whose change writes
  the setting with the same density and seed, disabled while None is chosen, and a button "New layout" (es "Otra disposición",
  fr "Autre disposition") that gives the home a new seed, disabled while None is chosen. The radios follow the property when it changes
  elsewhere (a reopened home). Switching the plants off is two clicks: the gear, then None.

## 3. What grows where (rulings V-D, V-E, V-F, V-O)

### 3.1 The built footprint
- **Built polygons:** the points of every wall, every room and every piece of furniture (doors, windows and groups included) of the home, on
  every level, shown or hidden (V-E: hiding a level or a piece is a way of looking, and the garden does not move when the user does it).
- **B:** the axis-aligned rectangle of all those points (plan centimetres); an empty home has B = the point (0, 0), so a new home shows a
  garden at once around the origin.
- **The ground is flat at 0** (Sweet Home 3D has no terrain): every plant stands at y = 0. A basement level's rooms are built polygons, so
  nothing grows over the holes `Ground3D` cuts for them.
- **What the walls enclose is built** (T1-B): a home drawn with walls and no room grows nothing inside them. The walls of every level are drawn on a
  grid of 25 cm cells over their bounds (a coarser grid when the home is wider than 256 cells), a cell counting as wall when its centre is within
  its half diagonal plus 10 cm of a wall (walls that do not quite meet, up to about 50 cm apart, still close); the outside is flooded from the
  border, and every cell neither reached nor a wall's is enclosed, and so is each wall's cell that touches an enclosed one (T1-G: the strip beside the wall, wide when the
  grid is coarse): one more built rectangle for each run of such cells in a row, added to the
  polygons of `inputOf` (so B is unchanged). A courtyard open on a side wider than that gap is not enclosed and grows plants.
- **Every room is excluded**, whatever its level and ceiling: a terrace, a patio or a garden drawn as a room keeps exactly what the user put
  on it (V-E).

### 3.2 The kinds (normal density)

Owner's decision 2026-12-22, ruling GW-1: without `woody` in the setting `plan` places no bush and no tree; the tufts and the flowers are placed exactly as
with it (same seed, same positions: the kinds are independent). The rest of this section and 3.5 describe the garden with `woody`.

| Kind | Cell (cm) | Kept with probability | Margin from every built polygon (cm) | Outer extent: distance to B (cm) | Height (cm) | Caps Low / Medium / High |
|---|---|---|---|---|---|---|
| tuft | 50 | 0.6 | 25 | 1 800, fading over the last 500 | 12 to 28 | 1 500 / 3 000 / 12 000 |
| flower | 120 | 0.8 inside a patch, else 0 | 50 | 1 800, fading over the last 500 | 20 to 40 | 150 / 500 / 1 200 |
| bush | 300 | 0.35 | 150 | 1 400 | 60 to 160 | 30 / 60 / 120 |
| tree | 700 | 0.6 | 2.45 × its height (2 × plus the widest crown, 0.45 × is the crown the layout reserves, FW-3; a wider asset crown stands only where the tree's `room` allows, GL-1) | 1 400 | 400 to 650 | 8 / 16 / 30 |

- **Density** multiplies the probability (capped at 1) and the caps (rounded down): sparse 0.5, normal 1, dense 1.5; off draws nothing.
- **Fade:** past 1 300 cm from B a tuft's or flower's probability is multiplied by (1 800 − d) / 500, so the grass thins out instead of ending
  on a line.
- **Patches:** a flower is kept only where the patch value is above 0.6. The patch value is value noise of the seed on a 600 cm grid (each grid
  node's value a hash of the seed and the node, interpolated bilinearly with the smoothstep weight 3t² − 2t³). One patch holds one colour
  (§4.1).
- **A tree is a conifer** when its variant (below) is under 0.3, else broadleaf.

### 3.3 The candidates: a stable world grid (V-D)
Each kind has its own world grid of its cell size, anchored at the plan's origin, not at the house. Every cell (i, j) whose square meets B
widened by the kind's outer extent holds one candidate, whose numbers are `VegetationLayout.hash(seed, kind, n, i, j)` for n = 0 to 7 (kinds
numbered tuft 0, flower 1, bush 2, tree 3; the patch grid uses kind 4): u0, u1 the place in the cell (x = (i + u0) × cell, y = (j + u1) × cell),
u2 kept when below the probability, u3 the height (min + u3 × (max − min)), u4 the angle (u4 × 2π), u5 the variant, u6 the tint, u7 the
order jitter. The hash: h = seed; for each of kind, n, i, j: h = fmix32(h xor imul(v, 0x9E3779B1)), with Murmur3's fmix32 (h ^= h >>> 16;
h = imul(h, 0x85EBCA6B); h ^= h >>> 13; h = imul(h, 0xC2B2AE35); h ^= h >>> 16), unsigned; the number is h / 2³². So the same seed always
gives the same garden, and an edit of the house changes only the plants near it: a wall added removes the candidates within its margins and
nothing else, unless it moves B past a cap (below).

A candidate is kept when its u2 passes, it is outside every built polygon and at least the kind's margin from each of their edges, its
distance to B is within the outer extent, the ground allows its kind (§3.4) and, for a tree, the equator quarter does not hold it (§3.5).

**Caps:** the kept candidates of a kind are ordered by their distance to B plus 300 × (u7 − 0.5) cm, and the first cap of the quality are
drawn (V-O). The nearest to the house come first, so a higher quality adds plants farther out and Low's plants are a part of Medium's, which
are a part of High's.

### 3.4 The ground (V-E)
The plants follow the home's ground (`HomeEnvironment`):

| Ground | Kinds |
|---|---|
| green: the texture `polyhaven#leafy_grass` or `eTeks#grass` (catalogue ids), or no texture and a colour whose green byte is above its red and its blue | all four |
| bare: the texture `polyhaven#dry_ground_01`, or no texture and any other colour (the default ground colour of old homes) | bushes and trees |
| hard: any other texture (gravel, paving, decking, stone, an imported texture) | none |

### 3.5 The bioclimatic check (V-F; amended by the fix wave, rulings FW-3 and FW-4 and the garden look's GL-1)
The owner judges roof overhangs over windows by the sun's shadows. The generated plants must not hide that:
- a tree's trunk stands at least 2.45 times its height from every wall, room and piece: twice its height from the edge of the widest crown
  drawn (a radius of 0.45 × its height, `VegetationLayout.TREE_CROWN`; a wider asset crown is drawn only where the tree's clearance `room` allows, GL-1 and §4.2), so its shadow reaches a wall only
  when the sun is under 26.6° (tan = 1/2), and a window's sill later still (FW-3; the layout stays the same at every quality);
- no tree stands in the quarter facing the equator, seen from the built point nearest the tree (FW-4; B's centre in a home with no built point):
  the 90° sector around the equator direction (in the plan, (−sin n, cos n) for a latitude ≥ 0 and its opposite below, n the compass's north
  direction: Java's south when n = 0 is +y, as `Astronomy.sunDirection` gives it). Seen from B's centre, as before the fix wave, a long façade
  facing the equator kept the trees in front of its ends (17 in front of a 40 m south façade at 50° N, final review I3);
- no tree, and no bush within 600 cm of a built polygon, stands where its noon shadow at a solstice reaches a built polygon (FW-4): the shadow
  is the segment from the plant away from the sun, height / tan(elevation) long, widened by the plant's crown (0.45 × its height for a tree,
  `BUSH_CROWN` 0.6 for a bush); it reaches a polygon when its end is inside it or the segment comes nearer to an edge than the crown. The sun
  is `Compass`'s at the home's latitude (longitude 0, UTC; the solar noon is the minute of the highest sun within 30 minutes of 12:00 UTC on
  21 June and on 21 December 2026), turned into the plan by `Astronomy.direction` with the compass's north. Only a noon sun on the equator's
  side counts: both solstices beyond the tropics, within them the one whose noon sun stands on that side, none at a sun at the zenith or
  under the horizon (a polar night). Beyond the quarter and the margin this rule bites where several buildings or a concave footprint face
  the plant, and at high latitudes, where the December shadow is long; a change of the compass's latitude or north lays the garden out again (§5);
- bushes are at most 160 cm high, 150 cm or more from the walls, and within 600 cm of any wall, room or piece they also keep out of that equator
  quarter, seen from the nearest built point (a bush of 160 cm throws a shadow of 520 cm at 17° of sun, a December noon at 49.6° N; ruling V17);
- the setting is two clicks on the bar (§2).

## 4. The models (ruling V-G)

### 4.1 Made in code (always available; our own licence)
`VegetationModels` builds each kind's geometry once, at unit height (y from 0 to 1, base at the origin), with vertex colours in linear RGB
(`SkyModel.linearColor` of the sRGB values below), the same for every home (its shapes use a fixed internal hash, never the seed):

| Geometry | Built of | Triangles | Colours (sRGB) |
|---|---|---|---|
| tuft | 7 blades round the centre, each drawn leaning out 15° to 35°, 0.7 to 1.0 high, 0.08 wide at the base, 3 segments: two quads and a tip; the whole tuft is then scaled across so that no point is farther than 0.35 from the axis, which wins over the lean (T1-E): the leans come out about 11° to 18°, the base about 0.053 wide and the blades 0.89 to 1.0 high | 35 | #2e4a1b at the base to #86a84e at the tip |
| flower stems | 5 stems of one segment and a tip, 0.6 to 1.0 high | 15 | #3c5a24 |
| flower heads | a 5-triangle fan, 0.08 across, at each stem's top | 25 | white (the instance colour gives the patch's: #f5f1e6, #f2c94c, #a77bd8 or #d9534f, by the patch node's hash) |
| bush | an icosphere subdivided twice (162 vertices), half-width 0.6, radii moved ±15 % by the fixed hash, cut flat at y = 0 | 320 | #355626 at the bottom to #6a8a3c on top, ±8 % per vertex |
| broadleaf tree | a 7-sided trunk from 0 to 0.45 (radius 0.035 to 0.02, no caps) and 4 icospheres subdivided once, radius 0.18 to 0.26, around (0, 0.62, 0), radii moved ±12 %; within 0.36 of the axis | 334 | trunk #5a4633; canopy #3f5f2a low to #77964a high |
| conifer | a 7-sided trunk from 0 to 0.2 (radius 0.03) and 4 stacked 8-sided cones with their base discs, base radii 0.32, 0.26, 0.19, 0.12, from y 0.12 to 1 | 78 | #24402a to #3f6a3e |

Blade normals (tufts, stems) are normalize(face normal + 2 × up), so thin grass is lit like the ground under it rather than black when the
sun is behind it; the blobs have the normal of the sphere they come from. Each instance is scaled uniformly by its height, turned by its
angle and tinted by brightness 0.85 + 0.3 × tint (tufts, bushes, trees; the flower heads take their patch's colour).

### 4.2 From the Poly Haven catalogue (only when its models are served; High only)
When the furniture catalogue holds pieces of the vegetation catalogue (`assets/polyhaven/`, served by `bin/dev-serve` unless `--no-polyhaven`, L§10; AR-1), trees and bushes at High are drawn
with them instead of §4.1's: trees are the pieces of category "Trees" whose id starts with `polyhaven#`, whose height is at least 300 cm
(the saplings stay out) and whatever their width (GL-1, which replaced FW-3's cut-off); bushes the pieces of "Shrubs and hedges" whose id starts with `polyhaven#`, whose width is at most 250 cm and at most
twice their depth (one plant, not a row of them). A bush takes the model `floor(variant × count)` of its kind (sorted by id); a tree reports its `room` (§3.5: the largest crown radius for which the margin and the noon-shadow rules still pass at its spot) and takes, among the models whose crown (half the greater of the piece's width and depth, scaled to the tree's height) is at most that room, the one `floor(variant × count)` picks; none fits: §4.1's tree. Scaled
uniformly to the placement's height. A model is loaded only when High draws vegetation, through `ModelManager` as any piece; a kind uses
them once every one of its models has loaded (§4.1's until then); a model that fails to load is left out, and a kind with none left keeps
§4.1's. Tufts and flowers are always §4.1's (an asset grass of thousands of triangles times thousands of tufts is out of every budget).
Low and Medium always draw §4.1's: 30 asset trees of up to 50 000 triangles each, twice with the shadow pass, are High's cost only.

Without that catalogue (`--no-polyhaven`), nothing of it is asked for.

With the Poly Haven catalogue of 2026-12-22 all five trees of 300 cm or more are candidates (crown ratios, half the greater of width and depth over the height, 0.465 to
1.30); a broad one stands only where its tree's `room` allows (GL-1), the narrow ones nearer the house. None of its six shrubs is at most 250 cm wide and twice as wide as
deep, so the bushes stay §4.1's (`docs/REFACTOR.md`, "Vegetation", "For the owner").

## 5. The drawing (rulings V-H to V-K)

- **Grass-only gardens** (GW-1): without `woody` there is nothing to cast, and `HomeVegetation` asks for no model of the Poly Haven catalogue (§4.2), even at High.
- **Instancing** (V-H): one `Three.InstancedMesh` per geometry (tufts, flower stems, flower heads, bushes, broadleaf trees, conifers: 6 draw
  calls at most, 3 more per shadow map), its instance matrices T(x, 0, y) · Ry(−angle) · S(height), its instance colours the tints; an asset
  model is one instanced mesh per mesh of the model (§4.2). They are children of one `Three.Group` added to the view's scene by
  `HomeLighting.configure` and taken out by `release`. The scene's world matrices are updated by hand (`ThreeScene`): the group's are
  updated when it is built. Frustum culling stays on.
- **Materials:** `MeshStandardMaterial`, vertex colours, roughness 0.9, metalness 0; tufts and flowers double-sided, the rest front-sided;
  each given the room-tag patch of the lighting with the tag outdoors (`ThreeMaterials#outdoor`, L§7), so a lamp inside the house never lights
  the garden and the sun's rules of L§8 apply as to the ground. Fog and the sky light apply as to every material. Asset models keep the
  materials `ThreeMaterials` gives their meshes (outdoors by default), cast from both sides as furniture does (T5-C).
- **Shadows** (V-I): at Medium and High bushes and trees cast and every plant receives; tufts and flowers never cast (their shadow is a few
  pixels and would cost every map). The sun's shadow camera is fitted to the home and the casting plants: `HomeLighting`'s fit (L§8) adds
  the boxes of the drawn trees and bushes (each placement's square of its model's width at its height). For a 10 × 8 m house the sphere's
  radius goes from about 7.4 m to about 27 m: a texel of the map from about 0.7 to 2.7 cm at Medium, 0.36 to 1.3 cm at High (the overhang's
  shadow edge a little softer). With the plants off the fit is the lighting's, to the pixel.
- **ShadowRegion** (V-I): the casting plant meshes keep the layer `ShadowRegion.LAYER` enabled for good, so every drawing of a part of the
  sun's map draws them too (a depth map keeps the nearest depth, whatever the order); a new set of plants calls `ShadowRegion#forget`, so
  the next drawing is all of the map. The light budget (L§6) is not touched.
- **Picking** (V-J): the pick draws only `ThreeScene`'s pickable meshes and hides every other mesh of the scene first
  (`HTMLCanvas3D.drawPickImage`), an instanced mesh included: a plant is never picked and never hides the ground or a piece from a pick.
- **Updates** (V-K): a change of the setting or of the quality is drawn at the next frame. A change of the footprint (`HomeLighting`'s
  scene changes: meshes added, removed or moved; levels), of the ground texture or colour, or of the compass's north direction or latitude
  computes the layout again at most every 300 ms and once 300 ms after the last such change (a timer asks the frame, as the environment map's
  throttle, L§5.1). The meshes are made again only when the placements differ (same count and every field equal otherwise), so moving a sofa
  inside the house makes nothing again.
- **The renderer's reading** (L-W): `HTMLCanvas3D.getRenderInfo()` gains `calls` and `triangles` of the last whole frame (the renderer's
  `info.autoReset` off, reset at the start of each frame, so the background pass and the shadow maps count) and `vegetation`:
  `{tufts, flowers, bushes, trees, models: "procedural" | "assets", layouts, rebuilds, layoutMs}`.
- **Lamp cube maps (ruling V19).** At High the casting plants (bushes and trees) are drawn into the lamps' cube maps like any caster. Measured
  (llvmpipe, 10 x 8 m house, one lamp, seed 21, Normal: 3 212 tufts, 262 flowers, 37 bushes, 5 trees): a steady frame is 5 draw calls over the
  same home without plants at Low, Medium and High; a frame that redraws every shadow map (sun and lamp) is 466 calls against 434 (32 more), and
  only when a map is redrawn.

## 6. Speed (V-M)

- Instances per quality: §3.2's caps; triangles at normal density about 71 000 at Low, 150 000 at Medium (220 000 with 5 000 tufts: lowered at the bench, §6), 516 000 at High (§4.1's models).
- The fix wave (FW-1) re-ran High with the asset folder, three runs with their spread, at its C1 commit (the last that drew the asset trees) and
  at its end (`docs/REFACTOR.md`, "Vegetation", "Figures").
- Budgets, measured once at the end with the large home of `tests/e2e/support/large-home.ts` (L§11), vegetation `normal` against the same
  home with it off, on llvmpipe: a steady frame of a still view at Low at most 1.15 ×, at Medium at most 1.25 ×; High reported, with and without the asset models.
  The frames of an edit (a piece moved, a wall edited) are reported, not budgeted (fix round 1 of Task 3).
  Above a budget the quality's caps are lowered (tufts first, then flowers) until it holds; each change is listed. No program is compiled
  while the camera moves; no graphics memory is left after 50 openings and closings.
- The layout: a spatial index of the built polygons for each kind (500 cm cells, each polygon's box widened by its kind's largest margin), so a candidate
  meets only the polygons near it. The large home's layout is reported in milliseconds; the e2e check fails above 1 000 ms.

## 7. Tests

The layout, the setting and the models are pure and tested in Node against this document (no Java: nothing here exists in Java). The
drawing is tested in Node with a recording renderer, as `HomeLighting`'s suite does, and in the browser by counts and pixel probes: the
picture specs (`openEditor`, and the specs that load the page themselves and probe the home's view) turn the vegetation off, so no recorded
picture changes; the specs that only open, save or check the page keep the default, so the suite also runs with plants drawn. Pictures of the
garden are looked at by eye and kept with the task report, not recorded as fixtures (V-M). The e2e time added stays under 40 seconds.

## 8. Rulings

- **V-A** A decoration of the 3D view, not furniture. Why: the plan and the furniture list stay the user's drawing. Cost if wrong: a "plant
  them as furniture" command that turns the placements into pieces, about a day.
- **V-B** One home property `sweethome3djs-ts.vegetation` = `<density> <seed>`; bad or missing is off; not undoable, marks the home
  modified. Cost if wrong: an undoable edit, a few lines.
- **V-C** New homes `normal` with a random seed; homes without the property off. Cost if wrong: one line in `createHome`.
- **V-D** A world grid per kind with a hashed candidate per cell, so the garden is the seed's and an edit moves only what it touches. Cost if
  wrong: another distribution behind the same interface.
- **V-E** What grows where: §3's tables, every room excluded, every level counted (hidden too), the ground flat at 0, the ground kinds of §3.4.
  Cost if wrong: a table or a list of ids.
- **V-F** Bioclimatic: trees at twice their height or more, none in the equator quarter, bushes at most 160 cm; off in two clicks. Cost if
  wrong: trees on the sunny side (one rule removed).
- **V-G** Models made in code for every kind; asset-folder trees and bushes at High when served; tufts and flowers always made in code; no
  wind. Cost if wrong: an asset model at Medium is one constant; wind would need the view drawn every frame.
- **V-H** One instanced mesh per geometry, physical outdoor materials, per-instance tint; tufts and flowers double-sided. Cost if wrong:
  constants.
- **V-I** The sun's fit includes the casting plants; the casting plants are in every part drawing of `ShadowRegion`; a new set redraws the
  whole map. Cost if wrong: the fit kept to the house alone (one line), and the trees farther than the house's sphere then cast nothing.
- **V-J** Never picked, by the pick's own rule (only `ThreeScene`'s pickables are drawn). Cost if wrong: none expected.
- **V-K** Setting and quality at the next frame, the footprint at most every 300 ms; nothing made again for an unchanged layout. Cost if
  wrong: the plants lag an edit by 0.3 s.
- **V-L** The setting in the bar's settings menu, with "New layout". Cost if wrong: a move at the restyle.
- **V-M** Picture specs run with the plants off; garden pictures by eye only; speed by draw calls, programs and a layout time in e2e, and
  the bench once at the end with the budgets of §6. Cost if wrong: one recorded picture added later.
- **V-N** `IncrementalHomeRecorder`'s tracked properties are not extended: no page of this repository uses the incremental recorder (its
  dev page saves whole homes). Cost if wrong: one line in its list.
- **V-O** The caps of §3.2, nearest to the house first. Cost if wrong: constants.
