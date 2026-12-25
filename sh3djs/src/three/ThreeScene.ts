/*
 * ThreeScene.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the scene graph of scene3d.ts as Three.js objects, and the listeners that follow it, which HTMLCanvas3D.js did with
 * its prepareScene, prepareGeometry, updateChildrenTransformation, removeDisplayedItems and removeNodeListeners (HTMLCanvas3D.js at 841d2e0e, 426-925).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The Three.js objects of a scene graph: a group for each group, transform group and link (the shared group below it is built again for each link, its geometry
 * is shared), a mesh for each geometry of a shape (a line segments object for a line array), a light for each light. The background has a scene of its own that
 * the same lights light. Every node that can change is followed: the objects change in place, and one repaint is asked for each change. {@link #dispose()} removes every
 * listener it added and releases every buffer, material and texture.
 */
class ThreeScene {
    public readonly scene: ThreeTypes.Scene;
    public readonly background: ThreeTypes.Scene;
    private readonly materials: ThreeMaterials;
    private readonly repaint: () => void;
    private readonly defaultAppearance: Appearance3D = new Appearance3D();
    private rootInstance: ThreeScene.Instance | null = null;
    private sharedBuffers: ThreeScene.Buffers[] = [];
    private meshes: Record<number, ThreeScene.MeshEntry> = {};
    private pickables: ThreeScene.MeshEntry[] = [];
    private backgroundMeshes: ThreeScene.MeshEntry[] = [];
    private ambientLights: Light3D[] = [];
    private progress: ThreeScene.Progress | null = null;
    private sceneLights = true;
    private meshListener: ThreeScene.MeshListener | null = null;
    private readonly transform: Float32Array = new Float32Array(16);

    public constructor(materials: ThreeMaterials, repaint: () => void) {
        this.materials = materials;
        this.repaint = repaint;
        this.scene = new Three.Scene();
        this.background = new Three.Scene();
        // The matrices are computed by this class, for the objects that changed only
        this.scene.matrixWorldAutoUpdate = false;
        this.background.matrixWorldAutoUpdate = false;
    }

    /**
     * Builds the objects of <code>root</code> (the objects of the previous root go). <code>onprogression</code> is told the part of the geometries bound, each time 10 %
     * more are (HTMLCanvas3D.js 507-512).
     */
    public setRoot(root: Node3D, onprogression?: (part: string, info: string, percentage: number) => void): void {
        this.clear();
        this.progress = onprogression !== undefined ? {callback: onprogression, count: ThreeScene.countGeometries(root), bound: 0} : null;
        this.rootInstance = this.build(root, null, this.scene, false);
        this.progress = null;
        this.finish(this.rootInstance);
    }

    /**
     * Returns the shape that <code>object</code>, a mesh or a line segments object of this scene, shows.
     */
    public getNode(object: ThreeTypes.Object3D): Shape3D {
        const node = this.nodeOf(object);
        if (node == null) {
            throw new Error("Not an object of the scene");
        }
        return node;
    }

    /**
     * Returns the shape that <code>object</code> shows when it is a mesh or a line segments object of this scene, else <code>null</code> (an object another class added to
     * the Three.js scene: the vegetation's instanced meshes, the vegetation fix wave's ruling FW-1).
     */
    public nodeOf(object: ThreeTypes.Object3D): Shape3D | null {
        const entry = this.meshes[object.id];
        return entry !== undefined ? entry.node : null;
    }

    /**
     * Returns the home item <code>object</code>, a mesh or a line segments object of this scene, belongs to (the user data of the nearest {@link Object3DBranch}
     * above it: a wall, a room, a piece, the home for the ground; <code>null</code> for none), and the side of a wall it draws: 0 for the left side, 1 for the right side
     * (the children of a <code>Wall3D</code> at even and odd places below 8), -1 for anything else (the lighting design, section 7), and whether it draws the ceiling
     * of a room (the child <code>Room3D.CEILING_PART</code> of a <code>Room3D</code> that kept its ceiling: the pre-review fix (a) of the lighting plan's Task 3).
     */
    public ownerOf(object: ThreeTypes.Object3D): {item: object | null; wallSide: number; ceiling: boolean} {
        const entry = this.meshes[object.id];
        if (entry === undefined) {
            throw new Error("Not an object of the scene");
        }
        let below: ThreeScene.Instance | null = null;
        let current: ThreeScene.Instance | null = entry.instance;
        while (current != null) {
            const node = current.node;
            if (node instanceof Object3DBranch) {
                const item = node.getUserData();
                let wallSide = -1;
                let ceiling = false;
                if (below != null) {
                    const index = node.getChildren().indexOf(below.node);
                    if (node instanceof Wall3D) {
                        wallSide = index >= 0 && index < ThreeScene.WALL_SIDE_GROUPS ? index % 2 : -1;
                    } else if (node instanceof Room3D) {
                        // the ceiling part, when the constructor kept it (the floor, the ceiling and the selection shape)
                        ceiling = index === Room3D.CEILING_PART && node.getChildren().length > 2;
                    }
                }
                return {item: typeof item === "object" ? item : null, wallSide: wallSide, ceiling: ceiling};
            }
            below = current;
            current = current.parent;
        }
        return {item: null, wallSide: -1, ceiling: false};
    }

    /**
     * Calls <code>visit</code> with each object of the scene (not of the background) that is visible and pickable, and its shape, in the order they were made.
     */
    public forEachPickable(visit: (object: ThreeTypes.Mesh | ThreeTypes.LineSegments, node: Shape3D) => void): void {
        for (const entry of this.pickables.slice(0)) {
            if (entry.mesh.visible && entry.node.isPickable() && this.shadowOnly[entry.mesh.id] !== true) {
                visit(entry.mesh, entry.node);
            }
        }
    }

    /** The meshes drawn for the shadow maps only (levels the view hides): never picked. */
    private readonly shadowOnly: Record<number, boolean> = {};

    /** Sets whether <code>mesh</code> is drawn for the shadow maps only: such a mesh is not pickable. */
    public setShadowOnly(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments, shadowOnly: boolean): void {
        if (shadowOnly) {
            this.shadowOnly[mesh.id] = true;
        } else {
            delete this.shadowOnly[mesh.id];
        }
    }

    /**
     * Sets whether the directional and the ambient lights of the graph are built (they are by default). The home's 3D view lit by its {@link HomeLighting} has
     * lights of its own and builds none of the graph's. Read when a root is set: call it before {@link #setRoot}.
     */
    public setSceneLights(used: boolean): void {
        this.sceneLights = used;
    }

    /**
     * Sets the listener told each mesh (or line segments object) this scene makes, with its shape and whether it is the background's, and each one it removes
     * (ruling P-F7: the lighting tags and shades the meshes of models loaded after the scene was built). <code>null</code> tells nothing more.
     */
    public setMeshListener(listener: ThreeScene.MeshListener | null): void {
        this.meshListener = listener;
    }

    /**
     * Returns the meshes of the background that draw its sky: those of a shape of the background named {@link ThreeScene.SKY_NAME} (the upper half sphere of
     * <code>HomeComponent3D</code>), which the realistic sky hides (ruling P-F5).
     */
    public getBackgroundSky(): (ThreeTypes.Mesh | ThreeTypes.LineSegments)[] {
        const sky: (ThreeTypes.Mesh | ThreeTypes.LineSegments)[] = [];
        for (const entry of this.backgroundMeshes) {
            if (entry.node.getName() === ThreeScene.SKY_NAME) {
                sky.push(entry.mesh);
            }
        }
        return sky;
    }

    /**
     * Removes every listener this scene added to a node or an appearance, and releases every buffer, material and texture it made.
     */
    public dispose(): void {
        this.clear();
    }

    private clear(): void {
        if (this.rootInstance != null) {
            this.destroy(this.rootInstance);
            this.rootInstance = null;
        }
        this.sharedBuffers = [];
        this.updateAmbientLight();
    }

    private static countGeometries(node: Node3D): number {
        if (node instanceof Group3D) {
            let count = 0;
            for (const child of node.getChildren()) {
                count += ThreeScene.countGeometries(child);
            }
            return count;
        } else if (node instanceof Link3D) {
            const shared = node.getSharedGroup();
            return shared != null ? ThreeScene.countGeometries(shared) : 0;
        } else if (node instanceof Shape3D) {
            return node.getGeometries().length;
        } else {
            return 0;
        }
    }

    // --- The objects of a node ------------------------------------------------------------------------------------------------------------------------------------------------

    private build(node: Node3D, parent: ThreeScene.Instance | null, parentObject: ThreeTypes.Object3D, background: boolean): ThreeScene.Instance {
        const instance: ThreeScene.Instance = {node: node, parent: parent, parentObject: parentObject, background: background, objects: [], children: [], meshes: [], removers: [],
            directional: null};
        if (parent != null) {
            parent.children.push(instance);
        }
        if (node instanceof Group3D) {
            this.buildGroup(node, instance);
        } else if (node instanceof Link3D) {
            const group = ThreeScene.addGroup(instance);
            const shared = node.getSharedGroup();
            if (shared != null) {
                this.build(shared, instance, group, background);
            }
        } else if (node instanceof Shape3D) {
            this.buildShape(node, instance);
        } else if (node instanceof Background3D) {
            this.build(node.getGeometry(), instance, this.background, true);
        } else if (node instanceof Light3D && this.sceneLights) {
            this.buildLight(node, instance);
        }
        return instance;
    }

    private static addGroup(instance: ThreeScene.Instance): ThreeTypes.Group {
        const group = new Three.Group();
        group.matrixAutoUpdate = false;
        instance.objects.push(group);
        instance.parentObject.add(group);
        return group;
    }

    private buildGroup(node: Group3D, instance: ThreeScene.Instance): void {
        const group = ThreeScene.addGroup(instance);
        if (node instanceof TransformGroup3D) {
            node.getTransform(this.transform);
            group.matrix.fromArray(this.transform);
            if (node.getCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE)) {
                const listener = (): void => {
                    node.getTransform(this.transform);
                    group.matrix.fromArray(this.transform);
                    group.updateMatrixWorld(true);
                    this.orientAll(instance);
                    if (this.meshListener != null) {
                        this.meshListener.moved();
                    }
                    this.repaint();
                };
                node.addPropertyChangeListener("TRANSFORM", listener);
                instance.removers.push((): void => node.removePropertyChangeListener("TRANSFORM", listener));
            }
        }
        for (const child of node.getChildren()) {
            this.build(child, instance, group, instance.background);
        }
        if (node.getCapability(Group3D.ALLOW_CHILDREN_EXTEND)) {
            const listener: Group3D.ChildrenListener = {
                childAdded: (ev: Group3D.ChildrenEvent): void => {
                    const added = this.build(ev.child, instance, group, instance.background);
                    this.finish(added);
                    this.repaint();
                },
                childRemoved: (ev: Group3D.ChildrenEvent): void => {
                    for (const child of instance.children) {
                        if (child.node === ev.child) {
                            this.destroy(child);
                            break;
                        }
                    }
                    this.repaint();
                }
            };
            node.addChildrenListener(listener);
            instance.removers.push((): void => node.removeChildrenListener(listener));
        }
    }

    private buildShape(node: Shape3D, instance: ThreeScene.Instance): void {
        const nodeAppearance = node.getAppearance();
        const appearance = nodeAppearance != null ? nodeAppearance : this.defaultAppearance;
        const progress = this.progress;
        if (!instance.background && progress != null
            && Math.floor((progress.bound - 1) / progress.count * 10) < Math.floor(progress.bound / progress.count * 10)) {
            // Told each time 10 % more of the geometries are bound, before the geometries of this shape
            progress.callback(ModelLoader.BINDING_MODEL, "", progress.bound / progress.count);
        }
        for (const geometry of node.getGeometries()) {
            this.addGeometry(node, instance, appearance, geometry);
        }
        if (node.getCapability(Shape3D.ALLOW_GEOMETRY_WRITE)) {
            const listener = (ev: PropertyChangeEvent): void => {
                const removed = ev.getOldValue();
                if (removed instanceof IndexedGeometryArray3D) {
                    for (let i = 0; i < instance.meshes.length; i++) {
                        if (instance.meshes[i].geometry === removed) {
                            this.removeMesh(instance.meshes[i]);
                            instance.meshes.splice(i, 1);
                            break;
                        }
                    }
                }
                const added = ev.getNewValue();
                if (added instanceof IndexedGeometryArray3D) {
                    // The appearance may have changed too
                    const current = node.getAppearance();
                    const count = instance.meshes.length;
                    this.addGeometry(node, instance, current != null ? current : this.defaultAppearance, added);
                    for (let i = count; i < instance.meshes.length; i++) {
                        instance.meshes[i].mesh.updateMatrixWorld(true);
                        this.orient(instance.meshes[i], "CULL_FACE");
                    }
                }
                this.repaint();
            };
            node.addPropertyChangeListener("GEOMETRY", listener);
            instance.removers.push((): void => node.removePropertyChangeListener("GEOMETRY", listener));
        }
        if (appearance !== this.defaultAppearance) {
            const listener = (ev: PropertyChangeEvent): void => {
                const name = ev.getPropertyName();
                if (name != null) {
                    for (const entry of instance.meshes) {
                        this.orient(entry, name);
                    }
                }
                this.repaint();
            };
            appearance.addPropertyChangeListener(listener);
            instance.removers.push((): void => appearance.removePropertyChangeListener(listener));
        }
    }

    private buildLight(node: Light3D, instance: ThreeScene.Instance): void {
        if (node instanceof DirectionalLight3D) {
            const direction = node.getDirection();
            const lights: ThreeTypes.DirectionalLight[] = [];
            // The light is in the tree of its node, and a copy of it in the scene that is not the one of its node, with the same world matrix
            for (const holder of [instance.parentObject, instance.background ? this.scene : this.background]) {
                const light = new Three.DirectionalLight();
                light.intensity = Math.PI;
                ThreeScene.setColor(light, node.getColor());
                // The light shines along the direction: from the position of the light to its target, which is the origin of the same group
                light.matrixAutoUpdate = false;
                light.matrix.makeTranslation(-direction[0], -direction[1], -direction[2]);
                light.target.matrixAutoUpdate = false;
                holder.add(light);
                holder.add(light.target);
                lights.push(light);
                if (holder === instance.parentObject) {
                    instance.objects.push(light, light.target);
                } else {
                    instance.mirror = [light, light.target];
                }
            }
            instance.directional = lights;
        } else {
            this.ambientLights.push(node);
            this.updateAmbientLight();
        }
        const listener = (): void => {
            if (instance.directional != null) {
                for (const light of instance.directional) {
                    ThreeScene.setColor(light, node.getColor());
                }
            } else {
                this.updateAmbientLight();
            }
            this.repaint();
        };
        node.addPropertyChangeListener("COLOR", listener);
        instance.removers.push((): void => node.removePropertyChangeListener("COLOR", listener));
    }

    private static setColor(light: ThreeTypes.DirectionalLight, color: ArrayLike<number>): void {
        light.color.setRGB(color[0], color[1], color[2], Three.SRGBColorSpace);
    }

    private updateAmbientLight(): void {
        const sum = [0, 0, 0];
        for (const light of this.ambientLights) {
            const color = light.getColor();
            sum[0] += color[0];
            sum[1] += color[1];
            sum[2] += color[2];
        }
        this.materials.setAmbientLight(sum);
    }

    // --- The meshes of a shape --------------------------------------------------------------------------------------------------------------------------------------------

    private addGeometry(node: Shape3D, instance: ThreeScene.Instance, appearance: Appearance3D, geometry: IndexedGeometryArray3D): void {
        if (!instance.background && this.progress != null) {
            this.progress.bound++;
        }
        const buffers = geometry.vertexIndices.length > 0 ? this.acquireBuffers(geometry, !node.getCapability(Shape3D.ALLOW_GEOMETRY_WRITE)) : null;
        if (buffers == null) {
            // A geometry without an index has nothing to draw
            return;
        }
        const material = this.materials.create(appearance, geometry, ThreeScene.underGround(instance), ThreeScene.toneMapped(instance));
        const mesh = geometry instanceof IndexedTriangleArray3D
            ? new Three.Mesh(new Three.BufferGeometry(), material)
            : new Three.LineSegments(new Three.BufferGeometry(), material);
        mesh.matrixAutoUpdate = false;
        mesh.frustumCulled = false;
        instance.parentObject.add(mesh);
        this.materials.bind(mesh);
        const entry: ThreeScene.MeshEntry = {mesh: mesh, node: node, geometry: geometry, buffers: buffers, appearance: appearance, key: "", own: null,
            background: instance.background, instance: instance};
        this.meshes[mesh.id] = entry;
        if (!instance.background) {
            this.pickables.push(entry);
        } else {
            this.backgroundMeshes.push(entry);
        }
        instance.meshes.push(entry);
        this.orient(entry, "CULL_FACE");
        if (this.meshListener != null) {
            this.meshListener.added(mesh, node, instance.background);
        }
    }

    /**
     * Returns <code>true</code> if the shape is part of the ground: it is drawn with a depth bias, since a large home seen from afar leaves too few depth
     * values between the ground (0.2 cm under the floors) and the floors, and the ground then hid them in bands of the picture and of the picks (defect 848).
     */
    private static underGround(instance: ThreeScene.Instance | null): boolean {
        let current = instance;
        while (current != null) {
            if (current.node instanceof Ground3D) {
                return true;
            }
            current = current.parent;
        }
        return false;
    }

    /**
     * Returns <code>false</code> for the shapes of a branch that says it is shown as the user chose it (a polyline, a label: {@link Object3DBranch#isToneMapped()}),
     * wherever they are in it, <code>true</code> for every other.
     */
    private static toneMapped(instance: ThreeScene.Instance | null): boolean {
        let current = instance;
        while (current != null) {
            if (current.node instanceof Object3DBranch && !current.node.isToneMapped()) {
                return false;
            }
            current = current.parent;
        }
        return true;
    }

    private removeMesh(entry: ThreeScene.MeshEntry): void {
        const mesh = entry.mesh;
        if (this.meshListener != null) {
            this.meshListener.removed(mesh);
        }
        mesh.removeFromParent();
        this.materials.release(mesh);
        if (entry.own != null) {
            // the last mesh of its geometry: no other mesh draws with the position and normal attributes, which go with it
            ThreeScene.disposeOwn(entry.own, entry.buffers.refs === 1);
        }
        delete this.meshes[mesh.id];
        delete this.shadowOnly[mesh.id];
        const list = entry.background ? this.backgroundMeshes : this.pickables;
        list.splice(list.indexOf(entry), 1);
        this.releaseBuffers(entry.buffers);
    }

    /**
     * Updates the mesh after a change of its appearance (<code>propertyName</code>) or of its world matrix (<code>CULL_FACE</code>): its material, then the geometry that
     * the material's orientation and texture need.
     */
    private orient(entry: ThreeScene.MeshEntry, propertyName: string): void {
        this.materials.update(entry.mesh, propertyName);
        const orientation = this.materials.orientationOf(entry.mesh);
        const appearance = entry.appearance;
        let uv: ThreeScene.UvMode = "none";
        let generation: Appearance3D.TextureCoordinatesGeneration | undefined;
        if (appearance.getTextureImage() != null) {
            generation = appearance.getTextureCoordinatesGeneration();
            uv = generation != null ? "generated" : "coordinates";
        }
        // A lit line has the constant normal the base's shader gave it (HTMLCanvas3D.js 91-103, 1254-1256)
        const litLine = entry.mesh instanceof Three.LineSegments && this.materials.isLit(entry.mesh);
        const key = `${orientation.negated ? 1 : 0}${orientation.doubled ? 1 : 0}${litLine ? 1 : 0}${uv}${generation != null ? Array.prototype.join.call(generation.planeS, ",") + ";" + Array.prototype.join.call(generation.planeT, ",") : ""}`;
        if (key === entry.key) {
            return;
        }
        entry.key = key;
        if (entry.own != null) {
            ThreeScene.disposeOwn(entry.own, false);
            entry.own = null;
        }
        const buffers = entry.buffers;
        let geometry = uv === "generated" ? undefined : buffers.geometries[key];
        if (geometry === undefined) {
            geometry = new Three.BufferGeometry();
            const normals = buffers.normals;
            const lit = normals != null && entry.mesh instanceof Three.Mesh;
            const doubled = orientation.doubled && lit;
            geometry.setAttribute("position", ThreeScene.attribute(buffers, "position", buffers.positions, 3, false, doubled));
            if (normals != null && lit) {
                geometry.setAttribute("normal", ThreeScene.attribute(buffers, "normal", normals, 3, orientation.negated, doubled));
            } else if (litLine) {
                geometry.setAttribute("normal", ThreeScene.attribute(buffers, "lineNormal", ThreeScene.constantNormals(buffers), 3, false, false));
            }
            if (generation != null && uv === "generated") {
                // The coordinates depend on the appearance: this mesh has its own geometry, which shares the other buffers
                geometry.setAttribute("uv", ThreeScene.generatedUv(ThreeScene.arrayOf(buffers, "position", buffers.positions, 3, false, doubled), generation));
                entry.own = geometry;
            } else {
                if (uv !== "none") {
                    geometry.setAttribute("uv", ThreeScene.attribute(buffers, "uv", ThreeScene.coordinatesOf(buffers), 2, false, doubled));
                }
                buffers.geometries[key] = geometry;
            }
        }
        entry.mesh.geometry = geometry;
    }

    /**
     * Disposes the geometry that a mesh has of its own (one with generated texture coordinates). It holds the position and normal attributes that the other meshes of the
     * same geometry draw with, and Three.js's renderer deletes every attribute a disposed geometry holds, so it lets them go first, unless it is the <code>last</code>
     * mesh of that geometry: then they go with it, as no shared geometry may hold them (a geometry drawn only with generated coordinates, the textured ground, left
     * them on the graphics card at each change and each closed home: the speed bench of the lighting plan's Task 6).
     */
    private static disposeOwn(own: ThreeTypes.BufferGeometry, last: boolean): void {
        if (!last) {
            own.deleteAttribute("position");
            own.deleteAttribute("normal");
        }
        own.dispose();
    }

    // --- The buffers of a geometry ------------------------------------------------------------------------------------------------------------------------------------------

    private acquireBuffers(geometry: IndexedGeometryArray3D, shared: boolean): ThreeScene.Buffers | null {
        if (shared) {
            for (const buffers of this.sharedBuffers) {
                if (buffers.geometry === geometry) {
                    buffers.refs++;
                    return buffers;
                }
            }
        }
        const count = geometry.vertexIndices.length;
        const positions = ThreeScene.deindex(geometry.vertices, geometry.vertexIndices, count, 3);
        if (positions == null) {
            return null;
        }
        const buffers: ThreeScene.Buffers = {geometry: geometry, refs: 1, shared: shared, positions: positions, normals: null, texCoords: null, ones: null, attributes: {}, arrays: {}, geometries: {}};
        if (geometry instanceof IndexedTriangleArray3D && geometry.normals !== undefined && geometry.normalIndices !== undefined) {
            buffers.normals = ThreeScene.deindex(geometry.normals, geometry.normalIndices, count, 3);
        }
        if (geometry.textureCoordinates !== undefined && geometry.textureCoordinateIndices !== undefined) {
            buffers.texCoords = ThreeScene.deindex(geometry.textureCoordinates, geometry.textureCoordinateIndices, count, 2);
        }
        if (shared) {
            this.sharedBuffers.push(buffers);
        }
        return buffers;
    }

    private releaseBuffers(buffers: ThreeScene.Buffers): void {
        if (--buffers.refs === 0) {
            if (buffers.shared) {
                this.sharedBuffers.splice(this.sharedBuffers.indexOf(buffers), 1);
            }
            for (const key of Object.keys(buffers.geometries)) {
                buffers.geometries[key].dispose();
            }
            buffers.geometries = {};
            buffers.attributes = {};
            buffers.arrays = {};
        }
    }

    /**
     * Returns the data of an index list as one array: the items of <code>data</code> in the order of <code>indices</code> (as the base's prepareBuffer, HTMLCanvas3D.js 1029-1044),
     * or <code>null</code> when there is none or the lists differ in length.
     */
    private static deindex(data: ArrayLike<number>[], indices: number[], count: number, size: number): Float32Array | null {
        if (indices.length !== count || data.length === 0) {
            return null;
        }
        const array = new Float32Array(count * size);
        for (let i = 0; i < count; i++) {
            const item = data[indices[i]];
            for (let j = 0; j < size; j++) {
                array[i * size + j] = item[j];
            }
        }
        return array;
    }

    /**
     * Returns the data of a kind (<code>name</code>, <code>size</code> numbers for each vertex of <code>source</code>) with each triangle twice, the second time
     * reversed, when <code>doubled</code>, and with the opposite sign when <code>negated</code>.
     */
    private static arrayOf(buffers: ThreeScene.Buffers, name: string, source: Float32Array, size: number, negated: boolean, doubled: boolean): Float32Array {
        const key = `${name}${negated ? "-" : "+"}${doubled ? "2" : "1"}`;
        let values = buffers.arrays[key];
        if (values === undefined) {
            const triangles = doubled ? Math.floor(source.length / size / 3) : 0;
            values = new Float32Array(source.length + triangles * 3 * size);
            for (let i = 0; i < source.length; i++) {
                values[i] = negated ? -source[i] : source[i];
            }
            // The reversed copy of each triangle: its vertices in the order 0, 2, 1
            for (let triangle = 0; triangle < triangles; triangle++) {
                for (let vertex = 0; vertex < 3; vertex++) {
                    const from = (triangle * 3 + (vertex === 0 ? 0 : 3 - vertex)) * size;
                    for (let j = 0; j < size; j++) {
                        values[source.length + (triangle * 3 + vertex) * size + j] = negated ? -source[from + j] : source[from + j];
                    }
                }
            }
            buffers.arrays[key] = values;
        }
        return values;
    }

    private static attribute(buffers: ThreeScene.Buffers, name: string, source: Float32Array, size: number, negated: boolean, doubled: boolean): ThreeTypes.BufferAttribute {
        const key = `${name}${negated ? "-" : "+"}${doubled ? "2" : "1"}`;
        let attribute = buffers.attributes[key];
        if (attribute === undefined) {
            attribute = new Three.BufferAttribute(ThreeScene.arrayOf(buffers, name, source, size, negated, doubled), size);
            buffers.attributes[key] = attribute;
        }
        return attribute;
    }

    /**
     * Returns the normal (1, 1, 1) of each vertex, which the base's shader gave a line (HTMLCanvas3D.js 91-103).
     */
    private static constantNormals(buffers: ThreeScene.Buffers): Float32Array {
        if (buffers.ones == null) {
            buffers.ones = new Float32Array(buffers.positions.length);
            for (let i = 0; i < buffers.ones.length; i++) {
                buffers.ones[i] = 1;
            }
        }
        return buffers.ones;
    }

    /**
     * Returns the texture coordinates of the geometry, de-indexed, or its x and y when it has none (HTMLCanvas3D.js 1279-1287).
     */
    private static coordinatesOf(buffers: ThreeScene.Buffers): Float32Array {
        if (buffers.texCoords == null) {
            const positions = buffers.positions;
            const coordinates = new Float32Array(positions.length / 3 * 2);
            for (let i = 0; i < positions.length / 3; i++) {
                coordinates[i * 2] = positions[i * 3];
                coordinates[i * 2 + 1] = positions[i * 3 + 1];
            }
            buffers.texCoords = coordinates;
        }
        return buffers.texCoords;
    }

    /**
     * Returns the texture coordinates that the planes S and T generate for the positions (the shader of the base, HTMLCanvas3D.js 82-88).
     */
    private static generatedUv(positions: Float32Array, generation: Appearance3D.TextureCoordinatesGeneration): ThreeTypes.BufferAttribute {
        const count = positions.length / 3;
        const array = new Float32Array(count * 2);
        const s = generation.planeS;
        const t = generation.planeT;
        for (let i = 0; i < count; i++) {
            const x = positions[i * 3];
            const y = positions[i * 3 + 1];
            const z = positions[i * 3 + 2];
            array[i * 2] = x * s[0] + y * s[1] + z * s[2] + s[3];
            array[i * 2 + 1] = x * t[0] + y * t[1] + z * t[2] + t[3];
        }
        return new Three.BufferAttribute(array, 2);
    }

    // --- Changes ------------------------------------------------------------------------------------------------------------------------------------------------------------------

    /**
     * Gives a world matrix to the objects of a new instance and the objects below, then their side and their geometry.
     */
    private finish(instance: ThreeScene.Instance): void {
        ThreeScene.updateWorld(instance, true);
        this.orientAll(instance);
    }

    /**
     * Computes the world matrices of the objects of <code>instance</code> and below, from the objects that were made for it (<code>top</code>): the children of a
     * background are tops too, since their objects are in the scene of the background.
     */
    private static updateWorld(instance: ThreeScene.Instance, top: boolean): void {
        if (top) {
            for (const object of instance.objects) {
                object.updateMatrixWorld(true);
            }
            for (const entry of instance.meshes) {
                entry.mesh.updateMatrixWorld(true);
            }
        }
        for (const child of instance.children) {
            ThreeScene.updateWorld(child, instance.node instanceof Background3D);
        }
    }

    /**
     * Sets again what depends on the world matrix of the objects of an instance and of its children: the side of the meshes, the lights of the other scene.
     */
    private orientAll(instance: ThreeScene.Instance): void {
        for (const entry of instance.meshes) {
            this.orient(entry, "CULL_FACE");
        }
        if (instance.mirror != null && instance.directional != null) {
            const light = instance.objects[0];
            const target = instance.objects[1];
            instance.mirror[0].matrixWorld.copy(light.matrixWorld);
            instance.mirror[1].matrixWorld.copy(target.matrixWorld);
        }
        for (const child of instance.children) {
            this.orientAll(child);
        }
    }

    /**
     * Removes the objects of an instance and of its children, their listeners, buffers, materials and textures.
     */
    private destroy(instance: ThreeScene.Instance): void {
        for (const child of instance.children.slice(0)) {
            this.destroy(child);
        }
        for (const remove of instance.removers) {
            remove();
        }
        instance.removers = [];
        for (const entry of instance.meshes) {
            this.removeMesh(entry);
        }
        instance.meshes = [];
        for (const object of instance.objects) {
            object.removeFromParent();
        }
        if (instance.mirror != null) {
            instance.mirror[0].removeFromParent();
            instance.mirror[1].removeFromParent();
            instance.mirror = undefined;
        }
        if (instance.node instanceof AmbientLight3D) {
            this.ambientLights.splice(this.ambientLights.indexOf(instance.node), 1);
            this.updateAmbientLight();
        }
        if (instance.parent != null) {
            instance.parent.children.splice(instance.parent.children.indexOf(instance), 1);
        }
    }
}

namespace ThreeScene {
    /** What the scene keeps of a node: the objects it made for it, its children, the meshes of a shape and what to undo to forget it. */
    export interface Instance {
        node: Node3D;
        parent: Instance | null;
        parentObject: ThreeTypes.Object3D;
        background: boolean;
        objects: ThreeTypes.Object3D[];
        children: Instance[];
        meshes: MeshEntry[];
        removers: (() => void)[];
        directional: ThreeTypes.DirectionalLight[] | null;
        mirror?: ThreeTypes.Object3D[];
    }

    /** A mesh of a shape: its geometry, the buffers it draws, the appearance it follows and the Three.js geometry it holds now (the key says which). */
    export interface MeshEntry {
        mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments;
        node: Shape3D;
        geometry: IndexedGeometryArray3D;
        buffers: Buffers;
        appearance: Appearance3D;
        key: string;
        own: ThreeTypes.BufferGeometry | null;
        /** Whether the mesh is in the background's scene. */
        background: boolean;
        /** The instance of the shape the mesh draws. */
        instance: Instance;
    }

    /** What is told each mesh the scene makes and removes (ruling P-F7), and each transformation of the scene that changes (a piece moved). */
    export interface MeshListener {
        added(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments, node: Shape3D, background: boolean): void;
        removed(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments): void;
        moved(): void;
    }

    /** The children of a <code>Wall3D</code> that draw its sides: the groups 0 to 7, the left side's at even places, the right side's at odd ones. */
    export const WALL_SIDE_GROUPS = 8;

    /** The name of the shape of the background that draws the sky (the upper half sphere <code>HomeComponent3D</code> makes). */
    export const SKY_NAME = "sky";

    /** The data of an indexed geometry array, de-indexed once: shared by the meshes of the shapes that use it, released with the last. */
    export interface Buffers {
        geometry: IndexedGeometryArray3D;
        refs: number;
        shared: boolean;
        positions: Float32Array;
        normals: Float32Array | null;
        texCoords: Float32Array | null;
        ones: Float32Array | null;
        attributes: Record<string, ThreeTypes.BufferAttribute>;
        arrays: Record<string, Float32Array>;
        geometries: Record<string, ThreeTypes.BufferGeometry>;
    }

    /** Where the texture coordinates of a mesh come from: none (no texture), the geometry (or its x and y), or the planes of its appearance. */
    export type UvMode = "none" | "coordinates" | "generated";

    export interface Progress {
        callback: (part: string, info: string, percentage: number) => void;
        count: number;
        bound: number;
    }
}
