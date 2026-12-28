/*
 * Converted from Sweet Home 3D JS 7.5.2's HomeComponent3D.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomeComponent3D.js
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 */

/**
 * A component that displays home walls, rooms and furniture with a 3D canvas.
 */
class HomeComponent3D implements View3D {
    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.View3D", "com.eteks.sweethome3d.viewcontroller.View"];
    /** How long a finger stays on an item before the disc of the long touch shows. */
    public static readonly LONG_TOUCH_DELAY: number = 200; // ms
    public static readonly DOUBLE_TOUCH_DELAY: number = 500; // ms

    private readonly home: Home;
    private readonly preferences: UserPreferences;
    public readonly canvas3D: HTMLCanvas3D;
    private readonly camera: View3DCamera;
    private readonly landscape: View3DLandscape;
    private readonly objects: HomeObjects3D;
    /** The lighting of the home: its real sun, moon and sky (docs/superpowers/specs/2026-12-21-lighting-design.md). */
    public readonly lighting: HomeLighting;
    /** The time and season bar over the view, with the light settings (the lighting design, section 9). */
    public readonly lightingBar: LightingBar;
    private readonly input: View3DInput;
    private readonly navigationPanel: View3DNavigationPanel;
    private readonly actionMap: View3DKeys.ActionMap;
    private readonly inputMap: View3DKeys.InputMap;
    private cameraUpdatePending: boolean = false;

    /**
     * Creates a 3D component on the canvas whose id is given.
     * @param object3dFactory  what makes the 3D objects of the home, <code>null</code> for the default factory
     */
    public constructor(canvasId: string, home: Home, preferences: UserPreferences, object3dFactory: Object3DBranchFactory | null, controller: HomeController3D) {
        this.home = home;
        this.preferences = preferences;
        this.canvas3D = new HTMLCanvas3D(canvasId);
        const canvas = this.canvas3D.getHTMLElement();
        this.actionMap = View3DKeys.actions(controller);
        this.inputMap = View3DKeys.keys(PlanComponent.getSystem());
        this.input = new View3DInput(this, home, preferences, controller);
        this.navigationPanel = new View3DNavigationPanel(canvas, this.input, this.callAction);
        this.setNavigationPanelVisible(preferences.isNavigationPanelVisible());
        window.addEventListener("resize", this.windowResized);
        canvas.addEventListener("keydown", this.keyDown);
        canvas.addEventListener("keyup", this.keyUp);

        const extent = new HomeExtent(home);
        this.camera = new View3DCamera(this.canvas3D, extent, home.getCamera());
        home.getCamera().addPropertyChangeListener(this.cameraChanged);
        home.addPropertyChangeListener("CAMERA", this.cameraReplaced);

        this.lighting = new HomeLighting(home, HomeComponent3D.getStorage(), preferences.getTexturesCatalog(), preferences.getFurnitureCatalog(), preferences.getLanguage());
        this.lighting.addChangeListener(this.lightingChanged);
        this.canvas3D.setLighting(this.lighting);
        this.lightingBar = new LightingBar(home, this.lighting, Dom.parentOf(canvas), preferences.getLanguage());
        this.lightingBar.setViewHeight(canvas.clientHeight);

        this.landscape = new View3DLandscape(home);
        this.objects = new HomeObjects3D(home, object3dFactory ?? new Object3DBranchFactory(preferences), extent, this.landscape.updateGround);
        const root = new Group3D();
        for (const node of [this.landscape.background, this.landscape.ground, this.objects.root]) {
            root.addChild(node);
        }
        for (const light of this.landscape.lights) {
            root.addChild(light);
        }
        this.canvas3D.setScene(root);

        for (const property of HomeComponent3D.WATCHED_PREFERENCES) {
            preferences.addPropertyChangeListener(property, this.preferencesChanged);
        }
    }

    private static readonly WATCHED_PREFERENCES: UserPreferences.Property[] = ["NAVIGATION_PANEL_VISIBLE", "EDITING_IN_3D_VIEW_ENABLED", "UNIT", "DEFAULT_FONT_NAME"];

    /** Returns where the settings of the lighting are kept, <code>null</code> when the browser refuses it. */
    private static getStorage(): Storage | null {
        try {
            return window.localStorage;
        } catch {
            return null;
        }
    }

    /**
     * Returns the HTML element used to view this component at screen.
     */
    public getHTMLElement(): HTMLCanvasElement {
        return this.canvas3D.getHTMLElement();
    }

    /**
     * Disposes the 3D shapes geometries displayed by this component.
     */
    public disposeGeometries(): void {
        const structure = View3DLandscape.structureOf(this.home);
        if (structure != null) {
            ModelManager.getInstance().unloadModel(structure, true);
        }
        ModelManager.getInstance().disposeGeometries(this.canvas3D.getScene());
    }

    /**
     * Updates 3D component aspect and navigation panel after a resize.
     */
    public revalidate(): void {
        this.navigationPanel.updateLocation();
        this.canvas3D.updateViewportSize();
    }

    private readonly windowResized = (): void => {
        this.revalidate();
        this.lightingBar.setViewHeight(this.canvas3D.getHTMLElement().clientHeight);
    };

    private setNavigationPanelVisible(visible: boolean): void {
        this.navigationPanel.setVisible(visible);
        if (visible) {
            this.revalidate();
        }
    }

    /**
     * Frees listeners and canvas data.
     */
    public dispose(): void {
        const canvas = this.getHTMLElement();
        this.home.getCamera().removePropertyChangeListener(this.cameraChanged);
        this.home.removePropertyChangeListener("CAMERA", this.cameraReplaced);
        this.camera.stop();
        this.landscape.dispose();
        this.objects.dispose();
        this.input.dispose();
        window.removeEventListener("resize", this.windowResized);
        canvas.removeEventListener("keydown", this.keyDown);
        canvas.removeEventListener("keyup", this.keyUp);
        this.navigationPanel.dispose();
        for (const property of HomeComponent3D.WATCHED_PREFERENCES) {
            this.preferences.removePropertyChangeListener(property, this.preferencesChanged);
        }
        this.lightingBar.dispose();
        this.lighting.removeChangeListener(this.lightingChanged);
        this.lighting.dispose();
        this.canvas3D.clear();
    }

    private readonly preferencesChanged = (ev: PropertyChangeEvent): void => {
        switch (ev.getPropertyName()) {
            case "NAVIGATION_PANEL_VISIBLE":
                this.setNavigationPanelVisible(this.preferences.isNavigationPanelVisible());
                break;
            case "EDITING_IN_3D_VIEW_ENABLED":
                this.objects.updateWithGroups(this.home.getSelectedItems());
                break;
            default:
                this.objects.update(this.home.getDimensionLines());
                break;
        }
    };

    private readonly lightingChanged = (): void => {
        this.canvas3D.repaint();
    };

    /** Moves the point of view later to let finish camera changes. */
    private readonly cameraChanged = (): void => {
        if (!this.cameraUpdatePending) {
            this.cameraUpdatePending = true;
            window.setTimeout(() => {
                this.camera.moveTo(this.home.getCamera());
                this.cameraUpdatePending = false;
            }, 0);
        }
    };

    private readonly cameraReplaced = (ev: PropertyChangeEvent): void => {
        this.camera.jumpTo(this.home.getCamera());
        // Add camera change listener to new active camera
        (ev.getOldValue() as Camera).removePropertyChangeListener(this.cameraChanged);
        this.home.getCamera().addPropertyChangeListener(this.cameraChanged);
    };

    private readonly keyDown = (ev: KeyboardEvent): void => {
        if (!JSDialog.hasKeys()) {
            this.callAction(ev, KeyStrokes.getKeyStrokeForEvent(ev, "keydown"));
        }
    };

    private readonly keyUp = (ev: KeyboardEvent): void => {
        this.callAction(ev, KeyStrokes.getKeyStrokeForEvent(ev, "keyup"));
    };

    /** Runs the action bound to the key stroke in parameter. */
    private readonly callAction = (ev: Event, keyStroke: string): void => {
        const action = this.inputMap[keyStroke];
        if (action !== undefined) {
            this.actionMap[action]();
            ev.stopPropagation();
        }
    };

    /**
     * Returns the action map of this component.
     */
    public getActionMap(): View3DKeys.ActionMap {
        return this.actionMap;
    }

    /**
     * Returns the input map of this component.
     */
    public getInputMap(): View3DKeys.InputMap {
        return this.inputMap;
    }

    /**
     * Returns the closest home item displayed at client coordinates (x, y), or <code>null</code> if not found.
     */
    public getClosestItemAt(x: number, y: number): Selectable | null {
        return this.objects.getItem(this.canvas3D.getClosestShapeAt(x, y));
    }

    /**
     * Returns the closest home item displayed at component coordinates (x, y), or <code>null</code> if not found.
     */
    public getClosestSelectableItemAt(x: number, y: number): Selectable | null {
        const rect = this.getHTMLElement().getBoundingClientRect();
        return this.getClosestItemAt(x + rect.left, y + rect.top);
    }

    /**
     * Returns the 3D point matching the point (x, y) in component coordinates space.
     */
    private convertPixelLocationToVirtualWorldPoint(x: number, y: number): Float32Array {
        // See http://webglfactory.blogspot.com/2011/05/how-to-convert-world-to-screen.html
        const transform = this.canvas3D.getVirtualWorldToImageTransform(mat4.create());
        mat4.invert(transform, transform);
        mat4.mul(transform, this.canvas3D.getViewPlatformTransform(mat4.create()), transform);

        const rect = this.getHTMLElement().getBoundingClientRect();
        const point = vec3.fromValues((x / rect.width - 0.5) * 2, (0.5 - y / rect.height) * 2, 0);
        vec3.transformMat4(point, point, transform);
        return point;
    }

    /**
     * Returns the coordinates of the 3D point matching the point (x, y) in component coordinates space.
     */
    public convertPixelLocationToVirtualWorld(x: number, y: number): number[] {
        const point = this.convertPixelLocationToVirtualWorldPoint(x, y);
        return [point[0], point[2], point[1]];
    }

    /**
     * Returns the coordinates intersecting the floor of the selected level in the direction
     * joining camera location and component coordinates (x, y).
     */
    public getVirtualWorldPointAt(x: number, y: number, elevation: number): number[] {
        const point = this.convertPixelLocationToVirtualWorldPoint(x, y);
        const camera = this.home.getCamera();
        const eye = vec3.fromValues(camera.getX(), camera.getZ(), camera.getY());
        const direction = vec3.sub(vec3.create(), point, eye);
        // If direction points to the sky, negate it to point to the ground
        const down = direction[1] > 0 ? -direction[1] : direction[1];

        // Compute coordinates of the intersection point between the line joining
        // eye and the given point with the plan y = elevation
        // Parametric equation of the line
        // x = point.x + t . direction.x
        // y = point.y + t . direction.y
        // z = point.z + t . direction.z
        const t = (elevation - point[1]) / down;
        return [point[0] + t * direction[0], point[2] + t * direction[2], elevation];
    }
}
