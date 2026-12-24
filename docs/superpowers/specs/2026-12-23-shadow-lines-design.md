# Summer and winter shadow lines on windows (beta) — short design

## Intent
The owner sizes the overhangs of bioclimatic containers per location: the overhang must block the summer sun and let the winter sun in. He wants the editor to draw, on each window, where the shadow edge falls in summer and in winter, so he can check his own formula (L = H·tan(φ − 23.44°), developed 2024-11-18) against what the editor shows, and trust the other angles too. His words: "yes, show the summer and winter shadow line on windows - beta at least... we'll see if it matches with the system, hopefully other angles will fall right too".

## Goals
- A "Shadow lines (beta)" switch next to the sun controls (date/time/lat/lon).
- On: every window and door-window of the visible levels shows two lines across its glass, in the 3D view:
  - summer: the shadow edge at solar noon on the June solstice (December in the southern hemisphere);
  - winter: the same at the December solstice (June in the south).
- Each line is labelled with its season and the share of the glass in shade (e.g. "Summer 100 % shaded", "Winter 15 % shaded"). The sun's elevation and the profile angle for that wall are given in the window's tooltip/label.
- The lines are computed independently of the shadow map: rays from points on the glass toward the sun, against the solid geometry of the home (walls, slabs, roofs, furniture; window glass excluded). So the rendered shadow at the same date and time can be compared with them: "we'll see if it matches with the system".

## Non-goals (beta)
- No overhang calculator or automatic sizing yet.
- No lines in the 2D plan, no print/export.
- No hourly curves; only the two solstice noons.

## Anti-goals
- Any change to the sun position, the shadows or the look when the switch is off.
- Lines that come from the shadow map (they would just copy its errors).

## Approaches
1. **Ray casting on the scene (chosen):** for N columns across the window width, binary-search the height where a ray toward the sun stops being blocked. Exact to about 1 cm, independent of the shadow map, and works for any overhang shape and wall orientation.
2. Analytic formula from the overhang geometry: only works for a flat overhang over a south wall; the owner wants the other angles checked too.
3. Reading the shadow map: copies its bias and resolution errors, so it is no check at all.

## Constraints
- Built after the sun/shadow audit fixes and the upper-floor slab fix, on their result: the lines use the same sun-position function as the renderer, which the audit verifies against NOAA.
- The project rules (CLAUDE.md): strict TypeScript, Weatherglass tokens, specs ≤ 20 s, counts true.
- Test: the owner's formula case at 49.6° N, H = 2 m, L = 98 cm: summer line at the sill (100 % shaded), winter line about 30 cm below the overhang, each within ±2 cm.

## Left to the builder
Line colours (Weatherglass tokens), label placement, ray count per window (performance: recompute only when the home or the location changes).
