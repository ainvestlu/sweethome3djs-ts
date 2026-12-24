# Lighting: the real sun, moon and stars, shadows, lamps as lights, natural ground and trees (design)

Date: 2026-12-21. Base: `main` after the merge of the branch `three-drawing` (with the faster gates and the file buttons cherry-picked):
the 3D view, the model preview and the plan icons drawn by Three.js 0.187 on WebGL 2 (`sh3djs/src/three/`), sRGB output, Neutral tone
mapping at a fixed exposure of 1.4, anisotropy, trilinear mipmaps, high-DPI up to 2.

The owner's decisions (2026-12-20/21) are binding; this document turns them into numbers. Where it decides something the owner did not,
the decision is a ruling (L-A ...), listed at the end with its cost if wrong.

## 1. Goal

The home's 3D view becomes photorealistic: the sun where it really is for the plot's place, date and time (Java's formulas), the look of
the "Weatherglass" reference (sky colours through the day, golden hour, exposure that follows the time of day, light from the sky, haze, a
subtle glow; no vignette, grain or tilt-shift), the moon with its phase, stars at night, shadows, lamps that light, matte fabric and shiny
glass and metal, natural ground textures with grass for new homes, and trees, shrubs and a hedge in the catalogue. Two sliders over the
3D view set the time of day and the date. Weak machines keep a usable view through quality levels.

Not in this work: generated vegetation around the house (a later small step), a photo/path tracer (the owner rejected it), the restyle
of the interface, an import wizard for furniture.

## 2. What changes where

| Canvas | Today | After |
|---|---|---|
| The home's 3D view (`HomeComponent3D`) | Java's 4 directional + 1 ambient lights, Phong/Lambert, flat sky colour, exposure 1.4 | the lighting of this document |
| The model preview, the plan icons | as above | unchanged (ruling L-A) |

## 3. Time and place

- **Place:** the home's `Compass`: latitude, longitude, time zone, north direction (already in the model, already saved).
- **Time:** the camera's time (`Camera.getTime()`), as Java stores it: a UTC instant whose UTC fields are the wall-clock time at the
  plot, converted by `Camera.convertTimeToTimeZone(time, compass.getTimeZone())` before any astronomy (as `PhotoRenderer.java:523`).
  New homes already get `Camera.midday()`: today's date at 12:00, read as 12:00 at the plot (ruling L-O: no change needed).
- **The sliders set both cameras** (the top camera and the observer camera) to the same time (ruling L-L), so switching views never
  jumps the sun. The drawing reads `home.getCamera().getTime()`. A Java home whose two cameras differ shows the current camera's time
  until a slider moves. The change is not undoable (as Java's photo panel) and marks the home modified at the end of a drag.

## 4. Sun, moon, stars

### 4.1 The sun (pinned to NOAA since 2026-12-24; Java's right ascension and declination, an exact hour angle: defect 856)
`Compass.getSunElevation(date)` and `Compass.getSunAzimuth(date)` are ported into `sh3djs/src/core/model/Compass.ts` from
`Compass.java:327-413` at bb90e71 (`updateSunLocation`, `computeJulianDay`, `toSiderealTime`), with Java's float results. Java reads the zone's
current raw offset for every date and divides it and `DST_OFFSET` in whole hours (`int timeZone = getRawOffset() / 3600000`,
`int savingTime = DST_OFFSET / 3600000`, truncated), which puts the sun of a zone with a fractional offset 15 to 45 minutes off (India +5:30,
Nepal +5:45, Newfoundland -3:30, Adelaide +9:30), and that of a date under another standard offset an hour off. The port keeps Java's values for
every zone whose whole-hour offset is the real one and fixes the rest as a numbered defect (ruling L-D): the sun uses the offset the zone had at
the date, in fractional hours, in the Julian day and in the hour angle. The bridge `TimeZone` gains `getRawOffset(date)` (Java's: the raw offset
of the zone's last rule, whatever the date, read as the smaller of the zone's offsets on 1 January and 1 July of 2100) and `getDSTSavings(date)`
(`getOffset(date) - getRawOffset(date)`, so the two always add up to the date's real offset; Java's own `DST_OFFSET` cannot be had exactly, the
browser's zone data having no daylight saving flag). The expected values come from Java
itself (an OpenJDK 21 probe, `docs/TESTING.md`, "The OpenJDK 21 harness"); for the fractional zones the same probe also prints the
values of a copy of `updateSunLocation` whose only change is to read the date's own `ZONE_OFFSET` and `DST_OFFSET` in fractional hours as `double`s (the corrected formula, run by Java), and
those are the expected values of the defect.

The sun's direction in the scene is Java's `AbstractPhotoRenderer.getSunDirection` (`AbstractPhotoRenderer.java:278-285`):
azimuth + north direction - π/2, then `(cos az · cos el, sin el, sin az · cos el)`. Java gives NaN for an azimuth where `acos` leaves
its domain (a pole, a sun at the zenith); the drawing then uses an azimuth of 0 (Review Focus 1).

### 4.2 The moon (pinned to published values)
The Astronomical Almanac's low-precision formulas (valid 1900-2100, 0.3° in longitude, 0.2° in latitude), with
T = (JD - 2451545.0) / 36525, angles in degrees:

    λ = 218.32 + 481267.881 T + 6.29 sin(135.0 + 477198.87 T) - 1.27 sin(259.3 - 413335.36 T) + 0.66 sin(235.7 + 890534.22 T)
        + 0.21 sin(269.9 + 954397.74 T) - 0.19 sin(357.5 + 35999.05 T) - 0.11 sin(186.5 + 966404.03 T)
    β = 5.13 sin(93.3 + 483202.02 T) + 0.28 sin(228.2 + 960400.89 T) - 0.28 sin(318.3 + 6003.15 T) - 0.17 sin(217.6 - 407332.21 T)
    π = 0.9508 + 0.0518 cos(134.9 + 477198.85 T) + 0.0095 cos(259.2 - 413335.38 T) + 0.0078 cos(235.7 + 890534.23 T)
        + 0.0028 cos(269.9 + 954397.70 T)
    l = cos β cos λ,  m = 0.9175 cos β sin λ - 0.3978 sin β,  n = 0.3978 cos β sin λ + 0.9175 sin β
    α = atan2(m, l),  δ = asin(n)

Local: Greenwich mean sidereal time (Meeus 12.4), hour angle H = GMST + longitude (east positive) - α, then elevation and azimuth from
north, clockwise (Java's convention), and the parallax correction elevation -= π · cos(elevation). Phase: the sun's ecliptic longitude
(low precision: L = 280.460 + 0.9856474 n, g = 357.528 + 0.9856003 n, λsun = L + 1.915 sin g + 0.020 sin 2g, n = JD - 2451545.0);
elongation ψ = acos(cos β · cos(λ - λsun)); illuminated fraction k = (1 - cos ψ) / 2; phase angle (λ - λsun) mod 360 (`Moon.phaseAngle`: 0 new, 90 first quarter, 180 full,
270 last quarter); waxing when it is under 180.

Pinned to: Meeus, *Astronomical Algorithms*, Example 47.a (1992-04-12 0h TD: λ 133.162655°, β -3.229126°, α 134.688470°,
δ 13.768368°, π 0.991990°; the formulas give each within 0.15°), Example 48.a (k 0.6786, within 0.002), Example 13.b (Venus at
Washington, 1987-04-10 19:21 UT: from α 347.3193°, δ -6.719892°, latitude 38°55'17" N, longitude 77°03'56" W: elevation 15.1249°,
azimuth 248.0337° from north, within 0.01°), and USNO's phase instants (new moon 2000-01-06 18:14 UTC and 2024-01-11 11:57, first
quarter 2024-01-18 03:53, full moon 2000-01-21 04:40 and 2024-01-25 17:54, last quarter 2024-02-02 23:18: the phase angle (λ - λsun) mod 360
within 0.5° of 0, 90, 180, 270) (ruling L-E).

### 4.3 Stars (ruling L-F)
Procedural, in the sky shader: about 2 500 points hashed on a cube grid of the celestial sphere, magnitudes from the hash, turned by the
local sidereal angle around the celestial pole (tilted by the latitude), so they wheel through the night. Visible from a sun elevation of
-6° (0 %) to -12° (100 %), dimmed within 15° of the moon by its illuminated fraction. No star catalogue.

## 5. The look

### 5.1 The sky model (one table, `SkyModel.ts`)
Every value of the look is a function of the sun's elevation e (degrees), linear between these keys and clamped outside them:

| e | -18 | -10 | -4 | 0 | 4 | 10 | 25 | 60 |
|---|---|---|---|---|---|---|---|---|
| zenith (sRGB) | #02040c | #0a1430 | #1c2d5e | #34518f | #4a74b8 | #3f78c8 | #2f6fd0 | #2a66cc |
| horizon (sRGB) | #060a18 | #1a2240 | #6a4a5e | #e08a52 | #f2b27a | #cfe0f2 | #bcd6f2 | #b4d0f0 |
| sun colour (sRGB) | #ff6a20 | #ff6a20 | #ff6a20 | #ff8a3c | #ffb070 | #ffe0b8 | #fff1dc | #fff6ea |
| sun intensity | 0 | 0 | 0 | 0.3 | 1.2 | 2.2 | 2.9 | 3.1 |
| environment intensity | 0.5 | 0.45 | 0.4 | 0.35 | 0.35 | 0.35 | 0.35 | 0.35 |
| ground brightness | 0.02 | 0.03 | 0.06 | 0.15 | 0.3 | 0.45 | 0.55 | 0.6 |
| ambient fill (albedo) | 0.03 | 0.03 | 0.02 | 0.01 | 0 | 0 | 0 | 0 |
| haze density (1/cm) | 1.5e-5 | 1.5e-5 | 2.5e-5 | 3e-5 | 3e-5 | 2.5e-5 | 2e-5 | 2e-5 |

Colours interpolate in linear RGB. The drawn sky's radiance is N⁻¹(linear(colour)) / exposure, where N⁻¹ undoes Three.js 0.187's Neutral
tone mapping, so that after exposure and tone mapping the sky shows the table's colour. Neutral does not leave small values as they are: it
subtracts 0.04 from every channel when the smallest is at least 0.08 (x - 6.25 x² below), and compresses from a peak of 0.76; N⁻¹ undoes
both (the sun's halo is added after it, undone it would leave Neutral's gamut). With ACES Filmic the colours are not undone. Sun and moon
intensities are Three.js's (a white surface facing a light of intensity π shows white at exposure 1).

- **Exposure** (amended by Task 2's fix round, the controller's ruling on review Important 1; the table's former exposure row, 1.9 at
  -18° to 1.0 by day, is gone). H(e), the light a horizontal surface facing the sky takes per unit of albedo before the exposure, in
  the materials' units: sun intensity × max(0, sin e) / π × the sun's colour, plus environment intensity × (2/2.6 × zenith + 0.6/2.6 ×
  horizon) (the gradient weighted by the cosine over the upper half, its exponent 0.6), plus ambient fill × #8090b0. The exposure is
  K / luminance(H(max(e, 10°))), with K = (linear(0xA4) + 0.04) / linear(0xA8): a sunlit ground #a8a8a8 shows #a4a4a4, as the base's
  3D view showed it at every hour, in every season (Greenwich at noon on 21 December, the default new home, as at noon in June: about
  3.9 and 1.2). Under 10° (the table's first key of daylight: a blue horizon, the day's halo) the exposure keeps its value at 10°, so
  dusk and the night darken by the light alone.
  **Indoors** (amended by Task 3's pre-review fix, the controller's rulings on the dark noon interiors, and by ruling FW-2 of the final
  review, which replaces T3-R3 (3)): at every quality, the virtual visitor standing in a room whose ceiling shows (the room under the
  eye's x, y on the last shown level at or under its height) sees at `SkyModel.indoorExposure()`, the exposure of 10°, at every hour: a
  room's light, the sky's at the interior fill, is under the light outdoors at 10° at every elevation of the table, and the lamps keep
  their night sizing. Outdoors and in the aerial view the exposure is the one above. (Before FW-2 the rule held at Medium and High only,
  and Low's rooms were lit as outdoors: near-black walls at noon, orange rooms at sunset, final review A, I2.)
- **White balance** (the same ruling: the ground within 10 levels of 164 in each of red, green and blue): every light (the sun, the
  moon, the night floor, the environment map) is multiplied, per channel, by luminance(H) / H at max(e, 10°): the low winter sun's
  ground is grey, not blue from the sky's share; under 10° it keeps its value, so the evening's colours show.

- **The directional light** (ruling L-H): one Three.js `DirectionalLight`, the sun while e ≥ -4°, else the moon while it is above the
  horizon (colour #9fb4e6, intensity 0.3 · k · clamp(sin(moon elevation) / sin 10°, 0, 1)), else off. Both colours are multiplied by the
  home's light colour divided by 0xD0 per channel (Java's default 0xD0D0D0 gives 1; ruling L-N).
- **Sky light** (ruling L-I): an environment map made by Three's `PMREMGenerator.fromScene` from a small sky scene (the upper half the
  gradient, its radiance the table's linear colours as they are, the lower half the home's ground colour × ground brightness, both times
  the white balance, no sun disc: the directional light carries it), at the table's
  environment intensity. It replaces Weatherglass's hemisphere light (same job, one mechanism). It is made again when the sun or the moon
  moves, at most every 150 ms during a drag and once at its end; the old one is disposed.
- **Interior fill:** surfaces inside a room (section 7: a mesh with a room's tag), and the doors and windows (tag "all", Task 3's fix
  round 1, ruling T3-R5), take the environment at 0.75 × (`INTERIOR_FILL`; was 0.6, amended 2026-12-22 by the owner's decision BI-1), so daylight rooms are dimmer
  than outside but never black; the environment's light there is made grey of its luminance first (Rec. 709; Task 3's pre-review fix):
  light bounced indoors is neutral, not the sky's blue. A night floor: an `AmbientLight` of colour #8090b0 at π × the table's ambient fill.
- **Haze:** `FogExp2` with the horizon radiance as colour and the table's density (100 m: 4 %, 500 m: 63 % at noon). Not on the sky.
- **Sky** (ruling L-G): a setting "sky" with two modes, kept with the other lighting settings (§8). **Realistic sky** (the default):
  when the home has no sky texture, a shader on the background's upper half sphere draws the gradient
  (horizon to zenith with an exponent 0.6 on the height), a haze band of 3° at the horizon, the sun disc (drawn radius 0.5°, radiance
  40 / exposure) with a halo (exp falloff, 12° wide, strength 0.25 by day, 0.6 below e = 6°), the moon disc (drawn radius 0.6°, lit as a
  sphere by the sun's direction, so its phase shows by itself, radiance 1.2) with a faint halo, and the stars. Its lower half and the
  horizon plane keep today's ground. A home with a sky texture shows its texture, as Java's photo renderer does (`PhotoRenderer.java:267-268`).
  **Plain colour**: today's sky, unchanged: the user's sky colour (3D view settings), or the sky texture when the home has one,
  drawn exactly as now. In both modes the light (sun, moon, environment, haze, exposure, shadows, lamps) comes from the model; the
  realistic sky's look is the table above, the plain sky's colour is the user's.
- **Tone mapping:** Neutral by default, ACES Filmic as an option; the exposure keyed to H (above).
- **Glow** (ruling L-B): the sun's and moon's halos in the sky, and the lamps' bulbs emissive (section 6). No post-processing chain.

### 5.2 Materials (ruling L-A)
In the home's 3D view every lit material becomes `MeshStandardMaterial`; textures keep their map; unlit shapes (lines, labels, the sky)
stay as today. Roughness and metalness from the appearance, first rule that matches:

| Rule | roughness | metalness |
|---|---|---|
| transparency > 0 (glass) | 0.05 | 0 |
| name contains (case-insensitive) glass, verre, vidrio, mirror, espejo, miroir | 0.05 | 0 |
| name contains metal, chrome, steel, inox, acier, acero, alu, gold, silver, brass, copper, iron | 0.3 | 0.85 |
| name contains varnish, lacquer, laque, barniz, gloss, polished, ceramic, porcelain | 0.3 | 0 |
| average specular ≥ 0.6, average diffuse < 0.5, shininess ≥ 60 (metal by numbers) | 0.3 | 0.85 |
| shininess ≥ 100 and average specular ≥ 0.4 (lacquer by numbers) | 0.35 | 0 |
| everything else (fabric, paint, wood, plaster) | 0.85 | 0 |

`setIgnoreShininess(true)` keeps only the transparency and name rules. A texture whose alpha is binary (95 % of its alpha values
below 0.1 or above 0.9, measured once on a 64 × 64 copy of the image) is a cutout: `alphaTest` 0.5, no blending, and it casts shadows
through its holes (foliage; ruling L-R).

## 6. Lamps (ruling L-J)

- A `HomeLight` with power > 0, on a viewable and visible level, is one candidate. Its position: the mean of its light sources' points
  (`(x - 0.5, z - 0.5, 0.5 - y)` of each source in the normalized model, transformed by
  `ModelManager.getPieceOfFurnitureNormalizedModelTransformation(light, null)`, as `PhotoRenderer.java:1420-1449`; a deformed lamp
  uses that undeformed transform). A light with no source but light-source material names sits at its bounds' centre. Colour: the mean
  of its sources' colours × the home's light colour / 0xD0. Intensity: 120 000 (was 80 000; amended 2026-12-22 by the owner's decision BI-1) × power² × number of sources (scene units are
  centimetres: a 0.5 lamp gives a white wall 1.5 m away about 0.42 of white before exposure; 0.28 before BI-1), decay 2, no cut-off distance.
  *Amended by the controller's ruling after Task 2's review (lamp power):* those powers were sized for an exposure of 1.9, and the
  night now holds the sky model's exposure at 10 degrees (section 5.1, `SkyModel.exposureAt(SkyModel.EXPOSURE_FROM)`, about 5.15), so
  every intensity is multiplied by 1.9 / `SkyModel.exposureAt(SkyModel.EXPOSURE_FROM)` (`LampBudget.POWER_SCALE`, about 0.37, computed
  from the function, never written as a number): at night a white surface 1.5 m under a lamp of power 0.5 with a white source shows
  about 227 (Neutral, sRGB; 186 before BI-1), not clipped; by day the same lamp keeps that power under the day's lower exposure. A catalogue lamp's
  source colour is part of its light (the Pendant lamp's #AA9770 gives about a third of a white source's).
- **Budget per view** (fixed slot counts, so no shader is compiled again when the camera moves): Low 0, Medium 4, High 8 slots. Each
  frame the candidates whose sphere of 600 cm meets the camera's frustum are sorted by distance to the camera; the nearest fill the
  slots, unused slots have intensity 0.
- **Lamp shadows:** High only, the 2 nearest slots, cube maps of 512, near 5 cm, far 1000 cm, bias -0.002, normal bias 2, radius 2.
  The meshes of a lamp whose bounds come within 15 cm of one of its sources do not cast shadows and glow: emissive = the source colour,
  emissive intensity 2 × power. The named light-source materials glow the same way.

## 7. A lamp lights its own room (ruling L-K)

Every lit mesh has a room tag, a wall side up to 4; a lamp has the tag of the room under it. The shader (a patch of Three's point-light
loop) gives a lamp's light only to meshes one of whose tags is the lamp's (the tags are a `vec4` uniform, an unused place -3; one program for
every tag). Tags are numbers given to rooms the first time they are seen and never reused while the view lives.

| Mesh of | Tag |
|---|---|
| a room's floor or ceiling | that room |
| a wall side (left = child 0 of `Wall3D`, right = child 1) | up to 4 rooms (Task 3's fix round 1, ruling T3-R4: a wall runs along several rooms): at places along the side at most 25 cm apart, both ends included, the room at the level of the wall containing the point 2, else 10, else 30 cm out of the side there (the first found wins; Task 3's pre-review fix: hand-drawn rooms stop short of their walls); the 4 rooms of the most places, the most first; no place in a room → outdoors |
| a door or window | "all" (lit by every lamp) |
| any other piece | the room containing its centre at its level; none → outdoors |
| the ground, anything else | outdoors |
| a lamp | the room containing its (x, y) at its level; none → outdoors |

Outdoors is -1, "all" is -2 (receives every lamp; a lamp never has it). Tags are computed again on any change of rooms, walls, levels
or furniture positions, at most once per frame. Open-plan rooms drawn as two rooms without a wall between do not share their lamps
(listed for the owner).

## 8. Shadows and quality (rulings L-S, L-T)

| | Low | Medium | High |
|---|---|---|---|
| Sun/moon shadow | none | map 2048, PCF radius 1 | map 4096, PCF radius 3 |
| Lamp slots | 0 | 4 | 8 |
| Lamp shadows | none | none | 2 nearest |
| Environment map | 128 (drawn at 256) | 256 | 256 |
| Pixel ratio | 1 | min(2, device) | min(2, device) |

Three.js 0.187's `PMREMGenerator` makes no map under 256 (`MIN_SIZE`): Low's 128 is asked and drawn at 256, like Medium's (Task 2's fix
round). A smaller map at Low would need a cube render of our own.

- The sun's shadow camera is fitted to the home: the bounding sphere (centre c, radius r) of the walls, rooms and furniture of viewable
  levels plus 100 cm, placed at c + direction × (r + 100), orthographic ±r, near 1; bias -0.0005, normal bias 1.5. **Amended by ruling
  FW-1** (final review A, I1: a December noon shadow cut 3.7 m past the wall instead of 8.2 m): the box is stretched along the sun's
  horizontal direction, away from the sun, by L = (top of the casters above the ground) / tan(elevation), capped at 100 m
  (`HomeLighting.SHADOW_REACH`; a sun at or under the horizon takes the cap). A shadow's end lies on the light's ray through the top that
  casts it, so ±r (the map's texels) already holds it: only the far plane moves, to the farthest ground point L past a corner of the
  casters' footprint, plus 100, never under 2r + 200. The bias is kept the same length in the scene: -0.0005 × (2r + 199) / (far − 1).
  The projection changes with the sun, and a new projection draws the whole map (ShadowRegion). Opaque
  walls, rooms and pieces cast and receive (in the aerial view a room's ceiling, which that view does not show, does not cast: Task 3's
  pre-review fix); the ground receives; transparent surfaces neither cast nor receive; cutouts cast.
- **Low's covered rooms get no sun** (ruling FW-2, final review A, I2, narrowed by FW-11): Low has no shadow map, so the sun would shine
  through the walls. At Low, in the virtual visitor's view, the surfaces tagged with a covered room (a room whose ceiling shows, the same
  test as the visitor's indoors in 5.1: `RoomTags.isCovered`) or with "all" (-2, doors and windows) get no direct light of the sun or the
  moon, only the interior fill (and the lamps, of which Low has none); the surfaces tagged outdoors (-1) or only with rooms whose ceiling
  is hidden (a terrace, a patio, a garden drawn as a room), their furniture and the wall sides facing them, keep the sun. A mesh is
  covered when one of its tags is a covered room (`RoomTags.Tagger#isCovered`): its material's own uniform `roomCovered` is 1 (a part of
  the material's pool key; the program is the same). The lighting gives the flags again with the tags, after a room's ceiling is shown
  or hidden and after a room is added or deleted. The shader's line, after `getDirectionalLightInfo`, has no brace (Three.js's unroll):
  `directLight.color *= float( interiorSun > 0.5 || !( roomTags.x == -2.0 || roomCovered > 0.5 ) );`, the uniform `interiorSun` shared by
  the physical materials, set at each frame: 1 at Medium and High and in the aerial view, 0 at Low in the visitor's view. (Before FW-11
  every room's tag lost the sun: a terrace's floor at Low fell to 0.184 against 0.921 at Medium; it is 0.921 now, the base's 0.945.) The aerial view keeps the
  sun in the rooms at Low: it draws no ceiling, so the sun comes in from above (Medium's shadows show it too), and without it the rooms
  seen from above fell to 22 % of the base's floor (0.086 against 0.384), against the 55 % target. Cost: no sun patch through a window
  at Low in the visitor's view (it needs a shadow map anyway); from above at Low the sun still lights the inner faces of the walls
  through the walls. Targets (as T3-R3): interior floors at least 55 % of the base's, walls B − R at most 25.
- Shadow maps are drawn only when the scene or the light changes (`shadowMap.autoUpdate = false`), never for a camera move alone.
- **Auto** (the default): a software renderer (the unmasked renderer string contains SwiftShader, llvmpipe, Software or Microsoft
  Basic Render) starts Low; 8 or more cores and a maximum texture size of 16384 or more start High; anything else Medium. After the
  home's first complete frame, 12 frames are drawn in a row; a median interval above 34 ms steps down one level, measured once more.
  The result is kept per renderer string; a manual choice wins.
- **Settings** (ruling L-M), in the bar's menu, kept in `localStorage` under `sweethome3d.lighting`:
  `{"quality": "auto" | "low" | "medium" | "high", "toneMapping": "neutral" | "aces", "sky": "realistic" | "plain"}` (defaults auto, neutral, realistic); a missing or wrong value is the default.

## 9. The time and season bar

Over the 3D view, bottom centre, 12 px from the bottom: a bar 44 px high, radius 22 px, background rgba(16, 20, 28, 0.55) with a 10 px
backdrop blur, text #f2f4f8 13 px system font, tabular figures. From left to right: a sun or moon glyph (the light of the moment, drawn
with DOM SVG), the time slider (0 to 1435 minutes, step 5) with its label "14:30", the date slider (day 1 to 365, or 366 in a leap year,
of the camera's year) with its label "21 Jun" (`Intl.DateTimeFormat` in the page language, day and short month, UTC fields), and a
settings button (quality Auto/Low/Medium/High, tone mapping Neutral/ACES, sky Realistic sky/Plain colour). The time track's gradient has a stop each hour, coloured by
the sky model's horizon at the sun's elevation for that hour of that date and place, so the track shows the day's light; the date
track goes from #6f8fb8 (January) to #f0c070 (July) and back, mirrored south of the equator. Labels in English, Spanish and French
(the page language), else English. Sliders are keyboard operable (arrows: 5 minutes, 1 day) and labelled for screen readers. Dragging
moves sun, moon, sky, light and shadows live (one update per animation frame). No inline style or script: a stylesheet
`sh3djs/lib/lighting-bar.css`.

## 10. Natural ground and the garden catalogue (ruling L-P, L-Q)

- **Textures:** a second textures catalogue, `sh3djs/resources/NaturalTexturesCatalog.json` (the Java-pinned default catalogue does not
  change), category "Ground", from the CC0 Poly Haven originals: Grass (`leafy_grass`, 200 cm), Gravel (`gravel_floor`, 150 cm),
  Soil (`dry_ground_01`, 200 cm), Paving (`square_concrete_pavers`, 200 cm), Decking (`wood_floor_deck`, 150 cm). Colour maps resized to
  1024 px (JPEG quality 85); normal and roughness maps at 512 px, used only by the ground when its texture's catalogue id is one of these
  (the ground then gets `normalMap` and `roughnessMap`). Sources and licence in `sh3djs/resources/textures/natural/SOURCES.json` and
  `licenses/polyhaven/README`.
- **New homes** get the Grass texture as ground texture (`SweetHome3DJSApplication.createHome`); existing homes keep their ground.
- **Garden catalogue:** a committed furniture catalogue `sh3djs/resources/GardenCatalog.json` with a Hedge made in the repo (an OBJ box
  100 × 60 × 120 cm with a rounded top, the catalogue's box-tree texture, resizable, category "Shrubs and hedges").
- **Vegetation from Poly Haven:** (as designed on 2026-12-21 the models stayed outside the repository behind `bin/dev-serve --assets`; the owner decided on
  2026-12-22, AR-1, that all 521 are committed.) The 521 converted models are in the repository, `assets/polyhaven/` (about 297 MB), one catalogue
  `PolyHavenCatalog.json` with `models/` and `icons/`. A committed list, `sh3djs/resources/vegetation-list.json`, names the chosen ids and their category ("Trees",
  "Shrubs and hedges", "Plants"), which those 24 pieces carry in the catalogue (every other piece keeps its own, so no id is twice); a tool, `bin/lib/vegetation-catalog.mjs`,
  writes the folder from the converter's output; `bin/dev-serve` serves it as `assets/polyhaven` and registers the catalogue unless `--no-polyhaven`.

## 11. Speed

Weak machines matter. Budgets, measured once at the end with the 300-wall home of P5-T9-10 against the base build, on the GPU and on
llvmpipe: a frame at Low at most 1.3 × the base's, at Medium at most 2 ×, High measured and reported; a slider drag of 3 s on that home
keeps at least 20 frames a second at Medium on the GPU; no graphics memory left after 50 openings and closings. Programs compiled after
the first frame of a view: 0 while the camera moves.

## 12. Tests

New features are tested against this document, not against Java; only the sun is pinned to NOAA's calculator (Java's before 2026-12-24, defect 856), and the moon to published values.
Pictures are taken at a fixed place and time: Madrid (40.4168, -3.7038, Europe/Madrid, north 0), 2026-06-21 12:00 unless a test says
otherwise. Pixel probes check the facts (a shadow is darker, a lamp lights its room and not the next, the night sky is dark blue with
stars), recorded pictures check the rest.

## 13. Rulings

- **L-A** Physically based materials in the home's 3D view only; the preview and icons keep T3-B's Phong/Lambert (T3-A, "the look stays
  today's", ends for the home's view). Cost if wrong: a flag.
- **L-B** No post chain (no bloom, no Three addons): it would cost every frame on weak machines and tone-map the lines and labels that
  the last plan keeps exact. Cost if wrong: a bloom pass at High, a day.
- **L-C** All new page code in the `three` project (`sh3djs/src/three/`), no new project. Cost if wrong: a move.
- **L-D** The sun is Java's for every whole-hour zone; Java's whole-hour truncation of fractional zone offsets is fixed as a numbered
  defect, with expected values printed by Java from the corrected formula. Cost if wrong: two divisions.
- **L-E** The moon from the Almanac's low-precision formulas. Cost if wrong: a more precise series.
- **L-F** Procedural stars. Cost if wrong: a catalogue file.
- **L-G** Two sky modes, every feature kept: Realistic sky (default; the shader, or the home's sky texture) and Plain colour (today's
  sky: the user's colour or the texture). Cost if wrong: a setting.
- **L-H** One directional light: sun, else moon. Cost if wrong: a second light.
- **L-I** The hemisphere light folded into the environment map; interior fill 0.6 (0.75 since BI-1, the owner's decision of 2026-12-22); a night floor. Cost if wrong: constants.
- **L-J** One slot per lamp at its sources' mean, 80 000 × power² × sources (120 000 since BI-1, the owner's decision of 2026-12-22). Cost if wrong: constants.
- **L-K** Room tags by room under the point; doors and windows lit by all. Cost if wrong: the tag rules.
- **L-L** Time on both cameras, not undoable, marks the home modified. Cost if wrong: a few lines.
- **L-M** Settings in the bar and `localStorage`, not in the old preferences dialog (the restyle will place them). Cost if wrong: a move.
- **L-N** The light colour scales sun, moon and lamps (/0xD0); the ceiling light colour is not used. Cost if wrong: per-room fills.
- **L-O** New homes: Java's `midday()` already gives 12:00 at the plot today; the grass ground set by the page's `createHome`.
- **L-P** Natural textures in their own catalogue file, 1024 px colour, 512 px normal and roughness. Cost if wrong: re-export.
- **L-Q** Poly Haven vegetation outside the repository behind `--assets`; the hedge in the repository. Cost if wrong: copy files in. (Superseded by AR-1, 2026-12-22: all 521 models are committed.)
- **L-R** Binary-alpha textures are cutouts. Cost if wrong: a threshold.
- **L-S** Auto quality by renderer, cores and a 12-frame probe. Cost if wrong: thresholds.
- **L-T** Low draws at pixel ratio 1. Cost if wrong: one line.
