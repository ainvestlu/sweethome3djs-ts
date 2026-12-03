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
 * Creates the controller of home 3D view.
 * @param {Home} home the home edited by this controller and its view
 * @param {PlanController} planController
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 * @author Emmanuel Puybaret
 */
class HomeController3D implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ planController: PlanController;

    /*private*/ home3DView: View;

    /*private*/ topCameraState: HomeController3D.CameraControllerState;

    /*private*/ observerCameraState: HomeController3D.CameraControllerState;

    /*private*/ cameraState: HomeController3D.CameraControllerState;

    public constructor(home?: any, planController?: any, preferences?: any, viewFactory?: any, contentManager?: any, undoSupport?: any) {
        if (((home != null && home instanceof <any>Home) || home === null) && ((planController != null && planController instanceof <any>PlanController) || planController === null) && ((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && ((contentManager != null && (contentManager.constructor != null && contentManager.constructor["__interfaces"] != null && contentManager.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || contentManager === null) && ((undoSupport != null && undoSupport instanceof <any>javax.swing.undo.UndoableEditSupport) || undoSupport === null)) {
            let __args = arguments;
            {
                let __args = arguments;
                if (this.home === undefined) { this.home = null; } 
                if (this.preferences === undefined) { this.preferences = null; } 
                if (this.viewFactory === undefined) { this.viewFactory = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.undoSupport === undefined) { this.undoSupport = null; } 
                if (this.planController === undefined) { this.planController = null; } 
                if (this.home3DView === undefined) { this.home3DView = null; } 
                if (this.topCameraState === undefined) { this.topCameraState = null; } 
                if (this.observerCameraState === undefined) { this.observerCameraState = null; } 
                if (this.cameraState === undefined) { this.cameraState = null; } 
                this.home = home;
                this.preferences = preferences;
                this.viewFactory = viewFactory;
                this.contentManager = contentManager;
                this.undoSupport = undoSupport;
                this.topCameraState = new HomeController3D.TopCameraState(this, preferences);
                this.observerCameraState = new HomeController3D.ObserverCameraState(this);
                this.setCameraState(home.getCamera() === home.getTopCamera() ? this.topCameraState : this.observerCameraState);
                this.addModelListeners(home);
            }
            if (this.home === undefined) { this.home = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.planController === undefined) { this.planController = null; } 
            if (this.home3DView === undefined) { this.home3DView = null; } 
            if (this.topCameraState === undefined) { this.topCameraState = null; } 
            if (this.observerCameraState === undefined) { this.observerCameraState = null; } 
            if (this.cameraState === undefined) { this.cameraState = null; } 
            (() => {
                this.planController = planController;
            })();
        } else if (((home != null && home instanceof <any>Home) || home === null) && ((planController != null && planController instanceof <any>UserPreferences) || planController === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || viewFactory === null) && ((contentManager != null && contentManager instanceof <any>javax.swing.undo.UndoableEditSupport) || contentManager === null) && undoSupport === undefined) {
            let __args = arguments;
            let preferences: any = __args[1];
            let viewFactory: any = __args[2];
            let contentManager: any = __args[3];
            let undoSupport: any = __args[4];
            if (this.home === undefined) { this.home = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.planController === undefined) { this.planController = null; } 
            if (this.home3DView === undefined) { this.home3DView = null; } 
            if (this.topCameraState === undefined) { this.topCameraState = null; } 
            if (this.observerCameraState === undefined) { this.observerCameraState = null; } 
            if (this.cameraState === undefined) { this.cameraState = null; } 
            this.home = home;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.contentManager = contentManager;
            this.undoSupport = undoSupport;
            this.topCameraState = new HomeController3D.TopCameraState(this, preferences);
            this.observerCameraState = new HomeController3D.ObserverCameraState(this);
            this.setCameraState(home.getCamera() === home.getTopCamera() ? this.topCameraState : this.observerCameraState);
            this.addModelListeners(home);
        } else throw new Error('invalid overload');
    }

    /**
     * Add listeners to model to update camera position accordingly.
     * @param {Home} home
     * @private
     */
    addModelListeners(home: Home) {
        home.addPropertyChangeListener("CAMERA", new HomeController3D.HomeController3D$0(this, home));
        const levelElevationChangeListener: PropertyChangeListener = new HomeController3D.HomeController3D$1(this, home);
        const selectedLevel: Level = home.getSelectedLevel();
        if (selectedLevel != null){
            selectedLevel.addPropertyChangeListener(levelElevationChangeListener);
        }
        home.addPropertyChangeListener("SELECTED_LEVEL", new HomeController3D.HomeController3D$2(this, home, levelElevationChangeListener));
        const selectedLevelListener: PropertyChangeListener = new HomeController3D.HomeController3D$3(this, home);
        home.addPropertyChangeListener("SELECTED_LEVEL", selectedLevelListener);
        home.getEnvironment().addPropertyChangeListener("ALL_LEVELS_VISIBLE", selectedLevelListener);
    }

    getObserverCameraMinimumElevation(home: Home): number {
        const levels: Array<Level> = home.getLevels();
        const minimumElevation: number = /* size */(<number>levels.length) === 0 ? 10 : 10 + /* get */levels[0].getElevation();
        return minimumElevation;
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): View {
        if (this.home3DView == null){
            this.home3DView = this.viewFactory.createView3D(this.home, this.preferences, this);
        }
        return this.home3DView;
    }

    /**
     * Changes home camera for {@link Home#getTopCamera() top camera}.
     */
    public viewFromTop() {
        this.home.setCamera(this.home.getTopCamera());
    }

    /**
     * Changes home camera for {@link Home#getObserverCamera() observer camera}.
     */
    public viewFromObserver() {
        this.home.setCamera(this.home.getObserverCamera());
    }

    /**
     * Stores a clone of the current camera in home under the given <code>name</code>.
     * @param {string} name
     */
    public storeCamera(name: string) {
        const camera: Camera = <Camera>this.home.getCamera().duplicate();
        camera.setName(name);
        const homeStoredCameras: Array<Camera> = this.home.getStoredCameras();
        const storedCameras: Array<Camera> = <any>([]);
        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(storedCameras, homeStoredCameras);
        for(let i: number = /* size */(<number>storedCameras.length) - 1; i >= 0; i--) {{
            const storedCamera: Camera = /* get */storedCameras[i];
            if (name == null){
                throw new TypeError('Cannot invoke "String.equals(Object)" because "name" is null'); // defect 409
            }
            if ((name === storedCamera.getName()) || (camera.getX() === storedCamera.getX() && camera.getY() === storedCamera.getY() && camera.getZ() === storedCamera.getZ() && camera.getPitch() === storedCamera.getPitch() && camera.getYaw() === storedCamera.getYaw() && camera.getFieldOfView() === storedCamera.getFieldOfView() && camera.getTime() === storedCamera.getTime() && camera.getLens() === storedCamera.getLens() && (camera.getRenderer() === storedCamera.getRenderer() || camera.getRenderer() != null && (camera.getRenderer() === storedCamera.getRenderer())))){
                /* remove */storedCameras.splice(i, 1)[0];
            }
        };}
        /* add */storedCameras.splice(0, 0, camera);
        while((/* size */(<number>storedCameras.length) > this.preferences.getStoredCamerasMaxCount())) {{
            /* remove */storedCameras.splice(/* size */(<number>storedCameras.length) - 1, 1)[0];
        }};
        this.home.setStoredCameras(storedCameras);
    }

    /**
     * Switches to observer or top camera and move camera to the values as the current camera.
     * @param {Camera} camera
     */
    public goToCamera(camera: Camera) {
        if (camera != null && camera instanceof <any>ObserverCamera){
            this.viewFromObserver();
        } else {
            this.viewFromTop();
        }
        this.cameraState.goToCamera(camera);
        const storedCameras: Array<Camera> = <any>(this.home.getStoredCameras().slice(0));
        /* remove */(a => { let index = a.indexOf(camera); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(storedCameras);
        /* add */storedCameras.splice(0, 0, camera);
        this.home.setStoredCameras(storedCameras);
    }

    /**
     * Deletes the given list of cameras from the ones stored in home.
     * @param {Camera[]} cameras
     */
    public deleteCameras(cameras: Array<Camera>) {
        const homeStoredCameras: Array<Camera> = this.home.getStoredCameras();
        if (cameras == null){
            throw new TypeError('Cannot invoke "java.util.List.size()" because "cameras" is null'); // defect 410
        }
        if (homeStoredCameras.length < cameras.length){
            throw new IllegalArgumentException("Illegal Capacity: " + (homeStoredCameras.length - cameras.length)); // defect 410: Java's ArrayList(int) refuses a negative capacity
        }
        const storedCameras: Array<Camera> = <any>([]);
        for(let index = 0; index < homeStoredCameras.length; index++) {
            let camera = homeStoredCameras[index];
            {
                if (!/* contains */(cameras.indexOf(<any>(camera)) >= 0)){
                    /* add */(storedCameras.push(camera)>0);
                }
            }
        }
        this.home.setStoredCameras(storedCameras);
    }

    /**
     * Makes all levels visible.
     */
    public displayAllLevels() {
        this.home.getEnvironment().setAllLevelsVisible(true);
    }

    /**
     * Makes the selected level and below visible.
     */
    public displaySelectedLevel() {
        this.home.getEnvironment().setAllLevelsVisible(false);
    }

    /**
     * Controls the edition of 3D attributes.
     */
    public modifyAttributes() {
        new Home3DAttributesController(this.home, this.preferences, this.viewFactory, this.contentManager, this.undoSupport).displayView(this.getView());
    }

    /**
     * Changes current state of controller.
     * @param {HomeController3D.CameraControllerState} state
     */
    setCameraState(state: HomeController3D.CameraControllerState) {
        if (this.cameraState != null){
            this.cameraState.exit();
        }
        this.cameraState = state;
        this.cameraState.enter();
    }

    /**
     * Moves home camera of <code>delta</code>.
     * @param {number} delta  the value in cm that the camera should move forward
     * (with a negative delta) or backward (with a positive delta)
     */
    public moveCamera(delta: number) {
        this.cameraState.moveCamera(delta);
    }

    /**
     * Moves home camera sideways of <code>delta</code>.
     * @param {number} delta  the value in cm that the camera should move left
     * (with a negative delta) or right (with a positive delta)
     */
    public moveCameraSideways(delta: number) {
        this.cameraState.moveCameraSideways(delta);
    }

    /**
     * Elevates home camera of <code>delta</code>.
     * @param {number} delta the value in cm that the camera should move down
     * (with a negative delta) or up (with a positive delta)
     */
    public elevateCamera(delta: number) {
        this.cameraState.elevateCamera(delta);
    }

    /**
     * Rotates home camera yaw angle of <code>delta</code> radians.
     * @param {number} delta  the value in rad that the camera should turn around yaw axis
     */
    public rotateCameraYaw(delta: number) {
        this.cameraState.rotateCameraYaw(delta);
    }

    /**
     * Rotates home camera pitch angle of <code>delta</code> radians.
     * @param {number} delta  the value in rad that the camera should turn around pitch axis
     */
    public rotateCameraPitch(delta: number) {
        this.cameraState.rotateCameraPitch(delta);
    }

    /**
     * Modifies home camera field of view of <code>delta</code>.
     * @param {number} delta  the value in rad that should be added the field of view
     * to get a narrower view (with a negative delta) or a wider view (with a positive delta)
     */
    public modifyFieldOfView(delta: number) {
        this.cameraState.modifyFieldOfView(delta);
    }

    /**
     * Processes a mouse button pressed event.
     * @param {number} x
     * @param {number} y
     * @param {number} clickCount
     * @param {boolean} shiftDown
     * @param {boolean} alignmentActivated
     * @param {boolean} duplicationActivated
     * @param {boolean} magnetismToggled
     * @param {View.PointerType} pointerType
     */
    public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, alignmentActivated: boolean, duplicationActivated: boolean, magnetismToggled: boolean, pointerType: View.PointerType) {
        this.cameraState.pressMouse(x, y, clickCount, shiftDown, alignmentActivated, duplicationActivated, magnetismToggled, pointerType);
    }

    /**
     * Processes a mouse button released event.
     * @param {number} x
     * @param {number} y
     */
    public releaseMouse(x: number, y: number) {
        this.cameraState.releaseMouse(x, y);
    }

    /**
     * Processes a mouse button moved event.
     * @param {number} x
     * @param {number} y
     */
    public moveMouse(x: number, y: number) {
        this.cameraState.moveMouse(x, y);
    }

    /**
     * Returns <code>true</code> if this controller is moving items.
     * @return {boolean}
     */
    public isEditingState(): boolean {
        return this.cameraState.isEditingState();
    }

    /**
     * Escapes of current editing action.
     */
    public escape() {
        this.cameraState.escape();
    }

    /**
     * Toggles temporary magnetism feature of user preferences during editing action.
     * @param {boolean} magnetismToggled if <code>true</code> then magnetism feature is toggled.
     */
    public toggleMagnetism(magnetismToggled: boolean) {
        this.cameraState.toggleMagnetism(magnetismToggled);
    }

    /**
     * Activates or deactivates alignment feature during editing action.
     * @param {boolean} alignmentActivated if <code>true</code> then alignment is active.
     */
    public setAlignmentActivated(alignmentActivated: boolean) {
        this.cameraState.setAlignmentActivated(alignmentActivated);
    }

    /**
     * Activates or deactivates duplication feature during editing action.
     * @param {boolean} duplicationActivated if <code>true</code> then duplication is active.
     */
    public setDuplicationActivated(duplicationActivated: boolean) {
        this.cameraState.setDuplicationActivated(duplicationActivated);
    }

    /**
     * Returns the observer camera state.
     * @return {HomeController3D.CameraControllerState}
     */
    getObserverCameraState(): HomeController3D.CameraControllerState {
        return this.observerCameraState;
    }

    /**
     * Returns the top camera state.
     * @return {HomeController3D.CameraControllerState}
     */
    getTopCameraState(): HomeController3D.CameraControllerState {
        return this.topCameraState;
    }
}
HomeController3D["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController3D";
HomeController3D["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace HomeController3D {

    /**
     * Controller state classes super class.
     * @class
     */
    export abstract class CameraControllerState {
        public enter() {
        }

        public exit() {
        }

        public moveCamera(delta: number) {
        }

        public moveCameraSideways(delta: number) {
        }

        public elevateCamera(delta: number) {
        }

        public rotateCameraYaw(delta: number) {
        }

        public rotateCameraPitch(delta: number) {
        }

        public modifyFieldOfView(delta: number) {
        }

        public goToCamera(camera: Camera) {
        }

        public isEditingState(): boolean {
            return false;
        }

        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, alignmentActivated: boolean, duplicationActivated: boolean, magnetismToggled: boolean, pointerType: View.PointerType) {
        }

        public releaseMouse(x: number, y: number) {
        }

        public moveMouse(x: number, y: number) {
        }

        public escape() {
        }

        public toggleMagnetism(magnetismToggled: boolean) {
        }

        public setAlignmentActivated(alignmentActivated: boolean) {
        }

        public setDuplicationActivated(duplicationActivated: boolean) {
        }

        public setEditionActivated(editionActivated: boolean) {
        }

        constructor() {
        }
    }
    CameraControllerState["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController3D.CameraControllerState";


    /**
     * Preferences property listener bound to top camera state with a weak reference to avoid
     * strong link between user preferences and top camera state.
     * @param {HomeController3D.TopCameraState} topCameraState
     * @class
     */
    export class UserPreferencesChangeListener {
        topCameraState: HomeController3D.TopCameraState;

        public constructor(topCameraState: HomeController3D.TopCameraState) {
            if (this.topCameraState === undefined) { this.topCameraState = null; }
            this.topCameraState = <any>(topCameraState);
        }

        public propertyChange(ev: PropertyChangeEvent) {
            const topCameraState: HomeController3D.TopCameraState = /* get */this.topCameraState;
            const preferences: any = ev.getSource();
            if (topCameraState == null){
                preferences.removePropertyChangeListener(/* valueOf */ev.getPropertyName(), this);
            } else {
                topCameraState.setAerialViewCenteredOnSelectionEnabled(preferences.isAerialViewCenteredOnSelectionEnabled());
            }
        }
    }
    UserPreferencesChangeListener["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController3D.UserPreferencesChangeListener";


    /**
     * Controller state handling mouse events to edit home items.
     * @extends HomeController3D.CameraControllerState
     * @class
     */
    export abstract class EditingCameraState extends HomeController3D.CameraControllerState {
        public __parent: any;
        cameraMoved: boolean;

        mouseMoved: boolean;

        elevationActivated: boolean;

        rotationActivated: boolean;

        lastMousePressedPoint3D: number[];

        distancesRatio: number;

        yLastMousePress: number;

        angleMousePress: number;

        alignmentActivated: boolean;

        duplicationActivated: boolean;

        magnetismToggled: boolean;

        pointerType: View.PointerType;

        movedItems: Array<HomePieceOfFurniture>;

        closestMovedPiece: HomePieceOfFurniture;

        movedItemsStartPoint: number[];

        movedItemsDeltaX: number;

        movedItemsDeltaY: number;

        /**
         * Returns <code>true</code> if this controller is moving items.
         * @return {boolean}
         */
        public isEditingState(): boolean {
            return this.movedItems != null;
        }

        public moveCamera(delta: number) {
            this.cameraMoved = true;
        }

        public moveCameraSideways(delta: number) {
            this.cameraMoved = true;
        }

        public elevateCamera(delta: number) {
            this.cameraMoved = true;
        }

        public rotateCameraYaw(delta: number) {
            this.cameraMoved = true;
        }

        public rotateCameraPitch(delta: number) {
            this.cameraMoved = true;
        }

        public modifyFieldOfView(delta: number) {
            this.cameraMoved = true;
        }

        public goToCamera(camera: Camera) {
            this.cameraMoved = true;
        }

        /**
         * Processes a mouse button pressed event.
         * @param {number} x
         * @param {number} y
         * @param {number} clickCount
         * @param {boolean} shiftDown
         * @param {boolean} alignmentActivated
         * @param {boolean} duplicationActivated
         * @param {boolean} magnetismToggled
         * @param {View.PointerType} pointerType
         */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, alignmentActivated: boolean, duplicationActivated: boolean, magnetismToggled: boolean, pointerType: View.PointerType) {
            x = Math.fround(x);
            y = Math.fround(y);
            if (this.__parent.planController != null && this.__parent.preferences.isEditingIn3DViewEnabled() && (this.__parent.getView() != null && (this.__parent.getView().constructor != null && this.__parent.getView().constructor["__interfaces"] != null && this.__parent.getView().constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.View3D") >= 0)) && !this.__parent.planController.isModificationState()){
                if (clickCount === 1){
                    const closestItem: Selectable = (<View3D><any>this.__parent.getView()).getClosestSelectableItemAt(Math.roundToInt(x), Math.roundToInt(y));
                    const allSelectedItems: Array<Selectable> = <any>([]);
                    const selectedItems: Array<Selectable> = this.__parent.home.getSelectedItems();
                    for(let index = 0; index < selectedItems.length; index++) {
                        let item = selectedItems[index];
                        {
                            if (item != null && item instanceof <any>HomeFurnitureGroup){
                                /* addAll */((l1, l2) => l1.push.apply(l1, l2))(allSelectedItems, (<HomeFurnitureGroup><any>item).getAllFurniture());
                            } else {
                                /* add */(allSelectedItems.push(item)>0);
                            }
                        }
                    }
                    if (/* contains */(allSelectedItems.indexOf(<any>(closestItem)) >= 0) && this.__parent.planController.isItemMovable(closestItem) && (closestItem != null && closestItem instanceof <any>HomePieceOfFurniture)){
                        this.movedItems = <any>([]);
                        for(let index = 0; index < selectedItems.length; index++) {
                            let item = selectedItems[index];
                            {
                                if (this.__parent.planController.isItemMovable(item) && (item != null && item instanceof <any>HomePieceOfFurniture)){
                                    /* add */(this.movedItems.push(<HomePieceOfFurniture><any>item)>0);
                                }
                            }
                        }
                        this.elevationActivated = !alignmentActivated && duplicationActivated;
                        this.rotationActivated = alignmentActivated && duplicationActivated;
                        if ((this.elevationActivated || this.rotationActivated) && (closestItem != null && closestItem instanceof <any>HomePieceOfFurniture)){
                            if (/* size */(<number>selectedItems.length) > 1){
                                this.elevationActivated = false;
                                this.rotationActivated = false;
                            }
                        }
                        if (this.movedItems != null){
                            this.closestMovedPiece = <HomePieceOfFurniture><any>closestItem;
                            const elevationLastMousePressed: number = Math.fround(this.closestMovedPiece.getGroundElevation() + Math.fround(this.closestMovedPiece.getHeightInPlan() / 2 * Math.fround(Math.cos(this.__parent.home.getCamera().getPitch()))));
                            this.lastMousePressedPoint3D = (<View3D><any>this.__parent.getView()).convertPixelLocationToVirtualWorld(Math.roundToInt(x), Math.roundToInt(y));
                            const camera: Camera = this.__parent.home.getCamera();
                            const dx: number = Math.fround(camera.getX() - this.closestMovedPiece.getX());
                            const dy: number = Math.fround(camera.getY() - this.closestMovedPiece.getY());
                            const dz: number = Math.fround(camera.getZ() - elevationLastMousePressed);
                            const cameraToClosestPieceDistance: number = Math.fround(Math.sqrt(Math.fround(Math.fround(Math.fround(dx * dx) + Math.fround(dy * dy)) + Math.fround(dz * dz))));
                            const px: number = Math.fround(camera.getX() - this.lastMousePressedPoint3D[0]);
                            const py: number = Math.fround(camera.getY() - this.lastMousePressedPoint3D[1]);
                            const pz: number = Math.fround(camera.getZ() - this.lastMousePressedPoint3D[2]);
                            const cameraToMousePressedPoint3DDistance: number = Math.fround(Math.sqrt(Math.fround(Math.fround(Math.fround(px * px) + Math.fround(py * py)) + Math.fround(pz * pz))));
                            this.distancesRatio = Math.fround(cameraToClosestPieceDistance / cameraToMousePressedPoint3DDistance);
                        }
                        this.movedItemsDeltaX = null;
                        this.movedItemsDeltaY = null;
                    }
                } else if (clickCount === 2 && !/* isEmpty */(this.__parent.home.getSelectedItems().length == 0)){
                    this.__parent.planController.modifySelectedItem();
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

        /**
         * Processes a mouse button released event.
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            x = Math.fround(x);
            y = Math.fround(y);
            if (this.__parent.planController != null && this.__parent.preferences.isEditingIn3DViewEnabled() && (this.__parent.getView() != null && (this.__parent.getView().constructor != null && this.__parent.getView().constructor["__interfaces"] != null && this.__parent.getView().constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.View3D") >= 0))){
                if (this.movedItems != null && this.movedItemsDeltaY != null){
                    this.__parent.planController.releaseMouse(Math.fround(this.movedItemsStartPoint[0] + this.movedItemsDeltaX), Math.fround(this.movedItemsStartPoint[1] + this.movedItemsDeltaY));
                    this.__parent.planController.setFeedbackDisplayed(true);
                } else if (!this.__parent.planController.isModificationState() && !this.mouseMoved && !this.cameraMoved){
                    let item: Selectable = (<View3D><any>this.__parent.getView()).getClosestSelectableItemAt(Math.roundToInt(x), Math.roundToInt(y));
                    if (item != null && this.__parent.home.isBasePlanLocked() && this.__parent.planController.isItemPartOfBasePlan(item)){
                        item = null;
                    }
                    if (this.alignmentActivated){
                        if (item != null){
                            const selectedItems: Array<Selectable> = <any>(this.__parent.home.getSelectedItems().slice(0));
                            if (/* contains */(selectedItems.indexOf(<any>(item)) >= 0)){
                                this.__parent.home.deselectItem(item);
                            } else {
                                /* add */(selectedItems.push(item)>0);
                                this.__parent.home.setSelectedItems(selectedItems);
                            }
                        }
                    } else {
                        if (item != null){
                            this.__parent.home.setSelectedItems(/* asList */[item]);
                        } else {
                            const selectedItems: Array<Selectable> = /* emptyList */[];
                            this.__parent.home.setSelectedItems(selectedItems);
                        }
                    }
                }
                this.movedItems = null;
                this.closestMovedPiece = null;
                this.elevationActivated = false;
                this.rotationActivated = false;
            }
        }

        /**
         * Processes a mouse button moved event.
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            x = Math.fround(x);
            y = Math.fround(y);
            if (this.__parent.planController != null && this.__parent.preferences.isEditingIn3DViewEnabled() && this.movedItems != null){
                if (this.movedItemsDeltaY == null){
                    this.movedItemsStartPoint = this.rotationActivated ? /* get */this.movedItems[0].getPoints()[0] : [this.closestMovedPiece.getX(), this.closestMovedPiece.getY()];
                    this.angleMousePress = null;
                    this.__parent.planController.setFeedbackDisplayed(false);
                    this.__parent.planController.moveMouse(this.movedItemsStartPoint[0], this.movedItemsStartPoint[1]);
                    this.__parent.planController.pressMouse$float$float$int$boolean$boolean$boolean$boolean(this.movedItemsStartPoint[0], this.movedItemsStartPoint[1], 1, false, false, this.duplicationActivated, this.magnetismToggled);
                    if (this.elevationActivated){
                        this.__parent.planController.setState(this.__parent.planController.getPieceOfFurnitureElevationState());
                    } else if (this.rotationActivated){
                        this.__parent.planController.setState(this.__parent.planController.getPieceOfFurnitureRotationState());
                    } else {
                        this.__parent.home.setSelectedItems(this.movedItems);
                        this.__parent.planController.setState(this.__parent.planController.getSelectionMoveState());
                        this.__parent.planController.setAlignmentActivated(this.alignmentActivated);
                    }
                }
                if (this.rotationActivated && this.angleMousePress == null){
                    this.angleMousePress = Math.fround(Math.atan2(Math.fround(this.movedItemsStartPoint[1] - /* get */this.movedItems[0].getY()), Math.fround(this.movedItemsStartPoint[0] - /* get */this.movedItems[0].getX())));
                    if (this.pointerType === View.PointerType.TOUCH){
                        this.lastMousePressedPoint3D = (<View3D><any>this.__parent.getView()).convertPixelLocationToVirtualWorld(Math.roundToInt(x), Math.roundToInt(y));
                    }
                }
                const point: number[] = (<View3D><any>this.__parent.getView()).convertPixelLocationToVirtualWorld(Math.roundToInt(x), Math.roundToInt(y));
                if (this.rotationActivated){
                    const newAngle: number = Math.fround(this.angleMousePress - Math.fround(Math.fround(Math.fround(point[0] - this.lastMousePressedPoint3D[0]) * this.distancesRatio) / 50));
                    const indicatorCenterDistance: number = Math.fround(java.awt.geom.Point2D.distance(/* get */this.movedItems[0].getX(), /* get */this.movedItems[0].getY(), this.movedItemsStartPoint[0], this.movedItemsStartPoint[1]));
                    this.movedItemsDeltaX = Math.fround(Math.fround(/* get */this.movedItems[0].getX() + Math.fround(indicatorCenterDistance * Math.fround(Math.cos(newAngle)))) - this.movedItemsStartPoint[0]);
                    this.movedItemsDeltaY = Math.fround(Math.fround(/* get */this.movedItems[0].getY() + Math.fround(indicatorCenterDistance * Math.fround(Math.sin(newAngle)))) - this.movedItemsStartPoint[1]);
                } else if (this.elevationActivated){
                    this.movedItemsDeltaX = 0.0;
                    this.movedItemsDeltaY = Math.fround(Math.fround(Math.fround(this.lastMousePressedPoint3D[2] - point[2]) * this.distancesRatio) + Math.fround(Math.fround(y - this.yLastMousePress) * Math.fround(1 - Math.cos(this.__parent.home.getCamera().getPitch()))));
                } else {
                    this.movedItemsDeltaX = Math.fround(Math.fround(point[0] - this.lastMousePressedPoint3D[0]) * this.distancesRatio);
                    this.movedItemsDeltaY = Math.fround(Math.fround(point[1] - this.lastMousePressedPoint3D[1]) * this.distancesRatio);
                }
                this.__parent.planController.moveMouse(Math.fround(this.movedItemsStartPoint[0] + this.movedItemsDeltaX), Math.fround(this.movedItemsStartPoint[1] + this.movedItemsDeltaY));
            }
            this.mouseMoved = true;
        }

        /**
         * Escapes of current editing action.
         */
        public escape() {
            if (this.__parent.planController != null && this.__parent.preferences.isEditingIn3DViewEnabled()){
                this.movedItems = null;
                this.__parent.planController.escape();
            }
        }

        /**
         * Toggles temporary magnetism feature of user preferences during editing action.
         * @param {boolean} magnetismToggled if <code>true</code> then magnetism feature is toggled.
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            if (this.__parent.planController != null && this.__parent.preferences.isEditingIn3DViewEnabled()){
                this.magnetismToggled = magnetismToggled;
                this.__parent.planController.toggleMagnetism(magnetismToggled);
            }
        }

        /**
         * Activates or deactivates alignment feature during editing action.
         * @param {boolean} alignmentActivated if <code>true</code> then alignment is active.
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            if (this.__parent.planController != null && this.__parent.preferences.isEditingIn3DViewEnabled()){
                if (this.pointerType === View.PointerType.TOUCH && alignmentActivated && /* size */(<number>this.__parent.home.getSelectedItems().length) === 1 && !this.mouseMoved){
                    this.elevationActivated = true;
                    this.rotationActivated = false;
                }
                this.alignmentActivated = alignmentActivated;
                this.__parent.planController.setAlignmentActivated(alignmentActivated);
            }
        }

        /**
         * Activates or deactivates duplication feature during editing action.
         * @param {boolean} duplicationActivated if <code>true</code> then duplication is active.
         */
        public setDuplicationActivated(duplicationActivated: boolean) {
            if (this.__parent.planController != null && this.__parent.preferences.isEditingIn3DViewEnabled()){
                if (this.pointerType === View.PointerType.TOUCH && duplicationActivated && /* size */(<number>this.__parent.home.getSelectedItems().length) === 1){
                    if (this.elevationActivated && !this.mouseMoved){
                        this.elevationActivated = false;
                        this.rotationActivated = true;
                    } else {
                        this.movedItemsStartPoint[0] = Math.fround(this.movedItemsStartPoint[0] + this.movedItemsDeltaX);
                        this.movedItemsStartPoint[1] = Math.fround(this.movedItemsStartPoint[1] + this.movedItemsDeltaY);
                        this.angleMousePress = null;
                    }
                }
                this.duplicationActivated = duplicationActivated;
                if (!this.elevationActivated){
                    this.__parent.planController.setDuplicationActivated(duplicationActivated);
                }
            }
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.cameraMoved === undefined) { this.cameraMoved = false; }
            if (this.mouseMoved === undefined) { this.mouseMoved = false; }
            if (this.elevationActivated === undefined) { this.elevationActivated = false; }
            if (this.rotationActivated === undefined) { this.rotationActivated = false; }
            if (this.lastMousePressedPoint3D === undefined) { this.lastMousePressedPoint3D = null; }
            if (this.distancesRatio === undefined) { this.distancesRatio = 0; }
            if (this.yLastMousePress === undefined) { this.yLastMousePress = 0; }
            if (this.angleMousePress === undefined) { this.angleMousePress = null; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
            if (this.duplicationActivated === undefined) { this.duplicationActivated = false; }
            if (this.magnetismToggled === undefined) { this.magnetismToggled = false; }
            if (this.pointerType === undefined) { this.pointerType = null; }
            if (this.movedItems === undefined) { this.movedItems = null; }
            if (this.closestMovedPiece === undefined) { this.closestMovedPiece = null; }
            if (this.movedItemsStartPoint === undefined) { this.movedItemsStartPoint = null; }
            if (this.movedItemsDeltaX === undefined) { this.movedItemsDeltaX = null; }
            if (this.movedItemsDeltaY === undefined) { this.movedItemsDeltaY = null; }
        }
    }
    EditingCameraState["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController3D.EditingCameraState";


    /**
     * Top camera controller state.
     * @param {UserPreferences} preferences
     * @class
     * @extends HomeController3D.EditingCameraState
     */
    export class TopCameraState extends HomeController3D.EditingCameraState {
        public __parent: any;
        MIN_WIDTH: number;

        MIN_DEPTH: number;

        MIN_HEIGHT: number;

        topCamera: Camera;

        aerialViewBoundsLowerPoint: number[];

        aerialViewBoundsUpperPoint: number[];

        minDistanceToAerialViewCenter: number;

        maxDistanceToAerialViewCenter: number;

        aerialViewCenteredOnSelectionEnabled: boolean;

        previousSelectionEmpty: boolean;

        distanceToCenterWithSelection: number;

        objectChangeListener: PropertyChangeListener;

        levelsListener: CollectionListener<Level>;

        wallsListener: CollectionListener<Wall>;

        furnitureListener: CollectionListener<HomePieceOfFurniture>;

        roomsListener: CollectionListener<Room>;

        polylinesListener: CollectionListener<Polyline>;

        dimensionLinesListener: CollectionListener<DimensionLine>;

        labelsListener: CollectionListener<Label>;

        selectionListener: SelectionListener;

        userPreferencesChangeListener: HomeController3D.UserPreferencesChangeListener;

        public constructor(__parent: any, preferences: any) {
            super(__parent);
            this.__parent = __parent;
            this.MIN_WIDTH = 100;
            this.MIN_DEPTH = this.MIN_WIDTH;
            this.MIN_HEIGHT = 20;
            if (this.topCamera === undefined) { this.topCamera = null; }
            if (this.aerialViewBoundsLowerPoint === undefined) { this.aerialViewBoundsLowerPoint = null; }
            if (this.aerialViewBoundsUpperPoint === undefined) { this.aerialViewBoundsUpperPoint = null; }
            if (this.minDistanceToAerialViewCenter === undefined) { this.minDistanceToAerialViewCenter = 0; }
            if (this.maxDistanceToAerialViewCenter === undefined) { this.maxDistanceToAerialViewCenter = 0; }
            if (this.aerialViewCenteredOnSelectionEnabled === undefined) { this.aerialViewCenteredOnSelectionEnabled = false; }
            if (this.previousSelectionEmpty === undefined) { this.previousSelectionEmpty = false; }
            this.distanceToCenterWithSelection = -1;
            this.objectChangeListener = new TopCameraState.TopCameraState$0(this);
            this.levelsListener = (ev: CollectionEvent<Level>) => {
                if (ev.getType() === CollectionEvent.Type.ADD){
                    ev.getItem().addPropertyChangeListener(this.objectChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE){
                    ev.getItem().removePropertyChangeListener(this.objectChangeListener);
                }
                this.updateCameraFromHomeBounds(false, false);
            };
            this.wallsListener = (ev: CollectionEvent<Wall>) => {
                if (ev.getType() === CollectionEvent.Type.ADD){
                    ev.getItem().addPropertyChangeListener(this.objectChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE){
                    ev.getItem().removePropertyChangeListener(this.objectChangeListener);
                }
                this.updateCameraFromHomeBounds(false, false);
            };
            this.furnitureListener = (ev: CollectionEvent<HomePieceOfFurniture>) => {
                if (ev.getType() === CollectionEvent.Type.ADD){
                    this.addPropertyChangeListener(ev.getItem(), this.objectChangeListener);
                    this.updateCameraFromHomeBounds(/* size */(<number>__parent.home.getFurniture().length) === 1 && /* isEmpty */(__parent.home.getWalls().length == 0) && /* isEmpty */(__parent.home.getRooms().length == 0), false);
                } else if (ev.getType() === CollectionEvent.Type.DELETE){
                    this.removePropertyChangeListener(ev.getItem(), this.objectChangeListener);
                    this.updateCameraFromHomeBounds(false, false);
                }
            };
            this.roomsListener = (ev: CollectionEvent<Room>) => {
                if (ev.getType() === CollectionEvent.Type.ADD){
                    ev.getItem().addPropertyChangeListener(this.objectChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE){
                    ev.getItem().removePropertyChangeListener(this.objectChangeListener);
                }
                this.updateCameraFromHomeBounds(false, false);
            };
            this.polylinesListener = (ev: CollectionEvent<Polyline>) => {
                if (ev.getType() === CollectionEvent.Type.ADD){
                    ev.getItem().addPropertyChangeListener(this.objectChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE){
                    ev.getItem().removePropertyChangeListener(this.objectChangeListener);
                }
                this.updateCameraFromHomeBounds(false, false);
            };
            this.dimensionLinesListener = (ev: CollectionEvent<DimensionLine>) => {
                if (ev.getType() === CollectionEvent.Type.ADD){
                    ev.getItem().addPropertyChangeListener(this.objectChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE){
                    ev.getItem().removePropertyChangeListener(this.objectChangeListener);
                }
                this.updateCameraFromHomeBounds(false, false);
            };
            this.labelsListener = (ev: CollectionEvent<Label>) => {
                if (ev.getType() === CollectionEvent.Type.ADD){
                    ev.getItem().addPropertyChangeListener(this.objectChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE){
                    ev.getItem().removePropertyChangeListener(this.objectChangeListener);
                }
                this.updateCameraFromHomeBounds(false, false);
            };
            this.selectionListener = new TopCameraState.TopCameraState$1(this);
            if (this.userPreferencesChangeListener === undefined) { this.userPreferencesChangeListener = null; }
            this.userPreferencesChangeListener = new HomeController3D.UserPreferencesChangeListener(this);
        }

        addPropertyChangeListener(piece: HomePieceOfFurniture, listener: PropertyChangeListener) {
            if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                {
                    let array = (<HomeFurnitureGroup>piece).getFurniture();
                    for(let index = 0; index < array.length; index++) {
                        let child = array[index];
                        {
                            this.addPropertyChangeListener(child, listener);
                        }
                    }
                }
            } else {
                piece.addPropertyChangeListener(listener);
            }
        }

        removePropertyChangeListener(piece: HomePieceOfFurniture, listener: PropertyChangeListener) {
            if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                {
                    let array = (<HomeFurnitureGroup>piece).getFurniture();
                    for(let index = 0; index < array.length; index++) {
                        let child = array[index];
                        {
                            this.removePropertyChangeListener(child, listener);
                        }
                    }
                }
            } else {
                piece.removePropertyChangeListener(listener);
            }
        }

        /**
         * 
         */
        public enter() {
            this.topCamera = this.__parent.home.getCamera();
            this.previousSelectionEmpty = /* isEmpty */(this.__parent.home.getSelectedItems().length == 0);
            this.aerialViewCenteredOnSelectionEnabled = this.__parent.preferences.isAerialViewCenteredOnSelectionEnabled();
            this.updateCameraFromHomeBounds(false, false);
            {
                let array = this.__parent.home.getLevels();
                for(let index = 0; index < array.length; index++) {
                    let level = array[index];
                    {
                        level.addPropertyChangeListener(this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.addLevelsListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.levelsListener)));
            {
                let array = this.__parent.home.getWalls();
                for(let index = 0; index < array.length; index++) {
                    let wall = array[index];
                    {
                        wall.addPropertyChangeListener(this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.addWallsListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.wallsListener)));
            {
                let array = this.__parent.home.getFurniture();
                for(let index = 0; index < array.length; index++) {
                    let piece = array[index];
                    {
                        this.addPropertyChangeListener(piece, this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.addFurnitureListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.furnitureListener)));
            {
                let array = this.__parent.home.getRooms();
                for(let index = 0; index < array.length; index++) {
                    let room = array[index];
                    {
                        room.addPropertyChangeListener(this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.addRoomsListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.roomsListener)));
            {
                let array = this.__parent.home.getPolylines();
                for(let index = 0; index < array.length; index++) {
                    let polyline = array[index];
                    {
                        polyline.addPropertyChangeListener(this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.addPolylinesListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.polylinesListener)));
            {
                let array = this.__parent.home.getDimensionLines();
                for(let index = 0; index < array.length; index++) {
                    let dimensionLine = array[index];
                    {
                        dimensionLine.addPropertyChangeListener(this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.addDimensionLinesListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.dimensionLinesListener)));
            {
                let array = this.__parent.home.getLabels();
                for(let index = 0; index < array.length; index++) {
                    let label = array[index];
                    {
                        label.addPropertyChangeListener(this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.addLabelsListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.labelsListener)));
            this.__parent.home.addSelectionListener(this.selectionListener);
            this.__parent.preferences.addPropertyChangeListener("AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED", this.userPreferencesChangeListener);
        }

        /**
         * Sets whether aerial view should be centered on selection or not.
         * @param {boolean} aerialViewCenteredOnSelectionEnabled
         */
        public setAerialViewCenteredOnSelectionEnabled(aerialViewCenteredOnSelectionEnabled: boolean) {
            this.aerialViewCenteredOnSelectionEnabled = aerialViewCenteredOnSelectionEnabled;
            this.updateCameraFromHomeBounds(false, false);
        }

        /**
         * Updates camera location from home bounds.
         * @param {boolean} firstPieceOfFurnitureAddedToEmptyHome
         * @param {boolean} selectionChange
         * @private
         */
        updateCameraFromHomeBounds(firstPieceOfFurnitureAddedToEmptyHome: boolean, selectionChange: boolean) {
            if (!this.isEditingState()){
                if (this.aerialViewBoundsLowerPoint == null){
                    this.updateAerialViewBoundsFromHomeBounds(this.aerialViewCenteredOnSelectionEnabled);
                }
                let distanceToCenter: number;
                if (selectionChange && this.__parent.preferences.isAerialViewCenteredOnSelectionEnabled() && this.distanceToCenterWithSelection !== -1){
                    distanceToCenter = this.distanceToCenterWithSelection;
                } else {
                    distanceToCenter = this.getCameraToAerialViewCenterDistance();
                }
                if (!/* isEmpty */(this.__parent.home.getSelectedItems().length == 0)){
                    this.distanceToCenterWithSelection = distanceToCenter;
                }
                this.updateAerialViewBoundsFromHomeBounds(this.aerialViewCenteredOnSelectionEnabled);
                this.updateCameraIntervalToAerialViewCenter();
                this.placeCameraAt(distanceToCenter, firstPieceOfFurnitureAddedToEmptyHome);
            }
        }

        /**
         * Returns the distance between the current camera location and home bounds center.
         * @return {number}
         * @private
         */
        getCameraToAerialViewCenterDistance(): number {
            return Math.fround(Math.sqrt(Math.pow(Math.fround(this.aerialViewCenter(0) - this.topCamera.getX()), 2) + Math.pow(Math.fround(this.aerialViewCenter(1) - this.topCamera.getY()), 2) + Math.pow(Math.fround(this.aerialViewCenter(2) - this.topCamera.getZ()), 2)));
        }

        /**
         * Returns the middle of the aerial view bounds on the given axis, as Java's <code>(lower [axis] + upper [axis]) / 2</code> with floats
         * (the float sum halved is a float).
         * @param {number} axis
         * @return {number}
         * @private
         */
        aerialViewCenter(axis: number): number {
            return Math.fround(this.aerialViewBoundsLowerPoint[axis] + this.aerialViewBoundsUpperPoint[axis]) / 2;
        }

        /**
         * Sets the bounds that includes walls, furniture and rooms, or only selected items
         * if <code>centerOnSelection</code> is <code>true</code>.
         * @param {boolean} centerOnSelection
         * @private
         */
        updateAerialViewBoundsFromHomeBounds(centerOnSelection: boolean) {
            this.aerialViewBoundsLowerPoint = this.aerialViewBoundsUpperPoint = null;
            let selectedItems: Array<Selectable> = /* emptyList */[];
            if (centerOnSelection){
                selectedItems = <any>([]);
                {
                    let array = this.__parent.home.getSelectedItems();
                    for(let index = 0; index < array.length; index++) {
                        let item = array[index];
                        {
                            if ((item != null && (item.constructor != null && item.constructor["__interfaces"] != null && item.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Elevatable") >= 0)) && this.isItemAtVisibleLevel(<Elevatable><any>item) && (!(item != null && item instanceof <any>HomePieceOfFurniture) || (<HomePieceOfFurniture><any>item).isVisible()) && (!(item != null && item instanceof <any>Polyline) || (<Polyline><any>item).isVisibleIn3D()) && (!(item != null && item instanceof <any>DimensionLine) || (<DimensionLine><any>item).isVisibleIn3D()) && (!(item != null && item instanceof <any>Label) || (<Label><any>item).getPitch() != null)){
                                /* add */(selectedItems.push(item)>0);
                            }
                        }
                    }
                }
            }
            const selectionEmpty: boolean = /* size */(<number>selectedItems.length) === 0 || !centerOnSelection;
            let containsVisibleWalls: boolean = false;
            {
                let array = selectionEmpty ? this.__parent.home.getWalls() : Home.getWallsSubList(selectedItems);
                for(let index = 0; index < array.length; index++) {
                    let wall = array[index];
                    {
                        if (this.isItemAtVisibleLevel(wall)){
                            containsVisibleWalls = true;
                            const wallElevation: number = wall.getLevel() != null ? wall.getLevel().getElevation() : 0;
                            const minZ: number = selectionEmpty ? 0 : wallElevation;
                            const height: number = wall.getHeight();
                            let maxZ: number;
                            if (height != null){
                                maxZ = wallElevation + height;
                            } else {
                                maxZ = wallElevation + this.__parent.home.getWallHeight();
                            }
                            const heightAtEnd: number = wall.getHeightAtEnd();
                            if (heightAtEnd != null){
                                maxZ = Math.max(maxZ, wallElevation + heightAtEnd);
                            }
                            {
                                let array1 = wall.getPoints();
                                for(let index1 = 0; index1 < array1.length; index1++) {
                                    let point = array1[index1];
                                    {
                                        this.updateAerialViewBounds(point[0], point[1], minZ, maxZ);
                                    }
                                }
                            }
                        }
                    }
                }
            }
            {
                let array = selectionEmpty ? this.__parent.home.getFurniture() : Home.getFurnitureSubList(selectedItems);
                for(let index = 0; index < array.length; index++) {
                    let piece = array[index];
                    {
                        if (piece.isVisible() && this.isItemAtVisibleLevel(piece)){
                            let minZ: number;
                            let maxZ: number;
                            if (selectionEmpty){
                                minZ = Math.max(0, piece.getGroundElevation());
                                maxZ = Math.max(0, piece.getGroundElevation() + piece.getHeightInPlan());
                            } else {
                                minZ = piece.getGroundElevation();
                                maxZ = piece.getGroundElevation() + piece.getHeightInPlan();
                            }
                            {
                                let array1 = piece.getPoints();
                                for(let index1 = 0; index1 < array1.length; index1++) {
                                    let point = array1[index1];
                                    {
                                        this.updateAerialViewBounds(point[0], point[1], minZ, maxZ);
                                    }
                                }
                            }
                        }
                    }
                }
            }
            {
                let array = selectionEmpty ? this.__parent.home.getRooms() : Home.getRoomsSubList(selectedItems);
                for(let index = 0; index < array.length; index++) {
                    let room = array[index];
                    {
                        if (this.isItemAtVisibleLevel(room)){
                            let minZ: number = 0;
                            let maxZ: number = this.MIN_HEIGHT;
                            const roomLevel: Level = room.getLevel();
                            if (roomLevel != null){
                                minZ = roomLevel.getElevation() - roomLevel.getFloorThickness();
                                maxZ = roomLevel.getElevation();
                                if (selectionEmpty){
                                    minZ = Math.max(0, minZ);
                                    maxZ = Math.max(this.MIN_HEIGHT, roomLevel.getElevation());
                                }
                            }
                            {
                                let array1 = room.getPoints();
                                for(let index1 = 0; index1 < array1.length; index1++) {
                                    let point = array1[index1];
                                    {
                                        this.updateAerialViewBounds(point[0], point[1], minZ, maxZ);
                                    }
                                }
                            }
                        }
                    }
                }
            }
            {
                let array = selectionEmpty ? this.__parent.home.getPolylines() : Home.getPolylinesSubList(selectedItems);
                for(let index = 0; index < array.length; index++) {
                    let polyline = array[index];
                    {
                        if (polyline.isVisibleIn3D() && this.isItemAtVisibleLevel(polyline)){
                            let minZ: number;
                            let maxZ: number;
                            if (selectionEmpty){
                                minZ = Math.max(0, polyline.getGroundElevation());
                                maxZ = Math.max(this.MIN_HEIGHT, polyline.getGroundElevation());
                            } else {
                                minZ = maxZ = polyline.getGroundElevation();
                            }
                            {
                                let array1 = polyline.getPoints();
                                for(let index1 = 0; index1 < array1.length; index1++) {
                                    let point = array1[index1];
                                    {
                                        this.updateAerialViewBounds(point[0], point[1], minZ, maxZ);
                                    }
                                }
                            }
                        }
                    }
                }
            }
            {
                let array = selectionEmpty ? this.__parent.home.getDimensionLines() : Home.getDimensionLinesSubList(selectedItems);
                for(let index = 0; index < array.length; index++) {
                    let dimensionLine = array[index];
                    {
                        if (dimensionLine.isVisibleIn3D() && this.isItemAtVisibleLevel(dimensionLine)){
                            const levelElevation: number = dimensionLine.getLevel() != null ? dimensionLine.getLevel().getElevation() : 0;
                            let minZ: number;
                            let maxZ: number;
                            if (selectionEmpty){
                                minZ = Math.max(0, levelElevation + dimensionLine.getElevationStart());
                                maxZ = Math.max(this.MIN_HEIGHT, levelElevation + dimensionLine.getElevationEnd());
                            } else {
                                minZ = levelElevation + dimensionLine.getElevationStart();
                                maxZ = levelElevation + dimensionLine.getElevationEnd();
                            }
                            {
                                let array1 = dimensionLine.getPoints();
                                for(let index1 = 0; index1 < array1.length; index1++) {
                                    let point = array1[index1];
                                    {
                                        this.updateAerialViewBounds(point[0], point[1], minZ, maxZ);
                                    }
                                }
                            }
                        }
                    }
                }
            }
            {
                let array = selectionEmpty ? this.__parent.home.getLabels() : Home.getLabelsSubList(selectedItems);
                for(let index = 0; index < array.length; index++) {
                    let label = array[index];
                    {
                        if (label.getPitch() != null && this.isItemAtVisibleLevel(label)){
                            let minZ: number;
                            let maxZ: number;
                            if (selectionEmpty){
                                minZ = Math.max(0, label.getGroundElevation());
                                maxZ = Math.max(this.MIN_HEIGHT, label.getGroundElevation());
                            } else {
                                minZ = maxZ = label.getGroundElevation();
                            }
                            {
                                let array1 = label.getPoints();
                                for(let index1 = 0; index1 < array1.length; index1++) {
                                    let point = array1[index1];
                                    {
                                        this.updateAerialViewBounds(point[0], point[1], minZ, maxZ);
                                    }
                                }
                            }
                        }
                    }
                }
            }
            if (this.aerialViewBoundsLowerPoint == null){
                this.aerialViewBoundsLowerPoint = [0, 0, 0];
                this.aerialViewBoundsUpperPoint = [this.MIN_WIDTH, this.MIN_DEPTH, this.MIN_HEIGHT];
            } else if (containsVisibleWalls && selectionEmpty){
                if (this.MIN_WIDTH > this.aerialViewBoundsUpperPoint[0] - this.aerialViewBoundsLowerPoint[0]){
                    this.aerialViewBoundsLowerPoint[0] = Math.fround(this.aerialViewCenter(0) - this.MIN_WIDTH / 2);
                    this.aerialViewBoundsUpperPoint[0] = Math.fround(this.aerialViewBoundsLowerPoint[0] + this.MIN_WIDTH);
                }
                if (this.MIN_DEPTH > this.aerialViewBoundsUpperPoint[1] - this.aerialViewBoundsLowerPoint[1]){
                    this.aerialViewBoundsLowerPoint[1] = Math.fround(this.aerialViewCenter(1) - this.MIN_DEPTH / 2);
                    this.aerialViewBoundsUpperPoint[1] = Math.fround(this.aerialViewBoundsLowerPoint[1] + this.MIN_DEPTH);
                }
                if (this.MIN_HEIGHT > this.aerialViewBoundsUpperPoint[2] - this.aerialViewBoundsLowerPoint[2]){
                    this.aerialViewBoundsLowerPoint[2] = Math.fround(this.aerialViewCenter(2) - this.MIN_HEIGHT / 2);
                    this.aerialViewBoundsUpperPoint[2] = Math.fround(this.aerialViewBoundsLowerPoint[2] + this.MIN_HEIGHT);
                }
            }
        }

        /**
         * Adds the point at the given coordinates to aerial view bounds.
         * @param {number} x
         * @param {number} y
         * @param {number} minZ
         * @param {number} maxZ
         * @private
         */
        updateAerialViewBounds(x: number, y: number, minZ: number, maxZ: number) {
            minZ = Math.fround(minZ);
            maxZ = Math.fround(maxZ);
            if (this.aerialViewBoundsLowerPoint == null){
                this.aerialViewBoundsLowerPoint = [x, y, minZ];
                this.aerialViewBoundsUpperPoint = [x, y, maxZ];
            } else {
                this.aerialViewBoundsLowerPoint[0] = Math.min(this.aerialViewBoundsLowerPoint[0], x);
                this.aerialViewBoundsUpperPoint[0] = Math.max(this.aerialViewBoundsUpperPoint[0], x);
                this.aerialViewBoundsLowerPoint[1] = Math.min(this.aerialViewBoundsLowerPoint[1], y);
                this.aerialViewBoundsUpperPoint[1] = Math.max(this.aerialViewBoundsUpperPoint[1], y);
                this.aerialViewBoundsLowerPoint[2] = Math.min(this.aerialViewBoundsLowerPoint[2], minZ);
                this.aerialViewBoundsUpperPoint[2] = Math.max(this.aerialViewBoundsUpperPoint[2], maxZ);
            }
        }

        /**
         * Returns <code>true</code> if the given <code>item</code> is at a visible level.
         * @param {Object} item
         * @return {boolean}
         * @private
         */
        isItemAtVisibleLevel(item: Elevatable): boolean {
            return item.getLevel() == null || item.getLevel().isViewableAndVisible();
        }

        /**
         * Updates the minimum and maximum distances of the camera to the center of the aerial view.
         * @private
         */
        updateCameraIntervalToAerialViewCenter() {
            const homeBoundsWidth: number = Math.fround(this.aerialViewBoundsUpperPoint[0] - this.aerialViewBoundsLowerPoint[0]);
            const homeBoundsDepth: number = Math.fround(this.aerialViewBoundsUpperPoint[1] - this.aerialViewBoundsLowerPoint[1]);
            const homeBoundsHeight: number = Math.fround(this.aerialViewBoundsUpperPoint[2] - this.aerialViewBoundsLowerPoint[2]);
            const halfDiagonal: number = Math.fround(Math.sqrt(Math.fround(Math.fround(Math.fround(homeBoundsWidth * homeBoundsWidth) + Math.fround(homeBoundsDepth * homeBoundsDepth)) + Math.fround(homeBoundsHeight * homeBoundsHeight)))) / 2;
            this.minDistanceToAerialViewCenter = Math.fround(halfDiagonal * Math.fround(1.05));
            this.maxDistanceToAerialViewCenter = Math.max(Math.fround(5 * this.minDistanceToAerialViewCenter), 5000);
        }

        /**
         * 
         * @param {number} delta
         */
        public moveCamera(delta: number) {
            delta = Math.fround(delta);
            super.moveCamera(delta);
            delta = Math.fround(delta * 5);
            const newDistanceToCenter: number = this.getCameraToAerialViewCenterDistance() - delta;
            this.placeCameraAt(newDistanceToCenter, false);
        }

        public placeCameraAt(distanceToCenter: number, firstPieceOfFurnitureAddedToEmptyHome: boolean) {
            distanceToCenter = Math.fround(distanceToCenter);
            distanceToCenter = Math.max(distanceToCenter, this.minDistanceToAerialViewCenter);
            distanceToCenter = Math.min(distanceToCenter, this.maxDistanceToAerialViewCenter);
            if (firstPieceOfFurnitureAddedToEmptyHome){
                distanceToCenter = Math.min(distanceToCenter, Math.fround(3 * this.minDistanceToAerialViewCenter));
            }
            const distanceToCenterAtGroundLevel: number = distanceToCenter * Math.cos(this.topCamera.getPitch());
            this.topCamera.setX(this.aerialViewCenter(0) + Math.fround(Math.sin(this.topCamera.getYaw()) * distanceToCenterAtGroundLevel));
            this.topCamera.setY(this.aerialViewCenter(1) - Math.fround(Math.cos(this.topCamera.getYaw()) * distanceToCenterAtGroundLevel));
            this.topCamera.setZ(this.aerialViewCenter(2) + Math.fround(Math.fround(Math.sin(this.topCamera.getPitch())) * distanceToCenter));
        }

        /**
         * 
         * @param {number} delta
         */
        public rotateCameraYaw(delta: number) {
            delta = Math.fround(delta);
            super.rotateCameraYaw(delta);
            const newYaw: number = Math.fround(this.topCamera.getYaw() + delta);
            const distanceToCenterAtGroundLevel: number = this.getCameraToAerialViewCenterDistance() * Math.cos(this.topCamera.getPitch());
            this.topCamera.setYaw(newYaw);
            this.topCamera.setX(this.aerialViewCenter(0) + Math.fround(Math.sin(newYaw) * distanceToCenterAtGroundLevel));
            this.topCamera.setY(this.aerialViewCenter(1) - Math.fround(Math.cos(newYaw) * distanceToCenterAtGroundLevel));
        }

        /**
         * 
         * @param {number} delta
         */
        public rotateCameraPitch(delta: number) {
            delta = Math.fround(delta);
            super.rotateCameraPitch(delta);
            let newPitch: number = Math.fround(this.topCamera.getPitch() + delta);
            newPitch = Math.max(newPitch, 0);
            newPitch = Math.min(newPitch, Math.fround(Math.PI) / 2);
            const distanceToCenter: number = this.getCameraToAerialViewCenterDistance();
            const distanceToCenterAtGroundLevel: number = distanceToCenter * Math.cos(newPitch);
            this.topCamera.setPitch(newPitch);
            this.topCamera.setX(this.aerialViewCenter(0) + Math.fround(Math.sin(this.topCamera.getYaw()) * distanceToCenterAtGroundLevel));
            this.topCamera.setY(this.aerialViewCenter(1) - Math.fround(Math.cos(this.topCamera.getYaw()) * distanceToCenterAtGroundLevel));
            this.topCamera.setZ(this.aerialViewCenter(2) + Math.fround(distanceToCenter * Math.sin(newPitch)));
        }

        /**
         * 
         * @param {Camera} camera
         */
        public goToCamera(camera: Camera) {
            super.goToCamera(camera);
            this.topCamera.setCamera(camera);
            this.topCamera.setTime(camera.getTime());
            this.topCamera.setLens(camera.getLens());
            this.topCamera.setRenderer(camera.getRenderer());
            this.updateCameraFromHomeBounds(false, false);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            super.releaseMouse(x, y);
            this.updateCameraFromHomeBounds(false, false);
        }

        /**
         * 
         */
        public exit() {
            this.topCamera = null;
            {
                let array = this.__parent.home.getWalls();
                for(let index = 0; index < array.length; index++) {
                    let wall = array[index];
                    {
                        wall.removePropertyChangeListener(this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.removeWallsListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.wallsListener)));
            {
                let array = this.__parent.home.getFurniture();
                for(let index = 0; index < array.length; index++) {
                    let piece = array[index];
                    {
                        this.removePropertyChangeListener(piece, this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.removeFurnitureListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.furnitureListener)));
            {
                let array = this.__parent.home.getRooms();
                for(let index = 0; index < array.length; index++) {
                    let room = array[index];
                    {
                        room.removePropertyChangeListener(this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.removeRoomsListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.roomsListener)));
            {
                let array = this.__parent.home.getPolylines();
                for(let index = 0; index < array.length; index++) {
                    let polyline = array[index];
                    {
                        polyline.removePropertyChangeListener(this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.removePolylinesListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.polylinesListener)));
            {
                let array = this.__parent.home.getDimensionLines();
                for(let index = 0; index < array.length; index++) {
                    let dimensionLine = array[index];
                    {
                        dimensionLine.removePropertyChangeListener(this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.removeDimensionLinesListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.dimensionLinesListener)));
            {
                let array = this.__parent.home.getLabels();
                for(let index = 0; index < array.length; index++) {
                    let label = array[index];
                    {
                        label.removePropertyChangeListener(this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.removeLabelsListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.labelsListener)));
            {
                let array = this.__parent.home.getLevels();
                for(let index = 0; index < array.length; index++) {
                    let level = array[index];
                    {
                        level.removePropertyChangeListener(this.objectChangeListener);
                    }
                }
            }
            this.__parent.home.removeLevelsListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.levelsListener)));
            this.__parent.home.removeSelectionListener(this.selectionListener);
            this.__parent.preferences.removePropertyChangeListener("AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED", this.userPreferencesChangeListener);
        }
    }
    TopCameraState["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController3D.TopCameraState";


    export namespace TopCameraState {

        export class TopCameraState$0 {
            public __parent: any;
            public propertyChange(ev: PropertyChangeEvent) {
                this.__parent.updateCameraFromHomeBounds(false, false);
            }

            constructor(__parent: any) {
                this.__parent = __parent;
            }
        }


        export class TopCameraState$1 implements SelectionListener {
            public __parent: any;
            public selectionChanged(ev: SelectionEvent) {
                const selectionEmpty: boolean = /* isEmpty */(ev.getSelectedItems().length == 0);
                this.__parent.updateCameraFromHomeBounds(false, this.__parent.previousSelectionEmpty && !selectionEmpty);
                this.__parent.previousSelectionEmpty = selectionEmpty;
            }

            constructor(__parent: any) {
                this.__parent = __parent;
            }
        }
        TopCameraState$1["__interfaces"] = ["com.eteks.sweethome3d.model.SelectionListener"];


    }


    /**
     * Observer camera controller state.
     * @extends HomeController3D.EditingCameraState
     * @class
     */
    export class ObserverCameraState extends HomeController3D.EditingCameraState {
        public __parent: any;
        observerCamera: ObserverCamera;

        levelElevationChangeListener: PropertyChangeListener;

        levelsListener: CollectionListener<Level>;

        /**
         * 
         */
        public enter() {
            this.observerCamera = <ObserverCamera>this.__parent.home.getCamera();
            {
                let array = this.__parent.home.getLevels();
                for(let index = 0; index < array.length; index++) {
                    let level = array[index];
                    {
                        level.addPropertyChangeListener(this.levelElevationChangeListener);
                    }
                }
            }
            this.__parent.home.addLevelsListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.levelsListener)));
            this.selectCamera();
        }

        /**
         * Selects the camera in home if required conditions are met.
         * @private
         */
        selectCamera() {
            if (this.__parent.preferences.isObserverCameraSelectedAtChange()){
                const selectedItems: Array<Selectable> = this.__parent.home.getSelectedItems();
                if (!this.__parent.preferences.isEditingIn3DViewEnabled() || /* isEmpty */(selectedItems.length == 0) || /* size */(<number>selectedItems.length) === 1 && /* get */selectedItems[0] === this.observerCamera){
                    this.__parent.home.setSelectedItems(/* asList */[this.observerCamera].slice(0));
                }
            }
        }

        /**
         * 
         * @param {number} delta
         */
        public moveCamera(delta: number) {
            delta = Math.fround(delta);
            super.moveCamera(delta);
            this.observerCamera.setX(this.observerCamera.getX() - Math.fround(Math.fround(Math.sin(this.observerCamera.getYaw())) * delta));
            this.observerCamera.setY(this.observerCamera.getY() + Math.fround(Math.fround(Math.cos(this.observerCamera.getYaw())) * delta));
            this.selectCamera();
        }

        /**
         * 
         * @param {number} delta
         */
        public moveCameraSideways(delta: number) {
            delta = Math.fround(delta);
            super.moveCameraSideways(delta);
            this.observerCamera.setX(this.observerCamera.getX() - Math.fround(Math.fround(Math.cos(this.observerCamera.getYaw())) * delta));
            this.observerCamera.setY(this.observerCamera.getY() - Math.fround(Math.fround(Math.sin(this.observerCamera.getYaw())) * delta));
            this.selectCamera();
        }

        /**
         * 
         * @param {number} delta
         */
        public elevateCamera(delta: number) {
            delta = Math.fround(delta);
            super.elevateCamera(delta);
            let newElevation: number = this.observerCamera.getZ() + delta;
            newElevation = Math.min(Math.max(newElevation, this.getMinimumElevation()), this.__parent.preferences.getLengthUnit().getMaximumElevation());
            this.observerCamera.setZ(newElevation);
            this.selectCamera();
        }

        updateCameraMinimumElevation() {
            this.observerCamera.setZ(Math.max(this.observerCamera.getZ(), this.getMinimumElevation()));
        }

        public getMinimumElevation(): number {
            const levels: Array<Level> = this.__parent.home.getLevels();
            if (/* size */(<number>levels.length) > 0){
                return 10 + /* get */levels[0].getElevation();
            } else {
                return 10;
            }
        }

        /**
         * 
         * @param {number} delta
         */
        public rotateCameraYaw(delta: number) {
            delta = Math.fround(delta);
            super.rotateCameraYaw(delta);
            this.observerCamera.setYaw(this.observerCamera.getYaw() + delta);
            this.selectCamera();
        }

        /**
         * 
         * @param {number} delta
         */
        public rotateCameraPitch(delta: number) {
            delta = Math.fround(delta);
            super.rotateCameraPitch(delta);
            let newPitch: number = this.observerCamera.getPitch() + delta;
            newPitch = Math.min(Math.max(-<number>Math.PI / 2, newPitch), <number>Math.PI / 2);
            this.observerCamera.setPitch(newPitch);
            this.selectCamera();
        }

        /**
         * 
         * @param {number} delta
         */
        public modifyFieldOfView(delta: number) {
            delta = Math.fround(delta);
            super.modifyFieldOfView(delta);
            let newFieldOfView: number = this.observerCamera.getFieldOfView() + delta;
            newFieldOfView = <number>Math.min(Math.max(/* toRadians */(x => x * Math.PI / 180)(2), newFieldOfView), /* toRadians */(x => x * Math.PI / 180)(120));
            this.observerCamera.setFieldOfView(newFieldOfView);
            this.selectCamera();
        }

        /**
         * 
         * @param {Camera} camera
         */
        public goToCamera(camera: Camera) {
            super.goToCamera(camera);
            this.observerCamera.setCamera(camera);
            this.observerCamera.setTime(camera.getTime());
            this.observerCamera.setLens(camera.getLens());
            this.observerCamera.setRenderer(camera.getRenderer());
        }

        /**
         * 
         */
        public exit() {
            let selectedItems: Array<Selectable> = this.__parent.home.getSelectedItems();
            if (/* contains */(selectedItems.indexOf(<any>(this.observerCamera)) >= 0)){
                selectedItems = <any>(selectedItems.slice(0));
                /* remove */(a => { let index = a.indexOf(this.observerCamera); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(selectedItems);
                this.__parent.home.setSelectedItems(selectedItems);
            }
            {
                let array = this.__parent.home.getLevels();
                for(let index = 0; index < array.length; index++) {
                    let level = array[index];
                    {
                        level.removePropertyChangeListener(this.levelElevationChangeListener);
                    }
                }
            }
            this.__parent.home.removeLevelsListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this.levelsListener)));
            this.observerCamera = null;
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            if (this.observerCamera === undefined) { this.observerCamera = null; }
            this.levelElevationChangeListener = new ObserverCameraState.ObserverCameraState$0(this);
            this.levelsListener = (ev: CollectionEvent<Level>) => {
                if (ev.getType() === CollectionEvent.Type.ADD){
                    ev.getItem().addPropertyChangeListener(this.levelElevationChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE){
                    ev.getItem().removePropertyChangeListener(this.levelElevationChangeListener);
                }
                this.updateCameraMinimumElevation();
            };
        }
    }
    ObserverCameraState["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController3D.ObserverCameraState";


    export namespace ObserverCameraState {

        export class ObserverCameraState$0 {
            public __parent: any;
            public propertyChange(ev: PropertyChangeEvent) {
                if (/* name */"ELEVATION" === ev.getPropertyName()){
                    this.__parent.updateCameraMinimumElevation();
                }
            }

            constructor(__parent: any) {
                this.__parent = __parent;
            }
        }

    }


    export class HomeController3D$0 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.setCameraState(this.home.getCamera() === this.home.getTopCamera() ? this.__parent.topCameraState : this.__parent.observerCameraState);
        }

        constructor(__parent: any, private home: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController3D$1 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            if ((/* name */"ELEVATION" === ev.getPropertyName()) && this.home.getEnvironment().isObserverCameraElevationAdjusted()){
                this.home.getObserverCamera().setZ(Math.max(this.__parent.getObserverCameraMinimumElevation(this.home), Math.fround(Math.fround(this.home.getObserverCamera().getZ() + <number>ev.getNewValue()) - <number>ev.getOldValue())));
            }
        }

        constructor(__parent: any, private home: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController3D$2 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            const oldSelectedLevel: Level = <Level>ev.getOldValue();
            const selectedLevel: Level = this.home.getSelectedLevel();
            if (this.home.getEnvironment().isObserverCameraElevationAdjusted()){
                this.home.getObserverCamera().setZ(Math.max(this.__parent.getObserverCameraMinimumElevation(this.home), Math.fround(Math.fround(this.home.getObserverCamera().getZ() + (selectedLevel == null ? 0 : selectedLevel.getElevation())) - (oldSelectedLevel == null ? 0 : oldSelectedLevel.getElevation()))));
            }
            if (oldSelectedLevel != null){
                oldSelectedLevel.removePropertyChangeListener(this.levelElevationChangeListener);
            }
            if (selectedLevel != null){
                selectedLevel.addPropertyChangeListener(this.levelElevationChangeListener);
            }
        }

        constructor(__parent: any, private home: any, private levelElevationChangeListener: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController3D$3 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            const levels: Array<Level> = this.home.getLevels();
            const selectedLevel: Level = this.home.getSelectedLevel();
            let visible: boolean = true;
            for(let i: number = 0; i < /* size */(<number>levels.length); i++) {{
                /* get */levels[i].setVisible(visible);
                if (/* get */levels[i] === selectedLevel && !this.home.getEnvironment().isAllLevelsVisible()){
                    visible = false;
                }
            };}
        }

        constructor(__parent: any, private home: any) {
            this.__parent = __parent;
        }
    }

}


