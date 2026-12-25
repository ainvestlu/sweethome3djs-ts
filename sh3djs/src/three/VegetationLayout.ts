/*
 * VegetationLayout.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the setting of a home's generated vegetation and where its plants grow (the vegetation design,
 * docs/superpowers/specs/2026-12-22-vegetation-design.md, sections 2 and 3). Pure: no Three.js, no drawing; the same seed gives the same garden.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The vegetation of a home's 3D view: the setting kept in the home (a property, section 2) and the places of the plants around the home's built footprint (section 3),
 * deterministic from the seed.
 */
namespace VegetationLayout {
    /** The home property that holds the setting: <code>&lt;density&gt; &lt;seed&gt;</code>, with <code> woody</code> after it for trees and bushes (ruling GW-1). */
    export const PROPERTY = "sweethome3djs-ts.vegetation";

    export type Density = "off" | "sparse" | "normal" | "dense";
    export type Kind = "tuft" | "flower" | "bush" | "tree";
    export type Ground = "green" | "bare" | "hard";
    export type Quality = "low" | "medium" | "high";

    /** The setting of a home: the density, the seed (<code>null</code>: none yet) and whether trees and bushes are generated too (ruling GW-1; off by default). */
    export interface Setting {
        density: Density;
        seed: number | null;
        woody: boolean;
    }

    /** One plant to draw, on the flat ground (plan centimetres; the plan's y is the scene's z). */
    export interface Placement {
        kind: Kind;
        x: number;
        y: number;
        /** The height in cm. */
        height: number;
        /** The turn in radians. */
        angle: number;
        /** 0 to 1: the choice of a model (a tree is a conifer below {@link CONIFER_BELOW}). */
        variant: number;
        /** 0 to 1: the brightness, {@link VegetationModels.tintOf}. */
        tint: number;
        /** The hash of the nearest patch node for a flower (its colour, section 4.1), 0 for the other kinds. */
        patch: number;
        /**
         * For a tree: its clearance, the largest crown radius (cm) it could have at this spot and height with both the margin rule (twice its height and the crown from the
         * nearest built point) and the solstice noon shadows' rule still passing (ruling GL-1); at least {@link TREE_CROWN} x its height. 0 for the other kinds.
         */
        room: number;
    }

    /**
     * What the layout reads of a home: its built polygons, its ground, the direction of its equator (a unit vector of the plan) and the shadows of the noon sun at the
     * solstices that put it on the equator's side (<code>[dx, dy, length]</code>: the unit direction of the shadow in the plan and its length per cm of height,
     * 1 / tan(elevation); section 3.5, ruling FW-4).
     */
    export interface Input {
        built: number[][][];
        ground: Ground;
        equator: number[];
        noonShadows: number[][];
    }

    /** The numbers of a kind (section 3.2). */
    export interface KindInfo {
        /** The side of the cell of the kind's world grid (cm). */
        cell: number;
        /** The probability that a candidate is kept, at normal density. */
        probability: number;
        /** The distance to keep from every built polygon (cm); a tree's is twice its height plus its widest crown (0 here, the rule is in {@link plan}). */
        margin: number;
        /** The greatest distance to B (cm). */
        extent: number;
        minHeight: number;
        maxHeight: number;
        caps: Record<Quality, number>;
    }

    export const KINDS: Record<Kind, KindInfo> = {
        tuft: {cell: 50, probability: 0.6, margin: 25, extent: 1800, minHeight: 12, maxHeight: 28, caps: {low: 1500, medium: 3000, high: 12000}},
        flower: {cell: 120, probability: 0.8, margin: 50, extent: 1800, minHeight: 20, maxHeight: 40, caps: {low: 150, medium: 500, high: 1200}},
        bush: {cell: 300, probability: 0.35, margin: 150, extent: 1400, minHeight: 60, maxHeight: 160, caps: {low: 30, medium: 60, high: 120}},
        tree: {cell: 700, probability: 0.6, margin: 0, extent: 1400, minHeight: 400, maxHeight: 650, caps: {low: 8, medium: 16, high: 30}}
    };
    /** The factor of the probabilities and of the caps. */
    export const DENSITY: Record<Density, number> = {off: 0, sparse: 0.5, normal: 1, dense: 1.5};
    /** The width (cm) over which tufts and flowers thin out at the end of their extent. */
    export const FADE = 500;
    /** The side of the patch grid (cm). */
    export const PATCH_CELL = 600;
    /** The patch value above which flowers grow. */
    export const PATCH_THRESHOLD = 0.6;
    /** A tree whose variant is below this is a conifer. */
    export const CONIFER_BELOW = 0.3;
    /** The width (cm) of the jitter of the order the plants of a kind are kept in. */
    export const ORDER_JITTER = 300;
    /** The side of the cells of the spatial index of the built polygons (cm). */
    export const INDEX_CELL = 500;

    const KIND_NUMBER: Record<Kind, number> = {tuft: 0, flower: 1, bush: 2, tree: 3};
    const KIND_ORDER: Kind[] = ["tuft", "flower", "bush", "tree"];
    /** The kind number of the patch grid. */
    const PATCH_KIND = 4;
    const MAX_SEED = 2147483647;
    /** The distance (cm) from a built polygon within which a bush keeps out of the equator quarter too (a bush's shadow at winter noon, ruling V17). */
    const BUSH_QUARTER_DISTANCE = 600;
    /**
     * The crown radius the layout keeps a tree's place for, as a share of its height (the made-in-code trees reach 0.32 to 0.36): a tree is placed where this crown passes
     * both rules; a wider crown (an asset model) is drawn only where the tree's {@link Placement.room} allows it (ruling GL-1, which replaced FW-3's cut-off).
     */
    export const TREE_CROWN = 0.45;
    /** The widest crown of a bush, as a share of its height: the radius of the made-in-code bush (VegetationModels.HALF_WIDTH). */
    export const BUSH_CROWN = 0.6;
    /** The margin of a tree, per cm of its height: twice its height and its widest crown beyond (ruling FW-3). */
    const TREE_MARGIN_FACTOR = 2 + TREE_CROWN;
    /** The widest margin of a tree: that of the greatest height. */
    const TREE_MARGIN = TREE_MARGIN_FACTOR * KINDS.tree.maxHeight;
    /**
     * The noons of the solstices the shadows are computed at (ruling FW-4): 12:00 UTC of 21 June and 21 December 2026, seen from the longitude 0 (the noon sun's
     * elevation depends on the latitude alone; the year only fixes the dates).
     */
    const SOLSTICE_NOONS = [Date.UTC(2026, 5, 21, 12), Date.UTC(2026, 11, 21, 12)];
    /** The minutes before and after 12:00 UTC the solar noon is looked for in. */
    const NOON_SEARCH = 30;
    /** The cosine of the half angle of the equator quarter. */
    const QUARTER_COSINE = Math.SQRT1_2;
    const SETTING = /^(off|sparse|normal|dense) ([1-9][0-9]*)( woody)?$/;

    /** Reads the setting of a home; a missing or bad value is off with no seed. */
    export function read(home: Home): Setting {
        const value = home.getProperty(PROPERTY);
        const match = value == null ? null : SETTING.exec(value);
        if (match != null && Number(match[2]) <= MAX_SEED) {
            return {density: match[1] as Density, seed: Number(match[2]), woody: match[3] !== undefined};
        }
        return {density: "off", seed: null, woody: false};
    }

    /** Returns the text of a setting (<code>"normal 42"</code>, <code>"normal 42 woody"</code>), or <code>null</code> when it has no seed. */
    export function format(setting: Setting): string | null {
        return setting.seed == null ? null : setting.density + " " + setting.seed + (setting.woody ? " woody" : "");
    }

    /** Writes the setting in the home. This does not mark the home modified: the caller decides. */
    export function write(home: Home, setting: Setting): void {
        home.setProperty(PROPERTY, format(setting));
    }

    /** Returns a seed from 1 to 2147483646 out of <code>random</code> (a number from 0 up to, not including, 1). */
    export function newSeed(random: () => number): number {
        return 1 + Math.floor(random() * 2147483646);
    }

    /** Murmur3's final mix. */
    function fmix32(value: number): number {
        let h = value | 0;
        h ^= h >>> 16;
        h = Math.imul(h, 0x85EBCA6B);
        h ^= h >>> 13;
        h = Math.imul(h, 0xC2B2AE35);
        h ^= h >>> 16;
        return h | 0;
    }

    /** Returns the number of the seed, kind, index n and cell (i, j), from 0 up to, not including, 1 (section 3.3). */
    export function hash(seed: number, kind: number, n: number, i: number, j: number): number {
        let h = seed | 0;
        h = fmix32(h ^ Math.imul(kind, 0x9E3779B1));
        h = fmix32(h ^ Math.imul(n, 0x9E3779B1));
        h = fmix32(h ^ Math.imul(i, 0x9E3779B1));
        h = fmix32(h ^ Math.imul(j, 0x9E3779B1));
        return (h >>> 0) / 4294967296;
    }

    /** The patch value at a node of the patch grid. */
    function nodeValue(seed: number, i: number, j: number): number {
        return hash(seed, PATCH_KIND, 0, i, j);
    }

    /** Returns the patch value at the plan point (x, y): value noise on the {@link PATCH_CELL} grid, bilinear with the smoothstep weight. */
    export function patchValue(seed: number, x: number, y: number): number {
        const gx = x / PATCH_CELL;
        const gy = y / PATCH_CELL;
        const i = Math.floor(gx);
        const j = Math.floor(gy);
        const tx = gx - i;
        const ty = gy - j;
        const sx = tx * tx * (3 - 2 * tx);
        const sy = ty * ty * (3 - 2 * ty);
        const bottom = nodeValue(seed, i, j) * (1 - sx) + nodeValue(seed, i + 1, j) * sx;
        const top = nodeValue(seed, i, j + 1) * (1 - sx) + nodeValue(seed, i + 1, j + 1) * sx;
        return bottom * (1 - sy) + top * sy;
    }

    /** The catalogue ids of the ground textures that are grass. */
    const GREEN_TEXTURES = ["polyhaven#leafy_grass", "eTeks#grass"];

    /** Returns what the plants do on the ground of the home (section 3.4). */
    export function groundOf(environment: HomeEnvironment): Ground {
        const texture = environment.getGroundTexture();
        if (texture != null) {
            const id = texture.getCatalogId();
            if (id != null && GREEN_TEXTURES.indexOf(id) >= 0) {
                return "green";
            }
            return id === "polyhaven#dry_ground_01" ? "bare" : "hard";
        }
        const color = environment.getGroundColor();
        const red = (color >>> 16) & 0xFF;
        const green = (color >>> 8) & 0xFF;
        const blue = color & 0xFF;
        return green > red && green > blue ? "green" : "bare";
    }

    /**
     * Returns the shadows of the noon sun at the solstices (section 3.5, ruling FW-4), each <code>[dx, dy, length]</code>: the unit direction of the shadow in the plan,
     * away from the sun, and its length per cm of height, 1 / tan(elevation). The sun is that of {@link Compass} at <code>compass</code>'s latitude, seen from the longitude 0 in
     * UTC at the solar noons of the days of {@link SOLSTICE_NOONS}, turned by its north direction as {@link Astronomy.direction} turns it. Only a sun on the side of the equator (<code>equator</code>,
     * {@link equatorOf}) counts: both solstices beyond the tropics, the one whose noon sun is on that side within them; a sun under the horizon or at the zenith
     * casts none.
     */
    export function noonShadowsOf(compass: Compass, equator: number[]): number[][] {
        const place = new Compass(0, 0, 100);
        place.setLatitude(compass.getLatitude());
        place.setLongitude(0);
        place.setTimeZone("UTC");
        const shadows: number[][] = [];
        for (const day of SOLSTICE_NOONS) {
            // the solar noon: the minute of the highest sun within half an hour of 12:00 UTC (the equation of time is under 2 minutes at the solstices)
            let noon = day;
            for (let minute = -NOON_SEARCH; minute <= NOON_SEARCH; minute++) {
                if (place.getSunElevation(day + minute * 60000) > place.getSunElevation(noon)) {
                    noon = day + minute * 60000;
                }
            }
            const elevation = place.getSunElevation(noon);
            // Java's azimuth is NaN where acos leaves its domain (the sun at the zenith): the horizontal part is NaN then, and no comparison with it holds
            const direction = Astronomy.direction(elevation, place.getSunAzimuth(noon), compass.getNorthDirection());
            const horizontal = Math.sqrt(direction[0] * direction[0] + direction[2] * direction[2]);
            if (elevation > 0 && horizontal > 1e-6 && direction[0] * equator[0] + direction[2] * equator[1] > 0) {
                shadows.push([-direction[0] / horizontal, -direction[2] / horizontal, horizontal / direction[1]]);
            }
        }
        return shadows;
    }

    /** Returns the direction of the equator in the plan, a unit vector: (-sin n, cos n), opposite below the equator (section 3.5). */
    export function equatorOf(compass: Compass): number[] {
        const north = compass.getNorthDirection();
        const sign = compass.getLatitude() < 0 ? -1 : 1;
        return [-Math.sin(north) * sign, Math.cos(north) * sign];
    }

    /** The side of a cell of the grid on which the walls are drawn to find what they enclose (cm); a coarser one when the home is wider ({@link ENCLOSED_MAX_CELLS}). */
    export const ENCLOSED_CELL = 25;
    /** The gap (cm) added to a cell's half diagonal: walls that do not quite meet, up to twice this and more, still enclose. */
    export const ENCLOSED_GAP = 10;
    /** The most cells along a side of the grid. */
    export const ENCLOSED_MAX_CELLS = 256;

    /**
     * Returns the area the walls enclose as rectangles (ruling T1-B, section 3.1): the walls are drawn on a grid over their bounds (a cell is a wall's when its centre is
     * within its half diagonal and {@link ENCLOSED_GAP} of a wall), the outside is flooded from the border, and every cell the flood did not reach and that is no wall's
     * is enclosed, one rectangle for each run of such cells in a row, with the wall's cells that touch an enclosed one (ruling T1-G). A courtyard open on a side wider than the gap is not enclosed.
     */
    export function enclosedOf(walls: number[][][]): number[][][] {
        if (walls.length === 0) {
            return [];
        }
        const box = boxOf(walls);
        const cell = Math.max(ENCLOSED_CELL, Math.max(box.maxX - box.minX, box.maxY - box.minY) / (ENCLOSED_MAX_CELLS - 2));
        const radius = cell * Math.SQRT1_2 + ENCLOSED_GAP;
        // a border all round, wider than the walls' reach, so that the flood goes round them
        const pad = Math.ceil(radius / cell) + 1;
        const left = box.minX - pad * cell;
        const top = box.minY - pad * cell;
        const columns = Math.ceil((box.maxX - box.minX) / cell) + 2 * pad;
        const rows = Math.ceil((box.maxY - box.minY) / cell) + 2 * pad;
        const wall: boolean[] = [];
        for (let k = 0; k < columns * rows; k++) {
            wall.push(false);
        }
        for (const polygon of walls) {
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            for (const point of polygon) {
                minX = Math.min(minX, point[0]);
                minY = Math.min(minY, point[1]);
                maxX = Math.max(maxX, point[0]);
                maxY = Math.max(maxY, point[1]);
            }
            const lastColumn = Math.min(columns - 1, Math.floor((maxX + radius - left) / cell));
            const lastRow = Math.min(rows - 1, Math.floor((maxY + radius - top) / cell));
            for (let column = Math.max(0, Math.floor((minX - radius - left) / cell)); column <= lastColumn; column++) {
                for (let row = Math.max(0, Math.floor((minY - radius - top) / cell)); row <= lastRow; row++) {
                    const gap = clearance(left + (column + 0.5) * cell, top + (row + 0.5) * cell, [polygon]);
                    if (gap <= radius) {
                        wall[row * columns + column] = true;
                    }
                }
            }
        }
        const outside: boolean[] = wall.slice();
        const pending: number[] = [];
        const reach = (column: number, row: number): void => {
            if (column >= 0 && column < columns && row >= 0 && row < rows && !outside[row * columns + column]) {
                outside[row * columns + column] = true;
                pending.push(row * columns + column);
            }
        };
        reach(0, 0);
        while (pending.length > 0) {
            const at = pending.pop() as number;
            const column = at % columns;
            const row = (at - column) / columns;
            reach(column - 1, row);
            reach(column + 1, row);
            reach(column, row - 1);
            reach(column, row + 1);
        }
        // a wall's cell next to an enclosed one is built too (ruling T1-G): the strip between a wall's face and the first enclosed cell, which a plant's margin alone
        // does not cover when the cells are coarse
        const touches = (column: number, row: number): boolean => {
            for (let dc = -1; dc <= 1; dc++) {
                for (let dr = -1; dr <= 1; dr++) {
                    const c = column + dc;
                    const r = row + dr;
                    if (c >= 0 && c < columns && r >= 0 && r < rows && !outside[r * columns + c]) {
                        return true;
                    }
                }
            }
            return false;
        };
        const rectangles: number[][][] = [];
        for (let row = 0; row < rows; row++) {
            let start = -1;
            for (let column = 0; column <= columns; column++) {
                const enclosed = column < columns && (!outside[row * columns + column] || (wall[row * columns + column] && touches(column, row)));
                if (enclosed && start < 0) {
                    start = column;
                } else if (!enclosed && start >= 0) {
                    rectangles.push(rect(left + start * cell, top + row * cell, left + column * cell, top + (row + 1) * cell));
                    start = -1;
                }
            }
        }
        return rectangles;
    }

    /** Returns the corners of a rectangle. */
    function rect(x0: number, y0: number, x1: number, y1: number): number[][] {
        return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    }

    /** Returns what the layout reads of a home: every wall, room and piece of furniture of every level, shown or hidden, then the area the walls enclose (section 3.1). */
    export function inputOf(home: Home): Input {
        const built: number[][][] = [];
        const walls: number[][][] = [];
        for (const wall of home.getWalls()) {
            walls.push(wall.getPoints());
            built.push(wall.getPoints());
        }
        for (const room of home.getRooms()) {
            built.push(room.getPoints());
        }
        for (const piece of home.getFurniture()) {
            built.push(piece.getPoints());
        }
        // what the walls enclose is built too (ruling T1-B), whether or not a room was drawn there
        for (const area of enclosedOf(walls)) {
            built.push(area);
        }
        const equator = equatorOf(home.getCompass());
        return {built: built, ground: groundOf(home.getEnvironment()), equator: equator, noonShadows: noonShadowsOf(home.getCompass(), equator)};
    }

    /** The rectangle of the built points: B. */
    interface Box {
        minX: number;
        minY: number;
        maxX: number;
        maxY: number;
    }

    function boxOf(built: number[][][]): Box {
        const box: Box = {minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity};
        for (const polygon of built) {
            for (const point of polygon) {
                box.minX = Math.min(box.minX, point[0]);
                box.minY = Math.min(box.minY, point[1]);
                box.maxX = Math.max(box.maxX, point[0]);
                box.maxY = Math.max(box.maxY, point[1]);
            }
        }
        // no point: B is the point (0, 0)
        return box.minX === Infinity ? {minX: 0, minY: 0, maxX: 0, maxY: 0} : box;
    }

    /** The built polygons of a kind by index cell: each polygon's box widened by the widest distance the kind asks of it. */
    class Index {
        private readonly cells: Record<string, number[][][]> = {};

        public constructor(built: number[][][], widen: number) {
            for (const polygon of built) {
                let minX = Infinity;
                let minY = Infinity;
                let maxX = -Infinity;
                let maxY = -Infinity;
                for (const point of polygon) {
                    minX = Math.min(minX, point[0]);
                    minY = Math.min(minY, point[1]);
                    maxX = Math.max(maxX, point[0]);
                    maxY = Math.max(maxY, point[1]);
                }
                const lastI = Math.floor((maxX + widen) / INDEX_CELL);
                const lastJ = Math.floor((maxY + widen) / INDEX_CELL);
                for (let i = Math.floor((minX - widen) / INDEX_CELL); i <= lastI; i++) {
                    for (let j = Math.floor((minY - widen) / INDEX_CELL); j <= lastJ; j++) {
                        const key = i + "," + j;
                        const list = this.cells[key];
                        if (list === undefined) {
                            this.cells[key] = [polygon];
                        } else {
                            list.push(polygon);
                        }
                    }
                }
            }
        }

        /** Returns the polygons whose widened box meets the cell of the point (x, y). */
        public near(x: number, y: number): number[][][] {
            const list = this.cells[Math.floor(x / INDEX_CELL) + "," + Math.floor(y / INDEX_CELL)];
            return list === undefined ? [] : list;
        }
    }

    /** Tells whether the point is inside the polygon (even-odd rule). */
    function inside(x: number, y: number, polygon: number[][]): boolean {
        let result = false;
        for (let a = 0, b = polygon.length - 1; a < polygon.length; b = a++) {
            const ay = polygon[a][1];
            const by = polygon[b][1];
            if ((ay > y) !== (by > y) && x < (polygon[b][0] - polygon[a][0]) * (y - ay) / (by - ay) + polygon[a][0]) {
                result = !result;
            }
        }
        return result;
    }

    /** Returns the distance from the point to the segment from (ax, ay) to (bx, by). */
    function segmentDistance(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
        const dx = bx - ax;
        const dy = by - ay;
        const length2 = dx * dx + dy * dy;
        const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length2));
        return Math.sqrt(Math.pow(x - (ax + t * dx), 2) + Math.pow(y - (ay + t * dy), 2));
    }

    /**
     * Returns the distance from the point to the nearest of the polygons, <code>-1</code> when it is inside one, <code>Infinity</code> when there is none. The distance to
     * the edges of a polygon of one point is the distance to that point.
     */
    function clearance(x: number, y: number, polygons: number[][][]): number {
        return nearestOf(x, y, polygons)[0];
    }

    /**
     * Returns <code>[distance, px, py]</code>: the distance from the point to the nearest of the polygons and that nearest point of their edges; <code>-1</code> (and the
     * point itself) when it is inside one, <code>Infinity</code> (and the point itself) when there is none.
     */
    function nearestOf(x: number, y: number, polygons: number[][][]): number[] {
        let nearest = [Infinity, x, y];
        for (const polygon of polygons) {
            if (inside(x, y, polygon)) {
                return [-1, x, y];
            }
            for (let a = 0, b = polygon.length - 1; a < polygon.length; b = a++) {
                const ax = polygon[a][0];
                const ay = polygon[a][1];
                const distance = segmentDistance(x, y, ax, ay, polygon[b][0], polygon[b][1]);
                if (distance < nearest[0]) {
                    const dx = polygon[b][0] - ax;
                    const dy = polygon[b][1] - ay;
                    const length2 = dx * dx + dy * dy;
                    const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length2));
                    nearest = [distance, ax + t * dx, ay + t * dy];
                }
            }
        }
        return nearest;
    }

    /** Tells whether the segments from (ax, ay) to (bx, by) and from (cx, cy) to (dx, dy) cross (a touch at an end does not count; the distance tells it). */
    function crosses(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): boolean {
        const d1 = (dx - cx) * (ay - cy) - (dy - cy) * (ax - cx);
        const d2 = (dx - cx) * (by - cy) - (dy - cy) * (bx - cx);
        const d3 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        const d4 = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax);
        return d1 * d2 < 0 && d3 * d4 < 0;
    }

    /**
     * Returns how wide a crown the shadow of a plant at (x, y) can have without reaching a polygon: the shadow is cast along <code>shadow</code> (<code>[dx, dy, length]</code>,
     * {@link noonShadowsOf}) over <code>length x height</code> from the foot, and it reaches a polygon when it ends inside one or crosses an edge (<code>-1</code>: no crown
     * passes), else when the crown is wider than the nearest distance between the shadow's segment and an edge (section 3.5, ruling FW-4). The result is at most
     * <code>limit</code>, which spares the polygons whose box is out of its reach; <code>boxes</code> holds each polygon's box.
     */
    function shadeReach(x: number, y: number, height: number, shadow: number[], polygons: number[][][], boxes: number[][], limit: number): number {
        const endX = x + shadow[0] * shadow[2] * height;
        const endY = y + shadow[1] * shadow[2] * height;
        const minX = Math.min(x, endX) - limit;
        const minY = Math.min(y, endY) - limit;
        const maxX = Math.max(x, endX) + limit;
        const maxY = Math.max(y, endY) + limit;
        let reach = limit;
        for (let k = 0; k < polygons.length; k++) {
            const box = boxes[k];
            if (box[0] > maxX || box[1] > maxY || box[2] < minX || box[3] < minY) {
                continue;
            }
            const polygon = polygons[k];
            if (inside(endX, endY, polygon)) {
                return -1;
            }
            for (let a = 0, b = polygon.length - 1; a < polygon.length; b = a++) {
                const ax = polygon[a][0];
                const ay = polygon[a][1];
                const bx = polygon[b][0];
                const by = polygon[b][1];
                if (crosses(x, y, endX, endY, ax, ay, bx, by)) {
                    return -1;
                }
                reach = Math.min(reach, segmentDistance(ax, ay, x, y, endX, endY), segmentDistance(bx, by, x, y, endX, endY), segmentDistance(x, y, ax, ay, bx, by),
                    segmentDistance(endX, endY, ax, ay, bx, by));
            }
        }
        return reach;
    }

    /** Tells whether the shadow of a plant at (x, y), its crown of radius <code>crown</code> included, reaches one of the polygons (see {@link shadeReach}). */
    function shades(x: number, y: number, height: number, crown: number, shadow: number[], polygons: number[][][], boxes: number[][]): boolean {
        return shadeReach(x, y, height, shadow, polygons, boxes, crown) < crown;
    }

    /**
     * Returns the clearance of a tree of <code>height</code> at (x, y): the largest crown radius for which the margin rule (twice the height and the crown from the nearest
     * built point, <code>gap</code> away) and every noon shadow's rule pass; the rules of {@link plantsOf}, which keeps a tree only where {@link TREE_CROWN} x height fits.
     */
    function roomOf(x: number, y: number, height: number, gap: number, input: Input, boxes: number[][]): number {
        let room = gap - 2 * height;
        for (const shadow of input.noonShadows) {
            room = Math.min(room, shadeReach(x, y, height, shadow, input.built, boxes, room));
        }
        return room;
    }

    /** Returns the clearance ({@link Placement.room}) of a tree of <code>height</code> at (x, y) of the home's <code>input</code>, negative (at least <code>-1</code>) when no crown fits there, inside a built polygon included; the layout places no tree where it is below {@link TREE_CROWN} x <code>height</code>. */
    export function treeRoom(input: Input, x: number, y: number, height: number): number {
        const gap = nearestOf(x, y, input.built)[0];
        return gap < 0 ? -1 : Math.max(-1, roomOf(x, y, height, gap, input, boxesOf(input.built)));
    }

    /** Returns the box <code>[minX, minY, maxX, maxY]</code> of each polygon. */
    function boxesOf(polygons: number[][][]): number[][] {
        return polygons.map((polygon: number[][]): number[] => {
            const box = [Infinity, Infinity, -Infinity, -Infinity];
            for (const point of polygon) {
                box[0] = Math.min(box[0], point[0]);
                box[1] = Math.min(box[1], point[1]);
                box[2] = Math.max(box[2], point[0]);
                box[3] = Math.max(box[3], point[1]);
            }
            return box;
        });
    }

    /** A plant kept, with what orders it. */
    interface Kept {
        placement: Placement;
        key: number;
    }

    /**
     * Returns the plants of a kind. A tree, and a bush within {@link BUSH_QUARTER_DISTANCE} of a built polygon, keeps out of the equator quarter seen from the nearest
     * built point (from the centre of B when there is none) and out of the places whose noon shadow at a solstice, its crown included, reaches a built polygon
     * (section 3.5, ruling FW-4). <code>boxes</code> holds the box of each built polygon.
     */
    function plantsOf(kind: Kind, input: Input, box: Box, boxes: number[][], seed: number, factor: number, cap: number): Placement[] {
        const info = KINDS[kind];
        const number = KIND_NUMBER[kind];
        const index = new Index(input.built, kind === "tree" ? TREE_MARGIN : kind === "bush" ? BUSH_QUARTER_DISTANCE : info.margin);
        const probability = Math.min(1, info.probability * factor);
        const centerX = (box.minX + box.maxX) / 2;
        const centerY = (box.minY + box.maxY) / 2;
        const fadeFrom = info.extent - FADE;
        const kept: Kept[] = [];
        const lastI = Math.floor((box.maxX + info.extent) / info.cell);
        const lastJ = Math.floor((box.maxY + info.extent) / info.cell);
        for (let i = Math.floor((box.minX - info.extent) / info.cell); i <= lastI; i++) {
            for (let j = Math.floor((box.minY - info.extent) / info.cell); j <= lastJ; j++) {
                const x = (i + hash(seed, number, 0, i, j)) * info.cell;
                const y = (j + hash(seed, number, 1, i, j)) * info.cell;
                const dx = Math.max(box.minX - x, 0, x - box.maxX);
                const dy = Math.max(box.minY - y, 0, y - box.maxY);
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance > info.extent) {
                    continue;
                }
                let chance = probability;
                if (kind === "flower") {
                    chance = patchValue(seed, x, y) > PATCH_THRESHOLD ? chance : 0;
                }
                if (distance > fadeFrom && (kind === "tuft" || kind === "flower")) {
                    chance *= (info.extent - distance) / FADE;
                }
                if (!(hash(seed, number, 2, i, j) < chance)) {
                    continue;
                }
                const height = info.minHeight + hash(seed, number, 3, i, j) * (info.maxHeight - info.minHeight);
                // a tree keeps twice its height from the house here; its crown's share of the margin is part of its clearance, below
                const margin = kind === "tree" ? 2 * height : info.margin;
                const gap = clearance(x, y, index.near(x, y));
                if (gap < 0 || gap < margin) {
                    continue;
                }
                let room = 0;
                if (kind === "tree" || (kind === "bush" && gap < BUSH_QUARTER_DISTANCE)) {
                    // a tree may stand farther than the index reaches: its nearest built point is looked for among all of them
                    const nearest = nearestOf(x, y, kind === "tree" ? input.built : index.near(x, y));
                    const fromX = nearest[0] === Infinity ? centerX : nearest[1];
                    const fromY = nearest[0] === Infinity ? centerY : nearest[2];
                    if (inQuarter(x - fromX, y - fromY, input.equator)) {
                        continue;
                    }
                    if (kind === "tree") {
                        // the clearance counts from the true nearest distance (the index reaches the margin only)
                        room = roomOf(x, y, height, nearest[0], input, boxes);
                        if (room < TREE_CROWN * height) {
                            continue;
                        }
                    } else if (input.noonShadows.some((shadow: number[]): boolean => shades(x, y, height, BUSH_CROWN * height, shadow, input.built, boxes))) {
                        continue;
                    }
                }
                kept.push({
                    placement: {
                        kind: kind, x: x, y: y, height: height, angle: hash(seed, number, 4, i, j) * 2 * Math.PI, variant: hash(seed, number, 5, i, j),
                        tint: hash(seed, number, 6, i, j),
                        patch: kind === "flower" ? hash(seed, PATCH_KIND, 1, Math.round(x / PATCH_CELL), Math.round(y / PATCH_CELL)) : 0, room: room
                    },
                    key: distance + ORDER_JITTER * (hash(seed, number, 7, i, j) - 0.5)
                });
            }
        }
        kept.sort((a: Kept, b: Kept): number => a.key - b.key);
        return kept.slice(0, cap).map((one: Kept): Placement => one.placement);
    }

    /** Tells whether the direction (dx, dy) is within 45 degrees of the equator's. */
    function inQuarter(dx: number, dy: number, equator: number[]): boolean {
        const length = Math.sqrt(dx * dx + dy * dy);
        // a point at the centre: 0 / 0 is NaN, which is in no quarter
        return (dx * equator[0] + dy * equator[1]) / length >= QUARTER_COSINE;
    }

    /**
     * Returns the plants around a home, by kind (tufts, flowers, bushes, trees), each nearest to the house first, the first of the quality's cap (section 3.3).
     * Bushes also keep out of the equator quarter within 600 cm of a built polygon (ruling V17); trees, and those bushes, out of the noon shadows' reach (ruling FW-4).
     * Without <code>woody</code> there are no bushes and no trees (ruling GW-1); the tufts and the flowers are the same either way.
     */
    export function plan(input: Input, seed: number, density: Density, quality: Quality, woody: boolean): Placement[] {
        const factor = DENSITY[density];
        if (factor === 0 || input.ground === "hard") {
            return [];
        }
        const box = boxOf(input.built);
        const boxes = boxesOf(input.built);
        const result: Placement[] = [];
        for (const kind of KIND_ORDER) {
            if (input.ground === "bare" && (kind === "tuft" || kind === "flower")) {
                continue;
            }
            if (!woody && (kind === "bush" || kind === "tree")) {
                continue;
            }
            for (const placement of plantsOf(kind, input, box, boxes, seed, factor, Math.floor(KINDS[kind].caps[quality] * factor))) {
                result.push(placement);
            }
        }
        return result;
    }
}
