/*
 * HomeVegetation.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the plants the 3D view draws around a home (the vegetation design,
 * docs/superpowers/specs/2026-12-22-vegetation-design.md, sections 4.1 and 5; the controller's rulings V7 to V11, V19 and V21 of the vegetation plan).
 */

/**
 * The generated vegetation of one home's 3D view: the plants {@link VegetationLayout.plan} places, drawn as one <code>InstancedMesh</code> for each geometry of
 * {@link VegetationModels} under one group, lit and shadowed as the rest of the view (the outdoor patch of {@link ThreeMaterials#outdoor}), never picked (the pick draws
 * only the scene's own meshes). It is a decoration of the view, not furniture. The layout is computed again when the home's setting or the quality changes, at the next
 * frame, and, after a change of the footprint, the ground or the compass, at most every {@link HomeVegetation.THROTTLE} ms and once that long after the last change; the
 * meshes are made again only when the placements differ.
 */
class HomeVegetation {
    /** The group of the plants, added to the view's scene by {@link HomeLighting#configure}. */
    public readonly group: ThreeTypes.Group = new Three.Group();
    private readonly home: Home;
    /** The catalogue the models of the asset folder will be found in (it has no reader yet). */
    private readonly furnitureCatalog: FurnitureCatalog | null;
    private materials: ThreeMaterials | null = null;
    private repaint: () => void = (): void => {};
    private sides: {double: ThreeTypes.MeshStandardMaterial; front: ThreeTypes.MeshStandardMaterial} | null = null;
    /** The meshes drawn, each with whether it casts (the bushes and the trees). */
    private meshes: {mesh: ThreeTypes.InstancedMesh; caster: boolean}[] = [];
    /** The placements drawn. */
    private placements: VegetationLayout.Placement[] = [];
    private bounds: number[] | null = null;
    private counts: Record<VegetationLayout.Kind, number> = {tuft: 0, flower: 0, bush: 0, tree: 0};
    /** The setting and the quality of the last layout. */
    private key = "";
    /** A change of the footprint, the ground or the compass waits for a layout. */
    private dirty = false;
    /** The materials changed: the meshes are made again whatever the placements. */
    private forced = false;
    private layoutAt = -Infinity;
    private layoutMs = 0;
    private layouts = 0;
    private rebuilds = 0;
    private timer: number | null = null;
    private disposed = false;
    private readonly settingListener = (): void => {
        this.repaint();
    };
    /** A change of what the layout reads: the footprint's walls, rooms and pieces, the ground, the compass. */
    private readonly touched = (): void => {
        this.footprintChanged();
        this.repaint();
    };
    private readonly wallsListener = (ev: CollectionEvent<Wall>): void => {
        this.listenTo(ev.getItem(), ev.getType() === CollectionEvent.Type.ADD);
        this.touched();
    };
    private readonly roomsListener = (ev: CollectionEvent<Room>): void => {
        this.listenTo(ev.getItem(), ev.getType() === CollectionEvent.Type.ADD);
        this.touched();
    };
    private readonly furnitureListener = (ev: CollectionEvent<HomePieceOfFurniture>): void => {
        this.listenToPiece(ev.getItem(), ev.getType() === CollectionEvent.Type.ADD);
        this.touched();
    };

    /** Makes the vegetation of <code>home</code>; <code>furnitureCatalog</code> is the page's furniture catalogue, or <code>null</code>. */
    public constructor(home: Home, furnitureCatalog: FurnitureCatalog | null) {
        HomeVegetation.alive++;
        this.home = home;
        this.furnitureCatalog = furnitureCatalog;
        home.addPropertyChangeListener(VegetationLayout.PROPERTY, this.settingListener);
        for (const property of HomeVegetation.ENVIRONMENT_PROPERTIES) {
            home.getEnvironment().addPropertyChangeListener(property, this.touched);
        }
        for (const property of HomeVegetation.COMPASS_PROPERTIES) {
            home.getCompass().addPropertyChangeListener(property, this.touched);
        }
        home.addWallsListener(this.wallsListener);
        for (const wall of home.getWalls()) {
            this.listenTo(wall, true);
        }
        home.addRoomsListener(this.roomsListener);
        for (const room of home.getRooms()) {
            this.listenTo(room, true);
        }
        home.addFurnitureListener(this.furnitureListener);
        for (const piece of home.getFurniture()) {
            this.listenToPiece(piece, true);
        }
    }

    /** Listens (<code>listen</code>) or no more to every change of <code>item</code>, a wall, a room or a piece. */
    private listenTo(item: Wall | Room | HomePieceOfFurniture, listen: boolean): void {
        if (listen) {
            item.addPropertyChangeListener(this.touched);
        } else {
            item.removePropertyChangeListener(this.touched);
        }
    }

    /** Listens or no more to <code>piece</code> and, for a group, to the pieces it holds. */
    private listenToPiece(piece: HomePieceOfFurniture, listen: boolean): void {
        this.listenTo(piece, listen);
        if (piece instanceof HomeFurnitureGroup) {
            for (const child of piece.getFurniture()) {
                this.listenToPiece(child, listen);
            }
        }
    }

    /**
     * Gives the vegetation the view's <code>materials</code> (the outdoor patch, section 5) and the <code>repaint</code> it asks a frame with. Other materials than before
     * make the meshes again at the next {@link #update}.
     */
    public setMaterials(materials: ThreeMaterials, repaint: () => void): void {
        this.repaint = repaint;
        if (this.materials !== materials) {
            this.clear();
            this.disposeSides();
            this.materials = materials;
            this.forced = true;
        }
    }

    /** Tells that the home's built footprint changed (a mesh added, removed or moved, a level changed): the layout is computed again, at most every {@link HomeVegetation.THROTTLE} ms. */
    public footprintChanged(): void {
        this.dirty = true;
        this.arm();
    }

    /** Asks a frame when the throttle ends, if a layout waits and none is asked. */
    private arm(): void {
        const wait = this.layoutAt + HomeVegetation.THROTTLE - HomeVegetation.now();
        if (this.dirty && this.timer == null && wait > 0) {
            this.timer = HomeVegetation.schedule((): void => {
                this.timer = null;
                this.repaint();
            }, wait);
        }
    }

    /**
     * Before a frame, draws the setting at <code>quality</code>: the layout is computed again after a change of the setting or the quality, or of the footprint, the
     * ground or the compass once the throttle allows, and the meshes made again when the placements differ. Bushes and trees cast and every plant receives when
     * <code>shadows</code>. Returns true when the meshes were made again (the lighting then draws all of the sun's shadow map again).
     */
    public update(quality: VegetationLayout.Quality, shadows: boolean): boolean {
        if (this.materials == null) {
            return false;
        }
        const setting = VegetationLayout.read(this.home);
        const key = setting.density + " " + setting.seed + " " + quality;
        let rebuilt = false;
        if (key !== this.key || this.forced || (this.dirty && this.layoutAt + HomeVegetation.THROTTLE <= HomeVegetation.now())) {
            this.key = key;
            this.dirty = false;
            const started = HomeVegetation.now();
            this.layoutAt = started;
            this.layouts++;
            let placements: VegetationLayout.Placement[] = [];
            if (setting.density !== "off" && setting.seed != null) {
                placements = VegetationLayout.plan(VegetationLayout.inputOf(this.home), setting.seed, setting.density, quality);
            }
            this.layoutMs = HomeVegetation.now() - started;
            if (this.forced || !HomeVegetation.same(placements, this.placements)) {
                this.forced = false;
                this.build(placements);
                this.rebuilds++;
                rebuilt = true;
            }
        } else {
            this.arm();
        }
        for (const entry of this.meshes) {
            entry.mesh.castShadow = shadows && entry.caster;
            entry.mesh.receiveShadow = shadows;
        }
        return rebuilt;
    }

    /** Returns the box <code>[minX, minY, minZ, maxX, maxY, maxZ]</code> (scene centimetres) of the bushes and trees drawn, each at its height and its model's width; <code>null</code> for none. */
    public getCasterBounds(): number[] | null {
        return this.bounds;
    }

    /** Returns what is drawn and how often the layout and the meshes were made (a test reading, through <code>HTMLCanvas3D.getRenderInfo</code>). */
    public getInfo(): HomeVegetation.Info {
        return {tufts: this.counts.tuft, flowers: this.counts.flower, bushes: this.counts.bush, trees: this.counts.tree, models: "procedural", layouts: this.layouts,
            rebuilds: this.rebuilds, layoutMs: this.layoutMs};
    }

    /** Takes <code>placements</code> for the plants drawn: the meshes of the old ones freed, one instanced mesh for each geometry that has instances. */
    private build(placements: VegetationLayout.Placement[]): void {
        this.clear();
        this.placements = placements;
        this.counts = {tuft: 0, flower: 0, bush: 0, tree: 0};
        const byName: Record<VegetationModels.Name, VegetationLayout.Placement[]> = {tuft: [], flowerStems: [], flowerHeads: [], bush: [], broadleaf: [], conifer: []};
        let lower: number[] | null = null;
        let upper: number[] | null = null;
        for (const placement of placements) {
            this.counts[placement.kind]++;
            if (placement.kind === "tuft") {
                byName.tuft.push(placement);
            } else if (placement.kind === "flower") {
                byName.flowerStems.push(placement);
                byName.flowerHeads.push(placement);
            } else {
                const name = placement.kind === "bush" ? "bush" : placement.variant < VegetationLayout.CONIFER_BELOW ? "conifer" : "broadleaf";
                byName[name].push(placement);
                // the box of the caster: its model's width and its height (the fit of the sun's shadow reads it, ruling V10)
                const reach = VegetationModels.HALF_WIDTH[name] * placement.height;
                const low = [placement.x - reach, 0, placement.y - reach];
                const high = [placement.x + reach, placement.height, placement.y + reach];
                lower = lower == null ? low : [Math.min(lower[0], low[0]), 0, Math.min(lower[2], low[2])];
                upper = upper == null ? high : [Math.max(upper[0], high[0]), Math.max(upper[1], high[1]), Math.max(upper[2], high[2])];
            }
        }
        this.bounds = lower != null && upper != null ? [lower[0], lower[1], lower[2], upper[0], upper[1], upper[2]] : null;
        const sides = this.sidesOf();
        const names: VegetationModels.Name[] = ["tuft", "flowerStems", "flowerHeads", "bush", "broadleaf", "conifer"];
        for (const name of names) {
            const list = byName[name];
            if (list.length > 0) {
                const double = name === "tuft" || name === "flowerStems" || name === "flowerHeads";
                const mesh = new Three.InstancedMesh(VegetationModels.geometry(name), double ? sides.double : sides.front, list.length);
                const matrix = new Three.Matrix4();
                const color = new Three.Color();
                list.forEach((placement: VegetationLayout.Placement, i: number): void => {
                    // T(x, 0, y) . Ry(-angle) . S(height): the plan's y is the scene's z
                    const cos = Math.cos(placement.angle) * placement.height;
                    const sin = Math.sin(placement.angle) * placement.height;
                    matrix.set(cos, 0, -sin, placement.x, 0, placement.height, 0, 0, sin, 0, cos, placement.y, 0, 0, 0, 1);
                    mesh.setMatrixAt(i, matrix);
                    if (name === "flowerHeads") {
                        const head = SkyModel.linearColor(VegetationModels.HEAD_COLORS[Math.min(VegetationModels.HEAD_COLORS.length - 1, Math.floor(placement.patch * VegetationModels.HEAD_COLORS.length))]);
                        color.setRGB(head[0], head[1], head[2]);
                    } else {
                        const tint = VegetationModels.tintOf(placement.tint);
                        color.setRGB(tint, tint, tint);
                    }
                    mesh.setColorAt(i, color);
                });
                // the bounding sphere of the instances, or frustum culling would use the geometry's alone (ruling V10)
                mesh.computeBoundingSphere();
                const caster = name === "bush" || name === "broadleaf" || name === "conifer";
                if (caster) {
                    // drawn at every part drawing of the sun's shadow map too (ShadowRegion, section 5)
                    mesh.layers.enable(ShadowRegion.LAYER);
                }
                this.group.add(mesh);
                this.meshes.push({mesh: mesh, caster: caster});
            }
        }
        this.group.updateMatrixWorld(true);
    }

    /** Returns the two materials, made the first time: double-sided for the tufts and the flowers, front-sided for the rest; roughness 0.9, no metal, vertex colours. */
    private sidesOf(): {double: ThreeTypes.MeshStandardMaterial; front: ThreeTypes.MeshStandardMaterial} {
        const materials = this.materials;
        if (this.sides == null && materials != null) {
            const make = (side: ThreeTypes.Side): ThreeTypes.MeshStandardMaterial =>
                materials.outdoor(new Three.MeshStandardMaterial({vertexColors: true, roughness: HomeVegetation.ROUGHNESS, metalness: 0, side: side}));
            this.sides = {double: make(Three.DoubleSide), front: make(Three.FrontSide)};
        }
        return this.sides as {double: ThreeTypes.MeshStandardMaterial; front: ThreeTypes.MeshStandardMaterial};
    }

    /** Takes the meshes out of the group and frees their instance buffers. */
    private clear(): void {
        for (const entry of this.meshes) {
            entry.mesh.removeFromParent();
            entry.mesh.dispose();
        }
        this.meshes = [];
        this.placements = [];
        this.bounds = null;
        this.counts = {tuft: 0, flower: 0, bush: 0, tree: 0};
    }

    private disposeSides(): void {
        if (this.sides != null) {
            this.sides.double.dispose();
            this.sides.front.dispose();
            this.sides = null;
        }
    }

    /** Returns true when the two lists place the same plants, field for field. */
    private static same(a: VegetationLayout.Placement[], b: VegetationLayout.Placement[]): boolean {
        if (a.length !== b.length) {
            return false;
        }
        for (let i = 0; i < a.length; i++) {
            const p = a[i];
            const q = b[i];
            if (p.kind !== q.kind || p.x !== q.x || p.y !== q.y || p.height !== q.height || p.angle !== q.angle || p.variant !== q.variant || p.tint !== q.tint
                || p.patch !== q.patch) {
                return false;
            }
        }
        return true;
    }

    /** Removes every listener this vegetation added to the home, frees the meshes, the materials and, with the last view, the geometries. */
    public dispose(): void {
        if (!this.disposed) {
            this.disposed = true;
            this.home.removePropertyChangeListener(VegetationLayout.PROPERTY, this.settingListener);
            for (const property of HomeVegetation.ENVIRONMENT_PROPERTIES) {
                this.home.getEnvironment().removePropertyChangeListener(property, this.touched);
            }
            for (const property of HomeVegetation.COMPASS_PROPERTIES) {
                this.home.getCompass().removePropertyChangeListener(property, this.touched);
            }
            this.home.removeWallsListener(this.wallsListener);
            for (const wall of this.home.getWalls()) {
                this.listenTo(wall, false);
            }
            this.home.removeRoomsListener(this.roomsListener);
            for (const room of this.home.getRooms()) {
                this.listenTo(room, false);
            }
            this.home.removeFurnitureListener(this.furnitureListener);
            for (const piece of this.home.getFurniture()) {
                this.listenToPiece(piece, false);
            }
            if (this.timer != null) {
                HomeVegetation.cancel(this.timer);
                this.timer = null;
            }
            this.clear();
            this.disposeSides();
            this.group.removeFromParent();
            HomeVegetation.alive--;
            if (HomeVegetation.alive === 0) {
                VegetationModels.dispose();
            }
        }
    }
}

namespace HomeVegetation {
    /** The vegetations alive: the geometries of {@link VegetationModels} are shared and freed with the last one. */
    export let alive = 0;
    /** The time (ms) at least between two layouts after changes of the footprint, the ground or the compass (section 5). */
    export const THROTTLE = 300;
    /** The roughness of the plants (section 5). */
    export const ROUGHNESS = 0.9;
    /** The home environment's properties the layout reads: the ground. */
    export const ENVIRONMENT_PROPERTIES: readonly string[] = ["GROUND_TEXTURE", "GROUND_COLOR"];
    /** The compass's properties the layout reads: the equator's direction. */
    export const COMPASS_PROPERTIES: readonly string[] = ["NORTH_DIRECTION", "LATITUDE"];

    /** What is drawn and how often (section 5, <code>HTMLCanvas3D.getRenderInfo</code>). */
    export interface Info {
        tufts: number;
        flowers: number;
        bushes: number;
        trees: number;
        models: "procedural" | "assets";
        /** The layouts computed, the meshes made, and the milliseconds the last layout took. */
        layouts: number;
        rebuilds: number;
        layoutMs: number;
    }

    /** The clock and the timers of the throttle: seams for the tests. */
    export let now = (): number => Date.now();
    export let schedule = (callback: () => void, delay: number): number => setTimeout(callback, delay);
    export let cancel = (handle: number): void => clearTimeout(handle);
}
