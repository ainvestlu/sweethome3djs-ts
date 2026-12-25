/*
 * ShadowRegion.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the part of the sun's shadow map that a change of the scene reached, drawn again alone (the speed bench of the lighting
 * plan's Task 6, fix round 1: an edit at Medium drew the whole map of the 300-wall home again, 7 000 meshes; the lighting design,
 * docs/superpowers/specs/2026-12-21-lighting-design.md, section 11).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * What one light's shadow map holds and what the next drawing of it needs: the casters drawn last time (each with what its depth in the map depends on), and, when
 * the light, its map and its shadow camera are the same, the rectangle of the map that the casters added, removed or changed since cover, before and after. Only that
 * rectangle is cleared (the map's scissor), and only the casters that reach it are drawn (a layer of their own, which the shadow camera alone sees): the map gets the
 * same pixels as a drawing of all of it, since a depth map keeps the nearest depth of every caster whatever their order. When no caster changed, the map is not drawn.
 */
class ShadowRegion {
    /** The casters drawn at the last drawing of the map, by mesh id; <code>null</code> before the first one or after {@link ShadowRegion#forget}. */
    private casters: Record<number, ShadowRegion.Caster> | null = null;
    /** The light's shadow matrix (world to map coordinates) at the last drawing. */
    private matrix: number[] = [];
    private width = 0;
    private height = 0;
    /** The map drawn last time; <code>null</code> when Three.js made it at that drawing. */
    private map: ThreeTypes.WebGLRenderTarget | null = null;
    /** The meshes given the layer of the casters drawn by the last drawing of a part. */
    private flagged: (ThreeTypes.Mesh | ThreeTypes.LineSegments)[] = [];
    private parts = 0;

    /**
     * Forgets what the map holds (its graphics context was lost, or the lighting let go of its scene): the next drawing draws all of it; the meshes of the last
     * drawing of a part lose their layer, and none is kept (a closed home's view is kept by the page, and its lighting with it).
     */
    public forget(): void {
        this.casters = null;
        this.map = null;
        for (const mesh of this.flagged) {
            mesh.layers.disable(ShadowRegion.LAYER);
        }
        this.flagged = [];
    }

    /** Returns the number of drawings of a part of the map (a test reading, through <code>HomeLighting.getShadowParts</code>). */
    public getParts(): number {
        return this.parts;
    }

    /**
     * Prepares the drawing of the shadow map of <code>light</code> that the next frame does, the scene's casters being among <code>meshes</code>, and returns what it
     * draws: <code>"none"</code>, nothing (no caster changed since the last drawing); <code>"part"</code>, a rectangle of the map and the casters that reach it;
     * <code>"all"</code>, all of it (the first drawing, a drawing that did not happen, another map, a light or a shadow camera moved, or a change over half the map).
     */
    public prepare(light: ThreeTypes.DirectionalLight, meshes: Record<number, ThreeTypes.Mesh | ThreeTypes.LineSegments>): ShadowRegion.Kind {
        const shadow = light.shadow;
        // what the last drawing of a part set is put back first
        for (const mesh of this.flagged) {
            mesh.layers.disable(ShadowRegion.LAYER);
        }
        this.flagged = [];
        // the meshes of the levels the view hides are on a layer of their own, which only the sun's shadow camera draws (the main camera never does)
        shadow.camera.layers.set(0);
        shadow.camera.layers.enable(ShadowRegion.SHADOW_ONLY_LAYER);
        const map = shadow.map instanceof Three.WebGLRenderTarget ? shadow.map : null;
        if (map != null) {
            map.scissorTest = false;
        }
        // Three.js draws a map whose light asks it, and then no longer asks it: a drawing asked and not done leaves the map as it was before it
        const drawn = !shadow.needsUpdate;
        shadow.autoUpdate = false;
        shadow.updateMatrices(light);
        const matrix = shadow.matrix.elements.slice(0);
        const width = shadow.mapSize.x;
        const height = shadow.mapSize.y;
        const previous = this.casters;
        const casters: Record<number, ShadowRegion.Caster> = {};
        for (const key of Object.keys(meshes)) {
            const mesh = meshes[+key];
            if (mesh.castShadow && ShadowRegion.shown(mesh)) {
                const old = previous != null ? previous[mesh.id] : undefined;
                casters[mesh.id] = ShadowRegion.casterOf(mesh, old, matrix, width, height);
            }
        }
        const same = previous != null && drawn && map != null && (this.map === map || this.map == null) && width === this.width && height === this.height
            && ShadowRegion.equal(matrix, this.matrix);
        this.casters = casters;
        this.matrix = matrix;
        this.width = width;
        this.height = height;
        this.map = map;
        let kind: ShadowRegion.Kind = "all";
        if (same && previous != null && map != null) {
            const dirty = ShadowRegion.changed(previous, casters);
            const x0 = Math.max(0, dirty[0]);
            const y0 = Math.max(0, dirty[1]);
            const x1 = Math.min(width, dirty[2]);
            const y1 = Math.min(height, dirty[3]);
            if (x1 <= x0 || y1 <= y0) {
                kind = "none";
            } else if ((x1 - x0) * (y1 - y0) <= width * height * ShadowRegion.PART_AREA) {
                kind = "part";
                this.draw(map, shadow.camera, casters, [x0, y0, x1, y1]);
            }
        }
        shadow.needsUpdate = kind !== "none";
        return kind;
    }

    /** Draws the rectangle <code>[x0, y0, x1, y1]</code> of the map alone, with the casters that reach it. */
    private draw(map: ThreeTypes.WebGLRenderTarget, camera: ThreeTypes.Object3D, casters: Record<number, ShadowRegion.Caster>, rect: number[]): void {
        for (const key of Object.keys(casters)) {
            const caster = casters[+key];
            if (ShadowRegion.overlap(caster.rect, rect)) {
                caster.mesh.layers.enable(ShadowRegion.LAYER);
                this.flagged.push(caster.mesh);
            }
        }
        camera.layers.set(ShadowRegion.LAYER);
        map.scissor.set(rect[0], rect[1], rect[2] - rect[0], rect[3] - rect[1]);
        map.scissorTest = true;
        this.parts++;
    }

    /** Returns true when <code>object</code> and every object above it are visible: Three.js draws it in the map then. */
    private static shown(object: ThreeTypes.Object3D): boolean {
        let current: ThreeTypes.Object3D | null = object;
        while (current != null) {
            if (!current.visible) {
                return false;
            }
            current = current.parent;
        }
        return true;
    }

    /**
     * Returns the caster <code>mesh</code> is now: what its depth in the map depends on (its geometry's positions, texture coordinates, index and draw range, its
     * material and the textures with which a cutout casts, its world matrix) and the rectangle of the map it may cover. The bounds of its positions are those of
     * <code>old</code> when the positions are the same array, unchanged.
     */
    private static casterOf(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments, old: ShadowRegion.Caster | undefined, matrix: number[], width: number,
            height: number): ShadowRegion.Caster {
        const geometry = mesh.geometry;
        const position = geometry.getAttribute("position");
        const uv = geometry.getAttribute("uv");
        const positions = position instanceof Three.BufferAttribute ? position : null;
        const uvs = uv instanceof Three.BufferAttribute ? uv : null;
        const material = mesh.material;
        const textured = material instanceof Three.MeshStandardMaterial || material instanceof Three.MeshPhongMaterial || material instanceof Three.MeshLambertMaterial
            || material instanceof Three.MeshBasicMaterial ? material : null;
        const colorMap = textured != null ? textured.map : null;
        const alphaMap = textured != null ? textured.alphaMap : null;
        const caster: ShadowRegion.Caster = {
            mesh: mesh,
            position: position,
            positions: positions != null ? positions.array : null,
            positionsVersion: positions != null ? positions.version : -1,
            uv: uv,
            uvs: uvs != null ? uvs.array : null,
            uvsVersion: uvs != null ? uvs.version : -1,
            index: geometry.index,
            start: geometry.drawRange.start,
            count: geometry.drawRange.count,
            material: material,
            materialVersion: material.version,
            side: material.side,
            shadowSide: material.shadowSide,
            alphaTest: material.alphaTest,
            materialVisible: material.visible,
            wireframe: textured != null && textured.wireframe,
            colorMap: colorMap,
            colorMapVersion: colorMap != null ? colorMap.version : -1,
            alphaMap: alphaMap,
            alphaMapVersion: alphaMap != null ? alphaMap.version : -1,
            matrix: mesh.matrixWorld.elements.slice(0),
            bounds: null,
            rect: null
        };
        if (positions != null) {
            caster.bounds = old !== undefined && old.positions === caster.positions && old.positionsVersion === caster.positionsVersion
                ? old.bounds : ShadowRegion.boundsOf(positions.array);
            caster.rect = ShadowRegion.rectOf(caster, matrix, width, height);
        }
        return caster;
    }

    /** Returns the bounds <code>[minX, minY, minZ, maxX, maxY, maxZ]</code> of the points of <code>array</code> (x, y, z each), or <code>null</code> for none. */
    private static boundsOf(array: ArrayLike<number>): number[] | null {
        if (array.length < 3) {
            return null;
        }
        const bounds = [array[0], array[1], array[2], array[0], array[1], array[2]];
        for (let i = 3; i + 2 < array.length; i += 3) {
            for (let k = 0; k < 3; k++) {
                const value = array[i + k];
                bounds[k] = Math.min(bounds[k], value);
                bounds[k + 3] = Math.max(bounds[k + 3], value);
            }
        }
        return bounds;
    }

    /**
     * Returns the rectangle <code>[x0, y0, x1, y1]</code> of the map (pixels, from its bottom left corner, as the scissor counts them) that the caster's box (the bounds
     * of its points) covers, with a margin of {@link ShadowRegion.MARGIN} pixels; <code>null</code>: a caster that draws nothing. The shadow matrix of a directional
     * light maps the world to the map's coordinates from 0 to 1 without perspective, so the map's u (and v) of a point of the caster is affine in its local point:
     * u = a . p + b, with a the row of u times the caster's world matrix. Over the box of centre c and half sizes h it spans a . c + b +- the sum of |a_i| h_i, exactly,
     * whatever the world matrix: turned, scaled unevenly, or both, which shears (a node turned inside a piece resized without its proportions; fix round 2 of the
     * lighting plan's Task 6, re-review I-1: the sphere around the box times the matrix's longest column missed the corners of a sheared one).
     */
    private static rectOf(caster: ShadowRegion.Caster, matrix: number[], width: number, height: number): number[] | null {
        const bounds = caster.bounds;
        if (bounds == null) {
            return null;
        }
        const center = [(bounds[0] + bounds[3]) / 2, (bounds[1] + bounds[4]) / 2, (bounds[2] + bounds[5]) / 2];
        const half = [(bounds[3] - bounds[0]) / 2, (bounds[4] - bounds[1]) / 2, (bounds[5] - bounds[2]) / 2];
        const u = ShadowRegion.span(matrix, 0, caster.matrix, center, half);
        const v = ShadowRegion.span(matrix, 1, caster.matrix, center, half);
        return [Math.floor(u[0] * width) - ShadowRegion.MARGIN, Math.floor(v[0] * height) - ShadowRegion.MARGIN,
            Math.ceil(u[1] * width) + ShadowRegion.MARGIN, Math.ceil(v[1] * height) + ShadowRegion.MARGIN];
    }

    /**
     * Returns the least and the greatest value of the row <code>row</code> of the shadow matrix <code>shadow</code> (column-major) over the box of centre
     * <code>center</code> and half sizes <code>half</code> of a caster whose world matrix is <code>world</code> (column-major).
     */
    private static span(shadow: number[], row: number, world: number[], center: number[], half: number[]): number[] {
        // the row of the shadow matrix times the world matrix: the coefficients of the local x, y and z, and the constant
        const coefficients = [0, 0, 0, 0];
        for (let column = 0; column < 4; column++) {
            for (let k = 0; k < 3; k++) {
                coefficients[column] += shadow[row + 4 * k] * world[k + 4 * column];
            }
        }
        coefficients[3] += shadow[row + 12];
        let middle = coefficients[3];
        let extent = 0;
        for (let k = 0; k < 3; k++) {
            middle += coefficients[k] * center[k];
            extent += Math.abs(coefficients[k]) * half[k];
        }
        return [middle - extent, middle + extent];
    }

    /**
     * Returns the rectangle that the casters changed between <code>previous</code> and <code>casters</code> cover, before and after: a caster of the same mesh that
     * changed, a caster gone and one come. A caster gone and one come that draw the same (a shape made again from equal points, with the same material and world
     * matrix, as a wall's neighbours are when the wall changes) cancel out. An empty rectangle when nothing changed.
     */
    private static changed(previous: Record<number, ShadowRegion.Caster>, casters: Record<number, ShadowRegion.Caster>): number[] {
        const dirty = [Infinity, Infinity, -Infinity, -Infinity];
        const gone: ShadowRegion.Caster[] = [];
        const come: ShadowRegion.Caster[] = [];
        for (const key of Object.keys(previous)) {
            const before = previous[+key];
            const now = casters[+key];
            if (now === undefined) {
                gone.push(before);
            } else if (!ShadowRegion.same(before, now, false)) {
                ShadowRegion.add(dirty, before.rect);
                ShadowRegion.add(dirty, now.rect);
            }
        }
        for (const key of Object.keys(casters)) {
            if (previous[+key] === undefined) {
                come.push(casters[+key]);
            }
        }
        for (const before of gone) {
            let match = -1;
            for (let i = 0; i < come.length && match < 0; i++) {
                if (ShadowRegion.same(before, come[i], true)) {
                    match = i;
                }
            }
            if (match >= 0) {
                come.splice(match, 1);
            } else {
                ShadowRegion.add(dirty, before.rect);
            }
        }
        for (const now of come) {
            ShadowRegion.add(dirty, now.rect);
        }
        return dirty;
    }

    /** Returns true when the two casters draw the same depths; their positions and texture coordinates compared value by value when <code>content</code>. */
    private static same(a: ShadowRegion.Caster, b: ShadowRegion.Caster, content: boolean): boolean {
        const arrays = content
            ? ShadowRegion.sameData(a.position, a.positions, b.position, b.positions) && ShadowRegion.sameData(a.uv, a.uvs, b.uv, b.uvs)
            : a.position === b.position && a.positions === b.positions && a.positionsVersion === b.positionsVersion && a.uv === b.uv && a.uvs === b.uvs
                && a.uvsVersion === b.uvsVersion;
        return arrays && a.index === b.index && a.start === b.start && a.count === b.count && a.material === b.material && a.materialVersion === b.materialVersion
            && a.side === b.side && a.shadowSide === b.shadowSide && a.alphaTest === b.alphaTest && a.materialVisible === b.materialVisible
            && a.wireframe === b.wireframe && a.colorMap === b.colorMap && a.colorMapVersion === b.colorMapVersion && a.alphaMap === b.alphaMap
            && a.alphaMapVersion === b.alphaMapVersion && ShadowRegion.equal(a.matrix, b.matrix);
    }

    /** Returns true when two attributes hold the same numbers (both of Three.js's plain kind) or are the same attribute (any other, or none). */
    private static sameData(a: unknown, aNumbers: ArrayLike<number> | null, b: unknown, bNumbers: ArrayLike<number> | null): boolean {
        return aNumbers != null && bNumbers != null ? ShadowRegion.equal(aNumbers, bNumbers) : a === b;
    }

    /** Returns true when <code>a</code> and <code>b</code> hold the same numbers. */
    private static equal(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
        if (a.length !== b.length) {
            return false;
        }
        for (let i = 0; i < a.length; i++) {
            if (a[i] !== b[i]) {
                return false;
            }
        }
        return true;
    }

    /** Widens <code>dirty</code> to <code>rect</code>; a caster without a rectangle widens it to everything. */
    private static add(dirty: number[], rect: number[] | null): void {
        const added = rect != null ? rect : [-Infinity, -Infinity, Infinity, Infinity];
        dirty[0] = Math.min(dirty[0], added[0]);
        dirty[1] = Math.min(dirty[1], added[1]);
        dirty[2] = Math.max(dirty[2], added[2]);
        dirty[3] = Math.max(dirty[3], added[3]);
    }

    /** Returns true when the caster's rectangle meets <code>rect</code>; a caster without one is drawn. */
    private static overlap(caster: number[] | null, rect: number[]): boolean {
        return caster == null || (caster[0] < rect[2] && caster[2] > rect[0] && caster[1] < rect[3] && caster[3] > rect[1]);
    }
}

namespace ShadowRegion {
    /** The layer of the meshes of the levels the view hides: they leave layer 0, so the view's camera never draws them, and the sun's shadow camera enables this one. */
    export const SHADOW_ONLY_LAYER = 30;
    /** The layer of the casters a drawing of a part draws: the shadow camera sees it alone then; the view's camera sees layer 0, which every mesh keeps. */
    export const LAYER = 31;
    /** The pixels added around a caster's rectangle. */
    export const MARGIN = 2;
    /** The share of the map above which a change draws all of it. */
    export const PART_AREA = 0.5;

    /** What a drawing of the map does. */
    export type Kind = "none" | "part" | "all";

    /** A caster drawn in the map: what its depth there depends on, the bounds of its positions and its rectangle of the map. */
    export interface Caster {
        mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments;
        /** The geometry's position attribute; its numbers when it is a plain one ({@link ShadowRegion.Caster#bounds} are theirs), else <code>null</code>. */
        position: unknown;
        positions: ArrayLike<number> | null;
        positionsVersion: number;
        uv: unknown;
        uvs: ArrayLike<number> | null;
        uvsVersion: number;
        index: ThreeTypes.BufferAttribute | null;
        start: number;
        count: number;
        material: ThreeTypes.Material;
        materialVersion: number;
        side: ThreeTypes.Side;
        shadowSide: ThreeTypes.Side | null;
        alphaTest: number;
        materialVisible: boolean;
        wireframe: boolean;
        colorMap: ThreeTypes.Texture | null;
        colorMapVersion: number;
        alphaMap: ThreeTypes.Texture | null;
        alphaMapVersion: number;
        matrix: number[];
        bounds: number[] | null;
        rect: number[] | null;
    }
}
