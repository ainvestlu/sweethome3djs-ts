/*
 * HomeLighting.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the lighting of one home's 3D view, the real sun, moon and sky of its compass at its camera's time, its lamps and its
 * shadows (the lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md, sections 5.1, 6, 7 and 8; the controller's rulings P-F5, P-F7 and P-F9 of the
 * lighting plan).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The lighting of a home's 3D view: one directional light (the sun, else the moon, else off), the night floor, the sky light (an environment map made from the sky),
 * the haze and the exposure, all from the sky model at the sun's elevation; the realistic sky drawn behind the background; the lamps in the light slots of the quality,
 * each lighting its own room (the room tags of the meshes); the shadows of the sun or the moon and of the nearest lamps, drawn again only when the scene or a light
 * changes; the lighting settings. It listens to the home (the cameras' time, the current camera, the compass, the light and ground colours, the sky texture) and tells
 * its change listeners when a frame is needed.
 */
class HomeLighting {
    private readonly home: Home;
    private readonly storage: Storage | null;
    private settings: LightingSettings.Values;
    private autoLevel: LightingSettings.Level = "medium";
    /** Whether the view is lit evenly in white ("No shade"), instead of by the hour ({@link #setEvenLight}). */
    private evenLight = false;
    private readonly sky: ThreeSky = new ThreeSky();
    private readonly sun: ThreeTypes.DirectionalLight = new Three.DirectionalLight();
    private readonly backgroundSun: ThreeTypes.DirectionalLight = new Three.DirectionalLight();
    private readonly fill: ThreeTypes.AmbientLight = new Three.AmbientLight();
    private readonly backgroundFill: ThreeTypes.AmbientLight = new Three.AmbientLight();
    private readonly fog: ThreeTypes.FogExp2 = new Three.FogExp2(0xFFFFFF, 0);
    private readonly backgroundFog: ThreeTypes.FogExp2 = new Three.FogExp2(0xFFFFFF, 0);
    private readonly tagger: RoomTags.Tagger;
    /** The relief of a natural ground (section 10): its normal and roughness maps, loaded once, found by catalogue id (ruling T5-D). */
    private readonly relief: SurfaceRelief;
    /** The generated plants of the home's view (the vegetation design): their group is in the scene, their casters in the sun's fit. */
    private readonly vegetation: HomeVegetation;
    private materials: ThreeMaterials | null = null;
    private meshes: Record<number, ThreeTypes.Mesh | ThreeTypes.LineSegments> = {};
    private tagsDirty = true;
    /** Whether the tags were last given for the aerial view, whose ceilings cast no shadow (the pre-review fix (a) of the lighting plan's Task 3). */
    private aerial: boolean | null = null;
    private lampsKey = "";
    private slots: ThreeTypes.PointLight[] = [];
    /** How many of the slots cast shadows at High: it grows with the lamps of the home and never goes down, as each change makes the programs again. */
    private casting = 0;
    private lampRooms: Float32Array = new Float32Array(0);
    private level: LightingSettings.Level | null = null;
    private materialChanges = -1;
    private fit: HomeLighting.Fit | null = null;
    /** The fit and the far plane the sun's shadow camera was last stretched to ({@link #stretch}). */
    private stretchedFit: HomeLighting.Fit | null = null;
    private stretchedFar = NaN;
    private look: HomeLighting.Look;
    private threeScene: ThreeScene | null = null;
    private changeListeners: (() => void)[] = [];
    private environment: ThreeTypes.Texture | null = null;
    private environmentKey = "";
    private environmentRenderer: HTMLCanvas3D.Renderer | null = null;
    private environmentMadeAt = -Infinity;
    private environmentTimer: number | null = null;
    private environmentMaps = 0;
    private shadowsDirty = true;
    private shadowUpdates = 0;
    /** The part of the sun's shadow map a change reached, drawn again alone (fix round 1 of the lighting plan's Task 6). */
    private readonly shadowRegion = new ShadowRegion();
    private disposed = false;
    /** The page language, for the words drawn in the scene. */
    private readonly language: string;
    /** The shadow lines of the windows (beta), made while the home's switch is on, else none: with it off nothing of them exists. */
    private shadowLines: ShadowLines | null = null;
    /** True when Auto was chosen again after a manual quality: the view measures Auto again ({@link #takeMeasureRequest}). */
    private measureRequested = false;
    private readonly changed = (): void => {
        for (const listener of this.changeListeners.slice()) {
            listener();
        }
    };
    /** The home's shadow lines switch changed, here or elsewhere (a reopened home). */
    private readonly shadowLinesListener = (): void => {
        this.updateShadowLines();
    };
    /** The outside of a window was chosen (or the choice dropped), here or in a reopened home: the lines are computed again. */
    private readonly outsideListener = (): void => {
        if (this.shadowLines != null) {
            this.shadowLines.invalidate();
            this.changed();
        }
    };
    /** A level shown, hidden or moved: the fit of the sun's shadow reads the levels (fix round 1 of Task 3, review item 3), and a level's walls may keep their meshes. */
    private readonly levelListener = (ev: PropertyChangeEvent): void => {
        const name = ev.getPropertyName();
        if (name != null && HomeLighting.LEVEL_PROPERTIES.indexOf(name) >= 0) {
            this.sceneChanged();
        }
    };
    private readonly levelsListener = (ev: CollectionEvent<Level>): void => {
        if (ev.getType() === CollectionEvent.Type.ADD) {
            ev.getItem().addPropertyChangeListener(this.levelListener);
        } else {
            ev.getItem().removePropertyChangeListener(this.levelListener);
        }
        this.sceneChanged();
    };
    /** A room's ceiling shown or hidden: the meshes of its tag are covered or no more (ruling FW-11); their tags stay. */
    private readonly roomListener = (ev: PropertyChangeEvent): void => {
        if (ev.getPropertyName() === "CEILING_VISIBLE") {
            this.tagsDirty = true;
        }
    };
    /** A room added or deleted: its ceiling is listened to, or no more, and the tags are given again. */
    private readonly roomsListener = (ev: CollectionEvent<Room>): void => {
        if (ev.getType() === CollectionEvent.Type.ADD) {
            ev.getItem().addPropertyChangeListener(this.roomListener);
        } else {
            ev.getItem().removePropertyChangeListener(this.roomListener);
        }
        this.tagsDirty = true;
    };
    /** A piece added to the home or to a group, or deleted: the lamps it holds are listened to, or no more. */
    private readonly furnitureListener = (ev: CollectionEvent<HomePieceOfFurniture>): void => {
        this.listenToLamps(ev.getItem(), ev.getType() === CollectionEvent.Type.ADD);
    };
    private readonly meshListener: ThreeScene.MeshListener = {
        added: (mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments, node: Shape3D, background: boolean): void => {
            if (!background) {
                this.meshes[mesh.id] = mesh;
            }
            this.sceneChanged();
        },
        removed: (mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments): void => {
            delete this.meshes[mesh.id];
            this.sceneChanged();
        },
        moved: (): void => {
            this.sceneChanged();
        }
    };

    /**
     * Makes the lighting of <code>home</code>, whose settings are kept in <code>storage</code> (the page's <code>localStorage</code>; <code>null</code>: kept in this
     * lighting alone); the maps of the textures are found in <code>texturesCatalog</code>, the page's textures catalogue (ruling T5-D), the models of the plants in
     * <code>furnitureCatalog</code>, the page's furniture catalogue.
     */
    public constructor(home: Home, storage: Storage | null, texturesCatalog: TexturesCatalog | null = null, furnitureCatalog: FurnitureCatalog | null = null, language = "en") {
        this.home = home;
        this.language = language;
        this.vegetation = new HomeVegetation(home, furnitureCatalog);
        this.relief = new SurfaceRelief(texturesCatalog, (id: string): void => {
            if (this.materials != null) {
                this.materials.updateRelief(id);
            }
            this.changed();
        });
        this.storage = storage;
        this.tagger = new RoomTags.Tagger(home);
        this.settings = LightingSettings.read(storage);
        this.look = this.lookNow(HomeLighting.keyOf(home));
        home.addPropertyChangeListener("CAMERA", this.changed);
        for (const camera of [home.getTopCamera(), home.getObserverCamera()]) {
            camera.addPropertyChangeListener("TIME", this.changed);
        }
        for (const property of HomeLighting.COMPASS_PROPERTIES) {
            home.getCompass().addPropertyChangeListener(property, this.changed);
        }
        for (const property of HomeLighting.ENVIRONMENT_PROPERTIES) {
            home.getEnvironment().addPropertyChangeListener(property, this.changed);
        }
        home.addLevelsListener(this.levelsListener);
        for (const level of home.getLevels()) {
            level.addPropertyChangeListener(this.levelListener);
        }
        home.addRoomsListener(this.roomsListener);
        for (const room of home.getRooms()) {
            room.addPropertyChangeListener(this.roomListener);
        }
        home.addFurnitureListener(this.furnitureListener);
        for (const piece of home.getFurniture()) {
            this.listenToLamps(piece, true);
        }
        home.addPropertyChangeListener(ShadowLinesModel.PROPERTY, this.shadowLinesListener);
        home.addPropertyChangeListener(ShadowLinesModel.OUTSIDE, this.outsideListener);
        this.updateShadowLines();
    }

    /** Returns the shadow lines of the windows, or null while the home's switch is off. */
    public getShadowLines(): ShadowLines | null {
        return this.shadowLines;
    }

    /** Makes the shadow lines when the home's switch is on and they are not, frees them when it is off and they are. */
    private updateShadowLines(): void {
        const on = ShadowLinesModel.isOn(this.home) && !this.disposed;
        if (on && this.shadowLines == null) {
            const lines = new ShadowLines(this.home, this.shadowHost(), this.language);
            this.shadowLines = lines;
            lines.attach(this.threeScene != null ? this.threeScene.scene : null);
            this.changed();
        } else if (!on && this.shadowLines != null) {
            this.shadowLines.dispose();
            this.shadowLines = null;
            this.changed();
        }
    }

    /** What the shadow lines ask of this lighting: the scene's meshes with their items, a frame, the clock and the timers, the labels' pictures. */
    private shadowHost(): ShadowLines.Host {
        return {
            entries: (): ShadowLines.Entry[] => {
                const threeScene = this.threeScene;
                const entries: ShadowLines.Entry[] = [];
                if (threeScene != null) {
                    for (const id of Object.keys(this.meshes)) {
                        const mesh = this.meshes[Number(id)];
                        if (mesh instanceof Three.Mesh) {
                            entries.push({mesh: mesh as ThreeTypes.Mesh, item: threeScene.ownerOf(mesh).item,
                                isWithheld: this.materials != null && this.materials.isWithheld(mesh)});
                        }
                    }
                }
                return entries;
            },
            changed: (): void => {
                this.changed();
            },
            now: (): number => HomeLighting.now(),
            schedule: (callback: () => void, delay: number): number => HomeLighting.schedule(callback, delay),
            cancel: (handle: number): void => {
                HomeLighting.cancel(handle);
            },
            label: (text: string, color: number): {texture: ThreeTypes.Texture; aspect: number} | null =>
                ShadowLines.canvasLabel(typeof document === "undefined" ? null : document, text, color)
        };
    }

    /**
     * Listens (<code>listen</code>) or no more to the power of <code>piece</code> if it is a lamp, else of the lamps of the group it is: a lamp's new power asks a
     * frame, which gives the lamps their intensities again ({@link #updateLamps}). The power changes no mesh unless the home's lights are subdivided (upstream's
     * <code>HomeComponent3D</code>), so nothing else asked for that frame (final review A: <code>HomeLight.setPower</code> did not repaint the view).
     */
    private listenToLamps(piece: HomePieceOfFurniture, listen: boolean): void {
        if (piece instanceof HomeFurnitureGroup) {
            for (const child of piece.getFurniture()) {
                this.listenToLamps(child, listen);
            }
        } else if (piece instanceof HomeLight) {
            if (listen) {
                piece.addPropertyChangeListener("POWER", this.changed);
            } else {
                piece.removePropertyChangeListener("POWER", this.changed);
            }
        }
    }

    /** Returns the generated vegetation of the home's view. */
    public getVegetation(): HomeVegetation {
        return this.vegetation;
    }

    /** Returns the quality the view is drawn at: the settings', or with Auto the level {@link #setAutoLevel} gave (Medium until then). */
    public getQuality(): LightingSettings.Level {
        return this.settings.quality === "auto" ? this.autoLevel : this.settings.quality;
    }

    /** Returns the tone mapping of the settings. */
    public getToneMapping(): LightingSettings.ToneMapping {
        return this.settings.toneMapping;
    }

    /** Returns a copy of the lighting settings. */
    public getSettings(): LightingSettings.Values {
        return {quality: this.settings.quality, toneMapping: this.settings.toneMapping, sky: this.settings.sky};
    }

    /**
     * Takes the lighting settings <code>values</code> (the bar's menu), keeps them in the storage, and tells the change listeners once if one of them changed.
     */
    public applySettings(values: LightingSettings.Values): void {
        this.measureRequested = this.measureRequested || (values.quality === "auto" && this.settings.quality !== "auto");
        const changed = values.quality !== this.settings.quality || values.toneMapping !== this.settings.toneMapping || values.sky !== this.settings.sky;
        this.settings = {quality: values.quality, toneMapping: values.toneMapping, sky: values.sky};
        LightingSettings.write(this.storage, this.settings);
        if (changed) {
            this.changed();
        }
    }

    /** Returns whether the view is lit evenly in white ({@link #setEvenLight}). */
    public isEvenLight(): boolean {
        return this.evenLight;
    }

    /**
     * Lights the view evenly in white ("No shade", the owner's request of 2026-12-28: the shade of the level above changes the colours of a room), or by the hour again:
     * no sun, moon, lamp, shadow or reflection of the sky, a white fill and a weaker white light from the viewer, which keeps the shapes readable. The sky and the
     * exposure stay. It is a way to look at the home: neither the home nor the settings keep it. A change tells the change listeners.
     */
    public setEvenLight(even: boolean): void {
        if (even !== this.evenLight) {
            this.evenLight = even;
            // the light slots and the sun's shadow are made for the light of the view
            this.level = null;
            this.shadowRegion.forget();
            this.changed();
        }
    }

    /** Sets the level that Auto measured for this renderer (HTMLCanvas3D tells it); a new level tells the change listeners. */
    public setAutoLevel(level: LightingSettings.Level): void {
        if (level !== this.autoLevel) {
            this.autoLevel = level;
            this.changed();
        }
    }

    /** Returns the level Auto kept for the renderer named <code>rendererName</code> in the storage (section 8), or <code>null</code> when none was kept. */
    public readAutoLevel(rendererName: string): LightingSettings.Level | null {
        return LightingSettings.readAuto(this.storage, rendererName);
    }

    /** Keeps in the storage the level Auto measured for the renderer named <code>rendererName</code> (section 8). */
    public writeAutoLevel(rendererName: string, level: LightingSettings.Level): void {
        LightingSettings.writeAuto(this.storage, rendererName, level);
    }

    /** Removes the level Auto kept for the renderer named <code>rendererName</code> (the controller's ruling T4-A). */
    public clearAutoLevel(rendererName: string): void {
        LightingSettings.clearAuto(this.storage, rendererName);
    }

    /**
     * Returns true once after Auto was chosen again following a manual quality (the bar's menu): the view then clears the level kept for its renderer and measures
     * Auto again, which is how a wrong level kept is recovered (the controller's ruling T4-A).
     */
    public takeMeasureRequest(): boolean {
        const requested = this.measureRequested;
        this.measureRequested = false;
        return requested;
    }

    /** Returns true when the background pass draws the realistic sky ({@link #getSkyScene}): the sky setting is realistic and the home has no sky texture. */
    public usesSkyScene(): boolean {
        return this.settings.sky === "realistic" && this.home.getEnvironment().getSkyTexture() == null;
    }

    /** Returns the scene of the realistic sky, drawn by the background pass before the background, whose own sky is then hidden (ruling P-F5). */
    public getSkyScene(): ThreeTypes.Scene {
        return this.sky.scene;
    }

    /**
     * Returns the exposure of the tone mapping now: the virtual visitor's eye in a room whose ceiling shows adapts to the room's light
     * (<code>SkyModel.indoorExposure</code>, the pre-review fix (b) of the lighting plan's Task 3; at every quality since ruling FW-2, Low's rooms getting no sun);
     * else the sky model's at the sun's elevation.
     */
    public getExposure(): number {
        return this.isIndoors() ? SkyModel.indoorExposure() : this.current().state.exposure;
    }

    /**
     * Returns true when the home's camera is the virtual visitor standing in a room whose ceiling shows (the room under its eye, {@link RoomTags.Tagger#roomAt};
     * {@link RoomTags.isCovered}, which also tells which meshes Low keeps the sun off, ruling FW-11).
     */
    private isIndoors(): boolean {
        const camera = this.home.getCamera();
        if (camera !== this.home.getObserverCamera()) {
            return false;
        }
        const room = this.tagger.roomAt(camera.getX(), camera.getY(), camera.getZ());
        return room != null && RoomTags.isCovered(room);
    }

    /** Returns the number of environment maps made (a test reading, through <code>HTMLCanvas3D.getRenderInfo</code>). */
    public getEnvironmentMaps(): number {
        return this.environmentMaps;
    }

    /**
     * Returns true while a change of the sky waits for the throttle before its environment map is made (a test reading: a picture taken meanwhile would show the
     * previous sky light).
     */
    public isEnvironmentPending(): boolean {
        return this.environmentTimer != null;
    }

    /** Returns the number of times the shadow maps were asked to be drawn again (a test reading, through <code>HTMLCanvas3D.getRenderInfo</code>). */
    public getShadowUpdates(): number {
        return this.shadowUpdates;
    }

    /** Returns the number of times a part of the sun's shadow map alone was drawn again (a test reading; ShadowRegion). */
    public getShadowParts(): number {
        return this.shadowRegion.getParts();
    }

    /** Adds a listener told when the lighting needs a frame. */
    public addChangeListener(listener: () => void): void {
        this.changeListeners.push(listener);
    }

    /** Removes a listener added by {@link #addChangeListener}. */
    public removeChangeListener(listener: () => void): void {
        const index = this.changeListeners.indexOf(listener);
        if (index >= 0) {
            this.changeListeners.splice(index, 1);
        }
    }

    /**
     * Lights the scene <code>threeScene</code> of a view drawn by <code>renderer</code> with <code>materials</code> (ruling P-F7): the materials become physical,
     * the graph's own lights are not built, the light, the night floor and the haze are added to the scene, a copy of the light and of the night floor and the haze of
     * the background's ground to the background (ruling P-F5), and this lighting is told the meshes made and removed. Call it before the scene's root is set. A scene
     * configured before is let go. The light slots are added by the next frame.
     */
    public configure(renderer: HTMLCanvas3D.Renderer, threeScene: ThreeScene, materials: ThreeMaterials): void {
        if (this.threeScene !== threeScene) {
            this.release();
            this.threeScene = threeScene;
            threeScene.scene.add(this.sun, this.fill, this.vegetation.group);
            if (this.shadowLines != null) {
                this.shadowLines.attach(threeScene.scene);
            }
            threeScene.background.add(this.backgroundSun, this.backgroundFill);
            threeScene.scene.fog = this.fog;
            threeScene.background.fog = this.backgroundFog;
            threeScene.setMeshListener(this.meshListener);
            this.environmentRenderer = null;
            this.sceneChanged();
        }
        this.materials = materials;
        this.vegetation.setMaterials(materials, this.changed);
        materials.setLampRooms(this.lampRooms);
        materials.setPhysical(true);
        materials.setRelief(this.relief);
        threeScene.setSceneLights(false);
        this.setRendererLook(renderer);
    }

    /**
     * Sets, before a frame drawn by <code>renderer</code> with <code>camera</code> (the scene's camera of the frame), the light, the night floor, the haze, the
     * environment, the exposure and the tone mapping of the home's sun and moon now, the realistic sky, the light slots of the quality with the lamps nearest to the
     * camera, the room tags and the glow of the meshes after a change of the scene, and asks the shadow maps again when the scene or a light changed.
     */
    public beforeRender(renderer: HTMLCanvas3D.Renderer, camera: ThreeTypes.PerspectiveCamera): void {
        const look = this.current();
        const state = look.state;
        this.setRendererLook(renderer);
        const aerial = this.home.getCamera() === this.home.getTopCamera();
        if (aerial !== this.aerial) {
            // the ceilings cast again or no more: the tags and the shadows are given again
            this.aerial = aerial;
            this.tagsDirty = true;
        }
        const level = this.getQuality();
        if (level !== this.level && this.threeScene != null) {
            this.applyLevel(level);
        }
        // the plants, after the level (their shadows follow it) and before the fit, the light's place and the shadow maps, which read them (ruling V9); new meshes make
        // the sun's map all new (a drawn part has no layer for them)
        if (this.vegetation.update(level, level !== "low")) {
            this.shadowRegion.forget();
            this.shadowsDirty = true;
            this.fit = null;
        }
        if (this.materials != null) {
            // Low has no shadow map: seen by the virtual visitor, the surfaces of the rooms whose ceiling shows keep the interior fill alone, or the sun would
            // shine through the walls (ruling FW-2; a room with its ceiling hidden keeps the sun, FW-11); the aerial view, which draws no ceiling, lets the sun into the rooms from above at every quality (at Low, which has no shadow map, the sun then lights them unshadowed)
            this.materials.setInteriorSun(level !== "low" || aerial || this.evenLight);
        }
        let direction = look.toSun;
        let color = state.sunColor;
        let intensity = state.sunIntensity;
        if (SkyModel.apparentElevation(look.elevation) < HomeLighting.SUN_LIGHT_FROM) {
            direction = look.moon.direction;
            color = SkyModel.linearColor(SkyModel.MOON_COLOR);
            intensity = SkyModel.moonLight(look.moon.elevation, look.moon.illuminated);
        }
        if (this.evenLight) {
            direction = camera.getWorldDirection(new Three.Vector3()).negate().toArray();
            intensity = Math.PI * HomeLighting.EVEN_LIGHT_FROM_VIEWER / this.getExposure();
        }
        const lightColor = this.home.getEnvironment().getLightColor();
        const scale = [((lightColor >> 16) & 0xFF) / HomeLighting.LIGHT_COLOR_UNIT, ((lightColor >> 8) & 0xFF) / HomeLighting.LIGHT_COLOR_UNIT,
            (lightColor & 0xFF) / HomeLighting.LIGHT_COLOR_UNIT];
        const balance = state.whiteBalance;
        // the scene's light is placed out of the home it shadows, toward the light (section 8); the background's has the direction alone. A mesh shown or hidden since
        // the last frame may be a piece hidden by the view, which keeps its meshes: the fit, which leaves the hidden furniture out, is computed again (fix round 1 of
        // Task 3, review item 3)
        const materials = this.materials;
        if (materials != null && materials.getChanges() !== this.materialChanges) {
            this.fit = null;
        }
        const fit = this.fitOf();
        this.stretch(fit, direction);
        this.sun.position.set(fit.center[0] + direction[0] * fit.distance, fit.center[1] + direction[1] * fit.distance, fit.center[2] + direction[2] * fit.distance);
        this.sun.target.position.set(fit.center[0], fit.center[1], fit.center[2]);
        this.backgroundSun.position.set(direction[0], direction[1], direction[2]);
        for (const light of [this.sun, this.backgroundSun]) {
            if (this.evenLight) {
                light.color.setRGB(1, 1, 1);
            } else {
                light.color.setRGB(color[0] * balance[0] * scale[0], color[1] * balance[1] * scale[1], color[2] * balance[2] * scale[2]);
            }
            light.intensity = intensity;
            // the scenes' world matrices are updated by hand (ThreeScene): the light's own
            light.updateMatrixWorld(true);
            light.target.updateMatrixWorld(true);
        }
        const ambient = SkyModel.linearColor(SkyModel.AMBIENT_COLOR);
        for (const fill of [this.fill, this.backgroundFill]) {
            if (this.evenLight) {
                fill.color.setRGB(1, 1, 1);
                fill.intensity = Math.PI * (1 - HomeLighting.EVEN_LIGHT_FROM_VIEWER) / this.getExposure();
            } else {
                fill.color.setRGB(ambient[0] * balance[0], ambient[1] * balance[1], ambient[2] * balance[2]);
                fill.intensity = Math.PI * state.ambientFill;
            }
        }
        // the haze is applied after the tone mapping, in the output's colours: the horizon's own colour
        HomeLighting.setColor(this.fog.color, state.horizon);
        this.fog.density = state.hazeDensity;
        // the background's ground plane, 0.01 under its camera, stands for the ground under the camera's eye: a point of it at a depth d is at d × eye / 0.01 in the
        // scene, so that its haze meets the scene's ground's at the far edge of the ground
        HomeLighting.setColor(this.backgroundFog.color, state.horizon);
        this.backgroundFog.density = state.hazeDensity * Math.max(0, this.home.getCamera().getZ()) / HomeLighting.BACKGROUND_GROUND_DEPTH;
        this.updateLamps(camera, scale, renderer.capabilities);
        if (materials != null && materials.getChanges() !== this.materialChanges) {
            // a mesh shown or hidden, made transparent or opaque, or given a texture with holes (here too, the changes of this frame's tags and glow counted)
            this.materialChanges = materials.getChanges();
            this.shadowsDirty = true;
            if (this.shadowLines != null) {
                this.shadowLines.invalidate();
            }
        }
        this.updateEnvironment(renderer, state);
        if (this.threeScene != null) {
            for (const scene of [this.threeScene.scene, this.threeScene.background]) {
                scene.environment = this.environment;
                scene.environmentIntensity = this.evenLight ? 0 : state.environmentIntensity;
            }
        }
        if (this.shadowsDirty) {
            this.shadowsDirty = false;
            if (renderer.shadowMap.enabled) {
                // the sun's map is drawn again where a caster changed, the same pixels as all of it (ShadowRegion); a lamp's casting at High all of it
                this.shadowRegion.prepare(this.sun, this.meshes);
                for (const light of this.slots) {
                    // a slot without a lamp has its map drawn once, to be there
                    if (light.castShadow && (light.intensity > 0 || light.shadow.map == null)) {
                        light.shadow.needsUpdate = true;
                    }
                }
                renderer.shadowMap.needsUpdate = true;
                this.shadowUpdates++;
            }
        }
        if (this.shadowLines != null) {
            this.shadowLines.frameDone();
        }
    }

    /**
     * Takes the graphics context back after the browser lost it (ruling P-F9): the environment map is made again at the next frame and the shadow maps drawn again.
     */
    public contextRestored(): void {
        this.sky.forget();
        this.environment = null;
        this.environmentRenderer = null;
        this.shadowRegion.forget();
        for (const light of this.slots) {
            light.shadow.needsUpdate = true;
        }
        this.shadowsDirty = true;
    }

    /** Takes a change of the scene's meshes or transformations: the room tags, the glow and the fit of the sun's shadow are computed again, the shadow maps drawn again. */
    private sceneChanged(): void {
        if (this.shadowLines != null) {
            this.shadowLines.invalidate();
        }
        this.tagsDirty = true;
        this.shadowsDirty = true;
        this.fit = null;
        this.vegetation.footprintChanged();
    }

    /**
     * Sets the light slots and the shadows of <code>level</code> (section 8): no slot and no shadow at Low; 4 slots and the sun's shadow map of 2048 with a PCF radius of 1
     * at Medium; 8 slots, the first {@link #casting} casting cube shadow maps, and the sun's map of 4096 with a radius of 3 at High.
     */
    private applyLevel(level: LightingSettings.Level): void {
        for (const light of this.slots) {
            light.removeFromParent();
            light.dispose();
        }
        this.slots = [];
        const count = this.evenLight ? 0 : LampBudget.SLOTS[level];
        for (let i = 0; i < count; i++) {
            const light = new Three.PointLight(0xFFFFFF, 0, 0, HomeLighting.LAMP_DECAY);
            if (level === "high" && i < this.casting) {
                const shadow = HomeLighting.LAMP_SHADOW;
                light.castShadow = true;
                light.shadow.autoUpdate = false;
                light.shadow.mapSize.set(shadow.size, shadow.size);
                light.shadow.camera.near = shadow.near;
                light.shadow.camera.far = shadow.far;
                light.shadow.bias = shadow.bias;
                light.shadow.normalBias = shadow.normalBias;
                light.shadow.radius = shadow.radius;
            }
            this.slots.push(light);
            if (this.threeScene != null) {
                this.threeScene.scene.add(light);
            }
        }
        this.lampRooms = new Float32Array(count).fill(RoomTags.OUTDOORS);
        if (this.materials != null) {
            this.materials.setLampRooms(this.lampRooms);
        }
        const sunShadow = level !== "low" && !this.evenLight ? HomeLighting.SUN_SHADOW[level] : null;
        this.sun.castShadow = sunShadow != null;
        if (sunShadow != null) {
            const shadow = this.sun.shadow;
            if (shadow.map != null && shadow.mapSize.x !== sunShadow.size) {
                shadow.map.dispose();
                shadow.map = null;
            }
            shadow.mapSize.set(sunShadow.size, sunShadow.size);
            shadow.radius = sunShadow.radius;
            this.setNormalBias(this.fit != null ? this.fit.radius : 0);
        }
        this.level = level;
        this.lampsKey = "";
        this.shadowsDirty = true;
    }

    /**
     * Gives the light slots the lamps {@link LampBudget.choose} picks for <code>camera</code> (their places, colours, intensities and rooms, an unused slot at intensity 0),
     * after the room tags and the glow of the meshes were computed again when the scene or the lamps changed. A shadow casting slot that moves asks the shadow maps again.
     */
    private updateLamps(camera: ThreeTypes.PerspectiveCamera, scale: number[], capabilities: LampBudget.Capabilities): void {
        if (this.threeScene == null) {
            return;
        }
        const lightColor = this.home.getEnvironment().getLightColor();
        let lamps = LampBudget.lampsOf(this.home, lightColor, this.tagger);
        if (this.level === "high") {
            const casting = LampBudget.castingSlots(lamps.length, capabilities);
            if (casting > this.casting) {
                this.casting = casting;
                this.applyLevel(this.level);
            }
        }
        // a lamp switched on or off, or of another power: its bulb glows otherwise
        const key = lamps.map((lamp: LampBudget.Lamp): string => lamp.light.getId() + ":" + lamp.light.getPower()).join(",");
        if (key !== this.lampsKey) {
            this.lampsKey = key;
            this.tagsDirty = true;
        }
        if (this.updateTags(scale)) {
            lamps = LampBudget.lampsOf(this.home, lightColor, this.tagger);
        }
        const chosen = LampBudget.choose(lamps, this.slots.length, camera);
        chosen.forEach((lamp: LampBudget.Lamp | null, i: number): void => {
            const light = this.slots[i];
            if (lamp != null) {
                const position = lamp.position;
                if (light.castShadow && (light.position.x !== position[0] || light.position.y !== position[1] || light.position.z !== position[2])) {
                    this.shadowsDirty = true;
                }
                light.position.set(position[0], position[1], position[2]);
                light.color.setRGB(lamp.color[0], lamp.color[1], lamp.color[2]);
                light.intensity = lamp.intensity;
                this.lampRooms[i] = light.castShadow ? RoomTags.EVERYWHERE : lamp.tag;
            } else {
                light.intensity = 0;
                this.lampRooms[i] = RoomTags.OUTDOORS;
            }
            light.updateMatrixWorld(true);
        });
    }

    /**
     * Gives every mesh of the scene the tag of its item (section 7) and the glow of a lamp's bulb (section 6), when the scene or the lamps changed since the last time.
     * Returns true when it did.
     */
    private updateTags(scale: number[]): boolean {
        const threeScene = this.threeScene;
        const materials = this.materials;
        if (!this.tagsDirty || threeScene == null || materials == null) {
            return false;
        }
        this.tagsDirty = false;
        this.tagger.invalidate();
        const sources: Record<string, number[][]> = {};
        // a container seen from above with its roof hidden is seen open: neither the roof, nor the ceilings in it, nor what is on the levels above shades it
        const open = this.aerial === true ? PieceShell.getOpenShells(this.home) : [];
        for (const id of Object.keys(this.meshes)) {
            const mesh = this.meshes[Number(id)];
            const owner = threeScene.ownerOf(mesh);
            const tags = this.tagger.tagsOfItem(owner.item, owner.wallSide);
            // under a shown ceiling: at Low the visitor's sun is kept off it (ruling FW-11)
            materials.setRoomTags(mesh, tags, this.tagger.isCovered(tags));
            // every visible ceiling casts, the aerial view's included (a closed house is dark inside from above); a level the view hides (above the selected one)
            // still casts, for the shadow maps only: the sun does not care which level the editor shows
            const hidden = HomeLighting.isHiddenLevel(owner.item);
            materials.setCasting(mesh, !HomeLighting.isLifted(owner.item, hidden, open));
            materials.setShadowOnly(mesh, hidden);
            threeScene.setShadowOnly(mesh, hidden);
            // and on a layer only the sun's shadow camera sees, so that the main pass does not even walk them
            if (hidden) {
                mesh.layers.disable(0);
                mesh.layers.enable(ShadowRegion.SHADOW_ONLY_LAYER);
            } else {
                mesh.layers.enable(0);
                mesh.layers.disable(ShadowRegion.SHADOW_ONLY_LAYER);
            }
            // a piece of furniture casts from both sides, its open geometry (leaves) included (ruling T5-C)
            // and so does a room off the ground, or a lamp would shine through its floor, which has only a face up (a container on its stands)
            materials.setBothSidesCast(mesh, owner.item instanceof HomePieceOfFurniture || HomeLighting.isRaisedRoom(owner.item));
            let glow: ThreeMaterials.Glow | null = null;
            const item = owner.item;
            if (item instanceof HomeLight && item.getPower() > 0 && mesh instanceof Three.Mesh) {
                let points = sources[item.getId()];
                if (points === undefined) {
                    points = LampBudget.sourcePoints(item);
                    sources[item.getId()] = points;
                }
                glow = this.glowOf(item, mesh, points, threeScene.getNode(mesh), scale);
            }
            materials.setGlow(mesh, glow);
        }
        return true;
    }

    /** Returns whether <code>item</code> shades nothing because of the containers seen <code>open</code>: it is on a hidden level at their top or higher, or a room in one. */
    private static isLifted(item: object | null, hidden: boolean, open: HomePieceOfFurniture[]): boolean {
        return open.some((shell: HomePieceOfFurniture): boolean => {
            if (hidden && (item instanceof Wall || item instanceof Room || item instanceof HomePieceOfFurniture)) {
                const level = item.getLevel();
                return level != null && level.getElevation() >= shell.getGroundElevation() + shell.getHeight() - 1;
            }
            return item instanceof Room && item.getLevel() === shell.getLevel()
                && item.getPoints().every((point: number[]): boolean => PieceShell.isInside(shell, point[0], point[1], -1));
        });
    }

    /** Returns whether <code>item</code> is a room whose floor is above the ground. */
    private static isRaisedRoom(item: object | null): boolean {
        const level = item instanceof Room ? item.getLevel() : null;
        return level != null && level.getElevation() > 0;
    }

    /** Returns whether <code>item</code> is a wall, a room or a piece of furniture of a level that is viewable but hidden from the view. */
    private static isHiddenLevel(item: object | null): boolean {
        if (item instanceof Wall || item instanceof Room || item instanceof HomePieceOfFurniture) {
            const level = item.getLevel();
            return level != null && level.isViewable() && !level.isVisible();
        }
        return false;
    }

    /**
     * Returns the glow of a mesh of the lamp <code>light</code> (section 6): the colour of the first source its bounds come within {@link HomeLighting.GLOW_DISTANCE} cm
     * of, or the sources' mean (white without one) for a mesh of a named light-source material, at {@link HomeLighting.GLOW_INTENSITY} × the power; else none.
     */
    private glowOf(light: HomeLight, mesh: ThreeTypes.Mesh, points: number[][], node: Shape3D, scale: number[]): ThreeMaterials.Glow | null {
        const intensity = HomeLighting.GLOW_INTENSITY * light.getPower();
        const sources = light.getLightSources();
        const glowing = (color: number[]): ThreeMaterials.Glow => ({color: [color[0] * scale[0], color[1] * scale[1], color[2] * scale[2]], intensity: intensity});
        if (points.length > 0) {
            const bounds = node.getBounds();
            const lower = new Float32Array(3);
            const upper = new Float32Array(3);
            bounds.getLower(lower);
            bounds.getUpper(upper);
            const box = new Three.Box3(new Three.Vector3(lower[0], lower[1], lower[2]), new Three.Vector3(upper[0], upper[1], upper[2])).applyMatrix4(mesh.matrixWorld);
            for (let i = 0; i < points.length; i++) {
                if (box.distanceToPoint(new Three.Vector3(points[i][0], points[i][1], points[i][2])) <= HomeLighting.GLOW_DISTANCE) {
                    return glowing(SkyModel.linearColor(sources[i].getColor()));
                }
            }
        }
        const appearance = node.getAppearance();
        const name = appearance != null ? appearance.getName() : undefined;
        if (name !== undefined && light.getLightSourceMaterialNames().indexOf(name) >= 0) {
            const mean = [0, 0, 0];
            for (const source of sources) {
                const color = SkyModel.linearColor(source.getColor());
                for (let i = 0; i < 3; i++) {
                    mean[i] += color[i] / sources.length;
                }
            }
            return glowing(sources.length > 0 ? mean : [1, 1, 1]);
        }
        return null;
    }

    /**
     * Sets the sun's normal bias to {@link HomeLighting.SUN_SHADOW_NORMAL_BIAS_TEXELS} texels of its map (sun accuracy, the audit's defect D4): a constant 1.5 cm moved
     * every shadow edge 1 to 4 cm toward the light on a wall and up to 9 cm on a floor at low sun. The texel is the map's width over its size, for a map fitted to a
     * sphere of <code>radius</code> (0 before the first fit: the bias then waits for it).
     */
    private setNormalBias(radius: number): void {
        const shadow = this.sun.shadow;
        shadow.normalBias = HomeLighting.SUN_SHADOW_NORMAL_BIAS_TEXELS * 2 * radius / shadow.mapSize.x;
    }

    /**
     * Returns the fit of the sun's shadow to the home (section 8), computed again after a change of the scene: the sphere around the bounds of the walls, the rooms and
     * the visible furniture of the viewable and visible levels, its radius plus {@link HomeLighting.SHADOW_MARGIN}; the light at that radius plus the margin from the
     * centre, its orthographic camera from -r to r, near 1, far 2r + 2 × the margin.
     */
    private fitOf(): HomeLighting.Fit {
        let fit = this.fit;
        if (fit == null) {
            const lower = [Infinity, Infinity, Infinity];
            const upper = [-Infinity, -Infinity, -Infinity];
            const add = (points: number[][], bottom: number, top: number): void => {
                for (const point of points) {
                    for (const [i, value] of [[0, point[0]], [1, bottom], [1, top], [2, point[1]]]) {
                        lower[i] = Math.min(lower[i], value);
                        upper[i] = Math.max(upper[i], value);
                    }
                }
            };
            const shown = (level: Level | null): boolean => level == null || level.isViewable();
            const elevationOf = (level: Level | null): number => level != null ? level.getElevation() : 0;
            for (const wall of this.home.getWalls()) {
                if (shown(wall.getLevel())) {
                    const height = wall.getHeight();
                    const heightAtEnd = wall.getHeightAtEnd();
                    const top = Math.max(height != null ? height : this.home.getWallHeight(), heightAtEnd != null ? heightAtEnd : 0);
                    add(wall.getPoints(), elevationOf(wall.getLevel()), elevationOf(wall.getLevel()) + top);
                }
            }
            for (const room of this.home.getRooms()) {
                if (shown(room.getLevel())) {
                    // a room with a visible ceiling casts it: its level's height holds a pergola, a carport or a room with no wall (the ceiling of a room is its level's height up)
                    const level = room.getLevel();
                    add(room.getPoints(), elevationOf(level), elevationOf(level) + (room.isCeilingVisible() ? (level != null ? level.getHeight() : this.home.getWallHeight()) : 0));
                }
            }
            for (const piece of this.home.getFurniture()) {
                if (piece.isVisible() && shown(piece.getLevel())) {
                    add(piece.getPoints(), piece.getGroundElevation(), piece.getGroundElevation() + piece.getHeightInPlan());
                }
            }
            const empty = lower[0] > upper[0];
            const center = empty ? [0, 0, 0] : [0, 1, 2].map((i: number): number => (lower[i] + upper[i]) / 2);
            // the shadow map's width is the home's alone (sun accuracy, the audit's defect D5): the plants that cast, which reach 25 m from the home, used to widen it
            // five times, to texels of 2.4 cm at Medium. Their boxes only widen the depth range (the light sits beyond the farthest of them, so that the near plane
            // does not cut a tree between the sun and the home) and the footprint and the top the stretched far plane reads (ruling V9). A plant outside the map's width
            // casts no shadow; none that shades the home is, since the light is orthographic.
            const radius = (empty ? 0 : Math.sqrt([0, 1, 2].reduce((sum: number, i: number): number => sum + (upper[i] - lower[i]) * (upper[i] - lower[i]), 0)) / 2)
                + HomeLighting.SHADOW_MARGIN;
            let reach = radius;
            const casters = this.vegetation.getCasterBounds();
            if (casters != null) {
                for (const x of [casters[0], casters[3]]) {
                    for (const y of [casters[1], casters[4]]) {
                        for (const z of [casters[2], casters[5]]) {
                            reach = Math.max(reach, Math.sqrt((x - center[0]) * (x - center[0]) + (y - center[1]) * (y - center[1]) + (z - center[2]) * (z - center[2])));
                        }
                    }
                }
                for (let i = 0; i < 3; i++) {
                    lower[i] = Math.min(lower[i], casters[i]);
                    upper[i] = Math.max(upper[i], casters[i + 3]);
                }
            }
            fit = {center: center, radius: radius, distance: reach + HomeLighting.SHADOW_MARGIN, footprint: empty ? null : [lower[0], lower[2], upper[0], upper[2]],
                top: empty ? 0 : Math.max(0, upper[1])};
            const camera = this.sun.shadow.camera;
            camera.left = -radius;
            camera.right = radius;
            camera.top = radius;
            camera.bottom = -radius;
            camera.near = HomeLighting.SUN_SHADOW_NEAR;
            this.fit = fit;
            this.setNormalBias(radius);
        }
        return fit;
    }

    /**
     * Stretches the sun's shadow camera of <code>fit</code> along the sun's horizontal direction (ruling FW-1 of the lighting plan's final review, amending section 8):
     * a caster's top at <code>fit.top</code> above the ground casts a shadow that ends top / tan(elevation) past its foot, away from the light at <code>direction</code>,
     * at most {@link HomeLighting.SHADOW_REACH} cm. Such a shadow's end lies on the light's ray through the caster's top, so the map's width and height, which hold the
     * home, hold it too: only the far plane moves, to the farthest ground point a corner of the home's footprint reaches that way (plus the margin), never closer than the
     * home's sphere asks (r + the margin past the centre). The bias, a share of the depth from near to far, is scaled so that it stays the same length in the scene as
     * the unstretched camera's (the map's texels are unchanged): no new acne and no new gap under the casters. The projection is computed again only for another fit or
     * another far plane (a new projection draws all of the map: ShadowRegion compares the shadow's matrix).
     */
    private stretch(fit: HomeLighting.Fit, direction: number[]): void {
        const horizontal = Math.sqrt(direction[0] * direction[0] + direction[2] * direction[2]);
        const reach = direction[1] * HomeLighting.SHADOW_REACH > fit.top * horizontal ? fit.top * horizontal / direction[1] : HomeLighting.SHADOW_REACH;
        let beyond = fit.radius;
        const footprint = fit.footprint;
        if (footprint != null) {
            for (const x of [footprint[0], footprint[2]]) {
                for (const z of [footprint[1], footprint[3]]) {
                    // the depth past the centre of the ground point the shadow of the caster above (x, 0, z) ends at
                    const depth = (fit.center[0] - x) * direction[0] + fit.center[1] * direction[1] + (fit.center[2] - z) * direction[2] + reach * horizontal;
                    beyond = Math.max(beyond, depth);
                }
            }
        }
        const far = fit.distance + beyond + HomeLighting.SHADOW_MARGIN;
        if (fit !== this.stretchedFit || far !== this.stretchedFar) {
            this.stretchedFit = fit;
            this.stretchedFar = far;
            const camera = this.sun.shadow.camera;
            camera.far = far;
            camera.updateProjectionMatrix();
            const unstretched = 2 * fit.radius + 2 * HomeLighting.SHADOW_MARGIN;
            this.sun.shadow.bias = HomeLighting.SUN_SHADOW_BIAS * (unstretched - HomeLighting.SUN_SHADOW_NEAR) / (far - HomeLighting.SUN_SHADOW_NEAR);
        }
    }

    /**
     * Removes every listener this lighting added to the home, takes its lights, haze and environment out of the scene it lit, and frees the sky and its maps.
     */
    public dispose(): void {
        if (!this.disposed) {
            this.disposed = true;
            this.home.removePropertyChangeListener("CAMERA", this.changed);
            for (const camera of [this.home.getTopCamera(), this.home.getObserverCamera()]) {
                camera.removePropertyChangeListener("TIME", this.changed);
            }
            for (const property of HomeLighting.COMPASS_PROPERTIES) {
                this.home.getCompass().removePropertyChangeListener(property, this.changed);
            }
            for (const property of HomeLighting.ENVIRONMENT_PROPERTIES) {
                this.home.getEnvironment().removePropertyChangeListener(property, this.changed);
            }
            this.home.removeLevelsListener(this.levelsListener);
            for (const level of this.home.getLevels()) {
                level.removePropertyChangeListener(this.levelListener);
            }
            this.home.removeRoomsListener(this.roomsListener);
            for (const room of this.home.getRooms()) {
                room.removePropertyChangeListener(this.roomListener);
            }
            this.home.removeFurnitureListener(this.furnitureListener);
            for (const piece of this.home.getFurniture()) {
                this.listenToLamps(piece, false);
            }
            this.home.removePropertyChangeListener(ShadowLinesModel.PROPERTY, this.shadowLinesListener);
            this.home.removePropertyChangeListener(ShadowLinesModel.OUTSIDE, this.outsideListener);
            if (this.shadowLines != null) {
                this.shadowLines.dispose();
                this.shadowLines = null;
            }
            if (this.environmentTimer != null) {
                HomeLighting.cancel(this.environmentTimer);
                this.environmentTimer = null;
            }
            this.release();
            this.vegetation.dispose();
            this.sky.dispose();
            this.environment = null;
            this.changeListeners = [];
        }
    }

    /**
     * Takes the lights, the haze and the environment out of the scene this lighting lit, and lets go of its meshes (the view lit by another lighting, or by none).
     */
    public release(): void {
        const threeScene = this.threeScene;
        if (threeScene != null) {
            this.sun.removeFromParent();
            this.fill.removeFromParent();
            this.vegetation.group.removeFromParent();
            if (this.shadowLines != null) {
                this.shadowLines.attach(null);
            }
            this.backgroundSun.removeFromParent();
            this.backgroundFill.removeFromParent();
            for (const light of this.slots) {
                light.removeFromParent();
                light.dispose();
            }
            this.slots = [];
            this.level = null;
            this.meshes = {};
            this.shadowRegion.forget();
            this.materials = null;
            threeScene.scene.fog = null;
            threeScene.background.fog = null;
            threeScene.scene.environment = null;
            threeScene.background.environment = null;
            threeScene.setMeshListener(null);
            this.threeScene = null;
        }
    }

    private setRendererLook(renderer: HTMLCanvas3D.Renderer): void {
        // ACES changes the colours, which the even light is there to show
        const aces = this.settings.toneMapping === "aces" && !this.evenLight;
        renderer.toneMapping = aces ? Three.ACESFilmicToneMapping : Three.NeutralToneMapping;
        renderer.toneMappingExposure = this.getExposure();
        // the shadow maps are drawn when this lighting asks them (section 8), none at Low
        renderer.shadowMap.enabled = this.getQuality() !== "low" && !this.evenLight;
        renderer.shadowMap.autoUpdate = false;
        this.sky.setNeutral(!aces);
    }

    /**
     * Makes the environment map again when the sky, the ground colour, the quality or the renderer changed: at once the first time and for another renderer, else at
     * most every {@link HomeLighting.ENVIRONMENT_THROTTLE} ms, a timer asking the frame that makes the last one.
     */
    private updateEnvironment(renderer: HTMLCanvas3D.Renderer, state: SkyModel.State): void {
        const size = HomeLighting.ENVIRONMENT_SIZE[this.getQuality()];
        const groundColor = this.home.getEnvironment().getGroundColor();
        const key = this.look.key + "|" + groundColor + "|" + size;
        if (key === this.environmentKey && renderer === this.environmentRenderer) {
            return;
        }
        const now = HomeLighting.now();
        const wait = this.environmentMadeAt + HomeLighting.ENVIRONMENT_THROTTLE - now;
        if (renderer === this.environmentRenderer && wait > 0) {
            if (this.environmentTimer == null) {
                this.environmentTimer = HomeLighting.schedule((): void => {
                    this.environmentTimer = null;
                    this.changed();
                }, wait);
            }
            return;
        }
        const ground = SkyModel.linearColor(groundColor).map((value: number): number => value * state.groundBrightness);
        this.environment = this.sky.makeEnvironment(renderer, ground, size);
        this.environmentKey = key;
        this.environmentRenderer = renderer;
        this.environmentMadeAt = now;
        this.environmentMaps++;
    }

    /** Returns the look of the home now, computed again when the camera's time or the compass changed (the sun alone costs a dozen time zone reads). */
    private current(): HomeLighting.Look {
        const key = HomeLighting.keyOf(this.home);
        if (key !== this.look.key) {
            this.look = this.lookNow(key);
            this.shadowsDirty = true;
        }
        return this.look;
    }

    private lookNow(key: string): HomeLighting.Look {
        const compass = this.home.getCompass();
        const time = this.home.getCamera().getTime();
        // the light and the shadows take the apparent sun (refraction: 0.05 degrees at 17, 0.57 at the horizon), as the horizon gate does; the table is read at the geometric elevation
        const geometric = Astronomy.sunDirection(compass, time);
        const toSun = SkyModel.refractedDirection(geometric);
        const moon = Astronomy.moon(compass, time);
        const elevation = Math.asin(Math.max(-1, Math.min(1, geometric[1]))) * 180 / Math.PI;
        const state = SkyModel.at(elevation);
        this.sky.update(state, toSun, moon, Astronomy.siderealAngle(compass, time), compass.getLatitude(), compass.getNorthDirection());
        return {key: key, toSun: toSun, moon: moon, elevation: elevation, state: state};
    }

    private static keyOf(home: Home): string {
        const compass = home.getCompass();
        return home.getCamera().getTime() + "," + compass.getLatitude() + "," + compass.getLongitude() + "," + compass.getTimeZone() + ","
            + compass.getNorthDirection();
    }

    /** Sets <code>color</code> to the linear red, green and blue <code>values</code>. */
    private static setColor(color: ThreeTypes.Color, values: number[]): void {
        color.setRGB(values[0], values[1], values[2]);
    }
}

namespace HomeLighting {
    /**
     * The sun's apparent elevation (degrees, refraction included, {@link SkyModel.apparentElevation}) from which the light is the sun's (section 5.1); below, the
     * moon's while it is up: the horizon (sun accuracy, 2026-12-24: the sun no longer shines from -4 degrees, from under the ground).
     */
    export const SUN_LIGHT_FROM = 0;
    /** The channel value of the home's light colour that leaves the light as it is (Java's default 0xD0D0D0, ruling L-N). */
    export const LIGHT_COLOR_UNIT = 0xD0;
    /** The share of the even light ("No shade") that comes from the viewer, for the shapes; the rest is the same on every side. */
    export const EVEN_LIGHT_FROM_VIEWER = 0.2;
    /**
     * The environment map's size asked at each quality (section 8). Three.js 0.187's <code>PMREMGenerator</code> makes no map under 256 (its MIN_SIZE): Low's
     * 128 is drawn at 256, as Medium's.
     */
    export const ENVIRONMENT_SIZE: Readonly<Record<LightingSettings.Level, number>> = {low: 128, medium: 256, high: 256};
    /** The time (ms) at least between two environment maps (section 5.1). */
    export const ENVIRONMENT_THROTTLE = 150;
    /** The compass's properties that move the sun, the moon and the stars. */
    export const COMPASS_PROPERTIES: readonly string[] = ["LATITUDE", "LONGITUDE", "TIME_ZONE", "NORTH_DIRECTION"];
    /** The home environment's properties the lighting reads. */
    export const ENVIRONMENT_PROPERTIES: readonly string[] = ["LIGHT_COLOR", "SKY_TEXTURE", "GROUND_COLOR", "GROUND_TEXTURE"];
    /** The levels' properties that change what the sun's shadow is fitted to and the rooms the observer is in (fix round 1 of Task 3, review item 3). */
    export const LEVEL_PROPERTIES: readonly string[] = ["VISIBLE", "VIEWABLE", "ELEVATION", "ELEVATION_INDEX", "HEIGHT"];

    /** The shadows of a lamp (section 6): a cube map of 512, near 5 cm, far 3000 cm (past it nothing would stop the light), bias -0.0007, normal bias 2, PCF radius 2. */
    export const LAMP_SHADOW = {size: 512, near: 5, far: 3000, bias: -0.0007, normalBias: 2, radius: 2};
    /** How a lamp's light falls with the distance: physically, with no cut-off distance (section 6). */
    export const LAMP_DECAY = 2;
    /** The sun's (or the moon's) shadow map at Medium and High (section 8). */
    export const SUN_SHADOW: Readonly<Record<"medium" | "high", {size: number; radius: number}>> = {medium: {size: 2048, radius: 1}, high: {size: 4096, radius: 3}};
    export const SUN_SHADOW_BIAS = -0.0005;
    export const SUN_SHADOW_NORMAL_BIAS_TEXELS = 0.5;
    export const SUN_SHADOW_NEAR = 1;
    /** What the sun's shadow camera takes around the home (cm, section 8). */
    export const SHADOW_MARGIN = 100;
    /**
     * The longest shadow on the ground past a caster's foot that the sun's shadow camera reaches (cm; ruling FW-1, section 8): 100 m, a 2.5 m wall's shadow down to an
     * elevation of 1.4 degrees, a 10 m home's to 5.7 degrees. The map's size and texels do not depend on it: only the depth range, whose bias is kept the same length.
     */
    export const SHADOW_REACH = 10000;
    /** The distance (cm) within which a mesh of a lamp is its bulb: it glows and casts no shadow (section 6). */
    export const GLOW_DISTANCE = 15;
    /** The glow of a bulb: this times the lamp's power (section 6). */
    export const GLOW_INTENSITY = 2;
    /** The depth of the background's ground plane under its camera (<code>HomeComponent3D.createBackgroundNode</code>: y = -0.01). */
    export const BACKGROUND_GROUND_DEPTH = 0.01;

    /**
     * The sun's shadow fitted to the home: the centre of its sphere, the radius of the shadow camera, the light's distance from the centre, the footprint of the casters'
     * bounds on the ground ([min x, min z, max x, max z], <code>null</code> for an empty home) and the height of their top above the ground (0 at least).
     */
    export interface Fit {
        center: number[];
        radius: number;
        distance: number;
        footprint: number[] | null;
        top: number;
    }

    /** The sun, the moon and the sky model's look of the home at a camera's time and a compass (the key). */
    export interface Look {
        key: string;
        /** The direction toward the sun in the scene. */
        toSun: number[];
        moon: Astronomy.Moon;
        elevation: number;
        state: SkyModel.State;
    }

    /** The clock and the timers of the environment's throttle: seams for the tests. */
    export let now = (): number => Date.now();
    export let schedule = (callback: () => void, delay: number): number => setTimeout(callback, delay);
    export let cancel = (handle: number): void => clearTimeout(handle);
}
