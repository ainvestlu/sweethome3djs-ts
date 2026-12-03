/*
 * Converted from the Sweet Home 3D 7.5 Java sources with JSweet 3.2.0 on 2026-11-22, modified for sweethome3djs-ts (docs/FORK.md).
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
 * A MVC controller for the home 3D view.
 * @author Emmanuel Puybaret
 */
class HomeController3D implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController3D";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    /** Private in Java; the nested states read it, as Java's inner classes do. */
    readonly home: Home;

    /** Private in Java; the nested states read it. */
    readonly preferences: UserPreferences;

    /** Private in Java; the nested states read it (<code>getView()</code>). */
    readonly viewFactory: ViewFactory;

    private readonly contentManager: ContentManager | null;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport | null;

    /** Private in Java; the editing state reads it. */
    readonly planController: PlanController | null;

    private home3DView: View | null = null;

    private readonly topCameraState: HomeController3D.CameraControllerState;

    private readonly observerCameraState: HomeController3D.CameraControllerState;

    private cameraState: HomeController3D.CameraControllerState | null = null;

    /**
     * Creates the controller of home 3D view.
     * @param home the home edited by this controller and its view
     * @java HomeController3D(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager,javax.swing.undo.UndoableEditSupport)
     */
    public constructor(...args: HomeController3D.PreferencesArguments);
    /**
     * Creates the controller of home 3D view.
     * @param home the home edited by this controller and its view
     * @java HomeController3D(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.viewcontroller.PlanController,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager,javax.swing.undo.UndoableEditSupport)
     */
    public constructor(...args: HomeController3D.PlanControllerArguments);
    public constructor(...args: HomeController3D.Arguments) {
        // form 2 (docs/AUDIT.md): the six-argument shape is this(home, preferences, viewFactory, contentManager, undoSupport) and the plan controller (HC3:100-109)
        if (args.length === 6) {
            const [home, planController, preferences, viewFactory, contentManager, undoSupport] = args;
            this.home = home;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.contentManager = contentManager;
            this.undoSupport = undoSupport;
            this.planController = planController;
        } else {
            const [home, preferences, viewFactory, contentManager, undoSupport] = args;
            this.home = home;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.contentManager = contentManager;
            this.undoSupport = undoSupport;
            this.planController = null;
        }
        // Initialize states
        this.topCameraState = new HomeController3D.TopCameraState(this, this.preferences);
        this.observerCameraState = new HomeController3D.ObserverCameraState(this);
        // Set default state
        this.setCameraState(this.home.getCamera() === this.home.getTopCamera() ? this.topCameraState : this.observerCameraState);
        this.addModelListeners(this.home);
    }

    /** Add listeners to model to update camera position accordingly. */
    private addModelListeners(home: Home): void {
        home.addPropertyChangeListener("CAMERA", () => {
            this.setCameraState(home.getCamera() === home.getTopCamera() ? this.topCameraState : this.observerCameraState);
        });
        // Add listeners to adjust observer camera elevation when the elevation of the selected level or the level selection change
        const levelElevationChangeListener = (ev: PropertyChangeEvent): void => {
            if ("ELEVATION" === ev.getPropertyName() && home.getEnvironment().isObserverCameraElevationAdjusted()) {
                // float sums, each rounded to a float (defect 408)
                home.getObserverCamera().setZ(Math.max(this.getObserverCameraMinimumElevation(home),
                    Math.fround(Math.fround(home.getObserverCamera().getZ() + Float.unbox(ev.getNewValue(), 'the return value of "java.beans.PropertyChangeEvent.getNewValue()"'))
                        - Float.unbox(ev.getOldValue(), 'the return value of "java.beans.PropertyChangeEvent.getOldValue()"'))));
            }
        };
        const initialSelectedLevel = home.getSelectedLevel();
        if (initialSelectedLevel != null) {
            initialSelectedLevel.addPropertyChangeListener(levelElevationChangeListener);
        }
        home.addPropertyChangeListener("SELECTED_LEVEL", (ev: PropertyChangeEvent) => {
            const oldSelectedLevel = ev.getOldValue() as Level | null;
            const selectedLevel = home.getSelectedLevel();
            if (home.getEnvironment().isObserverCameraElevationAdjusted()) {
                home.getObserverCamera().setZ(Math.max(this.getObserverCameraMinimumElevation(home),
                    Math.fround(Math.fround(home.getObserverCamera().getZ() + (selectedLevel == null ? 0 : selectedLevel.getElevation()))
                        - (oldSelectedLevel == null ? 0 : oldSelectedLevel.getElevation()))));
            }
            if (oldSelectedLevel != null) {
                oldSelectedLevel.removePropertyChangeListener(levelElevationChangeListener);
            }
            if (selectedLevel != null) {
                selectedLevel.addPropertyChangeListener(levelElevationChangeListener);
            }
        });
        // Add a listener to home to update visible levels according to selected level
        const selectedLevelListener = (): void => {
            const levels = home.getLevels();
            const selectedLevel = home.getSelectedLevel();
            let visible = true;
            for (const level of levels) {
                level.setVisible(visible);
                if (level === selectedLevel && !home.getEnvironment().isAllLevelsVisible()) {
                    visible = false;
                }
            }
        };
        home.addPropertyChangeListener("SELECTED_LEVEL", selectedLevelListener);
        home.getEnvironment().addPropertyChangeListener("ALL_LEVELS_VISIBLE", selectedLevelListener);
    }

    private getObserverCameraMinimumElevation(home: Home): number {
        const levels = home.getLevels();
        return levels.length === 0 ? 10 : Math.fround(10 + levels[0].getElevation()); // a float (defect 416)
    }

    /** Returns the view associated with this controller. */
    public getView(): View {
        // Create view lazily only once it's needed
        if (this.home3DView == null) {
            this.home3DView = this.viewFactory.createView3D(this.home, this.preferences, this);
        }
        return this.home3DView;
    }

    /** Changes home camera for {@link Home#getTopCamera() top camera}. */
    public viewFromTop(): void {
        this.home.setCamera(this.home.getTopCamera());
    }

    /** Changes home camera for {@link Home#getObserverCamera() observer camera}. */
    public viewFromObserver(): void {
        this.home.setCamera(this.home.getObserverCamera());
    }

    /** Stores a clone of the current camera in home under the given <code>name</code>. */
    public storeCamera(name: string): void {
        const camera = this.home.getCamera().duplicate() as Camera;
        camera.setName(name);
        const storedCameras = this.home.getStoredCameras().slice(0);
        // Don't keep two cameras with the same name or the same location
        for (let i = storedCameras.length - 1; i >= 0; i--) {
            const storedCamera = storedCameras[i];
            if (name == null) {
                throw new TypeError('Cannot invoke "String.equals(Object)" because "name" is null'); // defect 409
            }
            if (name === storedCamera.getName()
                || (camera.getX() === storedCamera.getX()
                    && camera.getY() === storedCamera.getY()
                    && camera.getZ() === storedCamera.getZ()
                    && camera.getPitch() === storedCamera.getPitch()
                    && camera.getYaw() === storedCamera.getYaw()
                    && camera.getFieldOfView() === storedCamera.getFieldOfView()
                    && camera.getTime() === storedCamera.getTime()
                    && camera.getLens() === storedCamera.getLens()
                    && camera.getRenderer() === storedCamera.getRenderer())) {
                storedCameras.splice(i, 1);
            }
        }
        storedCameras.splice(0, 0, camera);
        // Ensure home stored cameras don't contain more cameras than allowed
        while (storedCameras.length > this.preferences.getStoredCamerasMaxCount()) {
            storedCameras.splice(storedCameras.length - 1, 1);
        }
        this.home.setStoredCameras(storedCameras);
    }

    /** Switches to observer or top camera and move camera to the values as the current camera. */
    public goToCamera(camera: Camera): void {
        if (camera instanceof ObserverCamera) {
            this.viewFromObserver();
        } else {
            this.viewFromTop();
        }
        this.getCameraState().goToCamera(camera);
        // Reorder cameras
        const storedCameras = this.home.getStoredCameras().slice(0);
        const index = storedCameras.indexOf(camera);
        if (index >= 0) {
            storedCameras.splice(index, 1);
        }
        storedCameras.splice(0, 0, camera);
        this.home.setStoredCameras(storedCameras);
    }

    /** Deletes the given list of cameras from the ones stored in home. */
    public deleteCameras(cameras: Camera[]): void {
        const homeStoredCameras = this.home.getStoredCameras();
        if (cameras == null) {
            throw new TypeError('Cannot invoke "java.util.List.size()" because "cameras" is null'); // defect 410
        }
        if (homeStoredCameras.length < cameras.length) {
            // Java's ArrayList(int) refuses a negative capacity (defect 410)
            throw new IllegalArgumentException("Illegal Capacity: " + (homeStoredCameras.length - cameras.length));
        }
        // Build a list of cameras that will contain only the cameras not in the camera list in parameter
        const storedCameras: Camera[] = [];
        for (const camera of homeStoredCameras) {
            if (cameras.indexOf(camera) < 0) {
                storedCameras.push(camera);
            }
        }
        this.home.setStoredCameras(storedCameras);
    }

    /** Makes all levels visible. */
    public displayAllLevels(): void {
        this.home.getEnvironment().setAllLevelsVisible(true);
    }

    /** Makes the selected level and below visible. */
    public displaySelectedLevel(): void {
        this.home.getEnvironment().setAllLevelsVisible(false);
    }

    /** Controls the edition of 3D attributes. */
    public modifyAttributes(): void {
        new Home3DAttributesController(this.home, this.preferences, this.viewFactory, this.contentManager, this.undoSupport).displayView(this.getView());
    }

    /** Changes current state of controller. */
    private setCameraState(state: HomeController3D.CameraControllerState): void {
        if (this.cameraState != null) {
            this.cameraState.exit();
        }
        this.cameraState = state;
        this.cameraState.enter();
    }

    /** The current state, which the constructor has set before any command can reach it. */
    private getCameraState(): HomeController3D.CameraControllerState {
        return this.cameraState as HomeController3D.CameraControllerState;
    }

    /**
     * Moves home camera of <code>delta</code>.
     * @param delta  the value in cm that the camera should move forward (with a negative delta) or backward (with a positive delta)
     */
    public moveCamera(delta: number): void {
        this.getCameraState().moveCamera(delta);
    }

    /**
     * Moves home camera sideways of <code>delta</code>.
     * @param delta  the value in cm that the camera should move left (with a negative delta) or right (with a positive delta)
     */
    public moveCameraSideways(delta: number): void {
        this.getCameraState().moveCameraSideways(delta);
    }

    /**
     * Elevates home camera of <code>delta</code>.
     * @param delta the value in cm that the camera should move down (with a negative delta) or up (with a positive delta)
     */
    public elevateCamera(delta: number): void {
        this.getCameraState().elevateCamera(delta);
    }

    /**
     * Rotates home camera yaw angle of <code>delta</code> radians.
     * @param delta  the value in rad that the camera should turn around yaw axis
     */
    public rotateCameraYaw(delta: number): void {
        this.getCameraState().rotateCameraYaw(delta);
    }

    /**
     * Rotates home camera pitch angle of <code>delta</code> radians.
     * @param delta  the value in rad that the camera should turn around pitch axis
     */
    public rotateCameraPitch(delta: number): void {
        this.getCameraState().rotateCameraPitch(delta);
    }

    /**
     * Modifies home camera field of view of <code>delta</code>.
     * @param delta  the value in rad that should be added the field of view to get a narrower view (with a negative delta) or a wider view (with a positive delta)
     */
    public modifyFieldOfView(delta: number): void {
        this.getCameraState().modifyFieldOfView(delta);
    }

    /** Processes a mouse button pressed event. */
    public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, alignmentActivated: boolean, duplicationActivated: boolean,
                      magnetismToggled: boolean, pointerType: View.PointerType | null): void {
        this.getCameraState().pressMouse(x, y, clickCount, shiftDown, alignmentActivated, duplicationActivated, magnetismToggled, pointerType);
    }

    /** Processes a mouse button released event. */
    public releaseMouse(x: number, y: number): void {
        this.getCameraState().releaseMouse(x, y);
    }

    /** Processes a mouse button moved event. */
    public moveMouse(x: number, y: number): void {
        this.getCameraState().moveMouse(x, y);
    }

    /** Returns <code>true</code> if this controller is moving items. */
    public isEditingState(): boolean {
        return this.getCameraState().isEditingState();
    }

    /** Escapes of current editing action. */
    public escape(): void {
        this.getCameraState().escape();
    }

    /**
     * Toggles temporary magnetism feature of user preferences during editing action.
     * @param magnetismToggled if <code>true</code> then magnetism feature is toggled.
     */
    public toggleMagnetism(magnetismToggled: boolean): void {
        this.getCameraState().toggleMagnetism(magnetismToggled);
    }

    /**
     * Activates or deactivates alignment feature during editing action.
     * @param alignmentActivated if <code>true</code> then alignment is active.
     */
    public setAlignmentActivated(alignmentActivated: boolean): void {
        this.getCameraState().setAlignmentActivated(alignmentActivated);
    }

    /**
     * Activates or deactivates duplication feature during editing action.
     * @param duplicationActivated if <code>true</code> then duplication is active.
     */
    public setDuplicationActivated(duplicationActivated: boolean): void {
        this.getCameraState().setDuplicationActivated(duplicationActivated);
    }

    /** Returns the observer camera state. Protected in Java. */
    public getObserverCameraState(): HomeController3D.CameraControllerState {
        return this.observerCameraState;
    }

    /** Returns the top camera state. Protected in Java. */
    public getTopCameraState(): HomeController3D.CameraControllerState {
        return this.topCameraState;
    }
}

namespace HomeController3D {
    /** HC3:75-79. */
    export type PreferencesArguments = [home: Home, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null,
        undoSupport: javax.swing.undo.UndoableEditSupport | null];

    /** HC3:100-105. */
    export type PlanControllerArguments = [home: Home, planController: PlanController | null, preferences: UserPreferences, viewFactory: ViewFactory,
        contentManager: ContentManager | null, undoSupport: javax.swing.undo.UndoableEditSupport | null];

    /** The arguments of any of the constructors. */
    export type Arguments = PreferencesArguments | PlanControllerArguments;

    /** Controller state classes super class. */
    export abstract class CameraControllerState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController3D.CameraControllerState";

        public enter(): void {
        }

        public exit(): void {
        }

        public moveCamera(delta: number): void {
        }

        public moveCameraSideways(delta: number): void {
        }

        public elevateCamera(delta: number): void {
        }

        public rotateCameraYaw(delta: number): void {
        }

        public rotateCameraPitch(delta: number): void {
        }

        public modifyFieldOfView(delta: number): void {
        }

        public goToCamera(camera: Camera): void {
        }

        public isEditingState(): boolean {
            return false;
        }

        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, alignmentActivated: boolean, duplicationActivated: boolean,
                          magnetismToggled: boolean, pointerType: View.PointerType | null): void {
        }

        public releaseMouse(x: number, y: number): void {
        }

        public moveMouse(x: number, y: number): void {
        }

        public escape(): void {
        }

        public toggleMagnetism(magnetismToggled: boolean): void {
        }

        public setAlignmentActivated(alignmentActivated: boolean): void {
        }

        public setDuplicationActivated(duplicationActivated: boolean): void {
        }

        public setEditionActivated(editionActivated: boolean): void {
        }
    }

    /**
     * Preferences property listener bound to top camera state with a weak reference to avoid strong link between user preferences and top camera
     * state. The core holds the state strongly: nothing in the JS edition clears a reference (ruling V3-E, as FurnitureCatalogController's listeners).
     */
    export class UserPreferencesChangeListener {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController3D.UserPreferencesChangeListener";

        private readonly topCameraState: HomeController3D.TopCameraState;

        public constructor(topCameraState: HomeController3D.TopCameraState) {
            this.topCameraState = topCameraState;
        }

        public propertyChange(ev: PropertyChangeEvent): void {
            const preferences = ev.getSource() as UserPreferences;
            this.topCameraState.setAerialViewCenteredOnSelectionEnabled(preferences.isAerialViewCenteredOnSelectionEnabled());
        }
    }

    /** Returns <code>true</code> if <code>view</code> lists the interface View3D, as Java's <code>view instanceof View3D</code>. */
    function isView3D(view: View): view is View3D {
        const type = view.constructor as HomeObject.JavaClass;
        return type.__interfaces != null && type.__interfaces.indexOf("com.eteks.sweethome3d.viewcontroller.View3D") >= 0;
    }

    /** Controller state handling mouse events to edit home items. */
    export abstract class EditingCameraState extends HomeController3D.CameraControllerState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController3D.EditingCameraState";

        /** The controller whose home, preferences, view and plan controller this state uses: the outer instance of Java's inner class, which JSweet passes first as `__parent`. */
        protected readonly controller: HomeController3D;

        private cameraMoved = false;

        private mouseMoved = false;

        private elevationActivated = false;

        private rotationActivated = false;

        private lastMousePressedPoint3D: number[] | null = null;

        private distancesRatio = 0;

        private yLastMousePress = 0;

        private angleMousePress: number | null = null;

        private alignmentActivated = false;

        private duplicationActivated = false;

        private magnetismToggled = false;

        private pointerType: View.PointerType | null = null;

        private movedItems: HomePieceOfFurniture[] | null = null;

        private closestMovedPiece: HomePieceOfFurniture | null = null;

        private movedItemsStartPoint: number[] | null = null;

        private movedItemsDeltaX: number | null = null;

        private movedItemsDeltaY: number | null = null;

        public constructor(__parent: HomeController3D) {
            super();
            this.controller = __parent;
        }

        /** Returns the 3D view, when it is a View3D (creating it if need be, as Java's <code>getView() instanceof View3D</code> does), else <code>null</code>. */
        private getView3D(): View3D | null {
            const view = this.controller.getView();
            return isView3D(view) ? view : null;
        }

        /** Returns <code>true</code> if this controller is moving items. */
        public isEditingState(): boolean {
            return this.movedItems != null;
        }

        public moveCamera(delta: number): void {
            this.cameraMoved = true;
        }

        public moveCameraSideways(delta: number): void {
            this.cameraMoved = true;
        }

        public elevateCamera(delta: number): void {
            this.cameraMoved = true;
        }

        public rotateCameraYaw(delta: number): void {
            this.cameraMoved = true;
        }

        public rotateCameraPitch(delta: number): void {
            this.cameraMoved = true;
        }

        public modifyFieldOfView(delta: number): void {
            this.cameraMoved = true;
        }

        public goToCamera(camera: Camera): void {
            this.cameraMoved = true;
        }

        /** Processes a mouse button pressed event. */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, alignmentActivated: boolean, duplicationActivated: boolean,
                          magnetismToggled: boolean, pointerType: View.PointerType | null): void {
            x = Math.fround(x);
            y = Math.fround(y);
            const home = this.controller.home;
            const planController = this.controller.planController;
            if (planController != null && this.controller.preferences.isEditingIn3DViewEnabled()) {
                const view3D = this.getView3D();
                if (view3D != null && !planController.isModificationState()) {
                    if (clickCount === 1) {
                        const closestItem = view3D.getClosestSelectableItemAt(Math.roundToInt(x), Math.roundToInt(y));
                        const allSelectedItems: Selectable[] = [];
                        const selectedItems = home.getSelectedItems();
                        for (const item of selectedItems) {
                            if (item instanceof HomeFurnitureGroup) {
                                allSelectedItems.push(...item.getAllFurniture());
                            } else {
                                allSelectedItems.push(item);
                            }
                        }
                        if (closestItem != null && allSelectedItems.indexOf(closestItem) >= 0
                            && planController.isItemMovable(closestItem)
                            && closestItem instanceof HomePieceOfFurniture) {
                            const movedItems: HomePieceOfFurniture[] = [];
                            for (const item of selectedItems) {
                                if (planController.isItemMovable(item) && item instanceof HomePieceOfFurniture) {
                                    movedItems.push(item);
                                }
                            }
                            this.movedItems = movedItems;

                            this.elevationActivated = !alignmentActivated && duplicationActivated;
                            this.rotationActivated = alignmentActivated && duplicationActivated;
                            if (this.elevationActivated || this.rotationActivated) {
                                if (selectedItems.length > 1) {
                                    this.elevationActivated = false;
                                    this.rotationActivated = false;
                                }
                            }

                            this.closestMovedPiece = closestItem;
                            const camera = home.getCamera();
                            const elevationLastMousePressed = Math.fround(closestItem.getGroundElevation()
                                + Math.fround(closestItem.getHeightInPlan() / 2 * Math.fround(Math.cos(camera.getPitch()))));
                            const lastMousePressedPoint3D = view3D.convertPixelLocationToVirtualWorld(Math.roundToInt(x), Math.roundToInt(y));
                            this.lastMousePressedPoint3D = lastMousePressedPoint3D;
                            // float differences, squares, sums and roots (defect 413)
                            const dx = Math.fround(camera.getX() - closestItem.getX());
                            const dy = Math.fround(camera.getY() - closestItem.getY());
                            const dz = Math.fround(camera.getZ() - elevationLastMousePressed);
                            const cameraToClosestPieceDistance = Math.fround(Math.sqrt(Math.fround(Math.fround(Math.fround(dx * dx) + Math.fround(dy * dy))
                                + Math.fround(dz * dz))));
                            const px = Math.fround(camera.getX() - lastMousePressedPoint3D[0]);
                            const py = Math.fround(camera.getY() - lastMousePressedPoint3D[1]);
                            const pz = Math.fround(camera.getZ() - lastMousePressedPoint3D[2]);
                            const cameraToMousePressedPoint3DDistance = Math.fround(Math.sqrt(Math.fround(Math.fround(Math.fround(px * px)
                                + Math.fround(py * py)) + Math.fround(pz * pz))));
                            // Prepare Thales ratio
                            this.distancesRatio = Math.fround(cameraToClosestPieceDistance / cameraToMousePressedPoint3DDistance);
                            this.movedItemsDeltaX = null;
                            this.movedItemsDeltaY = null;
                        }
                    } else if (clickCount === 2 && home.getSelectedItems().length !== 0) {
                        planController.modifySelectedItem();
                    }

                    this.mouseMoved = false;
                    this.cameraMoved = false;
                    this.yLastMousePress = y;
                    this.alignmentActivated = alignmentActivated;
                    this.duplicationActivated = duplicationActivated;
                    this.magnetismToggled = magnetismToggled;
                    this.pointerType = pointerType;
                }
            }
        }

        /** Processes a mouse button released event. */
        public releaseMouse(x: number, y: number): void {
            x = Math.fround(x);
            y = Math.fround(y);
            const home = this.controller.home;
            const planController = this.controller.planController;
            if (planController != null && this.controller.preferences.isEditingIn3DViewEnabled()) {
                const view3D = this.getView3D();
                if (view3D != null) {
                    if (this.movedItems != null && this.movedItemsDeltaY != null) {
                        // Simulate a mouse release in the plan; the start point and the deltas are set together with the delta of y
                        const startPoint = this.movedItemsStartPoint as number[];
                        planController.releaseMouse(Math.fround(startPoint[0] + (this.movedItemsDeltaX as number)), Math.fround(startPoint[1] + this.movedItemsDeltaY));
                        planController.setFeedbackDisplayed(true);
                    } else if (!planController.isModificationState() && !this.mouseMoved && !this.cameraMoved) {
                        let item = view3D.getClosestSelectableItemAt(Math.roundToInt(x), Math.roundToInt(y));
                        if (item != null && home.isBasePlanLocked() && planController.isItemPartOfBasePlan(item)) {
                            item = null;
                        }
                        if (this.alignmentActivated) {
                            // Shift pressed without move
                            if (item != null) {
                                const selectedItems = home.getSelectedItems().slice(0);
                                if (selectedItems.indexOf(item) >= 0) {
                                    home.deselectItem(item);
                                } else {
                                    selectedItems.push(item);
                                    home.setSelectedItems(selectedItems);
                                }
                            }
                        } else if (item != null) {
                            home.setSelectedItems([item]);
                        } else {
                            home.setSelectedItems([]);
                        }
                    }
                    this.movedItems = null;
                    this.closestMovedPiece = null;
                    this.elevationActivated = false;
                    this.rotationActivated = false;
                }
            }
        }

        /** Processes a mouse button moved event. */
        public moveMouse(x: number, y: number): void {
            x = Math.fround(x);
            y = Math.fround(y);
            const home = this.controller.home;
            const planController = this.controller.planController;
            const movedItems = this.movedItems;
            if (planController != null && this.controller.preferences.isEditingIn3DViewEnabled() && movedItems != null) {
                // The pieces and the points below are set by the press that made movedItems
                const view3D = this.getView3D() as View3D;
                let startPoint = this.movedItemsStartPoint;
                if (this.movedItemsDeltaY == null) {
                    const closestMovedPiece = this.closestMovedPiece as HomePieceOfFurniture;
                    startPoint = this.rotationActivated
                        ? movedItems[0].getPoints()[0] // Use rotation indicator as first point (rotated item can be a piece or a group)
                        : [closestMovedPiece.getX(), closestMovedPiece.getY()];
                    this.movedItemsStartPoint = startPoint;
                    this.angleMousePress = null;
                    planController.setFeedbackDisplayed(false);
                    planController.moveMouse(startPoint[0], startPoint[1]);
                    planController.pressMouse$float$float$int$boolean$boolean$boolean$boolean(startPoint[0], startPoint[1], 1, false, false,
                        this.duplicationActivated, this.magnetismToggled);
                    if (this.elevationActivated) {
                        // Force piece elevation state in plan controller
                        planController.setState(planController.getPieceOfFurnitureElevationState());
                    } else if (this.rotationActivated) {
                        // Force piece rotation state in plan controller
                        planController.setState(planController.getPieceOfFurnitureRotationState());
                    } else {
                        home.setSelectedItems(movedItems);
                        // Force selection move state in plan controller
                        planController.setState(planController.getSelectionMoveState());
                        planController.setAlignmentActivated(this.alignmentActivated);
                    }
                }
                const start = startPoint as number[];

                if (this.rotationActivated && this.angleMousePress == null) {
                    // float differences of the point and the center of the piece (defect 413)
                    this.angleMousePress = Math.fround(Math.atan2(Math.fround(start[1] - movedItems[0].getY()), Math.fround(start[0] - movedItems[0].getX())));
                    if (this.pointerType === View.PointerType.TOUCH) {
                        // Consider that mouse press was finally at the second touched point
                        this.lastMousePressedPoint3D = view3D.convertPixelLocationToVirtualWorld(Math.roundToInt(x), Math.roundToInt(y));
                    }
                }

                const point = view3D.convertPixelLocationToVirtualWorld(Math.roundToInt(x), Math.roundToInt(y));
                const lastPoint = this.lastMousePressedPoint3D as number[];
                if (this.rotationActivated) {
                    const newAngle = Math.fround((this.angleMousePress as number)
                        - Math.fround(Math.fround(Math.fround(point[0] - lastPoint[0]) * this.distancesRatio) / 50));
                    const indicatorCenterDistance = Math.fround(java.awt.geom.Point2D.distance(movedItems[0].getX(), movedItems[0].getY(), start[0], start[1]));
                    this.movedItemsDeltaX = Math.fround(Math.fround(movedItems[0].getX() + Math.fround(indicatorCenterDistance * Math.fround(Math.cos(newAngle)))) - start[0]);
                    this.movedItemsDeltaY = Math.fround(Math.fround(movedItems[0].getY() + Math.fround(indicatorCenterDistance * Math.fround(Math.sin(newAngle)))) - start[1]);
                } else if (this.elevationActivated) {
                    this.movedItemsDeltaX = 0;
                    this.movedItemsDeltaY = Math.fround(Math.fround(Math.fround(lastPoint[2] - point[2]) * this.distancesRatio)
                        + Math.fround(Math.fround(y - this.yLastMousePress) * Math.fround(1 - Math.cos(home.getCamera().getPitch()))));
                } else {
                    this.movedItemsDeltaX = Math.fround(Math.fround(point[0] - lastPoint[0]) * this.distancesRatio);
                    this.movedItemsDeltaY = Math.fround(Math.fround(point[1] - lastPoint[1]) * this.distancesRatio);
                }
                planController.moveMouse(Math.fround(start[0] + this.movedItemsDeltaX), Math.fround(start[1] + this.movedItemsDeltaY));
            }
            this.mouseMoved = true;
        }

        /** Escapes of current editing action. */
        public escape(): void {
            const planController = this.controller.planController;
            if (planController != null && this.controller.preferences.isEditingIn3DViewEnabled()) {
                this.movedItems = null;
                planController.escape();
            }
        }

        /**
         * Toggles temporary magnetism feature of user preferences during editing action.
         * @param magnetismToggled if <code>true</code> then magnetism feature is toggled.
         */
        public toggleMagnetism(magnetismToggled: boolean): void {
            const planController = this.controller.planController;
            if (planController != null && this.controller.preferences.isEditingIn3DViewEnabled()) {
                this.magnetismToggled = magnetismToggled;
                planController.toggleMagnetism(magnetismToggled);
            }
        }

        /**
         * Activates or deactivates alignment feature during editing action.
         * @param alignmentActivated if <code>true</code> then alignment is active.
         */
        public setAlignmentActivated(alignmentActivated: boolean): void {
            const planController = this.controller.planController;
            if (planController != null && this.controller.preferences.isEditingIn3DViewEnabled()) {
                if (this.pointerType === View.PointerType.TOUCH
                    && alignmentActivated
                    && this.controller.home.getSelectedItems().length === 1
                    && !this.mouseMoved) {
                    this.elevationActivated = true;
                    this.rotationActivated = false;
                }
                this.alignmentActivated = alignmentActivated;
                planController.setAlignmentActivated(alignmentActivated);
            }
        }

        /**
         * Activates or deactivates duplication feature during editing action.
         * @param duplicationActivated if <code>true</code> then duplication is active.
         */
        public setDuplicationActivated(duplicationActivated: boolean): void {
            const planController = this.controller.planController;
            if (planController != null && this.controller.preferences.isEditingIn3DViewEnabled()) {
                if (this.pointerType === View.PointerType.TOUCH
                    && duplicationActivated
                    && this.controller.home.getSelectedItems().length === 1) {
                    if (this.elevationActivated && !this.mouseMoved) {
                        this.elevationActivated = false;
                        this.rotationActivated = true;
                    } else {
                        // Java's compound assignments throw on a start point or a delta that no move has set
                        if (this.movedItemsStartPoint == null) {
                            throw new TypeError('Cannot load from float array because "this.movedItemsStartPoint" is null');
                        }
                        if (this.movedItemsDeltaX == null) {
                            throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because "this.movedItemsDeltaX" is null');
                        }
                        this.movedItemsStartPoint[0] = Math.fround(this.movedItemsStartPoint[0] + this.movedItemsDeltaX);
                        // the delta of y is set with the delta of x
                        this.movedItemsStartPoint[1] = Math.fround(this.movedItemsStartPoint[1] + (this.movedItemsDeltaY as number));
                        this.angleMousePress = null;
                    }
                }
                this.duplicationActivated = duplicationActivated;
                if (!this.elevationActivated) {
                    planController.setDuplicationActivated(duplicationActivated);
                }
            }
        }
    }

    /** Top camera controller state. */
    export class TopCameraState extends HomeController3D.EditingCameraState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController3D.TopCameraState";

        private readonly MIN_WIDTH = 100;

        private readonly MIN_DEPTH = this.MIN_WIDTH;

        private readonly MIN_HEIGHT = 20;

        private topCamera: Camera | null = null;

        private aerialViewBoundsLowerPoint: number[] | null = null;

        private aerialViewBoundsUpperPoint: number[] | null = null;

        private minDistanceToAerialViewCenter = 0;

        private maxDistanceToAerialViewCenter = 0;

        /** Package-private in Java: the preferences listener sets it. */
        aerialViewCenteredOnSelectionEnabled = false;

        private previousSelectionEmpty = false;

        private distanceToCenterWithSelection = -1;

        private readonly objectChangeListener: Home.Listener;

        private readonly levelsListener: CollectionListener<Level>;

        private readonly wallsListener: CollectionListener<Wall>;

        private readonly furnitureListener: CollectionListener<HomePieceOfFurniture>;

        private readonly roomsListener: CollectionListener<Room>;

        private readonly polylinesListener: CollectionListener<Polyline>;

        private readonly dimensionLinesListener: CollectionListener<DimensionLine>;

        private readonly labelsListener: CollectionListener<Label>;

        private readonly selectionListener: SelectionListener;

        private readonly userPreferencesChangeListener: HomeController3D.UserPreferencesChangeListener;

        public constructor(__parent: HomeController3D, preferences: UserPreferences) {
            super(__parent);
            this.objectChangeListener = () => {
                this.updateCameraFromHomeBounds(false, false);
            };
            this.levelsListener = (ev: CollectionEvent<Level>) => {
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    ev.getItem().addPropertyChangeListener(this.objectChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    ev.getItem().removePropertyChangeListener(this.objectChangeListener);
                }
                this.updateCameraFromHomeBounds(false, false);
            };
            this.wallsListener = (ev: CollectionEvent<Wall>) => {
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    ev.getItem().addPropertyChangeListener(this.objectChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    ev.getItem().removePropertyChangeListener(this.objectChangeListener);
                }
                this.updateCameraFromHomeBounds(false, false);
            };
            this.furnitureListener = (ev: CollectionEvent<HomePieceOfFurniture>) => {
                const home = this.controller.home;
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    this.addPropertyChangeListener(ev.getItem(), this.objectChangeListener);
                    this.updateCameraFromHomeBounds(home.getFurniture().length === 1 && home.getWalls().length === 0 && home.getRooms().length === 0, false);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    this.removePropertyChangeListener(ev.getItem(), this.objectChangeListener);
                    this.updateCameraFromHomeBounds(false, false);
                }
            };
            this.roomsListener = (ev: CollectionEvent<Room>) => {
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    ev.getItem().addPropertyChangeListener(this.objectChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    ev.getItem().removePropertyChangeListener(this.objectChangeListener);
                }
                this.updateCameraFromHomeBounds(false, false);
            };
            this.polylinesListener = (ev: CollectionEvent<Polyline>) => {
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    ev.getItem().addPropertyChangeListener(this.objectChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    ev.getItem().removePropertyChangeListener(this.objectChangeListener);
                }
                this.updateCameraFromHomeBounds(false, false);
            };
            this.dimensionLinesListener = (ev: CollectionEvent<DimensionLine>) => {
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    ev.getItem().addPropertyChangeListener(this.objectChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    ev.getItem().removePropertyChangeListener(this.objectChangeListener);
                }
                this.updateCameraFromHomeBounds(false, false);
            };
            this.labelsListener = (ev: CollectionEvent<Label>) => {
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    ev.getItem().addPropertyChangeListener(this.objectChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    ev.getItem().removePropertyChangeListener(this.objectChangeListener);
                }
                this.updateCameraFromHomeBounds(false, false);
            };
            this.selectionListener = {
                selectionChanged: (ev: SelectionEvent) => {
                    const selectionEmpty = (ev.getSelectedItems() as unknown[]).length === 0; // a selection event always lists its items
                    this.updateCameraFromHomeBounds(false, this.previousSelectionEmpty && !selectionEmpty);
                    this.previousSelectionEmpty = selectionEmpty;
                }
            };
            this.userPreferencesChangeListener = new HomeController3D.UserPreferencesChangeListener(this);
        }

        private addPropertyChangeListener(piece: HomePieceOfFurniture, listener: Home.Listener): void {
            if (piece instanceof HomeFurnitureGroup) {
                for (const child of piece.getFurniture()) {
                    this.addPropertyChangeListener(child, listener);
                }
            } else {
                piece.addPropertyChangeListener(listener);
            }
        }

        private removePropertyChangeListener(piece: HomePieceOfFurniture, listener: Home.Listener): void {
            if (piece instanceof HomeFurnitureGroup) {
                for (const child of piece.getFurniture()) {
                    this.removePropertyChangeListener(child, listener);
                }
            } else {
                piece.removePropertyChangeListener(listener);
            }
        }

        public enter(): void {
            const home = this.controller.home;
            const preferences = this.controller.preferences;
            this.topCamera = home.getCamera();
            this.previousSelectionEmpty = home.getSelectedItems().length === 0;
            this.aerialViewCenteredOnSelectionEnabled = preferences.isAerialViewCenteredOnSelectionEnabled();
            this.updateCameraFromHomeBounds(false, false);
            for (const level of home.getLevels()) {
                level.addPropertyChangeListener(this.objectChangeListener);
            }
            home.addLevelsListener(this.levelsListener);
            for (const wall of home.getWalls()) {
                wall.addPropertyChangeListener(this.objectChangeListener);
            }
            home.addWallsListener(this.wallsListener);
            for (const piece of home.getFurniture()) {
                this.addPropertyChangeListener(piece, this.objectChangeListener);
            }
            home.addFurnitureListener(this.furnitureListener);
            for (const room of home.getRooms()) {
                room.addPropertyChangeListener(this.objectChangeListener);
            }
            home.addRoomsListener(this.roomsListener);
            for (const polyline of home.getPolylines()) {
                polyline.addPropertyChangeListener(this.objectChangeListener);
            }
            home.addPolylinesListener(this.polylinesListener);
            for (const dimensionLine of home.getDimensionLines()) {
                dimensionLine.addPropertyChangeListener(this.objectChangeListener);
            }
            home.addDimensionLinesListener(this.dimensionLinesListener);
            for (const label of home.getLabels()) {
                label.addPropertyChangeListener(this.objectChangeListener);
            }
            home.addLabelsListener(this.labelsListener);
            home.addSelectionListener(this.selectionListener);
            preferences.addPropertyChangeListener("AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED", this.userPreferencesChangeListener);
        }

        /** Sets whether aerial view should be centered on selection or not. */
        public setAerialViewCenteredOnSelectionEnabled(aerialViewCenteredOnSelectionEnabled: boolean): void {
            this.aerialViewCenteredOnSelectionEnabled = aerialViewCenteredOnSelectionEnabled;
            this.updateCameraFromHomeBounds(false, false);
        }

        /** Updates camera location from home bounds. */
        private updateCameraFromHomeBounds(firstPieceOfFurnitureAddedToEmptyHome: boolean, selectionChange: boolean): void {
            if (!this.isEditingState()) {
                if (this.aerialViewBoundsLowerPoint == null) {
                    this.updateAerialViewBoundsFromHomeBounds(this.aerialViewCenteredOnSelectionEnabled);
                }
                let distanceToCenter: number;
                if (selectionChange
                    && this.controller.preferences.isAerialViewCenteredOnSelectionEnabled()
                    && this.distanceToCenterWithSelection !== -1) {
                    distanceToCenter = this.distanceToCenterWithSelection;
                } else {
                    distanceToCenter = this.getCameraToAerialViewCenterDistance();
                }
                if (this.controller.home.getSelectedItems().length !== 0) {
                    this.distanceToCenterWithSelection = distanceToCenter;
                }
                this.updateAerialViewBoundsFromHomeBounds(this.aerialViewCenteredOnSelectionEnabled);
                this.updateCameraIntervalToAerialViewCenter();
                this.placeCameraAt(distanceToCenter, firstPieceOfFurnitureAddedToEmptyHome);
            }
        }

        /** The bounds of the aerial view, set by <code>updateAerialViewBoundsFromHomeBounds</code> before any use. */
        private getBounds(): { lower: number[], upper: number[] } {
            return { lower: this.aerialViewBoundsLowerPoint as number[], upper: this.aerialViewBoundsUpperPoint as number[] };
        }

        /** The camera of the home this state is entered for. */
        private getTopCamera(): Camera {
            return this.topCamera as Camera;
        }

        /**
         * Returns the middle of the aerial view bounds on the given axis, as Java's <code>(lower [axis] + upper [axis]) / 2</code> with floats
         * (the float sum halved is a float).
         */
        private aerialViewCenter(axis: number): number {
            const { lower, upper } = this.getBounds();
            return Math.fround(lower[axis] + upper[axis]) / 2;
        }

        /** Returns the distance between the current camera location and home bounds center. */
        private getCameraToAerialViewCenterDistance(): number {
            const topCamera = this.getTopCamera();
            return Math.fround(Math.sqrt(Math.pow(Math.fround(this.aerialViewCenter(0) - topCamera.getX()), 2)
                + Math.pow(Math.fround(this.aerialViewCenter(1) - topCamera.getY()), 2)
                + Math.pow(Math.fround(this.aerialViewCenter(2) - topCamera.getZ()), 2)));
        }

        /** Sets the bounds that includes walls, furniture and rooms, or only selected items if <code>centerOnSelection</code> is <code>true</code>. */
        private updateAerialViewBoundsFromHomeBounds(centerOnSelection: boolean): void {
            const home = this.controller.home;
            this.aerialViewBoundsLowerPoint = null;
            this.aerialViewBoundsUpperPoint = null;
            let selectedItems: Selectable[] = [];
            if (centerOnSelection) {
                selectedItems = [];
                for (const item of Home.getSubList<Selectable & Elevatable>(home.getSelectedItems(), "com.eteks.sweethome3d.model.Elevatable")) {
                    if (this.isItemAtVisibleLevel(item)
                        && (!(item instanceof HomePieceOfFurniture) || item.isVisible())
                        && (!(item instanceof Polyline) || item.isVisibleIn3D())
                        && (!(item instanceof DimensionLine) || item.isVisibleIn3D())
                        && (!(item instanceof Label) || item.getPitch() != null)) {
                        selectedItems.push(item);
                    }
                }
            }
            const selectionEmpty = selectedItems.length === 0 || !centerOnSelection;

            // Compute plan bounds to include rooms, walls and furniture
            let containsVisibleWalls = false;
            for (const wall of selectionEmpty ? home.getWalls() : Home.getWallsSubList(selectedItems)) {
                if (this.isItemAtVisibleLevel(wall)) {
                    containsVisibleWalls = true;

                    const level = wall.getLevel();
                    const wallElevation = level != null ? level.getElevation() : 0;
                    const minZ = selectionEmpty ? 0 : wallElevation;

                    const height = wall.getHeight();
                    let maxZ: number;
                    if (height != null) {
                        maxZ = wallElevation + height;
                    } else {
                        maxZ = wallElevation + home.getWallHeight();
                    }
                    const heightAtEnd = wall.getHeightAtEnd();
                    if (heightAtEnd != null) {
                        maxZ = Math.max(maxZ, wallElevation + heightAtEnd);
                    }
                    for (const point of wall.getPoints()) {
                        this.updateAerialViewBounds(point[0], point[1], minZ, maxZ);
                    }
                }
            }

            for (const piece of selectionEmpty ? home.getFurniture() : Home.getFurnitureSubList(selectedItems)) {
                if (piece.isVisible() && this.isItemAtVisibleLevel(piece)) {
                    let minZ: number;
                    let maxZ: number;
                    if (selectionEmpty) {
                        minZ = Math.max(0, piece.getGroundElevation());
                        maxZ = Math.max(0, piece.getGroundElevation() + piece.getHeightInPlan());
                    } else {
                        minZ = piece.getGroundElevation();
                        maxZ = piece.getGroundElevation() + piece.getHeightInPlan();
                    }
                    for (const point of piece.getPoints()) {
                        this.updateAerialViewBounds(point[0], point[1], minZ, maxZ);
                    }
                }
            }

            for (const room of selectionEmpty ? home.getRooms() : Home.getRoomsSubList(selectedItems)) {
                if (this.isItemAtVisibleLevel(room)) {
                    let minZ = 0;
                    let maxZ = this.MIN_HEIGHT;
                    const roomLevel = room.getLevel();
                    if (roomLevel != null) {
                        minZ = roomLevel.getElevation() - roomLevel.getFloorThickness();
                        maxZ = roomLevel.getElevation();
                        if (selectionEmpty) {
                            minZ = Math.max(0, minZ);
                            maxZ = Math.max(this.MIN_HEIGHT, roomLevel.getElevation());
                        }
                    }
                    for (const point of room.getPoints()) {
                        this.updateAerialViewBounds(point[0], point[1], minZ, maxZ);
                    }
                }
            }

            for (const polyline of selectionEmpty ? home.getPolylines() : Home.getPolylinesSubList(selectedItems)) {
                if (polyline.isVisibleIn3D() && this.isItemAtVisibleLevel(polyline)) {
                    let minZ: number;
                    let maxZ: number;
                    if (selectionEmpty) {
                        minZ = Math.max(0, polyline.getGroundElevation());
                        maxZ = Math.max(this.MIN_HEIGHT, polyline.getGroundElevation());
                    } else {
                        minZ = maxZ = polyline.getGroundElevation();
                    }
                    for (const point of polyline.getPoints()) {
                        this.updateAerialViewBounds(point[0], point[1], minZ, maxZ);
                    }
                }
            }

            for (const dimensionLine of selectionEmpty ? home.getDimensionLines() : Home.getDimensionLinesSubList(selectedItems)) {
                if (dimensionLine.isVisibleIn3D() && this.isItemAtVisibleLevel(dimensionLine)) {
                    const level = dimensionLine.getLevel();
                    const levelElevation = level != null ? level.getElevation() : 0;
                    let minZ: number;
                    let maxZ: number;
                    if (selectionEmpty) {
                        minZ = Math.max(0, levelElevation + dimensionLine.getElevationStart());
                        maxZ = Math.max(this.MIN_HEIGHT, levelElevation + dimensionLine.getElevationEnd());
                    } else {
                        minZ = levelElevation + dimensionLine.getElevationStart();
                        maxZ = levelElevation + dimensionLine.getElevationEnd();
                    }
                    for (const point of dimensionLine.getPoints()) {
                        this.updateAerialViewBounds(point[0], point[1], minZ, maxZ);
                    }
                }
            }

            for (const label of selectionEmpty ? home.getLabels() : Home.getLabelsSubList(selectedItems)) {
                if (label.getPitch() != null && this.isItemAtVisibleLevel(label)) {
                    let minZ: number;
                    let maxZ: number;
                    if (selectionEmpty) {
                        minZ = Math.max(0, label.getGroundElevation());
                        maxZ = Math.max(this.MIN_HEIGHT, label.getGroundElevation());
                    } else {
                        minZ = maxZ = label.getGroundElevation();
                    }
                    for (const point of label.getPoints()) {
                        this.updateAerialViewBounds(point[0], point[1], minZ, maxZ);
                    }
                }
            }

            if (this.aerialViewBoundsLowerPoint == null) {
                this.aerialViewBoundsLowerPoint = [0, 0, 0];
                this.aerialViewBoundsUpperPoint = [this.MIN_WIDTH, this.MIN_DEPTH, this.MIN_HEIGHT];
            } else if (containsVisibleWalls && selectionEmpty) {
                // If home contains walls, ensure bounds are always minimum 1 meter wide centered in middle of 3D view
                const { lower, upper } = this.getBounds();
                if (this.MIN_WIDTH > Math.fround(upper[0] - lower[0])) { // a float difference (defect 415)
                    lower[0] = Math.fround(this.aerialViewCenter(0) - this.MIN_WIDTH / 2);
                    upper[0] = Math.fround(lower[0] + this.MIN_WIDTH);
                }
                if (this.MIN_DEPTH > Math.fround(upper[1] - lower[1])) { // a float difference (defect 415)
                    lower[1] = Math.fround(this.aerialViewCenter(1) - this.MIN_DEPTH / 2);
                    upper[1] = Math.fround(lower[1] + this.MIN_DEPTH);
                }
                if (this.MIN_HEIGHT > Math.fround(upper[2] - lower[2])) { // a float difference (defect 415)
                    lower[2] = Math.fround(this.aerialViewCenter(2) - this.MIN_HEIGHT / 2);
                    upper[2] = Math.fround(lower[2] + this.MIN_HEIGHT);
                }
            }
        }

        /** Adds the point at the given coordinates to aerial view bounds; <code>minZ</code> and <code>maxZ</code> are floats, as Java's parameters (defect 411). */
        private updateAerialViewBounds(x: number, y: number, minZ: number, maxZ: number): void {
            minZ = Math.fround(minZ);
            maxZ = Math.fround(maxZ);
            if (this.aerialViewBoundsLowerPoint == null) {
                this.aerialViewBoundsLowerPoint = [x, y, minZ];
                this.aerialViewBoundsUpperPoint = [x, y, maxZ];
            } else {
                const { lower, upper } = this.getBounds();
                lower[0] = Math.min(lower[0], x);
                upper[0] = Math.max(upper[0], x);
                lower[1] = Math.min(lower[1], y);
                upper[1] = Math.max(upper[1], y);
                lower[2] = Math.min(lower[2], minZ);
                upper[2] = Math.max(upper[2], maxZ);
            }
        }

        /** Returns <code>true</code> if the given <code>item</code> is at a visible level. */
        private isItemAtVisibleLevel(item: Elevatable): boolean {
            const level = item.getLevel();
            return level == null || level.isViewableAndVisible();
        }

        /** Updates the minimum and maximum distances of the camera to the center of the aerial view. */
        private updateCameraIntervalToAerialViewCenter(): void {
            const { lower, upper } = this.getBounds();
            const homeBoundsWidth = Math.fround(upper[0] - lower[0]);
            const homeBoundsDepth = Math.fround(upper[1] - lower[1]);
            const homeBoundsHeight = Math.fround(upper[2] - lower[2]);
            // float products and sums, the root cast to a float and halved (a float halved is exact; defect 411)
            const halfDiagonal = Math.fround(Math.sqrt(Math.fround(Math.fround(Math.fround(homeBoundsWidth * homeBoundsWidth)
                + Math.fround(homeBoundsDepth * homeBoundsDepth)) + Math.fround(homeBoundsHeight * homeBoundsHeight)))) / 2;
            this.minDistanceToAerialViewCenter = Math.fround(halfDiagonal * Math.fround(1.05));
            this.maxDistanceToAerialViewCenter = Math.max(Math.fround(5 * this.minDistanceToAerialViewCenter), 5000);
        }

        public moveCamera(delta: number): void {
            delta = Math.fround(delta);
            super.moveCamera(delta);
            // Use a 5 times bigger delta for top camera move
            delta = Math.fround(delta * 5);
            const newDistanceToCenter = this.getCameraToAerialViewCenterDistance() - delta;
            this.placeCameraAt(newDistanceToCenter, false);
        }

        public placeCameraAt(distanceToCenter: number, firstPieceOfFurnitureAddedToEmptyHome: boolean): void {
            distanceToCenter = Math.fround(distanceToCenter);
            // Check camera is always outside the sphere centered in home center and with a radius equal to minimum distance
            distanceToCenter = Math.max(distanceToCenter, this.minDistanceToAerialViewCenter);
            // Check camera isn't too far
            distanceToCenter = Math.min(distanceToCenter, this.maxDistanceToAerialViewCenter);
            if (firstPieceOfFurnitureAddedToEmptyHome) {
                // Get closer to the first piece of furniture added to an empty home when that is small
                distanceToCenter = Math.min(distanceToCenter, Math.fround(3 * this.minDistanceToAerialViewCenter));
            }
            const topCamera = this.getTopCamera();
            const distanceToCenterAtGroundLevel = distanceToCenter * Math.cos(topCamera.getPitch());
            topCamera.setX(this.aerialViewCenter(0) + Math.fround(Math.sin(topCamera.getYaw()) * distanceToCenterAtGroundLevel));
            topCamera.setY(this.aerialViewCenter(1) - Math.fround(Math.cos(topCamera.getYaw()) * distanceToCenterAtGroundLevel));
            topCamera.setZ(this.aerialViewCenter(2) + Math.fround(Math.fround(Math.sin(topCamera.getPitch())) * distanceToCenter));
        }

        public rotateCameraYaw(delta: number): void {
            delta = Math.fround(delta);
            super.rotateCameraYaw(delta);
            const topCamera = this.getTopCamera();
            const newYaw = Math.fround(topCamera.getYaw() + delta);
            const distanceToCenterAtGroundLevel = this.getCameraToAerialViewCenterDistance() * Math.cos(topCamera.getPitch());
            // Change camera yaw and location so user turns around home
            topCamera.setYaw(newYaw);
            topCamera.setX(this.aerialViewCenter(0) + Math.fround(Math.sin(newYaw) * distanceToCenterAtGroundLevel));
            topCamera.setY(this.aerialViewCenter(1) - Math.fround(Math.cos(newYaw) * distanceToCenterAtGroundLevel));
        }

        public rotateCameraPitch(delta: number): void {
            delta = Math.fround(delta);
            super.rotateCameraPitch(delta);
            const topCamera = this.getTopCamera();
            let newPitch = Math.fround(topCamera.getPitch() + delta);
            // Check new pitch is between 0 and PI / 2
            newPitch = Math.max(newPitch, 0);
            newPitch = Math.min(newPitch, Math.fround(Math.PI) / 2);
            // Compute new z to keep the same distance to view center
            const distanceToCenter = this.getCameraToAerialViewCenterDistance();
            const distanceToCenterAtGroundLevel = distanceToCenter * Math.cos(newPitch);
            // Change camera pitch
            topCamera.setPitch(newPitch);
            topCamera.setX(this.aerialViewCenter(0) + Math.fround(Math.sin(topCamera.getYaw()) * distanceToCenterAtGroundLevel));
            topCamera.setY(this.aerialViewCenter(1) - Math.fround(Math.cos(topCamera.getYaw()) * distanceToCenterAtGroundLevel));
            topCamera.setZ(this.aerialViewCenter(2) + Math.fround(distanceToCenter * Math.sin(newPitch)));
        }

        public goToCamera(camera: Camera): void {
            super.goToCamera(camera);
            const topCamera = this.getTopCamera();
            topCamera.setCamera(camera);
            topCamera.setTime(camera.getTime());
            topCamera.setLens(camera.getLens());
            topCamera.setRenderer(camera.getRenderer());
            this.updateCameraFromHomeBounds(false, false);
        }

        public releaseMouse(x: number, y: number): void {
            super.releaseMouse(x, y);
            this.updateCameraFromHomeBounds(false, false);
        }

        public exit(): void {
            const home = this.controller.home;
            this.topCamera = null;
            for (const wall of home.getWalls()) {
                wall.removePropertyChangeListener(this.objectChangeListener);
            }
            home.removeWallsListener(this.wallsListener);
            for (const piece of home.getFurniture()) {
                this.removePropertyChangeListener(piece, this.objectChangeListener);
            }
            home.removeFurnitureListener(this.furnitureListener);
            for (const room of home.getRooms()) {
                room.removePropertyChangeListener(this.objectChangeListener);
            }
            home.removeRoomsListener(this.roomsListener);
            for (const polyline of home.getPolylines()) {
                polyline.removePropertyChangeListener(this.objectChangeListener);
            }
            home.removePolylinesListener(this.polylinesListener);
            for (const dimensionLine of home.getDimensionLines()) {
                dimensionLine.removePropertyChangeListener(this.objectChangeListener);
            }
            home.removeDimensionLinesListener(this.dimensionLinesListener);
            for (const label of home.getLabels()) {
                label.removePropertyChangeListener(this.objectChangeListener);
            }
            home.removeLabelsListener(this.labelsListener);
            for (const level of home.getLevels()) {
                level.removePropertyChangeListener(this.objectChangeListener);
            }
            home.removeLevelsListener(this.levelsListener);
            home.removeSelectionListener(this.selectionListener);
            this.controller.preferences.removePropertyChangeListener("AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED", this.userPreferencesChangeListener);
        }
    }

    /** Observer camera controller state. */
    export class ObserverCameraState extends HomeController3D.EditingCameraState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController3D.ObserverCameraState";

        private observerCamera: ObserverCamera | null = null;

        private readonly levelElevationChangeListener: Home.Listener;

        private readonly levelsListener: CollectionListener<Level>;

        public constructor(__parent: HomeController3D) {
            super(__parent);
            this.levelElevationChangeListener = (ev: PropertyChangeEvent) => {
                if ("ELEVATION" === ev.getPropertyName()) {
                    this.updateCameraMinimumElevation();
                }
            };
            this.levelsListener = (ev: CollectionEvent<Level>) => {
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    ev.getItem().addPropertyChangeListener(this.levelElevationChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    ev.getItem().removePropertyChangeListener(this.levelElevationChangeListener);
                }
                this.updateCameraMinimumElevation();
            };
        }

        /** The camera of the home this state is entered for. */
        private getObserverCamera(): ObserverCamera {
            return this.observerCamera as ObserverCamera;
        }

        public enter(): void {
            const home = this.controller.home;
            this.observerCamera = home.getCamera() as ObserverCamera;
            for (const level of home.getLevels()) {
                level.addPropertyChangeListener(this.levelElevationChangeListener);
            }
            home.addLevelsListener(this.levelsListener);
            this.selectCamera();
        }

        /** Selects the camera in home if required conditions are met. */
        private selectCamera(): void {
            const home = this.controller.home;
            const preferences = this.controller.preferences;
            if (preferences.isObserverCameraSelectedAtChange()) {
                const selectedItems = home.getSelectedItems();
                if (!preferences.isEditingIn3DViewEnabled()
                    || selectedItems.length === 0
                    || selectedItems.length === 1 && selectedItems[0] === this.observerCamera) {
                    // Select observer camera for user feedback
                    home.setSelectedItems([this.getObserverCamera()]);
                }
            }
        }

        public moveCamera(delta: number): void {
            delta = Math.fround(delta);
            super.moveCamera(delta);
            const observerCamera = this.getObserverCamera();
            // the sine and the product are floats (defect 412)
            observerCamera.setX(observerCamera.getX() - Math.fround(Math.fround(Math.sin(observerCamera.getYaw())) * delta));
            observerCamera.setY(observerCamera.getY() + Math.fround(Math.fround(Math.cos(observerCamera.getYaw())) * delta));
            this.selectCamera();
        }

        public moveCameraSideways(delta: number): void {
            delta = Math.fround(delta);
            super.moveCameraSideways(delta);
            const observerCamera = this.getObserverCamera();
            observerCamera.setX(observerCamera.getX() - Math.fround(Math.fround(Math.cos(observerCamera.getYaw())) * delta));
            observerCamera.setY(observerCamera.getY() - Math.fround(Math.fround(Math.sin(observerCamera.getYaw())) * delta));
            this.selectCamera();
        }

        public elevateCamera(delta: number): void {
            delta = Math.fround(delta);
            super.elevateCamera(delta);
            const observerCamera = this.getObserverCamera();
            let newElevation = observerCamera.getZ() + delta;
            newElevation = Math.min(Math.max(newElevation, this.getMinimumElevation()), this.controller.preferences.getLengthUnit().getMaximumElevation());
            observerCamera.setZ(newElevation);
            this.selectCamera();
        }

        private updateCameraMinimumElevation(): void {
            const observerCamera = this.getObserverCamera();
            observerCamera.setZ(Math.max(observerCamera.getZ(), this.getMinimumElevation()));
        }

        public getMinimumElevation(): number {
            const levels = this.controller.home.getLevels();
            if (levels.length > 0) {
                return Math.fround(10 + levels[0].getElevation()); // a float (defect 416)
            } else {
                return 10;
            }
        }

        public rotateCameraYaw(delta: number): void {
            delta = Math.fround(delta);
            super.rotateCameraYaw(delta);
            const observerCamera = this.getObserverCamera();
            observerCamera.setYaw(observerCamera.getYaw() + delta);
            this.selectCamera();
        }

        public rotateCameraPitch(delta: number): void {
            delta = Math.fround(delta);
            super.rotateCameraPitch(delta);
            const observerCamera = this.getObserverCamera();
            let newPitch = observerCamera.getPitch() + delta;
            // Check new angle is between -90 and 90 degrees
            newPitch = Math.min(Math.max(-Math.PI / 2, newPitch), Math.PI / 2);
            observerCamera.setPitch(newPitch);
            this.selectCamera();
        }

        public modifyFieldOfView(delta: number): void {
            delta = Math.fround(delta);
            super.modifyFieldOfView(delta);
            const observerCamera = this.getObserverCamera();
            let newFieldOfView = observerCamera.getFieldOfView() + delta;
            // Check new angle is between 2 and 120 degrees
            newFieldOfView = Math.min(Math.max(Math.toRadians(2), newFieldOfView), Math.toRadians(120));
            observerCamera.setFieldOfView(newFieldOfView);
            this.selectCamera();
        }

        public goToCamera(camera: Camera): void {
            super.goToCamera(camera);
            const observerCamera = this.getObserverCamera();
            observerCamera.setCamera(camera);
            observerCamera.setTime(camera.getTime());
            observerCamera.setLens(camera.getLens());
            observerCamera.setRenderer(camera.getRenderer());
        }

        public exit(): void {
            const home = this.controller.home;
            // Remove observer camera from selection
            let selectedItems = home.getSelectedItems();
            if (selectedItems.indexOf(this.getObserverCamera()) >= 0) {
                selectedItems = selectedItems.slice(0);
                selectedItems.splice(selectedItems.indexOf(this.getObserverCamera()), 1);
                home.setSelectedItems(selectedItems);
            }
            for (const level of home.getLevels()) {
                level.removePropertyChangeListener(this.levelElevationChangeListener);
            }
            home.removeLevelsListener(this.levelsListener);
            this.observerCamera = null;
        }
    }
}
