/*
 * VegetationModels.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the plants made in code (the vegetation design, docs/superpowers/specs/2026-12-22-vegetation-design.md,
 * section 4.1). Each geometry is made once, at unit height, the same for every home: no seed and no random number, only a fixed internal hash.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/** The geometries of the generated plants: unit height, base at the origin, vertex colours in linear RGB. */
namespace VegetationModels {
    export type Name = "tuft" | "flowerStems" | "flowerHeads" | "bush" | "broadleaf" | "conifer";

    /** The triangles of each geometry. */
    export const TRIANGLES: Record<Name, number> = {tuft: 35, flowerStems: 15, flowerHeads: 25, bush: 320, broadleaf: 334, conifer: 78};
    /** The half-width of each geometry that stands as a caster, at unit height: no point of it is farther from the axis (ruling V10: the fit of the sun's shadow reads it). */
    export const HALF_WIDTH: Record<"bush" | "broadleaf" | "conifer", number> = {bush: 0.6, broadleaf: 0.36, conifer: 0.32};
    /** The colours (sRGB) of the flower heads, by the patch node's hash. */
    export const HEAD_COLORS: number[] = [0xF5F1E6, 0xF2C94C, 0xA77BD8, 0xD9534F];

    /** The seed of the fixed hash of the shapes. */
    const SHAPE_SEED = 20261222;

    /** Returns the brightness factor of a tint (0 to 1): 0.85 to 1.15. */
    export function tintOf(tint: number): number {
        return 0.85 + 0.3 * tint;
    }

    /** The geometry under construction: one entry per vertex, three triangles' worth at a time. */
    class Builder {
        public readonly positions: number[] = [];
        public readonly normals: number[] = [];
        public readonly colors: number[] = [];

        /** Adds a triangle with its vertices' normals and linear colours. */
        public triangle(points: number[][], normals: number[][], colors: number[][]): void {
            for (let v = 0; v < 3; v++) {
                this.positions.push(points[v][0], points[v][1], points[v][2]);
                this.normals.push(normals[v][0], normals[v][1], normals[v][2]);
                this.colors.push(colors[v][0], colors[v][1], colors[v][2]);
            }
        }

        /** Adds a blade's triangle with its grass normal ({@link grassNormal}). */
        public flat(points: number[][], colors: number[][]): void {
            const normal = grassNormal(points);
            this.triangle(points, [normal, normal, normal], colors);
        }

        /** Scales the geometry so that its highest point is at y = 1 and no point is farther than <code>halfWidth</code> from the axis. */
        public fit(halfWidth: number): void {
            let top = 0;
            let wide = 0;
            for (let p = 0; p < this.positions.length; p += 3) {
                top = Math.max(top, this.positions[p + 1]);
                wide = Math.max(wide, Math.sqrt(this.positions[p] * this.positions[p] + this.positions[p + 2] * this.positions[p + 2]));
            }
            const across = wide > halfWidth ? halfWidth / wide : 1;
            for (let p = 0; p < this.positions.length; p += 3) {
                this.positions[p] *= across;
                this.positions[p + 1] /= top;
                this.positions[p + 2] *= across;
            }
        }

        public build(): ThreeTypes.BufferGeometry {
            const geometry = new Three.BufferGeometry();
            geometry.setAttribute("position", new Three.BufferAttribute(new Float32Array(this.positions), 3));
            geometry.setAttribute("normal", new Three.BufferAttribute(new Float32Array(this.normals), 3));
            geometry.setAttribute("color", new Three.BufferAttribute(new Float32Array(this.colors), 3));
            return geometry;
        }
    }

    function normalize(v: number[]): number[] {
        const length = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
        return [v[0] / length, v[1] / length, v[2] / length];
    }

    /**
     * Returns the normal of a blade or a stem triangle: normalize(face normal + 2 x up), so that thin grass is lit like the ground under it rather than black when the sun
     * is behind it.
     */
    function grassNormal(p: number[][]): number[] {
        const a = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]];
        const b = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]];
        const normal = normalize([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]);
        return normalize([normal[0], normal[1] + 2, normal[2]]);
    }

    /** The fixed hash of the shapes: a number from 0 up to 1 for a shape, an index and a vertex. */
    function shape(shapeNumber: number, n: number, i: number): number {
        return VegetationLayout.hash(SHAPE_SEED, shapeNumber, n, i, 0);
    }

    /** Returns the linear colour between two sRGB colours at <code>t</code> (0 to 1), interpolated in linear RGB, times <code>factor</code>, clamped. */
    function mix(from: number, to: number, t: number, factor: number = 1): number[] {
        const a = SkyModel.linearColor(from);
        const b = SkyModel.linearColor(to);
        return [0, 1, 2].map((c: number): number => Math.max(0, Math.min(1, (a[c] + (b[c] - a[c]) * t) * factor)));
    }

    const TUFT_BASE = 0x2E4A1B;
    const TUFT_TIP = 0x86A84E;

    /** A blade: a base of 0.08, three segments (two quads and a tip) leaning out. */
    function blade(builder: Builder, centerX: number, centerZ: number, turn: number, height: number, lean: number, width: number, from: number, to: number): void {
        const outX = Math.cos(turn);
        const outZ = Math.sin(turn);
        // the sides of the blade are perpendicular to the way it leans
        const sideX = -outZ;
        const sideZ = outX;
        const levels = [0, 1 / 3, 2 / 3, 1];
        const halves = [width / 2, width * 0.375, width * 0.2, 0];
        const point = (level: number, side: number): number[] => {
            const t = levels[level];
            const reach = Math.sin(lean) * t * height;
            return [centerX + outX * reach + sideX * side * halves[level], Math.cos(lean) * t * height, centerZ + outZ * reach + sideZ * side * halves[level]];
        };
        const color = (level: number): number[] => mix(from, to, levels[level]);
        for (let level = 0; level < 2; level++) {
            const a = point(level, -1);
            const b = point(level, 1);
            const c = point(level + 1, 1);
            const d = point(level + 1, -1);
            builder.flat([a, c, b], [color(level), color(level + 1), color(level)]);
            builder.flat([a, d, c], [color(level), color(level + 1), color(level + 1)]);
        }
        builder.flat([point(2, -1), point(3, 0), point(2, 1)], [color(2), color(3), color(2)]);
    }

    function makeTuft(): ThreeTypes.BufferGeometry {
        const builder = new Builder();
        for (let k = 0; k < 7; k++) {
            const turn = (k + shape(0, 0, k) * 0.6) * 2 * Math.PI / 7;
            const lean = (15 + 20 * shape(0, 1, k)) * Math.PI / 180;
            const height = 0.7 + 0.3 * shape(0, 2, k);
            blade(builder, Math.cos(turn) * 0.04, Math.sin(turn) * 0.04, turn, height, lean, 0.08, TUFT_BASE, TUFT_TIP);
        }
        builder.fit(0.35);
        return builder.build();
    }

    /** The stems of the flowers: their foot, lean and height (the heads sit on their tops). */
    const STEMS = [
        {x: 0, z: 0, turn: 0.4, lean: 0.12, height: 1},
        {x: 0.05, z: 0.03, turn: 1.9, lean: 0.2, height: 0.78},
        {x: -0.04, z: 0.05, turn: 3.4, lean: 0.16, height: 0.9},
        {x: -0.05, z: -0.04, turn: 4.4, lean: 0.24, height: 0.65},
        {x: 0.04, z: -0.05, turn: 5.5, lean: 0.1, height: 0.72}
    ];
    const STEM_COLOR = 0x3C5A24;

    /** Returns the top of a stem. */
    function stemTop(stem: typeof STEMS[0]): number[] {
        return [stem.x + Math.cos(stem.turn) * Math.sin(stem.lean) * stem.height, stem.height, stem.z + Math.sin(stem.turn) * Math.sin(stem.lean) * stem.height];
    }

    function makeStems(): ThreeTypes.BufferGeometry {
        const builder = new Builder();
        const color = SkyModel.linearColor(STEM_COLOR);
        for (const stem of STEMS) {
            const sideX = -Math.sin(stem.turn);
            const sideZ = Math.cos(stem.turn);
            const top = stemTop(stem);
            const a = [stem.x - sideX * 0.015, 0, stem.z - sideZ * 0.015];
            const b = [stem.x + sideX * 0.015, 0, stem.z + sideZ * 0.015];
            const c = [top[0] + sideX * 0.008, top[1] * 0.97, top[2] + sideZ * 0.008];
            const d = [top[0] - sideX * 0.008, top[1] * 0.97, top[2] - sideZ * 0.008];
            builder.flat([a, c, b], [color, color, color]);
            builder.flat([a, d, c], [color, color, color]);
            builder.flat([d, top, c], [color, color, color]);
        }
        return builder.build();
    }

    function makeHeads(): ThreeTypes.BufferGeometry {
        const builder = new Builder();
        const white = [1, 1, 1];
        const up = [0, 1, 0];
        for (const stem of STEMS) {
            const top = stemTop(stem);
            for (let k = 0; k < 5; k++) {
                const a = k * 2 * Math.PI / 5;
                const b = (k + 1) * 2 * Math.PI / 5;
                builder.triangle([top, [top[0] + Math.cos(b) * 0.04, top[1] - 0.012, top[2] + Math.sin(b) * 0.04], [top[0] + Math.cos(a) * 0.04, top[1] - 0.012, top[2] + Math.sin(a) * 0.04]],
                    [up, up, up], [white, white, white]);
            }
        }
        return builder.build();
    }

    /** An icosphere of unit radius: its vertices and triangles, each triangle once subdivided <code>times</code> times. */
    function icosphere(times: number): {vertices: number[][]; faces: number[][]} {
        const t = (1 + Math.sqrt(5)) / 2;
        const vertices = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(normalize);
        let faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
            [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
        for (let s = 0; s < times; s++) {
            const middles: Record<string, number> = {};
            const middle = (a: number, b: number): number => {
                const key = Math.min(a, b) + "," + Math.max(a, b);
                if (middles[key] === undefined) {
                    middles[key] = vertices.length;
                    vertices.push(normalize([vertices[a][0] + vertices[b][0], vertices[a][1] + vertices[b][1], vertices[a][2] + vertices[b][2]]));
                }
                return middles[key];
            };
            const next: number[][] = [];
            for (const face of faces) {
                const ab = middle(face[0], face[1]);
                const bc = middle(face[1], face[2]);
                const ca = middle(face[2], face[0]);
                next.push([face[0], ab, ca], [face[1], bc, ab], [face[2], ca, bc], [ab, bc, ca]);
            }
            faces = next;
        }
        return {vertices: vertices, faces: faces};
    }

    /** Adds a blob: an icosphere of the radius at the centre, each vertex's radius moved by +- <code>jitter</code> by the fixed hash; <code>color</code> gives a vertex's colour from its height. */
    function blob(builder: Builder, times: number, center: number[], radius: number, jitter: number, shapeNumber: number, color: (height: number, noise: number) => number[], flatBase: boolean): void {
        const sphere = icosphere(times);
        const points = sphere.vertices.map((v: number[], i: number): number[] => {
            const r = radius * (1 + jitter * (2 * shape(shapeNumber, 0, i) - 1));
            const y = center[1] + v[1] * r;
            return [center[0] + v[0] * r, flatBase ? Math.max(0, y) : y, center[2] + v[2] * r];
        });
        const colors = points.map((p: number[], i: number): number[] => color(p[1], shape(shapeNumber, 1, i)));
        for (const face of sphere.faces) {
            builder.triangle([points[face[0]], points[face[1]], points[face[2]]], [sphere.vertices[face[0]], sphere.vertices[face[1]], sphere.vertices[face[2]]],
                [colors[face[0]], colors[face[1]], colors[face[2]]]);
        }
    }

    function makeBush(): ThreeTypes.BufferGeometry {
        const builder = new Builder();
        // centred at 0.3: the lower part is cut flat at y = 0 (fit then scales to height 1 and half-width 0.6)
        blob(builder, 2, [0, 0.3, 0], 0.7, 0.15, 3, (height: number, noise: number): number[] => mix(0x355626, 0x6A8A3C, Math.min(1, height / 1.0), 1 + 0.16 * (noise - 0.5)), true);
        builder.fit(HALF_WIDTH.bush);
        return builder.build();
    }

    /** Adds a tube, or a cone when <code>r1</code> is 0, of the given sides (no caps) from y0 to y1 around the axis. */
    function tube(builder: Builder, sides: number, y0: number, y1: number, r0: number, r1: number, from: number, to: number): void {
        const bottom = mix(from, to, 0);
        const top = mix(from, to, 1);
        for (let k = 0; k < sides; k++) {
            const a = k * 2 * Math.PI / sides;
            const b = (k + 1) * 2 * Math.PI / sides;
            const p0 = [Math.cos(a) * r0, y0, Math.sin(a) * r0];
            const p1 = [Math.cos(b) * r0, y0, Math.sin(b) * r0];
            const q0 = [Math.cos(a) * r1, y1, Math.sin(a) * r1];
            const q1 = [Math.cos(b) * r1, y1, Math.sin(b) * r1];
            const n0 = normalize([Math.cos(a), 0, Math.sin(a)]);
            const n1 = normalize([Math.cos(b), 0, Math.sin(b)]);
            builder.triangle([p0, q1, p1], [n0, n1, n1], [bottom, top, bottom]);
            if (r1 > 0) {
                builder.triangle([p0, q0, q1], [n0, n0, n1], [bottom, top, top]);
            }
        }
    }

    function makeBroadleaf(): ThreeTypes.BufferGeometry {
        const builder = new Builder();
        // a trunk of 7 sides, from the ground to 0.45, tapering (no caps)
        tube(builder, 7, 0, 0.45, 0.035, 0.02, 0x5A4633, 0x5A4633);
        const canopy = (height: number, noise: number): number[] => mix(0x3F5F2A, 0x77964A, Math.max(0, Math.min(1, (height - 0.4) / 0.6)), 1 + 0.1 * (noise - 0.5));
        blob(builder, 1, [0, 0.74, 0], 0.26, 0.12, 4, canopy, false);
        blob(builder, 1, [0.12, 0.62, 0.05], 0.22, 0.12, 5, canopy, false);
        blob(builder, 1, [-0.1, 0.6, 0.08], 0.2, 0.12, 6, canopy, false);
        blob(builder, 1, [0.02, 0.64, -0.12], 0.18, 0.12, 7, canopy, false);
        builder.fit(HALF_WIDTH.broadleaf);
        return builder.build();
    }

    function makeConifer(): ThreeTypes.BufferGeometry {
        const builder = new Builder();
        tube(builder, 7, 0, 0.2, 0.03, 0.03, 0x5A4633, 0x5A4633);
        const bases = [0.12, 0.38, 0.6, 0.78];
        const heights = [0.4, 0.38, 0.34, 0.22];
        const radii = [0.32, 0.26, 0.19, 0.12];
        for (let c = 0; c < 4; c++) {
            const bottomColor = mix(0x24402A, 0x3F6A3E, bases[c]);
            const topColor = mix(0x24402A, 0x3F6A3E, bases[c] + heights[c]);
            tube(builder, 8, bases[c], bases[c] + heights[c], radii[c], 0, 0x24402A, 0x3F6A3E);
            // the base disc, facing down
            const down = [0, -1, 0];
            for (let k = 0; k < 8; k++) {
                const a = k * 2 * Math.PI / 8;
                const b = (k + 1) * 2 * Math.PI / 8;
                builder.triangle([[0, bases[c], 0], [Math.cos(a) * radii[c], bases[c], Math.sin(a) * radii[c]], [Math.cos(b) * radii[c], bases[c], Math.sin(b) * radii[c]]],
                    [down, down, down], [topColor, bottomColor, bottomColor]);
            }
        }
        builder.fit(HALF_WIDTH.conifer);
        return builder.build();
    }

    const MAKERS: Record<Name, () => ThreeTypes.BufferGeometry> = {
        tuft: makeTuft, flowerStems: makeStems, flowerHeads: makeHeads, bush: makeBush, broadleaf: makeBroadleaf, conifer: makeConifer
    };
    const NAMES: Name[] = ["tuft", "flowerStems", "flowerHeads", "bush", "broadleaf", "conifer"];
    let kept: Partial<Record<Name, ThreeTypes.BufferGeometry>> = {};

    /** Returns the geometry of a plant, made the first time it is asked for and kept: the same object each time, until {@link dispose}. */
    export function geometry(name: Name): ThreeTypes.BufferGeometry {
        let made = kept[name];
        if (made === undefined) {
            made = MAKERS[name]();
            kept[name] = made;
        }
        return made;
    }

    /** Frees the kept geometries (the tests, and the last view closed); the next {@link geometry} makes them again. */
    export function dispose(): void {
        for (const name of NAMES) {
            const made = kept[name];
            if (made !== undefined) {
                made.dispose();
            }
        }
        kept = {};
    }
}
