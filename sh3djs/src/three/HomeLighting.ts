/*
 * HomeLighting.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the lighting of one home's 3D view, the real sun, moon and sky of its compass at its camera's time (the lighting
 * design, docs/superpowers/specs/2026-12-21-lighting-design.md, section 5.1 and section 8; the controller's rulings P-F5, P-F7 and P-F9 of the lighting plan).
 */

/**
 * The lighting of a home's 3D view: one directional light (the sun, else the moon, else off), the night floor, the sky light (an environment map made from the sky),
 * the haze and the exposure, all from the sky model at the sun's elevation; the realistic sky drawn behind the background; the lighting settings. It listens to the
 * home (the cameras' time, the current camera, the compass, the light and ground colours, the sky texture) and tells its change listeners when a frame is needed.
 */
class HomeLighting {
    private readonly home: Home;
    private readonly storage: Storage | null;
    private settings: LightingSettings.Values;
    private autoLevel: LightingSettings.Level = "medium";
    private readonly sky: ThreeSky = new ThreeSky();
    private readonly sun: ThreeTypes.DirectionalLight = new Three.DirectionalLight();
    private readonly backgroundSun: ThreeTypes.DirectionalLight = new Three.DirectionalLight();
    private readonly fill: ThreeTypes.AmbientLight = new Three.AmbientLight();
    private readonly backgroundFill: ThreeTypes.AmbientLight = new Three.AmbientLight();
    private readonly fog: ThreeTypes.FogExp2 = new Three.FogExp2(0xFFFFFF, 0);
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
    private disposed = false;
    private readonly changed = (): void => {
        for (const listener of this.changeListeners.slice()) {
            listener();
        }
    };
    private readonly meshListener: ThreeScene.MeshListener = {
        added: (): void => {
            this.shadowsDirty = true;
        },
        removed: (): void => {
            this.shadowsDirty = true;
        }
    };

    /**
     * Makes the lighting of <code>home</code>, whose settings are kept in <code>storage</code> (the page's <code>localStorage</code>; <code>null</code>: kept in this
     * lighting alone).
     */
    public constructor(home: Home, storage: Storage | null) {
        this.home = home;
        this.storage = storage;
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
        const changed = values.quality !== this.settings.quality || values.toneMapping !== this.settings.toneMapping || values.sky !== this.settings.sky;
        this.settings = {quality: values.quality, toneMapping: values.toneMapping, sky: values.sky};
        LightingSettings.write(this.storage, this.settings);
        if (changed) {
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

    /** Returns true when the background pass draws the realistic sky ({@link #getSkyScene}): the sky setting is realistic and the home has no sky texture. */
    public usesSkyScene(): boolean {
        return this.settings.sky === "realistic" && this.home.getEnvironment().getSkyTexture() == null;
    }

    /** Returns the scene of the realistic sky, drawn by the background pass before the background, whose own sky is then hidden (ruling P-F5). */
    public getSkyScene(): ThreeTypes.Scene {
        return this.sky.scene;
    }

    /** Returns the exposure of the tone mapping now. */
    public getExposure(): number {
        return this.current().state.exposure;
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
     * the graph's own lights are not built, the light, the night floor and the haze are added to the scene, a copy of the light and of the night floor to the
     * background (ruling P-F5), and this lighting is told the meshes made and removed. Call it before the scene's root is set. A scene configured before is let go.
     */
    public configure(renderer: HTMLCanvas3D.Renderer, threeScene: ThreeScene, materials: ThreeMaterials): void {
        if (this.threeScene !== threeScene) {
            this.release();
            this.threeScene = threeScene;
            threeScene.scene.add(this.sun, this.fill);
            threeScene.background.add(this.backgroundSun, this.backgroundFill);
            threeScene.scene.fog = this.fog;
            threeScene.setMeshListener(this.meshListener);
            this.environmentRenderer = null;
            this.shadowsDirty = true;
        }
        materials.setPhysical(true);
        threeScene.setSceneLights(false);
        this.setRendererLook(renderer, this.current().state);
    }

    /**
     * Sets, before a frame drawn by <code>renderer</code> with <code>camera</code>, the light, the night floor, the haze, the environment, the exposure and the tone
     * mapping of the home's sun and moon now, and the realistic sky.
     */
    public beforeRender(renderer: HTMLCanvas3D.Renderer, camera: ThreeTypes.PerspectiveCamera): void {
        const look = this.current();
        const state = look.state;
        this.setRendererLook(renderer, state);
        let direction = look.toSun;
        let color = state.sunColor;
        let intensity = state.sunIntensity;
        if (look.elevation < HomeLighting.SUN_LIGHT_FROM) {
            direction = look.moon.direction;
            color = SkyModel.linearColor(SkyModel.MOON_COLOR);
            intensity = SkyModel.moonLight(look.moon.elevation, look.moon.illuminated);
        }
        const lightColor = this.home.getEnvironment().getLightColor();
        const scale = [(lightColor >> 16) & 0xFF, (lightColor >> 8) & 0xFF, lightColor & 0xFF];
        const balance = state.whiteBalance;
        for (const light of [this.sun, this.backgroundSun]) {
            light.position.set(direction[0], direction[1], direction[2]);
            light.color.setRGB(color[0] * balance[0] * scale[0] / HomeLighting.LIGHT_COLOR_UNIT, color[1] * balance[1] * scale[1] / HomeLighting.LIGHT_COLOR_UNIT,
                color[2] * balance[2] * scale[2] / HomeLighting.LIGHT_COLOR_UNIT);
            light.intensity = intensity;
            // the scenes' world matrices are updated by hand (ThreeScene): the light's own
            light.updateMatrixWorld(true);
            light.target.updateMatrixWorld(true);
        }
        const ambient = SkyModel.linearColor(SkyModel.AMBIENT_COLOR);
        for (const fill of [this.fill, this.backgroundFill]) {
            fill.color.setRGB(ambient[0] * balance[0], ambient[1] * balance[1], ambient[2] * balance[2]);
            fill.intensity = Math.PI * state.ambientFill;
        }
        // the haze is applied after the tone mapping, in the output's colours: the horizon's own colour
        HomeLighting.setColor(this.fog.color, state.horizon);
        this.fog.density = state.hazeDensity;
        this.updateEnvironment(renderer, state);
        if (this.threeScene != null) {
            for (const scene of [this.threeScene.scene, this.threeScene.background]) {
                scene.environment = this.environment;
                scene.environmentIntensity = state.environmentIntensity;
            }
        }
        if (this.shadowsDirty) {
            this.shadowsDirty = false;
            if (renderer.shadowMap.enabled) {
                renderer.shadowMap.needsUpdate = true;
                this.shadowUpdates++;
            }
        }
    }

    /**
     * Takes the graphics context back after the browser lost it (ruling P-F9): the environment map is made again at the next frame and the shadow maps drawn again.
     */
    public contextRestored(): void {
        this.sky.forget();
        this.environment = null;
        this.environmentRenderer = null;
        this.shadowsDirty = true;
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
            if (this.environmentTimer != null) {
                HomeLighting.cancel(this.environmentTimer);
                this.environmentTimer = null;
            }
            this.release();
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
            this.backgroundSun.removeFromParent();
            this.backgroundFill.removeFromParent();
            threeScene.scene.fog = null;
            threeScene.scene.environment = null;
            threeScene.background.environment = null;
            threeScene.setMeshListener(null);
            this.threeScene = null;
        }
    }

    private setRendererLook(renderer: HTMLCanvas3D.Renderer, state: SkyModel.State): void {
        renderer.toneMapping = this.settings.toneMapping === "aces" ? Three.ACESFilmicToneMapping : Three.NeutralToneMapping;
        renderer.toneMappingExposure = state.exposure;
        this.sky.setNeutral(this.settings.toneMapping !== "aces");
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
        const toSun = Astronomy.sunDirection(compass, time);
        const moon = Astronomy.moon(compass, time);
        const elevation = Math.asin(Math.max(-1, Math.min(1, toSun[1]))) * 180 / Math.PI;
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
    /** The sun's elevation (degrees) from which the light is the sun's (section 5.1); below, the moon's while it is up. */
    export const SUN_LIGHT_FROM = -4;
    /** The channel value of the home's light colour that leaves the light as it is (Java's default 0xD0D0D0, ruling L-N). */
    export const LIGHT_COLOR_UNIT = 0xD0;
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
    export const ENVIRONMENT_PROPERTIES: readonly string[] = ["LIGHT_COLOR", "SKY_TEXTURE", "GROUND_COLOR"];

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
