/*
 * HomeVegetation.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the plants the 3D view draws around a home (the vegetation design,
 * docs/superpowers/specs/2026-12-22-vegetation-design.md, sections 4.1 and 5; the controller's rulings V7 to V11, V19 and V21 of the vegetation plan).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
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
    /** The catalogue the models of the Poly Haven catalogue are found in (section 4.2). */
    private readonly furnitureCatalog: FurnitureCatalog | null;
    /** The trees and bushes of the catalogue the Poly Haven rules keep; <code>null</code> when the catalogue changed since they were read. */
    private assetPieces: {trees: CatalogPieceOfFurniture[]; bushes: CatalogPieceOfFurniture[]} | null = null;
    /** The models asked for, by catalogue id: the one of a materials' lifetime. */
    private assetModels: Record<string, HomeVegetation.AssetModel> = {};
    /** The ids of the models each kind draws with now (empty: the kind is made in code). */
    private used: {trees: string[]; bushes: string[]} = {trees: [], bushes: []};
    private usedKey = "";
    private usesAssets = false;
    private materials: ThreeMaterials | null = null;
    private repaint: () => void = (): void => {};
    private sides: {double: ThreeTypes.MeshStandardMaterial; front: ThreeTypes.MeshStandardMaterial} | null = null;
    /**
     * The meshes drawn, each with whether it casts (the bushes and the trees) and, for a model of the Poly Haven catalogue, the mesh of the model's own scene it follows, the
     * material of that mesh its own material is a clone of, and whether the clone is a cut-out (the vegetation fix wave, ruling FW-1).
     */
    private meshes: HomeVegetation.Drawn[] = [];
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
    /** A change of the furniture catalogue: its pieces are read again at the next frame. */
    private readonly catalogListener = (): void => {
        this.assetPieces = null;
        this.repaint();
    };

    /** Makes the vegetation of <code>home</code>; <code>furnitureCatalog</code> is the page's furniture catalogue, or <code>null</code>. */
    public constructor(home: Home, furnitureCatalog: FurnitureCatalog | null) {
        HomeVegetation.alive++;
        this.home = home;
        this.furnitureCatalog = furnitureCatalog;
        if (furnitureCatalog != null) {
            furnitureCatalog.addFurnitureListener(this.catalogListener);
        }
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
            this.disposeAssets();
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
        const key = VegetationLayout.format(setting) + " " + quality;
        // a grass-only garden asks for no tree or bush model (ruling GW-1)
        this.used = this.assetsToUse(quality === "high" && setting.density !== "off" && setting.seed != null && setting.woody);
        const usedKey = this.used.trees.join(",") + "|" + this.used.bushes.join(",");
        if (usedKey !== this.usedKey) {
            this.usedKey = usedKey;
            this.forced = true;
        }
        let rebuilt = false;
        if (key !== this.key || this.forced || (this.dirty && this.layoutAt + HomeVegetation.THROTTLE <= HomeVegetation.now())) {
            this.key = key;
            this.dirty = false;
            const started = HomeVegetation.now();
            this.layoutAt = started;
            this.layouts++;
            let placements: VegetationLayout.Placement[] = [];
            if (setting.density !== "off" && setting.seed != null) {
                placements = VegetationLayout.plan(VegetationLayout.inputOf(this.home), setting.seed, setting.density, quality, setting.woody);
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
            const source = entry.source;
            if (source != null) {
                // a model of the Poly Haven catalogue follows its source mesh: a texture loaded later swaps the pooled material (a new clone is made of it), and the materials say
                // whether the mesh casts; a cut-out casts too, as ThreeMaterials' cut-outs do
                entry.mesh.geometry = source.geometry;
                HomeVegetation.follow(entry, source);
            }
            entry.mesh.castShadow = shadows && (source != null ? source.castShadow || entry.cutout : entry.caster);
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
        return {tufts: this.counts.tuft, flowers: this.counts.flower, bushes: this.counts.bush, trees: this.counts.tree, models: this.usesAssets ? "assets" : "procedural", layouts: this.layouts,
            rebuilds: this.rebuilds, layoutMs: this.layoutMs};
    }

    /** Takes <code>placements</code> for the plants drawn: the meshes of the old ones freed, one instanced mesh for each geometry that has instances. */
    private build(placements: VegetationLayout.Placement[]): void {
        this.clear();
        this.placements = placements;
        this.counts = {tuft: 0, flower: 0, bush: 0, tree: 0};
        const byName: Record<VegetationModels.Name, VegetationLayout.Placement[]> = {tuft: [], flowerStems: [], flowerHeads: [], bush: [], broadleaf: [], conifer: []};
        const byModel: Record<string, VegetationLayout.Placement[]> = {};
        let lower: number[] | null = null;
        let upper: number[] | null = null;
        this.usesAssets = this.used.trees.length > 0 || this.used.bushes.length > 0;
        for (const placement of placements) {
            this.counts[placement.kind]++;
            if (placement.kind === "tuft") {
                byName.tuft.push(placement);
            } else if (placement.kind === "flower") {
                byName.flowerStems.push(placement);
                byName.flowerHeads.push(placement);
            } else {
                let reach: number;
                let id: string | null = null;
                if (placement.kind === "bush") {
                    const ids = this.used.bushes;
                    id = ids.length > 0 ? ids[Math.min(ids.length - 1, Math.floor(placement.variant * ids.length))] : null;
                } else {
                    // a tree takes a model whose crown fits its clearance, chosen by its variant among those that do (ruling GL-1); none fits: made in code
                    id = HomeVegetation.treeModel(this.used.trees.map((one: string): {id: string; crown: number} => ({id: one, crown: this.assetModels[one].crown})), placement);
                }
                if (id != null) {
                    (byModel[id] = byModel[id] !== undefined ? byModel[id] : []).push(placement);
                    reach = this.assetModels[id].reach * placement.height;
                } else {
                    const name = placement.kind === "bush" ? "bush" : placement.variant < VegetationLayout.CONIFER_BELOW ? "conifer" : "broadleaf";
                    byName[name].push(placement);
                    reach = VegetationModels.HALF_WIDTH[name] * placement.height;
                }
                // the box of the caster: its model's width and its height (the fit of the sun's shadow reads it, ruling V10)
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
                this.meshes.push({mesh: mesh, caster: caster, source: null, drawn: null, cutout: false});
            }
        }
        for (const id of Object.keys(byModel)) {
            this.buildModel(this.assetModels[id], byModel[id]);
        }
        this.group.updateMatrixWorld(true);
    }

    /** Makes one instanced mesh for each mesh of <code>model</code> (a model of the Poly Haven catalogue), its instances the <code>list</code> of placements that chose it (section 4.2). */
    private buildModel(model: HomeVegetation.AssetModel, list: VegetationLayout.Placement[]): void {
        const place = new Three.Matrix4();
        const matrix = new Three.Matrix4();
        for (const part of model.parts) {
            const entry: HomeVegetation.Drawn = {mesh: new Three.InstancedMesh(part.source.geometry, part.source.material, list.length), caster: true, source: part.source, drawn: null,
                cutout: false};
            HomeVegetation.follow(entry, part.source);
            const mesh = entry.mesh;
            list.forEach((placement: VegetationLayout.Placement, i: number): void => {
                // T(x, 0, y) . Ry(-angle) . S(height / the piece's height) . the piece's normalized transform . the mesh's world matrix in its model's scene
                const cos = Math.cos(placement.angle) * placement.height / model.height;
                const sin = Math.sin(placement.angle) * placement.height / model.height;
                place.set(cos, 0, -sin, placement.x, 0, placement.height / model.height, 0, 0, sin, 0, cos, placement.y, 0, 0, 0, 1);
                matrix.multiplyMatrices(place, part.local);
                mesh.setMatrixAt(i, matrix);
            });
            mesh.computeBoundingSphere();
            mesh.layers.enable(ShadowRegion.LAYER);
            this.group.add(mesh);
            this.meshes.push(entry);
        }
    }

    /**
     * Returns the ids of the models each kind draws with: when <code>wanted</code> (High, plants on), the models of the catalogue's trees and bushes (section 4.2) are asked
     * for once each, and a kind uses them when every one of its models has answered and one of them loaded; else the kind's list is empty and it is made in code.
     */
    private assetsToUse(wanted: boolean): {trees: string[]; bushes: string[]} {
        const catalog = this.furnitureCatalog;
        if (!wanted || catalog == null) {
            return {trees: [], bushes: []};
        }
        if (this.assetPieces == null) {
            this.assetPieces = HomeVegetation.assetPieces(catalog);
        }
        return {trees: this.readyIds(this.assetPieces.trees), bushes: this.readyIds(this.assetPieces.bushes)};
    }

    /** Asks for the models of <code>pieces</code> not asked for yet and returns the ids of those that loaded, or none while one is still loading. */
    private readyIds(pieces: CatalogPieceOfFurniture[]): string[] {
        const ready: string[] = [];
        let loading = false;
        for (const piece of pieces) {
            const id = piece.getId() as string;
            if (this.assetModels[id] === undefined) {
                this.request(id, piece);
            }
            const state = this.assetModels[id].state;
            if (state === "ready") {
                ready.push(id);
            } else if (state === "loading") {
                loading = true;
            }
        }
        return loading ? [] : ready;
    }

    /** Asks for the model of <code>piece</code>; its answer is used if these materials still hold the request. */
    private request(id: string, piece: CatalogPieceOfFurniture): void {
        const model: HomeVegetation.AssetModel = {state: "loading", scene: null, parts: [], reach: 0, height: piece.getHeight(), crown: Math.max(piece.getWidth(), piece.getDepth()) / 2 / piece.getHeight()};
        this.assetModels[id] = model;
        HomeVegetation.loadModel(piece, (root: Node3D | null): void => {
            if (!this.disposed && this.assetModels[id] === model) {
                if (root == null || this.materials == null) {
                    model.state = "failed";
                } else {
                    try {
                        this.prepare(model, piece, root);
                    } catch (error) {
                        // a degenerate model: it is left out, as one that failed to load, and the console says why
                        console.warn("Vegetation model " + id + " left out: " + String(error));
                        model.state = "failed";
                    }
                }
                this.repaint();
            }
        });
    }

    /**
     * Builds the model scene of <code>root</code> as {@link HomePieceOfFurniture3D} builds a piece's: the model in its normalized transform group, in a scene of its own with the
     * view's materials; each mesh keeps the matrix that takes it to the piece's place (the normalized transform of the catalogue piece at 0, 0) and the model's reach.
     */
    private prepare(model: HomeVegetation.AssetModel, catalogPiece: CatalogPieceOfFurniture, root: Node3D): void {
        const materials = this.materials as ThreeMaterials;
        const manager = ModelManager.getInstance();
        const piece = new HomePieceOfFurniture(catalogPiece);
        piece.setX(0);
        piece.setY(0);
        const normalization = manager.getNormalizedTransformGroup(root, piece.getModelRotation(), 1, piece.isModelCenteredAtOrigin());
        normalization.addChild(root);
        const branch = new BranchGroup3D();
        branch.addChild(normalization);
        const scene = new ThreeScene(materials, this.repaint);
        scene.setSceneLights(false);
        model.scene = scene;
        scene.setRoot(branch);
        const placed = new Three.Matrix4().fromArray(manager.getPieceOfFurnitureNormalizedModelTransformation(piece, normalization));
        let radius = 0;
        scene.scene.traverse((object: ThreeTypes.Object3D): void => {
            if (object instanceof Three.Mesh) {
                const mesh = object as ThreeTypes.Mesh;
                materials.setBothSidesCast(mesh, true);
                const local = new Three.Matrix4().multiplyMatrices(placed, mesh.matrixWorld);
                mesh.geometry.computeBoundingBox();
                const box = new Three.Box3().copy(mesh.geometry.boundingBox as ThreeTypes.Box3).applyMatrix4(local);
                const across = Math.max(-box.min.x, box.max.x);
                const deep = Math.max(-box.min.z, box.max.z);
                radius = Math.max(radius, Math.sqrt(across * across + deep * deep));
                model.parts.push({source: mesh, local: local});
            }
        });
        model.reach = radius / model.height;
        model.state = model.parts.length > 0 ? "ready" : "failed";
    }

    /** Frees the scenes of the models of the Poly Haven catalogue and forgets them (they are asked for again when High needs them). */
    private disposeAssets(): void {
        for (const id of Object.keys(this.assetModels)) {
            const scene = this.assetModels[id].scene;
            if (scene != null) {
                scene.dispose();
            }
        }
        this.assetModels = {};
        this.usedKey = "";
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

    /** Takes the meshes out of the group and frees their instance buffers and the clones of the asset meshes' materials. */
    private clear(): void {
        for (const entry of this.meshes) {
            entry.mesh.removeFromParent();
            entry.mesh.dispose();
            if (entry.drawn != null) {
                entry.mesh.material.dispose();
            }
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
                || p.patch !== q.patch || p.room !== q.room) {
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
            if (this.furnitureCatalog != null) {
                this.furnitureCatalog.removeFurnitureListener(this.catalogListener);
            }
            this.clear();
            this.disposeAssets();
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

    /** A mesh the vegetation draws (the field <code>meshes</code>). */
    export interface Drawn {
        mesh: ThreeTypes.InstancedMesh;
        caster: boolean;
        source: ThreeTypes.Mesh | null;
        /** The source's material its own material is a clone of (<code>null</code> for a procedural kind, which draws the vegetation's own materials). */
        drawn: ThreeTypes.Material | null;
        cutout: boolean;
    }

    /**
     * Gives the asset mesh of <code>entry</code> a clone of the material <code>source</code> has now, unless it has one of it already (the clone it had is freed): an asset
     * mesh never draws the pooled material of its model's scene itself (the vegetation fix wave, ruling FW-1).
     */
    export function follow(entry: Drawn, source: ThreeTypes.Mesh): void {
        const material = source.material;
        if (entry.drawn !== material) {
            if (entry.drawn != null) {
                entry.mesh.material.dispose();
            }
            entry.drawn = material;
            entry.cutout = material.transparent;
            entry.mesh.material = cutoutOf(material);
        }
    }

    /**
     * Returns a clone of <code>material</code> that keeps its program (the room-tag patch of {@link ThreeMaterials}: <code>onBeforeCompile</code> and
     * <code>customProgramCacheKey</code> are its own functions, which a clone does not copy) and, when it is transparent (the leaves of an asset tree), is an
     * alpha-tested cut-out instead ({@link ThreeMaterials.CUTOUT_ALPHA_TEST}): never in the renderer's transparent list, cheaper, nothing to sort, and it casts its
     * leaves' shadow (the vegetation fix wave, ruling FW-1: the tree searsia_burchellii's leaves made the transparent sort throw).
     */
    export function cutoutOf(material: ThreeTypes.Material): ThreeTypes.Material {
        const clone = material.clone();
        clone.onBeforeCompile = material.onBeforeCompile;
        clone.customProgramCacheKey = material.customProgramCacheKey;
        if (material.transparent) {
            clone.transparent = false;
            clone.premultipliedAlpha = false;
            clone.depthWrite = true;
            clone.alphaTest = ThreeMaterials.CUTOUT_ALPHA_TEST;
        }
        return clone;
    }

    /** A model of the Poly Haven catalogue as the vegetation holds it. */
    export interface AssetModel {
        state: "loading" | "ready" | "failed";
        /** The model's scene (the view's materials), freed with the vegetation. */
        scene: ThreeScene | null;
        /** Each mesh of the model with the matrix from its own space to the placement's, at the catalogue piece's size. */
        parts: {source: ThreeTypes.Mesh; local: ThreeTypes.Matrix4}[];
        /** The distance from the axis of the farthest corner of the model's box, for a plant of height 1. */
        reach: number;
        /** The catalogue piece's height. */
        height: number;
        /** The radius of the model's crown for a plant of height 1: half of its piece's width or depth, the greater, over its height. */
        crown: number;
    }

    /**
     * Returns the id of the model a tree takes (ruling GL-1): among <code>models</code>, in order, those whose crown at the tree's height is at most the tree's
     * {@link VegetationLayout.Placement.room}, the one its variant picks (<code>floor(variant x count)</code>: the same home and seed give the same trees); <code>null</code> when
     * none fits, which leaves the tree made in code.
     */
    export function treeModel(models: {id: string; crown: number}[], tree: VegetationLayout.Placement): string | null {
        const fitting = models.filter((model: {id: string; crown: number}): boolean => model.crown * tree.height <= tree.room);
        return fitting.length === 0 ? null : fitting[Math.min(fitting.length - 1, Math.floor(tree.variant * fitting.length))].id;
    }

    /**
     * Returns the trees and bushes of the vegetation catalogue held by <code>catalog</code> that section 4.2 draws, sorted by id: the pieces of the category "Trees" whose id
     * starts with <code>polyhaven#</code>, whose height is at least 300 cm, whatever their width (each tree takes a model that fits its own clearance, {@link treeModel}, ruling GL-1); the pieces of "Shrubs and hedges" with that prefix, at most 250 cm wide and at most twice as wide as deep.
     */
    export function assetPieces(catalog: FurnitureCatalog): {trees: CatalogPieceOfFurniture[]; bushes: CatalogPieceOfFurniture[]} {
        const trees: Record<string, CatalogPieceOfFurniture> = {};
        const bushes: Record<string, CatalogPieceOfFurniture> = {};
        for (const category of catalog.getCategories()) {
            for (const piece of category.getFurniture()) {
                const id = piece.getId();
                if (id != null && id.indexOf("polyhaven#") === 0) {
                    if (category.getName() === "Trees" && piece.getHeight() >= 300) {
                        trees[id] = piece;
                    } else if (category.getName() === "Shrubs and hedges" && piece.getWidth() <= 250 && piece.getWidth() <= 2 * piece.getDepth()) {
                        bushes[id] = piece;
                    }
                }
            }
        }
        // the ids in the order of their characters (a sort with no comparison function)
        return {trees: Object.keys(trees).sort().map((id: string): CatalogPieceOfFurniture => trees[id]), bushes: Object.keys(bushes).sort().map((id: string): CatalogPieceOfFurniture => bushes[id])};
    }

    /**
     * Asks for the model of <code>piece</code> through {@link ModelManager}, as any piece's, and calls <code>done</code> once with its root, or with <code>null</code> when it has no
     * model to read or the model fails: a seam for the tests.
     */
    export let loadModel = (piece: CatalogPieceOfFurniture, done: (model: Node3D | null) => void): void => {
        const model = piece.getModel();
        let answered = false;
        const answer = (root: Node3D | null): void => {
            if (!answered) {
                answered = true;
                done(root);
            }
        };
        if (model instanceof URLContent) {
            ModelManager.getInstance().loadModel(model, {modelUpdated: answer, modelError: (): void => answer(null)});
        } else {
            answer(null);
        }
    };

    /** The clock and the timers of the throttle: seams for the tests. */
    export let now = (): number => Date.now();
    export let schedule = (callback: () => void, delay: number): number => setTimeout(callback, delay);
    export let cancel = (handle: number): void => clearTimeout(handle);
}
