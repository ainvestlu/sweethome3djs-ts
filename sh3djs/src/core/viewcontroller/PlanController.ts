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
 * Creates the controller of plan view.
 * @param {Home} home        the home plan edited by this controller and its view
 * @param {UserPreferences} preferences the preferences of the application
 * @param {Object} viewFactory a factory able to create the plan view managed by this controller
 * @param {Object} contentManager a content manager used to import furniture
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport undo support to post changes on plan by this controller
 * @class
 * @extends FurnitureController
 * @author Emmanuel Puybaret
 */
class PlanController extends FurnitureController implements Controller {
    static SCALE_VISUAL_PROPERTY: string = "com.eteks.sweethome3d.SweetHome3D.PlanScale";

    static PIXEL_MARGIN: number = 4;

    static INDICATOR_PIXEL_MARGIN: number = 5;

    static WALL_ENDS_PIXEL_MARGIN: number = 2;

    /*private*/ __com_eteks_sweethome3d_viewcontroller_PlanController_home: Home;

    /*private*/ __com_eteks_sweethome3d_viewcontroller_PlanController_preferences: any;

    /*private*/ __com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory: ViewFactory;

    /*private*/ __com_eteks_sweethome3d_viewcontroller_PlanController_contentManager: ContentManager;

    /*private*/ __com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ planView: PlanView;

    /*private*/ selectionListener: SelectionListener;

    /*private*/ wallChangeListener: PropertyChangeListener;

    /*private*/ furnitureSizeChangeListener: PropertyChangeListener;

    /*private*/ selectionState: PlanController.ControllerState;

    /*private*/ rectangleSelectionState: PlanController.ControllerState;

    /*private*/ selectionMoveState: PlanController.ControllerState;

    /*private*/ panningState: PlanController.ControllerState;

    /*private*/ dragAndDropState: PlanController.ControllerState;

    /*private*/ wallCreationState: PlanController.ControllerState;

    /*private*/ wallDrawingState: PlanController.ControllerState;

    /*private*/ wallResizeState: PlanController.ControllerState;

    /*private*/ wallArcExtentState: PlanController.ControllerState;

    /*private*/ pieceOfFurnitureRotationState: PlanController.ControllerState;

    /*private*/ pieceOfFurniturePitchRotationState: PlanController.ControllerState;

    /*private*/ pieceOfFurnitureRollRotationState: PlanController.ControllerState;

    /*private*/ pieceOfFurnitureElevationState: PlanController.ControllerState;

    /*private*/ pieceOfFurnitureHeightState: PlanController.ControllerState;

    /*private*/ pieceOfFurnitureResizeState: PlanController.ControllerState;

    /*private*/ lightPowerModificationState: PlanController.ControllerState;

    /*private*/ pieceOfFurnitureNameOffsetState: PlanController.ControllerState;

    /*private*/ pieceOfFurnitureNameRotationState: PlanController.ControllerState;

    /*private*/ cameraYawRotationState: PlanController.ControllerState;

    /*private*/ cameraPitchRotationState: PlanController.ControllerState;

    /*private*/ cameraElevationState: PlanController.ControllerState;

    /*private*/ dimensionLineCreationState: PlanController.ControllerState;

    /*private*/ dimensionLineDrawingState: PlanController.ControllerState;

    /*private*/ dimensionLineResizeState: PlanController.ControllerState;

    /*private*/ dimensionLineOffsetState: PlanController.ControllerState;

    /*private*/ dimensionLinePitchRotationState: PlanController.ControllerState;

    /*private*/ dimensionLineHeightState: PlanController.ControllerState;

    /*private*/ dimensionLineElevationState: PlanController.ControllerState;

    /*private*/ roomCreationState: PlanController.ControllerState;

    /*private*/ roomDrawingState: PlanController.ControllerState;

    /*private*/ roomResizeState: PlanController.ControllerState;

    /*private*/ roomAreaOffsetState: PlanController.ControllerState;

    /*private*/ roomAreaRotationState: PlanController.ControllerState;

    /*private*/ roomNameOffsetState: PlanController.ControllerState;

    /*private*/ roomNameRotationState: PlanController.ControllerState;

    /*private*/ polylineCreationState: PlanController.ControllerState;

    /*private*/ polylineDrawingState: PlanController.ControllerState;

    /*private*/ polylineResizeState: PlanController.ControllerState;

    /*private*/ labelCreationState: PlanController.ControllerState;

    /*private*/ labelRotationState: PlanController.ControllerState;

    /*private*/ labelElevationState: PlanController.ControllerState;

    /*private*/ compassRotationState: PlanController.ControllerState;

    /*private*/ compassResizeState: PlanController.ControllerState;

    /*private*/ state: PlanController.ControllerState;

    /*private*/ previousState: PlanController.ControllerState;

    /*private*/ xLastMousePress: number;

    /*private*/ yLastMousePress: number;

    /*private*/ shiftDownLastMousePress: boolean;

    /*private*/ alignmentActivatedLastMousePress: boolean;

    /*private*/ duplicationActivatedLastMousePress: boolean;

    /*private*/ magnetismToggledLastMousePress: boolean;

    /*private*/ pointerTypeLastMousePress: View.PointerType;

    /*private*/ xLastMouseMove: number;

    /*private*/ yLastMouseMove: number;

    /*private*/ wallsAreaCache: java.awt.geom.Area;

    /*private*/ wallsIncludingBaseboardsAreaCache: java.awt.geom.Area;

    /*private*/ insideWallsAreaCache: java.awt.geom.Area;

    /*private*/ roomPathsCache: Array<java.awt.geom.GeneralPath>;

    /*private*/ furnitureSidesCache: Map<HomePieceOfFurniture, java.awt.geom.Area>;

    /*private*/ draggedItems: Array<Selectable>;

    /*private*/ feedbackDisplayed: boolean;

    public constructor(home: Home, preferences: any, viewFactory: ViewFactory, contentManager: ContentManager | null, undoSupport: javax.swing.undo.UndoableEditSupport) {
        super(home, preferences, viewFactory, contentManager, undoSupport);
        if (this.__com_eteks_sweethome3d_viewcontroller_PlanController_home === undefined) { this.__com_eteks_sweethome3d_viewcontroller_PlanController_home = null; }
        if (this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences = null; }
        if (this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory = null; }
        if (this.__com_eteks_sweethome3d_viewcontroller_PlanController_contentManager === undefined) { this.__com_eteks_sweethome3d_viewcontroller_PlanController_contentManager = null; }
        if (this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport === undefined) { this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.planView === undefined) { this.planView = null; }
        if (this.selectionListener === undefined) { this.selectionListener = null; }
        if (this.wallChangeListener === undefined) { this.wallChangeListener = null; }
        if (this.furnitureSizeChangeListener === undefined) { this.furnitureSizeChangeListener = null; }
        if (this.selectionState === undefined) { this.selectionState = null; }
        if (this.rectangleSelectionState === undefined) { this.rectangleSelectionState = null; }
        if (this.selectionMoveState === undefined) { this.selectionMoveState = null; }
        if (this.panningState === undefined) { this.panningState = null; }
        if (this.dragAndDropState === undefined) { this.dragAndDropState = null; }
        if (this.wallCreationState === undefined) { this.wallCreationState = null; }
        if (this.wallDrawingState === undefined) { this.wallDrawingState = null; }
        if (this.wallResizeState === undefined) { this.wallResizeState = null; }
        if (this.wallArcExtentState === undefined) { this.wallArcExtentState = null; }
        if (this.pieceOfFurnitureRotationState === undefined) { this.pieceOfFurnitureRotationState = null; }
        if (this.pieceOfFurniturePitchRotationState === undefined) { this.pieceOfFurniturePitchRotationState = null; }
        if (this.pieceOfFurnitureRollRotationState === undefined) { this.pieceOfFurnitureRollRotationState = null; }
        if (this.pieceOfFurnitureElevationState === undefined) { this.pieceOfFurnitureElevationState = null; }
        if (this.pieceOfFurnitureHeightState === undefined) { this.pieceOfFurnitureHeightState = null; }
        if (this.pieceOfFurnitureResizeState === undefined) { this.pieceOfFurnitureResizeState = null; }
        if (this.lightPowerModificationState === undefined) { this.lightPowerModificationState = null; }
        if (this.pieceOfFurnitureNameOffsetState === undefined) { this.pieceOfFurnitureNameOffsetState = null; }
        if (this.pieceOfFurnitureNameRotationState === undefined) { this.pieceOfFurnitureNameRotationState = null; }
        if (this.cameraYawRotationState === undefined) { this.cameraYawRotationState = null; }
        if (this.cameraPitchRotationState === undefined) { this.cameraPitchRotationState = null; }
        if (this.cameraElevationState === undefined) { this.cameraElevationState = null; }
        if (this.dimensionLineCreationState === undefined) { this.dimensionLineCreationState = null; }
        if (this.dimensionLineDrawingState === undefined) { this.dimensionLineDrawingState = null; }
        if (this.dimensionLineResizeState === undefined) { this.dimensionLineResizeState = null; }
        if (this.dimensionLineOffsetState === undefined) { this.dimensionLineOffsetState = null; }
        if (this.dimensionLinePitchRotationState === undefined) { this.dimensionLinePitchRotationState = null; }
        if (this.dimensionLineHeightState === undefined) { this.dimensionLineHeightState = null; }
        if (this.dimensionLineElevationState === undefined) { this.dimensionLineElevationState = null; }
        if (this.roomCreationState === undefined) { this.roomCreationState = null; }
        if (this.roomDrawingState === undefined) { this.roomDrawingState = null; }
        if (this.roomResizeState === undefined) { this.roomResizeState = null; }
        if (this.roomAreaOffsetState === undefined) { this.roomAreaOffsetState = null; }
        if (this.roomAreaRotationState === undefined) { this.roomAreaRotationState = null; }
        if (this.roomNameOffsetState === undefined) { this.roomNameOffsetState = null; }
        if (this.roomNameRotationState === undefined) { this.roomNameRotationState = null; }
        if (this.polylineCreationState === undefined) { this.polylineCreationState = null; }
        if (this.polylineDrawingState === undefined) { this.polylineDrawingState = null; }
        if (this.polylineResizeState === undefined) { this.polylineResizeState = null; }
        if (this.labelCreationState === undefined) { this.labelCreationState = null; }
        if (this.labelRotationState === undefined) { this.labelRotationState = null; }
        if (this.labelElevationState === undefined) { this.labelElevationState = null; }
        if (this.compassRotationState === undefined) { this.compassRotationState = null; }
        if (this.compassResizeState === undefined) { this.compassResizeState = null; }
        if (this.state === undefined) { this.state = null; }
        if (this.previousState === undefined) { this.previousState = null; }
        if (this.xLastMousePress === undefined) { this.xLastMousePress = 0; }
        if (this.yLastMousePress === undefined) { this.yLastMousePress = 0; }
        if (this.shiftDownLastMousePress === undefined) { this.shiftDownLastMousePress = false; }
        if (this.alignmentActivatedLastMousePress === undefined) { this.alignmentActivatedLastMousePress = false; }
        if (this.duplicationActivatedLastMousePress === undefined) { this.duplicationActivatedLastMousePress = false; }
        if (this.magnetismToggledLastMousePress === undefined) { this.magnetismToggledLastMousePress = false; }
        if (this.pointerTypeLastMousePress === undefined) { this.pointerTypeLastMousePress = null; }
        if (this.xLastMouseMove === undefined) { this.xLastMouseMove = 0; }
        if (this.yLastMouseMove === undefined) { this.yLastMouseMove = 0; }
        if (this.wallsAreaCache === undefined) { this.wallsAreaCache = null; }
        if (this.wallsIncludingBaseboardsAreaCache === undefined) { this.wallsIncludingBaseboardsAreaCache = null; }
        if (this.insideWallsAreaCache === undefined) { this.insideWallsAreaCache = null; }
        if (this.roomPathsCache === undefined) { this.roomPathsCache = null; }
        if (this.furnitureSidesCache === undefined) { this.furnitureSidesCache = null; }
        if (this.draggedItems === undefined) { this.draggedItems = null; }
        this.feedbackDisplayed = true;
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home = home;
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences = preferences;
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory = viewFactory;
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_contentManager = contentManager;
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.furnitureSidesCache = new Map<HomePieceOfFurniture, java.awt.geom.Area>();
        this.selectionState = new PlanController.SelectionState(this);
        this.selectionMoveState = new PlanController.SelectionMoveState(this);
        this.rectangleSelectionState = new PlanController.RectangleSelectionState(this);
        this.panningState = new PlanController.PanningState(this);
        this.dragAndDropState = new PlanController.DragAndDropState(this);
        this.wallCreationState = new PlanController.WallCreationState(this);
        this.wallDrawingState = new PlanController.WallDrawingState(this);
        this.wallResizeState = new PlanController.WallResizeState(this);
        this.wallArcExtentState = new PlanController.WallArcExtentState(this);
        this.pieceOfFurnitureRotationState = new PlanController.PieceOfFurnitureRotationState(this);
        this.pieceOfFurniturePitchRotationState = new PlanController.PieceOfFurniturePitchRotationState(this);
        this.pieceOfFurnitureRollRotationState = new PlanController.PieceOfFurnitureRollRotationState(this);
        this.pieceOfFurnitureElevationState = new PlanController.PieceOfFurnitureElevationState(this);
        this.pieceOfFurnitureHeightState = new PlanController.PieceOfFurnitureHeightState(this);
        this.pieceOfFurnitureResizeState = new PlanController.PieceOfFurnitureResizeState(this);
        this.lightPowerModificationState = new PlanController.LightPowerModificationState(this);
        this.pieceOfFurnitureNameOffsetState = new PlanController.PieceOfFurnitureNameOffsetState(this);
        this.pieceOfFurnitureNameRotationState = new PlanController.PieceOfFurnitureNameRotationState(this);
        this.cameraYawRotationState = new PlanController.CameraYawRotationState(this);
        this.cameraPitchRotationState = new PlanController.CameraPitchRotationState(this);
        this.cameraElevationState = new PlanController.CameraElevationState(this);
        this.dimensionLineCreationState = new PlanController.DimensionLineCreationState(this);
        this.dimensionLineDrawingState = new PlanController.DimensionLineDrawingState(this);
        this.dimensionLineResizeState = new PlanController.DimensionLineResizeState(this);
        this.dimensionLineOffsetState = new PlanController.DimensionLineOffsetState(this);
        this.dimensionLinePitchRotationState = new PlanController.DimensionLinePitchRotationState(this);
        this.dimensionLineHeightState = new PlanController.DimensionLineHeightState(this);
        this.dimensionLineElevationState = new PlanController.DimensionLineElevationState(this);
        this.roomCreationState = new PlanController.RoomCreationState(this);
        this.roomDrawingState = new PlanController.RoomDrawingState(this);
        this.roomResizeState = new PlanController.RoomResizeState(this);
        this.roomAreaOffsetState = new PlanController.RoomAreaOffsetState(this);
        this.roomAreaRotationState = new PlanController.RoomAreaRotationState(this);
        this.roomNameOffsetState = new PlanController.RoomNameOffsetState(this);
        this.roomNameRotationState = new PlanController.RoomNameRotationState(this);
        this.polylineCreationState = new PlanController.PolylineCreationState(this);
        this.polylineDrawingState = new PlanController.PolylineDrawingState(this);
        this.polylineResizeState = new PlanController.PolylineResizeState(this);
        this.labelCreationState = new PlanController.LabelCreationState(this);
        this.labelRotationState = new PlanController.LabelRotationState(this);
        this.labelElevationState = new PlanController.LabelElevationState(this);
        this.compassRotationState = new PlanController.CompassRotationState(this);
        this.compassResizeState = new PlanController.CompassResizeState(this);
        this.setState(this.selectionState);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_addModelListeners();
        const scale: number = home.getNumericProperty(PlanController.SCALE_VISUAL_PROPERTY);
        if (scale != null){
            this.setScale(/* floatValue */scale);
        }
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): PlanView {
        if (this.planView == null){
            this.planView = this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory.createPlanView(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, this);
        }
        return this.planView;
    }

    /**
     * Changes current state of controller.
     * @param {PlanController.ControllerState} state
     */
    setState(state: PlanController.ControllerState) {
        let oldMode: PlanController.Mode = null;
        let oldModificationState: boolean = false;
        let oldBasePlanModificationState: boolean = false;
        if (this.state != null){
            oldMode = this.state.getMode();
            oldModificationState = this.state.isModificationState();
            oldBasePlanModificationState = this.state.isBasePlanModificationState();
            this.state.exit();
        }
        this.previousState = this.state;
        this.state = state;
        this.state.enter();
        if (oldMode !== state.getMode()){
            this.propertyChangeSupport.firePropertyChange(/* name */"MODE", oldMode, state.getMode());
        }
        if (oldModificationState !== state.isModificationState()){
            this.propertyChangeSupport.firePropertyChange(/* name */"MODIFICATION_STATE", oldModificationState, !oldModificationState);
        }
        if (oldBasePlanModificationState !== state.isBasePlanModificationState()){
            this.propertyChangeSupport.firePropertyChange(/* name */"BASE_PLAN_MODIFICATION_STATE", oldBasePlanModificationState, !oldBasePlanModificationState);
        }
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public addPropertyChangeListener(property: any, listener: PropertyChangeListener) {
        if (property == null){
            throw new TypeError("Cannot invoke \"com.eteks.sweethome3d.viewcontroller.PlanController$Property.name()\" because \"property\" is null");
        }
        this.propertyChangeSupport.addPropertyChangeListener(/* name */property, listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public removePropertyChangeListener(property: any, listener: PropertyChangeListener) {
        if (property == null){
            throw new TypeError("Cannot invoke \"com.eteks.sweethome3d.viewcontroller.PlanController$Property.name()\" because \"property\" is null");
        }
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Returns the active mode of this controller.
     * @return {PlanController.Mode}
     */
    public getMode(): PlanController.Mode {
        return this.state.getMode();
    }

    /**
     * Sets the active mode of this controller and fires a <code>PropertyChangeEvent</code>.
     * @param {PlanController.Mode} mode
     */
    public setMode(mode: PlanController.Mode) {
        const oldMode: PlanController.Mode = this.state.getMode();
        if (mode !== oldMode){
            this.state.setMode(mode);
            this.propertyChangeSupport.firePropertyChange(/* name */"MODE", oldMode, mode);
        }
    }

    /**
     * Returns <code>true</code> if the interactions in the current mode may modify
     * the state of a home.
     * @return {boolean}
     */
    public isModificationState(): boolean {
        return this.state.isModificationState();
    }

    /**
     * Returns <code>true</code> if the interactions in the current mode may modify
     * the base plan of a home.
     * @return {boolean}
     */
    public isBasePlanModificationState(): boolean {
        return this.state.isBasePlanModificationState();
    }

    /**
     * Deletes the selection in home.
     */
    public deleteSelection() {
        this.state.deleteSelection();
    }

    /**
     * Escapes of current action.
     */
    public escape() {
        this.state.escape();
    }

    /**
     * Moves the selection of (<code>dx</code>,<code>dy</code>) in home.
     * @param {number} dx
     * @param {number} dy
     */
    public moveSelection(dx: number, dy: number) {
        this.state.moveSelection(Math.fround(dx), Math.fround(dy));
    }

    /**
     * Toggles temporary magnetism feature of user preferences.
     * @param {boolean} magnetismToggled if <code>true</code> then magnetism feature is toggled.
     */
    public toggleMagnetism(magnetismToggled: boolean) {
        this.state.toggleMagnetism(magnetismToggled);
    }

    /**
     * Activates or deactivates alignment feature.
     * @param {boolean} alignmentActivated if <code>true</code> then alignment is active.
     */
    public setAlignmentActivated(alignmentActivated: boolean) {
        this.state.setAlignmentActivated(alignmentActivated);
    }

    /**
     * Activates or deactivates duplication feature.
     * @param {boolean} duplicationActivated if <code>true</code> then duplication is active.
     */
    public setDuplicationActivated(duplicationActivated: boolean) {
        this.state.setDuplicationActivated(duplicationActivated);
    }

    /**
     * Activates or deactivates edition.
     * @param {boolean} editionActivated if <code>true</code> then edition is active
     */
    public setEditionActivated(editionActivated: boolean) {
        this.state.setEditionActivated(editionActivated);
    }

    /**
     * Updates an editable property with the entered <code>value</code>.
     * @param {string} editableProperty
     * @param {Object} value
     */
    public updateEditableProperty(editableProperty: any, value: any) {
        this.state.updateEditableProperty(editableProperty, value);
    }

    public pressMouse$float$float$int$boolean$boolean(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
        this.pressMouse$float$float$int$boolean$boolean$boolean$boolean(x, y, clickCount, shiftDown, shiftDown, duplicationActivated, shiftDown);
    }

    public pressMouse$float$float$int$boolean$boolean$boolean$boolean(x: number, y: number, clickCount: number, shiftDown: boolean, alignmentActivated: boolean, duplicationActivated: boolean, magnetismToggled: boolean) {
        this.pressMouse$float$float$int$boolean$boolean$boolean$boolean$com_eteks_sweethome3d_viewcontroller_View_PointerType(x, y, clickCount, shiftDown, alignmentActivated, duplicationActivated, magnetismToggled, null);
    }

    public pressMouse$float$float$int$boolean$boolean$boolean$boolean$com_eteks_sweethome3d_viewcontroller_View_PointerType(x: number, y: number, clickCount: number, shiftDown: boolean, alignmentActivated: boolean, duplicationActivated: boolean, magnetismToggled: boolean, pointerType: View.PointerType) {
        x = Math.fround(x);
        y = Math.fround(y);
        this.xLastMousePress = x;
        this.yLastMousePress = y;
        this.xLastMouseMove = x;
        this.yLastMouseMove = y;
        this.shiftDownLastMousePress = shiftDown;
        this.alignmentActivatedLastMousePress = alignmentActivated;
        this.duplicationActivatedLastMousePress = duplicationActivated;
        this.magnetismToggledLastMousePress = magnetismToggled;
        this.pointerTypeLastMousePress = pointerType;
        this.state.pressMouse(x, y, clickCount, shiftDown, duplicationActivated);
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
    public pressMouse(x?: any, y?: any, clickCount?: any, shiftDown?: any, alignmentActivated?: any, duplicationActivated?: any, magnetismToggled?: any, pointerType?: any) {
        if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof clickCount === 'number') || clickCount === null) && ((typeof shiftDown === 'boolean') || shiftDown === null) && ((typeof alignmentActivated === 'boolean') || alignmentActivated === null) && ((typeof duplicationActivated === 'boolean') || duplicationActivated === null) && ((typeof magnetismToggled === 'boolean') || magnetismToggled === null) && ((typeof pointerType === 'number') || pointerType === null)) {
            return <any>this.pressMouse$float$float$int$boolean$boolean$boolean$boolean$com_eteks_sweethome3d_viewcontroller_View_PointerType(x, y, clickCount, shiftDown, alignmentActivated, duplicationActivated, magnetismToggled, pointerType);
        } else if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof clickCount === 'number') || clickCount === null) && ((typeof shiftDown === 'boolean') || shiftDown === null) && ((typeof alignmentActivated === 'boolean') || alignmentActivated === null) && ((typeof duplicationActivated === 'boolean') || duplicationActivated === null) && ((typeof magnetismToggled === 'boolean') || magnetismToggled === null) && pointerType === undefined) {
            return <any>this.pressMouse$float$float$int$boolean$boolean$boolean$boolean(x, y, clickCount, shiftDown, alignmentActivated, duplicationActivated, magnetismToggled);
        } else if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof clickCount === 'number') || clickCount === null) && ((typeof shiftDown === 'boolean') || shiftDown === null) && ((typeof alignmentActivated === 'boolean') || alignmentActivated === null) && duplicationActivated === undefined && magnetismToggled === undefined && pointerType === undefined) {
            return <any>this.pressMouse$float$float$int$boolean$boolean(x, y, clickCount, shiftDown, alignmentActivated);
        } else throw new Error('invalid overload');
    }

    /**
     * Processes a mouse button released event.
     * @param {number} x
     * @param {number} y
     */
    public releaseMouse(x: number, y: number) {
        this.state.releaseMouse(Math.fround(x), Math.fround(y));
    }

    /**
     * Processes a mouse button moved event.
     * @param {number} x
     * @param {number} y
     */
    public moveMouse(x: number, y: number) {
        x = Math.fround(x);
        y = Math.fround(y);
        this.xLastMouseMove = x;
        this.yLastMouseMove = y;
        this.state.moveMouse(x, y);
    }

    /**
     * Processes a zoom event.
     * @param {number} factor
     */
    public zoom(factor: number) {
        this.state.zoom(Math.fround(factor));
    }

    /**
     * Sets whether requested feedback should be displayed in the view or not.
     * @param {boolean} displayed
     */
    public setFeedbackDisplayed(displayed: boolean) {
        this.feedbackDisplayed = displayed;
        this.getView().deleteFeedback();
    }

    /**
     * Returns <code>true</code> if this view accepts to display requested feedback.
     * @return {boolean}
     */
    public isFeedbackDisplayed(): boolean {
        return this.feedbackDisplayed;
    }

    /**
     * Returns the selection state.
     * @return {PlanController.ControllerState}
     */
    getSelectionState(): PlanController.ControllerState {
        return this.selectionState;
    }

    /**
     * Returns the selection move state.
     * @return {PlanController.ControllerState}
     */
    getSelectionMoveState(): PlanController.ControllerState {
        return this.selectionMoveState;
    }

    /**
     * Returns the rectangle selection state.
     * @return {PlanController.ControllerState}
     */
    getRectangleSelectionState(): PlanController.ControllerState {
        return this.rectangleSelectionState;
    }

    /**
     * Returns the panning state.
     * @return {PlanController.ControllerState}
     */
    getPanningState(): PlanController.ControllerState {
        return this.panningState;
    }

    /**
     * Returns the drag and drop state.
     * @return {PlanController.ControllerState}
     */
    getDragAndDropState(): PlanController.ControllerState {
        return this.dragAndDropState;
    }

    /**
     * Returns the wall creation state.
     * @return {PlanController.ControllerState}
     */
    getWallCreationState(): PlanController.ControllerState {
        return this.wallCreationState;
    }

    /**
     * Returns the wall drawing state.
     * @return {PlanController.ControllerState}
     */
    getWallDrawingState(): PlanController.ControllerState {
        return this.wallDrawingState;
    }

    /**
     * Returns the wall resize state.
     * @return {PlanController.ControllerState}
     */
    getWallResizeState(): PlanController.ControllerState {
        return this.wallResizeState;
    }

    /**
     * Returns the wall arc extent state.
     * @return {PlanController.ControllerState}
     */
    getWallArcExtentState(): PlanController.ControllerState {
        return this.wallArcExtentState;
    }

    /**
     * Returns the piece rotation state.
     * @return {PlanController.ControllerState}
     */
    getPieceOfFurnitureRotationState(): PlanController.ControllerState {
        return this.pieceOfFurnitureRotationState;
    }

    /**
     * Returns the piece pitch rotation state.
     * @return {PlanController.ControllerState}
     */
    getPieceOfFurniturePitchRotationState(): PlanController.ControllerState {
        return this.pieceOfFurniturePitchRotationState;
    }

    /**
     * Returns the piece roll rotation state.
     * @return {PlanController.ControllerState}
     */
    getPieceOfFurnitureRollRotationState(): PlanController.ControllerState {
        return this.pieceOfFurnitureRollRotationState;
    }

    /**
     * Returns the piece elevation state.
     * @return {PlanController.ControllerState}
     */
    getPieceOfFurnitureElevationState(): PlanController.ControllerState {
        return this.pieceOfFurnitureElevationState;
    }

    /**
     * Returns the piece height state.
     * @return {PlanController.ControllerState}
     */
    getPieceOfFurnitureHeightState(): PlanController.ControllerState {
        return this.pieceOfFurnitureHeightState;
    }

    /**
     * Returns the piece resize state.
     * @return {PlanController.ControllerState}
     */
    getPieceOfFurnitureResizeState(): PlanController.ControllerState {
        return this.pieceOfFurnitureResizeState;
    }

    /**
     * Returns the light power modification state.
     * @return {PlanController.ControllerState}
     */
    getLightPowerModificationState(): PlanController.ControllerState {
        return this.lightPowerModificationState;
    }

    /**
     * Returns the piece name offset state.
     * @return {PlanController.ControllerState}
     */
    getPieceOfFurnitureNameOffsetState(): PlanController.ControllerState {
        return this.pieceOfFurnitureNameOffsetState;
    }

    /**
     * Returns the piece name rotation state.
     * @return {PlanController.ControllerState}
     */
    getPieceOfFurnitureNameRotationState(): PlanController.ControllerState {
        return this.pieceOfFurnitureNameRotationState;
    }

    /**
     * Returns the camera yaw rotation state.
     * @return {PlanController.ControllerState}
     */
    getCameraYawRotationState(): PlanController.ControllerState {
        return this.cameraYawRotationState;
    }

    /**
     * Returns the camera pitch rotation state.
     * @return {PlanController.ControllerState}
     */
    getCameraPitchRotationState(): PlanController.ControllerState {
        return this.cameraPitchRotationState;
    }

    /**
     * Returns the camera elevation state.
     * @return {PlanController.ControllerState}
     */
    getCameraElevationState(): PlanController.ControllerState {
        return this.cameraElevationState;
    }

    /**
     * Returns the dimension line creation state.
     * @return {PlanController.ControllerState}
     */
    getDimensionLineCreationState(): PlanController.ControllerState {
        return this.dimensionLineCreationState;
    }

    /**
     * Returns the dimension line drawing state.
     * @return {PlanController.ControllerState}
     */
    getDimensionLineDrawingState(): PlanController.ControllerState {
        return this.dimensionLineDrawingState;
    }

    /**
     * Returns the dimension line resize state.
     * @return {PlanController.ControllerState}
     */
    getDimensionLineResizeState(): PlanController.ControllerState {
        return this.dimensionLineResizeState;
    }

    /**
     * Returns the dimension line offset state.
     * @return {PlanController.ControllerState}
     */
    getDimensionLineOffsetState(): PlanController.ControllerState {
        return this.dimensionLineOffsetState;
    }

    /**
     * Returns the dimension line rotation state.
     * @return {PlanController.ControllerState}
     */
    public getDimensionLinePitchRotationState(): PlanController.ControllerState {
        return this.dimensionLinePitchRotationState;
    }

    /**
     * Returns the dimension line height state.
     * @return {PlanController.ControllerState}
     * @private
     */
    getDimensionLineHeightState(): PlanController.ControllerState {
        return this.dimensionLineHeightState;
    }

    /**
     * Returns the dimension line elevation state.
     * @return {PlanController.ControllerState}
     */
    public getDimensionLineElevationState(): PlanController.ControllerState {
        return this.dimensionLineElevationState;
    }

    /**
     * Returns the room creation state.
     * @return {PlanController.ControllerState}
     */
    getRoomCreationState(): PlanController.ControllerState {
        return this.roomCreationState;
    }

    /**
     * Returns the room drawing state.
     * @return {PlanController.ControllerState}
     */
    getRoomDrawingState(): PlanController.ControllerState {
        return this.roomDrawingState;
    }

    /**
     * Returns the room resize state.
     * @return {PlanController.ControllerState}
     */
    getRoomResizeState(): PlanController.ControllerState {
        return this.roomResizeState;
    }

    /**
     * Returns the room area offset state.
     * @return {PlanController.ControllerState}
     */
    getRoomAreaOffsetState(): PlanController.ControllerState {
        return this.roomAreaOffsetState;
    }

    /**
     * Returns the room area rotation state.
     * @return {PlanController.ControllerState}
     */
    getRoomAreaRotationState(): PlanController.ControllerState {
        return this.roomAreaRotationState;
    }

    /**
     * Returns the room name offset state.
     * @return {PlanController.ControllerState}
     */
    getRoomNameOffsetState(): PlanController.ControllerState {
        return this.roomNameOffsetState;
    }

    /**
     * Returns the room name rotation state.
     * @return {PlanController.ControllerState}
     */
    getRoomNameRotationState(): PlanController.ControllerState {
        return this.roomNameRotationState;
    }

    /**
     * Returns the polyline creation state.
     * @return {PlanController.ControllerState}
     */
    getPolylineCreationState(): PlanController.ControllerState {
        return this.polylineCreationState;
    }

    /**
     * Returns the polyline drawing state.
     * @return {PlanController.ControllerState}
     */
    getPolylineDrawingState(): PlanController.ControllerState {
        return this.polylineDrawingState;
    }

    /**
     * Returns the polyline resize state.
     * @return {PlanController.ControllerState}
     */
    getPolylineResizeState(): PlanController.ControllerState {
        return this.polylineResizeState;
    }

    /**
     * Returns the label creation state.
     * @return {PlanController.ControllerState}
     */
    getLabelCreationState(): PlanController.ControllerState {
        return this.labelCreationState;
    }

    /**
     * Returns the label rotation state.
     * @return {PlanController.ControllerState}
     */
    getLabelRotationState(): PlanController.ControllerState {
        return this.labelRotationState;
    }

    /**
     * Returns the label elevation state.
     * @return {PlanController.ControllerState}
     */
    getLabelElevationState(): PlanController.ControllerState {
        return this.labelElevationState;
    }

    /**
     * Returns the compass rotation state.
     * @return {PlanController.ControllerState}
     */
    getCompassRotationState(): PlanController.ControllerState {
        return this.compassRotationState;
    }

    /**
     * Returns the compass resize state.
     * @return {PlanController.ControllerState}
     */
    getCompassResizeState(): PlanController.ControllerState {
        return this.compassResizeState;
    }

    /**
     * Returns the abscissa of mouse position at last mouse press.
     * @return {number}
     */
    getXLastMousePress(): number {
        return this.xLastMousePress;
    }

    /**
     * Returns the ordinate of mouse position at last mouse press.
     * @return {number}
     */
    getYLastMousePress(): number {
        return this.yLastMousePress;
    }

    /**
     * Returns <code>true</code> if shift key was down at last mouse press.
     * @return {boolean}
     */
    wasShiftDownLastMousePress(): boolean {
        return this.shiftDownLastMousePress;
    }

    /**
     * Returns <code>true</code> if magnetism was toggled at last mouse press.
     * @return {boolean}
     */
    wasMagnetismToggledLastMousePress(): boolean {
        return this.magnetismToggledLastMousePress;
    }

    /**
     * Returns <code>true</code> if alignment was activated at last mouse press.
     * @return {boolean}
     */
    wasAlignmentActivatedLastMousePress(): boolean {
        return this.alignmentActivatedLastMousePress;
    }

    /**
     * Returns <code>true</code> if duplication was activated at last mouse press.
     * @return {boolean}
     */
    wasDuplicationActivatedLastMousePress(): boolean {
        return this.duplicationActivatedLastMousePress;
    }

    /**
     * Returns the pointer type used at the last mouse press.
     * @return {View.PointerType}
     */
    getPointerTypeLastMousePress(): View.PointerType {
        return this.pointerTypeLastMousePress;
    }

    /**
     * Returns the abscissa of mouse position at last mouse move.
     * @return {number}
     */
    getXLastMouseMove(): number {
        return this.xLastMouseMove;
    }

    /**
     * Returns the ordinate of mouse position at last mouse move.
     * @return {number}
     */
    getYLastMouseMove(): number {
        return this.yLastMouseMove;
    }

    /**
     * Controls the modification of the item selected in plan.
     */
    public modifySelectedItem() {
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1){
            const item: Selectable = /* get */selectedItems[0];
            if (item != null && item instanceof <any>HomePieceOfFurniture){
                this.modifySelectedFurniture();
            } else if (item != null && item instanceof <any>Wall){
                this.modifySelectedWalls();
            } else if (item != null && item instanceof <any>Room){
                this.modifySelectedRooms();
            } else if (item != null && item instanceof <any>Polyline){
                this.modifySelectedPolylines();
            } else if (item != null && item instanceof <any>DimensionLine){
                this.modifySelectedDimensionLines();
            } else if (item != null && item instanceof <any>Label){
                this.modifySelectedLabels();
            } else if (item != null && item instanceof <any>Compass){
                this.modifyCompass();
            } else if (item != null && item instanceof <any>ObserverCamera){
                this.modifyObserverCamera();
            }
        }
    }

    /**
     * Controls the modification of selected walls.
     */
    public modifySelectedWalls() {
        if (!/* isEmpty */(Home.getWallsSubList(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()).length == 0)){
            new WallController(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory, this.__com_eteks_sweethome3d_viewcontroller_PlanController_contentManager, this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport).displayView(this.getView());
        }
    }

    /**
     * Locks home base plan.
     */
    public lockBasePlan() {
        if (!this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked()){
            const allLevelsSelection: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection();
            const selection: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            const oldSelection: Selectable[] = /* toArray */selection.slice(0);
            const newSelection: Array<Selectable> = this.getItemsNotPartOfBasePlan(selection);
            const newSelectedItems: Selectable[] = /* toArray */newSelection.slice(0);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(true);
            this.selectItems$java_util_List$boolean(newSelection, allLevelsSelection);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.LockingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldSelection, allLevelsSelection, newSelectedItems));
        }
    }

    /**
     * Returns <code>true</code> it the given <code>item</code> belongs
     * to the base plan.
     * @param {Object} item
     * @return {boolean}
     */
    isItemPartOfBasePlan(item: Selectable): boolean {
        if (item != null && item instanceof <any>HomePieceOfFurniture){
            return this.isPieceOfFurniturePartOfBasePlan(<HomePieceOfFurniture><any>item);
        } else {
            return !(item != null && item instanceof <any>ObserverCamera);
        }
    }

    /**
     * Returns the items among the given list that are not part of the base plan.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items
     * @return {*[]}
     * @private
     */
    getItemsNotPartOfBasePlan(items: Array<any>): Array<Selectable> {
        const itemsNotPartOfBasePlan: Array<Selectable> = <any>([]);
        for(let index = 0; index < items.length; index++) {
            let item = items[index];
            {
                if (!this.isItemPartOfBasePlan(item)){
                    /* add */(itemsNotPartOfBasePlan.push(item)>0);
                }
            }
        }
        return itemsNotPartOfBasePlan;
    }

    /**
     * Unlocks home base plan.
     */
    public unlockBasePlan() {
        if (this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked()){
            const allLevelsSelection: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection();
            const selection: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            const selectedItems: Selectable[] = /* toArray */selection.slice(0);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(false);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setAllLevelsSelection(false);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.UnlockingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, selectedItems, allLevelsSelection));
        }
    }

    /**
     * Returns <code>true</code> if the given <code>item</code> may be moved
     * in the plan. Default implementation returns <code>true</code>.
     * @param {Object} item
     * @return {boolean}
     */
    isItemMovable(item: Selectable): boolean {
        if (item != null && item instanceof <any>HomePieceOfFurniture){
            return this.isPieceOfFurnitureMovable(<HomePieceOfFurniture><any>item);
        } else {
            return true;
        }
    }

    /**
     * Returns <code>true</code> if the given <code>item</code> may be resized.
     * Default implementation returns <code>false</code> if the given <code>item</code>
     * is a non resizable piece of furniture.
     * @param {Object} item
     * @return {boolean}
     */
    isItemResizable(item: Selectable): boolean {
        if (item != null && item instanceof <any>HomePieceOfFurniture){
            return (<HomePieceOfFurniture><any>item).isResizable();
        } else {
            return true;
        }
    }

    /**
     * Returns <code>true</code> if the given <code>item</code> may be deleted.
     * Default implementation returns <code>true</code> except if the given <code>item</code>
     * is a camera or a compass or if the given <code>item</code> isn't a
     * {@linkplain #isPieceOfFurnitureDeletable(HomePieceOfFurniture) deletable piece of furniture}.
     * @param {Object} item
     * @return {boolean}
     */
    isItemDeletable(item: Selectable): boolean {
        if (item != null && item instanceof <any>HomePieceOfFurniture){
            return this.isPieceOfFurnitureDeletable(<HomePieceOfFurniture><any>item);
        } else {
            return !((item != null && item instanceof <any>Compass) || (item != null && item instanceof <any>Camera));
        }
    }

    /**
     * Flips horizontally selected objects.
     */
    public flipHorizontally() {
        this.flipSelectedItems(true);
    }

    /**
     * Flips vertically selected objects.
     */
    public flipVertically() {
        this.flipSelectedItems(false);
    }

    flipSelectedItems(horizontally: boolean) {
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (!/* isEmpty */(selectedItems.length == 0)){
            const flippedItems: Selectable[] = /* toArray */selectedItems.slice(0);
            const itemTextBaseOffsets: number[][] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(flippedItems.length);
            for(let i: number = 0; i < itemTextBaseOffsets.length; i++) {{
                if (flippedItems[i] != null && flippedItems[i] instanceof <any>HomeFurnitureGroup){
                    const group: HomeFurnitureGroup = <HomeFurnitureGroup><any>flippedItems[i];
                    const furniture: Array<HomePieceOfFurniture> = group.getAllFurniture();
                    itemTextBaseOffsets[i] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>furniture.length) + 1);
                    itemTextBaseOffsets[i][0] = this.getTextBaseOffset(group.getName(), group.getNameStyle(), (<any>group.constructor));
                    for(let j: number = 0; j < /* size */(<number>furniture.length); j++) {{
                        const piece: HomePieceOfFurniture = /* get */furniture[j];
                        itemTextBaseOffsets[i][j + 1] = this.getTextBaseOffset(piece.getName(), piece.getNameStyle(), (<any>piece.constructor));
                    };}
                } else if (flippedItems[i] != null && flippedItems[i] instanceof <any>HomePieceOfFurniture){
                    const piece: HomePieceOfFurniture = <HomePieceOfFurniture><any>flippedItems[i];
                    itemTextBaseOffsets[i] = [this.getTextBaseOffset(piece.getName(), piece.getNameStyle(), (<any>piece.constructor))];
                } else if (flippedItems[i] != null && flippedItems[i] instanceof <any>Room){
                    const room: Room = <Room><any>flippedItems[i];
                    itemTextBaseOffsets[i] = [this.getTextBaseOffset(room.getName(), room.getNameStyle(), (<any>room.constructor)), this.getTextBaseOffset(this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getAreaFormatWithUnit().format(room.getArea()), room.getAreaStyle(), (<any>room.constructor))];
                }
            };}
            this.doFlipItems(flippedItems, itemTextBaseOffsets, horizontally);
            this.selectAndShowItems$java_util_List$boolean(selectedItems, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection());
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.FlippingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection(), /* toArray */selectedItems.slice(0), itemTextBaseOffsets, horizontally));
        }
    }

    /**
     * Flips the <code>items</code>.
     * @param {com.eteks.sweethome3d.model.Selectable[]} items
     * @param {float[][]} itemTextBaseOffsets
     * @param {boolean} horizontalFlip
     * @private
     */
    doFlipItems(items: Selectable[], itemTextBaseOffsets: number[][], horizontalFlip: boolean) {
        let minX: number = 3.4028235E38;
        let minY: number = 3.4028235E38;
        let maxX: number = -3.4028235E38;
        let maxY: number = -3.4028235E38;
        for(let index = 0; index < items.length; index++) {
            let item = items[index];
            {
                if (!(item != null && item instanceof <any>ObserverCamera)){
                    {
                        let array = item.getPoints();
                        for(let index1 = 0; index1 < array.length; index1++) {
                            let point = array[index1];
                            {
                                minX = Math.min(minX, point[0]);
                                minY = Math.min(minY, point[1]);
                                maxX = Math.max(maxX, point[0]);
                                maxY = Math.max(maxY, point[1]);
                            }
                        }
                    }
                }
            }
        }
        const symmetryX: number = Math.fround(Math.fround(minX + maxX) / 2);
        const symmetryY: number = Math.fround(Math.fround(minY + maxY) / 2);
        const flippedItems: Array<Selectable> = /* asList */items.slice(0);
        for(let i: number = 0; i < items.length; i++) {{
            this.flipItem(items[i], itemTextBaseOffsets[i], 0, horizontalFlip ? symmetryX : symmetryY, horizontalFlip, flippedItems);
        };}
    }

    /**
     * Flips the given <code>item</code> with the given axis coordinate.
     * @param {Object} item the item to flip
     * @param {float[]} itemTextBaseOffsets base offset for the texts of the item
     * @param {number} offsetIndex  index to get the first text base offset of item
     * @param {number} axisCoordinate the coordinate of the symmetry axis
     * @param {boolean} horizontalFlip if <code>true</code> the item should be flipped horizontally otherwise vertically
     * @param {*[]} flippedItems list of all the items that must be flipped
     */
    flipItem(item: Selectable, itemTextBaseOffsets: number[], offsetIndex: number, axisCoordinate: number, horizontalFlip: boolean, flippedItems: Array<Selectable>) {
        if (item != null && item instanceof <any>HomePieceOfFurniture){
            const piece: HomePieceOfFurniture = <HomePieceOfFurniture><any>item;
            if (horizontalFlip){
                piece.setX(PlanController.mirror(axisCoordinate, piece.getX()));
                piece.setAngle(-piece.getAngle());
                PlanController.flipPieceOfFurnitureName(piece, itemTextBaseOffsets[0], horizontalFlip);
            } else {
                piece.setY(PlanController.mirror(axisCoordinate, piece.getY()));
                piece.setAngle(Math.fround(Math.fround(Math.PI) - piece.getAngle()));
                PlanController.flipPieceOfFurnitureName(piece, itemTextBaseOffsets[0], horizontalFlip);
            }
            if (piece.isHorizontallyRotatable()){
                piece.setRoll(-piece.getRoll());
            }
            if (piece.isResizable()){
                piece.setModelMirrored(!piece.isModelMirrored());
            }
            if (item != null && item instanceof <any>HomeFurnitureGroup){
                const furniture: Array<HomePieceOfFurniture> = (<HomeFurnitureGroup><any>item).getAllFurniture();
                for(let i: number = 0; i < /* size */(<number>furniture.length); i++) {{
                    PlanController.flipPieceOfFurnitureName(/* get */furniture[i], itemTextBaseOffsets[i + 1], horizontalFlip);
                };}
            }
        } else if (item != null && item instanceof <any>Wall){
            const wall: Wall = <Wall><any>item;
            if (horizontalFlip){
                wall.setXStart(PlanController.mirror(axisCoordinate, wall.getXStart()));
                const wallAtStart: Wall = wall.getWallAtStart();
                if (wallAtStart != null && !/* contains */(flippedItems.indexOf(<any>(wallAtStart)) >= 0)){
                    if (wallAtStart.getWallAtStart() === wall){
                        wallAtStart.setXStart(PlanController.mirror(axisCoordinate, wallAtStart.getXStart()));
                    } else {
                        wallAtStart.setXEnd(PlanController.mirror(axisCoordinate, wallAtStart.getXEnd()));
                    }
                }
                wall.setXEnd(PlanController.mirror(axisCoordinate, wall.getXEnd()));
                const wallAtEnd: Wall = wall.getWallAtEnd();
                if (wallAtEnd != null && !/* contains */(flippedItems.indexOf(<any>(wallAtEnd)) >= 0)){
                    if (wallAtEnd.getWallAtStart() === wall){
                        wallAtEnd.setXStart(PlanController.mirror(axisCoordinate, wallAtEnd.getXStart()));
                    } else {
                        wallAtEnd.setXEnd(PlanController.mirror(axisCoordinate, wallAtEnd.getXEnd()));
                    }
                }
            } else {
                wall.setYStart(PlanController.mirror(axisCoordinate, wall.getYStart()));
                const wallAtStart: Wall = wall.getWallAtStart();
                if (wallAtStart != null && !/* contains */(flippedItems.indexOf(<any>(wallAtStart)) >= 0)){
                    if (wallAtStart.getWallAtStart() === wall){
                        wallAtStart.setYStart(PlanController.mirror(axisCoordinate, wallAtStart.getYStart()));
                    } else {
                        wallAtStart.setYEnd(PlanController.mirror(axisCoordinate, wallAtStart.getYEnd()));
                    }
                }
                wall.setYEnd(PlanController.mirror(axisCoordinate, wall.getYEnd()));
                const wallAtEnd: Wall = wall.getWallAtEnd();
                if (wallAtEnd != null && !/* contains */(flippedItems.indexOf(<any>(wallAtEnd)) >= 0)){
                    if (wallAtEnd.getWallAtStart() === wall){
                        wallAtEnd.setYStart(PlanController.mirror(axisCoordinate, wallAtEnd.getYStart()));
                    } else {
                        wallAtEnd.setYEnd(PlanController.mirror(axisCoordinate, wallAtEnd.getYEnd()));
                    }
                }
            }
            const arcExtent: number = wall.getArcExtent();
            if (arcExtent != null){
                wall.setArcExtent(-arcExtent);
            }
            PlanController.reverseWallSidesStyle(wall);
        } else if (item != null && item instanceof <any>Room){
            const room: Room = <Room><any>item;
            const points: number[][] = room.getPoints();
            for(let index = 0; index < points.length; index++) {
                let point = points[index];
                {
                    if (horizontalFlip){
                        point[0] = PlanController.mirror(axisCoordinate, point[0]);
                    } else {
                        point[1] = PlanController.mirror(axisCoordinate, point[1]);
                    }
                }
            }
            room.setPoints(points);
            const nameStyle: TextStyle = room.getNameStyle();
            const areaStyle: TextStyle = room.getAreaStyle();
            if (horizontalFlip){
                room.setNameXOffset(-room.getNameXOffset());
                room.setAreaXOffset(-room.getAreaXOffset());
                if (nameStyle != null){
                    if (nameStyle.getAlignment() === TextStyle.Alignment.LEFT){
                        room.setNameStyle(nameStyle.deriveStyleWithAlignment(TextStyle.Alignment.RIGHT));
                    } else if (nameStyle.getAlignment() === TextStyle.Alignment.RIGHT){
                        room.setNameStyle(nameStyle.deriveStyleWithAlignment(TextStyle.Alignment.LEFT));
                    }
                }
                if (areaStyle != null){
                    if (areaStyle.getAlignment() === TextStyle.Alignment.LEFT){
                        room.setAreaStyle(areaStyle.deriveStyleWithAlignment(TextStyle.Alignment.RIGHT));
                    } else if (areaStyle.getAlignment() === TextStyle.Alignment.RIGHT){
                        room.setAreaStyle(areaStyle.deriveStyleWithAlignment(TextStyle.Alignment.LEFT));
                    }
                }
            } else {
                room.setNameYOffset(-room.getNameYOffset());
                let baseOffset: number = itemTextBaseOffsets[0];
                room.setNameXOffset(Math.fround(room.getNameXOffset() - Math.fround(baseOffset * Math.fround(Math.sin(room.getNameAngle())))));
                room.setNameYOffset(Math.fround(room.getNameYOffset() - Math.fround(baseOffset * Math.fround(Math.cos(room.getNameAngle())))));
                room.setAreaYOffset(-room.getAreaYOffset());
                baseOffset = itemTextBaseOffsets[1];
                room.setAreaXOffset(Math.fround(room.getAreaXOffset() - Math.fround(baseOffset * Math.fround(Math.sin(room.getAreaAngle())))));
                room.setAreaYOffset(Math.fround(room.getAreaYOffset() - Math.fround(baseOffset * Math.fround(Math.cos(room.getAreaAngle())))));
            }
            room.setNameAngle(-room.getNameAngle());
            room.setAreaAngle(-room.getAreaAngle());
        } else if (item != null && item instanceof <any>Polyline){
            const polyline: Polyline = <Polyline><any>item;
            const points: number[][] = polyline.getPoints();
            for(let index = 0; index < points.length; index++) {
                let point = points[index];
                {
                    if (horizontalFlip){
                        point[0] = PlanController.mirror(axisCoordinate, point[0]);
                    } else {
                        point[1] = PlanController.mirror(axisCoordinate, point[1]);
                    }
                }
            }
            polyline.setPoints(points);
        } else if (item != null && item instanceof <any>DimensionLine){
            const dimensionLine: DimensionLine = <DimensionLine><any>item;
            if (dimensionLine.isElevationDimensionLine()){
                if (horizontalFlip){
                    dimensionLine.setXStart(PlanController.mirror(axisCoordinate, dimensionLine.getXStart()));
                    dimensionLine.setXEnd(dimensionLine.getXStart());
                    dimensionLine.setPitch(Math.fround(Math.fround(Math.PI) - dimensionLine.getPitch()));
                } else {
                    dimensionLine.setYStart(PlanController.mirror(axisCoordinate, dimensionLine.getYStart()));
                    dimensionLine.setYEnd(dimensionLine.getYStart());
                    dimensionLine.setPitch(-dimensionLine.getPitch());
                }
                dimensionLine.setOffset(-dimensionLine.getOffset());
            } else {
                if (horizontalFlip){
                    const xStart: number = dimensionLine.getXStart();
                    dimensionLine.setXStart(PlanController.mirror(axisCoordinate, dimensionLine.getXEnd()));
                    dimensionLine.setXEnd(PlanController.mirror(axisCoordinate, xStart));
                    const yStart: number = dimensionLine.getYStart();
                    dimensionLine.setYStart(dimensionLine.getYEnd());
                    dimensionLine.setYEnd(yStart);
                } else {
                    dimensionLine.setYStart(PlanController.mirror(axisCoordinate, dimensionLine.getYStart()));
                    dimensionLine.setYEnd(PlanController.mirror(axisCoordinate, dimensionLine.getYEnd()));
                    dimensionLine.setOffset(-dimensionLine.getOffset());
                }
            }
        } else if (item != null && item instanceof <any>Label){
            const label: Label = <Label><any>item;
            if (horizontalFlip){
                label.setX(PlanController.mirror(axisCoordinate, label.getX()));
                label.setAngle(-label.getAngle());
            } else {
                label.setY(PlanController.mirror(axisCoordinate, label.getY()));
                if (label.getPitch() != null){
                    label.setAngle(Math.fround(Math.fround(Math.PI) - label.getAngle()));
                } else {
                    label.setAngle(-label.getAngle());
                }
            }
            const style: TextStyle = label.getStyle();
            if (style != null){
                if (style.getAlignment() === TextStyle.Alignment.LEFT){
                    label.setStyle(style.deriveStyleWithAlignment(TextStyle.Alignment.RIGHT));
                } else if (style.getAlignment() === TextStyle.Alignment.RIGHT){
                    label.setStyle(style.deriveStyleWithAlignment(TextStyle.Alignment.LEFT));
                }
            }
        } else if (item != null && item instanceof <any>Compass){
            const compass: Compass = <Compass><any>item;
            if (horizontalFlip){
                compass.setX(PlanController.mirror(axisCoordinate, compass.getX()));
                compass.setNorthDirection(-compass.getNorthDirection());
            } else {
                compass.setY(PlanController.mirror(axisCoordinate, compass.getY()));
                compass.setNorthDirection(Math.fround(Math.fround(Math.PI) - compass.getNorthDirection()));
            }
        }
    }

    /**
     * Returns the symmetric of <code>value</code> about the axis at <code>axisCoordinate</code>, computed in floats
     * as Java's <code>axisCoordinate * 2 - value</code> is.
     * @param {number} axisCoordinate
     * @param {number} value
     * @return {number}
     * @private
     */
    static mirror(axisCoordinate: number, value: number): number {
        return Math.fround(Math.fround(axisCoordinate * 2) - value);
    }

    /**
     * Flips the name of the given <code>piece</code>.
     * @param {HomePieceOfFurniture} piece
     * @param {number} nameBaseOffset
     * @param {boolean} horizontalFlip
     * @private
     */
    static flipPieceOfFurnitureName(piece: HomePieceOfFurniture, nameBaseOffset: number, horizontalFlip: boolean) {
        if (horizontalFlip){
            piece.setNameXOffset(-piece.getNameXOffset());
            const nameStyle: TextStyle = piece.getNameStyle();
            if (nameStyle != null){
                if (nameStyle.getAlignment() === TextStyle.Alignment.LEFT){
                    piece.setNameStyle(nameStyle.deriveStyleWithAlignment(TextStyle.Alignment.RIGHT));
                } else if (nameStyle.getAlignment() === TextStyle.Alignment.RIGHT){
                    piece.setNameStyle(nameStyle.deriveStyleWithAlignment(TextStyle.Alignment.LEFT));
                }
            }
        } else {
            piece.setNameYOffset(-piece.getNameYOffset());
            if (piece.getNameXOffset() !== 0 || piece.getNameYOffset() !== 0){
                piece.setNameXOffset(Math.fround(piece.getNameXOffset() - Math.fround(nameBaseOffset * Math.fround(Math.sin(piece.getNameAngle())))));
                piece.setNameYOffset(Math.fround(piece.getNameYOffset() - Math.fround(nameBaseOffset * Math.fround(Math.cos(piece.getNameAngle())))));
            }
            piece.setNameAngle(-piece.getNameAngle());
        }
    }

    /**
     * Returns the offset between the vertical middle of the text and its base.
     * @param {string} text
     * @param {TextStyle} textStyle
     * @param {Object} itemClass
     * @return {number}
     * @private
     */
    getTextBaseOffset(text: string, textStyle: TextStyle, itemClass: any): number {
        if (textStyle == null){
            textStyle = this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getDefaultTextStyle(itemClass);
        }
        const textBounds: number[][] = this.getView().getTextBounds(text != null ? text : "Ag", textStyle, 0, 0, 0);
        return Math.fround(Math.fround(textBounds[textBounds.length - 1][1] + textBounds[0][1]) / 2);
    }

    /**
     * Controls how selected walls are joined.
     */
    public joinSelectedWalls() {
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        const selectedWalls: Array<Wall> = Home.getWallsSubList(selectedItems);
        const walls: Wall[] = [null, null];
        for(let index = 0; index < selectedWalls.length; index++) {
            let wall = selectedWalls[index];
            {
                if ((wall.getArcExtent() == null || wall.getArcExtent() === 0.0) && (wall.getWallAtStart() == null || wall.getWallAtEnd() == null)){
                    if (walls[0] == null){
                        walls[0] = wall;
                    } else {
                        walls[1] = wall;
                        break;
                    }
                }
            }
        }
        if (walls[1] == null){
            /* sort */((l,c) => { if((<any>c).compare) l.sort((e1,e2)=>(<any>c).compare(e1,e2)); else l.sort(<any>c); })(selectedWalls,new PlanController.PlanController$0(this, walls));
            if (selectedWalls.length < 2){
                throw new IndexOutOfBoundsException("Index 1 out of bounds for length " + selectedWalls.length);
            }
            if (walls[0] !== selectedWalls[1]){
                walls[1] = selectedWalls[1];
            }
        }
        if (walls[1] != null){
            const firstWallAngle: number = Math.atan2(Math.fround(walls[0].getYEnd() - walls[0].getYStart()), Math.fround(walls[0].getXEnd() - walls[0].getXStart()));
            const secondWallAngle: number = Math.atan2(Math.fround(walls[1].getYEnd() - walls[1].getYStart()), Math.fround(walls[1].getXEnd() - walls[1].getXStart()));
            const wallsAngle: number = Math.abs(firstWallAngle - secondWallAngle) % Math.PI;
            const parallel: boolean = wallsAngle <= Math.PI / 360 || (Math.PI - wallsAngle) <= Math.PI / 360;
            let joinPoint: number[] = null;
            if (!parallel){
                joinPoint = PlanController.computeIntersection$float$float$float$float$float$float$float$float(walls[0].getXStart(), walls[0].getYStart(), walls[0].getXEnd(), walls[0].getYEnd(), walls[1].getXStart(), walls[1].getYStart(), walls[1].getXEnd(), walls[1].getYEnd());
            } else if (java.awt.geom.Line2D.ptLineDistSq(walls[1].getXStart(), walls[1].getYStart(), walls[1].getXEnd(), walls[1].getYEnd(), walls[0].getXStart(), walls[0].getYStart()) < 0.01 && java.awt.geom.Line2D.ptLineDistSq(walls[1].getXStart(), walls[1].getYStart(), walls[1].getXEnd(), walls[1].getYEnd(), walls[0].getXEnd(), walls[0].getYEnd()) < 0.01){
                if ((walls[1].getWallAtStart() == null) !== (walls[1].getWallAtEnd() == null)){
                    if (walls[1].getWallAtStart() == null){
                        joinPoint = [walls[1].getXStart(), walls[1].getYStart()];
                    } else {
                        joinPoint = [walls[1].getXEnd(), walls[1].getYEnd()];
                    }
                } else if (walls[1].getWallAtStart() == null && walls[1].getWallAtEnd() == null){
                    const wallStartDistanceToSegment: number = java.awt.geom.Line2D.ptSegDistSq(walls[1].getXStart(), walls[1].getYStart(), walls[1].getXEnd(), walls[1].getYEnd(), walls[0].getXStart(), walls[0].getYStart());
                    const wallEndDistanceToSegment: number = java.awt.geom.Line2D.ptSegDistSq(walls[1].getXStart(), walls[1].getYStart(), walls[1].getXEnd(), walls[1].getYEnd(), walls[0].getXEnd(), walls[0].getYEnd());
                    if (wallStartDistanceToSegment > 0.01 && wallEndDistanceToSegment > 0.01){
                        if (walls[0].getWallAtEnd() != null || walls[0].getWallAtStart() == null && wallStartDistanceToSegment <= wallEndDistanceToSegment){
                            if (java.awt.geom.Point2D.distanceSq(walls[1].getXStart(), walls[1].getYStart(), walls[0].getXStart(), walls[0].getYStart()) < java.awt.geom.Point2D.distanceSq(walls[1].getXEnd(), walls[1].getYEnd(), walls[0].getXStart(), walls[0].getYStart())){
                                joinPoint = [walls[1].getXStart(), walls[1].getYStart()];
                            } else {
                                joinPoint = [walls[1].getXEnd(), walls[1].getYEnd()];
                            }
                        } else {
                            if (java.awt.geom.Point2D.distanceSq(walls[1].getXStart(), walls[1].getYStart(), walls[0].getXEnd(), walls[0].getYEnd()) < java.awt.geom.Point2D.distanceSq(walls[1].getXEnd(), walls[1].getYEnd(), walls[0].getXEnd(), walls[0].getYEnd())){
                                joinPoint = [walls[1].getXStart(), walls[1].getYStart()];
                            } else {
                                joinPoint = [walls[1].getXEnd(), walls[1].getYEnd()];
                            }
                        }
                    }
                }
            }
            if (joinPoint != null){
                const joinedWalls: PlanController.JoinedWall[] = PlanController.JoinedWall.getJoinedWalls(/* asList */[walls[0], walls[1]]);
                this.doJoinWalls(joinedWalls, joinPoint);
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.WallsJoiningUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, /* toArray */selectedItems.slice(0), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection(), joinedWalls, joinPoint));
            }
        }
    }

    /**
     * Joins two walls at the given point.
     * @param {com.eteks.sweethome3d.viewcontroller.PlanController.JoinedWall[]} joinedWalls
     * @param {float[]} joinPoint
     * @private
     */
    doJoinWalls(joinedWalls: PlanController.JoinedWall[], joinPoint: number[]) {
        const walls: Wall[] = [joinedWalls[0].getWall(), joinedWalls[1].getWall()];
        let connected: boolean = false;
        for(let i: number = 0; i < 2; i++) {{
            let joinAtEnd: boolean = walls[i].getWallAtEnd() == null;
            let joinAtStart: boolean = walls[i].getWallAtStart() == null;
            if (joinAtStart && joinAtEnd){
                if (java.awt.geom.Point2D.distanceSq(walls[i].getXStart(), walls[i].getYStart(), joinPoint[0], joinPoint[1]) < java.awt.geom.Point2D.distanceSq(walls[i].getXEnd(), walls[i].getYEnd(), joinPoint[0], joinPoint[1])){
                    joinAtEnd = false;
                } else {
                    joinAtStart = false;
                }
            }
            if (joinAtEnd){
                walls[i].setXEnd(joinPoint[0]);
                walls[i].setYEnd(joinPoint[1]);
            } else if (joinAtStart){
                walls[i].setXStart(joinPoint[0]);
                walls[i].setYStart(joinPoint[1]);
            }
            if (connected || walls[(i + 1) % 2].getWallAtStart() == null || walls[(i + 1) % 2].getWallAtEnd() == null){
                if (joinAtEnd){
                    walls[i].setWallAtEnd(walls[(i + 1) % 2]);
                    connected = true;
                } else if (joinAtStart){
                    walls[i].setWallAtStart(walls[(i + 1) % 2]);
                    connected = true;
                }
            }
        };}
        if (connected){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setSelectedItems(/* asList */[walls[0], walls[1]]);
        } else {
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setSelectedItems(/* asList */[walls[0]]);
        }
    }

    /**
     * Controls the direction reverse of selected walls.
     */
    public reverseSelectedWallsDirection() {
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        const selectedWalls: Array<Wall> = Home.getWallsSubList(selectedItems);
        if (!/* isEmpty */(selectedWalls.length == 0)){
            const reversedWalls: Wall[] = /* toArray */selectedWalls.slice(0);
            this.doReverseWallsDirection(reversedWalls);
            this.selectAndShowItems$java_util_List$boolean(/* asList */reversedWalls.slice(0), false);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.WallsDirectionReversingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, /* toArray */selectedItems.slice(0), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection(), reversedWalls));
        }
    }

    /**
     * Reverses the <code>walls</code> direction.
     * @param {com.eteks.sweethome3d.model.Wall[]} walls
     * @private
     */
    doReverseWallsDirection(walls: Wall[]) {
        for(let index = 0; index < walls.length; index++) {
            let wall = walls[index];
            {
                const xStart: number = wall.getXStart();
                const yStart: number = wall.getYStart();
                const xEnd: number = wall.getXEnd();
                const yEnd: number = wall.getYEnd();
                wall.setXStart(xEnd);
                wall.setYStart(yEnd);
                wall.setXEnd(xStart);
                wall.setYEnd(yStart);
                if (wall.getArcExtent() != null){
                    wall.setArcExtent(-wall.getArcExtent());
                }
                const wallAtStart: Wall = wall.getWallAtStart();
                const joinedAtEndOfWallAtStart: boolean = wallAtStart != null && wallAtStart.getWallAtEnd() === wall;
                const joinedAtStartOfWallAtStart: boolean = wallAtStart != null && wallAtStart.getWallAtStart() === wall;
                const wallAtEnd: Wall = wall.getWallAtEnd();
                const joinedAtEndOfWallAtEnd: boolean = wallAtEnd != null && wallAtEnd.getWallAtEnd() === wall;
                const joinedAtStartOfWallAtEnd: boolean = wallAtEnd != null && wallAtEnd.getWallAtStart() === wall;
                wall.setWallAtStart(wallAtEnd);
                wall.setWallAtEnd(wallAtStart);
                if (joinedAtEndOfWallAtStart){
                    wallAtStart.setWallAtEnd(wall);
                } else if (joinedAtStartOfWallAtStart){
                    wallAtStart.setWallAtStart(wall);
                }
                if (joinedAtEndOfWallAtEnd){
                    wallAtEnd.setWallAtEnd(wall);
                } else if (joinedAtStartOfWallAtEnd){
                    wallAtEnd.setWallAtStart(wall);
                }
                const heightAtEnd: number = wall.getHeightAtEnd();
                if (heightAtEnd != null){
                    const height: number = wall.getHeight();
                    wall.setHeight(heightAtEnd);
                    wall.setHeightAtEnd(height);
                }
                PlanController.reverseWallSidesStyle(wall);
            }
        }
    }

    /**
     * Exchanges the style of wall sides.
     * @param {Wall} wall
     * @private
     */
    static reverseWallSidesStyle(wall: Wall) {
        const rightSideColor: number = wall.getRightSideColor();
        const rightSideTexture: HomeTexture = wall.getRightSideTexture();
        const leftSideShininess: number = wall.getLeftSideShininess();
        const leftSideBaseboard: Baseboard = wall.getLeftSideBaseboard();
        const leftSideColor: number = wall.getLeftSideColor();
        const leftSideTexture: HomeTexture = wall.getLeftSideTexture();
        const rightSideShininess: number = wall.getRightSideShininess();
        const rightSideBaseboard: Baseboard = wall.getRightSideBaseboard();
        wall.setLeftSideColor(rightSideColor);
        wall.setLeftSideTexture(rightSideTexture);
        wall.setLeftSideShininess(rightSideShininess);
        wall.setLeftSideBaseboard(rightSideBaseboard);
        wall.setRightSideColor(leftSideColor);
        wall.setRightSideTexture(leftSideTexture);
        wall.setRightSideShininess(leftSideShininess);
        wall.setRightSideBaseboard(leftSideBaseboard);
    }

    /**
     * Controls the split of the selected wall in two joined walls of equal length.
     */
    public splitSelectedWall() {
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        const selectedWalls: Array<Wall> = Home.getWallsSubList(selectedItems);
        if (/* size */(<number>selectedWalls.length) === 1){
            const allLevelsSelection: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection();
            const basePlanLocked: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
            const splitWall: Wall = /* get */selectedWalls[0];
            const splitJoinedWall: PlanController.JoinedWall = new PlanController.JoinedWall(splitWall);
            const xStart: number = splitWall.getXStart();
            const yStart: number = splitWall.getYStart();
            const xEnd: number = splitWall.getXEnd();
            const yEnd: number = splitWall.getYEnd();
            const xMiddle: number = Math.fround(Math.fround(xStart + xEnd) / 2);
            const yMiddle: number = Math.fround(Math.fround(yStart + yEnd) / 2);
            const wallAtStart: Wall = splitWall.getWallAtStart();
            const joinedAtEndOfWallAtStart: boolean = wallAtStart != null && wallAtStart.getWallAtEnd() === splitWall;
            const joinedAtStartOfWallAtStart: boolean = wallAtStart != null && wallAtStart.getWallAtStart() === splitWall;
            const wallAtEnd: Wall = splitWall.getWallAtEnd();
            const joinedAtEndOfWallAtEnd: boolean = wallAtEnd != null && wallAtEnd.getWallAtEnd() === splitWall;
            const joinedAtStartOfWallAtEnd: boolean = wallAtEnd != null && wallAtEnd.getWallAtStart() === splitWall;
            const firstWall: Wall = <Wall>splitWall.duplicate();
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addWall(firstWall);
            firstWall.setLevel(splitWall.getLevel());
            const secondWall: Wall = <Wall>splitWall.duplicate();
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addWall(secondWall);
            secondWall.setLevel(splitWall.getLevel());
            firstWall.setXEnd(xMiddle);
            firstWall.setYEnd(yMiddle);
            secondWall.setXStart(xMiddle);
            secondWall.setYStart(yMiddle);
            if (splitWall.getHeightAtEnd() != null){
                if (splitWall.getHeight() == null){
                    throw new TypeError("Cannot invoke \"java.lang.Float.floatValue()\" because the return value of \"com.eteks.sweethome3d.model.Wall.getHeight()\" is null");
                }
                const heightAtMiddle: number = Math.fround(Math.fround(splitWall.getHeight() + splitWall.getHeightAtEnd()) / 2);
                firstWall.setHeightAtEnd(heightAtMiddle);
                secondWall.setHeight(heightAtMiddle);
            }
            firstWall.setWallAtEnd(secondWall);
            secondWall.setWallAtStart(firstWall);
            firstWall.setWallAtStart(wallAtStart);
            if (joinedAtEndOfWallAtStart){
                wallAtStart.setWallAtEnd(firstWall);
            } else if (joinedAtStartOfWallAtStart){
                wallAtStart.setWallAtStart(firstWall);
            }
            secondWall.setWallAtEnd(wallAtEnd);
            if (joinedAtStartOfWallAtEnd){
                wallAtEnd.setWallAtStart(secondWall);
            } else if (joinedAtEndOfWallAtEnd){
                wallAtEnd.setWallAtEnd(secondWall);
            }
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteWall(splitWall);
            this.selectAndShowItems$java_util_List$boolean(/* asList */[firstWall].slice(0), false);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.WallSplittingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, /* toArray */selectedItems.slice(0), basePlanLocked, allLevelsSelection, splitJoinedWall, new PlanController.JoinedWall(firstWall), new PlanController.JoinedWall(secondWall), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked()));
        }
    }

    /**
     * Controls the modification of the selected rooms.
     */
    public modifySelectedRooms() {
        if (!/* isEmpty */(Home.getRoomsSubList(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()).length == 0)){
            new RoomController(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory, this.__com_eteks_sweethome3d_viewcontroller_PlanController_contentManager, this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport).displayView(this.getView());
        }
    }

    createDimensionLine$float$float(x: number, y: number) {
        new DimensionLineController(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, x, y, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory, this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport).displayView(this.getView());
    }

    /**
     * Creates a new label using its controller.
     * @param {number} x
     * @param {number} y
     */
    createLabel(x: number, y: number) {
        new LabelController(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, x, y, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory, this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport).displayView(this.getView());
    }

    /**
     * Controls the modification of the selected labels.
     */
    public modifySelectedLabels() {
        if (!/* isEmpty */(Home.getLabelsSubList(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()).length == 0)){
            new LabelController(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory, this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport).displayView(this.getView());
        }
    }

    /**
     * Controls the modification of the selected polylines.
     */
    public modifySelectedPolylines() {
        if (!/* isEmpty */(Home.getPolylinesSubList(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()).length == 0)){
            new PolylineController(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory, this.__com_eteks_sweethome3d_viewcontroller_PlanController_contentManager, this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport).displayView(this.getView());
        }
    }

    /**
     * Controls the modification of the selected labels.
     */
    public modifySelectedDimensionLines() {
        if (!/* isEmpty */(Home.getDimensionLinesSubList(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()).length == 0)){
            new DimensionLineController(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory, this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport).displayView(this.getView());
        }
    }

    /**
     * Controls the modification of the compass.
     */
    public modifyCompass() {
        new CompassController(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory, this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport).displayView(this.getView());
    }

    /**
     * Controls the modification of the observer camera.
     */
    public modifyObserverCamera() {
        new ObserverCameraController(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory).displayView(this.getView());
    }

    /**
     * Toggles bold style of texts in selected items.
     */
    public toggleBoldStyle() {
        let selectionBoldStyle: boolean = null;
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            for(let index = 0; index < array.length; index++) {
                let item = array[index];
                {
                    let bold: boolean;
                    if (item != null && item instanceof <any>Label){
                        bold = this.getItemTextStyle(item, (<Label><any>item).getStyle()).isBold();
                    } else if ((item != null && item instanceof <any>HomePieceOfFurniture) && (<HomePieceOfFurniture><any>item).isVisible()){
                        bold = this.getItemTextStyle(item, (<HomePieceOfFurniture><any>item).getNameStyle()).isBold();
                    } else if (item != null && item instanceof <any>Room){
                        const room: Room = <Room><any>item;
                        bold = this.getItemTextStyle(room, room.getNameStyle()).isBold();
                        if (bold !== this.getItemTextStyle(room, room.getAreaStyle()).isBold()){
                            bold = null;
                        }
                    } else if (item != null && item instanceof <any>DimensionLine){
                        bold = this.getItemTextStyle(item, (<DimensionLine><any>item).getLengthStyle()).isBold();
                    } else {
                        continue;
                    }
                    if (selectionBoldStyle == null){
                        selectionBoldStyle = bold;
                    } else if (bold == null || !(selectionBoldStyle === bold)){
                        selectionBoldStyle = null;
                        break;
                    }
                }
            }
        }
        if (selectionBoldStyle == null){
            selectionBoldStyle = true;
        } else {
            selectionBoldStyle = !selectionBoldStyle;
        }
        const itemsWithText: Array<Selectable> = <any>([]);
        const oldTextStyles: Array<TextStyle> = <any>([]);
        const textStyles: Array<TextStyle> = <any>([]);
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            for(let index = 0; index < array.length; index++) {
                let item = array[index];
                {
                    if (item != null && item instanceof <any>Label){
                        const label: Label = <Label><any>item;
                        /* add */(itemsWithText.push(label)>0);
                        const oldTextStyle: TextStyle = this.getItemTextStyle(label, label.getStyle());
                        /* add */(oldTextStyles.push(oldTextStyle)>0);
                        /* add */(textStyles.push(oldTextStyle.deriveBoldStyle(selectionBoldStyle))>0);
                    } else if (item != null && item instanceof <any>HomePieceOfFurniture){
                        const piece: HomePieceOfFurniture = <HomePieceOfFurniture><any>item;
                        if (piece.isVisible()){
                            /* add */(itemsWithText.push(piece)>0);
                            const oldNameStyle: TextStyle = this.getItemTextStyle(piece, piece.getNameStyle());
                            /* add */(oldTextStyles.push(oldNameStyle)>0);
                            /* add */(textStyles.push(oldNameStyle.deriveBoldStyle(selectionBoldStyle))>0);
                        }
                    } else if (item != null && item instanceof <any>Room){
                        const room: Room = <Room><any>item;
                        /* add */(itemsWithText.push(room)>0);
                        const oldNameStyle: TextStyle = this.getItemTextStyle(room, room.getNameStyle());
                        /* add */(oldTextStyles.push(oldNameStyle)>0);
                        /* add */(textStyles.push(oldNameStyle.deriveBoldStyle(selectionBoldStyle))>0);
                        const oldAreaStyle: TextStyle = this.getItemTextStyle(room, room.getAreaStyle());
                        /* add */(oldTextStyles.push(oldAreaStyle)>0);
                        /* add */(textStyles.push(oldAreaStyle.deriveBoldStyle(selectionBoldStyle))>0);
                    } else if (item != null && item instanceof <any>DimensionLine){
                        const dimensionLine: DimensionLine = <DimensionLine><any>item;
                        /* add */(itemsWithText.push(dimensionLine)>0);
                        const oldLengthStyle: TextStyle = this.getItemTextStyle(dimensionLine, dimensionLine.getLengthStyle());
                        /* add */(oldTextStyles.push(oldLengthStyle)>0);
                        /* add */(textStyles.push(oldLengthStyle.deriveBoldStyle(selectionBoldStyle))>0);
                    }
                }
            }
        }
        this.modifyTextStyle(/* toArray */itemsWithText.slice(0), /* toArray */oldTextStyles.slice(0), /* toArray */textStyles.slice(0));
    }

    /**
     * Returns <code>textStyle</code> if not null or the default text style.
     * @param {Object} item
     * @param {TextStyle} textStyle
     * @return {TextStyle}
     * @private
     */
    getItemTextStyle(item: Selectable, textStyle: TextStyle): TextStyle {
        if (textStyle == null){
            textStyle = this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getDefaultTextStyle((<any>item.constructor));
        }
        return textStyle;
    }

    /**
     * Toggles italic style of texts in selected items.
     */
    public toggleItalicStyle() {
        let selectionItalicStyle: boolean = null;
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            for(let index = 0; index < array.length; index++) {
                let item = array[index];
                {
                    let italic: boolean;
                    if (item != null && item instanceof <any>Label){
                        italic = this.getItemTextStyle(item, (<Label><any>item).getStyle()).isItalic();
                    } else if ((item != null && item instanceof <any>HomePieceOfFurniture) && (<HomePieceOfFurniture><any>item).isVisible()){
                        italic = this.getItemTextStyle(item, (<HomePieceOfFurniture><any>item).getNameStyle()).isItalic();
                    } else if (item != null && item instanceof <any>Room){
                        const room: Room = <Room><any>item;
                        italic = this.getItemTextStyle(room, room.getNameStyle()).isItalic();
                        if (italic !== this.getItemTextStyle(room, room.getAreaStyle()).isItalic()){
                            italic = null;
                        }
                    } else if (item != null && item instanceof <any>DimensionLine){
                        italic = this.getItemTextStyle(item, (<DimensionLine><any>item).getLengthStyle()).isItalic();
                    } else {
                        continue;
                    }
                    if (selectionItalicStyle == null){
                        selectionItalicStyle = italic;
                    } else if (italic == null || !(selectionItalicStyle === italic)){
                        selectionItalicStyle = null;
                        break;
                    }
                }
            }
        }
        if (selectionItalicStyle == null){
            selectionItalicStyle = true;
        } else {
            selectionItalicStyle = !selectionItalicStyle;
        }
        const itemsWithText: Array<Selectable> = <any>([]);
        const oldTextStyles: Array<TextStyle> = <any>([]);
        const textStyles: Array<TextStyle> = <any>([]);
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            for(let index = 0; index < array.length; index++) {
                let item = array[index];
                {
                    if (item != null && item instanceof <any>Label){
                        const label: Label = <Label><any>item;
                        /* add */(itemsWithText.push(label)>0);
                        const oldTextStyle: TextStyle = this.getItemTextStyle(label, label.getStyle());
                        /* add */(oldTextStyles.push(oldTextStyle)>0);
                        /* add */(textStyles.push(oldTextStyle.deriveItalicStyle(selectionItalicStyle))>0);
                    } else if (item != null && item instanceof <any>HomePieceOfFurniture){
                        const piece: HomePieceOfFurniture = <HomePieceOfFurniture><any>item;
                        if (piece.isVisible()){
                            /* add */(itemsWithText.push(piece)>0);
                            const oldNameStyle: TextStyle = this.getItemTextStyle(piece, piece.getNameStyle());
                            /* add */(oldTextStyles.push(oldNameStyle)>0);
                            /* add */(textStyles.push(oldNameStyle.deriveItalicStyle(selectionItalicStyle))>0);
                        }
                    } else if (item != null && item instanceof <any>Room){
                        const room: Room = <Room><any>item;
                        /* add */(itemsWithText.push(room)>0);
                        const oldNameStyle: TextStyle = this.getItemTextStyle(room, room.getNameStyle());
                        /* add */(oldTextStyles.push(oldNameStyle)>0);
                        /* add */(textStyles.push(oldNameStyle.deriveItalicStyle(selectionItalicStyle))>0);
                        const oldAreaStyle: TextStyle = this.getItemTextStyle(room, room.getAreaStyle());
                        /* add */(oldTextStyles.push(oldAreaStyle)>0);
                        /* add */(textStyles.push(oldAreaStyle.deriveItalicStyle(selectionItalicStyle))>0);
                    } else if (item != null && item instanceof <any>DimensionLine){
                        const dimensionLine: DimensionLine = <DimensionLine><any>item;
                        /* add */(itemsWithText.push(dimensionLine)>0);
                        const oldLengthStyle: TextStyle = this.getItemTextStyle(dimensionLine, dimensionLine.getLengthStyle());
                        /* add */(oldTextStyles.push(oldLengthStyle)>0);
                        /* add */(textStyles.push(oldLengthStyle.deriveItalicStyle(selectionItalicStyle))>0);
                    }
                }
            }
        }
        this.modifyTextStyle(/* toArray */itemsWithText.slice(0), /* toArray */oldTextStyles.slice(0), /* toArray */textStyles.slice(0));
    }

    /**
     * Increase the size of texts in selected items.
     */
    public increaseTextSize() {
        this.applyFactorToTextSize(Math.fround(1.1));
    }

    /**
     * Decrease the size of texts in selected items.
     */
    public decreaseTextSize() {
        this.applyFactorToTextSize(Math.fround(1 / Math.fround(1.1)));
    }

    /**
     * Applies a factor to the font size of the texts of the selected items in home.
     * @param {number} factor
     * @private
     */
    applyFactorToTextSize(factor: number) {
        const itemsWithText: Array<Selectable> = <any>([]);
        const oldTextStyles: Array<TextStyle> = <any>([]);
        const textStyles: Array<TextStyle> = <any>([]);
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            for(let index = 0; index < array.length; index++) {
                let item = array[index];
                {
                    if (item != null && item instanceof <any>Label){
                        const label: Label = <Label><any>item;
                        /* add */(itemsWithText.push(label)>0);
                        const oldLabelStyle: TextStyle = this.getItemTextStyle(item, label.getStyle());
                        /* add */(oldTextStyles.push(oldLabelStyle)>0);
                        /* add */(textStyles.push(oldLabelStyle.deriveStyleWithFontSize(Math.roundToInt(Math.fround(oldLabelStyle.getFontSize() * factor))))>0);
                    } else if (item != null && item instanceof <any>HomePieceOfFurniture){
                        const piece: HomePieceOfFurniture = <HomePieceOfFurniture><any>item;
                        if (piece.isVisible()){
                            /* add */(itemsWithText.push(piece)>0);
                            const oldNameStyle: TextStyle = this.getItemTextStyle(piece, piece.getNameStyle());
                            /* add */(oldTextStyles.push(oldNameStyle)>0);
                            /* add */(textStyles.push(oldNameStyle.deriveStyleWithFontSize(Math.roundToInt(Math.fround(oldNameStyle.getFontSize() * factor))))>0);
                        }
                    } else if (item != null && item instanceof <any>Room){
                        const room: Room = <Room><any>item;
                        /* add */(itemsWithText.push(room)>0);
                        const oldNameStyle: TextStyle = this.getItemTextStyle(room, room.getNameStyle());
                        /* add */(oldTextStyles.push(oldNameStyle)>0);
                        /* add */(textStyles.push(oldNameStyle.deriveStyleWithFontSize(Math.roundToInt(Math.fround(oldNameStyle.getFontSize() * factor))))>0);
                        const oldAreaStyle: TextStyle = this.getItemTextStyle(room, room.getAreaStyle());
                        /* add */(oldTextStyles.push(oldAreaStyle)>0);
                        /* add */(textStyles.push(oldAreaStyle.deriveStyleWithFontSize(Math.roundToInt(Math.fround(oldAreaStyle.getFontSize() * factor))))>0);
                    } else if (item != null && item instanceof <any>DimensionLine){
                        const dimensionLine: DimensionLine = <DimensionLine><any>item;
                        /* add */(itemsWithText.push(dimensionLine)>0);
                        const oldLengthStyle: TextStyle = this.getItemTextStyle(dimensionLine, dimensionLine.getLengthStyle());
                        /* add */(oldTextStyles.push(oldLengthStyle)>0);
                        /* add */(textStyles.push(oldLengthStyle.deriveStyleWithFontSize(Math.roundToInt(Math.fround(oldLengthStyle.getFontSize() * factor))))>0);
                    }
                }
            }
        }
        this.modifyTextStyle(/* toArray */itemsWithText.slice(0), /* toArray */oldTextStyles.slice(0), /* toArray */textStyles.slice(0));
    }

    /**
     * Changes the style of items and posts an undoable change style operation.
     * @param {com.eteks.sweethome3d.model.Selectable[]} items
     * @param {com.eteks.sweethome3d.model.TextStyle[]} oldStyles
     * @param {com.eteks.sweethome3d.model.TextStyle[]} styles
     * @private
     */
    modifyTextStyle(items: Selectable[], oldStyles: TextStyle[], styles: TextStyle[]) {
        const allLevelsSelection: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection();
        const oldSelectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        const oldSelection: Selectable[] = /* toArray */oldSelectedItems.slice(0);
        PlanController.doModifyTextStyle(items, styles);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.TextStyleModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldSelection, allLevelsSelection, oldStyles, items, styles));
    }

    /**
     * Changes the style of items.
     * @param {com.eteks.sweethome3d.model.Selectable[]} items
     * @param {com.eteks.sweethome3d.model.TextStyle[]} styles
     * @private
     */
    static doModifyTextStyle(items: Selectable[], styles: TextStyle[]) {
        let styleIndex: number = 0;
        for(let index = 0; index < items.length; index++) {
            let item = items[index];
            {
                if (item != null && item instanceof <any>Label){
                    (<Label><any>item).setStyle(styles[styleIndex++]);
                } else if (item != null && item instanceof <any>HomePieceOfFurniture){
                    const piece: HomePieceOfFurniture = <HomePieceOfFurniture><any>item;
                    if (piece.isVisible()){
                        piece.setNameStyle(styles[styleIndex++]);
                    }
                } else if (item != null && item instanceof <any>Room){
                    const room: Room = <Room><any>item;
                    room.setNameStyle(styles[styleIndex++]);
                    room.setAreaStyle(styles[styleIndex++]);
                } else if (item != null && item instanceof <any>DimensionLine){
                    (<DimensionLine><any>item).setLengthStyle(styles[styleIndex++]);
                }
            }
        }
    }

    /**
     * Returns the minimum scale of the plan view.
     * @return {number}
     */
    public getMinimumScale(): number {
        return Math.fround(0.01);
    }

    /**
     * Returns the maximum scale of the plan view.
     * @return {number}
     */
    public getMaximumScale(): number {
        return 10.0;
    }

    /**
     * Returns the scale in plan view.
     * @return {number}
     */
    public getScale(): number {
        return this.getView().getScale();
    }

    /**
     * Controls the scale in plan view and and fires a <code>PropertyChangeEvent</code>.
     * @param {number} scale
     */
    public setScale(scale: number) {
        scale = Math.fround(scale);
        scale = Math.max(this.getMinimumScale(), Math.min(scale, this.getMaximumScale()));
        if (scale !== this.getView().getScale()){
            const oldScale: number = this.getView().getScale();
            this.furnitureSidesCache.clear();
            if (this.getView() != null){
                const x: number = this.getView().convertXModelToScreen(this.getXLastMouseMove());
                const y: number = this.getView().convertXModelToScreen(this.getYLastMouseMove());
                this.getView().setScale(scale);
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getObserverCamera().setPlanScale(scale < 0.4 ? Math.fround(Math.fround(0.4) / scale) : 1.0);
                this.moveMouse(this.getView().convertXPixelToModel(x), this.getView().convertYPixelToModel(y));
            }
            this.propertyChangeSupport.firePropertyChange(/* name */"SCALE", oldScale, scale);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setProperty(PlanController.SCALE_VISUAL_PROPERTY, Float.toString(scale));
        }
    }

    /**
     * Sets the selected level in home.
     * @param {Level} level
     */
    public setSelectedLevel(level: Level) {
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setSelectedLevel(level);
    }

    /**
     * Selects all visible items in the selected level of home.
     */
    public selectAll() {
        const all: Array<Selectable> = this.getVisibleItemsAtSelectedLevel();
        if (this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked()){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setSelectedItems(this.getItemsNotPartOfBasePlan(all));
        } else {
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setSelectedItems(all);
        }
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setAllLevelsSelection(false);
    }

    /**
     * Returns the viewable and selectable home items at the selected level, except camera.
     * @return {*[]}
     * @private
     */
    getVisibleItemsAtSelectedLevel(): Array<Selectable> {
        const selectableItems: Array<Selectable> = <any>([]);
        const selectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectableViewableItems();
            for(let index = 0; index < array.length; index++) {
                let item = array[index];
                {
                    if (item != null && item instanceof <any>HomePieceOfFurniture){
                        if (this.isPieceOfFurnitureVisibleAtSelectedLevel(<HomePieceOfFurniture><any>item)){
                            /* add */(selectableItems.push(item)>0);
                        }
                    } else if (!(item != null && (item.constructor != null && item.constructor["__interfaces"] != null && item.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Elevatable") >= 0)) || (<Elevatable><any>item).isAtLevel(selectedLevel)){
                        /* add */(selectableItems.push(item)>0);
                    }
                }
            }
        }
        return selectableItems;
    }

    /**
     * Selects all visible items in all levels of home.
     */
    public selectAllAtAllLevels() {
        let allItems: Array<Selectable> = <any>(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectableViewableItems().slice(0));
        if (this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked()){
            allItems = this.getItemsNotPartOfBasePlan(allItems);
        }
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setSelectedItems(allItems);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setAllLevelsSelection(true);
    }

    /**
     * Returns the visible (fully or partially) rooms at the selected level in home.
     * @return {Room[]}
     * @private
     */
    getDetectableRoomsAtSelectedLevel(): Array<Room> {
        const rooms: Array<Room> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getRooms();
        const selectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
        const levels: Array<Level> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getLevels();
        if (selectedLevel == null || /* size */(<number>levels.length) <= 1){
            return rooms;
        } else {
            const visibleRooms: Array<Room> = <any>([]);
            const selectedLevelIndex: number = levels.indexOf(selectedLevel);
            const level0: boolean = /* get */levels[0] === selectedLevel || /* get */levels[selectedLevelIndex - 1].getElevation() === selectedLevel.getElevation();
            const otherLevel: Level = /* get */levels[level0 && selectedLevelIndex < /* size */(<number>levels.length) - 1 ? selectedLevelIndex + 1 : selectedLevelIndex - 1];
            for(let index = 0; index < rooms.length; index++) {
                let room = rooms[index];
                {
                    if (room.isAtLevel(selectedLevel) || otherLevel != null && room.isAtLevel(otherLevel) && (level0 && room.isFloorVisible() || !level0 && room.isCeilingVisible())){
                        /* add */(visibleRooms.push(room)>0);
                    }
                }
            }
            return visibleRooms;
        }
    }

    /**
     * Returns the visible (fully or partially) walls at the selected level in home.
     * @return {Wall[]}
     * @private
     */
    getDetectableWallsAtSelectedLevel(): Array<Wall> {
        const walls: Array<Wall> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getWalls();
        const selectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
        const levels: Array<Level> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getLevels();
        if (selectedLevel == null || /* size */(<number>levels.length) <= 1){
            return walls;
        } else {
            const visibleWalls: Array<Wall> = <any>([]);
            const selectedLevelIndex: number = levels.indexOf(selectedLevel);
            const level0: boolean = /* get */levels[0] === selectedLevel || /* get */levels[selectedLevelIndex - 1].getElevation() === selectedLevel.getElevation();
            const otherLevel: Level = /* get */levels[level0 && selectedLevelIndex < /* size */(<number>levels.length) - 1 ? selectedLevelIndex + 1 : selectedLevelIndex - 1];
            for(let index = 0; index < walls.length; index++) {
                let wall = walls[index];
                {
                    if (wall.isAtLevel(selectedLevel) || otherLevel != null && wall.isAtLevel(otherLevel)){
                        /* add */(visibleWalls.push(wall)>0);
                    }
                }
            }
            return visibleWalls;
        }
    }

    /**
     * Returns the horizontal ruler of the plan view.
     * @return {Object}
     */
    public getHorizontalRulerView(): View {
        return this.getView().getHorizontalRuler();
    }

    /**
     * Returns the vertical ruler of the plan view.
     * @return {Object}
     */
    public getVerticalRulerView(): View {
        return this.getView().getVerticalRuler();
    }

    __com_eteks_sweethome3d_viewcontroller_PlanController_addModelListeners() {
        this.selectionListener = new PlanController.PlanController$1(this);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addSelectionListener(this.selectionListener);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getObserverCamera().addPropertyChangeListener(new PlanController.PlanController$2(this));
        this.wallChangeListener = new PlanController.PlanController$3(this);
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getWalls();
            for(let index = 0; index < array.length; index++) {
                let wall = array[index];
                {
                    wall.addPropertyChangeListener(this.wallChangeListener);
                }
            }
        }
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addWallsListener((ev: CollectionEvent<Wall>) => {
            if (ev.getType() === CollectionEvent.Type.ADD){
                ev.getItem().addPropertyChangeListener(this.wallChangeListener);
            } else if (ev.getType() === CollectionEvent.Type.DELETE){
                ev.getItem().removePropertyChangeListener(this.wallChangeListener);
            }
            this.resetAreaCache();
        });
        const furnitureChangeListener: PropertyChangeListener = new PlanController.PlanController$4(this);
        this.furnitureSizeChangeListener = new PlanController.PlanController$5(this);
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getFurniture();
            for(let index = 0; index < array.length; index++) {
                let piece = array[index];
                {
                    piece.addPropertyChangeListener(furnitureChangeListener);
                    piece.addPropertyChangeListener(this.furnitureSizeChangeListener);
                    if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                        {
                            let array1 = (<HomeFurnitureGroup>piece).getAllFurniture();
                            for(let index1 = 0; index1 < array1.length; index1++) {
                                let childPiece = array1[index1];
                                {
                                    childPiece.addPropertyChangeListener(this.furnitureSizeChangeListener);
                                }
                            }
                        }
                    }
                }
            }
        }
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addFurnitureListener((ev: CollectionEvent<HomePieceOfFurniture>) => {
            const piece: HomePieceOfFurniture = ev.getItem();
            if (ev.getType() === CollectionEvent.Type.ADD){
                piece.addPropertyChangeListener(furnitureChangeListener);
                piece.addPropertyChangeListener(this.furnitureSizeChangeListener);
                if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                    {
                        let array = (<HomeFurnitureGroup>piece).getAllFurniture();
                        for(let index = 0; index < array.length; index++) {
                            let childPiece = array[index];
                            {
                                childPiece.addPropertyChangeListener(this.furnitureSizeChangeListener);
                            }
                        }
                    }
                }
            } else if (ev.getType() === CollectionEvent.Type.DELETE){
                piece.removePropertyChangeListener(furnitureChangeListener);
                this.furnitureSidesCache.delete(piece);
                piece.removePropertyChangeListener(this.furnitureSizeChangeListener);
                if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                    {
                        let array = (<HomeFurnitureGroup>piece).getAllFurniture();
                        for(let index = 0; index < array.length; index++) {
                            let childPiece = array[index];
                            {
                                childPiece.removePropertyChangeListener(this.furnitureSizeChangeListener);
                            }
                        }
                    }
                }
            }
        });
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addPropertyChangeListener("SELECTED_LEVEL", new PlanController.PlanController$6(this));
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getObserverCamera().setFixedSize(/* size */(<number>this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getLevels().length) >= 2);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addLevelsListener((ev: CollectionEvent<Level>) => {
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getObserverCamera().setFixedSize(/* size */(<number>this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getLevels().length) >= 2);
        });
    }

    /**
     * Returns the selection listener add to the controlled home.
     * @return {Object}
     * @private
     */
    getSelectionListener(): SelectionListener {
        return this.selectionListener;
    }

    resetAreaCache() {
        this.wallsAreaCache = null;
        this.wallsIncludingBaseboardsAreaCache = null;
        this.insideWallsAreaCache = null;
        this.roomPathsCache = null;
    }

    /**
     * Displays in plan view the feedback of <code>draggedItems</code>,
     * during a drag and drop operation initiated from outside of plan view.
     * @param {*[]} draggedItems
     * @param {number} x
     * @param {number} y
     */
    public startDraggedItems(draggedItems: Array<Selectable>, x: number, y: number) {
        x = Math.fround(x);
        y = Math.fround(y);
        this.draggedItems = draggedItems;
        if (this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()){
            {
                let array = Home.getFurnitureSubList(draggedItems);
                for(let index = 0; index < array.length; index++) {
                    let piece = array[index];
                    {
                        if (piece.isResizable()){
                            piece.setWidth(this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMagnetizedLength(piece.getWidth(), Math.fround(0.1)));
                            piece.setWidthInPlan(piece.getWidth());
                            piece.setDepth(this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMagnetizedLength(piece.getDepth(), Math.fround(0.1)));
                            piece.setDepthInPlan(piece.getDepth());
                            piece.setHeight(this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMagnetizedLength(piece.getHeight(), Math.fround(0.1)));
                            piece.setHeightInPlan(piece.getHeight());
                        }
                        piece.setElevation(this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMagnetizedLength(piece.getElevation(), Math.fround(0.1)));
                    }
                }
            }
        }
        if (this.isModificationState()){
            this.escape();
        }
        this.setState(this.getDragAndDropState());
        this.moveMouse(x, y);
    }

    /**
     * Deletes in plan view the feedback of the dragged items.
     */
    public stopDraggedItems() {
        if (this.state !== this.getDragAndDropState()){
            throw new IllegalStateException("Controller isn\'t in a drag and drop state");
        }
        this.draggedItems = null;
        this.setState(this.previousState);
    }

    /**
     * Attempts to modify <code>piece</code> location depending of its context.
     * If the <code>piece</code> is a door or a window and the point (<code>x</code>, <code>y</code>)
     * belongs to a wall, the piece will be resized, rotated and moved so
     * its opening depth is equal to wall thickness and its angle matches wall direction.
     * If the <code>piece</code> isn't a door or a window and the point (<code>x</code>, <code>y</code>)
     * belongs to a wall, the piece will be rotated and moved so
     * its back face lies along the closest wall side and its angle matches wall direction.
     * If the <code>piece</code> isn't a door or a window, its bounding box is included in
     * the one of an other object and its elevation is equal to zero, it will be elevated
     * to appear on the top of the latter.
     * @param {HomePieceOfFurniture} piece
     * @param {number} x
     * @param {number} y
     */
    adjustMagnetizedPieceOfFurniture(piece: HomePieceOfFurniture, x: number, y: number) {
        const pieceElevationAdjusted: boolean = this.adjustPieceOfFurnitureElevation(piece, false, 3.4028235E38) != null;
        const magnetWall: Wall = this.adjustPieceOfFurnitureOnWallAt(piece, x, y, true);
        let referencePiece: HomePieceOfFurniture = null;
        if (!pieceElevationAdjusted){
            referencePiece = this.adjustPieceOfFurnitureSideBySideAt(piece, magnetWall == null, magnetWall);
        }
        if (referencePiece == null){
            this.adjustPieceOfFurnitureInShelfBox(piece, magnetWall == null);
        }
    }

    /**
     * Attempts to move and resize <code>piece</code> depending on the wall under the
     * point (<code>x</code>, <code>y</code>) and returns that wall it it exists.
     * @see #adjustMagnetizedPieceOfFurniture(HomePieceOfFurniture, float, float)
     * @param {HomePieceOfFurniture} piece
     * @param {number} x
     * @param {number} y
     * @param {boolean} forceOrientation
     * @return {Wall}
     * @private
     */
    adjustPieceOfFurnitureOnWallAt(piece: HomePieceOfFurniture, x: number, y: number, forceOrientation: boolean): Wall {
        x = Math.fround(x);
        y = Math.fround(y);
        const margin: number = Math.fround(PlanController.PIXEL_MARGIN / this.getScale());
        const selectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
        const piecePoints: number[][] = piece.getPoints();
        const includeBaseboards: boolean = !piece.isDoorOrWindow() && piece.getElevation() === 0;
        const wallsArea: java.awt.geom.Area = this.getWallsArea(includeBaseboards);
        const walls: Array<Wall> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getWalls();
        let referenceWall: Wall = null;
        let referenceWallArcExtent: number = null;
        if (forceOrientation || !piece.isDoorOrWindow()){
            for(let index = 0; index < walls.length; index++) {
                let wall = walls[index];
                {
                    if (wall.isAtLevel(selectedLevel) && this.isLevelNullOrViewable(wall.getLevel()) && wall.containsPoint(x, y, includeBaseboards, 0) && wall.getStartPointToEndPointDistance() > 0){
                        referenceWall = this.getReferenceWall(wall, x, y);
                        referenceWallArcExtent = wall.getArcExtent();
                        break;
                    }
                }
            }
        }
        if (referenceWall == null){
            const pieceAreaWithMargin: java.awt.geom.Area = new java.awt.geom.Area(this.getRotatedRectangle(Math.fround(piece.getX() - (piece.getWidthInPlan() / 2)) - margin, Math.fround(piece.getY() - (piece.getDepthInPlan() / 2)) - margin, piece.getWidthInPlan() + (2 * margin), piece.getDepthInPlan() + (2 * margin), piece.getAngle()));
            let intersectionWithReferenceWallSurface: number = 0;
            for(let index = 0; index < walls.length; index++) {
                let wall = walls[index];
                {
                    if (wall.isAtLevel(selectedLevel) && this.isLevelNullOrViewable(wall.getLevel()) && wall.getStartPointToEndPointDistance() > 0){
                        const wallPoints: number[][] = wall.getPoints(includeBaseboards);
                        const wallAreaIntersection: java.awt.geom.Area = new java.awt.geom.Area(this.getPath$float_A_A(wallPoints));
                        wallAreaIntersection.intersect(pieceAreaWithMargin);
                        if (!wallAreaIntersection.isEmpty()){
                            const surface: number = this.getArea(wallAreaIntersection);
                            if (surface > intersectionWithReferenceWallSurface){
                                intersectionWithReferenceWallSurface = surface;
                                if (forceOrientation){
                                    referenceWall = this.getReferenceWall(wall, x, y);
                                    referenceWallArcExtent = wall.getArcExtent();
                                } else {
                                    const intersectionBounds: java.awt.geom.Rectangle2D = wallAreaIntersection.getBounds2D();
                                    referenceWall = this.getReferenceWall(wall, intersectionBounds.getCenterX(), intersectionBounds.getCenterY());
                                    referenceWallArcExtent = wall.getArcExtent();
                                }
                            }
                        }
                    }
                }
            }
        }
        if (referenceWall != null){
            let xPiece: number = x;
            let yPiece: number = y;
            let pieceAngle: number = piece.getAngle();
            const halfWidth: number = (piece.getWidthInPlan() / 2);
            let halfDepth: number = (piece.getDepthInPlan() / 2);
            const wallAngle: number = Math.atan2(Math.fround(referenceWall.getYEnd() - referenceWall.getYStart()), Math.fround(referenceWall.getXEnd() - referenceWall.getXStart()));
            const wallPoints: number[][] = referenceWall.getPoints(includeBaseboards);
            const magnetizedAtRight: boolean = wallAngle > -Math.PI / 2 && wallAngle <= Math.PI / 2;
            const cosWallAngle: number = Math.cos(wallAngle);
            const sinWallAngle: number = Math.sin(wallAngle);
            const distanceToLeftSide: number = wallPoints[0][0] !== wallPoints[0][1] || wallPoints[1][0] !== wallPoints[1][1] ? java.awt.geom.Line2D.ptLineDist(wallPoints[0][0], wallPoints[0][1], wallPoints[1][0], wallPoints[1][1], x, y) : java.awt.geom.Point2D.distance(wallPoints[0][0], wallPoints[0][1], x, y);
            const distanceToRightSide: number = wallPoints[2][0] !== wallPoints[2][1] || wallPoints[3][0] !== wallPoints[3][1] ? java.awt.geom.Line2D.ptLineDist(wallPoints[2][0], wallPoints[2][1], wallPoints[3][0], wallPoints[3][1], x, y) : java.awt.geom.Point2D.distance(wallPoints[2][0], wallPoints[2][1], x, y);
            const adjustOrientation: boolean = forceOrientation || piece.isDoorOrWindow() || referenceWall.containsPoint(x, y, includeBaseboards, margin);
            if (adjustOrientation){
                const distanceToPieceLeftSide: number = java.awt.geom.Line2D.ptLineDist(piecePoints[0][0], piecePoints[0][1], piecePoints[3][0], piecePoints[3][1], x, y);
                const distanceToPieceRightSide: number = java.awt.geom.Line2D.ptLineDist(piecePoints[1][0], piecePoints[1][1], piecePoints[2][0], piecePoints[2][1], x, y);
                const distanceToPieceSide: number = pieceAngle > (3 * Math.PI / 2 + 1.0E-6) || pieceAngle < (Math.PI / 2 + 1.0E-6) ? distanceToPieceLeftSide : distanceToPieceRightSide;
                pieceAngle = Math.fround(distanceToRightSide < distanceToLeftSide ? wallAngle : wallAngle + Math.PI);
                if (piece.isDoorOrWindow()){
                    const thicknessEpsilon: number = Math.fround(0.00075);
                    let wallDistance: number;
                    if (referenceWallArcExtent == null || /* floatValue */referenceWallArcExtent === 0){
                        wallDistance = (thicknessEpsilon / 2);
                        if (piece != null && piece instanceof <any>HomeDoorOrWindow){
                            const doorOrWindow: HomeDoorOrWindow = <HomeDoorOrWindow>piece;
                            if (piece.isResizable() && this.isItemResizable(piece) && doorOrWindow.isWidthDepthDeformable() && doorOrWindow.getModelTransformations() == null){
                                piece.setDepth(thicknessEpsilon + Math.fround(referenceWall.getThickness() / doorOrWindow.getWallThickness()));
                                piece.setDepthInPlan(piece.getDepth());
                                halfDepth = (piece.getDepth() / 2);
                                wallDistance = Math.fround(wallDistance + Math.fround(piece.getDepth() * doorOrWindow.getWallDistance()));
                            } else {
                                wallDistance = Math.fround(wallDistance + Math.fround(Math.fround(piece.getDepth() * Math.fround(doorOrWindow.getWallDistance() + doorOrWindow.getWallThickness())) - referenceWall.getThickness()));
                            }
                        }
                    } else {
                        wallDistance = (-referenceWall.getThickness() / 2);
                        if (piece != null && piece instanceof <any>HomeDoorOrWindow){
                            const doorOrWindow: HomeDoorOrWindow = <HomeDoorOrWindow>piece;
                            wallDistance = Math.fround(wallDistance + Math.fround(piece.getDepth() * Math.fround(doorOrWindow.getWallDistance() + (doorOrWindow.getWallThickness() / 2))));
                        }
                    }
                    if (distanceToRightSide < distanceToLeftSide){
                        xPiece = Math.fround(xPiece + sinWallAngle * ((distanceToLeftSide + wallDistance) - halfDepth));
                        yPiece = Math.fround(yPiece + cosWallAngle * (-(distanceToLeftSide + wallDistance) + halfDepth));
                    } else {
                        xPiece = Math.fround(xPiece + sinWallAngle * (-(distanceToRightSide + wallDistance) + halfDepth));
                        yPiece = Math.fround(yPiece + cosWallAngle * ((distanceToRightSide + wallDistance) - halfDepth));
                    }
                    if (magnetizedAtRight){
                        xPiece = Math.fround(xPiece + cosWallAngle * (halfWidth - distanceToPieceSide));
                        yPiece = Math.fround(yPiece + sinWallAngle * (halfWidth - distanceToPieceSide));
                    } else {
                        xPiece = Math.fround(xPiece + -cosWallAngle * (halfWidth - distanceToPieceSide));
                        yPiece = Math.fround(yPiece + -sinWallAngle * (halfWidth - distanceToPieceSide));
                    }
                } else {
                    if (distanceToRightSide < distanceToLeftSide){
                        const pointIndicator: number = java.awt.geom.Line2D.relativeCCW(wallPoints[2][0], wallPoints[2][1], wallPoints[3][0], wallPoints[3][1], x, y);
                        xPiece = Math.fround(xPiece + (pointIndicator * sinWallAngle * distanceToRightSide - sinWallAngle * halfDepth));
                        yPiece = Math.fround(yPiece + (-pointIndicator * cosWallAngle * distanceToRightSide + cosWallAngle * halfDepth));
                    } else {
                        const pointIndicator: number = java.awt.geom.Line2D.relativeCCW(wallPoints[0][0], wallPoints[0][1], wallPoints[1][0], wallPoints[1][1], x, y);
                        xPiece = Math.fround(xPiece + (-pointIndicator * sinWallAngle * distanceToLeftSide + sinWallAngle * halfDepth));
                        yPiece = Math.fround(yPiece + (pointIndicator * cosWallAngle * distanceToLeftSide - cosWallAngle * halfDepth));
                    }
                    if (magnetizedAtRight){
                        xPiece = Math.fround(xPiece + cosWallAngle * (halfWidth - distanceToPieceSide));
                        yPiece = Math.fround(yPiece + sinWallAngle * (halfWidth - distanceToPieceSide));
                    } else {
                        xPiece = Math.fround(xPiece + -cosWallAngle * (halfWidth - distanceToPieceSide));
                        yPiece = Math.fround(yPiece + -sinWallAngle * (halfWidth - distanceToPieceSide));
                    }
                }
            } else {
                const centerLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(referenceWall.getXStart(), referenceWall.getYStart(), referenceWall.getXEnd(), referenceWall.getYEnd());
                const pieceBoundingBox: java.awt.Shape = this.getRotatedRectangle(0, 0, piece.getWidthInPlan(), piece.getDepthInPlan(), pieceAngle - wallAngle);
                const rotatedBoundingBoxDepth: number = pieceBoundingBox.getBounds2D().getHeight();
                const relativeCCWToPieceCenterSignum: number = /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(centerLine.relativeCCW(piece.getX(), piece.getY()));
                const relativeCCWToPointSignum: number = /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(centerLine.relativeCCW(x, y));
                let distance: number = relativeCCWToPieceCenterSignum * (-referenceWall.getThickness() / 2 + centerLine.ptLineDist(piece.getX(), piece.getY()) - rotatedBoundingBoxDepth / 2);
                if (includeBaseboards){
                    if (relativeCCWToPieceCenterSignum > 0 && referenceWall.getLeftSideBaseboard() != null){
                        distance -= relativeCCWToPieceCenterSignum * referenceWall.getLeftSideBaseboard().getThickness();
                    } else if (relativeCCWToPieceCenterSignum < 0 && referenceWall.getRightSideBaseboard() != null){
                        distance -= relativeCCWToPieceCenterSignum * referenceWall.getRightSideBaseboard().getThickness();
                    }
                }
                if (relativeCCWToPointSignum !== relativeCCWToPieceCenterSignum){
                    distance -= relativeCCWToPointSignum * (rotatedBoundingBoxDepth + referenceWall.getThickness());
                    if (referenceWall.getLeftSideBaseboard() != null){
                        distance -= relativeCCWToPointSignum * referenceWall.getLeftSideBaseboard().getThickness();
                    }
                    if (referenceWall.getRightSideBaseboard() != null){
                        distance -= relativeCCWToPointSignum * referenceWall.getRightSideBaseboard().getThickness();
                    }
                }
                xPiece = Math.fround(piece.getX() + Math.fround(-distance * sinWallAngle));
                yPiece = Math.fround(piece.getY() + Math.fround(distance * cosWallAngle));
            }
            if (!piece.isDoorOrWindow() && (referenceWall.getArcExtent() == null || !adjustOrientation || java.awt.geom.Line2D.relativeCCW(referenceWall.getXStart(), referenceWall.getYStart(), referenceWall.getXEnd(), referenceWall.getYEnd(), x, y) > 0)){
                const wallsAreaIntersection: java.awt.geom.Area = new java.awt.geom.Area(wallsArea);
                const adjustedPieceArea: java.awt.geom.Area = new java.awt.geom.Area(this.getRotatedRectangle(xPiece - halfWidth, yPiece - halfDepth, piece.getWidthInPlan(), piece.getDepthInPlan(), pieceAngle));
                wallsAreaIntersection.subtract(new java.awt.geom.Area(this.getPath$float_A_A(wallPoints)));
                wallsAreaIntersection.intersect(adjustedPieceArea);
                if (!wallsAreaIntersection.isEmpty()){
                    const closestWallIntersectionPath: java.awt.geom.GeneralPath = this.getClosestPath(this.getAreaPaths(wallsAreaIntersection), x, y);
                    if (closestWallIntersectionPath != null){
                        adjustedPieceArea.subtract(wallsArea);
                        if (adjustedPieceArea.isEmpty()){
                            return null;
                        } else {
                            const adjustedPieceAreaPaths: Array<java.awt.geom.GeneralPath> = this.getAreaPaths(adjustedPieceArea);
                            const angleDifference: number = (wallAngle - pieceAngle + 2 * Math.PI) % Math.PI;
                            if (angleDifference < 1.0E-5 || Math.PI - angleDifference < 1.0E-5 || /* size */(<number>adjustedPieceAreaPaths.length) < 2){
                                const adjustedPiecePathInArea: java.awt.geom.GeneralPath = this.getClosestPath(adjustedPieceAreaPaths, x, y);
                                const adjustingArea: java.awt.geom.Area = new java.awt.geom.Area(closestWallIntersectionPath);
                                for(let index = 0; index < adjustedPieceAreaPaths.length; index++) {
                                    let path = adjustedPieceAreaPaths[index];
                                    {
                                        if (path !== adjustedPiecePathInArea){
                                            adjustingArea.add(new java.awt.geom.Area(path));
                                        }
                                    }
                                }
                                const rotation: java.awt.geom.AffineTransform = java.awt.geom.AffineTransform.getRotateInstance(-wallAngle);
                                const adjustingAreaBounds: java.awt.geom.Rectangle2D = adjustingArea.createTransformedArea(rotation).getBounds2D();
                                const adjustedPiecePathInAreaBounds: java.awt.geom.Rectangle2D = Path2DFloat.createTransformedShape(adjustedPiecePathInArea, rotation).getBounds2D();
                                if (!adjustingAreaBounds.contains(adjustedPiecePathInAreaBounds)){
                                    const adjustLeftBorder: number = /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(adjustedPiecePathInAreaBounds.getCenterX() - adjustingAreaBounds.getCenterX());
                                    xPiece += adjustingAreaBounds.getWidth() * cosWallAngle * adjustLeftBorder;
                                    yPiece += adjustingAreaBounds.getWidth() * sinWallAngle * adjustLeftBorder;
                                }
                            }
                        }
                    }
                }
            }
            piece.setAngle(pieceAngle);
            piece.setX(xPiece);
            piece.setY(yPiece);
            if (piece != null && piece instanceof <any>HomeDoorOrWindow){
                (<HomeDoorOrWindow>piece).setBoundToWall(referenceWallArcExtent == null || /* floatValue */referenceWallArcExtent === 0);
            }
            return referenceWall;
        }
        return null;
    }

    /**
     * Returns <code>true</code> is the given <code>level</code> is viewable.
     * @param {Level} level
     * @return {boolean}
     * @private
     */
    isLevelNullOrViewable(level: Level): boolean {
        return level == null || level.isViewable();
    }

    /**
     * Returns <code>wall</code> or a small wall part at the angle formed by the line joining wall center to
     * (<code>x</code>, <code>y</code>) point if the given <code>wall</code> is round.
     * @param {Wall} wall
     * @param {number} x
     * @param {number} y
     * @return {Wall}
     * @private
     */
    getReferenceWall(wall: Wall, x: number, y: number): Wall {
        x = Math.fround(x);
        y = Math.fround(y);
        const arcExtent: number = wall.getArcExtent();
        if (arcExtent == null || /* floatValue */arcExtent === 0){
            return wall;
        } else {
            const angle: number = Math.atan2(Math.fround(wall.getYArcCircleCenter() - y), Math.fround(x - wall.getXArcCircleCenter()));
            const radius: number = java.awt.geom.Point2D.distance(wall.getXArcCircleCenter(), wall.getYArcCircleCenter(), wall.getXStart(), wall.getYStart());
            const epsilonAngle: number = Math.fround(0.001);
            const wallPart: Wall = new Wall(<number>(wall.getXArcCircleCenter() + Math.cos(angle + epsilonAngle) * radius), <number>(wall.getYArcCircleCenter() - Math.sin(angle + epsilonAngle) * radius), <number>(wall.getXArcCircleCenter() + Math.cos(angle - epsilonAngle) * radius), <number>(wall.getYArcCircleCenter() - Math.sin(angle - epsilonAngle) * radius), wall.getThickness(), 0);
            wallPart.setLeftSideBaseboard(wall.getLeftSideBaseboard());
            wallPart.setRightSideBaseboard(wall.getRightSideBaseboard());
            return wallPart;
        }
    }

    /**
     * Returns the closest path among <code>paths</code> ones to the given point.
     * @param {java.awt.geom.GeneralPath[]} paths
     * @param {number} x
     * @param {number} y
     * @return {java.awt.geom.GeneralPath}
     * @private
     */
    getClosestPath(paths: Array<java.awt.geom.GeneralPath>, x: number, y: number): java.awt.geom.GeneralPath {
        x = Math.fround(x);
        y = Math.fround(y);
        let closestPath: java.awt.geom.GeneralPath = null;
        let closestPathDistance: number = 1.7976931348623157E308;
        for(let index = 0; index < paths.length; index++) {
            let path = paths[index];
            {
                const pathPoints: number[][] = this.getPathPoints(path, true);
                for(let i: number = 0; i < pathPoints.length; i++) {{
                    const distanceToPath: number = java.awt.geom.Line2D.ptSegDistSq(pathPoints[i][0], pathPoints[i][1], pathPoints[(i + 1) % pathPoints.length][0], pathPoints[(i + 1) % pathPoints.length][1], x, y);
                    if (distanceToPath < closestPathDistance){
                        closestPathDistance = distanceToPath;
                        closestPath = path;
                    }
                };}
            }
        }
        return closestPath;
    }

    /**
     * Returns the dimension lines that indicates how is placed a given <code>piece</code>
     * along a <code>wall</code>.
     * @param {HomePieceOfFurniture} piece
     * @param {Wall} wall
     * @return {DimensionLine[]}
     * @private
     */
    getDimensionLinesAlongWall(piece: HomePieceOfFurniture, wall: Wall): Array<DimensionLine> {
        const piecePoints: number[][] = piece.getPoints();
        const angle: number = piece.getAngle();
        const wallPoints: number[][] = wall.getPoints();
        let pieceLeftPoint: number[];
        let pieceRightPoint: number[];
        const piecePoint: number[] = piece.isDoorOrWindow() ? piecePoints[3] : piecePoints[0];
        if (java.awt.geom.Line2D.ptLineDistSq(wallPoints[0][0], wallPoints[0][1], wallPoints[1][0], wallPoints[1][1], piecePoint[0], piecePoint[1]) <= java.awt.geom.Line2D.ptLineDistSq(wallPoints[2][0], wallPoints[2][1], wallPoints[3][0], wallPoints[3][1], piecePoint[0], piecePoint[1])){
            pieceLeftPoint = PlanController.computeIntersection$float_A$float_A$float_A$float_A(wallPoints[0], wallPoints[1], piecePoints[0], piecePoints[3]);
            pieceRightPoint = PlanController.computeIntersection$float_A$float_A$float_A$float_A(wallPoints[0], wallPoints[1], piecePoints[1], piecePoints[2]);
        } else {
            pieceLeftPoint = PlanController.computeIntersection$float_A$float_A$float_A$float_A(wallPoints[2], wallPoints[3], piecePoints[0], piecePoints[3]);
            pieceRightPoint = PlanController.computeIntersection$float_A$float_A$float_A$float_A(wallPoints[2], wallPoints[3], piecePoints[1], piecePoints[2]);
        }
        const dimensionLines: Array<DimensionLine> = <any>([]);
        let wallEndPointJoinedToPieceLeftPoint: number[] = null;
        let wallEndPointJoinedToPieceRightPoint: number[] = null;
        const roomPaths: Array<java.awt.geom.GeneralPath> = this.getRoomPathsFromWalls();
        for(let i: number = 0; i < /* size */(<number>roomPaths.length) && wallEndPointJoinedToPieceLeftPoint == null && wallEndPointJoinedToPieceRightPoint == null; i++) {{
            const roomPoints: number[][] = this.getPathPoints(/* get */roomPaths[i], true);
            for(let j: number = 0; j < roomPoints.length; j++) {{
                const startPoint: number[] = roomPoints[j];
                const endPoint: number[] = roomPoints[(j + 1) % roomPoints.length];
                const deltaX: number = Math.fround(endPoint[0] - startPoint[0]);
                const deltaY: number = Math.fround(endPoint[1] - startPoint[1]);
                const segmentAngle: number = Math.abs(deltaX) < 1.0E-5 ? Math.PI / 2 : (Math.abs(deltaY) < 1.0E-5 ? 0 : Math.atan2(deltaY, deltaX));
                const angleDifference: number = (segmentAngle - angle + 2 * Math.PI) % Math.PI;
                if (angleDifference < 1.0E-5 || Math.PI - angleDifference < 1.0E-5){
                    const segmentContainsLeftPoint: boolean = java.awt.geom.Line2D.ptSegDistSq(startPoint[0], startPoint[1], endPoint[0], endPoint[1], pieceLeftPoint[0], pieceLeftPoint[1]) < 1.0E-4;
                    const segmentContainsRightPoint: boolean = java.awt.geom.Line2D.ptSegDistSq(startPoint[0], startPoint[1], endPoint[0], endPoint[1], pieceRightPoint[0], pieceRightPoint[1]) < 1.0E-4;
                    if (segmentContainsLeftPoint || segmentContainsRightPoint){
                        if (segmentContainsLeftPoint){
                            const startPointToLeftPointDistance: number = java.awt.geom.Point2D.distanceSq(startPoint[0], startPoint[1], pieceLeftPoint[0], pieceLeftPoint[1]);
                            const startPointToRightPointDistance: number = java.awt.geom.Point2D.distanceSq(startPoint[0], startPoint[1], pieceRightPoint[0], pieceRightPoint[1]);
                            if (startPointToLeftPointDistance < startPointToRightPointDistance || !segmentContainsRightPoint){
                                wallEndPointJoinedToPieceLeftPoint = /* clone */startPoint.slice(0);
                            } else {
                                wallEndPointJoinedToPieceLeftPoint = /* clone */endPoint.slice(0);
                            }
                        }
                        if (segmentContainsRightPoint){
                            const endPointToLeftPointDistance: number = java.awt.geom.Point2D.distanceSq(endPoint[0], endPoint[1], pieceLeftPoint[0], pieceLeftPoint[1]);
                            const endPointToRightPointDistance: number = java.awt.geom.Point2D.distanceSq(endPoint[0], endPoint[1], pieceRightPoint[0], pieceRightPoint[1]);
                            if (endPointToLeftPointDistance < endPointToRightPointDistance && segmentContainsLeftPoint){
                                wallEndPointJoinedToPieceRightPoint = /* clone */startPoint.slice(0);
                            } else {
                                wallEndPointJoinedToPieceRightPoint = /* clone */endPoint.slice(0);
                            }
                        }
                        break;
                    }
                }
            };}
        };}
        const pieceFrontSideAlongWallSide: boolean = !piece.isDoorOrWindow() && java.awt.geom.Line2D.ptLineDistSq(wall.getXStart(), wall.getYStart(), wall.getXEnd(), wall.getYEnd(), piecePoint[0], piecePoint[1]) > java.awt.geom.Line2D.ptLineDistSq(wall.getXStart(), wall.getYStart(), wall.getXEnd(), wall.getYEnd(), piecePoints[3][0], piecePoints[3][1]);
        if (wallEndPointJoinedToPieceLeftPoint != null){
            let offset: number;
            if (pieceFrontSideAlongWallSide){
                offset = -Math.fround(java.awt.geom.Point2D.distance(pieceLeftPoint[0], pieceLeftPoint[1], piecePoints[0][0], piecePoints[0][1])) - Math.fround(10 / this.getView().getScale());
            } else {
                offset = Math.fround(java.awt.geom.Point2D.distance(pieceLeftPoint[0], pieceLeftPoint[1], piecePoints[3][0], piecePoints[3][1])) + Math.fround(10 / this.getView().getScale());
            }
            /* add */(dimensionLines.push(this.getDimensionLineBetweenPoints$float_A$float_A$float$double$boolean(wallEndPointJoinedToPieceLeftPoint, pieceLeftPoint, offset, 0, false))>0);
        }
        if (wallEndPointJoinedToPieceRightPoint != null){
            let offset: number;
            if (pieceFrontSideAlongWallSide){
                offset = -Math.fround(java.awt.geom.Point2D.distance(pieceRightPoint[0], pieceRightPoint[1], piecePoints[1][0], piecePoints[1][1])) - Math.fround(10 / this.getView().getScale());
            } else {
                offset = Math.fround(java.awt.geom.Point2D.distance(pieceRightPoint[0], pieceRightPoint[1], piecePoints[2][0], piecePoints[2][1])) + Math.fround(10 / this.getView().getScale());
            }
            /* add */(dimensionLines.push(this.getDimensionLineBetweenPoints$float_A$float_A$float$double$boolean(pieceRightPoint, wallEndPointJoinedToPieceRightPoint, offset, 0, false))>0);
        }
        for(let i: number = /* size */(<number>dimensionLines.length) - 1; i >= 0; i--) {{
            if (/* get */dimensionLines[i].getLength() < Math.fround(0.01)){
                /* remove */dimensionLines.splice(i, 1)[0];
            }
        };}
        return dimensionLines;
    }

    static computeIntersection$float_A$float_A$float_A$float_A(point1: number[], point2: number[], point3: number[], point4: number[]): number[] {
        return PlanController.computeIntersection$float$float$float$float$float$float$float$float(point1[0], point1[1], point2[0], point2[1], point3[0], point3[1], point4[0], point4[1]);
    }

    public static computeIntersection$float$float$float$float$float$float$float$float(xPoint1: number, yPoint1: number, xPoint2: number, yPoint2: number, xPoint3: number, yPoint3: number, xPoint4: number, yPoint4: number): number[] {
        let x: number = xPoint2;
        let y: number = yPoint2;
        const alpha1: number = Math.fround(Math.fround(yPoint2 - yPoint1) / Math.fround(xPoint2 - xPoint1));
        const alpha2: number = Math.fround(Math.fround(yPoint4 - yPoint3) / Math.fround(xPoint4 - xPoint3));
        if (alpha1 !== alpha2){
            if (Math.abs(alpha1) > 4000){
                if (Math.abs(alpha2) < 4000){
                    x = xPoint1;
                    const beta2: number = Math.fround(yPoint4 - Math.fround(alpha2 * xPoint4));
                    y = Math.fround(Math.fround(alpha2 * x) + beta2);
                }
            } else if (Math.abs(alpha2) > 4000){
                if (Math.abs(alpha1) < 4000){
                    x = xPoint3;
                    const beta1: number = Math.fround(yPoint2 - Math.fround(alpha1 * xPoint2));
                    y = Math.fround(Math.fround(alpha1 * x) + beta1);
                }
            } else {
                const sameSignum: boolean = /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(alpha1) === /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(alpha2);
                if (Math.abs(Math.fround(alpha1 - alpha2)) > 1.0E-5 && (!sameSignum || Math.fround(Math.abs(alpha1) > Math.abs(alpha2) ? alpha1 / alpha2 : alpha2 / alpha1) > 1.004)){
                    const beta1: number = Math.fround(yPoint2 - Math.fround(alpha1 * xPoint2));
                    const beta2: number = Math.fround(yPoint4 - Math.fround(alpha2 * xPoint4));
                    x = Math.fround(Math.fround(beta2 - beta1) / Math.fround(alpha1 - alpha2));
                    y = Math.fround(Math.fround(alpha1 * x) + beta1);
                }
            }
        }
        return [x, y];
    }

    /**
     * Returns the intersection point between the line joining the first two points and
     * the line joining the two last points.
     * @param {number} xPoint1
     * @param {number} yPoint1
     * @param {number} xPoint2
     * @param {number} yPoint2
     * @param {number} xPoint3
     * @param {number} yPoint3
     * @param {number} xPoint4
     * @param {number} yPoint4
     * @return {float[]}
     * @private
     */
    public static computeIntersection(xPoint1?: any, yPoint1?: any, xPoint2?: any, yPoint2?: any, xPoint3?: any, yPoint3?: any, xPoint4?: any, yPoint4?: any): number[] {
        if (((typeof xPoint1 === 'number') || xPoint1 === null) && ((typeof yPoint1 === 'number') || yPoint1 === null) && ((typeof xPoint2 === 'number') || xPoint2 === null) && ((typeof yPoint2 === 'number') || yPoint2 === null) && ((typeof xPoint3 === 'number') || xPoint3 === null) && ((typeof yPoint3 === 'number') || yPoint3 === null) && ((typeof xPoint4 === 'number') || xPoint4 === null) && ((typeof yPoint4 === 'number') || yPoint4 === null)) {
            return <any>PlanController.computeIntersection$float$float$float$float$float$float$float$float(xPoint1, yPoint1, xPoint2, yPoint2, xPoint3, yPoint3, xPoint4, yPoint4);
        } else if (((xPoint1 != null && xPoint1 instanceof <any>Array && (xPoint1.length == 0 || xPoint1[0] == null ||(typeof xPoint1[0] === 'number'))) || xPoint1 === null) && ((yPoint1 != null && yPoint1 instanceof <any>Array && (yPoint1.length == 0 || yPoint1[0] == null ||(typeof yPoint1[0] === 'number'))) || yPoint1 === null) && ((xPoint2 != null && xPoint2 instanceof <any>Array && (xPoint2.length == 0 || xPoint2[0] == null ||(typeof xPoint2[0] === 'number'))) || xPoint2 === null) && ((yPoint2 != null && yPoint2 instanceof <any>Array && (yPoint2.length == 0 || yPoint2[0] == null ||(typeof yPoint2[0] === 'number'))) || yPoint2 === null) && xPoint3 === undefined && yPoint3 === undefined && xPoint4 === undefined && yPoint4 === undefined) {
            return <any>PlanController.computeIntersection$float_A$float_A$float_A$float_A(xPoint1, yPoint1, xPoint2, yPoint2);
        } else throw new Error('invalid overload');
    }

    /**
     * Attempts to elevate <code>piece</code> depending on the shelf units which surrounds it or the highest piece that includes
     * its bounding box and returns that piece.
     * @see #adjustMagnetizedPieceOfFurniture(HomePieceOfFurniture, float, float)
     * @param {HomePieceOfFurniture} piece
     * @param {boolean} adjustOnlyNullElevation
     * @param {number} margin
     * @return {HomePieceOfFurniture}
     * @private
     */
    adjustPieceOfFurnitureElevation(piece: HomePieceOfFurniture, adjustOnlyNullElevation: boolean, margin: number): HomePieceOfFurniture {
        margin = Math.fround(margin);
        if (!adjustOnlyNullElevation || !piece.isDoorOrWindow() && piece.getElevation() === 0){
            let distanceToClosestShelf: number = 3.4028235E38;
            const pieceElevation: number = piece.getElevation();
            let closestShelfElevation: number = pieceElevation;
            let surroundingFurniture: Array<HomePieceOfFurniture>;
            if (adjustOnlyNullElevation || piece.getElevation() === 0){
                const highestSurroundingPiece: HomePieceOfFurniture = this.getHighestSurroundingPieceOfFurniture(piece);
                if (highestSurroundingPiece != null){
                    surroundingFurniture = /* asList */[highestSurroundingPiece];
                } else {
                    return null;
                }
            } else {
                surroundingFurniture = this.getSurroundingFurniture(piece);
                let containsShelfUnits: boolean = false;
                for(let index = 0; index < surroundingFurniture.length; index++) {
                    let surroundingPiece = surroundingFurniture[index];
                    {
                        if (surroundingPiece != null && surroundingPiece instanceof <any>HomeShelfUnit){
                            containsShelfUnits = true;
                        }
                    }
                }
                if (!containsShelfUnits){
                    return null;
                }
            }
            for(let index = 0; index < surroundingFurniture.length; index++) {
                let surroundingPiece = surroundingFurniture[index];
                {
                    let shelfElevations: number[] = [];
                    if (!adjustOnlyNullElevation && (surroundingPiece != null && surroundingPiece instanceof <any>HomeShelfUnit) && !surroundingPiece.isHorizontallyRotated()){
                        const shelfUnit: HomeShelfUnit = <HomeShelfUnit>surroundingPiece;
                        const shelfBoxes: BoxBounds[] = shelfUnit.getShelfBoxes();
                        if (shelfBoxes.length > 0){
                            shelfElevations = (s => { let a=[]; while(s-->0) a.push(0); return a; })(shelfBoxes.length);
                            for(let i: number = 0; i < shelfElevations.length; i++) {{
                                shelfElevations[i] = shelfBoxes[i].getZLower();
                            };}
                        } else {
                            shelfElevations = shelfUnit.getShelfElevations();
                        }
                    }
                    if (shelfElevations.length === 0 || shelfElevations[0] !== 0 && piece.getElevation() === 0){
                        shelfElevations = [surroundingPiece.getDropOnTopElevation()];
                    }
                    if (shelfElevations.length !== 0){
                        for(let index1 = 0; index1 < shelfElevations.length; index1++) {
                            let shelfElevation = shelfElevations[index1];
                            {
                                let elevation: number = surroundingPiece.getElevation();
                                if (surroundingPiece.isHorizontallyRotated()){
                                    elevation = Math.fround(elevation + surroundingPiece.getHeightInPlan());
                                } else {
                                    elevation = Math.fround(elevation + Math.fround(surroundingPiece.getHeight() * shelfElevation));
                                }
                                if (surroundingPiece.getLevel() != null){
                                    elevation = Math.fround(elevation + Math.fround(surroundingPiece.getLevel().getElevation() - (piece.getLevel() != null ? piece.getLevel().getElevation() : this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel().getElevation())));
                                }
                                const distanceToShelf: number = Math.abs(Math.fround(pieceElevation - elevation));
                                if (distanceToClosestShelf > distanceToShelf){
                                    distanceToClosestShelf = distanceToShelf;
                                    closestShelfElevation = elevation;
                                }
                            }
                        }
                    }
                }
            }
            if (closestShelfElevation !== pieceElevation && Math.abs(Math.fround(closestShelfElevation - pieceElevation)) < margin){
                piece.setElevation(closestShelfElevation);
                return piece;
            }
        }
        return null;
    }

    /**
     * Attempts to align <code>piece</code> on the borders of home furniture at the same elevation
     * that intersects with it and returns that piece.
     * @see #adjustMagnetizedPieceOfFurniture(HomePieceOfFurniture, float, float)
     * @param {HomePieceOfFurniture} piece
     * @param {boolean} forceOrientation
     * @param {Wall} magnetWall
     * @return {HomePieceOfFurniture}
     * @private
     */
    adjustPieceOfFurnitureSideBySideAt(piece: HomePieceOfFurniture, forceOrientation: boolean, magnetWall: Wall): HomePieceOfFurniture {
        let piecePoints: number[][] = piece.getPoints();
        const pieceArea: java.awt.geom.Area = new java.awt.geom.Area(this.getPath$float_A_A(piecePoints));
        const doorOrWindowBoundToWall: boolean = (piece != null && piece instanceof <any>HomeDoorOrWindow) && (<HomeDoorOrWindow>piece).isBoundToWall();
        const pieceElevation: number = piece.getGroundElevation();
        const margin: number = 2 * PlanController.PIXEL_MARGIN / this.getScale();
        let referencePiece: HomePieceOfFurniture = null;
        let intersectionWithReferencePieceArea: java.awt.geom.Area = null;
        let intersectionWithReferencePieceSurface: number = 0;
        let referencePiecePoints: number[][] = null;
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getFurniture();
            for(let index = 0; index < array.length; index++) {
                let homePiece = array[index];
                {
                    const homePieceElevation: number = homePiece.getGroundElevation();
                    if (homePiece !== piece && this.isPieceOfFurnitureVisibleAtSelectedLevel(homePiece) && pieceElevation < Math.fround(homePieceElevation + homePiece.getHeightInPlan()) && Math.fround(pieceElevation + piece.getHeightInPlan()) > homePieceElevation && (!doorOrWindowBoundToWall || homePiece.isDoorOrWindow())){
                        const points: number[][] = homePiece.getPoints();
                        let marginArea: java.awt.geom.Area;
                        if (doorOrWindowBoundToWall && homePiece.isDoorOrWindow()){
                            marginArea = new java.awt.geom.Area(this.getPath$float_A_A(new Wall(points[1][0], points[1][1], points[2][0], points[2][1], margin, 0).getPoints()));
                            marginArea.add(new java.awt.geom.Area(this.getPath$float_A_A(new Wall(points[3][0], points[3][1], points[0][0], points[0][1], margin, 0).getPoints())));
                        } else {
                            marginArea = this.furnitureSidesCache.get(homePiece);
                            if (marginArea == null){
                                const pieceSideWalls: Wall[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(points.length);
                                for(let i: number = 0; i < pieceSideWalls.length; i++) {{
                                    pieceSideWalls[i] = new Wall(points[i][0], points[i][1], points[(i + 1) % pieceSideWalls.length][0], points[(i + 1) % pieceSideWalls.length][1], margin, 0);
                                };}
                                for(let i: number = 0; i < pieceSideWalls.length; i++) {{
                                    pieceSideWalls[(i + 1) % pieceSideWalls.length].setWallAtStart(pieceSideWalls[i]);
                                    pieceSideWalls[i].setWallAtEnd(pieceSideWalls[(i + 1) % pieceSideWalls.length]);
                                };}
                                const pieceSidePoints: number[][] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(pieceSideWalls.length * 2 + 2);
                                let pieceSideWallPoints: number[][] = null;
                                for(let i: number = 0; i < pieceSideWalls.length; i++) {{
                                    pieceSideWallPoints = pieceSideWalls[i].getPoints();
                                    pieceSidePoints[i] = pieceSideWallPoints[0];
                                    pieceSidePoints[pieceSidePoints.length - i - 1] = pieceSideWallPoints[3];
                                };}
                                pieceSidePoints[(pieceSidePoints.length / 2|0) - 1] = pieceSideWallPoints[1];
                                pieceSidePoints[(pieceSidePoints.length / 2|0)] = pieceSideWallPoints[2];
                                marginArea = new java.awt.geom.Area(this.getPath$float_A_A(pieceSidePoints));
                                this.furnitureSidesCache.set(homePiece, marginArea);
                            }
                        }
                        const intersection: java.awt.geom.Area = new java.awt.geom.Area(marginArea);
                        intersection.intersect(pieceArea);
                        if (!intersection.isEmpty()){
                            const exclusiveOr: java.awt.geom.Area = new java.awt.geom.Area(pieceArea);
                            exclusiveOr.exclusiveOr(intersection);
                            if (exclusiveOr.isSingular()){
                                const insideArea: java.awt.geom.Area = new java.awt.geom.Area(this.getPath$float_A_A(points));
                                insideArea.subtract(marginArea);
                                insideArea.intersect(pieceArea);
                                if (insideArea.isEmpty()){
                                    const surface: number = this.getArea(intersection);
                                    if (surface > intersectionWithReferencePieceSurface){
                                        intersectionWithReferencePieceSurface = surface;
                                        referencePiece = homePiece;
                                        referencePiecePoints = points;
                                        intersectionWithReferencePieceArea = intersection;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        if (referencePiece != null){
            let alignedOnReferencePieceFrontOrBackSide: boolean;
            if (doorOrWindowBoundToWall && referencePiece.isDoorOrWindow()){
                alignedOnReferencePieceFrontOrBackSide = false;
            } else {
                const referencePieceLargerBoundingBox: java.awt.geom.GeneralPath = this.getRotatedRectangle(referencePiece.getX() - referencePiece.getWidthInPlan(), referencePiece.getY() - referencePiece.getDepthInPlan(), (referencePiece.getWidthInPlan() * 2), (referencePiece.getDepthInPlan() * 2), referencePiece.getAngle());
                const pathPoints: number[][] = this.getPathPoints(referencePieceLargerBoundingBox, false);
                alignedOnReferencePieceFrontOrBackSide = this.isAreaLargerOnFrontOrBackSide(intersectionWithReferencePieceArea, pathPoints);
            }
            if (forceOrientation){
                piece.setAngle(referencePiece.getAngle());
            }
            const pieceBoundingBox: java.awt.Shape = this.getRotatedRectangle(0, 0, piece.getWidthInPlan(), piece.getDepthInPlan(), piece.getAngle() - referencePiece.getAngle());
            let deltaX: number = 0;
            let deltaY: number = 0;
            if (!alignedOnReferencePieceFrontOrBackSide){
                const centerLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(referencePiece.getX(), referencePiece.getY(), (Math.fround(referencePiecePoints[0][0] + referencePiecePoints[1][0]) / 2), (Math.fround(referencePiecePoints[0][1] + referencePiecePoints[1][1]) / 2));
                const rotatedBoundingBoxWidth: number = pieceBoundingBox.getBounds2D().getWidth();
                const distance: number = centerLine.relativeCCW(piece.getX(), piece.getY()) * ((-referencePiece.getWidthInPlan() / 2) + centerLine.ptLineDist(piece.getX(), piece.getY()) - rotatedBoundingBoxWidth / 2);
                deltaX = distance * Math.cos(referencePiece.getAngle());
                deltaY = distance * Math.sin(referencePiece.getAngle());
            } else {
                const centerLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(referencePiece.getX(), referencePiece.getY(), (Math.fround(referencePiecePoints[2][0] + referencePiecePoints[1][0]) / 2), (Math.fround(referencePiecePoints[2][1] + referencePiecePoints[1][1]) / 2));
                const rotatedBoundingBoxDepth: number = pieceBoundingBox.getBounds2D().getHeight();
                const distance: number = centerLine.relativeCCW(piece.getX(), piece.getY()) * ((-referencePiece.getDepthInPlan() / 2) + centerLine.ptLineDist(piece.getX(), piece.getY()) - rotatedBoundingBoxDepth / 2);
                deltaX = -distance * Math.sin(referencePiece.getAngle());
                deltaY = distance * Math.cos(referencePiece.getAngle());
                if (!this.isIntersectionEmpty$com_eteks_sweethome3d_model_HomePieceOfFurniture$com_eteks_sweethome3d_model_Wall$float$float(piece, magnetWall, deltaX, deltaY)){
                    deltaX = deltaY = 0;
                }
            }
            if (!this.isIntersectionEmpty$com_eteks_sweethome3d_model_HomePieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$float$float(piece, referencePiece, deltaX, deltaY)){
                piece.move(deltaX, deltaY);
                return referencePiece;
            } else {
                if (forceOrientation){
                    piecePoints = piece.getPoints();
                }
                const alignedOnPieceFrontOrBackSide: boolean = this.isAreaLargerOnFrontOrBackSide(intersectionWithReferencePieceArea, piecePoints);
                const referencePieceBoundingBox: java.awt.Shape = this.getRotatedRectangle(0, 0, referencePiece.getWidthInPlan(), referencePiece.getDepthInPlan(), referencePiece.getAngle() - piece.getAngle());
                if (!alignedOnPieceFrontOrBackSide){
                    const centerLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(piece.getX(), piece.getY(), (Math.fround(piecePoints[0][0] + piecePoints[1][0]) / 2), (Math.fround(piecePoints[0][1] + piecePoints[1][1]) / 2));
                    const rotatedBoundingBoxWidth: number = referencePieceBoundingBox.getBounds2D().getWidth();
                    const distance: number = centerLine.relativeCCW(referencePiece.getX(), referencePiece.getY()) * ((-piece.getWidthInPlan() / 2) + centerLine.ptLineDist(referencePiece.getX(), referencePiece.getY()) - rotatedBoundingBoxWidth / 2);
                    deltaX = -(distance * Math.cos(piece.getAngle()));
                    deltaY = -(distance * Math.sin(piece.getAngle()));
                } else {
                    const centerLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(piece.getX(), piece.getY(), (Math.fround(piecePoints[2][0] + piecePoints[1][0]) / 2), (Math.fround(piecePoints[2][1] + piecePoints[1][1]) / 2));
                    const rotatedBoundingBoxDepth: number = referencePieceBoundingBox.getBounds2D().getHeight();
                    const distance: number = centerLine.relativeCCW(referencePiece.getX(), referencePiece.getY()) * ((-piece.getDepthInPlan() / 2) + centerLine.ptLineDist(referencePiece.getX(), referencePiece.getY()) - rotatedBoundingBoxDepth / 2);
                    deltaX = -(-distance * Math.sin(piece.getAngle()));
                    deltaY = -(distance * Math.cos(piece.getAngle()));
                    if (!this.isIntersectionEmpty$com_eteks_sweethome3d_model_HomePieceOfFurniture$com_eteks_sweethome3d_model_Wall$float$float(piece, magnetWall, deltaX, deltaY)){
                        deltaX = deltaY = 0;
                    }
                }
                if (!this.isIntersectionEmpty$com_eteks_sweethome3d_model_HomePieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$float$float(piece, referencePiece, deltaX, deltaY)){
                    piece.move(deltaX, deltaY);
                    return referencePiece;
                }
            }
        }
        return null;
    }

    /**
     * Attempts to keep <code>piece</code> in the shelf boxes it intersects with at the same elevation
     * and returns that shelf unit.
     * @see #adjustMagnetizedPieceOfFurniture(HomePieceOfFurniture, float, float)
     * @param {HomePieceOfFurniture} piece
     * @param {boolean} forceOrientation
     * @return {HomePieceOfFurniture}
     * @private
     */
    adjustPieceOfFurnitureInShelfBox(piece: HomePieceOfFurniture, forceOrientation: boolean): HomePieceOfFurniture {
        const pieceElevation: number = piece.getGroundElevation();
        let piecePoints: number[][] = piece.getPoints();
        let pieceArea: java.awt.geom.Area = null;
        let largestIntersectionSurface: number = 0;
        let intersectedShelfUnit: HomeShelfUnit = null;
        let largestShelfPoints: java.awt.geom.Point2D[] = null;
        const surroundingFurniture: Array<HomePieceOfFurniture> = this.getSurroundingFurniture(piece);
        let pieceSurface: number = 0;
        for(let index = 0; index < surroundingFurniture.length; index++) {
            let surroundingPiece = surroundingFurniture[index];
            {
                if ((surroundingPiece != null && surroundingPiece instanceof <any>HomeShelfUnit) && !surroundingPiece.isHorizontallyRotated()){
                    const shelfUnit: HomeShelfUnit = <HomeShelfUnit>surroundingPiece;
                    const shelfUnitElevation: number = shelfUnit.getGroundElevation();
                    {
                        let array = shelfUnit.getShelfBoxes();
                        for(let index1 = 0; index1 < array.length; index1++) {
                            let shelfBox = array[index1];
                            {
                                if (Math.abs(Math.fround(Math.fround(shelfUnitElevation + Math.fround(shelfBox.getZLower() * shelfUnit.getHeight())) - pieceElevation)) < 0.1){
                                    const shelfPoints: java.awt.geom.Point2D[] = [new java.awt.geom.Point2D.Float(Math.fround(shelfBox.getXLower() * shelfUnit.getWidth()), Math.fround(Math.fround(1 - shelfBox.getYUpper()) * shelfUnit.getDepth())), new java.awt.geom.Point2D.Float(Math.fround(shelfBox.getXUpper() * shelfUnit.getWidth()), Math.fround(Math.fround(1 - shelfBox.getYUpper()) * shelfUnit.getDepth())), new java.awt.geom.Point2D.Float(Math.fround(shelfBox.getXUpper() * shelfUnit.getWidth()), Math.fround(Math.fround(1 - shelfBox.getYLower()) * shelfUnit.getDepth())), new java.awt.geom.Point2D.Float(Math.fround(shelfBox.getXLower() * shelfUnit.getWidth()), Math.fround(Math.fround(1 - shelfBox.getYLower()) * shelfUnit.getDepth()))];
                                    const transform: java.awt.geom.AffineTransform = java.awt.geom.AffineTransform.getTranslateInstance(Math.fround(shelfUnit.getX() - (shelfUnit.getWidth() / 2)), Math.fround(shelfUnit.getY() - (shelfUnit.getDepth() / 2)));
                                    transform.concatenate(java.awt.geom.AffineTransform.getRotateInstance(shelfUnit.getAngle(), (shelfUnit.getWidth() / 2), (shelfUnit.getDepth() / 2)));
                                    if (shelfUnit.isModelMirrored()){
                                        transform.concatenate(new java.awt.geom.AffineTransform(-1, 0, 0, 1, shelfUnit.getWidth(), 0));
                                    }
                                    for(let i: number = 0; i < shelfPoints.length; i++) {{
                                        transform.transform(shelfPoints[i], shelfPoints[i]);
                                        shelfPoints[i].setLocation(Math.fround(shelfPoints[i].getX()), Math.fround(shelfPoints[i].getY()));
                                    };}
                                    const shelfPath: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
                                    shelfPath.moveTo(shelfPoints[0].getX(), shelfPoints[0].getY());
                                    shelfPath.lineTo(shelfPoints[1].getX(), shelfPoints[1].getY());
                                    shelfPath.lineTo(shelfPoints[2].getX(), shelfPoints[2].getY());
                                    shelfPath.lineTo(shelfPoints[3].getX(), shelfPoints[3].getY());
                                    shelfPath.closePath();
                                    const intersectionWithShelf: java.awt.geom.Area = new java.awt.geom.Area(shelfPath);
                                    if (pieceArea == null){
                                        pieceArea = new java.awt.geom.Area(this.getPath$float_A_A(piecePoints));
                                    }
                                    intersectionWithShelf.intersect(pieceArea);
                                    if (!intersectionWithShelf.isEmpty()){
                                        if (pieceSurface === 0){
                                            pieceSurface = this.getArea(pieceArea);
                                        }
                                        const intersectionSurface: number = Math.fround(pieceSurface - this.getArea(intersectionWithShelf));
                                        intersectedShelfUnit = shelfUnit;
                                        if (Math.abs(intersectionSurface) > 0.01 && intersectionSurface < Math.fround(pieceSurface / 4) && largestIntersectionSurface < intersectionSurface){
                                            largestIntersectionSurface = intersectionSurface;
                                            largestShelfPoints = shelfPoints;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        if (forceOrientation && intersectedShelfUnit != null){
            piece.setAngle(intersectedShelfUnit.getAngle());
            piecePoints = piece.getPoints();
        }
        if (largestShelfPoints != null){
            let widthDelta: number = 0;
            for(let i: number = 0; i < piecePoints.length; i++) {{
                if (java.awt.geom.Line2D.relativeCCW(largestShelfPoints[0].getX(), largestShelfPoints[0].getY(), largestShelfPoints[3].getX(), largestShelfPoints[3].getY(), piecePoints[i][0], piecePoints[i][1]) === (intersectedShelfUnit.isModelMirrored() ? 1 : -1)){
                    const distance: number = Math.fround(java.awt.geom.Line2D.ptLineDistSq(largestShelfPoints[0].getX(), largestShelfPoints[0].getY(), largestShelfPoints[3].getX(), largestShelfPoints[3].getY(), piecePoints[i][0], piecePoints[i][1]));
                    if (distance > widthDelta){
                        widthDelta = distance;
                    }
                }
            };}
            if (widthDelta > 0){
                widthDelta = Math.fround(Math.sqrt(widthDelta)) * (intersectedShelfUnit.isModelMirrored() ? -1 : 1);
                piece.move(widthDelta * Math.fround(Math.cos(intersectedShelfUnit.getAngle())), widthDelta * Math.fround(Math.sin(intersectedShelfUnit.getAngle())));
            } else {
                for(let i: number = 0; i < piecePoints.length; i++) {{
                    if (java.awt.geom.Line2D.relativeCCW(largestShelfPoints[1].getX(), largestShelfPoints[1].getY(), largestShelfPoints[2].getX(), largestShelfPoints[2].getY(), piecePoints[i][0], piecePoints[i][1]) === (intersectedShelfUnit.isModelMirrored() ? -1 : 1)){
                        const distance: number = Math.fround(java.awt.geom.Line2D.ptLineDistSq(largestShelfPoints[1].getX(), largestShelfPoints[1].getY(), largestShelfPoints[2].getX(), largestShelfPoints[2].getY(), piecePoints[i][0], piecePoints[i][1]));
                        if (distance > widthDelta){
                            widthDelta = distance;
                        }
                    }
                };}
                if (widthDelta > 0){
                    widthDelta = Math.fround(Math.sqrt(widthDelta)) * (intersectedShelfUnit.isModelMirrored() ? 1 : -1);
                    piece.move(widthDelta * Math.fround(Math.cos(intersectedShelfUnit.getAngle())), widthDelta * Math.fround(Math.sin(intersectedShelfUnit.getAngle())));
                }
            }
            let depthDelta: number = 0;
            for(let i: number = 0; i < piecePoints.length; i++) {{
                if (java.awt.geom.Line2D.relativeCCW(largestShelfPoints[0].getX(), largestShelfPoints[0].getY(), largestShelfPoints[1].getX(), largestShelfPoints[1].getY(), piecePoints[i][0], piecePoints[i][1]) === (intersectedShelfUnit.isModelMirrored() ? -1 : 1)){
                    const distance: number = Math.fround(java.awt.geom.Line2D.ptLineDistSq(largestShelfPoints[0].getX(), largestShelfPoints[0].getY(), largestShelfPoints[1].getX(), largestShelfPoints[1].getY(), piecePoints[i][0], piecePoints[i][1]));
                    if (distance > depthDelta){
                        depthDelta = distance;
                    }
                }
            };}
            if (depthDelta > 0){
                depthDelta = Math.fround(Math.sqrt(depthDelta));
                piece.move(depthDelta * -Math.fround(Math.sin(intersectedShelfUnit.getAngle())), depthDelta * Math.fround(Math.cos(intersectedShelfUnit.getAngle())));
            } else {
                for(let i: number = 0; i < piecePoints.length; i++) {{
                    if (java.awt.geom.Line2D.relativeCCW(largestShelfPoints[3].getX(), largestShelfPoints[3].getY(), largestShelfPoints[2].getX(), largestShelfPoints[2].getY(), piecePoints[i][0], piecePoints[i][1]) === (intersectedShelfUnit.isModelMirrored() ? 1 : -1)){
                        const distance: number = Math.fround(java.awt.geom.Line2D.ptLineDistSq(largestShelfPoints[3].getX(), largestShelfPoints[3].getY(), largestShelfPoints[2].getX(), largestShelfPoints[2].getY(), piecePoints[i][0], piecePoints[i][1]));
                        if (distance > depthDelta){
                            depthDelta = distance;
                        }
                    }
                };}
                if (depthDelta > 0){
                    depthDelta = -Math.fround(Math.sqrt(depthDelta));
                    piece.move(depthDelta * -Math.fround(Math.sin(intersectedShelfUnit.getAngle())), depthDelta * Math.fround(Math.cos(intersectedShelfUnit.getAngle())));
                }
            }
            return intersectedShelfUnit;
        }
        return null;
    }

    /**
     * Returns <code>true</code> if the intersection between the given <code>area</code> and
     * the front or back sides of the rectangle defined by <code>piecePoints</code> is larger
     * than with the left and right sides of this rectangle.
     * @param {java.awt.geom.Area} area
     * @param {float[][]} piecePoints
     * @return {boolean}
     * @private
     */
    isAreaLargerOnFrontOrBackSide(area: java.awt.geom.Area, piecePoints: number[][]): boolean {
        const pieceFrontAndBackQuarters: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
        pieceFrontAndBackQuarters.moveTo(piecePoints[0][0], piecePoints[0][1]);
        pieceFrontAndBackQuarters.lineTo(piecePoints[2][0], piecePoints[2][1]);
        pieceFrontAndBackQuarters.lineTo(piecePoints[3][0], piecePoints[3][1]);
        pieceFrontAndBackQuarters.lineTo(piecePoints[1][0], piecePoints[1][1]);
        pieceFrontAndBackQuarters.closePath();
        const intersectionWithFrontOrBack: java.awt.geom.Area = new java.awt.geom.Area(area);
        intersectionWithFrontOrBack.intersect(new java.awt.geom.Area(pieceFrontAndBackQuarters));
        if (intersectionWithFrontOrBack.isEmpty()){
            return false;
        } else {
            const pieceLeftAndRightQuarters: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
            pieceLeftAndRightQuarters.moveTo(piecePoints[0][0], piecePoints[0][1]);
            pieceLeftAndRightQuarters.lineTo(piecePoints[2][0], piecePoints[2][1]);
            pieceLeftAndRightQuarters.lineTo(piecePoints[1][0], piecePoints[1][1]);
            pieceLeftAndRightQuarters.lineTo(piecePoints[3][0], piecePoints[3][1]);
            pieceLeftAndRightQuarters.closePath();
            const intersectionWithLeftAndRight: java.awt.geom.Area = new java.awt.geom.Area(area);
            intersectionWithLeftAndRight.intersect(new java.awt.geom.Area(pieceLeftAndRightQuarters));
            return this.getArea(intersectionWithFrontOrBack) > this.getArea(intersectionWithLeftAndRight);
        }
    }

    /**
     * Returns the area of the given shape.
     * @param {java.awt.geom.Area} area
     * @return {number}
     * @private
     */
    getArea(area: java.awt.geom.Area): number {
        const pathPoints: number[][] = this.getPathPoints(this.getPath$java_awt_geom_Area(area), false);
        if (pathPoints.length > 1){
            return new Room(pathPoints).getArea();
        } else {
            return 0;
        }
    }

    public isIntersectionEmpty$com_eteks_sweethome3d_model_HomePieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$float$float(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture, deltaX: number, deltaY: number): boolean {
        deltaX = Math.fround(deltaX);
        deltaY = Math.fround(deltaY);
        const intersection: java.awt.geom.Area = new java.awt.geom.Area(this.getRotatedRectangle(Math.fround(piece1.getX() - (piece1.getWidthInPlan() / 2)) + deltaX, Math.fround(piece1.getY() - (piece1.getDepthInPlan() / 2)) + deltaY, piece1.getWidthInPlan(), piece1.getDepth(), piece1.getAngle()));
        const epsilon: number = Math.fround(0.01);
        intersection.intersect(new java.awt.geom.Area(this.getRotatedRectangle(Math.fround(piece2.getX() - (piece2.getWidthInPlan() / 2)) - epsilon, Math.fround(piece2.getY() - (piece2.getDepthInPlan() / 2)) - epsilon, piece2.getWidthInPlan() + (2 * epsilon), piece2.getDepthInPlan() + (2 * epsilon), piece2.getAngle())));
        return intersection.isEmpty();
    }

    /**
     * Returns <code>true</code> if the given pieces don't intersect once the first is moved from
     * (<code>deltaX</code>, <code>deltaY</code>) vector.
     * @param {HomePieceOfFurniture} piece1
     * @param {HomePieceOfFurniture} piece2
     * @param {number} deltaX
     * @param {number} deltaY
     * @return {boolean}
     * @private
     */
    public isIntersectionEmpty(piece1?: any, piece2?: any, deltaX?: any, deltaY?: any): boolean {
        if (((piece1 != null && piece1 instanceof <any>HomePieceOfFurniture) || piece1 === null) && ((piece2 != null && piece2 instanceof <any>HomePieceOfFurniture) || piece2 === null) && ((typeof deltaX === 'number') || deltaX === null) && ((typeof deltaY === 'number') || deltaY === null)) {
            return <any>this.isIntersectionEmpty$com_eteks_sweethome3d_model_HomePieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$float$float(piece1, piece2, deltaX, deltaY);
        } else if (((piece1 != null && piece1 instanceof <any>HomePieceOfFurniture) || piece1 === null) && ((piece2 != null && piece2 instanceof <any>Wall) || piece2 === null) && ((typeof deltaX === 'number') || deltaX === null) && ((typeof deltaY === 'number') || deltaY === null)) {
            return <any>this.isIntersectionEmpty$com_eteks_sweethome3d_model_HomePieceOfFurniture$com_eteks_sweethome3d_model_Wall$float$float(piece1, piece2, deltaX, deltaY);
        } else throw new Error('invalid overload');
    }

    isIntersectionEmpty$com_eteks_sweethome3d_model_HomePieceOfFurniture$com_eteks_sweethome3d_model_Wall$float$float(piece: HomePieceOfFurniture, wall: Wall, deltaX: number, deltaY: number): boolean {
        deltaX = Math.fround(deltaX);
        deltaY = Math.fround(deltaY);
        if (wall != null){
            const wallAreaIntersection: java.awt.geom.Area = new java.awt.geom.Area(this.getPath$float_A_A(wall.getPoints()));
            wallAreaIntersection.intersect(new java.awt.geom.Area(this.getRotatedRectangle(Math.fround(piece.getX() - (piece.getWidthInPlan() / 2)) + deltaX, Math.fround(piece.getY() - (piece.getDepthInPlan() / 2)) + deltaY, piece.getWidthInPlan(), piece.getDepthInPlan(), piece.getAngle())));
            return this.getArea(wallAreaIntersection) < Math.fround(1.0E-4);
        }
        return true;
    }

    /**
     * Returns the shape of the given rectangle rotated of a given <code>angle</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     * @param {number} angle
     * @return {java.awt.geom.GeneralPath}
     * @private
     */
    getRotatedRectangle(x: number, y: number, width: number, height: number, angle: number): java.awt.geom.GeneralPath {
        x = Math.fround(x);
        y = Math.fround(y);
        width = Math.fround(width);
        height = Math.fround(height);
        angle = Math.fround(angle);
        const rotation: java.awt.geom.AffineTransform = java.awt.geom.AffineTransform.getRotateInstance(angle, Math.fround(x + (width / 2)), Math.fround(y + (height / 2)));
        return Path2DFloat.rectangle(x, y, width, height, rotation);
    }

    /**
     * Returns the dimension line that measures the side of a piece, the length of a room side
     * or the length of a wall side at (<code>x</code>, <code>y</code>) point,
     * or <code>null</code> if it doesn't exist.
     * @param {number} x
     * @param {number} y
     * @param {boolean} magnetismEnabled
     * @return {DimensionLine}
     * @private
     */
    getMeasuringDimensionLineAt(x: number, y: number, magnetismEnabled: boolean): DimensionLine {
        x = Math.fround(x);
        y = Math.fround(y);
        const margin: number = this.getSelectionMargin();
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getFurniture();
            for(let index = 0; index < array.length; index++) {
                let piece = array[index];
                {
                    if (this.isPieceOfFurnitureVisibleAtSelectedLevel(piece)){
                        const dimensionLine: DimensionLine = this.getDimensionLineBetweenPointsAt(piece.getPoints(), x, y, margin, magnetismEnabled);
                        if (dimensionLine != null){
                            return dimensionLine;
                        }
                    }
                }
            }
        }
        {
            let array = this.getRoomPathsFromWalls();
            for(let index = 0; index < array.length; index++) {
                let roomPath = array[index];
                {
                    if (roomPath.intersects(Math.fround(x - margin), Math.fround(y - margin), (2 * margin), (2 * margin))){
                        const dimensionLine: DimensionLine = this.getDimensionLineBetweenPointsAt(this.getPathPoints(roomPath, true), x, y, margin, magnetismEnabled);
                        if (dimensionLine != null){
                            return dimensionLine;
                        }
                    }
                }
            }
        }
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getRooms();
            for(let index = 0; index < array.length; index++) {
                let room = array[index];
                {
                    if (this.isLevelNullOrViewable(room.getLevel()) && room.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel())){
                        const dimensionLine: DimensionLine = this.getDimensionLineBetweenPointsAt(room.getPoints(), x, y, margin, magnetismEnabled);
                        if (dimensionLine != null){
                            return dimensionLine;
                        }
                    }
                }
            }
        }
        return null;
    }

    /**
     * Returns the dimension line that measures the side of the given polygon at (<code>x</code>, <code>y</code>) point,
     * or <code>null</code> if it doesn't exist.
     * @param {float[][]} points
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @param {boolean} magnetismEnabled
     * @return {DimensionLine}
     * @private
     */
    getDimensionLineBetweenPointsAt(points: number[][], x: number, y: number, margin: number, magnetismEnabled: boolean): DimensionLine {
        points = Float.toFloatArray2D(points);
        x = Math.fround(x);
        y = Math.fround(y);
        margin = Math.fround(margin);
        for(let i: number = 0; i < points.length; i++) {{
            const nextPointIndex: number = (i + 1) % points.length;
            const distanceBetweenPointsSq: number = java.awt.geom.Point2D.distanceSq(points[i][0], points[i][1], points[nextPointIndex][0], points[nextPointIndex][1]);
            if (distanceBetweenPointsSq > 0.01 && java.awt.geom.Line2D.ptSegDistSq(points[i][0], points[i][1], points[nextPointIndex][0], points[nextPointIndex][1], x, y) <= Math.fround(margin * margin)){
                return this.getDimensionLineBetweenPoints$float_A$float_A$float$double$boolean(points[i], points[nextPointIndex], 0, distanceBetweenPointsSq, magnetismEnabled);
            }
        };}
        return null;
    }

    getDimensionLineBetweenPoints$float_A$float_A$float$boolean(point1: number[], point2: number[], offset: number, magnetismEnabled: boolean): DimensionLine {
        point1 = Float.toFloatArray(point1);
        point2 = Float.toFloatArray(point2);
        offset = Math.fround(offset);
        return this.getDimensionLineBetweenPoints$float_A$float_A$float$double$boolean(point1, point2, offset, java.awt.geom.Point2D.distanceSq(point1[0], point1[1], point2[0], point2[1]), magnetismEnabled);
    }

    public getDimensionLineBetweenPoints$float_A$float_A$float$double$boolean(point1: number[], point2: number[], offset: number, distanceBetweenPointsSq: number, magnetismEnabled: boolean): DimensionLine {
        point1 = Float.toFloatArray(point1);
        point2 = Float.toFloatArray(point2);
        offset = Math.fround(offset);
        const angle: number = Math.atan2(Math.fround(point1[1] - point2[1]), Math.fround(point2[0] - point1[0]));
        const reverse: boolean = angle <= -Math.PI / 2 || angle > Math.PI / 2;
        let xStart: number;
        let yStart: number;
        let xEnd: number;
        let yEnd: number;
        if (reverse){
            xStart = point2[0];
            yStart = point2[1];
            xEnd = point1[0];
            yEnd = point1[1];
            offset = -offset;
        } else {
            xStart = point1[0];
            yStart = point1[1];
            xEnd = point2[0];
            yEnd = point2[1];
        }
        if (magnetismEnabled){
            const magnetizedLength: number = this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMagnetizedLength(Math.fround(Math.sqrt(distanceBetweenPointsSq)), this.getView().getPixelLength());
            if (reverse){
                xEnd = point2[0] - Math.fround(magnetizedLength * Math.cos(angle));
                yEnd = point2[1] + Math.fround(magnetizedLength * Math.sin(angle));
            } else {
                xEnd = point1[0] + Math.fround(magnetizedLength * Math.cos(angle));
                yEnd = point1[1] - Math.fround(magnetizedLength * Math.sin(angle));
            }
        }
        return new DimensionLine(xStart, yStart, xEnd, yEnd, offset);
    }

    /**
     * Returns the dimension line between the given points.
     * @param {float[]} point1
     * @param {float[]} point2
     * @param {number} offset
     * @param {number} distanceBetweenPointsSq
     * @param {boolean} magnetismEnabled
     * @return {DimensionLine}
     * @private
     */
    public getDimensionLineBetweenPoints(point1?: any, point2?: any, offset?: any, distanceBetweenPointsSq?: any, magnetismEnabled?: any): DimensionLine {
        if (((point1 != null && point1 instanceof <any>Array && (point1.length == 0 || point1[0] == null ||(typeof point1[0] === 'number'))) || point1 === null) && ((point2 != null && point2 instanceof <any>Array && (point2.length == 0 || point2[0] == null ||(typeof point2[0] === 'number'))) || point2 === null) && ((typeof offset === 'number') || offset === null) && ((typeof distanceBetweenPointsSq === 'number') || distanceBetweenPointsSq === null) && ((typeof magnetismEnabled === 'boolean') || magnetismEnabled === null)) {
            return <any>this.getDimensionLineBetweenPoints$float_A$float_A$float$double$boolean(point1, point2, offset, distanceBetweenPointsSq, magnetismEnabled);
        } else if (((point1 != null && point1 instanceof <any>Array && (point1.length == 0 || point1[0] == null ||(typeof point1[0] === 'number'))) || point1 === null) && ((point2 != null && point2 instanceof <any>Array && (point2.length == 0 || point2[0] == null ||(typeof point2[0] === 'number'))) || point2 === null) && ((typeof offset === 'number') || offset === null) && ((typeof distanceBetweenPointsSq === 'boolean') || distanceBetweenPointsSq === null) && magnetismEnabled === undefined) {
            return <any>this.getDimensionLineBetweenPoints$float_A$float_A$float$boolean(point1, point2, offset, distanceBetweenPointsSq);
        } else throw new Error('invalid overload');
    }

    public addLevel$() {
        this.addLevel$boolean(false);
    }

    /**
     * Controls the creation of a new level at same elevation.
     */
    public addLevelAtSameElevation() {
        this.addLevel$boolean(true);
    }

    public addLevel$boolean(sameElevation: boolean) {
        const allLevelsSelection: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection();
        const oldSelectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        const oldSelection: Selectable[] = /* toArray */oldSelectedItems.slice(0);
        const oldSelectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
        const homeBackgroundImage: BackgroundImage = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getBackgroundImage();
        let levels: Array<Level> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getLevels();
        const newWallHeight: number = this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getNewWallHeight();
        const newFloorThickness: number = this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getNewFloorThickness();
        let level0: Level;
        if (/* isEmpty */(levels.length == 0)){
            const level0Name: string = this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "levelName", 0);
            level0 = this.createLevel(level0Name, 0, newFloorThickness, newWallHeight);
            this.moveHomeItemsToLevel(level0);
            level0.setBackgroundImage(homeBackgroundImage);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBackgroundImage(null);
            levels = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getLevels();
        } else {
            level0 = null;
        }
        const newLevelName: string = this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "levelName", /* size */(<number>levels.length));
        let newLevel: Level;
        if (sameElevation){
            const referencedLevel: Level = level0 != null ? level0 : this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
            newLevel = this.createLevel(newLevelName, referencedLevel.getElevation(), referencedLevel.getFloorThickness(), referencedLevel.getHeight());
        } else {
            const newLevelElevation: number = Math.fround(/* get */levels[/* size */(<number>levels.length) - 1].getElevation() + newWallHeight) + newFloorThickness;
            newLevel = this.createLevel(newLevelName, newLevelElevation, newFloorThickness, newWallHeight);
        }
        this.setSelectedLevel(newLevel);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.LevelAdditionUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldSelection, allLevelsSelection, oldSelectedLevel, level0, homeBackgroundImage, newLevel));
    }

    /**
     * Controls the creation of a level.
     * @param {boolean} sameElevation
     * @private
     */
    public addLevel(sameElevation?: any) {
        if (((typeof sameElevation === 'boolean') || sameElevation === null)) {
            return <any>this.addLevel$boolean(sameElevation);
        } else if (sameElevation === undefined) {
            return <any>this.addLevel$();
        } else throw new Error('invalid overload');
    }

    /**
     * Returns a new level added to home.
     * @param {string} name
     * @param {number} elevation
     * @param {number} floorThickness
     * @param {number} height
     * @return {Level}
     */
    createLevel(name: string, elevation: number, floorThickness: number, height: number): Level {
        elevation = Math.fround(elevation);
        floorThickness = Math.fround(floorThickness);
        height = Math.fround(height);
        const newLevel: Level = new Level(name, elevation, floorThickness, height);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addLevel(newLevel);
        return newLevel;
    }

    /**
     * Moves to the given <code>level</code> all existing furniture, walls, rooms, dimension lines
     * and labels.
     * @param {Level} level
     * @private
     */
    moveHomeItemsToLevel(level: Level) {
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getFurniture();
            for(let index = 0; index < array.length; index++) {
                let piece = array[index];
                {
                    piece.setLevel(level);
                }
            }
        }
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getWalls();
            for(let index = 0; index < array.length; index++) {
                let wall = array[index];
                {
                    wall.setLevel(level);
                }
            }
        }
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getRooms();
            for(let index = 0; index < array.length; index++) {
                let room = array[index];
                {
                    room.setLevel(level);
                }
            }
        }
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getPolylines();
            for(let index = 0; index < array.length; index++) {
                let polyline = array[index];
                {
                    polyline.setLevel(level);
                }
            }
        }
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getDimensionLines();
            for(let index = 0; index < array.length; index++) {
                let dimensionLine = array[index];
                {
                    dimensionLine.setLevel(level);
                }
            }
        }
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getLabels();
            for(let index = 0; index < array.length; index++) {
                let label = array[index];
                {
                    label.setLevel(level);
                }
            }
        }
    }

    /**
     * Toggles the viewability of the selected level.
     */
    public toggleSelectedLevelViewability() {
        const selectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
        selectedLevel.setViewable(!selectedLevel.isViewable());
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.LevelViewabilityModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, selectedLevel));
    }

    /**
     * Makes the selected level the only viewable one.
     */
    public setSelectedLevelOnlyViewable() {
        const viewableLevels: Level[] = this.getLevels(true);
        const selectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
        const selectedLevelViewable: boolean = selectedLevel.isViewable();
        if (viewableLevels.length !== 1 || !selectedLevelViewable){
            PlanController.setLevelsViewability(viewableLevels, false);
            selectedLevel.setViewable(true);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.LevelsViewabilityModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, selectedLevel, selectedLevelViewable, viewableLevels));
        }
    }

    /**
     * Makes all levels viewable.
     */
    public setAllLevelsViewable() {
        const unviewableLevels: Level[] = this.getLevels(false);
        if (unviewableLevels.length > 0){
            const selectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
            PlanController.setLevelsViewability(unviewableLevels, true);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.AllLevelsViewabilityModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, selectedLevel, unviewableLevels));
        }
    }

    /**
     * Returns levels which are viewable or not according to parameter.
     * @param {boolean} viewable
     * @return {com.eteks.sweethome3d.model.Level[]}
     * @private
     */
    getLevels(viewable: boolean): Level[] {
        const levels: Array<Level> = <any>([]);
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getLevels();
            for(let index = 0; index < array.length; index++) {
                let level = array[index];
                {
                    if (level.isViewable() === viewable){
                        /* add */(levels.push(level)>0);
                    }
                }
            }
        }
        return /* toArray */levels.slice(0);
    }

    static setLevelsViewability(levels: Level[], viewable: boolean) {
        for(let index = 0; index < levels.length; index++) {
            let level = levels[index];
            {
                level.setViewable(viewable);
            }
        }
    }

    public modifySelectedLevel() {
        if (this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel() != null){
            new LevelController(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, this.__com_eteks_sweethome3d_viewcontroller_PlanController_viewFactory, this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport).displayView(this.getView());
        }
    }

    /**
     * Deletes the selected level and the items that belongs to it.
     */
    public deleteSelectedLevel() {
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.beginUpdate();
        const levelFurniture: Array<HomePieceOfFurniture> = <any>([]);
        const oldSelectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getFurniture();
            for(let index = 0; index < array.length; index++) {
                let piece = array[index];
                {
                    if (piece.getLevel() === oldSelectedLevel){
                        /* add */(levelFurniture.push(piece)>0);
                    }
                }
            }
        }
        this.deleteFurniture(levelFurniture);
        const levelOtherItems: Array<Selectable> = <any>([]);
        this.addLevelItemsAtSelectedLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getWalls(), levelOtherItems);
        this.addLevelItemsAtSelectedLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getRooms(), levelOtherItems);
        this.addLevelItemsAtSelectedLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getDimensionLines(), levelOtherItems);
        this.addLevelItemsAtSelectedLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getLabels(), levelOtherItems);
        this.postDeleteItems(levelOtherItems, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection());
        this.doDeleteItems(levelOtherItems);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteLevel(oldSelectedLevel);
        const levels: Array<Level> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getLevels();
        let remainingLevel: Level;
        let remainingLevelElevation: number;
        let remainingLevelViewable: boolean;
        if (/* size */(<number>levels.length) === 1){
            remainingLevel = /* get */levels[0];
            remainingLevelElevation = remainingLevel.getElevation();
            remainingLevelViewable = remainingLevel.isViewable();
            remainingLevel.setElevation(0);
            remainingLevel.setViewable(true);
        } else {
            remainingLevel = null;
            remainingLevelElevation = null;
            remainingLevelViewable = false;
        }
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.LevelDeletionUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldSelectedLevel, remainingLevel, remainingLevelElevation, remainingLevelViewable));
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.endUpdate();
    }

    addLevelItemsAtSelectedLevel(items: Array<any>, levelItems: Array<Selectable>) {
        const selectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
        for(let index = 0; index < items.length; index++) {
            let item = items[index];
            {
                if ((item != null && (item.constructor != null && item.constructor["__interfaces"] != null && item.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Elevatable") >= 0)) && (<Elevatable><any>item).getLevel() === selectedLevel){
                    /* add */(levelItems.push(item)>0);
                }
            }
        }
    }

    /**
     * Returns a new wall instance between (<code>xStart</code>,
     * <code>yStart</code>) and (<code>xEnd</code>, <code>yEnd</code>)
     * end points. The new wall is added to home and its start point is joined
     * to the start of <code>wallStartAtStart</code> or
     * the end of <code>wallEndAtStart</code>.
     * @param {number} xStart
     * @param {number} yStart
     * @param {number} xEnd
     * @param {number} yEnd
     * @param {Wall} wallStartAtStart
     * @param {Wall} wallEndAtStart
     * @return {Wall}
     */
    createWall(xStart: number, yStart: number, xEnd: number, yEnd: number, wallStartAtStart: Wall, wallEndAtStart: Wall): Wall {
        xStart = Math.fround(xStart);
        yStart = Math.fround(yStart);
        xEnd = Math.fround(xEnd);
        yEnd = Math.fround(yEnd);
        const newWall: Wall = new Wall(xStart, yStart, xEnd, yEnd, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getNewWallThickness(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getNewWallHeight(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getNewWallPattern());
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addWall(newWall);
        if (wallStartAtStart != null){
            newWall.setWallAtStart(wallStartAtStart);
            wallStartAtStart.setWallAtStart(newWall);
        } else if (wallEndAtStart != null){
            newWall.setWallAtStart(wallEndAtStart);
            wallEndAtStart.setWallAtEnd(newWall);
        }
        return newWall;
    }

    /**
     * Joins the end point of <code>wall</code> to the start of
     * <code>wallStartAtEnd</code> or the end of <code>wallEndAtEnd</code>.
     * @param {Wall} wall
     * @param {Wall} wallStartAtEnd
     * @param {Wall} wallEndAtEnd
     * @private
     */
    joinNewWallEndToWall(wall: Wall, wallStartAtEnd: Wall, wallEndAtEnd: Wall) {
        if (wallStartAtEnd != null){
            wall.setWallAtEnd(wallStartAtEnd);
            wallStartAtEnd.setWallAtStart(wall);
            wall.setXEnd(wallStartAtEnd.getXStart());
            wall.setYEnd(wallStartAtEnd.getYStart());
        } else if (wallEndAtEnd != null){
            wall.setWallAtEnd(wallEndAtEnd);
            wallEndAtEnd.setWallAtEnd(wall);
            wall.setXEnd(wallEndAtEnd.getXEnd());
            wall.setYEnd(wallEndAtEnd.getYEnd());
        }
    }

    /**
     * Returns the wall at (<code>x</code>, <code>y</code>) point,
     * which has a start point not joined to any wall.
     * @param {number} x
     * @param {number} y
     * @param {Wall} ignoredWall
     * @return {Wall}
     * @private
     */
    getWallStartAt(x: number, y: number, ignoredWall: Wall): Wall {
        x = Math.fround(x);
        y = Math.fround(y);
        const margin: number = Math.fround(PlanController.WALL_ENDS_PIXEL_MARGIN / this.getScale());
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getWalls();
            for(let index = 0; index < array.length; index++) {
                let wall = array[index];
                {
                    if (wall !== ignoredWall && this.isLevelNullOrViewable(wall.getLevel()) && wall.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && wall.getWallAtStart() == null && wall.containsWallStartAt(x, y, margin)){
                        return wall;
                    }
                }
            }
        }
        return null;
    }

    /**
     * Returns the wall at (<code>x</code>, <code>y</code>) point,
     * which has a end point not joined to any wall.
     * @param {number} x
     * @param {number} y
     * @param {Wall} ignoredWall
     * @return {Wall}
     * @private
     */
    getWallEndAt(x: number, y: number, ignoredWall: Wall): Wall {
        x = Math.fround(x);
        y = Math.fround(y);
        const margin: number = Math.fround(PlanController.WALL_ENDS_PIXEL_MARGIN / this.getScale());
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getWalls();
            for(let index = 0; index < array.length; index++) {
                let wall = array[index];
                {
                    if (wall !== ignoredWall && this.isLevelNullOrViewable(wall.getLevel()) && wall.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && wall.getWallAtEnd() == null && wall.containsWallEndAt(x, y, margin)){
                        return wall;
                    }
                }
            }
        }
        return null;
    }

    /**
     * Returns the tolerance margin to handle an indicator.
     * @return {number}
     * @private
     */
    getIndicatorMargin(): number {
        let indicatorPixelMagin: number = PlanController.INDICATOR_PIXEL_MARGIN;
        if (this.getPointerTypeLastMousePress() === View.PointerType.TOUCH){
            indicatorPixelMagin *= 3;
        }
        return Math.fround(indicatorPixelMagin / this.getScale());
    }

    /**
     * Returns the selected wall with a start point
     * at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {Wall}
     * @private
     */
    getResizedWallStartAt(x: number, y: number): Wall {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Wall) && this.isItemResizable(/* get */selectedItems[0])){
            const wall: Wall = <Wall><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (wall.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && wall.containsWallStartAt(x, y, margin)){
                return wall;
            }
        }
        return null;
    }

    /**
     * Returns the selected wall with an end point at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {Wall}
     * @private
     */
    getResizedWallEndAt(x: number, y: number): Wall {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Wall) && this.isItemResizable(/* get */selectedItems[0])){
            const wall: Wall = <Wall><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (wall.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && wall.containsWallEndAt(x, y, margin)){
                return wall;
            }
        }
        return null;
    }

    /**
     * Returns the selected wall with a middle point at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {Wall}
     * @private
     */
    getArcExtentWallAt(x: number, y: number): Wall {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Wall) && this.isItemResizable(/* get */selectedItems[0])){
            const wall: Wall = <Wall><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (wall.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && wall.isMiddlePointAt(x, y, margin)){
                return wall;
            }
        }
        return null;
    }

    /**
     * Returns a new room instance with the given points.
     * The new room is added to home.
     * @param {float[][]} roomPoints
     * @return {Room}
     */
    createRoom(roomPoints: number[][]): Room {
        roomPoints = Float.toFloatArray2D(roomPoints);
        const newRoom: Room = new Room(roomPoints);
        newRoom.setFloorColor(this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getNewRoomFloorColor());
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addRoom(newRoom);
        return newRoom;
    }

    /**
     * Returns the points of the room matching the closed path that contains the point at the given
     * coordinates or <code>null</code> if there's no closed path at this point.
     * @param {number} x
     * @param {number} y
     * @return {float[][]}
     * @private
     */
    computeRoomPointsAt(x: number, y: number): number[][] {
        x = Math.fround(x);
        y = Math.fround(y);
        {
            let array = this.getRoomPathsFromWalls();
            for(let index = 0; index < array.length; index++) {
                let roomPath = array[index];
                {
                    if (roomPath.contains(x, y)){
                        {
                            let array1 = this.getVisibleDoorsAndWindowsAtGround(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getFurniture());
                            for(let index1 = 0; index1 < array1.length; index1++) {
                                let piece = array1[index1];
                                {
                                    const doorPoints: number[][] = piece.getPoints();
                                    let intersectionCount: number = 0;
                                    for(let i: number = 0; i < doorPoints.length; i++) {{
                                        if (roomPath.contains(doorPoints[i][0], doorPoints[i][1])){
                                            intersectionCount++;
                                        }
                                    };}
                                    if (doorPoints.length === 4){
                                        const epsilon: number = Math.fround(0.05);
                                        let doorStepPoints: number[][] = null;
                                        if ((piece != null && piece instanceof <any>HomeDoorOrWindow) && (<HomeDoorOrWindow>piece).isWallCutOutOnBothSides()){
                                            const door: HomeDoorOrWindow = <HomeDoorOrWindow>piece;
                                            const selectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
                                            const doorArea: java.awt.geom.Area = new java.awt.geom.Area(this.getPath$float_A_A(doorPoints));
                                            const wallsDoorIntersection: java.awt.geom.Area = new java.awt.geom.Area();
                                            {
                                                let array2 = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getWalls();
                                                for(let index2 = 0; index2 < array2.length; index2++) {
                                                    let wall = array2[index2];
                                                    {
                                                        if (wall.isAtLevel(selectedLevel) && door.isParallelToWall(wall)){
                                                            const wallPath: java.awt.geom.GeneralPath = this.getPath$float_A_A(wall.getPoints());
                                                            let intersectionArea: java.awt.geom.Area = new java.awt.geom.Area(wallPath);
                                                            intersectionArea.intersect(doorArea);
                                                            if (!intersectionArea.isEmpty()){
                                                                const deeperDoor: HomePieceOfFurniture = /* clone *//* clone */((o: any) => { if (o.clone != undefined) { return (<any>o).clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(door);
                                                                deeperDoor.setDepthInPlan(deeperDoor.getDepth() + (4 * wall.getThickness()));
                                                                intersectionArea = new java.awt.geom.Area(wallPath);
                                                                intersectionArea.intersect(new java.awt.geom.Area(this.getPath$float_A_A(deeperDoor.getPoints())));
                                                                wallsDoorIntersection.add(intersectionArea);
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                            if (!wallsDoorIntersection.isEmpty() && wallsDoorIntersection.isSingular()){
                                                const intersectionPoints: number[][] = this.getPathPoints(this.getPath$java_awt_geom_Area(wallsDoorIntersection), true);
                                                if (intersectionPoints.length === 4){
                                                    const doorMiddleY: number = Math.fround(door.getY() + Math.fround(door.getDepth() * Math.fround(Math.fround(Math.fround(-0.5) + door.getWallDistance()) + (door.getWallThickness() / 2))));
                                                    const halfWidth: number = (door.getWidth() / 2);
                                                    const doorMiddlePoints: number[] = [Math.fround(door.getX() - halfWidth), doorMiddleY, Math.fround(door.getX() + halfWidth), doorMiddleY];
                                                    const rotation: java.awt.geom.AffineTransform = java.awt.geom.AffineTransform.getRotateInstance(door.getAngle(), door.getX(), door.getY());
                                                    Path2DFloat.transformed(doorMiddlePoints, rotation);
                                                    for(let i: number = 0; i < intersectionPoints.length - 1; i++) {{
                                                        if (roomPath.intersects(Math.fround(intersectionPoints[i][0] - (epsilon / 2)), Math.fround(intersectionPoints[i][1] - (epsilon / 2)), epsilon, epsilon)){
                                                            const inPoint1: number = i;
                                                            let outPoint1: number;
                                                            let outPoint2: number;
                                                            if (roomPath.intersects(Math.fround(intersectionPoints[i + 1][0] - (epsilon / 2)), Math.fround(intersectionPoints[i + 1][1] - (epsilon / 2)), epsilon, epsilon)){
                                                                outPoint2 = (i + 2) % 4;
                                                                outPoint1 = (i + 3) % 4;
                                                            } else if (roomPath.intersects(Math.fround(intersectionPoints[(i + 3) % 4][0] - (epsilon / 2)), Math.fround(intersectionPoints[(i + 3) % 4][1] - (epsilon / 2)), epsilon, epsilon)){
                                                                outPoint1 = (i + 1) % 4;
                                                                outPoint2 = (i + 2) % 4;
                                                            } else {
                                                                break;
                                                            }
                                                            if (java.awt.geom.Point2D.distanceSq(intersectionPoints[inPoint1][0], intersectionPoints[inPoint1][1], doorMiddlePoints[0], doorMiddlePoints[1]) < java.awt.geom.Point2D.distanceSq(intersectionPoints[inPoint1][0], intersectionPoints[inPoint1][1], doorMiddlePoints[2], doorMiddlePoints[3])){
                                                                intersectionPoints[outPoint1][0] = doorMiddlePoints[0];
                                                                intersectionPoints[outPoint1][1] = doorMiddlePoints[1];
                                                                intersectionPoints[outPoint2][0] = doorMiddlePoints[2];
                                                                intersectionPoints[outPoint2][1] = doorMiddlePoints[3];
                                                            } else {
                                                                intersectionPoints[outPoint1][0] = doorMiddlePoints[2];
                                                                intersectionPoints[outPoint1][1] = doorMiddlePoints[3];
                                                                intersectionPoints[outPoint2][0] = doorMiddlePoints[0];
                                                                intersectionPoints[outPoint2][1] = doorMiddlePoints[1];
                                                            }
                                                            doorStepPoints = intersectionPoints;
                                                            break;
                                                        }
                                                    };}
                                                }
                                            }
                                        }
                                        if (doorStepPoints == null && intersectionCount === 2){
                                            const wallsDoorIntersection: java.awt.geom.Area = new java.awt.geom.Area(this.getWallsArea(false));
                                            wallsDoorIntersection.intersect(new java.awt.geom.Area(this.getPath$float_A_A(doorPoints)));
                                            const intersectionPoints: number[][] = this.getPathPoints(this.getPath$java_awt_geom_Area(wallsDoorIntersection), false);
                                            if (intersectionPoints.length === 4){
                                                for(let i: number = 0; i < intersectionPoints.length; i++) {{
                                                    if (roomPath.intersects(Math.fround(intersectionPoints[i][0] - (epsilon / 2)), Math.fround(intersectionPoints[i][1] - (epsilon / 2)), epsilon, epsilon)){
                                                        const inPoint1: number = i;
                                                        let inPoint2: number;
                                                        let outPoint1: number;
                                                        let outPoint2: number;
                                                        if (roomPath.intersects(Math.fround(intersectionPoints[i + 1][0] - (epsilon / 2)), Math.fround(intersectionPoints[i + 1][1] - (epsilon / 2)), epsilon, epsilon)){
                                                            inPoint2 = i + 1;
                                                            outPoint2 = (i + 2) % 4;
                                                            outPoint1 = (i + 3) % 4;
                                                        } else {
                                                            outPoint1 = (i + 1) % 4;
                                                            outPoint2 = (i + 2) % 4;
                                                            inPoint2 = (i + 3) % 4;
                                                        }
                                                        intersectionPoints[outPoint1][0] = (Math.fround(intersectionPoints[outPoint1][0] + intersectionPoints[inPoint1][0]) / 2);
                                                        intersectionPoints[outPoint1][1] = (Math.fround(intersectionPoints[outPoint1][1] + intersectionPoints[inPoint1][1]) / 2);
                                                        intersectionPoints[outPoint2][0] = (Math.fround(intersectionPoints[outPoint2][0] + intersectionPoints[inPoint2][0]) / 2);
                                                        intersectionPoints[outPoint2][1] = (Math.fround(intersectionPoints[outPoint2][1] + intersectionPoints[inPoint2][1]) / 2);
                                                        doorStepPoints = intersectionPoints;
                                                        break;
                                                    }
                                                };}
                                            }
                                        }
                                        if (doorStepPoints != null){
                                            const path: java.awt.geom.GeneralPath = this.getPath$float_A_A(doorStepPoints);
                                            const bounds2D: java.awt.geom.Rectangle2D = path.getBounds2D();
                                            const transform: java.awt.geom.AffineTransform = java.awt.geom.AffineTransform.getTranslateInstance(bounds2D.getCenterX(), bounds2D.getCenterY());
                                            const min: number = Math.min(bounds2D.getWidth(), bounds2D.getHeight());
                                            const scale: number = (min + epsilon) / min;
                                            transform.scale(scale, scale);
                                            transform.translate(-bounds2D.getCenterX(), -bounds2D.getCenterY());
                                            const doorStepPath: java.awt.Shape = Path2DFloat.createTransformedShape(path, transform);
                                            const halfDoorRoomUnion: java.awt.geom.Area = new java.awt.geom.Area(doorStepPath);
                                            halfDoorRoomUnion.add(new java.awt.geom.Area(roomPath));
                                            roomPath = this.getPath$java_awt_geom_Area(halfDoorRoomUnion);
                                        }
                                    }
                                }
                            }
                        }
                        return this.getPathPoints(roomPath, false);
                    }
                }
            }
        }
        return null;
    }

    /**
     * Returns all the visible doors and windows with a null elevation in the given <code>furniture</code>.
     * @param {HomePieceOfFurniture[]} furniture
     * @return {HomePieceOfFurniture[]}
     * @private
     */
    getVisibleDoorsAndWindowsAtGround(furniture: Array<HomePieceOfFurniture>): Array<HomePieceOfFurniture> {
        const doorsAndWindows: Array<HomePieceOfFurniture> = <any>([]);
        for(let index = 0; index < furniture.length; index++) {
            let piece = furniture[index];
            {
                if (this.isPieceOfFurnitureVisibleAtSelectedLevel(piece) && piece.getElevation() === 0){
                    if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(doorsAndWindows, this.getVisibleDoorsAndWindowsAtGround((<HomeFurnitureGroup>piece).getFurniture()));
                    } else if (piece.isDoorOrWindow()){
                        /* add */(doorsAndWindows.push(piece)>0);
                    }
                }
            }
        }
        return doorsAndWindows;
    }

    /**
     * Returns the selected room with a point at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {Room}
     * @private
     */
    getResizedRoomAt(x: number, y: number): Room {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Room) && this.isItemResizable(/* get */selectedItems[0])){
            const room: Room = <Room><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (room.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && room.getPointIndexAt(x, y, margin) !== -1){
                return room;
            }
        }
        return null;
    }

    /**
     * Returns the selected room with its name center point at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {Room}
     * @private
     */
    getRoomNameAt(x: number, y: number): Room {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Room) && this.isItemMovable(/* get */selectedItems[0])){
            const room: Room = <Room><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (room.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && room.getName() != null && JavaString.trim(room.getName()).length > 0 && room.isNameCenterPointAt(x, y, margin)){
                return room;
            }
        }
        return null;
    }

    /**
     * Returns the selected room with its
     * name angle point at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {Room}
     * @private
     */
    getRoomRotatedNameAt(x: number, y: number): Room {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Room) && this.isItemMovable(/* get */selectedItems[0])){
            const room: Room = <Room><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (room.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && room.getName() != null && JavaString.trim(room.getName()).length > 0 && this.isTextAnglePointAt(room, room.getName(), room.getNameStyle(), Math.fround(room.getXCenter() + room.getNameXOffset()), Math.fround(room.getYCenter() + room.getNameYOffset()), room.getNameAngle(), x, y, margin)){
                return room;
            }
        }
        return null;
    }

    /**
     * Returns the selected room with its area center point at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {Room}
     * @private
     */
    getRoomAreaAt(x: number, y: number): Room {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Room) && this.isItemMovable(/* get */selectedItems[0])){
            const room: Room = <Room><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (room.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && room.isAreaVisible() && room.isAreaCenterPointAt(x, y, margin)){
                return room;
            }
        }
        return null;
    }

    /**
     * Returns the selected room with its
     * area angle point at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {Room}
     * @private
     */
    getRoomRotatedAreaAt(x: number, y: number): Room {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Room) && this.isItemMovable(/* get */selectedItems[0])){
            const room: Room = <Room><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (room.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && room.isAreaVisible()){
                const area: number = room.getArea();
                if (area > 0.01){
                    const areaText: string = this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getAreaFormatWithUnit().format(area);
                    if (this.isTextAnglePointAt(room, areaText, room.getAreaStyle(), Math.fround(room.getXCenter() + room.getAreaXOffset()), Math.fround(room.getYCenter() + room.getAreaYOffset()), room.getAreaAngle(), x, y, margin)){
                        return room;
                    }
                }
            }
        }
        return null;
    }

    /**
     * Returns <code>true</code> if the given point can be removed from the <code>room</code>.
     * @param {Room} room
     * @param {number} x
     * @param {number} y
     * @return {boolean}
     */
    public isRoomPointDeletableAt(room: Room, x: number, y: number): boolean {
        x = Math.fround(x);
        y = Math.fround(y);
        return this.isItemResizable(room) && room.getPointIndexAt(x, y, this.getIndicatorMargin()) >= 0;
    }

    /**
     * Deletes the point of the selected room at the given coordinates and posts an undoable operation.
     * @param {number} x
     * @param {number} y
     */
    public deletePointFromSelectedRoom(x: number, y: number) {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Room) && this.isItemResizable(/* get */selectedItems[0])){
            const room: Room = <Room><any>/* get */selectedItems[0];
            const index: number = room.getPointIndexAt(x, y, this.getIndicatorMargin());
            if (index >= 0){
                const points: number[][] = room.getPoints();
                const point: number[] = points[index];
                const xPoint: number = point[0];
                const yPoint: number = point[1];
                room.removePoint(index);
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setSelectedItems(/* asList */[room].slice(0));
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.RoomPointDeletionUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, /* toArray */selectedItems.slice(0), room, index, xPoint, yPoint));
            }
        }
    }

    /**
     * Returns <code>true</code> if the <code>room</code> can be recomputed at the given coordinates.
     * @param {Room} room
     * @param {number} x
     * @param {number} y
     * @return {boolean}
     */
    public isRoomPointsComputableAt(room: Room, x: number, y: number): boolean {
        x = Math.fround(x);
        y = Math.fround(y);
        if (this.isItemResizable(room) && room.containsPoint(x, y, 0)){
            const roomPoints: number[][] = this.computeRoomPointsAt(x, y);
            return roomPoints != null && !Arrays.deepEquals(room.getPoints(), roomPoints);
        }
        return false;
    }

    /**
     * Controls the recomputation of the points of the selected room at the given coordinates.
     * @param {number} x
     * @param {number} y
     */
    public recomputeSelectedRoomPoints(x: number, y: number) {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Room) && this.isItemResizable(/* get */selectedItems[0])){
            const room: Room = <Room><any>/* get */selectedItems[0];
            const oldPoints: number[][] = room.getPoints();
            const newPoints: number[][] = this.computeRoomPointsAt(x, y);
            if (newPoints != null){
                room.setPoints(newPoints);
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setSelectedItems(/* asList */[room].slice(0));
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.RoomPointsModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, /* toArray */selectedItems.slice(0), room, oldPoints, newPoints));
            }
        }
    }

    /**
     * Adds a point to the selected room at the given coordinates and posts an undoable operation.
     * @param {number} x
     * @param {number} y
     */
    public addPointToSelectedRoom(x: number, y: number) {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Room) && this.isItemResizable(/* get */selectedItems[0])){
            const room: Room = <Room><any>/* get */selectedItems[0];
            const points: number[][] = room.getPoints();
            let closestSegmentIndex: number = -1;
            let smallestDistance: number = 1.7976931348623157E308;
            for(let i: number = 0; i < points.length; i++) {{
                const point: number[] = points[i];
                const nextPoint: number[] = points[(i + 1) % points.length];
                const distanceToSegment: number = java.awt.geom.Line2D.ptSegDistSq(point[0], point[1], nextPoint[0], nextPoint[1], x, y);
                if (smallestDistance > distanceToSegment){
                    smallestDistance = distanceToSegment;
                    closestSegmentIndex = i;
                }
            };}
            const index: number = closestSegmentIndex + 1;
            room.addPoint(x, y, index);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setSelectedItems(/* asList */[room].slice(0));
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.RoomPointAdditionUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, /* toArray */selectedItems.slice(0), room, index, x, y));
        }
    }

    public createDimensionLine$float$float$float$float$float(xStart: number, yStart: number, xEnd: number, yEnd: number, offset: number): DimensionLine {
        xStart = Math.fround(xStart);
        yStart = Math.fround(yStart);
        xEnd = Math.fround(xEnd);
        yEnd = Math.fround(yEnd);
        offset = Math.fround(offset);
        const newDimensionLine: DimensionLine = new DimensionLine(xStart, yStart, xEnd, yEnd, offset);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addDimensionLine(newDimensionLine);
        return newDimensionLine;
    }

    /**
     * Returns a new dimension instance joining (<code>xStart</code>,
     * <code>yStart</code>) and (<code>xEnd</code>, <code>yEnd</code>) points.
     * The new dimension line is added to home.
     * @param {number} xStart
     * @param {number} yStart
     * @param {number} xEnd
     * @param {number} yEnd
     * @param {number} offset
     * @return {DimensionLine}
     */
    public createDimensionLine(xStart?: any, yStart?: any, xEnd?: any, yEnd?: any, offset?: any): any {
        if (((typeof xStart === 'number') || xStart === null) && ((typeof yStart === 'number') || yStart === null) && ((typeof xEnd === 'number') || xEnd === null) && ((typeof yEnd === 'number') || yEnd === null) && ((typeof offset === 'number') || offset === null)) {
            return <any>this.createDimensionLine$float$float$float$float$float(xStart, yStart, xEnd, yEnd, offset);
        } else if (((typeof xStart === 'number') || xStart === null) && ((typeof yStart === 'number') || yStart === null) && xEnd === undefined && yEnd === undefined && offset === undefined) {
            return <any>this.createDimensionLine$float$float(xStart, yStart);
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the selected dimension line with an end extension line
     * at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {DimensionLine}
     * @private
     */
    getResizedDimensionLineStartAt(x: number, y: number): DimensionLine {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>DimensionLine) && this.isItemResizable(/* get */selectedItems[0])){
            const dimensionLine: DimensionLine = <DimensionLine><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (dimensionLine.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && dimensionLine.containsStartExtensionLinetAt(x, y, margin)){
                return dimensionLine;
            }
        }
        return null;
    }

    /**
     * Returns the selected dimension line with an end extension line
     * at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {DimensionLine}
     * @private
     */
    getResizedDimensionLineEndAt(x: number, y: number): DimensionLine {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>DimensionLine) && this.isItemResizable(/* get */selectedItems[0])){
            const dimensionLine: DimensionLine = <DimensionLine><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (dimensionLine.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && dimensionLine.containsEndExtensionLineAt(x, y, margin)){
                return dimensionLine;
            }
        }
        return null;
    }

    /**
     * Returns the selected dimension line with a point
     * at (<code>x</code>, <code>y</code>) at its middle.
     * @param {number} x
     * @param {number} y
     * @return {DimensionLine}
     * @private
     */
    getOffsetDimensionLineAt(x: number, y: number): DimensionLine {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>DimensionLine) && this.isItemResizable(/* get */selectedItems[0])){
            const dimensionLine: DimensionLine = <DimensionLine><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (dimensionLine.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && (dimensionLine.isMiddlePointAt(x, y, margin) || dimensionLine.isTopPointAt(x, y, margin) && !dimensionLine.containsPoint(x, y, 0))){
                return dimensionLine;
            }
        }
        return null;
    }

    /**
     * Returns the selected piece of furniture with a point
     * at (<code>x</code>, <code>y</code>) that can be used to rotate the piece.
     * @param {number} x
     * @param {number} y
     * @return {DimensionLine}
     * @private
     */
    getPitchRotatedDimensionLineAt(x: number, y: number): DimensionLine {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>DimensionLine) && this.isItemMovable(/* get */selectedItems[0])){
            const dimensionLine: DimensionLine = <DimensionLine><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (dimensionLine.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && dimensionLine.isElevationDimensionLine() && dimensionLine.isBottomPointAt(x, y, margin) && !dimensionLine.containsPoint(x, y, 0)){
                return dimensionLine;
            }
        }
        return null;
    }

    /**
     * Returns the selected piece of furniture with a point
     * at (<code>x</code>, <code>y</code>) that can be used to elevate the piece.
     * @param {number} x
     * @param {number} y
     * @return {DimensionLine}
     * @private
     */
    getElevatedDimensionLineAt(x: number, y: number): DimensionLine {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>DimensionLine) && this.isItemMovable(/* get */selectedItems[0])){
            const dimensionLine: DimensionLine = <DimensionLine><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (dimensionLine.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && dimensionLine.isLeftPointAt(x, y, margin) && !dimensionLine.containsPoint(x, y, 0)){
                return dimensionLine;
            }
        }
        return null;
    }

    /**
     * Returns the selected piece of furniture with a point
     * at (<code>x</code>, <code>y</code>) that can be used to resize the height
     * of the piece.
     * @param {number} x
     * @param {number} y
     * @return {DimensionLine}
     * @private
     */
    getHeightResizedDimensionLineAt(x: number, y: number): DimensionLine {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>DimensionLine) && this.isItemResizable(/* get */selectedItems[0])){
            const dimensionLine: DimensionLine = <DimensionLine><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (dimensionLine.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && dimensionLine.isRightPointAt(x, y, margin) && !dimensionLine.containsPoint(x, y, 0)){
                return dimensionLine;
            }
        }
        return null;
    }

    /**
     * Returns a new polyline instance with the given points.
     * The new polyline is added to home.
     * @param {float[][]} polylinePoints
     * @return {Polyline}
     */
    createPolyline(polylinePoints: number[][]): Polyline {
        const newPolyline: Polyline = new Polyline(polylinePoints);
        const lengthUnit: any = this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit();
        newPolyline.setThickness(lengthUnit.isMetric() ? 2 : LengthUnit.inchToCentimeter(1));
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addPolyline(newPolyline);
        return newPolyline;
    }

    /**
     * Returns the selected polyline with a point at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {Polyline}
     * @private
     */
    getResizedPolylineAt(x: number, y: number): Polyline {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Polyline) && this.isItemResizable(/* get */selectedItems[0])){
            const polyline: Polyline = <Polyline><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (polyline.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && polyline.getPointIndexAt(x, y, margin) !== -1){
                return polyline;
            }
        }
        return null;
    }

    /**
     * Returns the tolerance margin to select an item.
     * @return {number}
     * @private
     */
    getSelectionMargin(): number {
        let indicatorPixelMagin: number = PlanController.PIXEL_MARGIN;
        if (this.getPointerTypeLastMousePress() === View.PointerType.TOUCH){
            indicatorPixelMagin *= 2;
        }
        return Math.fround(indicatorPixelMagin / this.getScale());
    }

    /**
     * Returns the selected item at (<code>x</code>, <code>y</code>) point.
     * @param {number} x
     * @param {number} y
     * @return {boolean}
     * @private
     */
    isItemSelectedAt(x: number, y: number): boolean {
        x = Math.fround(x);
        y = Math.fround(y);
        const margin: number = this.getSelectionMargin();
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            for(let index = 0; index < array.length; index++) {
                let item = array[index];
                {
                    if (item.containsPoint(x, y, margin)){
                        return true;
                    }
                }
            }
        }
        return false;
    }

    public getSelectableItemAt$float$float(x: number, y: number): Selectable {
        x = Math.fround(x);
        y = Math.fround(y);
        return this.getSelectableItemAt$float$float$boolean(x, y, true);
    }

    public getSelectableItemAt$float$float$boolean(x: number, y: number, ignoreGroupsFurniture: boolean): Selectable {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectableItems: Array<Selectable> = this.getSelectableItemsAt$float$float$boolean$boolean(x, y, true, ignoreGroupsFurniture);
        if (/* size */(<number>selectableItems.length) !== 0){
            return /* get */selectableItems[0];
        } else {
            return null;
        }
    }

    /**
     * Returns the selectable item at (<code>x</code>, <code>y</code>) point.
     * @param {number} x
     * @param {number} y
     * @param {boolean} ignoreGroupsFurniture
     * @return {Object}
     * @private
     */
    public getSelectableItemAt(x?: any, y?: any, ignoreGroupsFurniture?: any): Selectable {
        if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof ignoreGroupsFurniture === 'boolean') || ignoreGroupsFurniture === null)) {
            return <any>this.getSelectableItemAt$float$float$boolean(x, y, ignoreGroupsFurniture);
        } else if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ignoreGroupsFurniture === undefined) {
            return <any>this.getSelectableItemAt$float$float(x, y);
        } else throw new Error('invalid overload');
    }

    public getSelectableItemsAt$float$float(x: number, y: number): Array<Selectable> {
        x = Math.fround(x);
        y = Math.fround(y);
        return this.getSelectableItemsAt$float$float$boolean$boolean(x, y, false, true);
    }

    public getSelectableItemsAt$float$float$boolean$boolean(x: number, y: number, stopAtFirstItem: boolean, ignoreGroupsFurniture: boolean): Array<Selectable> {
        x = Math.fround(x);
        y = Math.fround(y);
        const items: Array<Selectable> = <any>([]);
        const margin: number = this.getSelectionMargin();
        const textMargin: number = margin / 2;
        const camera: ObserverCamera = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getObserverCamera();
        if (camera != null && camera === this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getCamera() && camera.containsPoint(x, y, margin)){
            /* add */(items.push(camera)>0);
            if (stopAtFirstItem){
                return items;
            }
        }
        const basePlanLocked: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
        const selectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getLabels();
            for(let index = 0; index < array.length; index++) {
                let label = array[index];
                {
                    if ((!basePlanLocked || !this.isItemPartOfBasePlan(label)) && this.isLevelNullOrViewable(label.getLevel()) && label.isAtLevel(selectedLevel) && (label.containsPoint(x, y, margin) || this.isItemTextAt(label, label.getText(), label.getStyle(), label.getX(), label.getY(), label.getAngle(), x, y, textMargin))){
                        /* add */(items.push(label)>0);
                        if (stopAtFirstItem){
                            return items;
                        }
                    }
                }
            }
        }
        {
            let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getDimensionLines();
            for(let index = 0; index < array.length; index++) {
                let dimensionLine = array[index];
                {
                    if ((!basePlanLocked || !this.isItemPartOfBasePlan(dimensionLine)) && this.isLevelNullOrViewable(dimensionLine.getLevel()) && dimensionLine.isAtLevel(selectedLevel) && dimensionLine.containsPoint(x, y, margin)){
                        /* add */(items.push(dimensionLine)>0);
                        if (stopAtFirstItem){
                            return items;
                        }
                    }
                }
            }
        }
        const polylines: Array<Polyline> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getPolylines();
        for(let i: number = /* size */(<number>polylines.length) - 1; i >= 0; i--) {{
            const polyline: Polyline = /* get */polylines[i];
            if ((!basePlanLocked || !this.isItemPartOfBasePlan(polyline)) && this.isLevelNullOrViewable(polyline.getLevel()) && polyline.isAtLevel(selectedLevel) && polyline.containsPoint(x, y, margin)){
                /* add */(items.push(polyline)>0);
                if (stopAtFirstItem){
                    return items;
                }
            }
        };}
        const furniture: Array<HomePieceOfFurniture> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getFurniture();
        const foundFurniture: Array<HomePieceOfFurniture> = <any>([]);
        let foundPiece: HomePieceOfFurniture = null;
        for(let i: number = /* size */(<number>furniture.length) - 1; i >= 0; i--) {{
            const piece: HomePieceOfFurniture = /* get */furniture[i];
            if ((!basePlanLocked || !this.isItemPartOfBasePlan(piece)) && this.isPieceOfFurnitureVisibleAtSelectedLevel(piece)){
                if (piece.containsPoint(x, y, margin)){
                    /* add */(foundFurniture.push(piece)>0);
                    if (foundPiece == null || piece.getGroundElevation() > foundPiece.getGroundElevation()){
                        foundPiece = piece;
                    }
                } else if (foundPiece == null){
                    const pieceName: string = piece.getName();
                    if (pieceName != null && piece.isNameVisible() && this.isItemTextAt(piece, pieceName, piece.getNameStyle(), piece.getX() + piece.getNameXOffset(), piece.getY() + piece.getNameYOffset(), piece.getNameAngle(), x, y, textMargin)){
                        /* add */(foundFurniture.push(piece)>0);
                        foundPiece = piece;
                    }
                }
            }
        };}
        if (foundPiece == null && basePlanLocked){
            {
                let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
                for(let index = 0; index < array.length; index++) {
                    let item = array[index];
                    {
                        if (item != null && item instanceof <any>HomePieceOfFurniture){
                            const piece: HomePieceOfFurniture = <HomePieceOfFurniture><any>item;
                            if (!this.isItemPartOfBasePlan(piece) && this.isPieceOfFurnitureVisibleAtSelectedLevel(piece) && (piece.containsPoint(x, y, margin) || piece.getName() != null && piece.isNameVisible() && this.isItemTextAt(piece, piece.getName(), piece.getNameStyle(), piece.getX() + piece.getNameXOffset(), piece.getY() + piece.getNameYOffset(), piece.getNameAngle(), x, y, textMargin))){
                                /* add */(foundFurniture.push(piece)>0);
                                foundPiece = piece;
                                if (stopAtFirstItem){
                                    break;
                                }
                            }
                        }
                    }
                }
            }
        }
        if (foundPiece != null && stopAtFirstItem){
            if (!ignoreGroupsFurniture && (foundPiece != null && foundPiece instanceof <any>HomeFurnitureGroup)){
                const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
                if (/* size */(<number>selectedItems.length) >= 1){
                    if ((/* size */(<number>selectedItems.length) === 1 && /* get */selectedItems[0] === foundPiece) || /* containsAll */((a, r) => { for(let i=0;i<r.length;i++) { if(a.indexOf(<any>r[i])<0) return false; } return true; } )((<HomeFurnitureGroup>foundPiece).getAllFurniture(),selectedItems)){
                        for(let index = 0; index < selectedItems.length; index++) {
                            let selectedItem = selectedItems[index];
                            {
                                if (selectedItem != null && selectedItem instanceof <any>HomeFurnitureGroup){
                                    const groupFurniture: Array<HomePieceOfFurniture> = (<HomeFurnitureGroup><any>selectedItem).getFurniture();
                                    for(let i: number = /* size */(<number>groupFurniture.length) - 1; i >= 0; i--) {{
                                        const piece: HomePieceOfFurniture = /* get */groupFurniture[i];
                                        if ((!basePlanLocked || !this.isItemPartOfBasePlan(piece)) && !/* contains */(selectedItems.indexOf(<any>(piece)) >= 0) && piece.containsPoint(x, y, margin)){
                                            return /* asList */[piece].slice(0);
                                        }
                                    };}
                                }
                            }
                        }
                        for(let index = 0; index < selectedItems.length; index++) {
                            let selectedItem = selectedItems[index];
                            {
                                if (selectedItem != null && selectedItem instanceof <any>HomePieceOfFurniture){
                                    const groupFurniture: Array<HomePieceOfFurniture> = this.getFurnitureInSameGroup(<HomePieceOfFurniture><any>selectedItem);
                                    for(let i: number = /* size */(<number>groupFurniture.length) - 1; i >= 0; i--) {{
                                        const piece: HomePieceOfFurniture = /* get */groupFurniture[i];
                                        if ((!basePlanLocked || !this.isItemPartOfBasePlan(piece)) && piece.containsPoint(x, y, margin)){
                                            return /* asList */[piece].slice(0);
                                        }
                                    };}
                                }
                            }
                        }
                    }
                }
            }
            return /* asList */[foundPiece].slice(0);
        } else {
            /* sort */((l,c) => { if((<any>c).compare) l.sort((e1,e2)=>(<any>c).compare(e1,e2)); else l.sort(<any>c); })(foundFurniture,new PlanController.PlanController$7(this));
            /* addAll */((l1, l2) => l1.push.apply(l1, l2))(items, foundFurniture);
            {
                let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getWalls();
                for(let index = 0; index < array.length; index++) {
                    let wall = array[index];
                    {
                        if ((!basePlanLocked || !this.isItemPartOfBasePlan(wall)) && this.isLevelNullOrViewable(wall.getLevel()) && wall.isAtLevel(selectedLevel) && wall.containsPoint(x, y, margin)){
                            /* add */(items.push(wall)>0);
                            if (stopAtFirstItem){
                                return items;
                            }
                        }
                    }
                }
            }
            const rooms: Array<Room> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getRooms();
            let foundRoom: Room = null;
            for(let i: number = /* size */(<number>rooms.length) - 1; i >= 0; i--) {{
                const room: Room = /* get */rooms[i];
                if ((!basePlanLocked || !this.isItemPartOfBasePlan(room)) && this.isLevelNullOrViewable(room.getLevel()) && room.isAtLevel(selectedLevel)){
                    if (room.containsPoint(x, y, margin)){
                        /* add */(items.push(room)>0);
                        if (foundRoom == null || room.isCeilingVisible() && !foundRoom.isCeilingVisible()){
                            foundRoom = room;
                        }
                    } else {
                        const roomName: string = room.getName();
                        if (roomName != null && this.isItemTextAt(room, roomName, room.getNameStyle(), room.getXCenter() + room.getNameXOffset(), room.getYCenter() + room.getNameYOffset(), room.getNameAngle(), x, y, textMargin)){
                            /* add */(items.push(room)>0);
                            foundRoom = room;
                        }
                        if (room.isAreaVisible()){
                            const areaText: string = this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getAreaFormatWithUnit().format(room.getArea());
                            if (this.isItemTextAt(room, areaText, room.getAreaStyle(), room.getXCenter() + room.getAreaXOffset(), room.getYCenter() + room.getAreaYOffset(), room.getAreaAngle(), x, y, textMargin)){
                                /* add */(items.push(room)>0);
                                foundRoom = room;
                            }
                        }
                    }
                }
            };}
            if (foundRoom != null && stopAtFirstItem){
                return /* asList */[foundRoom].slice(0);
            } else {
                const compass: Compass = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getCompass();
                if ((!basePlanLocked || !this.isItemPartOfBasePlan(compass)) && compass.containsPoint(x, y, textMargin)){
                    /* add */(items.push(compass)>0);
                }
                return items;
            }
        }
    }

    /**
     * Returns the selectable items at (<code>x</code>, <code>y</code>) point.
     * @param {number} x
     * @param {number} y
     * @param {boolean} stopAtFirstItem
     * @param {boolean} ignoreGroupsFurniture
     * @return {*[]}
     * @private
     */
    public getSelectableItemsAt(x?: any, y?: any, stopAtFirstItem?: any, ignoreGroupsFurniture?: any): Array<Selectable> {
        if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof stopAtFirstItem === 'boolean') || stopAtFirstItem === null) && ((typeof ignoreGroupsFurniture === 'boolean') || ignoreGroupsFurniture === null)) {
            return <any>this.getSelectableItemsAt$float$float$boolean$boolean(x, y, stopAtFirstItem, ignoreGroupsFurniture);
        } else if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && stopAtFirstItem === undefined && ignoreGroupsFurniture === undefined) {
            return <any>this.getSelectableItemsAt$float$float(x, y);
        } else throw new Error('invalid overload');
    }

    /**
     * Returns <code>true</code> if the <code>text</code> of an <code>item</code> displayed
     * at the point (<code>xText</code>, <code>yText</code>) contains the point (<code>x</code>, <code>y</code>).
     * @param {Object} item
     * @param {string} text
     * @param {TextStyle} textStyle
     * @param {number} xText
     * @param {number} yText
     * @param {number} textAngle
     * @param {number} x
     * @param {number} y
     * @param {number} textMargin
     * @return {boolean}
     * @private
     */
    isItemTextAt(item: Selectable, text: string, textStyle: TextStyle, xText: number, yText: number, textAngle: number, x: number, y: number, textMargin: number): boolean {
        xText = Math.fround(xText);
        yText = Math.fround(yText);
        textAngle = Math.fround(textAngle);
        x = Math.fround(x);
        y = Math.fround(y);
        textMargin = Math.fround(textMargin);
        if (textStyle == null){
            textStyle = this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getDefaultTextStyle((<any>item.constructor));
        }
        const textBounds: number[][] = this.getView().getTextBounds(text, textStyle, xText, yText, textAngle);
        return this.getPath$float_A_A(textBounds).intersects(Math.fround(x - textMargin), Math.fround(y - textMargin), 2 * textMargin, 2 * textMargin);
    }

    /**
     * Returns the items that intersects with the rectangle of (<code>x0</code>,
     * <code>y0</code>), (<code>x1</code>, <code>y1</code>) opposite corners.
     * @param {number} x0
     * @param {number} y0
     * @param {number} x1
     * @param {number} y1
     * @return {*[]}
     */
    getSelectableItemsIntersectingRectangle(x0: number, y0: number, x1: number, y1: number): Array<Selectable> {
        x0 = Math.fround(x0);
        y0 = Math.fround(y0);
        x1 = Math.fround(x1);
        y1 = Math.fround(y1);
        const items: Array<Selectable> = <any>([]);
        const basePlanLocked: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
        {
            let array = this.getVisibleItemsAtSelectedLevel();
            for(let index = 0; index < array.length; index++) {
                let item = array[index];
                {
                    if ((!basePlanLocked || !this.isItemPartOfBasePlan(item)) && item.intersectsRectangle(x0, y0, x1, y1)){
                        /* add */(items.push(item)>0);
                    }
                }
            }
        }
        const camera: ObserverCamera = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getObserverCamera();
        if (camera != null && camera.intersectsRectangle(x0, y0, x1, y1)){
            /* add */(items.push(camera)>0);
        }
        return items;
    }

    /**
     * Returns the selected piece of furniture with a point
     * at (<code>x</code>, <code>y</code>) that can be used to rotate the piece.
     * @param {number} x
     * @param {number} y
     * @return {HomePieceOfFurniture}
     * @private
     */
    getRotatedPieceOfFurnitureAt(x: number, y: number): HomePieceOfFurniture {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedPiece: HomePieceOfFurniture = this.getSelectedMovablePieceOfFurniture();
        if (selectedPiece != null){
            const margin: number = this.getIndicatorMargin();
            if (selectedPiece.isTopLeftPointAt(x, y, margin) && !selectedPiece.containsPoint(x, y, 0)){
                return selectedPiece;
            }
        }
        return null;
    }

    /**
     * Returns the selected piece of furniture with a point
     * at (<code>x</code>, <code>y</code>) that can be used to elevate the piece.
     * @param {number} x
     * @param {number} y
     * @return {HomePieceOfFurniture}
     * @private
     */
    getElevatedPieceOfFurnitureAt(x: number, y: number): HomePieceOfFurniture {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedPiece: HomePieceOfFurniture = this.getSelectedMovablePieceOfFurniture();
        if (selectedPiece != null){
            const margin: number = this.getIndicatorMargin();
            if (selectedPiece.isTopRightPointAt(x, y, margin) && !selectedPiece.containsPoint(x, y, 0)){
                return selectedPiece;
            }
        }
        return null;
    }

    /**
     * Returns the selected piece of furniture with a point
     * at (<code>x</code>, <code>y</code>) that can be used to resize the height
     * of the piece.
     * @param {number} x
     * @param {number} y
     * @return {HomePieceOfFurniture}
     * @private
     */
    getHeightResizedPieceOfFurnitureAt(x: number, y: number): HomePieceOfFurniture {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedPiece: HomePieceOfFurniture = this.getSelectedResizablePieceOfFurniture();
        if (selectedPiece != null){
            const margin: number = this.getIndicatorMargin();
            if (!selectedPiece.isHorizontallyRotated() && selectedPiece.isBottomLeftPointAt(x, y, margin) && !selectedPiece.containsPoint(x, y, 0)){
                return selectedPiece;
            }
        }
        return null;
    }

    /**
     * Returns the selected piece of furniture with a point
     * at (<code>x</code>, <code>y</code>) that can be used to rotate the piece
     * around the pitch axis.
     * @param {number} x
     * @param {number} y
     * @return {HomePieceOfFurniture}
     * @private
     */
    getPitchRotatedPieceOfFurnitureAt(x: number, y: number): HomePieceOfFurniture {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedPiece: HomePieceOfFurniture = this.getSelectedMovablePieceOfFurniture();
        if (selectedPiece != null && this.getView().isFurnitureSizeInPlanSupported()){
            const margin: number = this.getIndicatorMargin();
            if (selectedPiece.getPitch() !== 0 && selectedPiece.isBottomLeftPointAt(x, y, margin) && !selectedPiece.containsPoint(x, y, 0)){
                return selectedPiece;
            }
        }
        return null;
    }

    /**
     * Returns the selected piece of furniture with a point
     * at (<code>x</code>, <code>y</code>) that can be used to rotate the piece
     * around the roll axis.
     * @param {number} x
     * @param {number} y
     * @return {HomePieceOfFurniture}
     * @private
     */
    getRollRotatedPieceOfFurnitureAt(x: number, y: number): HomePieceOfFurniture {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedPiece: HomePieceOfFurniture = this.getSelectedMovablePieceOfFurniture();
        if (selectedPiece != null && this.getView().isFurnitureSizeInPlanSupported()){
            const margin: number = this.getIndicatorMargin();
            if (selectedPiece.getRoll() !== 0 && selectedPiece.isBottomLeftPointAt(x, y, margin) && !selectedPiece.containsPoint(x, y, 0)){
                return selectedPiece;
            }
        }
        return null;
    }

    /**
     * Returns the selected piece of furniture with a point
     * at (<code>x</code>, <code>y</code>) that can be used to resize
     * the width and the depth of the piece.
     * @param {number} x
     * @param {number} y
     * @return {HomePieceOfFurniture}
     * @private
     */
    getWidthAndDepthResizedPieceOfFurnitureAt(x: number, y: number): HomePieceOfFurniture {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedPiece: HomePieceOfFurniture = this.getSelectedResizablePieceOfFurniture();
        if (selectedPiece != null){
            const margin: number = this.getIndicatorMargin();
            if (selectedPiece.isBottomRightPointAt(x, y, margin) && !selectedPiece.containsPoint(x, y, 0)){
                return selectedPiece;
            }
        }
        return null;
    }

    /**
     * Returns the selected item if selection contains one selected movable piece of furniture.
     * @return {HomePieceOfFurniture}
     * @private
     */
    getSelectedMovablePieceOfFurniture(): HomePieceOfFurniture {
        const selectedPiece: HomePieceOfFurniture = this.getSelectedPieceOfFurniture();
        if (selectedPiece != null && this.isItemMovable(selectedPiece)){
            return selectedPiece;
        }
        return null;
    }

    /**
     * Returns the selected item if selection contains one selected resizable piece of furniture.
     * @return {HomePieceOfFurniture}
     * @private
     */
    getSelectedResizablePieceOfFurniture(): HomePieceOfFurniture {
        const selectedPiece: HomePieceOfFurniture = this.getSelectedPieceOfFurniture();
        if (selectedPiece != null && selectedPiece.isResizable() && this.isItemResizable(selectedPiece)){
            return selectedPiece;
        }
        return null;
    }

    /**
     * Returns the selected item if selection contains one selected piece of furniture.
     * @return {HomePieceOfFurniture}
     * @private
     */
    getSelectedPieceOfFurniture(): HomePieceOfFurniture {
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>HomePieceOfFurniture)){
            const piece: HomePieceOfFurniture = <HomePieceOfFurniture><any>/* get */selectedItems[0];
            if (this.isPieceOfFurnitureVisibleAtSelectedLevel(piece)){
                return piece;
            }
        }
        return null;
    }

    /**
     * Returns the selected light with a point at (<code>x</code>, <code>y</code>)
     * that can be used to resize the power of the light.
     * @param {number} x
     * @param {number} y
     * @return {HomeLight}
     * @private
     */
    getModifiedLightPowerAt(x: number, y: number): HomeLight {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedPiece: HomePieceOfFurniture = this.getSelectedPieceOfFurniture();
        if (selectedPiece != null && selectedPiece instanceof <any>HomeLight){
            const margin: number = this.getIndicatorMargin();
            if (selectedPiece.isBottomLeftPointAt(x, y, margin) && !selectedPiece.containsPoint(x, y, 0)){
                return <HomeLight>selectedPiece;
            }
        }
        return null;
    }

    /**
     * Returns the selected piece of furniture with its
     * name center point at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {HomePieceOfFurniture}
     * @private
     */
    getPieceOfFurnitureNameAt(x: number, y: number): HomePieceOfFurniture {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedPiece: HomePieceOfFurniture = this.getSelectedMovablePieceOfFurniture();
        if (selectedPiece != null){
            const margin: number = this.getIndicatorMargin();
            if (selectedPiece.isNameVisible() && JavaString.trim(selectedPiece.getName()).length > 0 && selectedPiece.isNameCenterPointAt(x, y, margin)){
                return selectedPiece;
            }
        }
        return null;
    }

    /**
     * Returns the selected piece of furniture with its
     * name angle point at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {HomePieceOfFurniture}
     * @private
     */
    getPieceOfFurnitureRotatedNameAt(x: number, y: number): HomePieceOfFurniture {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedPiece: HomePieceOfFurniture = this.getSelectedMovablePieceOfFurniture();
        if (selectedPiece != null){
            const margin: number = this.getIndicatorMargin();
            if (selectedPiece.isNameVisible() && JavaString.trim(selectedPiece.getName()).length > 0 && this.isTextAnglePointAt(selectedPiece, selectedPiece.getName(), selectedPiece.getNameStyle(), selectedPiece.getX() + selectedPiece.getNameXOffset(), selectedPiece.getY() + selectedPiece.getNameYOffset(), selectedPiece.getNameAngle(), x, y, margin)){
                return selectedPiece;
            }
        }
        return null;
    }

    /**
     * Returns <code>true</code> if the angle indicator of the <code>text</code> of an <code>item</code> displayed
     * at the point (<code>xText</code>, <code>yText</code>) is equal to the point (<code>x</code>, <code>y</code>).
     * @param {Object} item
     * @param {string} text
     * @param {TextStyle} textStyle
     * @param {number} xText
     * @param {number} yText
     * @param {number} textAngle
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     * @private
     */
    isTextAnglePointAt(item: Selectable, text: string, textStyle: TextStyle, xText: number, yText: number, textAngle: number, x: number, y: number, margin: number): boolean {
        xText = Math.fround(xText);
        yText = Math.fround(yText);
        textAngle = Math.fround(textAngle);
        x = Math.fround(x);
        y = Math.fround(y);
        margin = Math.fround(margin);
        if (textStyle == null){
            textStyle = this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getDefaultTextStyle((<any>item.constructor));
        }
        const textBounds: number[][] = this.getView().getTextBounds(text, textStyle, xText, yText, textAngle);
        let anglePointX: number;
        let anglePointY: number;
        if (textStyle.getAlignment() === TextStyle.Alignment.LEFT){
            anglePointX = textBounds[0][0];
            anglePointY = textBounds[0][1];
        } else if (textStyle.getAlignment() === TextStyle.Alignment.RIGHT){
            anglePointX = textBounds[1][0];
            anglePointY = textBounds[1][1];
        } else {
            anglePointX = Math.fround(textBounds[0][0] + textBounds[1][0]) / 2;
            anglePointY = Math.fround(textBounds[0][1] + textBounds[1][1]) / 2;
        }
        return Math.abs(Math.fround(x - anglePointX)) <= margin && Math.abs(Math.fround(y - anglePointY)) <= margin;
    }

    /**
     * Returns the selected label with its angle point at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {Label}
     * @private
     */
    getRotatedLabelAt(x: number, y: number): Label {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Label) && this.isItemMovable(/* get */selectedItems[0])){
            const label: Label = <Label><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            if (label.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && this.isTextAnglePointAt(label, label.getText(), label.getStyle(), label.getX(), label.getY(), label.getAngle(), x, y, margin)){
                return label;
            }
        }
        return null;
    }

    /**
     * Returns the selected label with its elevation point at (<code>x</code>, <code>y</code>).
     * @param {number} x
     * @param {number} y
     * @return {Label}
     * @private
     */
    getElevatedLabelAt(x: number, y: number): Label {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Label)){
            const label: Label = <Label><any>/* get */selectedItems[0];
            if (label.getPitch() != null && this.isItemMovable(label)){
                const margin: number = this.getIndicatorMargin();
                if (label.isAtLevel(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel())){
                    let style: TextStyle = label.getStyle();
                    if (style == null){
                        style = this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getDefaultTextStyle((<any>label.constructor));
                    }
                    const textBounds: number[][] = this.getView().getTextBounds(label.getText(), this.getItemTextStyle(label, label.getStyle()), label.getX(), label.getY(), label.getAngle());
                    let pointX: number;
                    let pointY: number;
                    if (style.getAlignment() === TextStyle.Alignment.LEFT){
                        pointX = textBounds[3][0];
                        pointY = textBounds[3][1];
                    } else if (style.getAlignment() === TextStyle.Alignment.RIGHT){
                        pointX = textBounds[2][0];
                        pointY = textBounds[2][1];
                    } else {
                        pointX = Math.fround(textBounds[2][0] + textBounds[3][0]) / 2;
                        pointY = Math.fround(textBounds[2][1] + textBounds[3][1]) / 2;
                    }
                    if (Math.abs(Math.fround(x - pointX)) <= margin && Math.abs(Math.fround(y - pointY)) <= margin){
                        return label;
                    }
                }
            }
        }
        return null;
    }

    /**
     * Returns the selected camera with a point at (<code>x</code>, <code>y</code>)
     * that can be used to change the camera yaw angle.
     * @param {number} x
     * @param {number} y
     * @return {Camera}
     * @private
     */
    getYawRotatedCameraAt(x: number, y: number): Camera {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Camera) && this.isItemResizable(/* get */selectedItems[0])){
            const camera: ObserverCamera = <ObserverCamera><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            const cameraPoints: number[][] = camera.getPoints();
            const xMiddleFirstAndLastPoint: number = Math.fround(cameraPoints[0][0] + cameraPoints[3][0]) / 2;
            const yMiddleFirstAndLastPoint: number = Math.fround(cameraPoints[0][1] + cameraPoints[3][1]) / 2;
            if (Math.abs(Math.fround(x - xMiddleFirstAndLastPoint)) <= margin && Math.abs(Math.fround(y - yMiddleFirstAndLastPoint)) <= margin && !camera.containsPoint(x, y, 0)){
                return camera;
            }
        }
        return null;
    }

    /**
     * Returns the selected camera with a point at (<code>x</code>, <code>y</code>)
     * that can be used to change the camera pitch angle.
     * @param {number} x
     * @param {number} y
     * @return {Camera}
     * @private
     */
    getPitchRotatedCameraAt(x: number, y: number): Camera {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Camera) && this.isItemResizable(/* get */selectedItems[0])){
            const camera: ObserverCamera = <ObserverCamera><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            const cameraPoints: number[][] = camera.getPoints();
            const xMiddleFirstAndLastPoint: number = Math.fround(cameraPoints[1][0] + cameraPoints[2][0]) / 2;
            const yMiddleFirstAndLastPoint: number = Math.fround(cameraPoints[1][1] + cameraPoints[2][1]) / 2;
            if (Math.abs(Math.fround(x - xMiddleFirstAndLastPoint)) <= margin && Math.abs(Math.fround(y - yMiddleFirstAndLastPoint)) <= margin && !camera.containsPoint(x, y, 0)){
                return camera;
            }
        }
        return null;
    }

    /**
     * Returns the selected camera with a point at (<code>x</code>, <code>y</code>)
     * that can be used to change the camera elevation.
     * @param {number} x
     * @param {number} y
     * @return {Camera}
     * @private
     */
    getElevatedCameraAt(x: number, y: number): Camera {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Camera) && this.isItemResizable(/* get */selectedItems[0])){
            const camera: ObserverCamera = <ObserverCamera><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            const cameraPoints: number[][] = camera.getPoints();
            const xMiddleFirstAndSecondPoint: number = Math.fround(cameraPoints[0][0] + cameraPoints[1][0]) / 2;
            const yMiddleFirstAndSecondPoint: number = Math.fround(cameraPoints[0][1] + cameraPoints[1][1]) / 2;
            if (Math.abs(Math.fround(x - xMiddleFirstAndSecondPoint)) <= margin && Math.abs(Math.fround(y - yMiddleFirstAndSecondPoint)) <= margin && !camera.containsPoint(x, y, 0)){
                return camera;
            }
        }
        return null;
    }

    /**
     * Returns the selected compass with a point
     * at (<code>x</code>, <code>y</code>) that can be used to rotate it.
     * @param {number} x
     * @param {number} y
     * @return {Compass}
     * @private
     */
    getRotatedCompassAt(x: number, y: number): Compass {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Compass) && this.isItemMovable(/* get */selectedItems[0])){
            const compass: Compass = <Compass><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            const compassPoints: number[][] = compass.getPoints();
            const xMiddleThirdAndFourthPoint: number = Math.fround(compassPoints[2][0] + compassPoints[3][0]) / 2;
            const yMiddleThirdAndFourthPoint: number = Math.fround(compassPoints[2][1] + compassPoints[3][1]) / 2;
            if (Math.abs(Math.fround(x - xMiddleThirdAndFourthPoint)) <= margin && Math.abs(Math.fround(y - yMiddleThirdAndFourthPoint)) <= margin && !compass.containsPoint(x, y, 0)){
                return compass;
            }
        }
        return null;
    }

    /**
     * Returns the selected compass with a point
     * at (<code>x</code>, <code>y</code>) that can be used to resize it.
     * @param {number} x
     * @param {number} y
     * @return {Compass}
     * @private
     */
    getResizedCompassAt(x: number, y: number): Compass {
        x = Math.fround(x);
        y = Math.fround(y);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>Compass) && this.isItemMovable(/* get */selectedItems[0])){
            const compass: Compass = <Compass><any>/* get */selectedItems[0];
            const margin: number = this.getIndicatorMargin();
            const compassPoints: number[][] = compass.getPoints();
            const xMiddleSecondAndThirdPoint: number = Math.fround(compassPoints[1][0] + compassPoints[2][0]) / 2;
            const yMiddleSecondAndThirdPoint: number = Math.fround(compassPoints[1][1] + compassPoints[2][1]) / 2;
            if (Math.abs(Math.fround(x - xMiddleSecondAndThirdPoint)) <= margin && Math.abs(Math.fround(y - yMiddleSecondAndThirdPoint)) <= margin && !compass.containsPoint(x, y, 0)){
                return compass;
            }
        }
        return null;
    }

    /**
     * Deletes <code>items</code> in plan and record it as an undoable operation.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items
     */
    public deleteItems(items: Array<any>) {
        const deletedItems: Array<Selectable> = <any>([]);
        for(let index = 0; index < items.length; index++) {
            let item = items[index];
            {
                if (this.isItemDeletable(item)){
                    /* add */(deletedItems.push(item)>0);
                }
            }
        }
        if (!/* isEmpty */(deletedItems.length == 0)){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.beginUpdate();
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.removeSelectionListener(this.selectionListener);
            const allLevelsSelection: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection();
            const selectedItems: Array<Selectable> = <any>(items.slice(0));
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.ItemsDeletionStartUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, allLevelsSelection, /* toArray */selectedItems.slice(0)));
            this.deleteFurniture(Home.getFurnitureSubList(deletedItems));
            const deletedOtherItems: Array<Selectable> = <any>(Home.getWallsSubList(deletedItems).slice(0));
            /* addAll */((l1, l2) => l1.push.apply(l1, l2))(deletedOtherItems, Home.getRoomsSubList(deletedItems));
            /* addAll */((l1, l2) => l1.push.apply(l1, l2))(deletedOtherItems, Home.getDimensionLinesSubList(deletedItems));
            /* addAll */((l1, l2) => l1.push.apply(l1, l2))(deletedOtherItems, Home.getPolylinesSubList(deletedItems));
            /* addAll */((l1, l2) => l1.push.apply(l1, l2))(deletedOtherItems, Home.getLabelsSubList(deletedItems));
            this.postDeleteItems(deletedOtherItems, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection());
            this.doDeleteItems(deletedOtherItems);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addSelectionListener(this.selectionListener);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.ItemsDeletionEndUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home));
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.endUpdate();
        }
    }

    /**
     * Posts an undoable delete items operation about <code>deletedItems</code>.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} deletedItems
     * @param {boolean} basePlanLocked
     * @param {boolean} allLevelsSelection
     * @private
     */
    postDeleteItems(deletedItems: Array<any>, basePlanLocked: boolean, allLevelsSelection: boolean) {
        const deletedWalls: Array<Wall> = Home.getWallsSubList(deletedItems);
        const joinedDeletedWalls: PlanController.JoinedWall[] = PlanController.JoinedWall.getJoinedWalls(deletedWalls);
        const deletedRooms: Array<Room> = Home.getRoomsSubList(deletedItems);
        const homeRooms: Array<Room> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getRooms();
        const sortedMap: Map<number, Room> = new Map<number, Room>();
        for(let index = 0; index < deletedRooms.length; index++) {
            let room = deletedRooms[index];
            {
                sortedMap.set(homeRooms.indexOf(room), room);
            }
        }
        const sortedRooms: Array<[number, Room]> = [];
        sortedMap.forEach((room, index) => { sortedRooms.push([index, room]); });
        sortedRooms.sort((entry1, entry2) => entry1[0] - entry2[0]);
        const rooms: Room[] = sortedRooms.map((entry) => entry[1]);
        const roomsIndices: number[] = sortedRooms.map((entry) => entry[0]);
        const roomsLevels: Level[] = rooms.map((room) => room.getLevel());
        const deletedDimensionLines: Array<DimensionLine> = Home.getDimensionLinesSubList(deletedItems);
        const dimensionLines: DimensionLine[] = /* toArray */deletedDimensionLines.slice(0);
        const dimensionLinesLevels: Level[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(dimensionLines.length);
        for(let i: number = 0; i < dimensionLines.length; i++) {{
            dimensionLinesLevels[i] = dimensionLines[i].getLevel();
        };}
        const deletedPolylines: Array<Polyline> = Home.getPolylinesSubList(deletedItems);
        const homePolylines: Array<Polyline> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getPolylines();
        const sortedPolylinesMap: Map<number, Polyline> = new Map<number, Polyline>();
        for(let index = 0; index < deletedPolylines.length; index++) {
            let polyline = deletedPolylines[index];
            {
                sortedPolylinesMap.set(homePolylines.indexOf(polyline), polyline);
            }
        }
        const sortedPolylines: Array<[number, Polyline]> = [];
        sortedPolylinesMap.forEach((polyline, index) => { sortedPolylines.push([index, polyline]); });
        sortedPolylines.sort((entry1, entry2) => entry1[0] - entry2[0]);
        const polylines: Polyline[] = sortedPolylines.map((entry) => entry[1]);
        const polylinesIndices: number[] = sortedPolylines.map((entry) => entry[0]);
        const polylinesLevels: Level[] = polylines.map((polyline) => polyline.getLevel());
        const deletedLabels: Array<Label> = Home.getLabelsSubList(deletedItems);
        const labels: Label[] = /* toArray */deletedLabels.slice(0);
        const labelsLevels: Level[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(labels.length);
        for(let i: number = 0; i < labels.length; i++) {{
            labelsLevels[i] = labels[i].getLevel();
        };}
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.ItemsDeletionUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, basePlanLocked, allLevelsSelection, /* toArray */deletedItems.slice(0), joinedDeletedWalls, rooms, roomsIndices, roomsLevels, dimensionLines, dimensionLinesLevels, polylines, polylinesIndices, polylinesLevels, labels, labelsLevels));
    }

    /**
     * Deletes <code>items</code> from home.
     * @param {*[]} items
     * @private
     */
    doDeleteItems(items: Array<Selectable>) {
        let basePlanLocked: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
        for(let index = 0; index < items.length; index++) {
            let item = items[index];
            {
                if (item != null && item instanceof <any>Wall){
                    this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteWall(<Wall><any>item);
                } else if (item != null && item instanceof <any>DimensionLine){
                    this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteDimensionLine(<DimensionLine><any>item);
                } else if (item != null && item instanceof <any>Room){
                    this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteRoom(<Room><any>item);
                } else if (item != null && item instanceof <any>Polyline){
                    this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deletePolyline(<Polyline><any>item);
                } else if (item != null && item instanceof <any>Label){
                    this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteLabel(<Label><any>item);
                } else if (item != null && item instanceof <any>HomePieceOfFurniture){
                    this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deletePieceOfFurniture(<HomePieceOfFurniture><any>item);
                }
                basePlanLocked = !this.isItemPartOfBasePlan(item) && basePlanLocked;
            }
        }
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setAllLevelsSelection(false);
    }

    /**
     * Moves and shows selected items in plan component of (<code>dx</code>,
     * <code>dy</code>) units and record it as undoable operation.
     * @param {number} dx
     * @param {number} dy
     * @private
     */
    moveAndShowSelectedItems(dx: number, dy: number) {
        dx = Math.fround(dx);
        dy = Math.fround(dy);
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        const movedItems: Array<Selectable> = <any>([]);
        for(let index = 0; index < selectedItems.length; index++) {
            let item = selectedItems[index];
            {
                if (this.isItemMovable(item)){
                    /* add */(movedItems.push(item)>0);
                }
            }
        }
        if (!/* isEmpty */(movedItems.length == 0)){
            this.moveItems(movedItems, dx, dy);
            this.selectAndShowItems$java_util_List$boolean(movedItems, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection());
            if (/* size */(<number>movedItems.length) !== 1 || !(/* get */movedItems[0] != null && /* get */movedItems[0] instanceof <any>Camera)){
                this.postItemsMove(movedItems, selectedItems, dx, dy);
            }
        }
    }

    /**
     * Moves <code>items</code> of (<code>dx</code>, <code>dy</code>) units.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items
     * @param {number} dx
     * @param {number} dy
     */
    public moveItems(items: Array<any>, dx: number, dy: number) {
        dx = Math.fround(dx);
        dy = Math.fround(dy);
        for(let index = 0; index < items.length; index++) {
            let item = items[index];
            {
                if (item != null && item instanceof <any>Wall){
                    const wall: Wall = <Wall><any>item;
                    wall.removePropertyChangeListener(this.wallChangeListener);
                    PlanController.moveWallStartPoint(wall, wall.getXStart() + dx, wall.getYStart() + dy, !/* contains */(items.indexOf(<any>(wall.getWallAtStart())) >= 0));
                    PlanController.moveWallEndPoint(wall, wall.getXEnd() + dx, wall.getYEnd() + dy, !/* contains */(items.indexOf(<any>(wall.getWallAtEnd())) >= 0));
                    this.resetAreaCache();
                    wall.addPropertyChangeListener(this.wallChangeListener);
                } else {
                    let boundToWall: boolean = false;
                    if (item != null && item instanceof <any>HomeDoorOrWindow){
                        boundToWall = (<HomeDoorOrWindow><any>item).isBoundToWall();
                    }
                    item.move(dx, dy);
                    if (boundToWall){
                        const itemArea: java.awt.geom.Area = new java.awt.geom.Area(this.getPath$float_A_A(item.getPoints()));
                        itemArea.intersect(this.getWallsArea(true));
                        (<HomeDoorOrWindow><any>item).setBoundToWall(!itemArea.isEmpty());
                    }
                }
            }
        }
    }

    /**
     * Moves <code>wall</code> start point to (<code>xStart</code>, <code>yStart</code>)
     * and the wall point joined to its start point if <code>moveWallAtStart</code> is true.
     * @param {Wall} wall
     * @param {number} xStart
     * @param {number} yStart
     * @param {boolean} moveWallAtStart
     * @private
     */
    static moveWallStartPoint(wall: Wall, xStart: number, yStart: number, moveWallAtStart: boolean) {
        xStart = Math.fround(xStart);
        yStart = Math.fround(yStart);
        const oldXStart: number = wall.getXStart();
        const oldYStart: number = wall.getYStart();
        wall.setXStart(xStart);
        wall.setYStart(yStart);
        const wallAtStart: Wall = wall.getWallAtStart();
        if (wallAtStart != null && moveWallAtStart){
            if (wallAtStart.getWallAtStart() === wall && (wallAtStart.getWallAtEnd() !== wall || (wallAtStart.getXStart() === oldXStart && wallAtStart.getYStart() === oldYStart))){
                wallAtStart.setXStart(xStart);
                wallAtStart.setYStart(yStart);
            } else if (wallAtStart.getWallAtEnd() === wall && (wallAtStart.getWallAtStart() !== wall || (wallAtStart.getXEnd() === oldXStart && wallAtStart.getYEnd() === oldYStart))){
                wallAtStart.setXEnd(xStart);
                wallAtStart.setYEnd(yStart);
            }
        }
    }

    /**
     * Moves <code>wall</code> end point to (<code>xEnd</code>, <code>yEnd</code>)
     * and the wall point joined to its end if <code>moveWallAtEnd</code> is true.
     * @param {Wall} wall
     * @param {number} xEnd
     * @param {number} yEnd
     * @param {boolean} moveWallAtEnd
     * @private
     */
    static moveWallEndPoint(wall: Wall, xEnd: number, yEnd: number, moveWallAtEnd: boolean) {
        xEnd = Math.fround(xEnd);
        yEnd = Math.fround(yEnd);
        const oldXEnd: number = wall.getXEnd();
        const oldYEnd: number = wall.getYEnd();
        wall.setXEnd(xEnd);
        wall.setYEnd(yEnd);
        const wallAtEnd: Wall = wall.getWallAtEnd();
        if (wallAtEnd != null && moveWallAtEnd){
            if (wallAtEnd.getWallAtStart() === wall && (wallAtEnd.getWallAtEnd() !== wall || (wallAtEnd.getXStart() === oldXEnd && wallAtEnd.getYStart() === oldYEnd))){
                wallAtEnd.setXStart(xEnd);
                wallAtEnd.setYStart(yEnd);
            } else if (wallAtEnd.getWallAtEnd() === wall && (wallAtEnd.getWallAtStart() !== wall || (wallAtEnd.getXEnd() === oldXEnd && wallAtEnd.getYEnd() === oldYEnd))){
                wallAtEnd.setXEnd(xEnd);
                wallAtEnd.setYEnd(yEnd);
            }
        }
    }

    /**
     * Moves <code>wall</code> start point to (<code>x</code>, <code>y</code>)
     * if <code>editingStartPoint</code> is true or <code>wall</code> end point
     * to (<code>x</code>, <code>y</code>) if <code>editingStartPoint</code> is false.
     * @param {Wall} wall
     * @param {number} x
     * @param {number} y
     * @param {boolean} startPoint
     * @private
     */
    static moveWallPoint(wall: Wall, x: number, y: number, startPoint: boolean) {
        x = Math.fround(x);
        y = Math.fround(y);
        if (startPoint){
            PlanController.moveWallStartPoint(wall, x, y, true);
        } else {
            PlanController.moveWallEndPoint(wall, x, y, true);
        }
    }

    /**
     * Moves <code>room</code> point at the given index to (<code>x</code>, <code>y</code>).
     * @param {Room} room
     * @param {number} x
     * @param {number} y
     * @param {number} pointIndex
     * @private
     */
    static moveRoomPoint(room: Room, x: number, y: number, pointIndex: number) {
        x = Math.fround(x);
        y = Math.fround(y);
        room.setPoint(x, y, pointIndex);
    }

    /**
     * Moves <code>dimensionLine</code> start point to (<code>x</code>, <code>y</code>)
     * if <code>editingStartPoint</code> is true or <code>dimensionLine</code> end point
     * to (<code>x</code>, <code>y</code>) if <code>editingStartPoint</code> is false.
     * @param {DimensionLine} dimensionLine
     * @param {number} x
     * @param {number} y
     * @param {boolean} startPoint
     * @private
     */
    static moveDimensionLinePoint(dimensionLine: DimensionLine, x: number, y: number, startPoint: boolean) {
        x = Math.fround(x);
        y = Math.fround(y);
        if (startPoint){
            dimensionLine.setXStart(x);
            dimensionLine.setYStart(y);
        } else {
            dimensionLine.setXEnd(x);
            dimensionLine.setYEnd(y);
        }
    }

    /**
     * Swaps start and end points of the given dimension line.
     * @param {DimensionLine} dimensionLine
     * @private
     */
    static reverseDimensionLine(dimensionLine: DimensionLine) {
        const swappedX: number = dimensionLine.getXStart();
        const swappedY: number = dimensionLine.getYStart();
        dimensionLine.setXStart(dimensionLine.getXEnd());
        dimensionLine.setYStart(dimensionLine.getYEnd());
        dimensionLine.setXEnd(swappedX);
        dimensionLine.setYEnd(swappedY);
        dimensionLine.setOffset(-dimensionLine.getOffset());
    }

    selectAndShowItems$java_util_List(items: Array<any>) {
        this.selectAndShowItems$java_util_List$boolean(items, false);
    }

    public selectAndShowItems$java_util_List$boolean(items: Array<any>, allLevelsSelection: boolean) {
        this.selectItems$java_util_List$boolean(items, allLevelsSelection);
        this.selectLevelFromSelectedItems();
        this.getView().makeSelectionVisible();
    }

    /**
     * Selects <code>items</code> and make them visible at screen.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items
     * @param {boolean} allLevelsSelection
     * @private
     */
    public selectAndShowItems(items?: any, allLevelsSelection?: any) {
        if (((items != null && (items instanceof Array)) || items === null) && ((typeof allLevelsSelection === 'boolean') || allLevelsSelection === null)) {
            return <any>this.selectAndShowItems$java_util_List$boolean(items, allLevelsSelection);
        } else if (((items != null && (items instanceof Array)) || items === null) && allLevelsSelection === undefined) {
            return <any>this.selectAndShowItems$java_util_List(items);
        } else throw new Error('invalid overload');
    }

    selectItems$java_util_List(items: Array<any>) {
        this.selectItems$java_util_List$boolean(items, false);
    }

    public selectItems$java_util_List$boolean(items: Array<any>, allLevelsSelection: boolean) {
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.removeSelectionListener(this.selectionListener);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setSelectedItems(items);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addSelectionListener(this.selectionListener);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setAllLevelsSelection(allLevelsSelection);
    }

    /**
     * Selects <code>items</code>.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items
     * @param {boolean} allLevelsSelection
     * @private
     */
    public selectItems(items?: any, allLevelsSelection?: any) {
        if (((items != null && (items instanceof Array)) || items === null) && ((typeof allLevelsSelection === 'boolean') || allLevelsSelection === null)) {
            return <any>this.selectItems$java_util_List$boolean(items, allLevelsSelection);
        } else if (((items != null && (items instanceof Array)) || items === null) && allLevelsSelection === undefined) {
            return <any>this.selectItems$java_util_List(items);
        } else throw new Error('invalid overload');
    }

    /**
     * Selects the given <code>item</code>.
     * @param {Object} item
     */
    public selectItem(item: Selectable) {
        this.selectItems$java_util_List(/* asList */[item].slice(0));
    }

    /**
     * Toggles the selection of the given <code>item</code>.
     * @param {Object} item
     */
    public toggleItemSelection(item: Selectable) {
        const selectedItems: Array<Selectable> = <any>(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems().slice(0));
        if (/* contains */(selectedItems.indexOf(<any>(item)) >= 0)){
            /* remove */(a => { let index = a.indexOf(item); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(selectedItems);
        } else {
            /* add */(selectedItems.push(item)>0);
        }
        this.selectItems$java_util_List$boolean(selectedItems, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection());
    }

    /**
     * Deselects all walls in plan.
     * @private
     */
    deselectAll() {
        const emptyList: Array<Selectable> = /* emptyList */[];
        this.selectItems$java_util_List(emptyList);
    }

    /**
     * Adds <code>items</code> to home and post an undoable operation.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items
     */
    public addItems(items: Array<any>) {
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.beginUpdate();
        this.addFurniture$java_util_List(Home.getFurnitureSubList(items));
        this.addWalls(Home.getWallsSubList(items));
        this.addRooms(Home.getRoomsSubList(items));
        this.addPolylines(Home.getPolylinesSubList(items));
        this.addDimensionLines(Home.getDimensionLinesSubList(items));
        this.addLabels(Home.getLabelsSubList(items));
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setSelectedItems(items);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.ItemsAdditionEndUndoableEdit(this.__com_eteks_sweethome3d_viewcontroller_PlanController_home, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, /* toArray */items.slice(0)));
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.endUpdate();
    }

    public addFurniture(furniture?: any, furnitureLevels?: any, group?: any, beforePiece?: any) {
        if (((furniture != null && (furniture instanceof Array)) || furniture === null) && ((furnitureLevels != null && furnitureLevels instanceof <any>HomePieceOfFurniture) || furnitureLevels === null) && group === undefined && beforePiece === undefined) {
            return <any>super.addFurniture(furniture, furnitureLevels);
        } else if (((furniture != null && (furniture instanceof Array)) || furniture === null) && furnitureLevels === undefined && group === undefined && beforePiece === undefined) {
            return <any>this.addFurniture$java_util_List(furniture);
        } else throw new Error('invalid overload');
    }

    public addFurniture$java_util_List(furniture: Array<HomePieceOfFurniture>) {
        super.addFurniture(furniture);
        if (this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()){
            const wallsArea: java.awt.geom.Area = this.getWallsArea(false);
            for(let index = 0; index < furniture.length; index++) {
                let piece = furniture[index];
                {
                    if (piece != null && piece instanceof <any>HomeDoorOrWindow){
                        const piecePoints: number[][] = piece.getPoints();
                        const pieceAreaIntersection: java.awt.geom.Area = new java.awt.geom.Area(this.getPath$float_A_A(piecePoints));
                        pieceAreaIntersection.intersect(wallsArea);
                        if (!pieceAreaIntersection.isEmpty() && Math.fround(new Room(piecePoints).getArea() / this.getArea(pieceAreaIntersection)) > 0.999){
                            (<HomeDoorOrWindow>piece).setBoundToWall(true);
                        }
                    }
                }
            }
        }
    }

    /**
     * Adds <code>walls</code> to home and post an undoable new wall operation.
     * @param {Wall[]} walls
     */
    public addWalls(walls: Array<Wall>) {
        for(let index = 0; index < walls.length; index++) {
            let wall = walls[index];
            {
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addWall(wall);
            }
        }
        this.postCreateWalls(walls, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection());
    }

    /**
     * Posts an undoable new wall operation, about <code>newWalls</code>.
     * @param {Wall[]} newWalls
     * @param {*[]} oldSelectedItems
     * @param {boolean} oldBasePlanLocked
     * @param {boolean} oldAllLevelsSelection
     * @private
     */
    postCreateWalls(newWalls: Array<Wall>, oldSelectedItems: Array<Selectable>, oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean) {
        if (/* size */(<number>newWalls.length) > 0){
            let basePlanLocked: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
            if (basePlanLocked){
                for(let index = 0; index < newWalls.length; index++) {
                    let wall = newWalls[index];
                    {
                        basePlanLocked = !this.isItemPartOfBasePlan(wall) && basePlanLocked;
                    }
                }
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
            }
            const newBasePlanLocked: boolean = basePlanLocked;
            const joinedNewWalls: PlanController.JoinedWall[] = PlanController.JoinedWall.getJoinedWalls(newWalls);
            const oldSelection: Selectable[] = /* toArray */oldSelectedItems.slice(0);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.WallsCreationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldSelection, oldBasePlanLocked, oldAllLevelsSelection, joinedNewWalls, newBasePlanLocked));
        }
    }

    /**
     * Adds the walls in <code>joinedWalls</code> to plan component, joins
     * them to other walls if necessary.
     * @param {com.eteks.sweethome3d.viewcontroller.PlanController.JoinedWall[]} joinedWalls
     * @param {boolean} basePlanLocked
     * @private
     */
    doAddWalls(joinedWalls: PlanController.JoinedWall[], basePlanLocked: boolean) {
        for(let index = 0; index < joinedWalls.length; index++) {
            let joinedNewWall = joinedWalls[index];
            {
                const wall: Wall = joinedNewWall.getWall();
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addWall(wall);
                wall.setLevel(joinedNewWall.getLevel());
            }
        }
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
        for(let index = 0; index < joinedWalls.length; index++) {
            let joinedNewWall = joinedWalls[index];
            {
                const wall: Wall = joinedNewWall.getWall();
                const wallAtStart: Wall = joinedNewWall.getWallAtStart();
                if (wallAtStart != null){
                    wall.setWallAtStart(wallAtStart);
                    if (joinedNewWall.isJoinedAtEndOfWallAtStart()){
                        wallAtStart.setWallAtEnd(wall);
                    } else {
                        wallAtStart.setWallAtStart(wall);
                    }
                }
                const wallAtEnd: Wall = joinedNewWall.getWallAtEnd();
                if (wallAtEnd != null){
                    wall.setWallAtEnd(wallAtEnd);
                    if (joinedNewWall.isJoinedAtStartOfWallAtEnd()){
                        wallAtEnd.setWallAtStart(wall);
                    } else {
                        wallAtEnd.setWallAtEnd(wall);
                    }
                }
            }
        }
    }

    /**
     * Deletes walls referenced in <code>joinedDeletedWalls</code>.
     * @param {com.eteks.sweethome3d.viewcontroller.PlanController.JoinedWall[]} joinedDeletedWalls
     * @param {boolean} basePlanLocked
     * @private
     */
    doDeleteWalls(joinedDeletedWalls: PlanController.JoinedWall[], basePlanLocked: boolean) {
        for(let index = 0; index < joinedDeletedWalls.length; index++) {
            let joinedWall = joinedDeletedWalls[index];
            {
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteWall(joinedWall.getWall());
            }
        }
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
    }

    /**
     * Add <code>newRooms</code> to home and post an undoable new room line operation.
     * @param {Room[]} rooms
     */
    public addRooms(rooms: Array<Room>) {
        const newRooms: Room[] = /* toArray */rooms.slice(0);
        const roomsIndex: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>rooms.length));
        let endIndex: number = /* size */(<number>this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getRooms().length);
        for(let i: number = 0; i < roomsIndex.length; i++) {{
            roomsIndex[i] = endIndex++;
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addRoom(newRooms[i], roomsIndex[i]);
        };}
        this.postCreateRooms$com_eteks_sweethome3d_model_Room_A$int_A$java_util_List$boolean$boolean(newRooms, roomsIndex, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection());
    }

    public postCreateRooms$com_eteks_sweethome3d_model_Room_A$int_A$java_util_List$boolean$boolean(newRooms: Room[], roomsIndex: number[], oldSelectedItems: Array<Selectable>, oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean) {
        if (newRooms.length > 0){
            let basePlanLocked: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
            if (basePlanLocked){
                for(let index = 0; index < newRooms.length; index++) {
                    let room = newRooms[index];
                    {
                        basePlanLocked = !this.isItemPartOfBasePlan(room) && basePlanLocked;
                    }
                }
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
            }
            const newBasePlanLocked: boolean = basePlanLocked;
            const oldSelection: Selectable[] = /* toArray */oldSelectedItems.slice(0);
            const roomsLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.RoomsCreationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldSelection, oldBasePlanLocked, oldAllLevelsSelection, newRooms, roomsIndex, roomsLevel, newBasePlanLocked));
        }
    }

    /**
     * Posts an undoable new room operation, about <code>newRooms</code>.
     * @param {com.eteks.sweethome3d.model.Room[]} newRooms
     * @param {int[]} roomsIndex
     * @param {*[]} oldSelectedItems
     * @param {boolean} oldBasePlanLocked
     * @param {boolean} oldAllLevelsSelection
     * @private
     */
    public postCreateRooms(newRooms?: any, roomsIndex?: any, oldSelectedItems?: any, oldBasePlanLocked?: any, oldAllLevelsSelection?: any) {
        if (((newRooms != null && newRooms instanceof <any>Array && (newRooms.length == 0 || newRooms[0] == null ||(newRooms[0] != null && newRooms[0] instanceof <any>Room))) || newRooms === null) && ((roomsIndex != null && roomsIndex instanceof <any>Array && (roomsIndex.length == 0 || roomsIndex[0] == null ||(typeof roomsIndex[0] === 'number'))) || roomsIndex === null) && ((oldSelectedItems != null && (oldSelectedItems instanceof Array)) || oldSelectedItems === null) && ((typeof oldBasePlanLocked === 'boolean') || oldBasePlanLocked === null) && ((typeof oldAllLevelsSelection === 'boolean') || oldAllLevelsSelection === null)) {
            return <any>this.postCreateRooms$com_eteks_sweethome3d_model_Room_A$int_A$java_util_List$boolean$boolean(newRooms, roomsIndex, oldSelectedItems, oldBasePlanLocked, oldAllLevelsSelection);
        } else if (((newRooms != null && (newRooms instanceof Array)) || newRooms === null) && ((roomsIndex != null && (roomsIndex instanceof Array)) || roomsIndex === null) && ((typeof oldSelectedItems === 'boolean') || oldSelectedItems === null) && ((typeof oldBasePlanLocked === 'boolean') || oldBasePlanLocked === null) && oldAllLevelsSelection === undefined) {
            return <any>this.postCreateRooms$java_util_List$java_util_List$boolean$boolean(newRooms, roomsIndex, oldSelectedItems, oldBasePlanLocked);
        } else throw new Error('invalid overload');
    }

    postCreateRooms$java_util_List$java_util_List$boolean$boolean(rooms: Array<Room>, oldSelection: Array<Selectable>, basePlanLocked: boolean, allLevelsSelection: boolean) {
        const newRooms: Room[] = /* toArray */rooms.slice(0);
        const roomsIndex: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>rooms.length));
        const homeRooms: Array<Room> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getRooms();
        for(let i: number = 0; i < roomsIndex.length; i++) {{
            roomsIndex[i] = homeRooms.lastIndexOf(newRooms[i]);
        };}
        this.postCreateRooms$com_eteks_sweethome3d_model_Room_A$int_A$java_util_List$boolean$boolean(newRooms, roomsIndex, oldSelection, basePlanLocked, allLevelsSelection);
    }

    /**
     * Adds the <code>rooms</code> to plan component.
     * @param {com.eteks.sweethome3d.model.Room[]} rooms
     * @param {int[]} roomsIndices
     * @param {com.eteks.sweethome3d.model.Level[]} roomsLevels
     * @param {Level} uniqueRoomsLevel
     * @param {boolean} basePlanLocked
     * @private
     */
    doAddRooms(rooms: Room[], roomsIndices: number[], roomsLevels: Level[], uniqueRoomsLevel: Level, basePlanLocked: boolean) {
        for(let i: number = 0; i < roomsIndices.length; i++) {{
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addRoom(rooms[i], roomsIndices[i]);
            rooms[i].setLevel(roomsLevels != null ? roomsLevels[i] : uniqueRoomsLevel);
        };}
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
    }

    /**
     * Deletes <code>rooms</code>.
     * @param {com.eteks.sweethome3d.model.Room[]} rooms
     * @param {boolean} basePlanLocked
     * @private
     */
    doDeleteRooms(rooms: Room[], basePlanLocked: boolean) {
        for(let index = 0; index < rooms.length; index++) {
            let room = rooms[index];
            {
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteRoom(room);
            }
        }
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
    }

    /**
     * Add <code>dimensionLines</code> to home and post an undoable new dimension line operation.
     * @param {DimensionLine[]} dimensionLines
     */
    public addDimensionLines(dimensionLines: Array<DimensionLine>) {
        for(let index = 0; index < dimensionLines.length; index++) {
            let dimensionLine = dimensionLines[index];
            {
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addDimensionLine(dimensionLine);
            }
        }
        this.postCreateDimensionLines(dimensionLines, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection());
    }

    /**
     * Posts an undoable new dimension line operation, about <code>newDimensionLines</code>.
     * @param {DimensionLine[]} newDimensionLines
     * @param {*[]} oldSelectedItems
     * @param {boolean} oldBasePlanLocked
     * @param {boolean} oldAllLevelsSelection
     * @private
     */
    postCreateDimensionLines(newDimensionLines: Array<DimensionLine>, oldSelectedItems: Array<Selectable>, oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean) {
        if (/* size */(<number>newDimensionLines.length) > 0){
            let basePlanLocked: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
            if (basePlanLocked){
                for(let index = 0; index < newDimensionLines.length; index++) {
                    let dimensionLine = newDimensionLines[index];
                    {
                        basePlanLocked = !this.isItemPartOfBasePlan(dimensionLine) && basePlanLocked;
                    }
                }
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
            }
            const newBasePlanLocked: boolean = basePlanLocked;
            const dimensionLines: DimensionLine[] = /* toArray */newDimensionLines.slice(0);
            const oldSelection: Selectable[] = /* toArray */oldSelectedItems.slice(0);
            const dimensionLinesLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.DimensionLinesCreationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldSelection, oldBasePlanLocked, oldAllLevelsSelection, dimensionLines, dimensionLinesLevel, newBasePlanLocked));
        }
    }

    /**
     * Adds the dimension lines in <code>dimensionLines</code> to plan component.
     * @param {com.eteks.sweethome3d.model.DimensionLine[]} dimensionLines
     * @param {com.eteks.sweethome3d.model.Level[]} dimensionLinesLevels
     * @param {Level} uniqueDimensionLinesLevel
     * @param {boolean} basePlanLocked
     * @private
     */
    doAddDimensionLines(dimensionLines: DimensionLine[], dimensionLinesLevels: Level[], uniqueDimensionLinesLevel: Level, basePlanLocked: boolean) {
        for(let i: number = 0; i < dimensionLines.length; i++) {{
            const dimensionLine: DimensionLine = dimensionLines[i];
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addDimensionLine(dimensionLine);
            dimensionLine.setLevel(dimensionLinesLevels != null ? dimensionLinesLevels[i] : uniqueDimensionLinesLevel);
        };}
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
    }

    /**
     * Deletes dimension lines in <code>dimensionLines</code>.
     * @param {com.eteks.sweethome3d.model.DimensionLine[]} dimensionLines
     * @param {boolean} basePlanLocked
     * @private
     */
    doDeleteDimensionLines(dimensionLines: DimensionLine[], basePlanLocked: boolean) {
        for(let index = 0; index < dimensionLines.length; index++) {
            let dimensionLine = dimensionLines[index];
            {
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteDimensionLine(dimensionLine);
            }
        }
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
    }

    /**
     * Adds <code>polylines</code> to home and posts an undoable new polyline line operation.
     * @param {Polyline[]} polylines
     */
    public addPolylines(polylines: Array<Polyline>) {
        const newPolylines: Polyline[] = /* toArray */polylines.slice(0);
        const polylinesIndex: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>polylines.length));
        let endIndex: number = /* size */(<number>this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getPolylines().length);
        for(let i: number = 0; i < polylinesIndex.length; i++) {{
            polylinesIndex[i] = endIndex++;
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addPolyline(newPolylines[i], polylinesIndex[i]);
        };}
        this.postCreatePolylines$com_eteks_sweethome3d_model_Polyline_A$int_A$java_util_List$boolean$boolean(newPolylines, polylinesIndex, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection());
    }

    public postCreatePolylines$com_eteks_sweethome3d_model_Polyline_A$int_A$java_util_List$boolean$boolean(newPolylines: Polyline[], polylinesIndex: number[], oldSelectedItems: Array<Selectable>, oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean) {
        if (newPolylines.length > 0){
            let basePlanLocked: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
            if (basePlanLocked){
                for(let index = 0; index < newPolylines.length; index++) {
                    let polyline = newPolylines[index];
                    {
                        basePlanLocked = !this.isItemPartOfBasePlan(polyline) && basePlanLocked;
                    }
                }
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
            }
            const newBasePlanLocked: boolean = basePlanLocked;
            const oldSelection: Selectable[] = /* toArray */oldSelectedItems.slice(0);
            const polylinesLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.PolylinesCreationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldSelection, oldBasePlanLocked, oldAllLevelsSelection, newPolylines, polylinesIndex, polylinesLevel, newBasePlanLocked));
        }
    }

    /**
     * Posts an undoable new polyline operation about <code>newPolylines</code>.
     * @param {com.eteks.sweethome3d.model.Polyline[]} newPolylines
     * @param {int[]} polylinesIndex
     * @param {*[]} oldSelectedItems
     * @param {boolean} oldBasePlanLocked
     * @param {boolean} oldAllLevelsSelection
     * @private
     */
    public postCreatePolylines(newPolylines?: any, polylinesIndex?: any, oldSelectedItems?: any, oldBasePlanLocked?: any, oldAllLevelsSelection?: any) {
        if (((newPolylines != null && newPolylines instanceof <any>Array && (newPolylines.length == 0 || newPolylines[0] == null ||(newPolylines[0] != null && newPolylines[0] instanceof <any>Polyline))) || newPolylines === null) && ((polylinesIndex != null && polylinesIndex instanceof <any>Array && (polylinesIndex.length == 0 || polylinesIndex[0] == null ||(typeof polylinesIndex[0] === 'number'))) || polylinesIndex === null) && ((oldSelectedItems != null && (oldSelectedItems instanceof Array)) || oldSelectedItems === null) && ((typeof oldBasePlanLocked === 'boolean') || oldBasePlanLocked === null) && ((typeof oldAllLevelsSelection === 'boolean') || oldAllLevelsSelection === null)) {
            return <any>this.postCreatePolylines$com_eteks_sweethome3d_model_Polyline_A$int_A$java_util_List$boolean$boolean(newPolylines, polylinesIndex, oldSelectedItems, oldBasePlanLocked, oldAllLevelsSelection);
        } else if (((newPolylines != null && (newPolylines instanceof Array)) || newPolylines === null) && ((polylinesIndex != null && (polylinesIndex instanceof Array)) || polylinesIndex === null) && ((typeof oldSelectedItems === 'boolean') || oldSelectedItems === null) && ((typeof oldBasePlanLocked === 'boolean') || oldBasePlanLocked === null) && oldAllLevelsSelection === undefined) {
            return <any>this.postCreatePolylines$java_util_List$java_util_List$boolean$boolean(newPolylines, polylinesIndex, oldSelectedItems, oldBasePlanLocked);
        } else throw new Error('invalid overload');
    }

    postCreatePolylines$java_util_List$java_util_List$boolean$boolean(polylines: Array<Polyline>, oldSelection: Array<Selectable>, basePlanLocked: boolean, allLevelsSelection: boolean) {
        const newPolylines: Polyline[] = /* toArray */polylines.slice(0);
        const polylinesIndex: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>polylines.length));
        const homePolylines: Array<Polyline> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getPolylines();
        for(let i: number = 0; i < polylinesIndex.length; i++) {{
            polylinesIndex[i] = homePolylines.lastIndexOf(newPolylines[i]);
        };}
        this.postCreatePolylines$com_eteks_sweethome3d_model_Polyline_A$int_A$java_util_List$boolean$boolean(newPolylines, polylinesIndex, oldSelection, basePlanLocked, allLevelsSelection);
    }

    /**
     * Adds the <code>polylines</code> to plan component.
     * @param {com.eteks.sweethome3d.model.Polyline[]} polylines
     * @param {int[]} polylinesIndex
     * @param {com.eteks.sweethome3d.model.Level[]} polylinesLevels
     * @param {Level} uniqueDimensionLinesLevel
     * @param {boolean} basePlanLocked
     * @private
     */
    doAddPolylines(polylines: Polyline[], polylinesIndex: number[], polylinesLevels: Level[], uniqueDimensionLinesLevel: Level, basePlanLocked: boolean) {
        for(let i: number = 0; i < polylinesIndex.length; i++) {{
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addPolyline(polylines[i], polylinesIndex[i]);
            polylines[i].setLevel(polylinesLevels != null ? polylinesLevels[i] : uniqueDimensionLinesLevel);
        };}
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
    }

    /**
     * Deletes <code>polylines</code>.
     * @param {com.eteks.sweethome3d.model.Polyline[]} polylines
     * @param {boolean} basePlanLocked
     * @private
     */
    doDeletePolylines(polylines: Polyline[], basePlanLocked: boolean) {
        for(let index = 0; index < polylines.length; index++) {
            let polyline = polylines[index];
            {
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deletePolyline(polyline);
            }
        }
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
    }

    /**
     * Add <code>labels</code> to home and post an undoable new label operation.
     * @param {Label[]} labels
     */
    public addLabels(labels: Array<Label>) {
        for(let index = 0; index < labels.length; index++) {
            let label = labels[index];
            {
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addLabel(label);
            }
        }
        this.postCreateLabels(labels, this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked(), this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection());
    }

    /**
     * Posts an undoable new label operation, about <code>newLabels</code>.
     * @param {Label[]} newLabels
     * @param {*[]} oldSelectedItems
     * @param {boolean} oldBasePlanLocked
     * @param {boolean} oldAllLevelsSelection
     * @private
     */
    postCreateLabels(newLabels: Array<Label>, oldSelectedItems: Array<Selectable>, oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean) {
        if (/* size */(<number>newLabels.length) > 0){
            let basePlanLocked: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
            if (basePlanLocked){
                for(let index = 0; index < newLabels.length; index++) {
                    let label = newLabels[index];
                    {
                        basePlanLocked = !this.isItemPartOfBasePlan(label) && basePlanLocked;
                    }
                }
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
            }
            const newBasePlanLocked: boolean = basePlanLocked;
            const labels: Label[] = /* toArray */newLabels.slice(0);
            const oldSelection: Selectable[] = /* toArray */oldSelectedItems.slice(0);
            const labelsLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.LabelsCreationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldSelection, oldBasePlanLocked, oldAllLevelsSelection, labels, labelsLevel, newBasePlanLocked));
        }
    }

    /**
     * Adds the labels in <code>labels</code> to plan component.
     * @param {com.eteks.sweethome3d.model.Label[]} labels
     * @param {com.eteks.sweethome3d.model.Level[]} labelsLevels
     * @param {Level} uniqueLabelLevel
     * @param {boolean} basePlanLocked
     * @private
     */
    doAddLabels(labels: Label[], labelsLevels: Level[], uniqueLabelLevel: Level, basePlanLocked: boolean) {
        for(let i: number = 0; i < labels.length; i++) {{
            const label: Label = labels[i];
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addLabel(label);
            label.setLevel(labelsLevels != null ? labelsLevels[i] : uniqueLabelLevel);
        };}
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
    }

    /**
     * Deletes labels in <code>labels</code>.
     * @param {com.eteks.sweethome3d.model.Label[]} labels
     * @param {boolean} basePlanLocked
     * @private
     */
    doDeleteLabels(labels: Label[], basePlanLocked: boolean) {
        for(let index = 0; index < labels.length; index++) {
            let label = labels[index];
            {
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteLabel(label);
            }
        }
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setBasePlanLocked(basePlanLocked);
    }

    /**
     * Posts an undoable operation about <code>label</code> angle change.
     * @param {Label} label
     * @param {number} oldAngle
     * @private
     */
    postLabelRotation(label: Label, oldAngle: number) {
        oldAngle = Math.fround(oldAngle);
        const newAngle: number = label.getAngle();
        if (newAngle !== oldAngle){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.LabelRotationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldAngle, label, newAngle));
        }
    }

    /**
     * Post to undo support an elevation change on <code>label</code>.
     * @param {Label} label
     * @param {number} oldElevation
     * @private
     */
    postLabelElevation(label: Label, oldElevation: number) {
        oldElevation = Math.fround(oldElevation);
        const newElevation: number = label.getElevation();
        if (newElevation !== oldElevation){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.LabelElevationModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldElevation, label, newElevation));
        }
    }

    /**
     * Posts an undoable operation of a (<code>dx</code>, <code>dy</code>) move
     * of <code>movedItems</code>.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} movedItems
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} oldSelectedItems
     * @param {number} dx
     * @param {number} dy
     * @private
     */
    postItemsMove(movedItems: Array<any>, oldSelectedItems: Array<any>, dx: number, dy: number) {
        dx = Math.fround(dx);
        dy = Math.fround(dy);
        if (dx !== 0 || dy !== 0){
            const itemsArray: Selectable[] = /* toArray */movedItems.slice(0);
            const allLevelsSelection: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection();
            const oldSelection: Selectable[] = /* toArray */oldSelectedItems.slice(0);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.ItemsMovingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldSelection, allLevelsSelection, itemsArray, dx, dy));
        }
    }

    /**
     * Moves <code>movedItems</code> of (<code>dx</code>, <code>dy</code>) pixels,
     * selects them and make them visible.
     * @param {com.eteks.sweethome3d.model.Selectable[]} movedItems
     * @param {com.eteks.sweethome3d.model.Selectable[]} selectedItems
     * @param {number} dx
     * @param {number} dy
     * @param {boolean} allLevelsSelection
     * @private
     */
    doMoveAndShowItems(movedItems: Selectable[], selectedItems: Selectable[], dx: number, dy: number, allLevelsSelection: boolean) {
        dx = Math.fround(dx);
        dy = Math.fround(dy);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.setAllLevelsSelection(allLevelsSelection);
        this.moveItems(/* asList */movedItems.slice(0), dx, dy);
        this.selectAndShowItems$java_util_List$boolean(/* asList */selectedItems.slice(0), allLevelsSelection);
    }

    /**
     * Posts an undoable operation of a (<code>dx</code>, <code>dy</code>) move
     * of the given <code>piece</code>.
     * @param {HomePieceOfFurniture} piece
     * @param {number} dx
     * @param {number} dy
     * @param {number} oldAngle
     * @param {number} oldDepth
     * @param {number} oldElevation
     * @param {boolean} oldDoorOrWindowBoundToWall
     * @private
     */
    postPieceOfFurnitureMove(piece: HomePieceOfFurniture, dx: number, dy: number, oldAngle: number, oldDepth: number, oldElevation: number, oldDoorOrWindowBoundToWall: boolean) {
        dx = Math.fround(dx);
        dy = Math.fround(dy);
        oldAngle = Math.fround(oldAngle);
        oldDepth = Math.fround(oldDepth);
        oldElevation = Math.fround(oldElevation);
        const newAngle: number = piece.getAngle();
        const newDepth: number = piece.getDepth();
        const newElevation: number = piece.getElevation();
        if (dx !== 0 || dy !== 0 || newAngle !== oldAngle || newDepth !== oldDepth || newElevation !== oldElevation){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.PieceOfFurnitureMovingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldAngle, oldDepth, oldElevation, oldDoorOrWindowBoundToWall, piece, dx, dy, newAngle, newDepth, newElevation));
        }
    }

    /**
     * Posts an undoable operation about duplication <code>items</code>.
     * @param {*[]} items
     * @param {*[]} oldSelection
     * @private
     */
    postItemsDuplication(items: Array<Selectable>, oldSelection: Array<Selectable>) {
        const basePlanLocked: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
        const allLevelsSelection: boolean = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection();
        const furniture: Array<HomePieceOfFurniture> = Home.getFurnitureSubList(items);
        for(let index = 0; index < furniture.length; index++) {
            let piece = furniture[index];
            {
                this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deletePieceOfFurniture(piece);
            }
        }
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.beginUpdate();
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.DuplicationStartUndoableEdit(this, /* toArray */oldSelection.slice(0), allLevelsSelection));
        this.addFurniture$java_util_List(furniture);
        const emptyList: Array<Selectable> = /* emptyList */[];
        this.postCreateWalls(Home.getWallsSubList(items), emptyList, basePlanLocked, allLevelsSelection);
        this.postCreateRooms$java_util_List$java_util_List$boolean$boolean(Home.getRoomsSubList(items), emptyList, basePlanLocked, allLevelsSelection);
        this.postCreatePolylines$java_util_List$java_util_List$boolean$boolean(Home.getPolylinesSubList(items), emptyList, basePlanLocked, allLevelsSelection);
        this.postCreateDimensionLines(Home.getDimensionLinesSubList(items), emptyList, basePlanLocked, allLevelsSelection);
        this.postCreateLabels(Home.getLabelsSubList(items), emptyList, basePlanLocked, allLevelsSelection);
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.DuplicationEndUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, /* toArray */items.slice(0)));
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.endUpdate();
        this.selectItems$java_util_List(items);
    }

    /**
     * Posts an undoable operation about <code>wall</code> resizing.
     * @param {Wall} wall
     * @param {number} oldX
     * @param {number} oldY
     * @param {boolean} startPoint
     * @private
     */
    postWallResize(wall: Wall, oldX: number, oldY: number, startPoint: boolean) {
        oldX = Math.fround(oldX);
        oldY = Math.fround(oldY);
        let newX: number;
        let newY: number;
        if (startPoint){
            newX = wall.getXStart();
            newY = wall.getYStart();
        } else {
            newX = wall.getXEnd();
            newY = wall.getYEnd();
        }
        if (newX !== oldX || newY !== oldY){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.WallResizingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldX, oldY, wall, startPoint, newX, newY));
        }
    }

    /**
     * Posts an undoable operation about <code>wall</code> arc extent change.
     * @param {Wall} wall
     * @param {number} oldArcExtent
     * @private
     */
    postWallArcExtent(wall: Wall, oldArcExtent: number) {
        const newArcExtent: number = wall.getArcExtent();
        if (oldArcExtent != null) {
            oldArcExtent = Math.fround(oldArcExtent);
        }
        if (newArcExtent == null ? oldArcExtent != null : !Object.is(newArcExtent, oldArcExtent)){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.WallArcExtentModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldArcExtent, wall, newArcExtent));
        }
    }

    /**
     * Posts an undoable operation about <code>room</code> resizing.
     * @param {Room} room
     * @param {number} oldX
     * @param {number} oldY
     * @param {number} pointIndex
     * @private
     */
    postRoomResize(room: Room, oldX: number, oldY: number, pointIndex: number) {
        oldX = Math.fround(oldX);
        oldY = Math.fround(oldY);
        const roomPoint: number[] = room.getPoints()[pointIndex];
        const newX: number = roomPoint[0];
        const newY: number = roomPoint[1];
        if (newX !== oldX || newY !== oldY){
            const undoableEdit: javax.swing.undo.UndoableEdit = new PlanController.RoomResizingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldX, oldY, room, pointIndex, newX, newY);
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(undoableEdit);
        }
    }

    /**
     * Posts an undoable operation about <code>room</code> name offset change.
     * @param {Room} room
     * @param {number} oldNameXOffset
     * @param {number} oldNameYOffset
     * @private
     */
    postRoomNameOffset(room: Room, oldNameXOffset: number, oldNameYOffset: number) {
        oldNameXOffset = Math.fround(oldNameXOffset);
        oldNameYOffset = Math.fround(oldNameYOffset);
        const newNameXOffset: number = room.getNameXOffset();
        const newNameYOffset: number = room.getNameYOffset();
        if (newNameXOffset !== oldNameXOffset || newNameYOffset !== oldNameYOffset){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.RoomNameOffsetModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldNameXOffset, oldNameYOffset, room, newNameXOffset, newNameYOffset));
        }
    }

    /**
     * Posts an undoable operation about <code>room</code> name angle change.
     * @param {Room} room
     * @param {number} oldNameAngle
     * @private
     */
    postRoomNameRotation(room: Room, oldNameAngle: number) {
        oldNameAngle = Math.fround(oldNameAngle);
        const newNameAngle: number = room.getNameAngle();
        if (newNameAngle !== oldNameAngle){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.RoomNameRotationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldNameAngle, room, newNameAngle));
        }
    }

    /**
     * Posts an undoable operation about <code>room</code> area offset change.
     * @param {Room} room
     * @param {number} oldAreaXOffset
     * @param {number} oldAreaYOffset
     * @private
     */
    postRoomAreaOffset(room: Room, oldAreaXOffset: number, oldAreaYOffset: number) {
        oldAreaXOffset = Math.fround(oldAreaXOffset);
        oldAreaYOffset = Math.fround(oldAreaYOffset);
        const newAreaXOffset: number = room.getAreaXOffset();
        const newAreaYOffset: number = room.getAreaYOffset();
        if (newAreaXOffset !== oldAreaXOffset || newAreaYOffset !== oldAreaYOffset){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.RoomAreaOffsetModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldAreaXOffset, oldAreaYOffset, room, newAreaXOffset, newAreaYOffset));
        }
    }

    /**
     * Posts an undoable operation about <code>room</code> area angle change.
     * @param {Room} room
     * @param {number} oldAreaAngle
     * @private
     */
    postRoomAreaRotation(room: Room, oldAreaAngle: number) {
        oldAreaAngle = Math.fround(oldAreaAngle);
        const newAreaAngle: number = room.getAreaAngle();
        if (newAreaAngle !== oldAreaAngle){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.RoomAreaRotationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldAreaAngle, room, newAreaAngle));
        }
    }

    /**
     * Post to undo support an angle change on <code>piece</code>.
     * @param {HomePieceOfFurniture} piece
     * @param {number} oldAngle
     * @param {boolean} oldDoorOrWindowBoundToWall
     * @private
     */
    postPieceOfFurnitureRotation(piece: HomePieceOfFurniture, oldAngle: number, oldDoorOrWindowBoundToWall: boolean) {
        oldAngle = Math.fround(oldAngle);
        const newAngle: number = piece.getAngle();
        if (newAngle !== oldAngle){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.PieceOfFurnitureRotationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldAngle, oldDoorOrWindowBoundToWall, piece, newAngle));
        }
    }

    /**
     * Post to undo support a pitch change on <code>piece</code>.
     * @param {HomePieceOfFurniture} piece
     * @param {number} oldPitch
     * @param {number} oldWidthInPlan
     * @param {number} oldDepthInPlan
     * @param {number} oldHeightInPlan
     * @private
     */
    postPieceOfFurniturePitchRotation(piece: HomePieceOfFurniture, oldPitch: number, oldWidthInPlan: number, oldDepthInPlan: number, oldHeightInPlan: number) {
        oldPitch = Math.fround(oldPitch);
        oldWidthInPlan = Math.fround(oldWidthInPlan);
        oldDepthInPlan = Math.fround(oldDepthInPlan);
        oldHeightInPlan = Math.fround(oldHeightInPlan);
        const newPitch: number = piece.getPitch();
        if (newPitch !== oldPitch){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.PieceOfFurniturePitchRotationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldPitch, oldWidthInPlan, oldDepthInPlan, oldHeightInPlan, piece, newPitch, piece.getWidthInPlan(), piece.getDepthInPlan(), piece.getHeightInPlan()));
        }
    }

    /**
     * Sets the pitch angle on the given piece without computing new size in plan.
     * @param {HomePieceOfFurniture} piece
     * @param {number} pitch
     * @param {number} widthInPlan
     * @param {number} depthInPlan
     * @param {number} heightInPlan
     * @private
     */
    setPieceOfFurniturePitch(piece: HomePieceOfFurniture, pitch: number, widthInPlan: number, depthInPlan: number, heightInPlan: number) {
        pitch = Math.fround(pitch);
        widthInPlan = Math.fround(widthInPlan);
        depthInPlan = Math.fround(depthInPlan);
        heightInPlan = Math.fround(heightInPlan);
        piece.removePropertyChangeListener(this.furnitureSizeChangeListener);
        piece.setPitch(pitch);
        piece.setWidthInPlan(widthInPlan);
        piece.setDepthInPlan(depthInPlan);
        piece.setHeightInPlan(heightInPlan);
        piece.addPropertyChangeListener(this.furnitureSizeChangeListener);
    }

    /**
     * Post to undo support a roll change on <code>piece</code>.
     * @param {HomePieceOfFurniture} piece
     * @param {number} oldRoll
     * @param {number} oldWidthInPlan
     * @param {number} oldDepthInPlan
     * @param {number} oldHeightInPlan
     * @private
     */
    postPieceOfFurnitureRollRotation(piece: HomePieceOfFurniture, oldRoll: number, oldWidthInPlan: number, oldDepthInPlan: number, oldHeightInPlan: number) {
        oldRoll = Math.fround(oldRoll);
        oldWidthInPlan = Math.fround(oldWidthInPlan);
        oldDepthInPlan = Math.fround(oldDepthInPlan);
        oldHeightInPlan = Math.fround(oldHeightInPlan);
        const newRoll: number = piece.getRoll();
        if (newRoll !== oldRoll){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.PieceOfFurnitureRollRotationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldRoll, oldWidthInPlan, oldDepthInPlan, oldHeightInPlan, piece, newRoll, piece.getWidthInPlan(), piece.getDepthInPlan(), piece.getHeightInPlan()));
        }
    }

    /**
     * Sets the roll angle on the given piece without computing new size in plan.
     * @param {HomePieceOfFurniture} piece
     * @param {number} roll
     * @param {number} widthInPlan
     * @param {number} depthInPlan
     * @param {number} heightInPlan
     * @private
     */
    setPieceOfFurnitureRoll(piece: HomePieceOfFurniture, roll: number, widthInPlan: number, depthInPlan: number, heightInPlan: number) {
        roll = Math.fround(roll);
        widthInPlan = Math.fround(widthInPlan);
        depthInPlan = Math.fround(depthInPlan);
        heightInPlan = Math.fround(heightInPlan);
        piece.removePropertyChangeListener(this.furnitureSizeChangeListener);
        piece.setRoll(roll);
        piece.setWidthInPlan(widthInPlan);
        piece.setDepthInPlan(depthInPlan);
        piece.setHeightInPlan(heightInPlan);
        piece.addPropertyChangeListener(this.furnitureSizeChangeListener);
    }

    /**
     * Post to undo support an elevation change on <code>piece</code>.
     * @param {HomePieceOfFurniture} piece
     * @param {number} oldElevation
     * @private
     */
    postPieceOfFurnitureElevation(piece: HomePieceOfFurniture, oldElevation: number) {
        oldElevation = Math.fround(oldElevation);
        const newElevation: number = piece.getElevation();
        if (newElevation !== oldElevation){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.PieceOfFurnitureElevationModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldElevation, piece, newElevation));
        }
    }

    /**
     * Post to undo support a height change on <code>piece</code>.
     * @param {PlanController.ResizedPieceOfFurniture} resizedPiece
     * @private
     */
    postPieceOfFurnitureHeightResize(resizedPiece: PlanController.ResizedPieceOfFurniture) {
        if (resizedPiece.getPieceOfFurniture().getHeight() !== resizedPiece.getHeight()){
            this.postPieceOfFurnitureResize(resizedPiece, "undoPieceOfFurnitureHeightResizeName");
        }
    }

    /**
     * Post to undo support a width and depth change on <code>piece</code>.
     * @param {PlanController.ResizedPieceOfFurniture} resizedPiece
     * @private
     */
    postPieceOfFurnitureWidthAndDepthResize(resizedPiece: PlanController.ResizedPieceOfFurniture) {
        const piece: HomePieceOfFurniture = resizedPiece.getPieceOfFurniture();
        if (piece.getWidth() !== resizedPiece.getWidth() || piece.getDepth() !== resizedPiece.getDepth()){
            this.postPieceOfFurnitureResize(resizedPiece, "undoPieceOfFurnitureWidthAndDepthResizeName");
        }
    }

    /**
     * Post to undo support a size change on <code>piece</code>.
     * @param {PlanController.ResizedPieceOfFurniture} resizedPiece
     * @param {string} presentationNameKey
     * @private
     */
    postPieceOfFurnitureResize(resizedPiece: PlanController.ResizedPieceOfFurniture, presentationNameKey: string) {
        const piece: HomePieceOfFurniture = resizedPiece.getPieceOfFurniture();
        const doorOrWindowBoundToWall: boolean = (piece != null && piece instanceof <any>HomeDoorOrWindow) && (<HomeDoorOrWindow>piece).isBoundToWall();
        this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.PieceOfFurnitureResizingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, presentationNameKey, doorOrWindowBoundToWall, resizedPiece, piece.getX(), piece.getY(), piece.getWidth(), piece.getDepth(), piece.getHeight()));
    }

    /**
     * Sets the size of the given piece of furniture.
     * @param {PlanController.ResizedPieceOfFurniture} resizedPiece
     * @param {number} width
     * @param {number} depth
     * @param {number} height
     * @private
     */
    setPieceOfFurnitureSize(resizedPiece: PlanController.ResizedPieceOfFurniture, width: number, depth: number, height: number) {
        width = Math.fround(width);
        depth = Math.fround(depth);
        height = Math.fround(height);
        const piece: HomePieceOfFurniture = resizedPiece.getPieceOfFurniture();
        piece.removePropertyChangeListener(this.furnitureSizeChangeListener);
        if (piece != null && piece instanceof <any>HomeFurnitureGroup){
            {
                let array = (<HomeFurnitureGroup>piece).getAllFurniture();
                for(let index = 0; index < array.length; index++) {
                    let childPiece = array[index];
                    {
                        childPiece.removePropertyChangeListener(this.furnitureSizeChangeListener);
                    }
                }
            }
        }
        PlanController.ResizedPieceOfFurniture.setPieceOfFurnitureSize(piece, width, depth, height);
        piece.addPropertyChangeListener(this.furnitureSizeChangeListener);
        if (piece != null && piece instanceof <any>HomeFurnitureGroup){
            {
                let array = (<HomeFurnitureGroup>piece).getAllFurniture();
                for(let index = 0; index < array.length; index++) {
                    let childPiece = array[index];
                    {
                        childPiece.addPropertyChangeListener(this.furnitureSizeChangeListener);
                    }
                }
            }
        }
    }

    /**
     * Resets the size of the given piece of furniture.
     * @param {PlanController.ResizedPieceOfFurniture} resizedPiece
     * @private
     */
    resetPieceOfFurnitureSize(resizedPiece: PlanController.ResizedPieceOfFurniture) {
        const piece: HomePieceOfFurniture = resizedPiece.getPieceOfFurniture();
        piece.removePropertyChangeListener(this.furnitureSizeChangeListener);
        if (piece != null && piece instanceof <any>HomeFurnitureGroup){
            {
                let array = (<HomeFurnitureGroup>piece).getAllFurniture();
                for(let index = 0; index < array.length; index++) {
                    let childPiece = array[index];
                    {
                        childPiece.removePropertyChangeListener(this.furnitureSizeChangeListener);
                    }
                }
            }
        }
        resizedPiece.reset();
        piece.addPropertyChangeListener(this.furnitureSizeChangeListener);
        if (piece != null && piece instanceof <any>HomeFurnitureGroup){
            {
                let array = (<HomeFurnitureGroup>piece).getAllFurniture();
                for(let index = 0; index < array.length; index++) {
                    let childPiece = array[index];
                    {
                        childPiece.addPropertyChangeListener(this.furnitureSizeChangeListener);
                    }
                }
            }
        }
    }

    /**
     * Post to undo support a power modification on <code>light</code>.
     * @param {HomeLight} light
     * @param {number} oldPower
     * @private
     */
    postLightPowerModification(light: HomeLight, oldPower: number) {
        oldPower = Math.fround(oldPower);
        const newPower: number = light.getPower();
        if (newPower !== oldPower){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.LightPowerModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldPower, light, newPower));
        }
    }

    /**
     * Posts an undoable operation about <code>piece</code> name offset change.
     * @param {HomePieceOfFurniture} piece
     * @param {number} oldNameXOffset
     * @param {number} oldNameYOffset
     * @private
     */
    postPieceOfFurnitureNameOffset(piece: HomePieceOfFurniture, oldNameXOffset: number, oldNameYOffset: number) {
        oldNameXOffset = Math.fround(oldNameXOffset);
        oldNameYOffset = Math.fround(oldNameYOffset);
        const newNameXOffset: number = piece.getNameXOffset();
        const newNameYOffset: number = piece.getNameYOffset();
        if (newNameXOffset !== oldNameXOffset || newNameYOffset !== oldNameYOffset){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.PieceOfFurnitureNameOffsetModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldNameXOffset, oldNameYOffset, piece, newNameXOffset, newNameYOffset));
        }
    }

    /**
     * Posts an undoable operation about <code>piece</code> name angle change.
     * @param {HomePieceOfFurniture} piece
     * @param {number} oldNameAngle
     * @private
     */
    postPieceOfFurnitureNameRotation(piece: HomePieceOfFurniture, oldNameAngle: number) {
        oldNameAngle = Math.fround(oldNameAngle);
        const newNameAngle: number = piece.getNameAngle();
        if (newNameAngle !== oldNameAngle){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.PieceOfFurnitureNameRotationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldNameAngle, piece, newNameAngle));
        }
    }

    /**
     * Posts an undoable operation about <code>dimensionLine</code> resizing.
     * @param {DimensionLine} dimensionLine
     * @param {number} oldX
     * @param {number} oldY
     * @param {boolean} startPoint
     * @param {boolean} reversed
     * @private
     */
    postDimensionLineResize(dimensionLine: DimensionLine, oldX: number, oldY: number, startPoint: boolean, reversed: boolean) {
        oldX = Math.fround(oldX);
        oldY = Math.fround(oldY);
        let newX: number;
        let newY: number;
        if (startPoint){
            newX = dimensionLine.getXStart();
            newY = dimensionLine.getYStart();
        } else {
            newX = dimensionLine.getXEnd();
            newY = dimensionLine.getYEnd();
        }
        if (newX !== oldX || newY !== oldY || reversed){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.DimensionLineResizingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldX, oldY, dimensionLine, newX, newY, startPoint, reversed));
        }
    }

    /**
     * Posts an undoable operation about <code>dimensionLine</code> offset change.
     * @param {DimensionLine} dimensionLine
     * @param {number} oldOffset
     * @private
     */
    postDimensionLineOffset(dimensionLine: DimensionLine, oldOffset: number) {
        oldOffset = Math.fround(oldOffset);
        const newOffset: number = dimensionLine.getOffset();
        if (newOffset !== oldOffset){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.DimensionLineOffsetModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldOffset, dimensionLine, newOffset));
        }
    }

    /**
     * Post to undo support a pitch angle change on <code>dimensionLine</code>.
     * @param {DimensionLine} dimensionLine
     * @param {number} oldPitch
     * @private
     */
    postDimensionLinePitchRotation(dimensionLine: DimensionLine, oldPitch: number) {
        oldPitch = Math.fround(oldPitch);
        const newPitch: number = dimensionLine.getPitch();
        if (newPitch !== oldPitch){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.DimensionLinePitchRotationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldPitch, dimensionLine, newPitch));
        }
    }

    /**
     * Posts an undoable operation about <code>dimensionLine</code> height change.
     * @param {DimensionLine} dimensionLine
     * @param {number} oldHeight
     * @private
     */
    postDimensionLineHeight(dimensionLine: DimensionLine, oldHeight: number) {
        oldHeight = Math.fround(oldHeight);
        const newHeight: number = Math.fround(dimensionLine.getElevationEnd() - dimensionLine.getElevationStart());
        if (newHeight !== oldHeight){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.DimensionLineHeightResizingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldHeight, dimensionLine, newHeight));
        }
    }

    /**
     * Post to undo support an elevation change on <code>dimensionLine</code>.
     * @param {DimensionLine} dimensionLine
     * @param {number} oldElevation
     * @private
     */
    postDimensionLineElevation(dimensionLine: DimensionLine, oldElevation: number) {
        oldElevation = Math.fround(oldElevation);
        const newElevation: number = dimensionLine.getElevationStart();
        if (newElevation !== oldElevation){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.DimensionLineElevationModificationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldElevation, dimensionLine, newElevation));
        }
    }

    /**
     * Posts an undoable operation about <code>polyline</code> resizing.
     * @param {Polyline} polyline
     * @param {number} oldX
     * @param {number} oldY
     * @param {number} pointIndex
     * @private
     */
    postPolylineResize(polyline: Polyline, oldX: number, oldY: number, pointIndex: number) {
        oldX = Math.fround(oldX);
        oldY = Math.fround(oldY);
        const polylinePoint: number[] = polyline.getPoints()[pointIndex];
        const newX: number = polylinePoint[0];
        const newY: number = polylinePoint[1];
        if (newX !== oldX || newY !== oldY){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.PolylineResizingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldX, oldY, polyline, pointIndex, newX, newY));
        }
    }

    /**
     * Post to undo support a north direction change on <code>compass</code>.
     * @param {Compass} compass
     * @param {number} oldNorthDirection
     * @private
     */
    postCompassRotation(compass: Compass, oldNorthDirection: number) {
        oldNorthDirection = Math.fround(oldNorthDirection);
        const newNorthDirection: number = compass.getNorthDirection();
        if (newNorthDirection !== oldNorthDirection){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.CompassRotationUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldNorthDirection, compass, newNorthDirection));
        }
    }

    /**
     * Post to undo support a size change on <code>compass</code>.
     * @param {Compass} compass
     * @param {number} oldDiameter
     * @private
     */
    postCompassResize(compass: Compass, oldDiameter: number) {
        oldDiameter = Math.fround(oldDiameter);
        const newDiameter: number = compass.getDiameter();
        if (newDiameter !== oldDiameter){
            this.__com_eteks_sweethome3d_viewcontroller_PlanController_undoSupport.postEdit(new PlanController.CompassResizingUndoableEdit(this, this.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences, oldDiameter, compass, newDiameter));
        }
    }

    /**
     * Returns the points of a general path which contains only one path.
     * @param {java.awt.geom.GeneralPath} path
     * @param {boolean} removeAlignedPoints
     * @return {float[][]}
     * @private
     */
    getPathPoints(path: java.awt.geom.GeneralPath, removeAlignedPoints: boolean): number[][] {
        const pathPoints: Array<number[]> = <any>([]);
        let previousPathPoint: number[] = null;
        for(const it: java.awt.geom.PathIterator = path.getPathIterator(null); !it.isDone(); it.next()) {{
            const pathPoint: number[] = [0, 0];
            if (it.currentSegment(pathPoint) !== java.awt.geom.PathIterator.SEG_CLOSE && (previousPathPoint == null || !/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(<any>a1[i] != <any>a2[i]) return false; } return true; })(pathPoint, previousPathPoint))){
                let replacePoint: boolean = false;
                if (removeAlignedPoints && /* size */(<number>pathPoints.length) > 1){
                    const lastLineStartPoint: number[] = /* get */pathPoints[/* size */(<number>pathPoints.length) - 2];
                    const lastLineEndPoint: number[] = previousPathPoint;
                    replacePoint = java.awt.geom.Line2D.ptLineDistSq(lastLineStartPoint[0], lastLineStartPoint[1], lastLineEndPoint[0], lastLineEndPoint[1], pathPoint[0], pathPoint[1]) < 1.0E-4;
                }
                if (replacePoint){
                    /* set */(pathPoints[/* size */(<number>pathPoints.length) - 1] = pathPoint);
                } else {
                    /* add */(pathPoints.push(pathPoint)>0);
                }
                previousPathPoint = pathPoint;
            }
        };}
        if (/* size */(<number>pathPoints.length) > 1 && /* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(<any>a1[i] != <any>a2[i]) return false; } return true; })(/* get */pathPoints[0], /* get */pathPoints[/* size */(<number>pathPoints.length) - 1])){
            /* remove */pathPoints.splice(/* size */(<number>pathPoints.length) - 1, 1)[0];
        }
        return /* toArray */pathPoints.slice(0);
    }

    /**
     * Returns the list of closed paths that may define rooms from
     * the current set of home walls.
     * @return {java.awt.geom.GeneralPath[]}
     * @private
     */
    getRoomPathsFromWalls(): Array<java.awt.geom.GeneralPath> {
        if (this.roomPathsCache == null){
            const wallsArea: java.awt.geom.Area = this.getWallsArea(false);
            const roomPaths: Array<java.awt.geom.GeneralPath> = this.getAreaPaths(wallsArea);
            const insideWallsArea: java.awt.geom.Area = new java.awt.geom.Area(wallsArea);
            for(let index = 0; index < roomPaths.length; index++) {
                let roomPath = roomPaths[index];
                {
                    insideWallsArea.add(new java.awt.geom.Area(roomPath));
                }
            }
            this.roomPathsCache = roomPaths;
            this.insideWallsAreaCache = insideWallsArea;
        }
        return this.roomPathsCache;
    }

    /**
     * Returns the paths described by the given <code>area</code>.
     * @param {java.awt.geom.Area} area
     * @return {java.awt.geom.GeneralPath[]}
     * @private
     */
    getAreaPaths(area: java.awt.geom.Area): Array<java.awt.geom.GeneralPath> {
        const roomPaths: Array<java.awt.geom.GeneralPath> = <any>([]);
        let roomPath: java.awt.geom.GeneralPath = null;
        let previousRoomPoint: number[] = null;
        for(const it: java.awt.geom.PathIterator = area.getPathIterator(null, 0.5); !it.isDone(); it.next()) {{
            const roomPoint: number[] = [0, 0];
            const segment: number = it.currentSegment(roomPoint);
            roomPoint[0] = Math.fround(roomPoint[0]);
            roomPoint[1] = Math.fround(roomPoint[1]);
            switch((segment)) {
            case java.awt.geom.PathIterator.SEG_MOVETO:
                roomPath = new java.awt.geom.GeneralPath();
                roomPath.moveTo(roomPoint[0], roomPoint[1]);
                previousRoomPoint = roomPoint;
                break;
            case java.awt.geom.PathIterator.SEG_LINETO:
                if ((roomPoint[0] !== previousRoomPoint[0] || roomPoint[1] !== previousRoomPoint[1]) && java.awt.geom.Point2D.distanceSq(roomPoint[0], roomPoint[1], previousRoomPoint[0], previousRoomPoint[1]) > 1.0E-10){
                    roomPath.lineTo(roomPoint[0], roomPoint[1]);
                    previousRoomPoint = roomPoint;
                }
                break;
            case java.awt.geom.PathIterator.SEG_CLOSE:
                roomPath.closePath();
                /* add */(roomPaths.push(roomPath)>0);
                break;
            }
        };}
        return roomPaths;
    }

    /**
     * Returns the area that includes walls and inside walls area.
     * @return {java.awt.geom.Area}
     * @private
     */
    getInsideWallsArea(): java.awt.geom.Area {
        if (this.insideWallsAreaCache == null){
            this.getRoomPathsFromWalls();
        }
        return this.insideWallsAreaCache;
    }

    /**
     * Returns the area covered by walls.
     * @param {boolean} includeBaseboards
     * @return {java.awt.geom.Area}
     * @private
     */
    getWallsArea(includeBaseboards: boolean): java.awt.geom.Area {
        if (!includeBaseboards && this.wallsAreaCache == null || includeBaseboards && this.wallsIncludingBaseboardsAreaCache == null){
            const wallsArea: java.awt.geom.Area = new java.awt.geom.Area();
            const selectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
            {
                let array = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getWalls();
                for(let index = 0; index < array.length; index++) {
                    let wall = array[index];
                    {
                        if (wall.isAtLevel(selectedLevel)){
                            wallsArea.add(new java.awt.geom.Area(this.getPath$float_A_A(wall.getPoints(includeBaseboards))));
                        }
                    }
                }
            }
            if (includeBaseboards){
                this.wallsIncludingBaseboardsAreaCache = wallsArea;
            } else {
                this.wallsAreaCache = wallsArea;
            }
        }
        return includeBaseboards ? this.wallsIncludingBaseboardsAreaCache : this.wallsAreaCache;
    }

    public getPath$float_A_A(points: number[][]): java.awt.geom.GeneralPath {
        const path: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
        // Java's points [0][0] of an empty array throws an ArrayIndexOutOfBoundsException (defect 520)
        path.moveTo(points[Objects.checkArrayIndex(0, points.length)][0], points[0][1]);
        for(let i: number = 1; i < points.length; i++) {{
            path.lineTo(points[i][0], points[i][1]);
        };}
        path.closePath();
        return path;
    }

    /**
     * Returns the shape matching the coordinates in <code>points</code> array.
     * @param {float[][]} points
     * @return {java.awt.geom.GeneralPath}
     * @private
     */
    public getPath(points?: any): java.awt.geom.GeneralPath {
        if (((points != null && points instanceof <any>Array && (points.length == 0 || points[0] == null ||points[0] instanceof Array)) || points === null)) {
            return <any>this.getPath$float_A_A(points);
        } else if (((points != null && points instanceof <any>java.awt.geom.Area) || points === null)) {
            return <any>this.getPath$java_awt_geom_Area(points);
        } else throw new Error('invalid overload');
    }

    getPath$java_awt_geom_Area(area: java.awt.geom.Area): java.awt.geom.GeneralPath {
        const path: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
        const point: number[] = [0, 0];
        for(const it: java.awt.geom.PathIterator = area.getPathIterator(null, 0.5); !it.isDone(); it.next()) {{
            const segment: number = it.currentSegment(point);
            point[0] = Math.fround(point[0]);
            point[1] = Math.fround(point[1]);
            switch((segment)) {
            case java.awt.geom.PathIterator.SEG_MOVETO:
                path.moveTo(point[0], point[1]);
                break;
            case java.awt.geom.PathIterator.SEG_LINETO:
                path.lineTo(point[0], point[1]);
                break;
            }
        };}
        return path;
    }

    /**
     * Selects the level of the first elevatable item in the current selection
     * if no selected item is visible at the selected level.
     * @private
     */
    selectLevelFromSelectedItems() {
        const selectedLevel: Level = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel();
        const selectedItems: Array<Selectable> = this.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
        for(let index = 0; index < selectedItems.length; index++) {
            let item = selectedItems[index];
            {
                if ((item != null && (item.constructor != null && item.constructor["__interfaces"] != null && item.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Elevatable") >= 0)) && (<Elevatable><any>item).isAtLevel(selectedLevel)){
                    return;
                }
            }
        }
        for(let index = 0; index < selectedItems.length; index++) {
            let item = selectedItems[index];
            {
                if (item != null && (item.constructor != null && item.constructor["__interfaces"] != null && item.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Elevatable") >= 0)){
                    this.setSelectedLevel((<Elevatable><any>item).getLevel());
                    break;
                }
            }
        }
    }
}
PlanController["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController";
PlanController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace PlanController {

    /**
     * Selectable modes in controller.
     * @class
     */
    export class Mode {
        public static SELECTION: PlanController.Mode; public static SELECTION_$LI$(): PlanController.Mode { if (Mode.SELECTION == null) { Mode.SELECTION = new PlanController.Mode("SELECTION"); }  return Mode.SELECTION; }

        public static PANNING: PlanController.Mode; public static PANNING_$LI$(): PlanController.Mode { if (Mode.PANNING == null) { Mode.PANNING = new PlanController.Mode("PANNING"); }  return Mode.PANNING; }

        public static WALL_CREATION: PlanController.Mode; public static WALL_CREATION_$LI$(): PlanController.Mode { if (Mode.WALL_CREATION == null) { Mode.WALL_CREATION = new PlanController.Mode("WALL_CREATION"); }  return Mode.WALL_CREATION; }

        public static ROOM_CREATION: PlanController.Mode; public static ROOM_CREATION_$LI$(): PlanController.Mode { if (Mode.ROOM_CREATION == null) { Mode.ROOM_CREATION = new PlanController.Mode("ROOM_CREATION"); }  return Mode.ROOM_CREATION; }

        public static POLYLINE_CREATION: PlanController.Mode; public static POLYLINE_CREATION_$LI$(): PlanController.Mode { if (Mode.POLYLINE_CREATION == null) { Mode.POLYLINE_CREATION = new PlanController.Mode("POLYLINE_CREATION"); }  return Mode.POLYLINE_CREATION; }

        public static DIMENSION_LINE_CREATION: PlanController.Mode; public static DIMENSION_LINE_CREATION_$LI$(): PlanController.Mode { if (Mode.DIMENSION_LINE_CREATION == null) { Mode.DIMENSION_LINE_CREATION = new PlanController.Mode("DIMENSION_LINE_CREATION"); }  return Mode.DIMENSION_LINE_CREATION; }

        public static LABEL_CREATION: PlanController.Mode; public static LABEL_CREATION_$LI$(): PlanController.Mode { if (Mode.LABEL_CREATION == null) { Mode.LABEL_CREATION = new PlanController.Mode("LABEL_CREATION"); }  return Mode.LABEL_CREATION; }

        __name: string;

        constructor(name: string) {
            if (this.__name === undefined) { this.__name = null; }
            this.__name = name;
        }

        public name(): string {
            return this.__name;
        }

        /**
         * 
         * @return {string}
         */
        public toString(): string {
            return this.__name;
        }
    }
    Mode["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.Mode";


    /**
     * Undoable edit for plan locking.
     * @param {PlanController} controller
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} allLevelsSelection
     * @param {com.eteks.sweethome3d.model.Selectable[]} newSelectedItems
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class LockingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        home: Home;

        oldSelection: Selectable[];

        allLevelsSelection: boolean;

        newSelectedItems: Selectable[];

        public constructor(controller: PlanController, home: Home, preferences: any, oldSelection: Selectable[], allLevelsSelection: boolean, newSelectedItems: Selectable[]) {
            super(preferences, PlanController, "undoLockBasePlan");
            if (this.controller === undefined) { this.controller = null; }
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            if (this.newSelectedItems === undefined) { this.newSelectedItems = null; }
            this.controller = controller;
            this.home = home;
            this.oldSelection = oldSelection;
            this.allLevelsSelection = allLevelsSelection;
            this.newSelectedItems = newSelectedItems;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.home.setBasePlanLocked(false);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.oldSelection.slice(0), this.allLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setBasePlanLocked(true);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.newSelectedItems.slice(0), this.allLevelsSelection);
        }
    }
    LockingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.LockingUndoableEdit";
    LockingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for plan unlocking.
     * @param {PlanController} controller
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} selectedItems
     * @param {boolean} allLevelsSelection
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class UnlockingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        home: Home;

        selectedItems: Selectable[];

        allLevelsSelection: boolean;

        public constructor(controller: PlanController, home: Home, preferences: any, selectedItems: Selectable[], allLevelsSelection: boolean) {
            super(preferences, PlanController, "undoUnlockBasePlan");
            if (this.controller === undefined) { this.controller = null; }
            if (this.home === undefined) { this.home = null; }
            if (this.selectedItems === undefined) { this.selectedItems = null; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            this.controller = controller;
            this.home = home;
            this.selectedItems = selectedItems;
            this.allLevelsSelection = allLevelsSelection;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.home.setBasePlanLocked(true);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.selectedItems.slice(0), this.allLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setBasePlanLocked(false);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.selectedItems.slice(0), false);
        }
    }
    UnlockingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.UnlockingUndoableEdit";
    UnlockingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for flipped items.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {boolean} allLevelsSelection
     * @param {com.eteks.sweethome3d.model.Selectable[]} items
     * @param {float[][]} itemTextBaseOffsets
     * @param {boolean} horizontalFlip
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class FlippingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        allLevelsSelection: boolean;

        items: Selectable[];

        itemTextBaseOffsets: number[][];

        horizontalFlip: boolean;

        public constructor(controller: PlanController, preferences: any, allLevelsSelection: boolean, items: Selectable[], itemTextBaseOffsets: number[][], horizontalFlip: boolean) {
            super(preferences, PlanController, "undoFlipName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            if (this.items === undefined) { this.items = null; }
            if (this.itemTextBaseOffsets === undefined) { this.itemTextBaseOffsets = null; }
            if (this.horizontalFlip === undefined) { this.horizontalFlip = false; }
            this.controller = controller;
            this.allLevelsSelection = allLevelsSelection;
            this.items = items;
            this.itemTextBaseOffsets = itemTextBaseOffsets;
            this.horizontalFlip = horizontalFlip;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.doFlipItems(this.items, this.itemTextBaseOffsets, this.horizontalFlip);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.items.slice(0), this.allLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.doFlipItems(this.items, this.itemTextBaseOffsets, this.horizontalFlip);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.items.slice(0), this.allLevelsSelection);
        }
    }
    FlippingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.FlippingUndoableEdit";
    FlippingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for joining walls.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} allLevelsSelection
     * @param {com.eteks.sweethome3d.viewcontroller.PlanController.JoinedWall[]} joinedWalls
     * @param {float[]} joinPoint
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class WallsJoiningUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        allLevelsSelection: boolean;

        joinedWalls: PlanController.JoinedWall[];

        joinPoint: number[];

        public constructor(controller: PlanController, preferences: any, oldSelection: Selectable[], allLevelsSelection: boolean, joinedWalls: PlanController.JoinedWall[], joinPoint: number[]) {
            super(preferences, PlanController, "undoJoinWallsName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            if (this.joinedWalls === undefined) { this.joinedWalls = null; }
            if (this.joinPoint === undefined) { this.joinPoint = null; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.allLevelsSelection = allLevelsSelection;
            this.joinedWalls = joinedWalls;
            this.joinPoint = joinPoint;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            for(let index = 0; index < this.joinedWalls.length; index++) {
                let joinedWall = this.joinedWalls[index];
                {
                    const wall: Wall = joinedWall.getWall();
                    wall.setWallAtStart(joinedWall.getWallAtStart());
                    if (joinedWall.getWallAtStart() != null){
                        if (joinedWall.isJoinedAtEndOfWallAtStart()){
                            joinedWall.getWallAtStart().setWallAtEnd(wall);
                        } else {
                            joinedWall.getWallAtStart().setWallAtStart(wall);
                        }
                    }
                    wall.setWallAtEnd(joinedWall.getWallAtEnd());
                    if (joinedWall.getWallAtEnd() != null){
                        if (joinedWall.isJoinedAtStartOfWallAtEnd()){
                            joinedWall.getWallAtEnd().setWallAtStart(wall);
                        } else {
                            joinedWall.getWallAtEnd().setWallAtEnd(wall);
                        }
                    }
                    wall.setXStart(joinedWall.getXStart());
                    wall.setYStart(joinedWall.getYStart());
                    wall.setXEnd(joinedWall.getXEnd());
                    wall.setYEnd(joinedWall.getYEnd());
                }
            }
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.oldSelection.slice(0), this.allLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.doJoinWalls(this.joinedWalls, this.joinPoint);
        }
    }
    WallsJoiningUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.WallsJoiningUndoableEdit";
    WallsJoiningUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for reversing walls direction.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} allLevelsSelection
     * @param {com.eteks.sweethome3d.model.Wall[]} walls
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class WallsDirectionReversingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        allLevelsSelection: boolean;

        walls: Wall[];

        public constructor(controller: PlanController, preferences: any, oldSelection: Selectable[], allLevelsSelection: boolean, walls: Wall[]) {
            super(preferences, PlanController, "undoReverseWallsDirectionName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            if (this.walls === undefined) { this.walls = null; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.allLevelsSelection = allLevelsSelection;
            this.walls = walls;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.doReverseWallsDirection(this.walls);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.oldSelection.slice(0), this.allLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.doReverseWallsDirection(this.walls);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.walls.slice(0), false);
        }
    }
    WallsDirectionReversingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.WallsDirectionReversingUndoableEdit";
    WallsDirectionReversingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for splitting wall.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} oldBasePlanLocked
     * @param {boolean} oldAllLevelsSelection
     * @param {PlanController.JoinedWall} splitJoinedWall
     * @param {PlanController.JoinedWall} firstJoinedWall
     * @param {PlanController.JoinedWall} secondJoinedWall
     * @param {boolean} newBasePlanLocked
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class WallSplittingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        oldBasePlanLocked: boolean;

        oldAllLevelsSelection: boolean;

        splitJoinedWall: PlanController.JoinedWall;

        firstJoinedWall: PlanController.JoinedWall;

        secondJoinedWall: PlanController.JoinedWall;

        newBasePlanLocked: boolean;

        public constructor(controller: PlanController, preferences: any, oldSelection: Selectable[], oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean, splitJoinedWall: PlanController.JoinedWall, firstJoinedWall: PlanController.JoinedWall, secondJoinedWall: PlanController.JoinedWall, newBasePlanLocked: boolean) {
            super(preferences, PlanController, "undoSplitWallName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldAllLevelsSelection === undefined) { this.oldAllLevelsSelection = false; }
            if (this.splitJoinedWall === undefined) { this.splitJoinedWall = null; }
            if (this.firstJoinedWall === undefined) { this.firstJoinedWall = null; }
            if (this.secondJoinedWall === undefined) { this.secondJoinedWall = null; }
            if (this.newBasePlanLocked === undefined) { this.newBasePlanLocked = false; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.oldAllLevelsSelection = oldAllLevelsSelection;
            this.splitJoinedWall = splitJoinedWall;
            this.firstJoinedWall = firstJoinedWall;
            this.secondJoinedWall = secondJoinedWall;
            this.newBasePlanLocked = newBasePlanLocked;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.doDeleteWalls([this.firstJoinedWall, this.secondJoinedWall], this.oldBasePlanLocked);
            this.controller.doAddWalls([this.splitJoinedWall], this.oldBasePlanLocked);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.oldSelection.slice(0), this.oldAllLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.doDeleteWalls([this.splitJoinedWall], this.newBasePlanLocked);
            this.controller.doAddWalls([this.firstJoinedWall, this.secondJoinedWall], this.newBasePlanLocked);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */[this.firstJoinedWall.getWall()].slice(0), false);
        }
    }
    WallSplittingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.WallSplittingUndoableEdit";
    WallSplittingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for text style modification.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} allLevelsSelection
     * @param {com.eteks.sweethome3d.model.TextStyle[]} oldStyles
     * @param {com.eteks.sweethome3d.model.Selectable[]} items
     * @param {com.eteks.sweethome3d.model.TextStyle[]} styles
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class TextStyleModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        allLevelsSelection: boolean;

        oldStyles: TextStyle[];

        items: Selectable[];

        styles: TextStyle[];

        public constructor(controller: PlanController, preferences: any, oldSelection: Selectable[], allLevelsSelection: boolean, oldStyles: TextStyle[], items: Selectable[], styles: TextStyle[]) {
            super(preferences, PlanController, "undoModifyTextStyleName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            if (this.oldStyles === undefined) { this.oldStyles = null; }
            if (this.items === undefined) { this.items = null; }
            if (this.styles === undefined) { this.styles = null; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.allLevelsSelection = allLevelsSelection;
            this.oldStyles = oldStyles;
            this.items = items;
            this.styles = styles;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            PlanController.doModifyTextStyle(this.items, this.oldStyles);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.oldSelection.slice(0), this.allLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            PlanController.doModifyTextStyle(this.items, this.styles);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.oldSelection.slice(0), this.allLevelsSelection);
        }
    }
    TextStyleModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.TextStyleModificationUndoableEdit";
    TextStyleModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for level addition.
     * @param {PlanController} controller
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} allLevelsSelection
     * @param {Level} oldSelectedLevel
     * @param {Level} level0
     * @param {BackgroundImage} homeBackgroundImage
     * @param {Level} newLevel
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class LevelAdditionUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        home: Home;

        oldSelection: Selectable[];

        allLevelsSelection: boolean;

        oldSelectedLevel: Level;

        level0: Level;

        homeBackgroundImage: BackgroundImage;

        newLevel: Level;

        public constructor(controller: PlanController, home: Home, preferences: any, oldSelection: Selectable[], allLevelsSelection: boolean, oldSelectedLevel: Level, level0: Level, homeBackgroundImage: BackgroundImage, newLevel: Level) {
            super(preferences, PlanController, "undoAddLevel");
            if (this.controller === undefined) { this.controller = null; }
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            if (this.oldSelectedLevel === undefined) { this.oldSelectedLevel = null; }
            if (this.level0 === undefined) { this.level0 = null; }
            if (this.homeBackgroundImage === undefined) { this.homeBackgroundImage = null; }
            if (this.newLevel === undefined) { this.newLevel = null; }
            this.controller = controller;
            this.home = home;
            this.oldSelection = oldSelection;
            this.allLevelsSelection = allLevelsSelection;
            this.oldSelectedLevel = oldSelectedLevel;
            this.level0 = level0;
            this.homeBackgroundImage = homeBackgroundImage;
            this.newLevel = newLevel;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.setSelectedLevel(this.oldSelectedLevel);
            this.home.deleteLevel(this.newLevel);
            if (this.level0 != null){
                this.home.setBackgroundImage(this.homeBackgroundImage);
                this.controller.moveHomeItemsToLevel(this.oldSelectedLevel);
                this.home.deleteLevel(this.level0);
            }
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.oldSelection.slice(0), this.allLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            if (this.level0 != null){
                this.home.addLevel(this.level0);
                this.controller.moveHomeItemsToLevel(this.level0);
                this.level0.setBackgroundImage(this.homeBackgroundImage);
                this.home.setBackgroundImage(null);
            }
            this.home.addLevel(this.newLevel);
            this.controller.setSelectedLevel(this.newLevel);
        }
    }
    LevelAdditionUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.LevelAdditionUndoableEdit";
    LevelAdditionUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for level viewability modification.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {Level} selectedLevel
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class LevelViewabilityModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        selectedLevel: Level;

        public constructor(controller: PlanController, preferences: any, selectedLevel: Level) {
            super(preferences, PlanController, "undoModifyLevelViewabilityName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.selectedLevel === undefined) { this.selectedLevel = null; }
            this.controller = controller;
            this.selectedLevel = selectedLevel;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.setSelectedLevel(this.selectedLevel);
            this.selectedLevel.setViewable(!this.selectedLevel.isViewable());
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.setSelectedLevel(this.selectedLevel);
            this.selectedLevel.setViewable(!this.selectedLevel.isViewable());
        }
    }
    LevelViewabilityModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.LevelViewabilityModificationUndoableEdit";
    LevelViewabilityModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for the viewability modification of multiple levels.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {Level} selectedLevel
     * @param {boolean} selectedLevelViewable
     * @param {com.eteks.sweethome3d.model.Level[]} viewableLevels
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class LevelsViewabilityModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        selectedLevel: Level;

        selectedLevelViewable: boolean;

        viewableLevels: Level[];

        public constructor(controller: PlanController, preferences: any, selectedLevel: Level, selectedLevelViewable: boolean, viewableLevels: Level[]) {
            super(preferences, PlanController, "undoModifyLevelViewabilityName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.selectedLevel === undefined) { this.selectedLevel = null; }
            if (this.selectedLevelViewable === undefined) { this.selectedLevelViewable = false; }
            if (this.viewableLevels === undefined) { this.viewableLevels = null; }
            this.controller = controller;
            this.selectedLevel = selectedLevel;
            this.selectedLevelViewable = selectedLevelViewable;
            this.viewableLevels = viewableLevels;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.setSelectedLevel(this.selectedLevel);
            PlanController.setLevelsViewability(this.viewableLevels, true);
            this.selectedLevel.setViewable(this.selectedLevelViewable);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.setSelectedLevel(this.selectedLevel);
            PlanController.setLevelsViewability(this.viewableLevels, false);
            this.selectedLevel.setViewable(true);
        }
    }
    LevelsViewabilityModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.LevelsViewabilityModificationUndoableEdit";
    LevelsViewabilityModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for the viewability modification of all levels.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {Level} selectedLevel
     * @param {com.eteks.sweethome3d.model.Level[]} unviewableLevels
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class AllLevelsViewabilityModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        selectedLevel: Level;

        unviewableLevels: Level[];

        public constructor(controller: PlanController, preferences: any, selectedLevel: Level, unviewableLevels: Level[]) {
            super(preferences, PlanController, "undoModifyLevelViewabilityName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.selectedLevel === undefined) { this.selectedLevel = null; }
            if (this.unviewableLevels === undefined) { this.unviewableLevels = null; }
            this.controller = controller;
            this.selectedLevel = selectedLevel;
            this.unviewableLevels = unviewableLevels;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.setSelectedLevel(this.selectedLevel);
            PlanController.setLevelsViewability(this.unviewableLevels, false);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.setSelectedLevel(this.selectedLevel);
            PlanController.setLevelsViewability(this.unviewableLevels, true);
        }
    }
    AllLevelsViewabilityModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.AllLevelsViewabilityModificationUndoableEdit";
    AllLevelsViewabilityModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for the level deletion.
     * @param {PlanController} controller
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {Level} oldSelectedLevel
     * @param {Level} remainingLevel
     * @param {number} remainingLevelElevation
     * @param {boolean} remainingLevelViewable
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class LevelDeletionUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        home: Home;

        oldSelectedLevel: Level;

        remainingLevel: Level;

        remainingLevelElevation: number;

        remainingLevelViewable: boolean;

        public constructor(controller: PlanController, home: Home, preferences: any, oldSelectedLevel: Level, remainingLevel: Level, remainingLevelElevation: number, remainingLevelViewable: boolean) {
            super(preferences, PlanController, "undoDeleteSelectedLevel");
            if (this.controller === undefined) { this.controller = null; }
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelectedLevel === undefined) { this.oldSelectedLevel = null; }
            if (this.remainingLevel === undefined) { this.remainingLevel = null; }
            if (this.remainingLevelElevation === undefined) { this.remainingLevelElevation = null; }
            if (this.remainingLevelViewable === undefined) { this.remainingLevelViewable = false; }
            this.controller = controller;
            this.home = home;
            this.oldSelectedLevel = oldSelectedLevel;
            this.remainingLevel = remainingLevel;
            this.remainingLevelElevation = remainingLevelElevation;
            this.remainingLevelViewable = remainingLevelViewable;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            if (this.remainingLevel != null){
                this.remainingLevel.setElevation(this.remainingLevelElevation);
                this.remainingLevel.setViewable(this.remainingLevelViewable);
            }
            this.home.addLevel(this.oldSelectedLevel);
            this.controller.setSelectedLevel(this.oldSelectedLevel);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.deleteLevel(this.oldSelectedLevel);
            if (this.remainingLevel != null){
                this.remainingLevel.setElevation(0);
                this.remainingLevel.setViewable(true);
            }
        }
    }
    LevelDeletionUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.LevelDeletionUndoableEdit";
    LevelDeletionUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for room point addition.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {Room} room
     * @param {number} index
     * @param {number} x
     * @param {number} y
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class RoomPointAdditionUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        room: Room;

        index: number;

        x: number;

        y: number;

        public constructor(controller: PlanController, preferences: any, oldSelection: Selectable[], room: Room, index: number, x: number, y: number) {
            super(preferences, PlanController, "undoAddRoomPointName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.room === undefined) { this.room = null; }
            if (this.index === undefined) { this.index = 0; }
            if (this.x === undefined) { this.x = 0; }
            if (this.y === undefined) { this.y = 0; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.room = room;
            this.index = index;
            this.x = x;
            this.y = y;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.room.removePoint(this.index);
            this.controller.selectAndShowItems$java_util_List(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.room.addPoint(this.x, this.y, this.index);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.room].slice(0));
        }
    }
    RoomPointAdditionUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomPointAdditionUndoableEdit";
    RoomPointAdditionUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for room point deletion.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {Room} room
     * @param {number} index
     * @param {number} xPoint
     * @param {number} yPoint
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class RoomPointDeletionUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        room: Room;

        index: number;

        xPoint: number;

        yPoint: number;

        public constructor(controller: PlanController, preferences: any, oldSelection: Selectable[], room: Room, index: number, xPoint: number, yPoint: number) {
            super(preferences, PlanController, "undoDeleteRoomPointName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.room === undefined) { this.room = null; }
            if (this.index === undefined) { this.index = 0; }
            if (this.xPoint === undefined) { this.xPoint = 0; }
            if (this.yPoint === undefined) { this.yPoint = 0; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.room = room;
            this.index = index;
            this.xPoint = xPoint;
            this.yPoint = yPoint;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.room.addPoint(this.xPoint, this.yPoint, this.index);
            this.controller.selectAndShowItems$java_util_List(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.room.removePoint(this.index);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.room].slice(0));
        }
    }
    RoomPointDeletionUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomPointDeletionUndoableEdit";
    RoomPointDeletionUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for room points modification.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {Room} room
     * @param {float[][]} oldPoints
     * @param {float[][]} newPoints
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class RoomPointsModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        room: Room;

        oldPoints: number[][];

        newPoints: number[][];

        public constructor(controller: PlanController, preferences: any, oldSelection: Selectable[], room: Room, oldPoints: number[][], newPoints: number[][]) {
            super(preferences, PlanController, "undoRecomputeRoomPointsName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.room === undefined) { this.room = null; }
            if (this.oldPoints === undefined) { this.oldPoints = null; }
            if (this.newPoints === undefined) { this.newPoints = null; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.room = room;
            this.oldPoints = oldPoints;
            this.newPoints = newPoints;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.room.setPoints(this.oldPoints);
            this.controller.selectAndShowItems$java_util_List(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.room.setPoints(this.newPoints);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.room].slice(0));
        }
    }
    RoomPointsModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomPointsModificationUndoableEdit";
    RoomPointsModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for items deletion start.
     * @param {PlanController} controller
     * @param {Home} home
     * @param {boolean} allLevelsSelection
     * @param {com.eteks.sweethome3d.model.Selectable[]} selectedItems
     * @class
     * @extends javax.swing.undo.AbstractUndoableEdit
     */
    export class ItemsDeletionStartUndoableEdit extends javax.swing.undo.AbstractUndoableEdit {
        controller: PlanController;

        home: Home;

        allLevelsSelection: boolean;

        selectedItems: Selectable[];

        public constructor(controller: PlanController, home: Home, allLevelsSelection: boolean, selectedItems: Selectable[]) {
            super();
            if (this.controller === undefined) { this.controller = null; }
            if (this.home === undefined) { this.home = null; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            if (this.selectedItems === undefined) { this.selectedItems = null; }
            this.controller = controller;
            this.home = home;
            this.allLevelsSelection = allLevelsSelection;
            this.selectedItems = selectedItems;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.selectedItems.slice(0), this.allLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.removeSelectionListener(this.controller.getSelectionListener());
        }
    }
    ItemsDeletionStartUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.ItemsDeletionStartUndoableEdit";
    ItemsDeletionStartUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for items deletion end.
     * @param {PlanController} controller
     * @param {Home} home
     * @class
     * @extends javax.swing.undo.AbstractUndoableEdit
     */
    export class ItemsDeletionEndUndoableEdit extends javax.swing.undo.AbstractUndoableEdit {
        controller: PlanController;

        home: Home;

        public constructor(controller: PlanController, home: Home) {
            super();
            if (this.controller === undefined) { this.controller = null; }
            if (this.home === undefined) { this.home = null; }
            this.controller = controller;
            this.home = home;
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.addSelectionListener(this.controller.getSelectionListener());
        }
    }
    ItemsDeletionEndUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.ItemsDeletionEndUndoableEdit";
    ItemsDeletionEndUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for items deletion.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {boolean} basePlanLocked
     * @param {boolean} allLevelsSelection
     * @param {com.eteks.sweethome3d.model.Selectable[]} deletedItems
     * @param {com.eteks.sweethome3d.viewcontroller.PlanController.JoinedWall[]} joinedDeletedWalls
     * @param {com.eteks.sweethome3d.model.Room[]} rooms
     * @param {int[]} roomsIndices
     * @param {com.eteks.sweethome3d.model.Level[]} roomsLevels
     * @param {com.eteks.sweethome3d.model.DimensionLine[]} dimensionLines
     * @param {com.eteks.sweethome3d.model.Level[]} dimensionLinesLevels
     * @param {com.eteks.sweethome3d.model.Polyline[]} polylines
     * @param {int[]} polylinesIndices
     * @param {com.eteks.sweethome3d.model.Level[]} polylinesLevels
     * @param {com.eteks.sweethome3d.model.Label[]} labels
     * @param {com.eteks.sweethome3d.model.Level[]} labelsLevels
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class ItemsDeletionUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        basePlanLocked: boolean;

        allLevelsSelection: boolean;

        deletedItems: Selectable[];

        joinedDeletedWalls: PlanController.JoinedWall[];

        rooms: Room[];

        roomsIndices: number[];

        roomsLevels: Level[];

        dimensionLines: DimensionLine[];

        dimensionLinesLevels: Level[];

        polylines: Polyline[];

        polylinesIndices: number[];

        polylinesLevels: Level[];

        labels: Label[];

        labelsLevels: Level[];

        public constructor(controller: PlanController, preferences: any, basePlanLocked: boolean, allLevelsSelection: boolean, deletedItems: Selectable[], joinedDeletedWalls: PlanController.JoinedWall[], rooms: Room[], roomsIndices: number[], roomsLevels: Level[], dimensionLines: DimensionLine[], dimensionLinesLevels: Level[], polylines: Polyline[], polylinesIndices: number[], polylinesLevels: Level[], labels: Label[], labelsLevels: Level[]) {
            super(preferences, PlanController, "undoDeleteSelectionName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.basePlanLocked === undefined) { this.basePlanLocked = false; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            if (this.deletedItems === undefined) { this.deletedItems = null; }
            if (this.joinedDeletedWalls === undefined) { this.joinedDeletedWalls = null; }
            if (this.rooms === undefined) { this.rooms = null; }
            if (this.roomsIndices === undefined) { this.roomsIndices = null; }
            if (this.roomsLevels === undefined) { this.roomsLevels = null; }
            if (this.dimensionLines === undefined) { this.dimensionLines = null; }
            if (this.dimensionLinesLevels === undefined) { this.dimensionLinesLevels = null; }
            if (this.polylines === undefined) { this.polylines = null; }
            if (this.polylinesIndices === undefined) { this.polylinesIndices = null; }
            if (this.polylinesLevels === undefined) { this.polylinesLevels = null; }
            if (this.labels === undefined) { this.labels = null; }
            if (this.labelsLevels === undefined) { this.labelsLevels = null; }
            this.controller = controller;
            this.basePlanLocked = basePlanLocked;
            this.allLevelsSelection = allLevelsSelection;
            this.deletedItems = deletedItems;
            this.joinedDeletedWalls = joinedDeletedWalls;
            this.rooms = rooms;
            this.roomsIndices = roomsIndices;
            this.roomsLevels = roomsLevels;
            this.dimensionLines = dimensionLines;
            this.dimensionLinesLevels = dimensionLinesLevels;
            this.polylines = polylines;
            this.polylinesIndices = polylinesIndices;
            this.polylinesLevels = polylinesLevels;
            this.labels = labels;
            this.labelsLevels = labelsLevels;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.doAddWalls(this.joinedDeletedWalls, this.basePlanLocked);
            this.controller.doAddRooms(this.rooms, this.roomsIndices, this.roomsLevels, null, this.basePlanLocked);
            this.controller.doAddDimensionLines(this.dimensionLines, this.dimensionLinesLevels, null, this.basePlanLocked);
            this.controller.doAddPolylines(this.polylines, this.polylinesIndices, this.polylinesLevels, null, this.basePlanLocked);
            this.controller.doAddLabels(this.labels, this.labelsLevels, null, this.basePlanLocked);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.deletedItems.slice(0), this.allLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.selectItems$java_util_List(/* asList */this.deletedItems.slice(0));
            this.controller.doDeleteWalls(this.joinedDeletedWalls, this.basePlanLocked);
            this.controller.doDeleteRooms(this.rooms, this.basePlanLocked);
            this.controller.doDeleteDimensionLines(this.dimensionLines, this.basePlanLocked);
            this.controller.doDeletePolylines(this.polylines, this.basePlanLocked);
            this.controller.doDeleteLabels(this.labels, this.basePlanLocked);
        }
    }
    ItemsDeletionUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.ItemsDeletionUndoableEdit";
    ItemsDeletionUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for items addition end.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class ItemsAdditionEndUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        items: Selectable[];

        constructor(home: Home, preferences: any, items: Selectable[]) {
            super(preferences, PlanController, "undoAddItemsName");
            if (this.home === undefined) { this.home = null; }
            if (this.items === undefined) { this.items = null; }
            this.home = home;
            this.items = items;
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setSelectedItems(/* asList */this.items.slice(0));
        }
    }
    ItemsAdditionEndUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.ItemsAdditionEndUndoableEdit";
    ItemsAdditionEndUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for walls creation.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} oldBasePlanLocked
     * @param {boolean} oldAllLevelsSelection
     * @param {com.eteks.sweethome3d.viewcontroller.PlanController.JoinedWall[]} joinedNewWalls
     * @param {boolean} newBasePlanLocked
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class WallsCreationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        oldBasePlanLocked: boolean;

        oldAllLevelsSelection: boolean;

        joinedNewWalls: PlanController.JoinedWall[];

        newBasePlanLocked: boolean;

        public constructor(controller: PlanController, preferences: any, oldSelection: Selectable[], oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean, joinedNewWalls: PlanController.JoinedWall[], newBasePlanLocked: boolean) {
            super(preferences, PlanController, "undoCreateWallsName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldAllLevelsSelection === undefined) { this.oldAllLevelsSelection = false; }
            if (this.joinedNewWalls === undefined) { this.joinedNewWalls = null; }
            if (this.newBasePlanLocked === undefined) { this.newBasePlanLocked = false; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.oldAllLevelsSelection = oldAllLevelsSelection;
            this.joinedNewWalls = joinedNewWalls;
            this.newBasePlanLocked = newBasePlanLocked;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.doDeleteWalls(this.joinedNewWalls, this.oldBasePlanLocked);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.oldSelection.slice(0), this.oldAllLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.doAddWalls(this.joinedNewWalls, this.newBasePlanLocked);
            this.controller.selectAndShowItems$java_util_List$boolean(PlanController.JoinedWall.getWalls(this.joinedNewWalls), false);
        }
    }
    WallsCreationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.WallsCreationUndoableEdit";
    WallsCreationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for rooms creation.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} oldBasePlanLocked
     * @param {boolean} oldAllLevelsSelection
     * @param {com.eteks.sweethome3d.model.Room[]} newRooms
     * @param {int[]} roomsIndex
     * @param {Level} roomsLevel
     * @param {boolean} newBasePlanLocked
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class RoomsCreationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        oldBasePlanLocked: boolean;

        oldAllLevelsSelection: boolean;

        newRooms: Room[];

        roomsIndex: number[];

        roomsLevel: Level;

        newBasePlanLocked: boolean;

        public constructor(controller: PlanController, preferences: any, oldSelection: Selectable[], oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean, newRooms: Room[], roomsIndex: number[], roomsLevel: Level, newBasePlanLocked: boolean) {
            super(preferences, PlanController, "undoCreateRoomsName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldAllLevelsSelection === undefined) { this.oldAllLevelsSelection = false; }
            if (this.newRooms === undefined) { this.newRooms = null; }
            if (this.roomsIndex === undefined) { this.roomsIndex = null; }
            if (this.roomsLevel === undefined) { this.roomsLevel = null; }
            if (this.newBasePlanLocked === undefined) { this.newBasePlanLocked = false; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.oldAllLevelsSelection = oldAllLevelsSelection;
            this.newRooms = newRooms;
            this.roomsIndex = roomsIndex;
            this.roomsLevel = roomsLevel;
            this.newBasePlanLocked = newBasePlanLocked;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.doDeleteRooms(this.newRooms, this.oldBasePlanLocked);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.oldSelection.slice(0), this.oldAllLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.doAddRooms(this.newRooms, this.roomsIndex, null, this.roomsLevel, this.newBasePlanLocked);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.newRooms.slice(0), false);
        }
    }
    RoomsCreationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomsCreationUndoableEdit";
    RoomsCreationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for dimension lines creation.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} oldBasePlanLocked
     * @param {boolean} oldAllLevelsSelection
     * @param {com.eteks.sweethome3d.model.DimensionLine[]} dimensionLines
     * @param {Level} dimensionLinesLevel
     * @param {boolean} newBasePlanLocked
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class DimensionLinesCreationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        oldBasePlanLocked: boolean;

        oldAllLevelsSelection: boolean;

        dimensionLines: DimensionLine[];

        dimensionLinesLevel: Level;

        newBasePlanLocked: boolean;

        public constructor(controller: PlanController, preferences: any, oldSelection: Selectable[], oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean, dimensionLines: DimensionLine[], dimensionLinesLevel: Level, newBasePlanLocked: boolean) {
            super(preferences, PlanController, "undoCreateDimensionLinesName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldAllLevelsSelection === undefined) { this.oldAllLevelsSelection = false; }
            if (this.dimensionLines === undefined) { this.dimensionLines = null; }
            if (this.dimensionLinesLevel === undefined) { this.dimensionLinesLevel = null; }
            if (this.newBasePlanLocked === undefined) { this.newBasePlanLocked = false; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.oldAllLevelsSelection = oldAllLevelsSelection;
            this.dimensionLines = dimensionLines;
            this.dimensionLinesLevel = dimensionLinesLevel;
            this.newBasePlanLocked = newBasePlanLocked;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.doDeleteDimensionLines(this.dimensionLines, this.oldBasePlanLocked);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.oldSelection.slice(0), this.oldAllLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.doAddDimensionLines(this.dimensionLines, null, this.dimensionLinesLevel, this.newBasePlanLocked);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.dimensionLines.slice(0), false);
        }
    }
    DimensionLinesCreationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DimensionLinesCreationUndoableEdit";
    DimensionLinesCreationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for polylines creation.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} oldBasePlanLocked
     * @param {boolean} oldAllLevelsSelection
     * @param {com.eteks.sweethome3d.model.Polyline[]} newPolylines
     * @param {int[]} polylinesIndex
     * @param {Level} polylinesLevel
     * @param {boolean} newBasePlanLocked
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class PolylinesCreationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        oldBasePlanLocked: boolean;

        oldAllLevelsSelection: boolean;

        newPolylines: Polyline[];

        polylinesIndex: number[];

        polylinesLevel: Level;

        newBasePlanLocked: boolean;

        public constructor(controller: PlanController, preferences: any, oldSelection: Selectable[], oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean, newPolylines: Polyline[], polylinesIndex: number[], polylinesLevel: Level, newBasePlanLocked: boolean) {
            super(preferences, PlanController, "undoCreatePolylinesName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldAllLevelsSelection === undefined) { this.oldAllLevelsSelection = false; }
            if (this.newPolylines === undefined) { this.newPolylines = null; }
            if (this.polylinesIndex === undefined) { this.polylinesIndex = null; }
            if (this.polylinesLevel === undefined) { this.polylinesLevel = null; }
            if (this.newBasePlanLocked === undefined) { this.newBasePlanLocked = false; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.oldAllLevelsSelection = oldAllLevelsSelection;
            this.newPolylines = newPolylines;
            this.polylinesIndex = polylinesIndex;
            this.polylinesLevel = polylinesLevel;
            this.newBasePlanLocked = newBasePlanLocked;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.doDeletePolylines(this.newPolylines, this.oldBasePlanLocked);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.oldSelection.slice(0), this.oldAllLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.doAddPolylines(this.newPolylines, this.polylinesIndex, null, this.polylinesLevel, this.newBasePlanLocked);
            this.controller.selectAndShowItems$java_util_List(/* asList */this.newPolylines.slice(0));
        }
    }
    PolylinesCreationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PolylinesCreationUndoableEdit";
    PolylinesCreationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for label creation.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} oldBasePlanLocked
     * @param {boolean} oldAllLevelsSelection
     * @param {com.eteks.sweethome3d.model.Label[]} labels
     * @param {Level} labelsLevel
     * @param {boolean} newBasePlanLocked
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class LabelsCreationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        oldBasePlanLocked: boolean;

        oldAllLevelsSelection: boolean;

        labels: Label[];

        labelsLevel: Level;

        newBasePlanLocked: boolean;

        public constructor(controller: PlanController, preferences: any, oldSelection: Selectable[], oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean, labels: Label[], labelsLevel: Level, newBasePlanLocked: boolean) {
            super(preferences, PlanController, "undoCreateLabelsName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldAllLevelsSelection === undefined) { this.oldAllLevelsSelection = false; }
            if (this.labels === undefined) { this.labels = null; }
            if (this.labelsLevel === undefined) { this.labelsLevel = null; }
            if (this.newBasePlanLocked === undefined) { this.newBasePlanLocked = false; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.oldAllLevelsSelection = oldAllLevelsSelection;
            this.labels = labels;
            this.labelsLevel = labelsLevel;
            this.newBasePlanLocked = newBasePlanLocked;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.doDeleteLabels(this.labels, this.oldBasePlanLocked);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.oldSelection.slice(0), this.oldAllLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.doAddLabels(this.labels, null, this.labelsLevel, this.newBasePlanLocked);
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.labels.slice(0), false);
        }
    }
    LabelsCreationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.LabelsCreationUndoableEdit";
    LabelsCreationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for label rotation.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldAngle
     * @param {Label} label
     * @param {number} newAngle
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class LabelRotationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldAngle: number;

        label: Label;

        newAngle: number;

        public constructor(controller: PlanController, preferences: any, oldAngle: number, label: Label, newAngle: number) {
            super(preferences, PlanController, "undoLabelRotationName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldAngle === undefined) { this.oldAngle = 0; }
            if (this.label === undefined) { this.label = null; }
            if (this.newAngle === undefined) { this.newAngle = 0; }
            this.controller = controller;
            this.oldAngle = oldAngle;
            this.label = label;
            this.newAngle = newAngle;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.label.setAngle(this.oldAngle);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.label].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.label.setAngle(this.newAngle);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.label].slice(0));
        }
    }
    LabelRotationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.LabelRotationUndoableEdit";
    LabelRotationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for label elevation modification.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldElevation
     * @param {Label} label
     * @param {number} newElevation
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class LabelElevationModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldElevation: number;

        label: Label;

        newElevation: number;

        public constructor(controller: PlanController, preferences: any, oldElevation: number, label: Label, newElevation: number) {
            super(preferences, PlanController, oldElevation < newElevation ? "undoLabelRaiseName" : "undoLabelLowerName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldElevation === undefined) { this.oldElevation = 0; }
            if (this.label === undefined) { this.label = null; }
            if (this.newElevation === undefined) { this.newElevation = 0; }
            this.controller = controller;
            this.oldElevation = oldElevation;
            this.label = label;
            this.newElevation = newElevation;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.label.setElevation(this.oldElevation);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.label].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.label.setElevation(this.newElevation);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.label].slice(0));
        }
    }
    LabelElevationModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.LabelElevationModificationUndoableEdit";
    LabelElevationModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for moving items.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} allLevelsSelection
     * @param {com.eteks.sweethome3d.model.Selectable[]} items
     * @param {number} dx
     * @param {number} dy
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class ItemsMovingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        allLevelsSelection: boolean;

        itemsArray: Selectable[];

        dx: number;

        dy: number;

        public constructor(controller: PlanController, preferences: any, oldSelection: Selectable[], allLevelsSelection: boolean, items: Selectable[], dx: number, dy: number) {
            super(preferences, PlanController, "undoMoveSelectionName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            if (this.itemsArray === undefined) { this.itemsArray = null; }
            if (this.dx === undefined) { this.dx = 0; }
            if (this.dy === undefined) { this.dy = 0; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.allLevelsSelection = allLevelsSelection;
            this.itemsArray = items;
            this.dx = dx;
            this.dy = dy;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.doMoveAndShowItems(this.itemsArray, this.oldSelection, -this.dx, -this.dy, this.allLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.doMoveAndShowItems(this.itemsArray, this.itemsArray, this.dx, this.dy, this.allLevelsSelection);
        }
    }
    ItemsMovingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.ItemsMovingUndoableEdit";
    ItemsMovingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for moving a piece of furniture.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldAngle
     * @param {number} oldDepth
     * @param {number} oldElevation
     * @param {boolean} oldDoorOrWindowBoundToWall
     * @param {HomePieceOfFurniture} piece
     * @param {number} dx
     * @param {number} dy
     * @param {number} newAngle
     * @param {number} newDepth
     * @param {number} newElevation
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class PieceOfFurnitureMovingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldAngle: number;

        oldDepth: number;

        oldElevation: number;

        oldDoorOrWindowBoundToWall: boolean;

        piece: HomePieceOfFurniture;

        dx: number;

        dy: number;

        newAngle: number;

        newDepth: number;

        newElevation: number;

        public constructor(controller: PlanController, preferences: any, oldAngle: number, oldDepth: number, oldElevation: number, oldDoorOrWindowBoundToWall: boolean, piece: HomePieceOfFurniture, dx: number, dy: number, newAngle: number, newDepth: number, newElevation: number) {
            super(preferences, PlanController, "undoMoveSelectionName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldAngle === undefined) { this.oldAngle = 0; }
            if (this.oldDepth === undefined) { this.oldDepth = 0; }
            if (this.oldElevation === undefined) { this.oldElevation = 0; }
            if (this.oldDoorOrWindowBoundToWall === undefined) { this.oldDoorOrWindowBoundToWall = false; }
            if (this.piece === undefined) { this.piece = null; }
            if (this.dx === undefined) { this.dx = 0; }
            if (this.dy === undefined) { this.dy = 0; }
            if (this.newAngle === undefined) { this.newAngle = 0; }
            if (this.newDepth === undefined) { this.newDepth = 0; }
            if (this.newElevation === undefined) { this.newElevation = 0; }
            this.controller = controller;
            this.oldAngle = oldAngle;
            this.oldDepth = oldDepth;
            this.oldElevation = oldElevation;
            this.oldDoorOrWindowBoundToWall = oldDoorOrWindowBoundToWall;
            this.piece = piece;
            this.dx = dx;
            this.dy = dy;
            this.newAngle = newAngle;
            this.newDepth = newDepth;
            this.newElevation = newElevation;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.piece.move(-this.dx, -this.dy);
            this.piece.setAngle(this.oldAngle);
            if ((this.piece != null && this.piece instanceof <any>HomeDoorOrWindow) && this.piece.isResizable() && this.controller.isItemResizable(this.piece)){
                this.piece.setDepth(this.oldDepth);
            }
            this.piece.setElevation(this.oldElevation);
            if (this.piece != null && this.piece instanceof <any>HomeDoorOrWindow){
                (<HomeDoorOrWindow>this.piece).setBoundToWall(this.oldDoorOrWindowBoundToWall);
            }
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.piece.move(this.dx, this.dy);
            this.piece.setAngle(this.newAngle);
            if ((this.piece != null && this.piece instanceof <any>HomeDoorOrWindow) && this.piece.isResizable() && this.controller.isItemResizable(this.piece)){
                this.piece.setDepth(this.newDepth);
            }
            this.piece.setElevation(this.newElevation);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }
    }
    PieceOfFurnitureMovingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureMovingUndoableEdit";
    PieceOfFurnitureMovingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for duplication start.
     * @param {PlanController} controller
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} allLevelsSelection
     * @class
     * @extends javax.swing.undo.AbstractUndoableEdit
     */
    export class DuplicationStartUndoableEdit extends javax.swing.undo.AbstractUndoableEdit {
        controller: PlanController;

        oldSelection: Selectable[];

        allLevelsSelection: boolean;

        public constructor(controller: PlanController, oldSelection: Selectable[], allLevelsSelection: boolean) {
            super();
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            this.controller = controller;
            this.oldSelection = oldSelection;
            this.allLevelsSelection = allLevelsSelection;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.selectAndShowItems$java_util_List$boolean(/* asList */this.oldSelection.slice(0), this.allLevelsSelection);
        }
    }
    DuplicationStartUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DuplicationStartUndoableEdit";
    DuplicationStartUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for duplication end.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} items
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class DuplicationEndUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        items: Selectable[];

        public constructor(controller: PlanController, preferences: any, items: Selectable[]) {
            super(preferences, PlanController, "undoDuplicateSelectionName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.items === undefined) { this.items = null; }
            this.controller = controller;
            this.items = items;
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.selectAndShowItems$java_util_List(/* asList */this.items.slice(0));
        }
    }
    DuplicationEndUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DuplicationEndUndoableEdit";
    DuplicationEndUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for wall resizing.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldX
     * @param {number} oldY
     * @param {Wall} wall
     * @param {boolean} startPoint
     * @param {number} newX
     * @param {number} newY
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class WallResizingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldX: number;

        oldY: number;

        wall: Wall;

        startPoint: boolean;

        newX: number;

        newY: number;

        public constructor(controller: PlanController, preferences: any, oldX: number, oldY: number, wall: Wall, startPoint: boolean, newX: number, newY: number) {
            super(preferences, PlanController, "undoWallResizeName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldX === undefined) { this.oldX = 0; }
            if (this.oldY === undefined) { this.oldY = 0; }
            if (this.wall === undefined) { this.wall = null; }
            if (this.startPoint === undefined) { this.startPoint = false; }
            if (this.newX === undefined) { this.newX = 0; }
            if (this.newY === undefined) { this.newY = 0; }
            this.controller = controller;
            this.oldX = oldX;
            this.oldY = oldY;
            this.wall = wall;
            this.startPoint = startPoint;
            this.newX = newX;
            this.newY = newY;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            PlanController.moveWallPoint(this.wall, this.oldX, this.oldY, this.startPoint);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.wall].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            PlanController.moveWallPoint(this.wall, this.newX, this.newY, this.startPoint);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.wall].slice(0));
        }
    }
    WallResizingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.WallResizingUndoableEdit";
    WallResizingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for wall arc extent modification.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldArcExtent
     * @param {Wall} wall
     * @param {number} newArcExtent
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class WallArcExtentModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldArcExtent: number;

        wall: Wall;

        newArcExtent: number;

        public constructor(controller: PlanController, preferences: any, oldArcExtent: number, wall: Wall, newArcExtent: number) {
            super(preferences, PlanController, "undoWallArcExtentName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldArcExtent === undefined) { this.oldArcExtent = null; }
            if (this.wall === undefined) { this.wall = null; }
            if (this.newArcExtent === undefined) { this.newArcExtent = null; }
            this.controller = controller;
            this.oldArcExtent = oldArcExtent;
            this.wall = wall;
            this.newArcExtent = newArcExtent;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.wall.setArcExtent(this.oldArcExtent);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.wall].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.wall.setArcExtent(this.newArcExtent);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.wall].slice(0));
        }
    }
    WallArcExtentModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.WallArcExtentModificationUndoableEdit";
    WallArcExtentModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for room resizing.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldX
     * @param {number} oldY
     * @param {Room} room
     * @param {number} pointIndex
     * @param {number} newX
     * @param {number} newY
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class RoomResizingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldX: number;

        oldY: number;

        room: Room;

        pointIndex: number;

        newX: number;

        newY: number;

        public constructor(controller: PlanController, preferences: any, oldX: number, oldY: number, room: Room, pointIndex: number, newX: number, newY: number) {
            super(preferences, PlanController, "undoRoomResizeName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldX === undefined) { this.oldX = 0; }
            if (this.oldY === undefined) { this.oldY = 0; }
            if (this.room === undefined) { this.room = null; }
            if (this.pointIndex === undefined) { this.pointIndex = 0; }
            if (this.newX === undefined) { this.newX = 0; }
            if (this.newY === undefined) { this.newY = 0; }
            this.controller = controller;
            this.oldX = oldX;
            this.oldY = oldY;
            this.room = room;
            this.pointIndex = pointIndex;
            this.newX = newX;
            this.newY = newY;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            PlanController.moveRoomPoint(this.room, this.oldX, this.oldY, this.pointIndex);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.room].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            PlanController.moveRoomPoint(this.room, this.newX, this.newY, this.pointIndex);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.room].slice(0));
        }
    }
    RoomResizingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomResizingUndoableEdit";
    RoomResizingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for room name offset modification.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldNameXOffset
     * @param {number} oldNameYOffset
     * @param {Room} room
     * @param {number} newNameXOffset
     * @param {number} newNameYOffset
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class RoomNameOffsetModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldNameXOffset: number;

        oldNameYOffset: number;

        room: Room;

        newNameXOffset: number;

        newNameYOffset: number;

        public constructor(controller: PlanController, preferences: any, oldNameXOffset: number, oldNameYOffset: number, room: Room, newNameXOffset: number, newNameYOffset: number) {
            super(preferences, PlanController, "undoRoomNameOffsetName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldNameXOffset === undefined) { this.oldNameXOffset = 0; }
            if (this.oldNameYOffset === undefined) { this.oldNameYOffset = 0; }
            if (this.room === undefined) { this.room = null; }
            if (this.newNameXOffset === undefined) { this.newNameXOffset = 0; }
            if (this.newNameYOffset === undefined) { this.newNameYOffset = 0; }
            this.controller = controller;
            this.oldNameXOffset = oldNameXOffset;
            this.oldNameYOffset = oldNameYOffset;
            this.room = room;
            this.newNameXOffset = newNameXOffset;
            this.newNameYOffset = newNameYOffset;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.room.setNameXOffset(this.oldNameXOffset);
            this.room.setNameYOffset(this.oldNameYOffset);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.room].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.room.setNameXOffset(this.newNameXOffset);
            this.room.setNameYOffset(this.newNameYOffset);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.room].slice(0));
        }
    }
    RoomNameOffsetModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomNameOffsetModificationUndoableEdit";
    RoomNameOffsetModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for room name rotation.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldNameAngle
     * @param {Room} room
     * @param {number} newNameAngle
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class RoomNameRotationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldNameAngle: number;

        room: Room;

        newNameAngle: number;

        public constructor(controller: PlanController, preferences: any, oldNameAngle: number, room: Room, newNameAngle: number) {
            super(preferences, PlanController, "undoRoomNameRotationName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldNameAngle === undefined) { this.oldNameAngle = 0; }
            if (this.room === undefined) { this.room = null; }
            if (this.newNameAngle === undefined) { this.newNameAngle = 0; }
            this.controller = controller;
            this.oldNameAngle = oldNameAngle;
            this.room = room;
            this.newNameAngle = newNameAngle;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.room.setNameAngle(this.oldNameAngle);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.room].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.room.setNameAngle(this.newNameAngle);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.room].slice(0));
        }
    }
    RoomNameRotationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomNameRotationUndoableEdit";
    RoomNameRotationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for room area offset modification.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldAreaXOffset
     * @param {number} oldAreaYOffset
     * @param {Room} room
     * @param {number} newAreaXOffset
     * @param {number} newAreaYOffset
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class RoomAreaOffsetModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldAreaXOffset: number;

        oldAreaYOffset: number;

        room: Room;

        newAreaXOffset: number;

        newAreaYOffset: number;

        public constructor(controller: PlanController, preferences: any, oldAreaXOffset: number, oldAreaYOffset: number, room: Room, newAreaXOffset: number, newAreaYOffset: number) {
            super(preferences, PlanController, "undoRoomAreaOffsetName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldAreaXOffset === undefined) { this.oldAreaXOffset = 0; }
            if (this.oldAreaYOffset === undefined) { this.oldAreaYOffset = 0; }
            if (this.room === undefined) { this.room = null; }
            if (this.newAreaXOffset === undefined) { this.newAreaXOffset = 0; }
            if (this.newAreaYOffset === undefined) { this.newAreaYOffset = 0; }
            this.controller = controller;
            this.oldAreaXOffset = oldAreaXOffset;
            this.oldAreaYOffset = oldAreaYOffset;
            this.room = room;
            this.newAreaXOffset = newAreaXOffset;
            this.newAreaYOffset = newAreaYOffset;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.room.setAreaXOffset(this.oldAreaXOffset);
            this.room.setAreaYOffset(this.oldAreaYOffset);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.room].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.room.setAreaXOffset(this.newAreaXOffset);
            this.room.setAreaYOffset(this.newAreaYOffset);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.room].slice(0));
        }
    }
    RoomAreaOffsetModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomAreaOffsetModificationUndoableEdit";
    RoomAreaOffsetModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for room area rotation.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldAreaAngle
     * @param {Room} room
     * @param {number} newAreaAngle
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class RoomAreaRotationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldAreaAngle: number;

        room: Room;

        newAreaAngle: number;

        public constructor(controller: PlanController, preferences: any, oldAreaAngle: number, room: Room, newAreaAngle: number) {
            super(preferences, PlanController, "undoRoomAreaRotationName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldAreaAngle === undefined) { this.oldAreaAngle = 0; }
            if (this.room === undefined) { this.room = null; }
            if (this.newAreaAngle === undefined) { this.newAreaAngle = 0; }
            this.controller = controller;
            this.oldAreaAngle = oldAreaAngle;
            this.room = room;
            this.newAreaAngle = newAreaAngle;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.room.setAreaAngle(this.oldAreaAngle);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.room].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.room.setAreaAngle(this.newAreaAngle);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.room].slice(0));
        }
    }
    RoomAreaRotationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomAreaRotationUndoableEdit";
    RoomAreaRotationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for the rotation of a piece of furniture.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldAngle
     * @param {boolean} oldDoorOrWindowBoundToWall
     * @param {HomePieceOfFurniture} piece
     * @param {number} newAngle
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class PieceOfFurnitureRotationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldAngle: number;

        oldDoorOrWindowBoundToWall: boolean;

        piece: HomePieceOfFurniture;

        newAngle: number;

        public constructor(controller: PlanController, preferences: any, oldAngle: number, oldDoorOrWindowBoundToWall: boolean, piece: HomePieceOfFurniture, newAngle: number) {
            super(preferences, PlanController, "undoPieceOfFurnitureRotationName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldAngle === undefined) { this.oldAngle = 0; }
            if (this.oldDoorOrWindowBoundToWall === undefined) { this.oldDoorOrWindowBoundToWall = false; }
            if (this.piece === undefined) { this.piece = null; }
            if (this.newAngle === undefined) { this.newAngle = 0; }
            this.controller = controller;
            this.oldAngle = oldAngle;
            this.oldDoorOrWindowBoundToWall = oldDoorOrWindowBoundToWall;
            this.piece = piece;
            this.newAngle = newAngle;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.piece.setAngle(this.oldAngle);
            if (this.piece != null && this.piece instanceof <any>HomeDoorOrWindow){
                (<HomeDoorOrWindow>this.piece).setBoundToWall(this.oldDoorOrWindowBoundToWall);
            }
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.piece.setAngle(this.newAngle);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }
    }
    PieceOfFurnitureRotationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureRotationUndoableEdit";
    PieceOfFurnitureRotationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for the pitch rotation of a piece of furniture.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldPitch
     * @param {number} oldWidthInPlan
     * @param {number} oldDepthInPlan
     * @param {number} oldHeightInPlan
     * @param {HomePieceOfFurniture} piece
     * @param {number} newPitch
     * @param {number} newWidthInPlan
     * @param {number} newDepthInPlan
     * @param {number} newHeightInPlan
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class PieceOfFurniturePitchRotationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldPitch: number;

        oldWidthInPlan: number;

        oldDepthInPlan: number;

        oldHeightInPlan: number;

        piece: HomePieceOfFurniture;

        newPitch: number;

        newWidthInPlan: number;

        newDepthInPlan: number;

        newHeightInPlan: number;

        public constructor(controller: PlanController, preferences: any, oldPitch: number, oldWidthInPlan: number, oldDepthInPlan: number, oldHeightInPlan: number, piece: HomePieceOfFurniture, newPitch: number, newWidthInPlan: number, newDepthInPlan: number, newHeightInPlan: number) {
            super(preferences, PlanController, "undoPieceOfFurnitureRotationName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldPitch === undefined) { this.oldPitch = 0; }
            if (this.oldWidthInPlan === undefined) { this.oldWidthInPlan = 0; }
            if (this.oldDepthInPlan === undefined) { this.oldDepthInPlan = 0; }
            if (this.oldHeightInPlan === undefined) { this.oldHeightInPlan = 0; }
            if (this.piece === undefined) { this.piece = null; }
            if (this.newPitch === undefined) { this.newPitch = 0; }
            if (this.newWidthInPlan === undefined) { this.newWidthInPlan = 0; }
            if (this.newDepthInPlan === undefined) { this.newDepthInPlan = 0; }
            if (this.newHeightInPlan === undefined) { this.newHeightInPlan = 0; }
            this.controller = controller;
            this.oldPitch = oldPitch;
            this.oldWidthInPlan = oldWidthInPlan;
            this.oldDepthInPlan = oldDepthInPlan;
            this.oldHeightInPlan = oldHeightInPlan;
            this.piece = piece;
            this.newPitch = newPitch;
            this.newWidthInPlan = newWidthInPlan;
            this.newDepthInPlan = newDepthInPlan;
            this.newHeightInPlan = newHeightInPlan;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.setPieceOfFurniturePitch(this.piece, this.oldPitch, this.oldWidthInPlan, this.oldDepthInPlan, this.oldHeightInPlan);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.setPieceOfFurniturePitch(this.piece, this.newPitch, this.newWidthInPlan, this.newDepthInPlan, this.newHeightInPlan);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }
    }
    PieceOfFurniturePitchRotationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurniturePitchRotationUndoableEdit";
    PieceOfFurniturePitchRotationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for the roll rotation of a piece of furniture.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldRoll
     * @param {number} oldWidthInPlan
     * @param {number} oldDepthInPlan
     * @param {number} oldHeightInPlan
     * @param {HomePieceOfFurniture} piece
     * @param {number} newRoll
     * @param {number} newWidthInPlan
     * @param {number} newDepthInPlan
     * @param {number} newHeightInPlan
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class PieceOfFurnitureRollRotationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldRoll: number;

        oldWidthInPlan: number;

        oldDepthInPlan: number;

        oldHeightInPlan: number;

        piece: HomePieceOfFurniture;

        newRoll: number;

        newWidthInPlan: number;

        newDepthInPlan: number;

        newHeightInPlan: number;

        public constructor(controller: PlanController, preferences: any, oldRoll: number, oldWidthInPlan: number, oldDepthInPlan: number, oldHeightInPlan: number, piece: HomePieceOfFurniture, newRoll: number, newWidthInPlan: number, newDepthInPlan: number, newHeightInPlan: number) {
            super(preferences, PlanController, "undoPieceOfFurnitureRotationName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldRoll === undefined) { this.oldRoll = 0; }
            if (this.oldWidthInPlan === undefined) { this.oldWidthInPlan = 0; }
            if (this.oldDepthInPlan === undefined) { this.oldDepthInPlan = 0; }
            if (this.oldHeightInPlan === undefined) { this.oldHeightInPlan = 0; }
            if (this.piece === undefined) { this.piece = null; }
            if (this.newRoll === undefined) { this.newRoll = 0; }
            if (this.newWidthInPlan === undefined) { this.newWidthInPlan = 0; }
            if (this.newDepthInPlan === undefined) { this.newDepthInPlan = 0; }
            if (this.newHeightInPlan === undefined) { this.newHeightInPlan = 0; }
            this.controller = controller;
            this.oldRoll = oldRoll;
            this.oldWidthInPlan = oldWidthInPlan;
            this.oldDepthInPlan = oldDepthInPlan;
            this.oldHeightInPlan = oldHeightInPlan;
            this.piece = piece;
            this.newRoll = newRoll;
            this.newWidthInPlan = newWidthInPlan;
            this.newDepthInPlan = newDepthInPlan;
            this.newHeightInPlan = newHeightInPlan;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.setPieceOfFurnitureRoll(this.piece, this.oldRoll, this.oldWidthInPlan, this.oldDepthInPlan, this.oldHeightInPlan);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.controller.setPieceOfFurnitureRoll(this.piece, this.newRoll, this.newWidthInPlan, this.newDepthInPlan, this.newHeightInPlan);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }
    }
    PieceOfFurnitureRollRotationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureRollRotationUndoableEdit";
    PieceOfFurnitureRollRotationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for the elevation modification of a piece of furniture.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldElevation
     * @param {HomePieceOfFurniture} piece
     * @param {number} newElevation
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class PieceOfFurnitureElevationModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldElevation: number;

        piece: HomePieceOfFurniture;

        newElevation: number;

        public constructor(controller: PlanController, preferences: any, oldElevation: number, piece: HomePieceOfFurniture, newElevation: number) {
            super(preferences, PlanController, oldElevation < newElevation ? "undoPieceOfFurnitureRaiseName" : "undoPieceOfFurnitureLowerName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldElevation === undefined) { this.oldElevation = 0; }
            if (this.piece === undefined) { this.piece = null; }
            if (this.newElevation === undefined) { this.newElevation = 0; }
            this.controller = controller;
            this.oldElevation = oldElevation;
            this.piece = piece;
            this.newElevation = newElevation;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.piece.setElevation(this.oldElevation);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.piece.setElevation(this.newElevation);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }
    }
    PieceOfFurnitureElevationModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureElevationModificationUndoableEdit";
    PieceOfFurnitureElevationModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for the resizing of a piece of furniture.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {string} presentationNameKey
     * @param {boolean} doorOrWindowBoundToWall
     * @param {PlanController.ResizedPieceOfFurniture} resizedPiece
     * @param {number} newX
     * @param {number} newY
     * @param {number} newWidth
     * @param {number} newDepth
     * @param {number} newHeight
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class PieceOfFurnitureResizingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        doorOrWindowBoundToWall: boolean;

        resizedPiece: PlanController.ResizedPieceOfFurniture;

        newX: number;

        newY: number;

        newWidth: number;

        newDepth: number;

        newHeight: number;

        public constructor(controller: PlanController, preferences: any, presentationNameKey: string, doorOrWindowBoundToWall: boolean, resizedPiece: PlanController.ResizedPieceOfFurniture, newX: number, newY: number, newWidth: number, newDepth: number, newHeight: number) {
            super(preferences, PlanController, presentationNameKey);
            if (this.controller === undefined) { this.controller = null; }
            if (this.doorOrWindowBoundToWall === undefined) { this.doorOrWindowBoundToWall = false; }
            if (this.resizedPiece === undefined) { this.resizedPiece = null; }
            if (this.newX === undefined) { this.newX = 0; }
            if (this.newY === undefined) { this.newY = 0; }
            if (this.newWidth === undefined) { this.newWidth = 0; }
            if (this.newDepth === undefined) { this.newDepth = 0; }
            if (this.newHeight === undefined) { this.newHeight = 0; }
            this.controller = controller;
            this.doorOrWindowBoundToWall = doorOrWindowBoundToWall;
            this.resizedPiece = resizedPiece;
            this.newX = newX;
            this.newY = newY;
            this.newWidth = newWidth;
            this.newDepth = newDepth;
            this.newHeight = newHeight;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.controller.resetPieceOfFurnitureSize(this.resizedPiece);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.resizedPiece.getPieceOfFurniture()].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            const piece: HomePieceOfFurniture = this.resizedPiece.getPieceOfFurniture();
            piece.setX(this.newX);
            piece.setY(this.newY);
            this.controller.setPieceOfFurnitureSize(this.resizedPiece, this.newWidth, this.newDepth, this.newHeight);
            if (piece != null && piece instanceof <any>HomeDoorOrWindow){
                (<HomeDoorOrWindow>piece).setBoundToWall(this.doorOrWindowBoundToWall);
            }
            this.controller.selectAndShowItems$java_util_List(/* asList */[piece].slice(0));
        }
    }
    PieceOfFurnitureResizingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureResizingUndoableEdit";
    PieceOfFurnitureResizingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for the light power modification.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldPower
     * @param {HomeLight} light
     * @param {number} newPower
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class LightPowerModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldPower: number;

        light: HomeLight;

        newPower: number;

        public constructor(controller: PlanController, preferences: any, oldPower: number, light: HomeLight, newPower: number) {
            super(preferences, PlanController, "undoLightPowerModificationName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldPower === undefined) { this.oldPower = 0; }
            if (this.light === undefined) { this.light = null; }
            if (this.newPower === undefined) { this.newPower = 0; }
            this.controller = controller;
            this.oldPower = oldPower;
            this.light = light;
            this.newPower = newPower;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.light.setPower(this.oldPower);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.light].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.light.setPower(this.newPower);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.light].slice(0));
        }
    }
    LightPowerModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.LightPowerModificationUndoableEdit";
    LightPowerModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for the name offset modification of a piece of furniture.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldNameXOffset
     * @param {number} oldNameYOffset
     * @param {HomePieceOfFurniture} piece
     * @param {number} newNameXOffset
     * @param {number} newNameYOffset
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class PieceOfFurnitureNameOffsetModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldNameXOffset: number;

        oldNameYOffset: number;

        piece: HomePieceOfFurniture;

        newNameXOffset: number;

        newNameYOffset: number;

        public constructor(controller: PlanController, preferences: any, oldNameXOffset: number, oldNameYOffset: number, piece: HomePieceOfFurniture, newNameXOffset: number, newNameYOffset: number) {
            super(preferences, PlanController, "undoPieceOfFurnitureNameOffsetName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldNameXOffset === undefined) { this.oldNameXOffset = 0; }
            if (this.oldNameYOffset === undefined) { this.oldNameYOffset = 0; }
            if (this.piece === undefined) { this.piece = null; }
            if (this.newNameXOffset === undefined) { this.newNameXOffset = 0; }
            if (this.newNameYOffset === undefined) { this.newNameYOffset = 0; }
            this.controller = controller;
            this.oldNameXOffset = oldNameXOffset;
            this.oldNameYOffset = oldNameYOffset;
            this.piece = piece;
            this.newNameXOffset = newNameXOffset;
            this.newNameYOffset = newNameYOffset;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.piece.setNameXOffset(this.oldNameXOffset);
            this.piece.setNameYOffset(this.oldNameYOffset);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.piece.setNameXOffset(this.newNameXOffset);
            this.piece.setNameYOffset(this.newNameYOffset);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }
    }
    PieceOfFurnitureNameOffsetModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureNameOffsetModificationUndoableEdit";
    PieceOfFurnitureNameOffsetModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for the name rotation of a piece of furniture.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldNameAngle
     * @param {HomePieceOfFurniture} piece
     * @param {number} newNameAngle
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class PieceOfFurnitureNameRotationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldNameAngle: number;

        piece: HomePieceOfFurniture;

        newNameAngle: number;

        public constructor(controller: PlanController, preferences: any, oldNameAngle: number, piece: HomePieceOfFurniture, newNameAngle: number) {
            super(preferences, PlanController, "undoPieceOfFurnitureNameRotationName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldNameAngle === undefined) { this.oldNameAngle = 0; }
            if (this.piece === undefined) { this.piece = null; }
            if (this.newNameAngle === undefined) { this.newNameAngle = 0; }
            this.controller = controller;
            this.oldNameAngle = oldNameAngle;
            this.piece = piece;
            this.newNameAngle = newNameAngle;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.piece.setNameAngle(this.oldNameAngle);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.piece.setNameAngle(this.newNameAngle);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.piece].slice(0));
        }
    }
    PieceOfFurnitureNameRotationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureNameRotationUndoableEdit";
    PieceOfFurnitureNameRotationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for dimension line resizing.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldX
     * @param {number} oldY
     * @param {DimensionLine} dimensionLine
     * @param {number} newX
     * @param {number} newY
     * @param {boolean} startPoint
     * @param {boolean} reversed
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class DimensionLineResizingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldX: number;

        oldY: number;

        dimensionLine: DimensionLine;

        newX: number;

        newY: number;

        startPoint: boolean;

        reversed: boolean;

        public constructor(controller: PlanController, preferences: any, oldX: number, oldY: number, dimensionLine: DimensionLine, newX: number, newY: number, startPoint: boolean, reversed: boolean) {
            super(preferences, PlanController, "undoDimensionLineResizeName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldX === undefined) { this.oldX = 0; }
            if (this.oldY === undefined) { this.oldY = 0; }
            if (this.dimensionLine === undefined) { this.dimensionLine = null; }
            if (this.newX === undefined) { this.newX = 0; }
            if (this.newY === undefined) { this.newY = 0; }
            if (this.startPoint === undefined) { this.startPoint = false; }
            if (this.reversed === undefined) { this.reversed = false; }
            this.controller = controller;
            this.oldX = oldX;
            this.oldY = oldY;
            this.dimensionLine = dimensionLine;
            this.newX = newX;
            this.newY = newY;
            this.startPoint = startPoint;
            this.reversed = reversed;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            if (this.reversed){
                PlanController.reverseDimensionLine(this.dimensionLine);
                PlanController.moveDimensionLinePoint(this.dimensionLine, this.oldX, this.oldY, !this.startPoint);
            } else {
                PlanController.moveDimensionLinePoint(this.dimensionLine, this.oldX, this.oldY, this.startPoint);
            }
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.dimensionLine].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            if (this.reversed){
                PlanController.moveDimensionLinePoint(this.dimensionLine, this.newX, this.newY, !this.startPoint);
                PlanController.reverseDimensionLine(this.dimensionLine);
            } else {
                PlanController.moveDimensionLinePoint(this.dimensionLine, this.newX, this.newY, this.startPoint);
            }
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.dimensionLine].slice(0));
        }
    }
    DimensionLineResizingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DimensionLineResizingUndoableEdit";
    DimensionLineResizingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for dimension line offset modification.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldOffset
     * @param {DimensionLine} dimensionLine
     * @param {number} newOffset
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class DimensionLineOffsetModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldOffset: number;

        dimensionLine: DimensionLine;

        newOffset: number;

        public constructor(controller: PlanController, preferences: any, oldOffset: number, dimensionLine: DimensionLine, newOffset: number) {
            super(preferences, PlanController, "undoDimensionLineOffsetName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldOffset === undefined) { this.oldOffset = 0; }
            if (this.dimensionLine === undefined) { this.dimensionLine = null; }
            if (this.newOffset === undefined) { this.newOffset = 0; }
            this.controller = controller;
            this.oldOffset = oldOffset;
            this.dimensionLine = dimensionLine;
            this.newOffset = newOffset;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.dimensionLine.setOffset(this.oldOffset);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.dimensionLine].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.dimensionLine.setOffset(this.newOffset);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.dimensionLine].slice(0));
        }
    }
    DimensionLineOffsetModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DimensionLineOffsetModificationUndoableEdit";
    DimensionLineOffsetModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for the pitch angle modification of a dimension line.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldPitch
     * @param {DimensionLine} dimensionLine
     * @param {number} newPitch
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class DimensionLinePitchRotationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldPitch: number;

        dimensionLine: DimensionLine;

        newPitch: number;

        public constructor(controller: PlanController, preferences: any, oldPitch: number, dimensionLine: DimensionLine, newPitch: number) {
            super(preferences, PlanController, "undoDimensionLineRotationName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldPitch === undefined) { this.oldPitch = 0; }
            if (this.dimensionLine === undefined) { this.dimensionLine = null; }
            if (this.newPitch === undefined) { this.newPitch = 0; }
            this.controller = controller;
            this.oldPitch = oldPitch;
            this.dimensionLine = dimensionLine;
            this.newPitch = newPitch;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.dimensionLine.setPitch(this.oldPitch);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.dimensionLine].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.dimensionLine.setPitch(this.newPitch);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.dimensionLine].slice(0));
        }
    }
    DimensionLinePitchRotationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DimensionLinePitchRotationUndoableEdit";
    DimensionLinePitchRotationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for dimension line height resizing.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldHeight
     * @param {DimensionLine} dimensionLine
     * @param {number} newHeight
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class DimensionLineHeightResizingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldHeight: number;

        dimensionLine: DimensionLine;

        newHeight: number;

        public constructor(controller: PlanController, preferences: any, oldHeight: number, dimensionLine: DimensionLine, newHeight: number) {
            super(preferences, PlanController, "undoDimensionLineHeightResizeName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldHeight === undefined) { this.oldHeight = 0; }
            if (this.dimensionLine === undefined) { this.dimensionLine = null; }
            if (this.newHeight === undefined) { this.newHeight = 0; }
            this.controller = controller;
            this.oldHeight = oldHeight;
            this.dimensionLine = dimensionLine;
            this.newHeight = newHeight;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.dimensionLine.setElevationEnd(this.dimensionLine.getElevationStart() + this.oldHeight);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.dimensionLine].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.dimensionLine.setElevationEnd(this.dimensionLine.getElevationStart() + this.newHeight);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.dimensionLine].slice(0));
        }
    }
    DimensionLineHeightResizingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DimensionLineHeightResizingUndoableEdit";
    DimensionLineHeightResizingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for dimension label elevation modification.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldElevation
     * @param {DimensionLine} dimensionLine
     * @param {number} newElevation
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class DimensionLineElevationModificationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldElevation: number;

        dimensionLine: DimensionLine;

        newElevation: number;

        public constructor(controller: PlanController, preferences: any, oldElevation: number, dimensionLine: DimensionLine, newElevation: number) {
            super(preferences, PlanController, oldElevation < newElevation ? "undoDimensionLineRaiseName" : "undoDimensionLineLowerName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldElevation === undefined) { this.oldElevation = 0; }
            if (this.dimensionLine === undefined) { this.dimensionLine = null; }
            if (this.newElevation === undefined) { this.newElevation = 0; }
            this.controller = controller;
            this.oldElevation = oldElevation;
            this.dimensionLine = dimensionLine;
            this.newElevation = newElevation;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.dimensionLine.setElevationStart(this.oldElevation);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.dimensionLine].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.dimensionLine.setElevationStart(this.newElevation);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.dimensionLine].slice(0));
        }
    }
    DimensionLineElevationModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DimensionLineElevationModificationUndoableEdit";
    DimensionLineElevationModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for polyline resizing.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldX
     * @param {number} oldY
     * @param {Polyline} polyline
     * @param {number} pointIndex
     * @param {number} newX
     * @param {number} newY
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class PolylineResizingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldX: number;

        oldY: number;

        polyline: Polyline;

        pointIndex: number;

        newX: number;

        newY: number;

        public constructor(controller: PlanController, preferences: any, oldX: number, oldY: number, polyline: Polyline, pointIndex: number, newX: number, newY: number) {
            super(preferences, PlanController, "undoPolylineResizeName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldX === undefined) { this.oldX = 0; }
            if (this.oldY === undefined) { this.oldY = 0; }
            if (this.polyline === undefined) { this.polyline = null; }
            if (this.pointIndex === undefined) { this.pointIndex = 0; }
            if (this.newX === undefined) { this.newX = 0; }
            if (this.newY === undefined) { this.newY = 0; }
            this.controller = controller;
            this.oldX = oldX;
            this.oldY = oldY;
            this.polyline = polyline;
            this.pointIndex = pointIndex;
            this.newX = newX;
            this.newY = newY;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.polyline.setPoint(this.oldX, this.oldY, this.pointIndex);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.polyline].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.polyline.setPoint(this.newX, this.newY, this.pointIndex);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.polyline].slice(0));
        }
    }
    PolylineResizingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PolylineResizingUndoableEdit";
    PolylineResizingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for compass rotation.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldNorthDirection
     * @param {Compass} compass
     * @param {number} newNorthDirection
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class CompassRotationUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldNorthDirection: number;

        compass: Compass;

        newNorthDirection: number;

        public constructor(controller: PlanController, preferences: any, oldNorthDirection: number, compass: Compass, newNorthDirection: number) {
            super(preferences, PlanController, "undoCompassRotationName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldNorthDirection === undefined) { this.oldNorthDirection = 0; }
            if (this.compass === undefined) { this.compass = null; }
            if (this.newNorthDirection === undefined) { this.newNorthDirection = 0; }
            this.controller = controller;
            this.compass = compass;
            this.newNorthDirection = newNorthDirection;
            this.oldNorthDirection = oldNorthDirection;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.compass.setNorthDirection(this.oldNorthDirection);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.compass].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.compass.setNorthDirection(this.newNorthDirection);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.compass].slice(0));
        }
    }
    CompassRotationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.CompassRotationUndoableEdit";
    CompassRotationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for compass resizing.
     * @param {PlanController} controller
     * @param {UserPreferences} preferences
     * @param {number} oldDiameter
     * @param {Compass} compass
     * @param {number} newDiameter
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class CompassResizingUndoableEdit extends LocalizedUndoableEdit {
        controller: PlanController;

        oldDiameter: number;

        compass: Compass;

        newDiameter: number;

        public constructor(controller: PlanController, preferences: any, oldDiameter: number, compass: Compass, newDiameter: number) {
            super(preferences, PlanController, "undoCompassResizeName");
            if (this.controller === undefined) { this.controller = null; }
            if (this.oldDiameter === undefined) { this.oldDiameter = 0; }
            if (this.compass === undefined) { this.compass = null; }
            if (this.newDiameter === undefined) { this.newDiameter = 0; }
            this.controller = controller;
            this.oldDiameter = oldDiameter;
            this.compass = compass;
            this.newDiameter = newDiameter;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.compass.setDiameter(this.oldDiameter);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.compass].slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.compass.setDiameter(this.newDiameter);
            this.controller.selectAndShowItems$java_util_List(/* asList */[this.compass].slice(0));
        }
    }
    CompassResizingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.CompassResizingUndoableEdit";
    CompassResizingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Stores the size of a resized piece of furniture.
     * @param {HomePieceOfFurniture} piece
     * @class
     */
    export class ResizedPieceOfFurniture {
        piece: HomePieceOfFurniture;

        x: number;

        y: number;

        width: number;

        depth: number;

        height: number;

        doorOrWindowBoundToWall: boolean;

        groupFurnitureX: number[];

        groupFurnitureY: number[];

        groupFurnitureWidth: number[];

        groupFurnitureDepth: number[];

        groupFurnitureHeight: number[];

        public constructor(piece: HomePieceOfFurniture) {
            if (this.piece === undefined) { this.piece = null; }
            if (this.x === undefined) { this.x = 0; }
            if (this.y === undefined) { this.y = 0; }
            if (this.width === undefined) { this.width = 0; }
            if (this.depth === undefined) { this.depth = 0; }
            if (this.height === undefined) { this.height = 0; }
            if (this.doorOrWindowBoundToWall === undefined) { this.doorOrWindowBoundToWall = false; }
            if (this.groupFurnitureX === undefined) { this.groupFurnitureX = null; }
            if (this.groupFurnitureY === undefined) { this.groupFurnitureY = null; }
            if (this.groupFurnitureWidth === undefined) { this.groupFurnitureWidth = null; }
            if (this.groupFurnitureDepth === undefined) { this.groupFurnitureDepth = null; }
            if (this.groupFurnitureHeight === undefined) { this.groupFurnitureHeight = null; }
            this.piece = piece;
            this.x = piece.getX();
            this.y = piece.getY();
            this.width = piece.getWidth();
            this.depth = piece.getDepth();
            this.height = piece.getHeight();
            this.doorOrWindowBoundToWall = (piece != null && piece instanceof <any>HomeDoorOrWindow) && (<HomeDoorOrWindow>piece).isBoundToWall();
            if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                const groupFurniture: Array<HomePieceOfFurniture> = (<HomeFurnitureGroup>piece).getAllFurniture();
                this.groupFurnitureX = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>groupFurniture.length));
                this.groupFurnitureY = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>groupFurniture.length));
                this.groupFurnitureWidth = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>groupFurniture.length));
                this.groupFurnitureDepth = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>groupFurniture.length));
                this.groupFurnitureHeight = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>groupFurniture.length));
                for(let i: number = 0; i < /* size */(<number>groupFurniture.length); i++) {{
                    const groupPiece: HomePieceOfFurniture = /* get */groupFurniture[i];
                    this.groupFurnitureX[i] = groupPiece.getX();
                    this.groupFurnitureY[i] = groupPiece.getY();
                    this.groupFurnitureWidth[i] = groupPiece.getWidth();
                    this.groupFurnitureDepth[i] = groupPiece.getDepth();
                    this.groupFurnitureHeight[i] = groupPiece.getHeight();
                };}
            } else {
                this.groupFurnitureX = null;
                this.groupFurnitureY = null;
                this.groupFurnitureWidth = null;
                this.groupFurnitureDepth = null;
                this.groupFurnitureHeight = null;
            }
        }

        public getPieceOfFurniture(): HomePieceOfFurniture {
            return this.piece;
        }

        public getWidth(): number {
            return this.width;
        }

        public getDepth(): number {
            return this.depth;
        }

        public getHeight(): number {
            return this.height;
        }

        public isDoorOrWindowBoundToWall(): boolean {
            return this.doorOrWindowBoundToWall;
        }

        public reset() {
            this.piece.setX(this.x);
            this.piece.setY(this.y);
            ResizedPieceOfFurniture.setPieceOfFurnitureSize(this.piece, this.width, this.depth, this.height);
            if (this.piece != null && this.piece instanceof <any>HomeDoorOrWindow){
                (<HomeDoorOrWindow>this.piece).setBoundToWall(this.doorOrWindowBoundToWall);
            }
            if (this.piece != null && this.piece instanceof <any>HomeFurnitureGroup){
                const groupFurniture: Array<HomePieceOfFurniture> = (<HomeFurnitureGroup>this.piece).getAllFurniture();
                for(let i: number = 0; i < /* size */(<number>groupFurniture.length); i++) {{
                    const groupPiece: HomePieceOfFurniture = /* get */groupFurniture[i];
                    if (this.piece.isResizable()){
                        groupPiece.setX(this.groupFurnitureX[i]);
                        groupPiece.setY(this.groupFurnitureY[i]);
                        ResizedPieceOfFurniture.setPieceOfFurnitureSize(groupPiece, this.groupFurnitureWidth[i], this.groupFurnitureDepth[i], this.groupFurnitureHeight[i]);
                    }
                };}
            }
        }

        public static setPieceOfFurnitureSize(piece: HomePieceOfFurniture, width: number, depth: number, height: number) {
            // Java's float parameters, quotient and products (PlanController.java:8731-8754, defect 478)
            width = Math.fround(width);
            depth = Math.fround(depth);
            height = Math.fround(height);
            if (piece.isHorizontallyRotated()){
                const scale: number = Math.fround(width / piece.getWidth());
                piece.scale(scale);
                piece.setWidthInPlan(scale * piece.getWidthInPlan());
                piece.setDepthInPlan(scale * piece.getDepthInPlan());
                piece.setHeightInPlan(scale * piece.getHeightInPlan());
                if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                    {
                        let array = (<HomeFurnitureGroup>piece).getAllFurniture();
                        for(let index = 0; index < array.length; index++) {
                            let childPiece = array[index];
                            {
                                childPiece.setWidthInPlan(scale * childPiece.getWidthInPlan());
                                childPiece.setDepthInPlan(scale * childPiece.getDepthInPlan());
                                childPiece.setHeightInPlan(scale * childPiece.getHeightInPlan());
                            }
                        }
                    }
                }
            } else {
                const widthInPlan: number = Math.fround(piece.getWidthInPlan() * width) / piece.getWidth();
                piece.setWidth(width);
                piece.setWidthInPlan(widthInPlan);
                const depthInPlan: number = Math.fround(piece.getDepthInPlan() * depth) / piece.getDepth();
                piece.setDepth(depth);
                piece.setDepthInPlan(depthInPlan);
                const heightInPlan: number = Math.fround(piece.getHeightInPlan() * height) / piece.getHeight();
                piece.setHeight(height);
                piece.setHeightInPlan(heightInPlan);
                if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                    {
                        let array = (<HomeFurnitureGroup>piece).getAllFurniture();
                        for(let index = 0; index < array.length; index++) {
                            let childPiece = array[index];
                            {
                                childPiece.setWidthInPlan(childPiece.getWidth());
                                childPiece.setDepthInPlan(childPiece.getDepth());
                                childPiece.setHeightInPlan(childPiece.getHeight());
                            }
                        }
                    }
                }
            }
        }
    }
    ResizedPieceOfFurniture["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.ResizedPieceOfFurniture";


    /**
     * Stores the walls at start and at end of a given wall. This data are useful
     * to add a collection of walls after an undo/redo delete operation.
     * @param {Wall} wall
     * @class
     */
    export class JoinedWall {
        wall: Wall;

        level: Level;

        xStart: number;

        yStart: number;

        xEnd: number;

        yEnd: number;

        wallAtStart: Wall;

        wallAtEnd: Wall;

        joinedAtEndOfWallAtStart: boolean;

        joinedAtStartOfWallAtEnd: boolean;

        public constructor(wall: Wall) {
            if (this.wall === undefined) { this.wall = null; }
            if (this.level === undefined) { this.level = null; }
            if (this.xStart === undefined) { this.xStart = 0; }
            if (this.yStart === undefined) { this.yStart = 0; }
            if (this.xEnd === undefined) { this.xEnd = 0; }
            if (this.yEnd === undefined) { this.yEnd = 0; }
            if (this.wallAtStart === undefined) { this.wallAtStart = null; }
            if (this.wallAtEnd === undefined) { this.wallAtEnd = null; }
            if (this.joinedAtEndOfWallAtStart === undefined) { this.joinedAtEndOfWallAtStart = false; }
            if (this.joinedAtStartOfWallAtEnd === undefined) { this.joinedAtStartOfWallAtEnd = false; }
            this.wall = wall;
            this.level = wall.getLevel();
            this.xStart = wall.getXStart();
            this.xEnd = wall.getXEnd();
            this.yStart = wall.getYStart();
            this.yEnd = wall.getYEnd();
            this.wallAtStart = wall.getWallAtStart();
            this.joinedAtEndOfWallAtStart = this.wallAtStart != null && this.wallAtStart.getWallAtEnd() === wall;
            this.wallAtEnd = wall.getWallAtEnd();
            this.joinedAtStartOfWallAtEnd = this.wallAtEnd != null && this.wallAtEnd.getWallAtStart() === wall;
        }

        public getWall(): Wall {
            return this.wall;
        }

        public getLevel(): Level {
            return this.level;
        }

        public getXStart(): number {
            return this.xStart;
        }

        public getYStart(): number {
            return this.yStart;
        }

        public getXEnd(): number {
            return this.xEnd;
        }

        public getYEnd(): number {
            return this.yEnd;
        }

        public getWallAtEnd(): Wall {
            return this.wallAtEnd;
        }

        public getWallAtStart(): Wall {
            return this.wallAtStart;
        }

        public isJoinedAtEndOfWallAtStart(): boolean {
            return this.joinedAtEndOfWallAtStart;
        }

        public isJoinedAtStartOfWallAtEnd(): boolean {
            return this.joinedAtStartOfWallAtEnd;
        }

        /**
         * A helper method that builds an array of <code>JoinedWall</code> objects
         * for a given list of walls.
         * @param {Wall[]} walls
         * @return {com.eteks.sweethome3d.viewcontroller.PlanController.JoinedWall[]}
         */
        public static getJoinedWalls(walls: Array<Wall>): PlanController.JoinedWall[] {
            const joinedWalls: PlanController.JoinedWall[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>walls.length));
            for(let i: number = 0; i < joinedWalls.length; i++) {{
                joinedWalls[i] = new PlanController.JoinedWall(/* get */walls[i]);
            };}
            return joinedWalls;
        }

        /**
         * A helper method that builds a list of <code>Wall</code> objects
         * for a given array of <code>JoinedWall</code> objects.
         * @param {com.eteks.sweethome3d.viewcontroller.PlanController.JoinedWall[]} joinedWalls
         * @return {Wall[]}
         */
        public static getWalls(joinedWalls: PlanController.JoinedWall[]): Array<Wall> {
            const walls: Wall[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(joinedWalls.length);
            for(let i: number = 0; i < joinedWalls.length; i++) {{
                walls[i] = joinedWalls[i].getWall();
            };}
            return /* asList */walls.slice(0);
        }
    }
    JoinedWall["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.JoinedWall";


    /**
     * A point which coordinates are computed with an angle magnetism algorithm.
     * @param {number} xStart
     * @param {number} yStart
     * @param {number} x
     * @param {number} y
     * @param {LengthUnit} unit
     * @param {number} maxLengthDelta
     * @param {number} circleSteps
     * @class
     */
    export class PointWithAngleMagnetism {
        static CIRCLE_STEPS_15_DEG: number = 24;

        x: number = 0;

        y: number = 0;

        angle: number = 0;

        /**
         * Create a point that applies angle magnetism to point (<code>x</code>, <code>y</code>).
         * Point end coordinates stored at object initialization may be different from x or y,
         * to match the closest point belonging to one of the radius of a circle centered at
         * (<code>xStart</code>, <code>yStart</code>), each radius being a multiple of 360 / <code>circleSteps</code> degrees
         * (15 degrees when <code>circleSteps</code> is omitted, as Java's six-parameter constructor).
         * The length of the line joining (<code>xStart</code>, <code>yStart</code>) to the computed
         * point is approximated depending on the current <code>unit</code> and scale.
         */
        public constructor(xStart: number, yStart: number, x: number, y: number, unit: LengthUnit, maxLengthDelta: number, circleSteps: number = PointWithAngleMagnetism.CIRCLE_STEPS_15_DEG) {
            // Java's float parameters, differences, casts and sums (PlanController.java:8890-8957, defect 479)
            xStart = Math.fround(xStart);
            yStart = Math.fround(yStart);
            x = Math.fround(x);
            y = Math.fround(y);
            maxLengthDelta = Math.fround(maxLengthDelta);
            this.x = x;
            this.y = y;
            if (xStart === x){
                const magnetizedLength: number = unit.getMagnetizedLength(Math.abs(Math.fround(yStart - y)), maxLengthDelta);
                this.y = Math.fround(yStart + Math.fround(magnetizedLength * /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(y - yStart)));
            } else if (yStart === y){
                const magnetizedLength: number = unit.getMagnetizedLength(Math.abs(Math.fround(xStart - x)), maxLengthDelta);
                this.x = Math.fround(xStart + Math.fround(magnetizedLength * /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(x - xStart)));
            } else {
                const angleStep: number = 2 * Math.PI / circleSteps;
                const angle: number = Math.atan2(Math.fround(yStart - y), Math.fround(x - xStart));
                const previousStepAngle: number = Math.floor(angle / angleStep) * angleStep;
                let angle1: number;
                let tanAngle1: number;
                let angle2: number;
                let tanAngle2: number;
                if (Math.tan(angle) > 0){
                    angle1 = previousStepAngle;
                    tanAngle1 = Math.tan(previousStepAngle);
                    angle2 = previousStepAngle + angleStep;
                    tanAngle2 = Math.tan(previousStepAngle + angleStep);
                } else {
                    angle1 = previousStepAngle + angleStep;
                    tanAngle1 = Math.tan(previousStepAngle + angleStep);
                    angle2 = previousStepAngle;
                    tanAngle2 = Math.tan(previousStepAngle);
                }
                const firstQuarterTanAngle1: number = Math.abs(tanAngle1);
                const firstQuarterTanAngle2: number = Math.abs(tanAngle2);
                const xEnd1: number = Math.abs(Math.fround(xStart - x));
                const yEnd2: number = Math.abs(Math.fround(yStart - y));
                let xEnd2: number = 0;
                if (firstQuarterTanAngle2 > 1.0E-10){
                    xEnd2 = Math.fround(yEnd2 / firstQuarterTanAngle2);
                }
                let yEnd1: number = 0;
                if (firstQuarterTanAngle1 < 1.0E10){
                    yEnd1 = Math.fround(xEnd1 * firstQuarterTanAngle1);
                }
                let magnetismAngle: number;
                if (Math.abs(Math.fround(xEnd2 - xEnd1)) < Math.abs(Math.fround(yEnd1 - yEnd2))){
                    magnetismAngle = angle2;
                    this.x = Math.fround(xStart + Math.fround(Math.fround(yStart - y) / tanAngle2));
                } else {
                    magnetismAngle = angle1;
                    this.y = Math.fround(yStart - Math.fround(Math.fround(x - xStart) * tanAngle1));
                }
                const magnetizedLength: number = unit.getMagnetizedLength(Math.fround(java.awt.geom.Point2D.distance(xStart, yStart, this.x, this.y)), maxLengthDelta);
                this.x = Math.fround(xStart + Math.fround(magnetizedLength * Math.cos(magnetismAngle)));
                this.y = Math.fround(yStart - Math.fround(magnetizedLength * Math.sin(magnetismAngle)));
                this.angle = Math.fround(magnetismAngle);
            }
        }

        /**
         * Returns the abscissa of end point.
         * @return {number}
         */
        public getX(): number {
            return this.x;
        }

        /**
         * Sets the abscissa of end point.
         * @param {number} x
         */
        setX(x: number) {
            this.x = Math.fround(x);
        }

        /**
         * Returns the ordinate of end point.
         * @return {number}
         */
        public getY(): number {
            return this.y;
        }

        /**
         * Sets the ordinate of end point.
         * @param {number} y
         */
        setY(y: number) {
            this.y = Math.fround(y);
        }

        getAngle(): number {
            return this.angle;
        }
    }
    PointWithAngleMagnetism["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PointWithAngleMagnetism";


    /**
     * A point which coordinates are equal to the closest point of a wall or a room.
     * @param {Room} editedRoom
     * @param {number} editedPointIndex
     * @param {number} x
     * @param {number} y
     * @class
     */
    export class PointMagnetizedToClosestWallOrRoomPoint {
        public __parent: any;
        x: number = 0;

        y: number = 0;

        magnetized: boolean = false;

        /**
         * Creates a point that applies magnetism to point (<code>x</code>, <code>y</code>).
         * If this point is close to a point of a wall corner or of a room, it will be initialiazed to its coordinates.
         * Java's two constructors: (<code>x</code>, <code>y</code>) is (<code>null</code>, -1, <code>x</code>, <code>y</code>).
         */
        public constructor(__parent: any, x: number, y: number);
        public constructor(__parent: any, editedRoom: Room, editedPointIndex: number, x: number, y: number);
        public constructor(__parent: any, editedRoomOrX: Room | number, editedPointIndexOrY: number, x?: number, y?: number) {
            if (arguments.length === 3) {
                this.magnetize(__parent, null, -1, editedRoomOrX as number, editedPointIndexOrY);
            } else {
                this.magnetize(__parent, editedRoomOrX as Room, editedPointIndexOrY, x, y);
            }
        }

        /**
         * Java's four-parameter constructor, which the two-parameter one calls with <code>null</code> and -1.
         */
        magnetize(__parent: PlanController, editedRoom: Room, editedPointIndex: number, x: number, y: number) {
            // Java's float parameters and the float square of the margin (PlanController.java:9188-9206, defect 482)
            x = Math.fround(x);
            y = Math.fround(y);
            const margin: number = __parent.getSelectionMargin();
            let smallestDistance: number = 1.7976931348623157E308;
            {
                let array = __parent.getRoomPathsFromWalls();
                for(let index = 0; index < array.length; index++) {
                    let roomPath = array[index];
                    {
                        smallestDistance = this.updateMagnetizedPoint(-1, x, y, smallestDistance, __parent.getPathPoints(roomPath, false));
                    }
                }
            }
            {
                let array = __parent.getDetectableRoomsAtSelectedLevel();
                for(let index = 0; index < array.length; index++) {
                    let room = array[index];
                    {
                        smallestDistance = this.updateMagnetizedPoint(room === editedRoom ? editedPointIndex : -1, x, y, smallestDistance, room.getPoints());
                    }
                }
            }
            this.magnetized = smallestDistance <= Math.fround(margin * margin);
            if (!this.magnetized){
                this.x = x;
                this.y = y;
            }
        }

        updateMagnetizedPoint(editedPointIndex: number, x: number, y: number, smallestDistance: number, points: number[][]): number {
            x = Math.fround(x);
            y = Math.fround(y);
            for(let i: number = 0; i < points.length; i++) {{
                if (i !== editedPointIndex){
                    const distance: number = java.awt.geom.Point2D.distanceSq(points[i][0], points[i][1], x, y);
                    if (distance < smallestDistance){
                        this.x = points[i][0];
                        this.y = points[i][1];
                        smallestDistance = distance;
                    }
                }
            };}
            return smallestDistance;
        }

        /**
         * Returns the abscissa of end point computed with magnetism.
         * @return {number}
         */
        public getX(): number {
            return this.x;
        }

        /**
         * Returns the ordinate of end point computed with magnetism.
         * @return {number}
         */
        public getY(): number {
            return this.y;
        }

        public isMagnetized(): boolean {
            return this.magnetized;
        }
    }
    PointMagnetizedToClosestWallOrRoomPoint["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PointMagnetizedToClosestWallOrRoomPoint";


    /**
     * Controller state classes super class.
     * @class
     */
    export abstract class ControllerState {
        public enter() {
        }

        public exit() {
        }

        public abstract getMode(): PlanController.Mode;

        public setMode(mode: PlanController.Mode) {
        }

        public isModificationState(): boolean {
            return false;
        }

        public isBasePlanModificationState(): boolean {
            return false;
        }

        public deleteSelection() {
        }

        public escape() {
        }

        public moveSelection(dx: number, dy: number) {
        }

        public toggleMagnetism(magnetismToggled: boolean) {
        }

        public setAlignmentActivated(alignmentActivated: boolean) {
        }

        public setDuplicationActivated(duplicationActivated: boolean) {
        }

        public setEditionActivated(editionActivated: boolean) {
        }

        public updateEditableProperty(editableField: any, value: any) {
        }

        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
        }

        public releaseMouse(x: number, y: number) {
        }

        public moveMouse(x: number, y: number) {
        }

        public zoom(factor: number) {
        }

        constructor() {
        }
    }
    ControllerState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.ControllerState";


    /**
     * A point with coordinates computed with angle and wall points magnetism.
     * @param {Wall} editedWall
     * @param {number} xWall
     * @param {number} yWall
     * @param {number} x
     * @param {number} y
     * @class
     * @extends PlanController.PointWithAngleMagnetism
     */
    export class WallPointWithAngleMagnetism extends PlanController.PointWithAngleMagnetism {
        public __parent: any;
        public constructor(__parent: any, editedWall: Wall, xWall: number, yWall: number, x: number, y: number) {
            // Java's float parameters, margin, differences and casts (PlanController.java:9003-9086, defect 480)
            xWall = Math.fround(xWall);
            yWall = Math.fround(yWall);
            x = Math.fround(x);
            y = Math.fround(y);
            super(xWall, yWall, x, y, __parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), __parent.getView().getPixelLength());
            this.__parent = __parent;
            const margin: number = Math.fround(PlanController.PIXEL_MARGIN / __parent.getScale());
            let deltaXToClosestWall: number = Infinity;
            let deltaYToClosestWall: number = Infinity;
            let xClosestWall: number = 0;
            let yClosestWall: number = 0;
            {
                let array = __parent.getDetectableWallsAtSelectedLevel();
                for(let index = 0; index < array.length; index++) {
                    let wall = array[index];
                    {
                        if (wall !== editedWall){
                            if (Math.abs(Math.fround(this.getX() - wall.getXStart())) < margin && (editedWall == null || !this.equalsWallPoint(wall.getXStart(), wall.getYStart(), editedWall))){
                                if (Math.abs(deltaYToClosestWall) > Math.abs(Math.fround(this.getY() - wall.getYStart()))){
                                    xClosestWall = wall.getXStart();
                                    deltaYToClosestWall = Math.fround(this.getY() - yClosestWall);
                                }
                            } else if (Math.abs(Math.fround(this.getX() - wall.getXEnd())) < margin && (editedWall == null || !this.equalsWallPoint(wall.getXEnd(), wall.getYEnd(), editedWall))){
                                if (Math.abs(deltaYToClosestWall) > Math.abs(Math.fround(this.getY() - wall.getYEnd()))){
                                    xClosestWall = wall.getXEnd();
                                    deltaYToClosestWall = Math.fround(this.getY() - yClosestWall);
                                }
                            }
                            if (Math.abs(Math.fround(this.getY() - wall.getYStart())) < margin && (editedWall == null || !this.equalsWallPoint(wall.getXStart(), wall.getYStart(), editedWall))){
                                if (Math.abs(deltaXToClosestWall) > Math.abs(Math.fround(this.getX() - wall.getXStart()))){
                                    yClosestWall = wall.getYStart();
                                    deltaXToClosestWall = Math.fround(this.getX() - xClosestWall);
                                }
                            } else if (Math.abs(Math.fround(this.getY() - wall.getYEnd())) < margin && (editedWall == null || !this.equalsWallPoint(wall.getXEnd(), wall.getYEnd(), editedWall))){
                                if (Math.abs(deltaXToClosestWall) > Math.abs(Math.fround(this.getX() - wall.getXEnd()))){
                                    yClosestWall = wall.getYEnd();
                                    deltaXToClosestWall = Math.fround(this.getX() - xClosestWall);
                                }
                            }
                        }
                    }
                }
            }
            if (editedWall != null){
                const alpha: number = -Math.tan(this.getAngle());
                const beta: number = Math.abs(alpha) < 1.0E10 ? yWall - alpha * xWall : Infinity;
                if (deltaXToClosestWall !== Infinity && Math.abs(alpha) > 1.0E-10){
                    const newX: number = Math.fround((yClosestWall - beta) / alpha);
                    if (java.awt.geom.Point2D.distanceSq(this.getX(), this.getY(), newX, yClosestWall) <= Math.fround(margin * margin)){
                        this.setX(newX);
                        this.setY(yClosestWall);
                        return;
                    }
                }
                if (deltaYToClosestWall !== Infinity && beta !== Infinity){
                    const newY: number = Math.fround(alpha * xClosestWall + beta);
                    if (java.awt.geom.Point2D.distanceSq(this.getX(), this.getY(), xClosestWall, newY) <= Math.fround(margin * margin)){
                        this.setX(xClosestWall);
                        this.setY(newY);
                    }
                }
            } else {
                if (deltaXToClosestWall !== Infinity){
                    this.setY(yClosestWall);
                }
                if (deltaYToClosestWall !== Infinity){
                    this.setX(xClosestWall);
                }
            }
        }

        /**
         * Returns <code>true</code> if <code>wall</code> start or end point
         * equals the point (<code>x</code>, <code>y</code>).
         * @param {number} x
         * @param {number} y
         * @param {Wall} wall
         * @return {boolean}
         * @private
         */
        equalsWallPoint(x: number, y: number, wall: Wall): boolean {
            x = Math.fround(x);
            y = Math.fround(y);
            return x === wall.getXStart() && y === wall.getYStart() || x === wall.getXEnd() && y === wall.getYEnd();
        }
    }
    WallPointWithAngleMagnetism["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.WallPointWithAngleMagnetism";


    /**
     * A point with coordinates computed with angle and room points magnetism.
     * @param {Room} editedRoom
     * @param {number} editedPointIndex
     * @param {number} xRoom
     * @param {number} yRoom
     * @param {number} x
     * @param {number} y
     * @class
     * @extends PlanController.PointWithAngleMagnetism
     */
    export class RoomPointWithAngleMagnetism extends PlanController.PointWithAngleMagnetism {
        public __parent: any;
        public constructor(__parent: any, editedRoom: Room, editedPointIndex: number, xRoom: number, yRoom: number, x: number, y: number) {
            // Java's float parameters, margin, differences and casts (PlanController.java:9093-9169, defect 481)
            xRoom = Math.fround(xRoom);
            yRoom = Math.fround(yRoom);
            x = Math.fround(x);
            y = Math.fround(y);
            super(xRoom, yRoom, x, y, __parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), __parent.getView().getPixelLength());
            this.__parent = __parent;
            const planScale: number = __parent.getScale();
            const margin: number = Math.fround(PlanController.PIXEL_MARGIN / planScale);
            let deltaXToClosestObject: number = Infinity;
            let deltaYToClosestObject: number = Infinity;
            let xClosestObject: number = 0;
            let yClosestObject: number = 0;
            {
                let array = __parent.getDetectableRoomsAtSelectedLevel();
                for(let index = 0; index < array.length; index++) {
                    let room = array[index];
                    {
                        const roomPoints: number[][] = room.getPoints();
                        for(let i: number = 0; i < roomPoints.length; i++) {{
                            if (editedPointIndex === -1 || (i !== editedPointIndex && roomPoints.length > 2)){
                                if (Math.abs(Math.fround(this.getX() - roomPoints[i][0])) < margin && Math.abs(deltaYToClosestObject) > Math.abs(Math.fround(this.getY() - roomPoints[i][1]))){
                                    xClosestObject = roomPoints[i][0];
                                    deltaYToClosestObject = Math.fround(this.getY() - roomPoints[i][1]);
                                }
                                if (Math.abs(Math.fround(this.getY() - roomPoints[i][1])) < margin && Math.abs(deltaXToClosestObject) > Math.abs(Math.fround(this.getX() - roomPoints[i][0]))){
                                    yClosestObject = roomPoints[i][1];
                                    deltaXToClosestObject = Math.fround(this.getX() - roomPoints[i][0]);
                                }
                            }
                        };}
                    }
                }
            }
            {
                let array = __parent.getDetectableWallsAtSelectedLevel();
                for(let index = 0; index < array.length; index++) {
                    let wall = array[index];
                    {
                        let wallPoints: number[][] = wall.getPoints();
                        wallPoints = [wallPoints[0], wallPoints[(wallPoints.length / 2|0) - 1], wallPoints[(wallPoints.length / 2|0)], wallPoints[wallPoints.length - 1]];
                        for(let i: number = 0; i < wallPoints.length; i++) {{
                            if (Math.abs(Math.fround(this.getX() - wallPoints[i][0])) < margin && Math.abs(deltaYToClosestObject) > Math.abs(Math.fround(this.getY() - wallPoints[i][1]))){
                                xClosestObject = wallPoints[i][0];
                                deltaYToClosestObject = Math.fround(this.getY() - wallPoints[i][1]);
                            }
                            if (Math.abs(Math.fround(this.getY() - wallPoints[i][1])) < margin && Math.abs(deltaXToClosestObject) > Math.abs(Math.fround(this.getX() - wallPoints[i][0]))){
                                yClosestObject = wallPoints[i][1];
                                deltaXToClosestObject = Math.fround(this.getX() - wallPoints[i][0]);
                            }
                        };}
                    }
                }
            }
            if (editedRoom != null){
                const alpha: number = -Math.tan(this.getAngle());
                const beta: number = Math.abs(alpha) < 1.0E10 ? yRoom - alpha * xRoom : Infinity;
                if (deltaXToClosestObject !== Infinity && Math.abs(alpha) > 1.0E-10){
                    const newX: number = Math.fround((yClosestObject - beta) / alpha);
                    if (java.awt.geom.Point2D.distanceSq(this.getX(), this.getY(), newX, yClosestObject) <= Math.fround(margin * margin)){
                        this.setX(newX);
                        this.setY(yClosestObject);
                        return;
                    }
                }
                if (deltaYToClosestObject !== Infinity && beta !== Infinity){
                    const newY: number = Math.fround(alpha * xClosestObject + beta);
                    if (java.awt.geom.Point2D.distanceSq(this.getX(), this.getY(), xClosestObject, newY) <= Math.fround(margin * margin)){
                        this.setX(xClosestObject);
                        this.setY(newY);
                    }
                }
            } else {
                if (deltaXToClosestObject !== Infinity){
                    this.setY(yClosestObject);
                }
                if (deltaYToClosestObject !== Infinity){
                    this.setX(xClosestObject);
                }
            }
        }
    }
    RoomPointWithAngleMagnetism["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomPointWithAngleMagnetism";


    /**
     * A decorator on controller state, useful to change the behavior of an existing state.
     * @param {PlanController.ControllerState} state
     * @class
     * @extends PlanController.ControllerState
     */
    export abstract class ControllerStateDecorator extends PlanController.ControllerState {
        state: PlanController.ControllerState;

        public constructor(state: PlanController.ControllerState) {
            super();
            if (this.state === undefined) { this.state = null; }
            this.state = state;
        }

        /**
         * 
         */
        public enter() {
            this.state.enter();
        }

        /**
         * 
         */
        public exit() {
            this.state.exit();
        }

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return this.state.getMode();
        }

        /**
         * 
         * @param {PlanController.Mode} mode
         */
        public setMode(mode: PlanController.Mode) {
            this.state.setMode(mode);
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return this.state.isModificationState();
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return this.state.isBasePlanModificationState();
        }

        /**
         * 
         */
        public deleteSelection() {
            this.state.deleteSelection();
        }

        /**
         * 
         */
        public escape() {
            this.state.escape();
        }

        /**
         * 
         * @param {number} dx
         * @param {number} dy
         */
        public moveSelection(dx: number, dy: number) {
            this.state.moveSelection(dx, dy);
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.state.toggleMagnetism(magnetismToggled);
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.state.setAlignmentActivated(alignmentActivated);
        }

        /**
         * 
         * @param {boolean} duplicationActivated
         */
        public setDuplicationActivated(duplicationActivated: boolean) {
            this.state.setDuplicationActivated(duplicationActivated);
        }

        /**
         * 
         * @param {boolean} editionActivated
         */
        public setEditionActivated(editionActivated: boolean) {
            this.state.setEditionActivated(editionActivated);
        }

        /**
         * 
         * @param {string} editableField
         * @param {Object} value
         */
        public updateEditableProperty(editableField: any, value: any) {
            this.state.updateEditableProperty(editableField, value);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         * @param {number} clickCount
         * @param {boolean} shiftDown
         * @param {boolean} duplicationActivated
         */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
            this.state.pressMouse(x, y, clickCount, shiftDown, duplicationActivated);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.state.releaseMouse(x, y);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            this.state.moveMouse(x, y);
        }

        /**
         * 
         * @param {number} factor
         */
        public zoom(factor: number) {
            this.state.zoom(factor);
        }
    }
    ControllerStateDecorator["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.ControllerStateDecorator";


    /**
     * Abstract state able to manage the transition to other modes.
     * @extends PlanController.ControllerState
     * @class
     */
    export abstract class AbstractModeChangeState extends PlanController.ControllerState {
        public __parent: any;
        /**
         * 
         * @param {PlanController.Mode} mode
         */
        public setMode(mode: PlanController.Mode) {
            if (mode === PlanController.Mode.SELECTION_$LI$()){
                this.__parent.setState(this.__parent.getSelectionState());
            } else if (mode === PlanController.Mode.PANNING_$LI$()){
                this.__parent.setState(this.__parent.getPanningState());
            } else if (mode === PlanController.Mode.WALL_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getWallCreationState());
            } else if (mode === PlanController.Mode.ROOM_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getRoomCreationState());
            } else if (mode === PlanController.Mode.POLYLINE_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getPolylineCreationState());
            } else if (mode === PlanController.Mode.DIMENSION_LINE_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getDimensionLineCreationState());
            } else if (mode === PlanController.Mode.LABEL_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getLabelCreationState());
            }
        }

        /**
         * 
         */
        public deleteSelection() {
            this.__parent.deleteItems(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems());
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {number} dx
         * @param {number} dy
         */
        public moveSelection(dx: number, dy: number) {
            this.__parent.moveAndShowSelectedItems(dx, dy);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {number} factor
         */
        public zoom(factor: number) {
            this.__parent.setScale(this.__parent.getScale() * factor);
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }
    }
    AbstractModeChangeState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.AbstractModeChangeState";


    /**
     * Move selection state. This state manages the move of current selected items
     * with mouse and the selection of one item, if mouse isn't moved while button
     * is depressed. If duplication is activated during the move of the mouse,
     * moved items are duplicated first.
     * @extends PlanController.ControllerState
     * @class
     */
    export class SelectionMoveState extends PlanController.ControllerState {
        public __parent: any;
        xLastMouseMove: number;

        yLastMouseMove: number;

        mouseMoved: boolean;

        oldSelection: Array<Selectable>;

        selectionUpdateNeeded: boolean;

        movedItems: Array<Selectable>;

        duplicatedItems: Array<Selectable>;

        movedPieceOfFurniture: HomePieceOfFurniture;

        angleMovedPieceOfFurniture: number;

        depthMovedPieceOfFurniture: number;

        elevationMovedPieceOfFurniture: number;

        xMovedPieceOfFurniture: number;

        yMovedPieceOfFurniture: number;

        movedDoorOrWindowBoundToWall: boolean;

        magnetismEnabled: boolean;

        duplicationActivated: boolean;

        alignmentActivated: boolean;

        basePlanModification: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return this.basePlanModification;
        }

        /**
         * 
         */
        public enter() {
            this.xLastMouseMove = this.__parent.getXLastMousePress();
            this.yLastMouseMove = this.__parent.getYLastMousePress();
            this.mouseMoved = false;
            const selectableItemsUnderCursor: Array<Selectable> = this.__parent.getSelectableItemsAt(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            const selectableItemsAndGroupsFurnitureUnderCursor: Array<Selectable> = <any>(selectableItemsUnderCursor.slice(0));
            const selectionMargin: number = this.__parent.getSelectionMargin();
            for(let index = 0; index < selectableItemsUnderCursor.length; index++) {
                let item = selectableItemsUnderCursor[index];
                {
                    if (item != null && item instanceof <any>HomeFurnitureGroup){
                        {
                            let array = (<HomeFurnitureGroup><any>item).getAllFurniture();
                            for(let index1 = 0; index1 < array.length; index1++) {
                                let piece = array[index1];
                                {
                                    if (piece.containsPoint(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress(), selectionMargin)){
                                        /* add */(selectableItemsAndGroupsFurnitureUnderCursor.push(piece)>0);
                                    }
                                }
                            }
                        }
                    }
                }
            }
            this.oldSelection = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            this.toggleMagnetism(this.__parent.wasMagnetismToggledLastMousePress());
            this.selectionUpdateNeeded = /* disjoint */((c1, c2) => { for(let i=0;i<c1.length;i++) { if(c2.indexOf(<any>c1[i])>=0) return false; } return true; } )(selectableItemsAndGroupsFurnitureUnderCursor, this.oldSelection);
            if (this.selectionUpdateNeeded && this.__parent.getPointerTypeLastMousePress() !== View.PointerType.TOUCH){
                this.__parent.selectItem(this.__parent.getSelectableItemAt(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress(), false));
            }
            const selectedItems: Array<Selectable> = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            this.movedItems = <any>([]);
            this.basePlanModification = false;
            for(let index = 0; index < selectedItems.length; index++) {
                let item = selectedItems[index];
                {
                    if (this.__parent.isItemMovable(item)){
                        /* add */(this.movedItems.push(item)>0);
                        if (!this.basePlanModification && this.__parent.isItemPartOfBasePlan(item)){
                            this.basePlanModification = true;
                        }
                    }
                }
            }
            if (/* size */(<number>this.movedItems.length) === 1 && (/* get */this.movedItems[0] != null && /* get */this.movedItems[0] instanceof <any>HomePieceOfFurniture)){
                this.movedPieceOfFurniture = <HomePieceOfFurniture><any>/* get */this.movedItems[0];
                this.xMovedPieceOfFurniture = this.movedPieceOfFurniture.getX();
                this.yMovedPieceOfFurniture = this.movedPieceOfFurniture.getY();
                this.angleMovedPieceOfFurniture = this.movedPieceOfFurniture.getAngle();
                this.depthMovedPieceOfFurniture = this.movedPieceOfFurniture.getDepth();
                this.elevationMovedPieceOfFurniture = this.movedPieceOfFurniture.getElevation();
                this.movedDoorOrWindowBoundToWall = (this.movedPieceOfFurniture != null && this.movedPieceOfFurniture instanceof <any>HomeDoorOrWindow) && (<HomeDoorOrWindow>this.movedPieceOfFurniture).isBoundToWall();
            }
            this.duplicatedItems = null;
            this.duplicationActivated = this.__parent.wasDuplicationActivatedLastMousePress() && !this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection();
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            if (!(this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH && this.selectionUpdateNeeded)){
                this.__parent.getView().setCursor(PlanView.CursorType.MOVE);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH && this.selectionUpdateNeeded){
                this.__parent.setState(new SelectionMoveState.SelectionMoveState$0(this, this.__parent.getPanningState()));
            } else {
                if (!this.mouseMoved){
                    this.toggleDuplication(this.duplicationActivated);
                }
                if (this.alignmentActivated){
                    const alignedPoint: PlanController.PointWithAngleMagnetism = new PlanController.PointWithAngleMagnetism(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress(), x, y, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), this.__parent.getView().getPixelLength(), 4);
                    x = alignedPoint.getX();
                    y = alignedPoint.getY();
                }
                if (this.movedPieceOfFurniture != null){
                    this.movedPieceOfFurniture.setX(this.xMovedPieceOfFurniture);
                    this.movedPieceOfFurniture.setY(this.yMovedPieceOfFurniture);
                    this.movedPieceOfFurniture.setAngle(this.angleMovedPieceOfFurniture);
                    if ((this.movedPieceOfFurniture != null && this.movedPieceOfFurniture instanceof <any>HomeDoorOrWindow) && this.movedPieceOfFurniture.isResizable() && this.__parent.isItemResizable(this.movedPieceOfFurniture)){
                        this.movedPieceOfFurniture.setDepth(this.depthMovedPieceOfFurniture);
                    }
                    this.movedPieceOfFurniture.setElevation(this.elevationMovedPieceOfFurniture);
                    this.movedPieceOfFurniture.move(x - this.__parent.getXLastMousePress(), y - this.__parent.getYLastMousePress());
                    if (this.magnetismEnabled && !this.alignmentActivated){
                        const elevationAdjusted: boolean = this.__parent.adjustPieceOfFurnitureElevation(this.movedPieceOfFurniture, true, 3.4028235E38) != null;
                        const magnetWall: Wall = this.__parent.adjustPieceOfFurnitureOnWallAt(this.movedPieceOfFurniture, x, y, false);
                        let referencePiece: HomePieceOfFurniture = null;
                        if (!elevationAdjusted){
                            referencePiece = this.__parent.adjustPieceOfFurnitureSideBySideAt(this.movedPieceOfFurniture, false, magnetWall);
                        }
                        if (referencePiece == null){
                            this.__parent.adjustPieceOfFurnitureInShelfBox(this.movedPieceOfFurniture, false);
                        }
                        if (this.__parent.feedbackDisplayed && magnetWall != null){
                            this.__parent.getView().setDimensionLinesFeedback(this.__parent.getDimensionLinesAlongWall(this.movedPieceOfFurniture, magnetWall));
                        } else {
                            this.__parent.getView().setDimensionLinesFeedback(null);
                        }
                    }
                } else {
                    this.__parent.moveItems(this.movedItems, x - this.xLastMouseMove, y - this.yLastMouseMove);
                }
                if (!this.mouseMoved){
                    this.__parent.selectItems(this.movedItems, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection());
                }
                this.__parent.getView().makePointVisible(x, y);
                this.xLastMouseMove = x;
                this.yLastMouseMove = y;
                this.mouseMoved = true;
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            if (this.mouseMoved){
                if (/* size */(<number>this.movedItems.length) > 0 && !(/* get */this.movedItems[0] != null && /* get */this.movedItems[0] instanceof <any>Camera)){
                    if (this.duplicatedItems != null){
                        this.__parent.postItemsDuplication(this.movedItems, this.duplicatedItems);
                    } else if (this.movedPieceOfFurniture != null){
                        this.__parent.postPieceOfFurnitureMove(this.movedPieceOfFurniture, this.movedPieceOfFurniture.getX() - this.xMovedPieceOfFurniture, this.movedPieceOfFurniture.getY() - this.yMovedPieceOfFurniture, this.angleMovedPieceOfFurniture, this.depthMovedPieceOfFurniture, this.elevationMovedPieceOfFurniture, this.movedDoorOrWindowBoundToWall);
                    } else {
                        this.__parent.postItemsMove(this.movedItems, this.oldSelection, this.xLastMouseMove - this.__parent.getXLastMousePress(), this.yLastMouseMove - this.__parent.getYLastMousePress());
                    }
                }
            } else {
                if (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH || !/* disjoint */((c1, c2) => { for(let i=0;i<c1.length;i++) { if(c2.indexOf(<any>c1[i])>=0) return false; } return true; } )(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems(), this.oldSelection)){
                    const itemUnderCursor: Selectable = this.__parent.getSelectableItemAt(x, y, false);
                    if (itemUnderCursor != null){
                        this.__parent.selectItem(itemUnderCursor);
                    } else {
                        this.__parent.deselectAll();
                    }
                }
            }
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            if (this.movedPieceOfFurniture != null){
                this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
                if (!this.magnetismEnabled){
                    this.__parent.getView().deleteFeedback();
                }
            }
        }

        /**
         * 
         */
        public escape() {
            if (this.mouseMoved){
                if (this.duplicatedItems != null){
                    this.__parent.doDeleteItems(this.movedItems);
                    this.__parent.selectItems(this.duplicatedItems);
                } else {
                    if (this.movedPieceOfFurniture != null){
                        this.movedPieceOfFurniture.setX(this.xMovedPieceOfFurniture);
                        this.movedPieceOfFurniture.setY(this.yMovedPieceOfFurniture);
                        this.movedPieceOfFurniture.setAngle(this.angleMovedPieceOfFurniture);
                        if ((this.movedPieceOfFurniture != null && this.movedPieceOfFurniture instanceof <any>HomeDoorOrWindow) && this.movedPieceOfFurniture.isResizable() && this.__parent.isItemResizable(this.movedPieceOfFurniture)){
                            this.movedPieceOfFurniture.setDepth(this.depthMovedPieceOfFurniture);
                        }
                        this.movedPieceOfFurniture.setElevation(this.elevationMovedPieceOfFurniture);
                        if (this.movedPieceOfFurniture != null && this.movedPieceOfFurniture instanceof <any>HomeDoorOrWindow){
                            (<HomeDoorOrWindow>this.movedPieceOfFurniture).setBoundToWall(this.movedDoorOrWindowBoundToWall);
                        }
                    } else {
                        this.__parent.moveItems(this.movedItems, this.__parent.getXLastMousePress() - this.xLastMouseMove, this.__parent.getYLastMousePress() - this.yLastMouseMove);
                    }
                }
            }
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} duplicationActivated
         */
        public setDuplicationActivated(duplicationActivated: boolean) {
            duplicationActivated = !this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection() && duplicationActivated;
            if (this.mouseMoved){
                this.toggleDuplication(duplicationActivated);
            }
            this.duplicationActivated = duplicationActivated;
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            if (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH && this.selectionUpdateNeeded && !this.duplicationActivated){
                this.__parent.setState(this.__parent.getSelectionState());
                this.__parent.pressMouse$float$float$int$boolean$boolean$boolean$boolean$com_eteks_sweethome3d_viewcontroller_View_PointerType(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress(), 1, true, false, false, false, this.__parent.getPointerTypeLastMousePress());
            } else {
                this.alignmentActivated = alignmentActivated;
                if (this.mouseMoved){
                    this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
                }
                if (this.alignmentActivated){
                    this.__parent.getView().deleteFeedback();
                }
            }
        }

        toggleDuplication(duplicationActivated: boolean) {
            if (/* size */(<number>this.movedItems.length) > 1 || (/* size */(<number>this.movedItems.length) === 1 && !(/* get */this.movedItems[0] != null && /* get */this.movedItems[0] instanceof <any>Camera) && !(/* get */this.movedItems[0] != null && /* get */this.movedItems[0] instanceof <any>Compass))){
                if (duplicationActivated && this.duplicatedItems == null){
                    this.duplicatedItems = this.movedItems;
                    this.movedItems = <any>([]);
                    {
                        let array = Home.duplicate(this.duplicatedItems);
                        for(let index = 0; index < array.length; index++) {
                            let item = array[index];
                            {
                                if (item != null && item instanceof <any>Wall){
                                    this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addWall(<Wall><any>item);
                                } else if (item != null && item instanceof <any>Room){
                                    this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addRoom(<Room><any>item);
                                } else if (item != null && item instanceof <any>Polyline){
                                    this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addPolyline(<Polyline><any>item);
                                } else if (item != null && item instanceof <any>DimensionLine){
                                    this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addDimensionLine(<DimensionLine><any>item);
                                } else if (item != null && item instanceof <any>HomePieceOfFurniture){
                                    this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addPieceOfFurniture(<HomePieceOfFurniture><any>item);
                                } else if (item != null && item instanceof <any>Label){
                                    this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addLabel(<Label><any>item);
                                } else {
                                    continue;
                                }
                                /* add */(this.movedItems.push(item)>0);
                            }
                        }
                    }
                    if (this.movedPieceOfFurniture != null){
                        this.movedPieceOfFurniture.setX(this.xMovedPieceOfFurniture);
                        this.movedPieceOfFurniture.setY(this.yMovedPieceOfFurniture);
                        this.movedPieceOfFurniture.setAngle(this.angleMovedPieceOfFurniture);
                        if ((this.movedPieceOfFurniture != null && this.movedPieceOfFurniture instanceof <any>HomeDoorOrWindow) && this.movedPieceOfFurniture.isResizable() && this.__parent.isItemResizable(this.movedPieceOfFurniture)){
                            this.movedPieceOfFurniture.setDepth(this.depthMovedPieceOfFurniture);
                        }
                        this.movedPieceOfFurniture.setElevation(this.elevationMovedPieceOfFurniture);
                        this.movedPieceOfFurniture = <HomePieceOfFurniture><any>/* get */this.movedItems[0];
                    } else {
                        this.__parent.moveItems(this.duplicatedItems, this.__parent.getXLastMousePress() - this.xLastMouseMove, this.__parent.getYLastMousePress() - this.yLastMouseMove);
                    }
                    this.__parent.getView().setCursor(PlanView.CursorType.DUPLICATION);
                } else if (!duplicationActivated && this.duplicatedItems != null){
                    this.__parent.doDeleteItems(this.movedItems);
                    this.__parent.moveItems(this.duplicatedItems, this.xLastMouseMove - this.__parent.getXLastMousePress(), this.yLastMouseMove - this.__parent.getYLastMousePress());
                    this.movedItems = this.duplicatedItems;
                    this.duplicatedItems = null;
                    if (this.movedPieceOfFurniture != null){
                        this.movedPieceOfFurniture = <HomePieceOfFurniture><any>/* get */this.movedItems[0];
                    }
                    this.__parent.getView().setCursor(PlanView.CursorType.MOVE);
                }
                this.__parent.selectItems(this.movedItems, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection());
            }
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().deleteFeedback();
            this.movedItems = null;
            this.duplicatedItems = null;
            this.movedPieceOfFurniture = null;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.xLastMouseMove === undefined) { this.xLastMouseMove = 0; }
            if (this.yLastMouseMove === undefined) { this.yLastMouseMove = 0; }
            if (this.mouseMoved === undefined) { this.mouseMoved = false; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.selectionUpdateNeeded === undefined) { this.selectionUpdateNeeded = false; }
            if (this.movedItems === undefined) { this.movedItems = null; }
            if (this.duplicatedItems === undefined) { this.duplicatedItems = null; }
            if (this.movedPieceOfFurniture === undefined) { this.movedPieceOfFurniture = null; }
            if (this.angleMovedPieceOfFurniture === undefined) { this.angleMovedPieceOfFurniture = 0; }
            if (this.depthMovedPieceOfFurniture === undefined) { this.depthMovedPieceOfFurniture = 0; }
            if (this.elevationMovedPieceOfFurniture === undefined) { this.elevationMovedPieceOfFurniture = 0; }
            if (this.xMovedPieceOfFurniture === undefined) { this.xMovedPieceOfFurniture = 0; }
            if (this.yMovedPieceOfFurniture === undefined) { this.yMovedPieceOfFurniture = 0; }
            if (this.movedDoorOrWindowBoundToWall === undefined) { this.movedDoorOrWindowBoundToWall = false; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.duplicationActivated === undefined) { this.duplicationActivated = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
            if (this.basePlanModification === undefined) { this.basePlanModification = false; }
        }
    }
    SelectionMoveState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.SelectionMoveState";


    export namespace SelectionMoveState {

        export class SelectionMoveState$0 extends PlanController.ControllerStateDecorator {
            public __parent: any;
            /**
             * 
             */
            public enter() {
                super.enter();
                this.pressMouse(this.__parent.__parent.getXLastMousePress(), this.__parent.__parent.getYLastMousePress(), 1, this.__parent.__parent.wasShiftDownLastMousePress(), this.__parent.__parent.wasDuplicationActivatedLastMousePress());
                this.moveMouse(this.__parent.__parent.getXLastMouseMove(), this.__parent.__parent.getYLastMouseMove());
            }

            /**
             * 
             * @param {number} x
             * @param {number} y
             */
            public releaseMouse(x: number, y: number) {
                this.escape();
            }

            /**
             * 
             */
            public escape() {
                super.escape();
                this.__parent.__parent.setState(this.__parent.__parent.getSelectionState());
            }

            constructor(__parent: any, __arg0: any) {
                super(__arg0);
                this.__parent = __parent;
            }
        }

    }


    /**
     * Selection with rectangle state. This state manages selection when mouse
     * press is done outside of an item or when mouse press is done with shift key
     * down.
     * @extends PlanController.ControllerState
     * @class
     */
    export class RectangleSelectionState extends PlanController.ControllerState {
        public __parent: any;
        selectedItemsMousePressed: Array<Selectable>;

        ignoreRectangleSelection: boolean;

        mouseMoved: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            const itemUnderCursor: Selectable = this.__parent.getSelectableItemAt(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            if (itemUnderCursor == null && !this.__parent.wasShiftDownLastMousePress()){
                this.__parent.deselectAll();
            }
            this.selectedItemsMousePressed = <any>(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems().slice(0));
            const furniture: Array<HomePieceOfFurniture> = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getFurniture();
            this.ignoreRectangleSelection = false;
            for(let index = 0; index < this.selectedItemsMousePressed.length; index++) {
                let item = this.selectedItemsMousePressed[index];
                {
                    if ((item != null && item instanceof <any>HomePieceOfFurniture) && !/* contains */(furniture.indexOf(<any>(item)) >= 0)){
                        this.ignoreRectangleSelection = true;
                        break;
                    }
                }
            }
            this.mouseMoved = false;
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            this.mouseMoved = true;
            if (!this.ignoreRectangleSelection){
                this.updateSelectedItems(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress(), x, y, this.selectedItemsMousePressed);
                if (this.__parent.feedbackDisplayed){
                    const planView: PlanView = this.__parent.getView();
                    planView.setRectangleFeedback(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress(), x, y);
                }
                this.__parent.planView.makePointVisible(x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            if (!this.mouseMoved){
                const itemUnderCursor: Selectable = this.__parent.getSelectableItemAt(x, y, false);
                if (itemUnderCursor != null){
                    if (/* contains */(this.selectedItemsMousePressed.indexOf(<any>(itemUnderCursor)) >= 0)){
                        this.selectedItemsMousePressed.splice(this.selectedItemsMousePressed.indexOf(itemUnderCursor), 1); // List.remove of an item it contains (V4-T5-10)
                    } else {
                        for(let i: number = /* size */(<number>this.selectedItemsMousePressed.length) - 1; i >= 0; i--) {{
                            const item: Selectable = /* get */this.selectedItemsMousePressed[i];
                            if ((item != null && item instanceof <any>Camera) || ((itemUnderCursor != null && itemUnderCursor instanceof <any>HomePieceOfFurniture) && (item != null && item instanceof <any>HomeFurnitureGroup) && /* contains */((<HomeFurnitureGroup><any>item).getAllFurniture().indexOf(<any>(itemUnderCursor)) >= 0)) || ((itemUnderCursor != null && itemUnderCursor instanceof <any>HomeFurnitureGroup) && (item != null && item instanceof <any>HomePieceOfFurniture) && /* contains */((<HomeFurnitureGroup><any>itemUnderCursor).getAllFurniture().indexOf(<any>(item)) >= 0))){
                                /* remove */this.selectedItemsMousePressed.splice(i, 1)[0];
                            }
                        };}
                        if (!(itemUnderCursor != null && itemUnderCursor instanceof <any>Camera) || /* size */(<number>this.selectedItemsMousePressed.length) === 0){
                            /* add */(this.selectedItemsMousePressed.push(itemUnderCursor)>0);
                        }
                    }
                    this.__parent.selectItems(this.selectedItemsMousePressed, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection() && this.__parent.wasShiftDownLastMousePress());
                }
            }
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public escape() {
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().deleteFeedback();
            this.selectedItemsMousePressed = null;
        }

        /**
         * Updates selection from <code>selectedItemsMousePressed</code> and the
         * items that intersects the rectangle at coordinates (<code>x0</code>,
         * <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
         * @param {number} x0
         * @param {number} y0
         * @param {number} x1
         * @param {number} y1
         * @param {*[]} selectedItemsMousePressed
         * @private
         */
        updateSelectedItems(x0: number, y0: number, x1: number, y1: number, selectedItemsMousePressed: Array<Selectable>) {
            let selectedItems: Array<Selectable>;
            const shiftDown: boolean = this.__parent.wasShiftDownLastMousePress();
            if (shiftDown){
                selectedItems = <any>(selectedItemsMousePressed.slice(0));
            } else {
                selectedItems = <any>([]);
            }
            {
                let array = this.__parent.getSelectableItemsIntersectingRectangle(x0, y0, x1, y1);
                for(let index = 0; index < array.length; index++) {
                    let item = array[index];
                    {
                        if (!(item != null && item instanceof <any>Camera)){
                            if (shiftDown){
                                if (/* contains */(selectedItemsMousePressed.indexOf(<any>(item)) >= 0)){
                                    selectedItems.splice(selectedItems.indexOf(item), 1); // List.remove of an item the copy contains (V4-T5-10)
                                } else {
                                    /* add */(selectedItems.push(item)>0);
                                }
                            } else if (!/* contains */(selectedItemsMousePressed.indexOf(<any>(item)) >= 0)){
                                /* add */(selectedItems.push(item)>0);
                            }
                        }
                    }
                }
            }
            this.__parent.selectItems(selectedItems, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection() && shiftDown);
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedItemsMousePressed === undefined) { this.selectedItemsMousePressed = null; }
            if (this.ignoreRectangleSelection === undefined) { this.ignoreRectangleSelection = false; }
            if (this.mouseMoved === undefined) { this.mouseMoved = false; }
        }
    }
    RectangleSelectionState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RectangleSelectionState";


    /**
     * Panning state.
     * @extends PlanController.ControllerState
     * @class
     */
    export class PanningState extends PlanController.ControllerState {
        public __parent: any;
        xLastMouseMove: number;

        yLastMouseMove: number;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.PANNING_$LI$();
        }

        /**
         * 
         * @param {PlanController.Mode} mode
         */
        public setMode(mode: PlanController.Mode) {
            if (mode === PlanController.Mode.SELECTION_$LI$()){
                this.__parent.setState(this.__parent.getSelectionState());
            } else if (mode === PlanController.Mode.WALL_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getWallCreationState());
            } else if (mode === PlanController.Mode.ROOM_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getRoomCreationState());
            } else if (mode === PlanController.Mode.POLYLINE_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getPolylineCreationState());
            } else if (mode === PlanController.Mode.DIMENSION_LINE_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getDimensionLineCreationState());
            } else if (mode === PlanController.Mode.LABEL_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getLabelCreationState());
            }
        }

        /**
         * 
         */
        public enter() {
            this.__parent.getView().setCursor(PlanView.CursorType.PANNING);
        }

        /**
         * 
         * @param {number} dx
         * @param {number} dy
         */
        public moveSelection(dx: number, dy: number) {
            // Java's float products (PlanController.java:10191, defect 483)
            this.__parent.getView().moveView(Math.fround(dx * 10), Math.fround(dy * 10));
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         * @param {number} clickCount
         * @param {boolean} shiftDown
         * @param {boolean} duplicationActivated
         */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
            if (clickCount === 1){
                this.xLastMouseMove = this.__parent.getView().convertXModelToScreen(x);
                this.yLastMouseMove = this.__parent.getView().convertYModelToScreen(y);
            } else {
                this.xLastMouseMove = null;
                this.yLastMouseMove = null;
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (this.xLastMouseMove != null){
                const newX: number = this.__parent.getView().convertXModelToScreen(x);
                const newY: number = this.__parent.getView().convertYModelToScreen(y);
                // Java's float quotients (defect 483) of an int difference, wrapped to 32 bits and widened to a float (defect 492), by the float scale (PlanController.java:10210)
                this.__parent.getView().moveView(Math.fround(Math.fround((this.xLastMouseMove - newX) | 0) / this.__parent.getScale()),
                    Math.fround(Math.fround((this.yLastMouseMove - newY) | 0) / this.__parent.getScale()));
                this.xLastMouseMove = newX;
                this.yLastMouseMove = newY;
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.xLastMouseMove = null;
        }

        /**
         * 
         */
        public escape() {
            this.xLastMouseMove = null;
        }

        /**
         * 
         * @param {number} factor
         */
        public zoom(factor: number) {
            this.__parent.setScale(this.__parent.getScale() * factor);
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.xLastMouseMove === undefined) { this.xLastMouseMove = null; }
            if (this.yLastMouseMove === undefined) { this.yLastMouseMove = null; }
        }
    }
    PanningState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PanningState";


    /**
     * Drag and drop state. This state manages the dragging of items
     * transfered from outside of plan view with the mouse.
     * @extends PlanController.ControllerState
     * @class
     */
    export class DragAndDropState extends PlanController.ControllerState {
        public __parent: any;
        xLastMouseMove: number;

        yLastMouseMove: number;

        draggedPieceOfFurniture: HomePieceOfFurniture;

        xDraggedPieceOfFurniture: number;

        yDraggedPieceOfFurniture: number;

        angleDraggedPieceOfFurniture: number;

        depthDraggedPieceOfFurniture: number;

        elevationDraggedPieceOfFurniture: number;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return false;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return this.draggedPieceOfFurniture != null && this.__parent.isPieceOfFurniturePartOfBasePlan(this.draggedPieceOfFurniture);
        }

        /**
         * 
         */
        public enter() {
            this.xLastMouseMove = 0;
            this.yLastMouseMove = 0;
            if (this.__parent.feedbackDisplayed){
                this.__parent.getView().setDraggedItemsFeedback(this.__parent.draggedItems);
            }
            if (/* size */(<number>this.__parent.draggedItems.length) === 1 && (/* get */this.__parent.draggedItems[0] != null && /* get */this.__parent.draggedItems[0] instanceof <any>HomePieceOfFurniture)){
                this.draggedPieceOfFurniture = <HomePieceOfFurniture><any>/* get */this.__parent.draggedItems[0];
                this.xDraggedPieceOfFurniture = this.draggedPieceOfFurniture.getX();
                this.yDraggedPieceOfFurniture = this.draggedPieceOfFurniture.getY();
                this.angleDraggedPieceOfFurniture = this.draggedPieceOfFurniture.getAngle();
                this.depthDraggedPieceOfFurniture = this.draggedPieceOfFurniture.getDepth();
                this.elevationDraggedPieceOfFurniture = this.draggedPieceOfFurniture.getElevation();
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const draggedItemsFeedback: Array<Selectable> = <any>(this.__parent.draggedItems.slice(0));
            this.__parent.moveItems(this.__parent.draggedItems, x - this.xLastMouseMove, y - this.yLastMouseMove);
            if (this.draggedPieceOfFurniture != null && this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()){
                this.draggedPieceOfFurniture.setX(this.xDraggedPieceOfFurniture);
                this.draggedPieceOfFurniture.setY(this.yDraggedPieceOfFurniture);
                this.draggedPieceOfFurniture.setAngle(this.angleDraggedPieceOfFurniture);
                if (this.draggedPieceOfFurniture.isResizable()){
                    this.draggedPieceOfFurniture.setDepth(this.depthDraggedPieceOfFurniture);
                    this.draggedPieceOfFurniture.setDepthInPlan(this.depthDraggedPieceOfFurniture);
                }
                this.draggedPieceOfFurniture.setElevation(this.elevationDraggedPieceOfFurniture);
                this.draggedPieceOfFurniture.move(x, y);
                const elevationAdjusted: boolean = this.__parent.adjustPieceOfFurnitureElevation(this.draggedPieceOfFurniture, false, 3.4028235E38) != null;
                const magnetWall: Wall = this.__parent.adjustPieceOfFurnitureOnWallAt(this.draggedPieceOfFurniture, x, y, true);
                let referencePiece: HomePieceOfFurniture = null;
                if (!elevationAdjusted){
                    referencePiece = this.__parent.adjustPieceOfFurnitureSideBySideAt(this.draggedPieceOfFurniture, magnetWall == null, magnetWall);
                }
                if (referencePiece == null){
                    this.__parent.adjustPieceOfFurnitureInShelfBox(this.draggedPieceOfFurniture, magnetWall == null);
                }
                if (this.__parent.feedbackDisplayed && magnetWall != null){
                    this.__parent.getView().setDimensionLinesFeedback(this.__parent.getDimensionLinesAlongWall(this.draggedPieceOfFurniture, magnetWall));
                } else {
                    this.__parent.getView().setDimensionLinesFeedback(null);
                }
            }
            if (this.__parent.feedbackDisplayed){
                this.__parent.getView().setDraggedItemsFeedback(draggedItemsFeedback);
            }
            this.xLastMouseMove = x;
            this.yLastMouseMove = y;
        }

        /**
         * 
         */
        public exit() {
            this.draggedPieceOfFurniture = null;
            this.__parent.getView().deleteFeedback();
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.xLastMouseMove === undefined) { this.xLastMouseMove = 0; }
            if (this.yLastMouseMove === undefined) { this.yLastMouseMove = 0; }
            if (this.draggedPieceOfFurniture === undefined) { this.draggedPieceOfFurniture = null; }
            if (this.xDraggedPieceOfFurniture === undefined) { this.xDraggedPieceOfFurniture = 0; }
            if (this.yDraggedPieceOfFurniture === undefined) { this.yDraggedPieceOfFurniture = 0; }
            if (this.angleDraggedPieceOfFurniture === undefined) { this.angleDraggedPieceOfFurniture = 0; }
            if (this.depthDraggedPieceOfFurniture === undefined) { this.depthDraggedPieceOfFurniture = 0; }
            if (this.elevationDraggedPieceOfFurniture === undefined) { this.elevationDraggedPieceOfFurniture = 0; }
        }
    }
    DragAndDropState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DragAndDropState";


    /**
     * Wall modification state.
     * @extends PlanController.ControllerState
     * @class
     */
    export abstract class AbstractWallState extends PlanController.ControllerState {
        public __parent: any;
        wallLengthToolTipFeedback: string;

        wallAngleToolTipFeedback: string;

        wallArcExtentToolTipFeedback: string;

        wallThicknessToolTipFeedback: string;

        /**
         * 
         */
        public enter() {
            this.wallLengthToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "wallLengthToolTipFeedback");
            try {
                this.wallAngleToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "wallAngleToolTipFeedback");
            } catch(ex) {
            }
            this.wallArcExtentToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "wallArcExtentToolTipFeedback");
            try {
                this.wallThicknessToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "wallThicknessToolTipFeedback");
            } catch(ex) {
            }
        }

        getToolTipFeedbackText(wall: Wall, ignoreArcExtent: boolean): string {
            const arcExtent: number = wall.getArcExtent();
            if (!ignoreArcExtent && arcExtent != null){
                return "<html>" + CoreTools.format(this.wallArcExtentToolTipFeedback, Math.roundToLong(/* toDegrees */(x => x * 180 / Math.PI)(arcExtent))); // Java's long Math.round(double) (defect 519)
            } else {
                const startPointToEndPointDistance: number = wall.getStartPointToEndPointDistance();
                let toolTipFeedbackText: string = "<html>" + CoreTools.format(this.wallLengthToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(startPointToEndPointDistance));
                if (this.wallAngleToolTipFeedback != null && this.wallAngleToolTipFeedback.length > 0){
                    toolTipFeedbackText += "<br>" + CoreTools.format(this.wallAngleToolTipFeedback, this.getWallAngleInDegrees$com_eteks_sweethome3d_model_Wall$float(wall, startPointToEndPointDistance));
                }
                if (this.wallThicknessToolTipFeedback != null && this.wallThicknessToolTipFeedback.length > 0){
                    toolTipFeedbackText += "<br>" + CoreTools.format(this.wallThicknessToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(wall.getThickness()));
                }
                return toolTipFeedbackText;
            }
        }

        getWallAngleInDegrees$com_eteks_sweethome3d_model_Wall(wall: Wall): number {
            return this.getWallAngleInDegrees$com_eteks_sweethome3d_model_Wall$float(wall, wall.getStartPointToEndPointDistance());
        }

        public getWallAngleInDegrees$com_eteks_sweethome3d_model_Wall$float(wall: Wall, startPointToEndPointDistance: number): number {
            // Java's float parameter, differences, quotients, products and sums (PlanController.java:10445-10475, defect 494)
            startPointToEndPointDistance = Math.fround(startPointToEndPointDistance);
            const wallAtStart: Wall = wall.getWallAtStart();
            if (wallAtStart != null){
                const wallAtStartSegmentDistance: number = wallAtStart.getStartPointToEndPointDistance();
                if (startPointToEndPointDistance !== 0 && wallAtStartSegmentDistance !== 0){
                    const xWallVector: number = Math.fround(Math.fround(wall.getXEnd() - wall.getXStart()) / startPointToEndPointDistance);
                    const yWallVector: number = Math.fround(Math.fround(wall.getYEnd() - wall.getYStart()) / startPointToEndPointDistance);
                    let xWallAtStartVector: number = Math.fround(Math.fround(wallAtStart.getXEnd() - wallAtStart.getXStart()) / wallAtStartSegmentDistance);
                    let yWallAtStartVector: number = Math.fround(Math.fround(wallAtStart.getYEnd() - wallAtStart.getYStart()) / wallAtStartSegmentDistance);
                    if (wallAtStart.getWallAtStart() === wall){
                        xWallAtStartVector = -xWallAtStartVector;
                        yWallAtStartVector = -yWallAtStartVector;
                    }
                    let wallAngle: number = (<number>Math.round(180 - /* toDegrees */(x => x * 180 / Math.PI)(Math.atan2(Math.fround(Math.fround(yWallVector * xWallAtStartVector) - Math.fround(xWallVector * yWallAtStartVector)),
                        Math.fround(Math.fround(xWallVector * xWallAtStartVector) + Math.fround(yWallVector * yWallAtStartVector)))))|0);
                    if (wallAngle > 180){
                        wallAngle -= 360;
                    }
                    return wallAngle;
                }
            }
            if (startPointToEndPointDistance === 0){
                return 0;
            } else {
                return (<number>Math.round(/* toDegrees */(x => x * 180 / Math.PI)(Math.atan2(Math.fround(wall.getYStart() - wall.getYEnd()), Math.fround(wall.getXEnd() - wall.getXStart()))))|0);
            }
        }

        public getWallAngleInDegrees(wall?: any, startPointToEndPointDistance?: any): number {
            if (((wall != null && wall instanceof <any>Wall) || wall === null) && ((typeof startPointToEndPointDistance === 'number') || startPointToEndPointDistance === null)) {
                return <any>this.getWallAngleInDegrees$com_eteks_sweethome3d_model_Wall$float(wall, startPointToEndPointDistance);
            } else if (((wall != null && wall instanceof <any>Wall) || wall === null) && startPointToEndPointDistance === undefined) {
                return <any>this.getWallAngleInDegrees$com_eteks_sweethome3d_model_Wall(wall);
            } else throw new Error('invalid overload');
        }

        /**
         * Returns arc extent from the circumscribed circle of the triangle
         * with vertices (x1, y1) (x2, y2) (x, y).
         * @param {number} x1
         * @param {number} y1
         * @param {number} x2
         * @param {number} y2
         * @param {number} x
         * @param {number} y
         * @return {number}
         */
        getArcExtent(x1: number, y1: number, x2: number, y2: number, x: number, y: number): number {
            // Java's float parameters, casts and minimum (PlanController.java:10481-10498, defect 494)
            x1 = Math.fround(x1);
            y1 = Math.fround(y1);
            x2 = Math.fround(x2);
            y2 = Math.fround(y2);
            x = Math.fround(x);
            y = Math.fround(y);
            const arcCenter: number[] = this.getCircumscribedCircleCenter(x1, y1, x2, y2, x, y);
            const startPointToBissectorLine1Distance: number = java.awt.geom.Point2D.distance(x1, y1, x2, y2) / 2;
            const arcCenterToWallDistance: number = /* isInfinite */((value) => Number.NEGATIVE_INFINITY === value || Number.POSITIVE_INFINITY === value)(arcCenter[0]) || /* isInfinite */((value) => Number.NEGATIVE_INFINITY === value || Number.POSITIVE_INFINITY === value)(arcCenter[1]) ? Infinity : java.awt.geom.Line2D.ptLineDist(x1, y1, x2, y2, arcCenter[0], arcCenter[1]);
            const mousePosition: number = java.awt.geom.Line2D.relativeCCW(x1, y1, x2, y2, x, y);
            const centerPosition: number = java.awt.geom.Line2D.relativeCCW(x1, y1, x2, y2, arcCenter[0], arcCenter[1]);
            let arcExtent: number;
            if (centerPosition === mousePosition){
                arcExtent = Math.fround(Math.PI + 2 * Math.atan2(arcCenterToWallDistance, startPointToBissectorLine1Distance));
            } else {
                arcExtent = Math.fround(2 * Math.atan2(startPointToBissectorLine1Distance, arcCenterToWallDistance));
            }
            arcExtent = Math.min(arcExtent, Math.fround(Math.fround(3 * Math.fround(Math.PI)) / 2));
            arcExtent *= mousePosition;
            return arcExtent;
        }

        /**
         * Returns the circumscribed circle of the triangle with vertices (x1, y1) (x2, y2) (x, y).
         * @param {number} x1
         * @param {number} y1
         * @param {number} x2
         * @param {number} y2
         * @param {number} x
         * @param {number} y
         * @return {float[]}
         * @private
         */
        getCircumscribedCircleCenter(x1: number, y1: number, x2: number, y2: number, x: number, y: number): number[] {
            // Java's float parameters (PlanController.java:10503, defect 494)
            x1 = Math.fround(x1);
            y1 = Math.fround(y1);
            x2 = Math.fround(x2);
            y2 = Math.fround(y2);
            x = Math.fround(x);
            y = Math.fround(y);
            const bissectorLine1: number[][] = this.getBissectorLine(x1, y1, x2, y2);
            const bissectorLine2: number[][] = this.getBissectorLine(x1, y1, x, y);
            const arcCenter: number[] = PlanController.computeIntersection(bissectorLine1[0], bissectorLine1[1], bissectorLine2[0], bissectorLine2[1]);
            return arcCenter;
        }

        getBissectorLine(x1: number, y1: number, x2: number, y2: number): number[][] {
            // Java's float parameters, sums, halves, differences and quotient (PlanController.java:10511-10521, defect 494)
            x1 = Math.fround(x1);
            y1 = Math.fround(y1);
            x2 = Math.fround(x2);
            y2 = Math.fround(y2);
            const xMiddlePoint: number = Math.fround(Math.fround(x1 + x2) / 2);
            const yMiddlePoint: number = Math.fround(Math.fround(y1 + y2) / 2);
            const bissectorLineAlpha: number = Math.fround(Math.fround(x1 - x2) / Math.fround(y2 - y1));
            if (bissectorLineAlpha > 1.0E10){
                return [[xMiddlePoint, yMiddlePoint], [xMiddlePoint, Math.fround(yMiddlePoint + 1)]];
            } else {
                return [[xMiddlePoint, yMiddlePoint], [Math.fround(xMiddlePoint + 1), Math.fround(bissectorLineAlpha + yMiddlePoint)]];
            }
        }

        showWallAngleFeedback(wall: Wall, ignoreArcExtent: boolean) {
            const arcExtent: number = wall.getArcExtent();
            if (!ignoreArcExtent && arcExtent != null){
                if (arcExtent < 0){
                    this.__parent.getView().setAngleFeedback(wall.getXArcCircleCenter(), wall.getYArcCircleCenter(), wall.getXStart(), wall.getYStart(), wall.getXEnd(), wall.getYEnd());
                } else {
                    this.__parent.getView().setAngleFeedback(wall.getXArcCircleCenter(), wall.getYArcCircleCenter(), wall.getXEnd(), wall.getYEnd(), wall.getXStart(), wall.getYStart());
                }
            } else if (this.wallAngleToolTipFeedback != null && this.wallAngleToolTipFeedback.length > 0){
                const wallAtStart: Wall = wall.getWallAtStart();
                if (wallAtStart != null){
                    if (wallAtStart.getWallAtStart() === wall){
                        if (this.getWallAngleInDegrees$com_eteks_sweethome3d_model_Wall(wall) > 0){
                            this.__parent.getView().setAngleFeedback(wall.getXStart(), wall.getYStart(), wallAtStart.getXEnd(), wallAtStart.getYEnd(), wall.getXEnd(), wall.getYEnd());
                        } else {
                            this.__parent.getView().setAngleFeedback(wall.getXStart(), wall.getYStart(), wall.getXEnd(), wall.getYEnd(), wallAtStart.getXEnd(), wallAtStart.getYEnd());
                        }
                    } else {
                        if (this.getWallAngleInDegrees$com_eteks_sweethome3d_model_Wall(wall) > 0){
                            this.__parent.getView().setAngleFeedback(wall.getXStart(), wall.getYStart(), wallAtStart.getXStart(), wallAtStart.getYStart(), wall.getXEnd(), wall.getYEnd());
                        } else {
                            this.__parent.getView().setAngleFeedback(wall.getXStart(), wall.getYStart(), wall.getXEnd(), wall.getYEnd(), wallAtStart.getXStart(), wallAtStart.getYStart());
                        }
                    }
                }
            }
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.wallLengthToolTipFeedback === undefined) { this.wallLengthToolTipFeedback = null; }
            if (this.wallAngleToolTipFeedback === undefined) { this.wallAngleToolTipFeedback = null; }
            if (this.wallArcExtentToolTipFeedback === undefined) { this.wallArcExtentToolTipFeedback = null; }
            if (this.wallThicknessToolTipFeedback === undefined) { this.wallThicknessToolTipFeedback = null; }
        }
    }
    AbstractWallState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.AbstractWallState";


    /**
     * Furniture rotation state. This states manages the rotation of a piece of furniture around the vertical axis.
     * @extends PlanController.ControllerState
     * @class
     */
    export class PieceOfFurnitureRotationState extends PlanController.ControllerState {
        public __parent: any;
        static STEP_COUNT: number = 24;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        selectedPiece: HomePieceOfFurniture;

        angleMousePress: number;

        oldAngle: number;

        doorOrWindowBoundToWall: boolean;

        rotationToolTipFeedback: string;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return this.selectedPiece != null && this.__parent.isPieceOfFurniturePartOfBasePlan(this.selectedPiece);
        }

        /**
         * 
         */
        public enter() {
            this.rotationToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "rotationToolTipFeedback");
            this.selectedPiece = <HomePieceOfFurniture><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            // Java's float differences and cast (PlanController.java:11497-11498, defect 499)
            this.angleMousePress = Math.fround(Math.atan2(Math.fround(this.selectedPiece.getY() - this.__parent.getYLastMousePress()), Math.fround(this.__parent.getXLastMousePress() - this.selectedPiece.getX())));
            this.oldAngle = this.selectedPiece.getAngle();
            this.doorOrWindowBoundToWall = (this.selectedPiece != null && this.selectedPiece instanceof <any>HomeDoorOrWindow) && (<HomeDoorOrWindow>this.selectedPiece).isBoundToWall();
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.oldAngle), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (x !== this.selectedPiece.getX() || y !== this.selectedPiece.getY()){
                // Java's float differences, cast, sums, step, quotient and product (PlanController.java:11517-11525, defect 499)
                const angleMouseMove: number = Math.fround(Math.atan2(Math.fround(this.selectedPiece.getY() - y), Math.fround(x - this.selectedPiece.getX())));
                let newAngle: number = Math.fround(Math.fround(this.oldAngle - angleMouseMove) + this.angleMousePress);
                if (this.alignmentActivated || this.magnetismEnabled){
                    const angleStep: number = Math.fround(2 * Math.fround(Math.PI) / PieceOfFurnitureRotationState.STEP_COUNT);
                    newAngle = Math.fround(Math.roundToInt(Math.fround(newAngle / angleStep)) * angleStep); // Java's int Math.round(float) (PlanController.java:11525, defect 500)
                }
                this.selectedPiece.setAngle(newAngle);
                const planView: PlanView = this.__parent.getView();
                planView.makePointVisible(x, y);
                if (this.__parent.feedbackDisplayed){
                    planView.setToolTipFeedback(this.getToolTipFeedbackText(newAngle), x, y);
                }
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postPieceOfFurnitureRotation(this.selectedPiece, this.oldAngle, this.doorOrWindowBoundToWall);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedPiece.setAngle(this.oldAngle);
            if (this.selectedPiece != null && this.selectedPiece instanceof <any>HomeDoorOrWindow){
                (<HomeDoorOrWindow>this.selectedPiece).setBoundToWall(this.doorOrWindowBoundToWall);
            }
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedPiece = null;
        }

        getToolTipFeedbackText(angle: number): string {
            // Java's long Math.round(double), its long sum and remainder (PlanController.java:11579, defect 500)
            return CoreTools.format(this.rotationToolTipFeedback, BigInt.asIntN(64, Math.roundToLong(/* toDegrees */(x => x * 180 / Math.PI)(angle)) + BigInt(360)) % BigInt(360));
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
            if (this.selectedPiece === undefined) { this.selectedPiece = null; }
            if (this.angleMousePress === undefined) { this.angleMousePress = 0; }
            if (this.oldAngle === undefined) { this.oldAngle = 0; }
            if (this.doorOrWindowBoundToWall === undefined) { this.doorOrWindowBoundToWall = false; }
            if (this.rotationToolTipFeedback === undefined) { this.rotationToolTipFeedback = null; }
        }
    }
    PieceOfFurnitureRotationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureRotationState";


    /**
     * Furniture pitch rotation state. This states manages the rotation of a piece of furniture
     * around the horizontal pitch (transversal) axis.
     * @extends PlanController.ControllerState
     * @class
     */
    export class PieceOfFurniturePitchRotationState extends PlanController.ControllerState {
        public __parent: any;
        selectedPiece: HomePieceOfFurniture;

        oldPitch: number;

        oldWidthInPlan: number;

        oldDepthInPlan: number;

        oldHeightInPlan: number;

        pitchRotationToolTipFeedback: string;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return this.selectedPiece != null && this.__parent.isPieceOfFurniturePartOfBasePlan(this.selectedPiece);
        }

        /**
         * 
         */
        public enter() {
            this.pitchRotationToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "pitchRotationToolTipFeedback");
            this.selectedPiece = <HomePieceOfFurniture><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.oldPitch = this.selectedPiece.getPitch();
            this.oldWidthInPlan = this.selectedPiece.getWidthInPlan();
            this.oldDepthInPlan = this.selectedPiece.getDepthInPlan();
            this.oldHeightInPlan = this.selectedPiece.getHeightInPlan();
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.oldPitch), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            // Java's float differences and cast (PlanController.java:11631-11633, defect 501)
            let newPitch: number = Math.fround(this.oldPitch - Math.fround(y - this.__parent.getYLastMousePress()) * Math.cos(this.selectedPiece.getAngle()) * Math.PI / 360 + Math.fround(x - this.__parent.getXLastMousePress()) * Math.sin(this.selectedPiece.getAngle()) * Math.PI / 360);
            if (Math.abs(newPitch) < 1.0E-8){
                newPitch = 0;
            }
            this.selectedPiece.setPitch(newPitch);
            if (this.__parent.feedbackDisplayed){
                this.__parent.getView().setToolTipFeedback(this.getToolTipFeedbackText(newPitch), x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postPieceOfFurniturePitchRotation(this.selectedPiece, this.oldPitch, this.oldWidthInPlan, this.oldDepthInPlan, this.oldHeightInPlan);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public escape() {
            this.selectedPiece.setPitch(this.oldPitch);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedPiece = null;
        }

        getToolTipFeedbackText(pitch: number): string {
            // Java's long Math.round(double), its long sum and remainder (PlanController.java:11665, defect 502)
            return CoreTools.format(this.pitchRotationToolTipFeedback, BigInt.asIntN(64, Math.roundToLong(/* toDegrees */(x => x * 180 / Math.PI)(pitch)) + BigInt(360)) % BigInt(360));
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedPiece === undefined) { this.selectedPiece = null; }
            if (this.oldPitch === undefined) { this.oldPitch = 0; }
            if (this.oldWidthInPlan === undefined) { this.oldWidthInPlan = 0; }
            if (this.oldDepthInPlan === undefined) { this.oldDepthInPlan = 0; }
            if (this.oldHeightInPlan === undefined) { this.oldHeightInPlan = 0; }
            if (this.pitchRotationToolTipFeedback === undefined) { this.pitchRotationToolTipFeedback = null; }
        }
    }
    PieceOfFurniturePitchRotationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurniturePitchRotationState";


    /**
     * Furniture roll rotation state. This states manages the rotation of a piece of furniture
     * around the horizontal roll axis.
     * @extends PlanController.ControllerState
     * @class
     */
    export class PieceOfFurnitureRollRotationState extends PlanController.ControllerState {
        public __parent: any;
        selectedPiece: HomePieceOfFurniture;

        oldRoll: number;

        oldWidthInPlan: number;

        oldDepthInPlan: number;

        oldHeightInPlan: number;

        rollRotationToolTipFeedback: string;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return this.selectedPiece != null && this.__parent.isPieceOfFurniturePartOfBasePlan(this.selectedPiece);
        }

        /**
         * 
         */
        public enter() {
            this.rollRotationToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "rollRotationToolTipFeedback");
            this.selectedPiece = <HomePieceOfFurniture><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.oldRoll = this.selectedPiece.getRoll();
            this.oldWidthInPlan = this.selectedPiece.getWidthInPlan();
            this.oldDepthInPlan = this.selectedPiece.getDepthInPlan();
            this.oldHeightInPlan = this.selectedPiece.getHeightInPlan();
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.oldRoll), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            // Java's float differences and cast (PlanController.java:11717-11719, defect 503)
            let newRoll: number = Math.fround(this.oldRoll + Math.fround(y - this.__parent.getYLastMousePress()) * Math.sin(this.selectedPiece.getAngle()) * Math.PI / 360 + Math.fround(x - this.__parent.getXLastMousePress()) * Math.cos(this.selectedPiece.getAngle()) * Math.PI / 360);
            if (Math.abs(newRoll) < 1.0E-8){
                newRoll = 0;
            }
            this.selectedPiece.setRoll(newRoll);
            if (this.__parent.feedbackDisplayed){
                this.__parent.getView().setToolTipFeedback(this.getToolTipFeedbackText(newRoll), x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postPieceOfFurnitureRollRotation(this.selectedPiece, this.oldRoll, this.oldWidthInPlan, this.oldDepthInPlan, this.oldHeightInPlan);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public escape() {
            this.selectedPiece.setRoll(this.oldRoll);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedPiece = null;
        }

        getToolTipFeedbackText(roll: number): string {
            // Java's long Math.round(double), its long sum and remainder (PlanController.java:11751, defect 504)
            return CoreTools.format(this.rollRotationToolTipFeedback, BigInt.asIntN(64, Math.roundToLong(/* toDegrees */(x => x * 180 / Math.PI)(roll)) + BigInt(360)) % BigInt(360));
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedPiece === undefined) { this.selectedPiece = null; }
            if (this.oldRoll === undefined) { this.oldRoll = 0; }
            if (this.oldWidthInPlan === undefined) { this.oldWidthInPlan = 0; }
            if (this.oldDepthInPlan === undefined) { this.oldDepthInPlan = 0; }
            if (this.oldHeightInPlan === undefined) { this.oldHeightInPlan = 0; }
            if (this.rollRotationToolTipFeedback === undefined) { this.rollRotationToolTipFeedback = null; }
        }
    }
    PieceOfFurnitureRollRotationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureRollRotationState";


    /**
     * Furniture elevation state. This states manages the elevation change of a piece of furniture.
     * @extends PlanController.ControllerState
     * @class
     */
    export class PieceOfFurnitureElevationState extends PlanController.ControllerState {
        public __parent: any;
        magnetismEnabled: boolean;

        deltaYToElevationPoint: number;

        selectedPiece: HomePieceOfFurniture;

        oldElevation: number;

        elevationToolTipFeedback: string;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return this.selectedPiece != null && this.__parent.isPieceOfFurniturePartOfBasePlan(this.selectedPiece);
        }

        /**
         * 
         */
        public enter() {
            this.elevationToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "elevationToolTipFeedback");
            this.selectedPiece = <HomePieceOfFurniture><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            const elevationPoint: number[] = this.selectedPiece.getPoints()[1];
            this.deltaYToElevationPoint = Math.fround(this.__parent.getYLastMousePress() - elevationPoint[1]); // Java's float difference (PlanController.java:11787, defect 505)
            this.oldElevation = this.selectedPiece.getElevation();
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.oldElevation), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            const topRightPoint: number[] = this.selectedPiece.getPoints()[1];
            // Java's float differences (PlanController.java:11804-11805, defect 505)
            const deltaY: number = Math.fround(Math.fround(y - this.deltaYToElevationPoint) - topRightPoint[1]);
            let newElevation: number = Math.fround(this.oldElevation - deltaY);
            newElevation = Math.min(Math.max(newElevation, 0.0), this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumElevation());
            if (this.magnetismEnabled){
                newElevation = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMagnetizedLength(newElevation, planView.getPixelLength());
            }
            this.selectedPiece.setElevation(newElevation);
            if (this.magnetismEnabled && this.selectedPiece != null){
                this.__parent.adjustPieceOfFurnitureElevation(this.selectedPiece, false, 3 * PlanController.PIXEL_MARGIN / this.__parent.getScale());
            }
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.selectedPiece.getElevation()), x, y);
            }
            planView.makeSelectionVisible();
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postPieceOfFurnitureElevation(this.selectedPiece, this.oldElevation);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedPiece.setElevation(this.oldElevation);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedPiece = null;
        }

        getToolTipFeedbackText(height: number): string {
            return CoreTools.format(this.elevationToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(height));
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.deltaYToElevationPoint === undefined) { this.deltaYToElevationPoint = 0; }
            if (this.selectedPiece === undefined) { this.selectedPiece = null; }
            if (this.oldElevation === undefined) { this.oldElevation = 0; }
            if (this.elevationToolTipFeedback === undefined) { this.elevationToolTipFeedback = null; }
        }
    }
    PieceOfFurnitureElevationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureElevationState";


    /**
     * Furniture height state. This states manages the height resizing of a piece of furniture.
     * Caution: Do not use for furniture with a roll or pitch angle different from 0
     * @extends PlanController.ControllerState
     * @class
     */
    export class PieceOfFurnitureHeightState extends PlanController.ControllerState {
        public __parent: any;
        magnetismEnabled: boolean;

        deltaYToResizePoint: number;

        resizedPiece: PlanController.ResizedPieceOfFurniture;

        topLeftPoint: number[];

        resizePoint: number[];

        resizeToolTipFeedback: string;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return this.resizedPiece != null && this.__parent.isPieceOfFurniturePartOfBasePlan(this.resizedPiece.getPieceOfFurniture());
        }

        /**
         * 
         */
        public enter() {
            this.resizeToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "heightResizeToolTipFeedback");
            const selectedPiece: HomePieceOfFurniture = <HomePieceOfFurniture><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.resizedPiece = new PlanController.ResizedPieceOfFurniture(selectedPiece);
            const resizedPiecePoints: number[][] = selectedPiece.getPoints();
            this.resizePoint = resizedPiecePoints[3];
            this.deltaYToResizePoint = Math.fround(this.__parent.getYLastMousePress() - this.resizePoint[1]); // Java's float difference (PlanController.java:11896, defect 506)
            this.topLeftPoint = resizedPiecePoints[0];
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(selectedPiece.getHeight()), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            const selectedPiece: HomePieceOfFurniture = this.resizedPiece.getPieceOfFurniture();
            // Java's float differences, quotient and products (PlanController.java:11913-11932, defect 506)
            const deltaY: number = Math.fround(Math.fround(y - this.deltaYToResizePoint) - this.resizePoint[1]);
            let newHeight: number = Math.fround(this.resizedPiece.getHeight() - deltaY);
            newHeight = Math.max(newHeight, 0.0);
            if (this.magnetismEnabled){
                newHeight = Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMagnetizedLength(newHeight, planView.getPixelLength())); // Java's floats of its length unit (PlanController.java:11916-11920, defect 518)
            }
            newHeight = Math.min(Math.max(newHeight, Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMinimumLength())), this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumLength());
            if (selectedPiece.isDeformable() && !selectedPiece.isHorizontallyRotated() && selectedPiece.getModelTransformations() == null){
                this.__parent.setPieceOfFurnitureSize(this.resizedPiece, this.resizedPiece.getWidth(), this.resizedPiece.getDepth(), newHeight);
            } else {
                const scale: number = Math.fround(newHeight / this.resizedPiece.getHeight());
                const newWidth: number = Math.fround(this.resizedPiece.getWidth() * scale);
                const newDepth: number = Math.fround(this.resizedPiece.getDepth() * scale);
                const angle: number = selectedPiece.getAngle();
                const cos: number = Math.cos(angle);
                const sin: number = Math.sin(angle);
                const newX: number = <number>(this.topLeftPoint[0] + (newWidth * cos - newDepth * sin) / 2.0);
                const newY: number = <number>(this.topLeftPoint[1] + (newWidth * sin + newDepth * cos) / 2.0);
                selectedPiece.setX(newX);
                selectedPiece.setY(newY);
                this.__parent.setPieceOfFurnitureSize(this.resizedPiece, newWidth, newDepth, newHeight);
            }
            planView.makePointVisible(x, y);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(newHeight), x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postPieceOfFurnitureHeightResize(this.resizedPiece);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.__parent.resetPieceOfFurnitureSize(this.resizedPiece);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.resizedPiece = null;
        }

        getToolTipFeedbackText(height: number): string {
            return CoreTools.format(this.resizeToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(height));
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.deltaYToResizePoint === undefined) { this.deltaYToResizePoint = 0; }
            if (this.resizedPiece === undefined) { this.resizedPiece = null; }
            if (this.topLeftPoint === undefined) { this.topLeftPoint = null; }
            if (this.resizePoint === undefined) { this.resizePoint = null; }
            if (this.resizeToolTipFeedback === undefined) { this.resizeToolTipFeedback = null; }
        }
    }
    PieceOfFurnitureHeightState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureHeightState";


    /**
     * Furniture resize state. This states manages the resizing of a piece of furniture.
     * @extends PlanController.ControllerState
     * @class
     */
    export class PieceOfFurnitureResizeState extends PlanController.ControllerState {
        public __parent: any;
        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        widthOrDepthResizingActivated: boolean;

        deltaXToResizePoint: number;

        deltaYToResizePoint: number;

        resizedPiece: PlanController.ResizedPieceOfFurniture;

        resizedPieceWidthInPlan: number;

        resizePoint: number[];

        topLeftPoint: number[];

        widthResizeToolTipFeedback: string;

        depthResizeToolTipFeedback: string;

        heightResizeToolTipFeedback: string;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return this.resizedPiece != null && this.__parent.isPieceOfFurniturePartOfBasePlan(this.resizedPiece.getPieceOfFurniture());
        }

        /**
         * 
         */
        public enter() {
            this.widthResizeToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "widthResizeToolTipFeedback");
            this.depthResizeToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "depthResizeToolTipFeedback");
            this.heightResizeToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "heightResizeToolTipFeedback");
            const selectedPiece: HomePieceOfFurniture = <HomePieceOfFurniture><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.resizedPiece = new PlanController.ResizedPieceOfFurniture(selectedPiece);
            this.resizedPieceWidthInPlan = selectedPiece.getWidthInPlan();
            const resizedPiecePoints: number[][] = selectedPiece.getPoints();
            this.resizePoint = resizedPiecePoints[2];
            // Java's float differences (PlanController.java:12032-12033, defect 507)
            this.deltaXToResizePoint = Math.fround(this.__parent.getXLastMousePress() - this.resizePoint[0]);
            this.deltaYToResizePoint = Math.fround(this.__parent.getYLastMousePress() - this.resizePoint[1]);
            this.topLeftPoint = resizedPiecePoints[0];
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (this.__parent.wasMagnetismToggledLastMousePress());
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.widthOrDepthResizingActivated = this.__parent.wasDuplicationActivatedLastMousePress();
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(selectedPiece.getWidth(), selectedPiece.getDepth(), selectedPiece.getHeight()), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            const selectedPiece: HomePieceOfFurniture = this.resizedPiece.getPieceOfFurniture();
            const angle: number = selectedPiece.getAngle();
            const cos: number = Math.cos(angle);
            const sin: number = Math.sin(angle);
            // Java's float differences, casts, quotient and products, and the float magnetised and minimum lengths its unit answers (PlanController.java:12056-12099, defect 507)
            const deltaX: number = Math.fround(Math.fround(x - this.deltaXToResizePoint) - this.topLeftPoint[0]);
            const deltaY: number = Math.fround(Math.fround(y - this.deltaYToResizePoint) - this.topLeftPoint[1]);
            let newWidth: number = Math.fround(deltaY * sin + deltaX * cos);
            if (this.magnetismEnabled){
                newWidth = Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMagnetizedLength(newWidth, planView.getPixelLength()));
            }
            newWidth = Math.min(Math.max(newWidth, Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMinimumLength())), this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumLength());
            let newDepth: number = this.resizedPiece.getDepth();
            let newHeight: number = this.resizedPiece.getHeight();
            let doorOrWindowBoundToWall: boolean = this.resizedPiece.isDoorOrWindowBoundToWall();
            if (this.isProprortionallyResized(selectedPiece)){
                const scale: number = Math.fround(newWidth / this.resizedPieceWidthInPlan);
                newWidth = Math.fround(this.resizedPiece.getWidth() * scale);
                newDepth = Math.fround(this.resizedPiece.getDepth() * scale);
                newHeight = Math.fround(this.resizedPiece.getHeight() * scale);
                doorOrWindowBoundToWall = newDepth === this.resizedPiece.getDepth();
            } else if (!selectedPiece.isWidthDepthDeformable()){
                newDepth = Math.fround(Math.fround(this.resizedPiece.getDepth() * newWidth) / this.resizedPiece.getWidth());
            } else if (!this.resizedPiece.isDoorOrWindowBoundToWall() || !this.magnetismEnabled || this.widthOrDepthResizingActivated){
                newDepth = Math.fround(deltaY * cos - deltaX * sin);
                if (this.magnetismEnabled){
                    newDepth = Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMagnetizedLength(newDepth, planView.getPixelLength()));
                }
                newDepth = Math.min(Math.max(newDepth, Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMinimumLength())), this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumLength());
                doorOrWindowBoundToWall = newDepth === this.resizedPiece.getDepth();
                if (this.widthOrDepthResizingActivated){
                    if (/* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(java.awt.geom.Line2D.relativeCCW(this.topLeftPoint[0], this.topLeftPoint[1], this.resizePoint[0], this.resizePoint[1], Math.fround(x - this.deltaXToResizePoint), Math.fround(y - this.deltaYToResizePoint))) >= 0){
                        newDepth = this.resizedPiece.getDepth();
                    } else {
                        newWidth = this.resizedPiece.getWidth();
                    }
                }
            }
            this.__parent.setPieceOfFurnitureSize(this.resizedPiece, newWidth, newDepth, newHeight);
            if (this.resizedPiece.isDoorOrWindowBoundToWall()){
                (<HomeDoorOrWindow>selectedPiece).setBoundToWall(this.magnetismEnabled && doorOrWindowBoundToWall);
            }
            const newX: number = <number>(this.topLeftPoint[0] + (selectedPiece.getWidthInPlan() * cos - selectedPiece.getDepthInPlan() * sin) / 2.0);
            const newY: number = <number>(this.topLeftPoint[1] + (selectedPiece.getWidthInPlan() * sin + selectedPiece.getDepthInPlan() * cos) / 2.0);
            selectedPiece.setX(newX);
            selectedPiece.setY(newY);
            planView.makePointVisible(x, y);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(newWidth, newDepth, newHeight), x, y);
            }
        }

        /**
         * Returns <code>true</code> if the <code>piece</code> should be proportionally resized.
         * @param {HomePieceOfFurniture} piece
         * @return {boolean}
         * @private
         */
        isProprortionallyResized(piece: HomePieceOfFurniture): boolean {
            return !piece.isDeformable() || piece.isHorizontallyRotated() || piece.getModelTransformations() != null || this.alignmentActivated;
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postPieceOfFurnitureWidthAndDepthResize(this.resizedPiece);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} duplicationActivated
         */
        public setDuplicationActivated(duplicationActivated: boolean) {
            this.widthOrDepthResizingActivated = duplicationActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.__parent.resetPieceOfFurnitureSize(this.resizedPiece);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.resizedPiece = null;
        }

        getToolTipFeedbackText(width: number, depth: number, height: number): string {
            let toolTipFeedbackText: string = "<html>" + CoreTools.format(this.widthResizeToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(width));
            if (!(this.resizedPiece.getPieceOfFurniture() != null && this.resizedPiece.getPieceOfFurniture() instanceof <any>HomeDoorOrWindow) || !(<HomeDoorOrWindow>this.resizedPiece.getPieceOfFurniture()).isBoundToWall() || this.isProprortionallyResized(this.resizedPiece.getPieceOfFurniture())){
                toolTipFeedbackText += "<br>" + CoreTools.format(this.depthResizeToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(depth));
            }
            if (this.isProprortionallyResized(this.resizedPiece.getPieceOfFurniture())){
                toolTipFeedbackText += "<br>" + CoreTools.format(this.heightResizeToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(height));
            }
            return toolTipFeedbackText;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
            if (this.widthOrDepthResizingActivated === undefined) { this.widthOrDepthResizingActivated = false; }
            if (this.deltaXToResizePoint === undefined) { this.deltaXToResizePoint = 0; }
            if (this.deltaYToResizePoint === undefined) { this.deltaYToResizePoint = 0; }
            if (this.resizedPiece === undefined) { this.resizedPiece = null; }
            if (this.resizedPieceWidthInPlan === undefined) { this.resizedPieceWidthInPlan = 0; }
            if (this.resizePoint === undefined) { this.resizePoint = null; }
            if (this.topLeftPoint === undefined) { this.topLeftPoint = null; }
            if (this.widthResizeToolTipFeedback === undefined) { this.widthResizeToolTipFeedback = null; }
            if (this.depthResizeToolTipFeedback === undefined) { this.depthResizeToolTipFeedback = null; }
            if (this.heightResizeToolTipFeedback === undefined) { this.heightResizeToolTipFeedback = null; }
        }
    }
    PieceOfFurnitureResizeState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureResizeState";


    /**
     * Light power state. This states manages the power modification of a light.
     * @extends PlanController.ControllerState
     * @class
     */
    export class LightPowerModificationState extends PlanController.ControllerState {
        public __parent: any;
        deltaXToModificationPoint: number;

        selectedLight: HomeLight;

        oldPower: number;

        lightPowerToolTipFeedback: string;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.lightPowerToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "lightPowerToolTipFeedback");
            this.selectedLight = <HomeLight><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            const resizePoint: number[] = this.selectedLight.getPoints()[3];
            this.deltaXToModificationPoint = Math.fround(this.__parent.getXLastMousePress() - resizePoint[0]); // Java's float difference (PlanController.java:12217, defect 508)
            this.oldPower = this.selectedLight.getPower();
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.oldPower), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            const bottomLeftPoint: number[] = this.selectedLight.getPoints()[3];
            // Java's float differences, quotient, product and sum (PlanController.java:12232-12233, defect 508)
            const deltaX: number = Math.fround(Math.fround(x - this.deltaXToModificationPoint) - bottomLeftPoint[0]);
            let newPower: number = Math.fround(this.oldPower + Math.fround(Math.fround(deltaX / 100.0) * this.__parent.getScale()));
            newPower = Math.min(Math.max(newPower, 0.0), 1.0);
            this.selectedLight.setPower(newPower);
            planView.makePointVisible(x, y);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(newPower), x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postLightPowerModification(this.selectedLight, this.oldPower);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public escape() {
            this.selectedLight.setPower(this.oldPower);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedLight = null;
        }

        getToolTipFeedbackText(power: number): string {
            return CoreTools.format(this.lightPowerToolTipFeedback, Math.roundToInt(Math.fround(power * 100))); // Java's float product (defect 508) and int Math.round(float) (defect 509) (PlanController.java:12266)
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.deltaXToModificationPoint === undefined) { this.deltaXToModificationPoint = 0; }
            if (this.selectedLight === undefined) { this.selectedLight = null; }
            if (this.oldPower === undefined) { this.oldPower = 0; }
            if (this.lightPowerToolTipFeedback === undefined) { this.lightPowerToolTipFeedback = null; }
        }
    }
    LightPowerModificationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.LightPowerModificationState";


    /**
     * Furniture name offset state. This state manages the name offset of a piece of furniture.
     * @extends PlanController.ControllerState
     * @class
     */
    export class PieceOfFurnitureNameOffsetState extends PlanController.ControllerState {
        public __parent: any;
        selectedPiece: HomePieceOfFurniture;

        oldNameXOffset: number;

        oldNameYOffset: number;

        xLastMouseMove: number;

        yLastMouseMove: number;

        alignmentActivated: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.selectedPiece = <HomePieceOfFurniture><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.oldNameXOffset = this.selectedPiece.getNameXOffset();
            this.oldNameYOffset = this.selectedPiece.getNameYOffset();
            this.xLastMouseMove = this.__parent.getXLastMousePress();
            this.yLastMouseMove = this.__parent.getYLastMousePress();
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (this.alignmentActivated){
                const alignedPoint: PlanController.PointWithAngleMagnetism = new PlanController.PointWithAngleMagnetism(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress(), x, y, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), this.__parent.getView().getPixelLength(), 4);
                x = alignedPoint.getX();
                y = alignedPoint.getY();
            }
            // Java's float sums (PlanController.java:12311-12312, defect 510)
            this.selectedPiece.setNameXOffset(Math.fround(this.selectedPiece.getNameXOffset() + x) - this.xLastMouseMove);
            this.selectedPiece.setNameYOffset(Math.fround(this.selectedPiece.getNameYOffset() + y) - this.yLastMouseMove);
            this.xLastMouseMove = x;
            this.yLastMouseMove = y;
            this.__parent.getView().makePointVisible(x, y);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postPieceOfFurnitureNameOffset(this.selectedPiece, this.oldNameXOffset, this.oldNameYOffset);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public escape() {
            this.selectedPiece.setNameXOffset(this.oldNameXOffset);
            this.selectedPiece.setNameYOffset(this.oldNameYOffset);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().setResizeIndicatorVisible(false);
            this.selectedPiece = null;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedPiece === undefined) { this.selectedPiece = null; }
            if (this.oldNameXOffset === undefined) { this.oldNameXOffset = 0; }
            if (this.oldNameYOffset === undefined) { this.oldNameYOffset = 0; }
            if (this.xLastMouseMove === undefined) { this.xLastMouseMove = 0; }
            if (this.yLastMouseMove === undefined) { this.yLastMouseMove = 0; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
        }
    }
    PieceOfFurnitureNameOffsetState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureNameOffsetState";


    /**
     * Furniture name rotation state. This state manages the name rotation of a piece of furniture.
     * @extends PlanController.ControllerState
     * @class
     */
    export class PieceOfFurnitureNameRotationState extends PlanController.ControllerState {
        public __parent: any;
        static STEP_COUNT: number = 24;

        selectedPiece: HomePieceOfFurniture;

        oldNameAngle: number;

        angleMousePress: number;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.selectedPiece = <HomePieceOfFurniture><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            // Java's float sums, differences and cast (PlanController.java:12371-12372, defect 511)
            this.angleMousePress = Math.fround(Math.atan2(Math.fround(Math.fround(this.selectedPiece.getY() + this.selectedPiece.getNameYOffset()) - this.__parent.getYLastMousePress()), Math.fround(Math.fround(this.__parent.getXLastMousePress() - this.selectedPiece.getX()) - this.selectedPiece.getNameXOffset())));
            this.oldNameAngle = this.selectedPiece.getNameAngle();
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            // Java's float sums, differences, cast, step, quotient and product (PlanController.java:12383-12394, defect 511)
            if (x !== Math.fround(this.selectedPiece.getX() + this.selectedPiece.getNameXOffset()) || y !== Math.fround(this.selectedPiece.getY() + this.selectedPiece.getNameYOffset())){
                const angleMouseMove: number = Math.fround(Math.atan2(Math.fround(Math.fround(this.selectedPiece.getY() + this.selectedPiece.getNameYOffset()) - y), Math.fround(Math.fround(x - this.selectedPiece.getX()) - this.selectedPiece.getNameXOffset())));
                let newAngle: number = Math.fround(Math.fround(this.oldNameAngle - angleMouseMove) + this.angleMousePress);
                if (this.alignmentActivated || this.magnetismEnabled){
                    const angleStep: number = Math.fround(2 * Math.fround(Math.PI) / PieceOfFurnitureNameRotationState.STEP_COUNT);
                    newAngle = Math.fround(Math.roundToInt(Math.fround(newAngle / angleStep)) * angleStep); // Java's int Math.round(float) (PlanController.java:12394, defect 512)
                }
                this.selectedPiece.setNameAngle(newAngle);
                this.__parent.getView().makePointVisible(x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postPieceOfFurnitureNameRotation(this.selectedPiece, this.oldNameAngle);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedPiece.setNameAngle(this.oldNameAngle);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().setResizeIndicatorVisible(false);
            this.selectedPiece = null;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedPiece === undefined) { this.selectedPiece = null; }
            if (this.oldNameAngle === undefined) { this.oldNameAngle = 0; }
            if (this.angleMousePress === undefined) { this.angleMousePress = 0; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
        }
    }
    PieceOfFurnitureNameRotationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PieceOfFurnitureNameRotationState";


    /**
     * Camera yaw change state. This states manages the change of the observer camera yaw angle.
     * @extends PlanController.ControllerState
     * @class
     */
    export class CameraYawRotationState extends PlanController.ControllerState {
        public __parent: any;
        selectedCamera: ObserverCamera;

        oldYaw: number;

        xLastMouseMove: number;

        yLastMouseMove: number;

        angleLastMouseMove: number;

        rotationToolTipFeedback: string;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.rotationToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "cameraYawRotationToolTipFeedback");
            this.selectedCamera = <ObserverCamera><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.oldYaw = this.selectedCamera.getYaw();
            this.xLastMouseMove = this.__parent.getXLastMousePress();
            this.yLastMouseMove = this.__parent.getYLastMousePress();
            this.angleLastMouseMove = Math.fround(Math.atan2(Math.fround(this.selectedCamera.getY() - this.yLastMouseMove), Math.fround(this.xLastMouseMove - this.selectedCamera.getX()))); // Java's float differences and cast (PlanController.java:12466-12467, defect 513)
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.oldYaw), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (x !== this.selectedCamera.getX() || y !== this.selectedCamera.getY()){
                // Java's float differences, products, sums and casts (PlanController.java:12480-12495, defect 513); the sign of the products' difference needs no round of the difference
                const angleMouseMove: number = Math.fround(Math.atan2(Math.fround(this.selectedCamera.getY() - y), Math.fround(x - this.selectedCamera.getX())));
                let deltaYaw: number = Math.fround(this.angleLastMouseMove - angleMouseMove);
                const orientation: number = /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(Math.fround(Math.fround(y - this.selectedCamera.getY()) * Math.fround(this.xLastMouseMove - this.selectedCamera.getX()))
                    - Math.fround(Math.fround(this.yLastMouseMove - this.selectedCamera.getY()) * Math.fround(x - this.selectedCamera.getX())));
                if (orientation < 0 && deltaYaw > 0){
                    deltaYaw = Math.fround(deltaYaw - Math.fround(Math.PI * 2.0));
                } else if (orientation > 0 && deltaYaw < 0){
                    deltaYaw = Math.fround(deltaYaw + Math.fround(Math.PI * 2.0));
                }
                const newYaw: number = Math.fround(this.selectedCamera.getYaw() + deltaYaw);
                this.selectedCamera.setYaw(newYaw);
                if (this.__parent.feedbackDisplayed){
                    this.__parent.getView().setToolTipFeedback(this.getToolTipFeedbackText(newYaw), x, y);
                }
                this.xLastMouseMove = x;
                this.yLastMouseMove = y;
                this.angleLastMouseMove = angleMouseMove;
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public escape() {
            this.selectedCamera.setYaw(this.oldYaw);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedCamera = null;
        }

        getToolTipFeedbackText(angle: number): string {
            // Java's long Math.round(double), its long sum and remainder (PlanController.java:12528-12529, defect 514)
            return CoreTools.format(this.rotationToolTipFeedback, BigInt.asIntN(64, Math.roundToLong(/* toDegrees */(x => x * 180 / Math.PI)(angle)) + BigInt(360)) % BigInt(360));
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedCamera === undefined) { this.selectedCamera = null; }
            if (this.oldYaw === undefined) { this.oldYaw = 0; }
            if (this.xLastMouseMove === undefined) { this.xLastMouseMove = 0; }
            if (this.yLastMouseMove === undefined) { this.yLastMouseMove = 0; }
            if (this.angleLastMouseMove === undefined) { this.angleLastMouseMove = 0; }
            if (this.rotationToolTipFeedback === undefined) { this.rotationToolTipFeedback = null; }
        }
    }
    CameraYawRotationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.CameraYawRotationState";


    /**
     * Camera pitch rotation state. This states manages the change of the observer camera pitch angle.
     * @extends PlanController.ControllerState
     * @class
     */
    export class CameraPitchRotationState extends PlanController.ControllerState {
        public __parent: any;
        selectedCamera: ObserverCamera;

        oldPitch: number;

        rotationToolTipFeedback: string;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.rotationToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "cameraPitchRotationToolTipFeedback");
            this.selectedCamera = <ObserverCamera><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.oldPitch = this.selectedCamera.getPitch();
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.oldPitch), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            // Java's float differences and cast (PlanController.java:12568-12570, defect 515)
            let newPitch: number = Math.fround(this.oldPitch + Math.fround(y - this.__parent.getYLastMousePress()) * Math.cos(this.selectedCamera.getYaw()) * Math.PI / 360 - Math.fround(x - this.__parent.getXLastMousePress()) * Math.sin(this.selectedCamera.getYaw()) * Math.PI / 360);
            newPitch = Math.max(newPitch, -Math.fround(Math.PI) / 2); // Java's -(float)Math.PI / 2 (PlanController.java:12573)
            newPitch = Math.min(newPitch, Math.fround(Math.PI) / 2);
            this.selectedCamera.setPitch(newPitch);
            if (this.__parent.feedbackDisplayed){
                this.__parent.getView().setToolTipFeedback(this.getToolTipFeedbackText(newPitch), x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public escape() {
            this.selectedCamera.setPitch(this.oldPitch);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedCamera = null;
        }

        getToolTipFeedbackText(angle: number): string {
            // Java's long Math.round(double) and its long remainder (PlanController.java:12603-12604, defect 516)
            return CoreTools.format(this.rotationToolTipFeedback, Math.roundToLong(/* toDegrees */(x => x * 180 / Math.PI)(angle)) % BigInt(360));
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedCamera === undefined) { this.selectedCamera = null; }
            if (this.oldPitch === undefined) { this.oldPitch = 0; }
            if (this.rotationToolTipFeedback === undefined) { this.rotationToolTipFeedback = null; }
        }
    }
    CameraPitchRotationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.CameraPitchRotationState";


    /**
     * Camera elevation state. This states manages the change of the observer camera elevation.
     * @extends PlanController.ControllerState
     * @class
     */
    export class CameraElevationState extends PlanController.ControllerState {
        public __parent: any;
        selectedCamera: ObserverCamera;

        oldElevation: number;

        cameraElevationToolTipFeedback: string;

        observerHeightToolTipFeedback: string;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.cameraElevationToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "cameraElevationToolTipFeedback");
            this.observerHeightToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "observerHeightToolTipFeedback");
            this.selectedCamera = <ObserverCamera><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.oldElevation = this.selectedCamera.getZ();
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.oldElevation), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            // Java's float difference and cast and the float minimum (PlanController.java:12646-12650, defect 517)
            let newElevation: number = Math.fround(this.oldElevation - Math.fround(y - this.__parent.getYLastMousePress()));
            const levels: Array<Level> = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getLevels();
            const minimumElevation: number = /* size */(<number>levels.length) === 0 ? 10 : Math.fround(10 + /* get */levels[0].getElevation());
            newElevation = Math.min(Math.max(newElevation, minimumElevation), this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumElevation());
            this.selectedCamera.setZ(newElevation);
            if (this.__parent.feedbackDisplayed){
                this.__parent.getView().setToolTipFeedback(this.getToolTipFeedbackText(newElevation), x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public escape() {
            this.selectedCamera.setZ(this.oldElevation);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedCamera = null;
        }

        getToolTipFeedbackText(elevation: number): string {
            let toolTipFeedbackText: string = "<html>" + CoreTools.format(this.cameraElevationToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(elevation));
            if (!this.selectedCamera.isFixedSize() && elevation >= 70 && elevation <= 218.75){
                toolTipFeedbackText += "<br>" + CoreTools.format(this.observerHeightToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(Math.fround(Math.fround(elevation * 15) / 14))); // Java's float product and quotient (PlanController.java:12683, defect 517)
            }
            return toolTipFeedbackText;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedCamera === undefined) { this.selectedCamera = null; }
            if (this.oldElevation === undefined) { this.oldElevation = 0; }
            if (this.cameraElevationToolTipFeedback === undefined) { this.cameraElevationToolTipFeedback = null; }
            if (this.observerHeightToolTipFeedback === undefined) { this.observerHeightToolTipFeedback = null; }
        }
    }
    CameraElevationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.CameraElevationState";


    /**
     * Dimension line drawing state. This state manages dimension line creation at mouse press.
     * @extends PlanController.ControllerState
     * @class
     */
    export class DimensionLineDrawingState extends PlanController.ControllerState {
        public __parent: any;
        xStart: number;

        yStart: number;

        editingStartPoint: boolean;

        newDimensionLine: DimensionLine;

        oldSelection: Array<Selectable>;

        oldBasePlanLocked: boolean;

        oldAllLevelsSelection: boolean;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        offsetChoice: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.DIMENSION_LINE_CREATION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @param {PlanController.Mode} mode
         */
        public setMode(mode: PlanController.Mode) {
            this.escape();
            if (mode === PlanController.Mode.SELECTION_$LI$()){
                this.__parent.setState(this.__parent.getSelectionState());
            } else if (mode === PlanController.Mode.PANNING_$LI$()){
                this.__parent.setState(this.__parent.getPanningState());
            } else if (mode === PlanController.Mode.WALL_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getWallCreationState());
            } else if (mode === PlanController.Mode.ROOM_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getRoomCreationState());
            } else if (mode === PlanController.Mode.POLYLINE_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getPolylineCreationState());
            } else if (mode === PlanController.Mode.LABEL_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getLabelCreationState());
            }
        }

        /**
         * 
         */
        public enter() {
            this.oldSelection = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            this.oldBasePlanLocked = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
            this.oldAllLevelsSelection = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection();
            this.xStart = this.__parent.getXLastMouseMove();
            this.yStart = this.__parent.getYLastMouseMove();
            this.editingStartPoint = false;
            this.offsetChoice = false;
            this.newDimensionLine = null;
            this.__parent.deselectAll();
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.toggleMagnetism(this.__parent.wasMagnetismToggledLastMousePress());
            const dimensionLine: DimensionLine = this.__parent.getMeasuringDimensionLineAt(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress(), this.magnetismEnabled);
            if (this.__parent.feedbackDisplayed){
                if (dimensionLine != null){
                    this.__parent.getView().setDimensionLinesFeedback(/* asList */[dimensionLine].slice(0));
                }
                this.__parent.getView().setAlignmentFeedback(DimensionLine, null, this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress(), false);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            planView.deleteFeedback();
            if (this.offsetChoice){
                const distanceToDimensionLine: number = <number>java.awt.geom.Line2D.ptLineDist(this.newDimensionLine.getXStart(), this.newDimensionLine.getYStart(), this.newDimensionLine.getXEnd(), this.newDimensionLine.getYEnd(), x, y);
                if (this.newDimensionLine.getLength() > 0){
                    const relativeCCW: number = java.awt.geom.Line2D.relativeCCW(this.newDimensionLine.getXStart(), this.newDimensionLine.getYStart(), this.newDimensionLine.getXEnd(), this.newDimensionLine.getYEnd(), x, y);
                    this.newDimensionLine.setOffset(-/* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(relativeCCW) * distanceToDimensionLine);
                }
            } else {
                let newX: number;
                let newY: number;
                if (this.magnetismEnabled || this.alignmentActivated){
                    const point: PlanController.PointWithAngleMagnetism = new PlanController.PointWithAngleMagnetism(this.xStart, this.yStart, x, y, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), planView.getPixelLength());
                    newX = point.getX();
                    newY = point.getY();
                } else {
                    newX = x;
                    newY = y;
                }
                if (this.newDimensionLine == null){
                    this.newDimensionLine = this.__parent.createDimensionLine(this.xStart, this.yStart, newX, newY, 0);
                    this.__parent.getView().setDimensionLinesFeedback(null);
                } else {
                    if (this.editingStartPoint){
                        this.newDimensionLine.setXStart(newX);
                        this.newDimensionLine.setYStart(newY);
                    } else {
                        this.newDimensionLine.setXEnd(newX);
                        this.newDimensionLine.setYEnd(newY);
                    }
                }
                this.updateReversedDimensionLine();
                if (this.__parent.feedbackDisplayed){
                    planView.setAlignmentFeedback(DimensionLine, this.newDimensionLine, newX, newY, false);
                }
            }
            planView.makePointVisible(x, y);
        }

        /**
         * Swaps start and end point of the created dimension line if needed
         * to ensure its text is never upside down.
         * @private
         */
        updateReversedDimensionLine() {
            const angle: number = this.getDimensionLineAngle();
            const reverse: boolean = angle < -Math.PI / 2 || angle > Math.PI / 2;
            if ((reverse) !== (this.editingStartPoint)){
                PlanController.reverseDimensionLine(this.newDimensionLine);
                this.editingStartPoint = !this.editingStartPoint;
            }
        }

        getDimensionLineAngle(): number {
            if (this.newDimensionLine.getLength() === 0){
                return 0;
            } else {
                if (this.editingStartPoint){
                    return Math.atan2(Math.fround(this.yStart - this.newDimensionLine.getYStart()), Math.fround(this.newDimensionLine.getXStart() - this.xStart));
                } else {
                    return Math.atan2(Math.fround(this.yStart - this.newDimensionLine.getYEnd()), Math.fround(this.newDimensionLine.getXEnd() - this.xStart));
                }
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         * @param {number} clickCount
         * @param {boolean} shiftDown
         * @param {boolean} duplicationActivated
         */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
            if (this.newDimensionLine == null && clickCount === 2){
                const dimensionLine: DimensionLine = this.__parent.getMeasuringDimensionLineAt(x, y, this.magnetismEnabled);
                if (dimensionLine != null){
                    this.newDimensionLine = this.__parent.createDimensionLine(dimensionLine.getXStart(), dimensionLine.getYStart(), dimensionLine.getXEnd(), dimensionLine.getYEnd(), dimensionLine.getOffset());
                    if (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH){
                        this.validateDrawnDimensionLine();
                    }
                } else {
                    this.__parent.setState(this.__parent.getDimensionLineCreationState());
                    return;
                }
            }
            if (this.newDimensionLine != null){
                if (this.offsetChoice){
                    this.validateDrawnDimensionLine();
                } else {
                    this.offsetChoice = true;
                    const planView: PlanView = this.__parent.getView();
                    planView.setCursor(PlanView.CursorType.HEIGHT);
                    planView.deleteFeedback();
                }
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            if (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH && this.newDimensionLine != null){
                this.validateDrawnDimensionLine();
            }
        }

        validateDrawnDimensionLine() {
            this.__parent.selectItem(this.newDimensionLine);
            this.__parent.postCreateDimensionLines(/* asList */[this.newDimensionLine].slice(0), this.oldSelection, this.oldBasePlanLocked, this.oldAllLevelsSelection);
            this.newDimensionLine = null;
            if (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH){
                this.__parent.setState(this.__parent.getSelectionState());
            } else {
                this.__parent.setState(this.__parent.getDimensionLineCreationState());
            }
        }

        /**
         * 
         * @param {boolean} editionActivated
         */
        public setEditionActivated(editionActivated: boolean) {
            const planView: PlanView = this.__parent.getView();
            if (editionActivated){
                planView.deleteFeedback();
                if (this.newDimensionLine == null){
                    planView.setToolTipEditedProperties(["X", "Y"], [this.xStart, this.yStart], this.xStart, this.yStart);
                } else if (this.offsetChoice){
                    planView.setToolTipEditedProperties(["OFFSET"], [this.newDimensionLine.getOffset()], this.newDimensionLine.getXEnd(), this.newDimensionLine.getYEnd());
                } else {
                    planView.setToolTipEditedProperties(["LENGTH", "ANGLE"], [this.newDimensionLine.getLength(), (<number>Math.round(/* toDegrees */(x => x * 180 / Math.PI)(this.getDimensionLineAngle()))|0)], this.newDimensionLine.getXEnd(), this.newDimensionLine.getYEnd());
                }
                this.showDimensionLineFeedback();
            } else {
                if (this.newDimensionLine == null){
                    const lengthUnit: any = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit();
                    const defaultLength: number = lengthUnit.isMetric() ? 100 : Math.fround(LengthUnit.footToCentimeter(3)); // Java's float (PlanController.java:13002, defect 522)
                    this.newDimensionLine = this.__parent.createDimensionLine(this.xStart, this.yStart, this.xStart + defaultLength, this.yStart, 0);
                    planView.deleteFeedback();
                    this.setEditionActivated(true);
                } else if (this.offsetChoice){
                    this.validateDrawnDimensionLine();
                } else {
                    this.offsetChoice = true;
                    this.setEditionActivated(true);
                }
            }
        }

        /**
         * 
         * @param {string} editableProperty
         * @param {Object} value
         */
        public updateEditableProperty(editableProperty: any, value: any) {
            // Java's float maximum length and floatValue, minimum, differences and casts (PlanController.java:13018-13066, defect 522)
            const maximumLength: number = Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumLength());
            if (this.newDimensionLine == null){
                switch((editableProperty)) {
                case "X":
                    this.xStart = value != null ? Math.fround(<number>value) : 0;
                    this.xStart = Math.max(-maximumLength, Math.min(this.xStart, maximumLength));
                    break;
                case "Y":
                    this.yStart = value != null ? Math.fround(<number>value) : 0;
                    this.yStart = Math.max(-maximumLength, Math.min(this.yStart, maximumLength));
                    break;
                }
            } else if (this.offsetChoice){
                if (editableProperty === "OFFSET"){
                    let offset: number = value != null ? /* floatValue */(<number>value) : 0;
                    offset = Math.max(-maximumLength, Math.min(offset, maximumLength));
                    this.newDimensionLine.setOffset(offset);
                }
            } else {
                let newX: number;
                let newY: number;
                switch((editableProperty)) {
                case "LENGTH":
                    let length: number = value != null ? Math.fround(<number>value) : 0;
                    length = Math.max(Math.fround(0.001), Math.min(length, maximumLength));
                    let dimensionLineAngle: number = this.getDimensionLineAngle();
                    newX = this.xStart + length * Math.cos(dimensionLineAngle);
                    newY = this.yStart - length * Math.sin(dimensionLineAngle);
                    break;
                case "ANGLE":
                    dimensionLineAngle = /* toRadians */(x => x * Math.PI / 180)(value != null ? Math.fround(<number>value) : 0);
                    const dimensionLineLength: number = this.newDimensionLine.getLength();
                    newX = this.xStart + dimensionLineLength * Math.cos(dimensionLineAngle);
                    newY = this.yStart - dimensionLineLength * Math.sin(dimensionLineAngle);
                    break;
                default:
                    return;
                }
                if (this.editingStartPoint){
                    this.newDimensionLine.setXStart(newX);
                    this.newDimensionLine.setYStart(newY);
                } else {
                    this.newDimensionLine.setXEnd(newX);
                    this.newDimensionLine.setYEnd(newY);
                }
            }
            this.showDimensionLineFeedback();
        }

        showDimensionLineFeedback() {
            const planView: PlanView = this.__parent.getView();
            if (this.newDimensionLine == null){
                if (this.__parent.feedbackDisplayed){
                    planView.setAlignmentFeedback(DimensionLine, null, this.xStart, this.yStart, true);
                }
                planView.makePointVisible(this.xStart, this.yStart);
            } else if (!this.offsetChoice){
                let updatedX: number;
                let updatedY: number;
                if (this.editingStartPoint){
                    updatedX = this.newDimensionLine.getXStart();
                    updatedY = this.newDimensionLine.getYStart();
                } else {
                    updatedX = this.newDimensionLine.getXEnd();
                    updatedY = this.newDimensionLine.getYEnd();
                }
                this.updateReversedDimensionLine();
                if (this.__parent.feedbackDisplayed){
                    planView.setAlignmentFeedback(DimensionLine, this.newDimensionLine, updatedX, updatedY, false);
                }
                planView.makePointVisible(this.xStart, this.yStart);
                planView.makePointVisible(updatedX, updatedY);
            }
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            if (this.newDimensionLine != null && !this.offsetChoice){
                this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
            }
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            if (this.newDimensionLine != null){
                this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteDimensionLine(this.newDimensionLine);
            }
            if (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH){
                this.__parent.setState(this.__parent.getSelectionState());
            } else {
                this.__parent.setState(this.__parent.getDimensionLineCreationState());
            }
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().deleteFeedback();
            this.newDimensionLine = null;
            this.oldSelection = null;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.xStart === undefined) { this.xStart = 0; }
            if (this.yStart === undefined) { this.yStart = 0; }
            if (this.editingStartPoint === undefined) { this.editingStartPoint = false; }
            if (this.newDimensionLine === undefined) { this.newDimensionLine = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldAllLevelsSelection === undefined) { this.oldAllLevelsSelection = false; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
            if (this.offsetChoice === undefined) { this.offsetChoice = false; }
        }
    }
    DimensionLineDrawingState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DimensionLineDrawingState";


    /**
     * Dimension line resize state. This state manages dimension line resizing.
     * @extends PlanController.ControllerState
     * @class
     */
    export class DimensionLineResizeState extends PlanController.ControllerState {
        public __parent: any;
        selectedDimensionLine: DimensionLine;

        editingStartPoint: boolean;

        oldX: number;

        oldY: number;

        reversedDimensionLine: boolean;

        deltaXToResizePoint: number;

        deltaYToResizePoint: number;

        distanceFromResizePointToDimensionBaseLine: number;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            this.selectedDimensionLine = <DimensionLine><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.editingStartPoint = this.selectedDimensionLine === this.__parent.getResizedDimensionLineStartAt(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            if (this.editingStartPoint){
                this.oldX = this.selectedDimensionLine.getXStart();
                this.oldY = this.selectedDimensionLine.getYStart();
            } else {
                this.oldX = this.selectedDimensionLine.getXEnd();
                this.oldY = this.selectedDimensionLine.getYEnd();
            }
            this.reversedDimensionLine = false;
            let xResizePoint: number;
            let yResizePoint: number;
            // Java's float quotient, products, differences and distance (PlanController.java:13195-13237, defect 523)
            const alpha1: number = Math.fround(Math.fround(this.selectedDimensionLine.getYEnd() - this.selectedDimensionLine.getYStart()) / Math.fround(this.selectedDimensionLine.getXEnd() - this.selectedDimensionLine.getXStart()));
            if (Math.abs(alpha1) > 100000.0){
                xResizePoint = this.__parent.getXLastMousePress();
                if (this.editingStartPoint){
                    yResizePoint = this.selectedDimensionLine.getYStart();
                } else {
                    yResizePoint = this.selectedDimensionLine.getYEnd();
                }
            } else if (this.selectedDimensionLine.getYStart() === this.selectedDimensionLine.getYEnd()){
                if (this.editingStartPoint){
                    xResizePoint = this.selectedDimensionLine.getXStart();
                } else {
                    xResizePoint = this.selectedDimensionLine.getXEnd();
                }
                yResizePoint = this.__parent.getYLastMousePress();
            } else {
                const beta1: number = Math.fround(this.__parent.getYLastMousePress() - Math.fround(alpha1 * this.__parent.getXLastMousePress()));
                const alpha2: number = Math.fround(-1 / alpha1);
                let beta2: number;
                if (this.editingStartPoint){
                    beta2 = Math.fround(this.selectedDimensionLine.getYStart() - Math.fround(alpha2 * this.selectedDimensionLine.getXStart()));
                } else {
                    beta2 = Math.fround(this.selectedDimensionLine.getYEnd() - Math.fround(alpha2 * this.selectedDimensionLine.getXEnd()));
                }
                xResizePoint = Math.fround(Math.fround(beta2 - beta1) / Math.fround(alpha1 - alpha2));
                yResizePoint = Math.fround(Math.fround(alpha1 * xResizePoint) + beta1);
            }
            this.deltaXToResizePoint = Math.fround(this.__parent.getXLastMousePress() - xResizePoint);
            this.deltaYToResizePoint = Math.fround(this.__parent.getYLastMousePress() - yResizePoint);
            if (this.editingStartPoint){
                this.distanceFromResizePointToDimensionBaseLine = Math.fround(java.awt.geom.Point2D.distance(xResizePoint, yResizePoint, this.selectedDimensionLine.getXStart(), this.selectedDimensionLine.getYStart()));
                if (this.__parent.feedbackDisplayed){
                    planView.setAlignmentFeedback(DimensionLine, this.selectedDimensionLine, this.selectedDimensionLine.getXStart(), this.selectedDimensionLine.getYStart(), false);
                }
            } else {
                this.distanceFromResizePointToDimensionBaseLine = Math.fround(java.awt.geom.Point2D.distance(xResizePoint, yResizePoint, this.selectedDimensionLine.getXEnd(), this.selectedDimensionLine.getYEnd()));
                if (this.__parent.feedbackDisplayed){
                    planView.setAlignmentFeedback(DimensionLine, this.selectedDimensionLine, this.selectedDimensionLine.getXEnd(), this.selectedDimensionLine.getYEnd(), false);
                }
            }
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.toggleMagnetism(this.__parent.wasMagnetismToggledLastMousePress());
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            // Java's float differences, sums and casts (PlanController.java:13247-13324, defect 523)
            const xResizePoint: number = Math.fround(x - this.deltaXToResizePoint);
            const yResizePoint: number = Math.fround(y - this.deltaYToResizePoint);
            if (this.editingStartPoint){
                const distanceFromResizePointToDimensionLineEnd: number = java.awt.geom.Point2D.distance(xResizePoint, yResizePoint, this.selectedDimensionLine.getXEnd(), this.selectedDimensionLine.getYEnd());
                const distanceFromDimensionLineStartToDimensionLineEnd: number = Math.sqrt(distanceFromResizePointToDimensionLineEnd * distanceFromResizePointToDimensionLineEnd - this.distanceFromResizePointToDimensionBaseLine * this.distanceFromResizePointToDimensionBaseLine);
                if (distanceFromDimensionLineStartToDimensionLineEnd > 0){
                    let dimensionLineRelativeAngle: number = -Math.atan2(this.distanceFromResizePointToDimensionBaseLine, distanceFromDimensionLineStartToDimensionLineEnd);
                    if (this.selectedDimensionLine.getOffset() >= 0){
                        dimensionLineRelativeAngle = -dimensionLineRelativeAngle;
                    }
                    const resizePointToDimensionLineEndAngle: number = Math.atan2(Math.fround(yResizePoint - this.selectedDimensionLine.getYEnd()), Math.fround(xResizePoint - this.selectedDimensionLine.getXEnd()));
                    const dimensionLineStartToDimensionLineEndAngle: number = dimensionLineRelativeAngle + resizePointToDimensionLineEndAngle;
                    let xNewStartPoint: number = Math.fround(this.selectedDimensionLine.getXEnd() + Math.fround(distanceFromDimensionLineStartToDimensionLineEnd * Math.cos(dimensionLineStartToDimensionLineEndAngle)));
                    let yNewStartPoint: number = Math.fround(this.selectedDimensionLine.getYEnd() + Math.fround(distanceFromDimensionLineStartToDimensionLineEnd * Math.sin(dimensionLineStartToDimensionLineEndAngle)));
                    if (this.alignmentActivated || this.magnetismEnabled){
                        const point: PlanController.PointWithAngleMagnetism = new PlanController.PointWithAngleMagnetism(this.selectedDimensionLine.getXEnd(), this.selectedDimensionLine.getYEnd(), xNewStartPoint, yNewStartPoint, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), planView.getPixelLength());
                        xNewStartPoint = point.getX();
                        yNewStartPoint = point.getY();
                    }
                    PlanController.moveDimensionLinePoint(this.selectedDimensionLine, xNewStartPoint, yNewStartPoint, this.editingStartPoint);
                    this.updateReversedDimensionLine();
                    if (this.__parent.feedbackDisplayed){
                        planView.setAlignmentFeedback(DimensionLine, this.selectedDimensionLine, xNewStartPoint, yNewStartPoint, false);
                    }
                } else {
                    planView.deleteFeedback();
                }
            } else {
                const distanceFromResizePointToDimensionLineStart: number = java.awt.geom.Point2D.distance(xResizePoint, yResizePoint, this.selectedDimensionLine.getXStart(), this.selectedDimensionLine.getYStart());
                const distanceFromDimensionLineStartToDimensionLineEnd: number = Math.sqrt(distanceFromResizePointToDimensionLineStart * distanceFromResizePointToDimensionLineStart - this.distanceFromResizePointToDimensionBaseLine * this.distanceFromResizePointToDimensionBaseLine);
                if (distanceFromDimensionLineStartToDimensionLineEnd > 0){
                    let dimensionLineRelativeAngle: number = Math.atan2(this.distanceFromResizePointToDimensionBaseLine, distanceFromDimensionLineStartToDimensionLineEnd);
                    if (this.selectedDimensionLine.getOffset() >= 0){
                        dimensionLineRelativeAngle = -dimensionLineRelativeAngle;
                    }
                    const resizePointToDimensionLineStartAngle: number = Math.atan2(Math.fround(yResizePoint - this.selectedDimensionLine.getYStart()), Math.fround(xResizePoint - this.selectedDimensionLine.getXStart()));
                    const dimensionLineStartToDimensionLineEndAngle: number = dimensionLineRelativeAngle + resizePointToDimensionLineStartAngle;
                    let xNewEndPoint: number = Math.fround(this.selectedDimensionLine.getXStart() + Math.fround(distanceFromDimensionLineStartToDimensionLineEnd * Math.cos(dimensionLineStartToDimensionLineEndAngle)));
                    let yNewEndPoint: number = Math.fround(this.selectedDimensionLine.getYStart() + Math.fround(distanceFromDimensionLineStartToDimensionLineEnd * Math.sin(dimensionLineStartToDimensionLineEndAngle)));
                    if (this.alignmentActivated || this.magnetismEnabled){
                        const point: PlanController.PointWithAngleMagnetism = new PlanController.PointWithAngleMagnetism(this.selectedDimensionLine.getXStart(), this.selectedDimensionLine.getYStart(), xNewEndPoint, yNewEndPoint, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), planView.getPixelLength());
                        xNewEndPoint = point.getX();
                        yNewEndPoint = point.getY();
                    }
                    PlanController.moveDimensionLinePoint(this.selectedDimensionLine, xNewEndPoint, yNewEndPoint, this.editingStartPoint);
                    this.updateReversedDimensionLine();
                    if (this.__parent.feedbackDisplayed){
                        planView.setAlignmentFeedback(DimensionLine, this.selectedDimensionLine, xNewEndPoint, yNewEndPoint, false);
                    }
                } else {
                    planView.deleteFeedback();
                }
            }
            this.__parent.getView().makePointVisible(x, y);
        }

        /**
         * Swaps start and end point of the dimension line if needed
         * to ensure its text is never upside down.
         * @private
         */
        updateReversedDimensionLine() {
            const angle: number = this.getDimensionLineAngle();
            if (angle < -Math.PI / 2 || angle > Math.PI / 2){
                PlanController.reverseDimensionLine(this.selectedDimensionLine);
                this.editingStartPoint = !this.editingStartPoint;
                this.reversedDimensionLine = !this.reversedDimensionLine;
            }
        }

        getDimensionLineAngle(): number {
            if (this.selectedDimensionLine.getLength() === 0){
                return 0;
            } else {
                return Math.atan2(Math.fround(this.selectedDimensionLine.getYStart() - this.selectedDimensionLine.getYEnd()), Math.fround(this.selectedDimensionLine.getXEnd() - this.selectedDimensionLine.getXStart()));
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postDimensionLineResize(this.selectedDimensionLine, this.oldX, this.oldY, this.editingStartPoint, this.reversedDimensionLine);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            if (this.reversedDimensionLine){
                PlanController.reverseDimensionLine(this.selectedDimensionLine);
                this.editingStartPoint = !this.editingStartPoint;
            }
            PlanController.moveDimensionLinePoint(this.selectedDimensionLine, this.oldX, this.oldY, this.editingStartPoint);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.deleteFeedback();
            planView.setResizeIndicatorVisible(false);
            this.selectedDimensionLine = null;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedDimensionLine === undefined) { this.selectedDimensionLine = null; }
            if (this.editingStartPoint === undefined) { this.editingStartPoint = false; }
            if (this.oldX === undefined) { this.oldX = 0; }
            if (this.oldY === undefined) { this.oldY = 0; }
            if (this.reversedDimensionLine === undefined) { this.reversedDimensionLine = false; }
            if (this.deltaXToResizePoint === undefined) { this.deltaXToResizePoint = 0; }
            if (this.deltaYToResizePoint === undefined) { this.deltaYToResizePoint = 0; }
            if (this.distanceFromResizePointToDimensionBaseLine === undefined) { this.distanceFromResizePointToDimensionBaseLine = 0; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
        }
    }
    DimensionLineResizeState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DimensionLineResizeState";


    /**
     * Dimension line offset state. This state manages dimension line offset.
     * @extends PlanController.ControllerState
     * @class
     */
    export class DimensionLineOffsetState extends PlanController.ControllerState {
        public __parent: any;
        selectedDimensionLine: DimensionLine;

        oldOffset: number;

        deltaXToOffsetPoint: number;

        deltaYToOffsetPoint: number;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.selectedDimensionLine = <DimensionLine><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.oldOffset = this.selectedDimensionLine.getOffset();
            const angle: number = this.selectedDimensionLine.getYEnd() !== this.selectedDimensionLine.getYStart() || this.selectedDimensionLine.getXEnd() !== this.selectedDimensionLine.getXStart() ? Math.atan2(Math.fround(this.selectedDimensionLine.getYEnd() - this.selectedDimensionLine.getYStart()), Math.fround(this.selectedDimensionLine.getXEnd() - this.selectedDimensionLine.getXStart())) : this.selectedDimensionLine.getPitch();
            // Java's float casts, products, sums and differences (PlanController.java:13421-13430, defect 524)
            const dx: number = Math.fround(Math.fround(-Math.sin(angle)) * this.oldOffset);
            const dy: number = Math.fround(Math.fround(Math.cos(angle)) * this.oldOffset);
            const xMiddle: number = Math.fround(Math.fround(this.selectedDimensionLine.getXStart() + this.selectedDimensionLine.getXEnd()) / 2 + dx);
            const yMiddle: number = Math.fround(Math.fround(this.selectedDimensionLine.getYStart() + this.selectedDimensionLine.getYEnd()) / 2 + dy);
            this.deltaXToOffsetPoint = Math.fround(this.__parent.getXLastMousePress() - xMiddle);
            this.deltaYToOffsetPoint = Math.fround(this.__parent.getYLastMousePress() - yMiddle);
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            // Java's float differences (PlanController.java:13448-13449, defect 524); the distance takes no round: setOffset rounds the product with -1, 0 or 1, and a sign of 0 means a distance of at most 1 (V4-T7-2)
            const newX: number = Math.fround(x - this.deltaXToOffsetPoint);
            const newY: number = Math.fround(y - this.deltaYToOffsetPoint);
            let distanceToDimensionLine: number;
            let relativeCCW: number;
            if (this.selectedDimensionLine.getYEnd() !== this.selectedDimensionLine.getYStart() || this.selectedDimensionLine.getXEnd() !== this.selectedDimensionLine.getXStart()){
                distanceToDimensionLine = java.awt.geom.Line2D.ptLineDist(this.selectedDimensionLine.getXStart(), this.selectedDimensionLine.getYStart(), this.selectedDimensionLine.getXEnd(), this.selectedDimensionLine.getYEnd(), newX, newY);
                relativeCCW = java.awt.geom.Line2D.relativeCCW(this.selectedDimensionLine.getXStart(), this.selectedDimensionLine.getYStart(), this.selectedDimensionLine.getXEnd(), this.selectedDimensionLine.getYEnd(), newX, newY);
            } else {
                distanceToDimensionLine = java.awt.geom.Point2D.distance(this.selectedDimensionLine.getXStart(), this.selectedDimensionLine.getYStart(), newX, newY);
                relativeCCW = java.awt.geom.Line2D.relativeCCW(this.selectedDimensionLine.getXStart(), this.selectedDimensionLine.getYStart(), this.selectedDimensionLine.getXStart() + Math.cos(this.selectedDimensionLine.getPitch()), this.selectedDimensionLine.getYStart() + Math.sin(this.selectedDimensionLine.getPitch()), newX, newY);
            }
            let newOffset: number;
            newOffset = -/* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(relativeCCW) * distanceToDimensionLine;
            this.selectedDimensionLine.setOffset(newOffset);
            this.__parent.getView().makePointVisible(x, y);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postDimensionLineOffset(this.selectedDimensionLine, this.oldOffset);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public escape() {
            this.selectedDimensionLine.setOffset(this.oldOffset);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().setResizeIndicatorVisible(false);
            this.selectedDimensionLine = null;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedDimensionLine === undefined) { this.selectedDimensionLine = null; }
            if (this.oldOffset === undefined) { this.oldOffset = 0; }
            if (this.deltaXToOffsetPoint === undefined) { this.deltaXToOffsetPoint = 0; }
            if (this.deltaYToOffsetPoint === undefined) { this.deltaYToOffsetPoint = 0; }
        }
    }
    DimensionLineOffsetState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DimensionLineOffsetState";


    /**
     * Dimension line rotation state. This states manages the pitch rotation modification
     * of an elevation dimension line.
     * @extends PlanController.ControllerState
     * @class
     */
    export class DimensionLinePitchRotationState extends PlanController.ControllerState {
        public __parent: any;
        static STEP_COUNT: number = 24;

        selectedDimensionLine: DimensionLine;

        oldPitch: number;

        pitchMousePress: number;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.selectedDimensionLine = <DimensionLine><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            // Java's float differences and cast (PlanController.java:13515-13516, defect 525)
            this.pitchMousePress = Math.fround(Math.atan2(Math.fround(this.selectedDimensionLine.getYStart() - this.__parent.getYLastMousePress()), Math.fround(this.__parent.getXLastMousePress() - this.selectedDimensionLine.getXStart())));
            this.oldPitch = this.selectedDimensionLine.getPitch();
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (this.__parent.wasMagnetismToggledLastMousePress());
            this.__parent.getView().setResizeIndicatorVisible(true);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (x !== this.selectedDimensionLine.getXStart() || y !== this.selectedDimensionLine.getYStart()){
                // Java's float differences, cast, sums, step, quotient and product (PlanController.java:13535-13545, defect 525)
                const angleMouseMove: number = Math.fround(Math.atan2(Math.fround(this.selectedDimensionLine.getYStart() - y), Math.fround(x - this.selectedDimensionLine.getXStart())));
                let newPitch: number = Math.fround((Math.fround(Math.fround(this.oldPitch - angleMouseMove) + this.pitchMousePress) + 2 * Math.PI) % (2 * Math.PI));
                if (this.alignmentActivated || this.magnetismEnabled){
                    const angleStep: number = Math.fround(2 * Math.fround(Math.PI) / DimensionLinePitchRotationState.STEP_COUNT);
                    newPitch = Math.fround(Math.roundToInt(Math.fround(newPitch / angleStep)) * angleStep); // Java's int Math.round(float) (PlanController.java:13545, defect 526)
                }
                this.selectedDimensionLine.setPitch(newPitch);
                this.__parent.planView.makePointVisible(x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postDimensionLinePitchRotation(this.selectedDimensionLine, this.oldPitch);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedDimensionLine.setPitch(this.oldPitch);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().setResizeIndicatorVisible(false);
            this.selectedDimensionLine = null;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedDimensionLine === undefined) { this.selectedDimensionLine = null; }
            if (this.oldPitch === undefined) { this.oldPitch = 0; }
            if (this.pitchMousePress === undefined) { this.pitchMousePress = 0; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
        }
    }
    DimensionLinePitchRotationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DimensionLinePitchRotationState";


    /**
     * Dimension line height state. This states manages the height resizing of an elevation dimension line.
     * @extends PlanController.ControllerState
     * @class
     */
    export class DimensionLineHeightState extends PlanController.ControllerState {
        public __parent: any;
        selectedDimensionLine: DimensionLine;

        oldHeight: number;

        magnetismEnabled: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.selectedDimensionLine = <DimensionLine><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.oldHeight = Math.fround(this.selectedDimensionLine.getElevationEnd() - this.selectedDimensionLine.getElevationStart()); // Java's float difference (PlanController.java:13607, defect 527)
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            // Java's float differences and its length unit's floats (PlanController.java:13621-13628, defect 527)
            const deltaY: number = Math.fround(y - this.__parent.getYLastMousePress());
            let newHeight: number = Math.max(Math.fround(this.oldHeight - deltaY), 0.0);
            if (this.magnetismEnabled){
                newHeight = Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMagnetizedLength(newHeight, this.__parent.planView.getPixelLength()));
            }
            newHeight = Math.min(Math.max(newHeight, Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMinimumLength())), this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumLength());
            this.selectedDimensionLine.setElevationEnd(this.selectedDimensionLine.getElevationStart() + newHeight);
            this.__parent.getView().makePointVisible(x, y);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postDimensionLineHeight(this.selectedDimensionLine, this.oldHeight);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedDimensionLine.setElevationEnd(this.selectedDimensionLine.getElevationStart() + this.oldHeight);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().setResizeIndicatorVisible(false);
            this.selectedDimensionLine = null;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedDimensionLine === undefined) { this.selectedDimensionLine = null; }
            if (this.oldHeight === undefined) { this.oldHeight = 0; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
        }
    }
    DimensionLineHeightState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DimensionLineHeightState";


    /**
     * Dimension line elevation state. This states manages the elevation modification
     * of an elevation dimension line.
     * @extends PlanController.ControllerState
     * @class
     */
    export class DimensionLineElevationState extends PlanController.ControllerState {
        public __parent: any;
        selectedDimensionLine: DimensionLine;

        elevationToolTipFeedback: string;

        oldElevation: number;

        magnetismEnabled: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.selectedDimensionLine = <DimensionLine><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.elevationToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "elevationToolTipFeedback");
            this.oldElevation = this.selectedDimensionLine.getElevationStart();
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.oldElevation), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            // Java's float differences and its length unit's floats (PlanController.java:13722-13729, defect 528)
            const deltaY: number = Math.fround(y - this.__parent.getYLastMousePress());
            let newElevation: number = Math.max(Math.fround(this.oldElevation - deltaY), 0.0);
            if (this.magnetismEnabled){
                newElevation = Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMagnetizedLength(newElevation, planView.getPixelLength()));
            }
            newElevation = Math.min(newElevation, Math.fround(this.selectedDimensionLine.getElevationEnd() - Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMinimumLength())));
            this.selectedDimensionLine.setElevationStart(newElevation);
            planView.makePointVisible(x, y);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(newElevation), x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postDimensionLineElevation(this.selectedDimensionLine, this.oldElevation);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedDimensionLine.setElevationStart(this.oldElevation);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedDimensionLine = null;
        }

        getToolTipFeedbackText(height: number): string {
            return CoreTools.format(this.elevationToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(height));
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedDimensionLine === undefined) { this.selectedDimensionLine = null; }
            if (this.elevationToolTipFeedback === undefined) { this.elevationToolTipFeedback = null; }
            if (this.oldElevation === undefined) { this.oldElevation = 0; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
        }
    }
    DimensionLineElevationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DimensionLineElevationState";


    /**
     * Room modification state.
     * @extends PlanController.ControllerState
     * @class
     */
    export abstract class AbstractRoomState extends PlanController.ControllerState {
        public __parent: any;
        roomSideLengthToolTipFeedback: string;

        roomDiagonalLengthToolTipFeedback: string;

        roomSideAngleToolTipFeedback: string;

        /**
         * 
         */
        public enter() {
            this.roomSideLengthToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "roomSideLengthToolTipFeedback");
            try {
                this.roomDiagonalLengthToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "roomDiagonalLengthToolTipFeedback");
            } catch(ex) {
            }
            try {
                this.roomSideAngleToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "roomSideAngleToolTipFeedback");
            } catch(ex) {
            }
        }

        getToolTipFeedbackText(room: Room, pointIndex: number): string {
            const length: number = this.getRoomSideLength(room, pointIndex);
            const angle: number = this.getRoomSideAngle(room, pointIndex);
            let toolTipFeedbackText: string = "<html>" + CoreTools.format(this.roomSideLengthToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(length));
            if (this.roomDiagonalLengthToolTipFeedback != null && this.roomDiagonalLengthToolTipFeedback.length > 0 && room.getPointCount() > 2){
                const diagonalLength: number = this.getRoomDiagonalLength(room, pointIndex);
                toolTipFeedbackText += "<br>" + CoreTools.format(this.roomDiagonalLengthToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(diagonalLength));
            }
            if (this.roomSideAngleToolTipFeedback != null && this.roomSideAngleToolTipFeedback.length > 0){
                toolTipFeedbackText += "<br>" + CoreTools.format(this.roomSideAngleToolTipFeedback, angle);
            }
            return toolTipFeedbackText;
        }

        getRoomSideLength(room: Room, pointIndex: number): number {
            const points: number[][] = room.getPoints();
            const previousPoint: number[] = points[(pointIndex + points.length - 1) % points.length];
            return Math.fround(java.awt.geom.Point2D.distance(previousPoint[0], previousPoint[1], points[pointIndex][0], points[pointIndex][1])); // Java's (float) cast (PlanController.java:13896, defect 529)
        }

        getRoomDiagonalLength(room: Room, pointIndex: number): number {
            const points: number[][] = room.getPoints();
            if (points.length > 2){
                const previousPreviousPoint: number[] = points[(pointIndex + points.length - 2) % points.length];
                return Math.fround(java.awt.geom.Point2D.distance(points[pointIndex][0], points[pointIndex][1], previousPreviousPoint[0], previousPreviousPoint[1])); // Java's (float) cast (PlanController.java:13903, defect 529)
            } else {
                throw new IllegalArgumentException("Room doesn\'t have at least 3 points");
            }
        }

        getTriangulationDimensionLines(room: Room, pointIndex: number): Array<DimensionLine> {
            const points: number[][] = room.getPoints();
            const previousPoint: number[] = points[(pointIndex + points.length - 1) % points.length];
            const dimensionLines: Array<DimensionLine> = <any>([]);
            const offset: number = 20 / this.__parent.getView().getScale();
            if (!Arrays.equals(points[pointIndex], previousPoint)){
                /* add */(dimensionLines.push(this.__parent.getDimensionLineBetweenPoints(previousPoint, points[pointIndex], this.isDimensionInsideRoom(room, previousPoint, points[pointIndex]) ? -offset : offset, false))>0);
            }
            if (points.length > 2){
                const nextPoint: number[] = points[pointIndex + 1 < points.length ? pointIndex + 1 : 0];
                if (!Arrays.equals(points[pointIndex], nextPoint)){
                    /* add */(dimensionLines.push(this.__parent.getDimensionLineBetweenPoints(points[pointIndex], nextPoint, this.isDimensionInsideRoom(room, points[pointIndex], nextPoint) ? -offset : offset, false))>0);
                }
                const previousPreviousPoint: number[] = points[(pointIndex + points.length - 2) % points.length];
                if (points.length === 3){
                    /* add */(dimensionLines.push(this.__parent.getDimensionLineBetweenPoints(previousPoint, previousPreviousPoint, this.isDimensionInsideRoom(room, previousPoint, previousPreviousPoint) ? -offset : offset, false))>0);
                } else if (!Arrays.equals(points[pointIndex], previousPreviousPoint)){
                    /* add */(dimensionLines.push(this.__parent.getDimensionLineBetweenPoints(points[pointIndex], previousPreviousPoint, 0, false))>0);
                }
            }
            return dimensionLines;
        }

        isDimensionInsideRoom(room: Room, point1: number[], point2: number[]): boolean {
            // Java's float differences, cast and sum (PlanController.java:13945-13947, defect 529)
            const rotation: java.awt.geom.AffineTransform = java.awt.geom.AffineTransform.getRotateInstance(Math.atan2(Math.fround(point2[1] - point1[1]), Math.fround(point2[0] - point1[0])), point1[0], point1[1]);
            const dimensionPoint: number[] = [Math.fround(point1[0] + java.awt.geom.Point2D.distance(point1[0], point1[1], point2[0], point2[1]) / 2), Math.fround(point1[1] + 1.0)];
            rotation.transform(dimensionPoint, 0, dimensionPoint, 0, 1);
            return room.containsPoint(dimensionPoint[0], dimensionPoint[1], 0);
        }

        /**
         * Returns room side angle at the given point index in degrees.
         * @param {Room} room
         * @param {number} pointIndex
         * @return {number}
         */
        getRoomSideAngle(room: Room, pointIndex: number): number {
            const points: number[][] = room.getPoints();
            const point: number[] = points[pointIndex];
            const previousPoint: number[] = points[(pointIndex + points.length - 1) % points.length];
            const previousPreviousPoint: number[] = points[(pointIndex + points.length - 2) % points.length];
            // Java's float casts, quotients, products and differences (PlanController.java:13955-13978, defect 529)
            const sideLength: number = Math.fround(java.awt.geom.Point2D.distance(previousPoint[0], previousPoint[1], points[pointIndex][0], points[pointIndex][1]));
            const previousSideLength: number = Math.fround(java.awt.geom.Point2D.distance(previousPreviousPoint[0], previousPreviousPoint[1], previousPoint[0], previousPoint[1]));
            if (previousPreviousPoint !== point && sideLength !== 0 && previousSideLength !== 0){
                const xSideVector: number = Math.fround(Math.fround(point[0] - previousPoint[0]) / sideLength);
                const ySideVector: number = Math.fround(Math.fround(point[1] - previousPoint[1]) / sideLength);
                const xPreviousSideVector: number = Math.fround(Math.fround(previousPoint[0] - previousPreviousPoint[0]) / previousSideLength);
                const yPreviousSideVector: number = Math.fround(Math.fround(previousPoint[1] - previousPreviousPoint[1]) / previousSideLength);
                let sideAngle: number = (<number>Math.round(180 - /* toDegrees */(x => x * 180 / Math.PI)(Math.atan2(Math.fround(Math.fround(ySideVector * xPreviousSideVector) - Math.fround(xSideVector * yPreviousSideVector)), Math.fround(Math.fround(xSideVector * xPreviousSideVector) + Math.fround(ySideVector * yPreviousSideVector)))))|0);
                if (sideAngle > 180){
                    sideAngle -= 360;
                }
                return sideAngle;
            }
            if (sideLength === 0){
                return 0;
            } else {
                return (<number>Math.round(/* toDegrees */(x => x * 180 / Math.PI)(Math.atan2(Math.fround(previousPoint[1] - point[1]), Math.fround(point[0] - previousPoint[0]))))|0);
            }
        }

        showRoomAngleFeedback(room: Room, pointIndex: number) {
            const points: number[][] = room.getPoints();
            if (this.roomSideAngleToolTipFeedback != null && this.roomSideAngleToolTipFeedback.length > 0 && points.length > 2){
                const previousPoint: number[] = points[(pointIndex + points.length - 1) % points.length];
                const previousPreviousPoint: number[] = points[(pointIndex + points.length - 2) % points.length];
                if (this.getRoomSideAngle(room, pointIndex) > 0){
                    this.__parent.getView().setAngleFeedback(previousPoint[0], previousPoint[1], previousPreviousPoint[0], previousPreviousPoint[1], points[pointIndex][0], points[pointIndex][1]);
                } else {
                    this.__parent.getView().setAngleFeedback(previousPoint[0], previousPoint[1], points[pointIndex][0], points[pointIndex][1], previousPreviousPoint[0], previousPreviousPoint[1]);
                }
            }
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.roomSideLengthToolTipFeedback === undefined) { this.roomSideLengthToolTipFeedback = null; }
            if (this.roomDiagonalLengthToolTipFeedback === undefined) { this.roomDiagonalLengthToolTipFeedback = null; }
            if (this.roomSideAngleToolTipFeedback === undefined) { this.roomSideAngleToolTipFeedback = null; }
        }
    }
    AbstractRoomState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.AbstractRoomState";


    /**
     * Room name offset state. This state manages room name offset.
     * @extends PlanController.ControllerState
     * @class
     */
    export class RoomNameOffsetState extends PlanController.ControllerState {
        public __parent: any;
        selectedRoom: Room;

        oldNameXOffset: number;

        oldNameYOffset: number;

        xLastMouseMove: number;

        yLastMouseMove: number;

        alignmentActivated: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.selectedRoom = <Room><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.oldNameXOffset = this.selectedRoom.getNameXOffset();
            this.oldNameYOffset = this.selectedRoom.getNameYOffset();
            this.xLastMouseMove = this.__parent.getXLastMousePress();
            this.yLastMouseMove = this.__parent.getYLastMousePress();
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (this.alignmentActivated){
                const alignedPoint: PlanController.PointWithAngleMagnetism = new PlanController.PointWithAngleMagnetism(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress(), x, y, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), this.__parent.getView().getPixelLength(), 4);
                x = alignedPoint.getX();
                y = alignedPoint.getY();
            }
            // Java's float sums (PlanController.java:14592-14593, defect 532)
            this.selectedRoom.setNameXOffset(Math.fround(this.selectedRoom.getNameXOffset() + x) - this.xLastMouseMove);
            this.selectedRoom.setNameYOffset(Math.fround(this.selectedRoom.getNameYOffset() + y) - this.yLastMouseMove);
            this.xLastMouseMove = x;
            this.yLastMouseMove = y;
            this.__parent.getView().makePointVisible(x, y);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postRoomNameOffset(this.selectedRoom, this.oldNameXOffset, this.oldNameYOffset);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedRoom.setNameXOffset(this.oldNameXOffset);
            this.selectedRoom.setNameYOffset(this.oldNameYOffset);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().setResizeIndicatorVisible(false);
            this.selectedRoom = null;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedRoom === undefined) { this.selectedRoom = null; }
            if (this.oldNameXOffset === undefined) { this.oldNameXOffset = 0; }
            if (this.oldNameYOffset === undefined) { this.oldNameYOffset = 0; }
            if (this.xLastMouseMove === undefined) { this.xLastMouseMove = 0; }
            if (this.yLastMouseMove === undefined) { this.yLastMouseMove = 0; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
        }
    }
    RoomNameOffsetState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomNameOffsetState";


    /**
     * Room name rotation state. This state manages the name rotation of a room.
     * @extends PlanController.ControllerState
     * @class
     */
    export class RoomNameRotationState extends PlanController.ControllerState {
        public __parent: any;
        static STEP_COUNT: number = 24;

        selectedRoom: Room;

        oldNameAngle: number;

        angleMousePress: number;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.selectedRoom = <Room><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            // Java's float sums, differences and cast (PlanController.java:14652-14675, defect 533)
            this.angleMousePress = Math.fround(Math.atan2(Math.fround(Math.fround(this.selectedRoom.getYCenter() + this.selectedRoom.getNameYOffset()) - this.__parent.getYLastMousePress()), Math.fround(Math.fround(this.__parent.getXLastMousePress() - this.selectedRoom.getXCenter()) - this.selectedRoom.getNameXOffset())));
            this.oldNameAngle = this.selectedRoom.getNameAngle();
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            // Java's float sums, differences, cast, step, quotient and product (PlanController.java:14652-14675, defect 533)
            if (x !== Math.fround(this.selectedRoom.getXCenter() + this.selectedRoom.getNameXOffset()) || y !== Math.fround(this.selectedRoom.getYCenter() + this.selectedRoom.getNameYOffset())){
                const angleMouseMove: number = Math.fround(Math.atan2(Math.fround(Math.fround(this.selectedRoom.getYCenter() + this.selectedRoom.getNameYOffset()) - y), Math.fround(Math.fround(x - this.selectedRoom.getXCenter()) - this.selectedRoom.getNameXOffset())));
                let newAngle: number = Math.fround(Math.fround(this.oldNameAngle - angleMouseMove) + this.angleMousePress);
                if (this.alignmentActivated || this.magnetismEnabled){
                    const angleStep: number = Math.fround(2 * Math.fround(Math.PI) / RoomNameRotationState.STEP_COUNT);
                    newAngle = Math.fround(Math.roundToInt(Math.fround(newAngle / angleStep)) * angleStep); // Java's int Math.round(float) (PlanController.java:14675, defect 534)
                }
                this.selectedRoom.setNameAngle(newAngle);
                this.__parent.getView().makePointVisible(x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postRoomNameRotation(this.selectedRoom, this.oldNameAngle);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedRoom.setNameAngle(this.oldNameAngle);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().setResizeIndicatorVisible(false);
            this.selectedRoom = null;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedRoom === undefined) { this.selectedRoom = null; }
            if (this.oldNameAngle === undefined) { this.oldNameAngle = 0; }
            if (this.angleMousePress === undefined) { this.angleMousePress = 0; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
        }
    }
    RoomNameRotationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomNameRotationState";


    /**
     * Room area offset state. This state manages room area offset.
     * @extends PlanController.ControllerState
     * @class
     */
    export class RoomAreaOffsetState extends PlanController.ControllerState {
        public __parent: any;
        selectedRoom: Room;

        oldAreaXOffset: number;

        oldAreaYOffset: number;

        xLastMouseMove: number;

        yLastMouseMove: number;

        alignmentActivated: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.selectedRoom = <Room><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.oldAreaXOffset = this.selectedRoom.getAreaXOffset();
            this.oldAreaYOffset = this.selectedRoom.getAreaYOffset();
            this.xLastMouseMove = this.__parent.getXLastMousePress();
            this.yLastMouseMove = this.__parent.getYLastMousePress();
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (this.alignmentActivated){
                const alignedPoint: PlanController.PointWithAngleMagnetism = new PlanController.PointWithAngleMagnetism(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress(), x, y, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), this.__parent.getView().getPixelLength(), 4);
                x = alignedPoint.getX();
                y = alignedPoint.getY();
            }
            // Java's float sums (PlanController.java:14759-14760, defect 535)
            this.selectedRoom.setAreaXOffset(Math.fround(this.selectedRoom.getAreaXOffset() + x) - this.xLastMouseMove);
            this.selectedRoom.setAreaYOffset(Math.fround(this.selectedRoom.getAreaYOffset() + y) - this.yLastMouseMove);
            this.xLastMouseMove = x;
            this.yLastMouseMove = y;
            this.__parent.getView().makePointVisible(x, y);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postRoomAreaOffset(this.selectedRoom, this.oldAreaXOffset, this.oldAreaYOffset);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedRoom.setAreaXOffset(this.oldAreaXOffset);
            this.selectedRoom.setAreaYOffset(this.oldAreaYOffset);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().setResizeIndicatorVisible(false);
            this.selectedRoom = null;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedRoom === undefined) { this.selectedRoom = null; }
            if (this.oldAreaXOffset === undefined) { this.oldAreaXOffset = 0; }
            if (this.oldAreaYOffset === undefined) { this.oldAreaYOffset = 0; }
            if (this.xLastMouseMove === undefined) { this.xLastMouseMove = 0; }
            if (this.yLastMouseMove === undefined) { this.yLastMouseMove = 0; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
        }
    }
    RoomAreaOffsetState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomAreaOffsetState";


    /**
     * Room area rotation state. This state manages the area rotation of a room.
     * @extends PlanController.ControllerState
     * @class
     */
    export class RoomAreaRotationState extends PlanController.ControllerState {
        public __parent: any;
        static STEP_COUNT: number = 24;

        selectedRoom: Room;

        oldAreaAngle: number;

        angleMousePress: number;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.selectedRoom = <Room><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            // Java's float sums, differences and cast (PlanController.java:14819-14842, defect 536)
            this.angleMousePress = Math.fround(Math.atan2(Math.fround(Math.fround(this.selectedRoom.getYCenter() + this.selectedRoom.getAreaYOffset()) - this.__parent.getYLastMousePress()), Math.fround(Math.fround(this.__parent.getXLastMousePress() - this.selectedRoom.getXCenter()) - this.selectedRoom.getAreaXOffset())));
            this.oldAreaAngle = this.selectedRoom.getAreaAngle();
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            // Java's float sums, differences, cast, step, quotient and product (PlanController.java:14819-14842, defect 536)
            if (x !== Math.fround(this.selectedRoom.getXCenter() + this.selectedRoom.getAreaXOffset()) || y !== Math.fround(this.selectedRoom.getYCenter() + this.selectedRoom.getAreaYOffset())){
                const angleMouseMove: number = Math.fround(Math.atan2(Math.fround(Math.fround(this.selectedRoom.getYCenter() + this.selectedRoom.getAreaYOffset()) - y), Math.fround(Math.fround(x - this.selectedRoom.getXCenter()) - this.selectedRoom.getAreaXOffset())));
                let newAngle: number = Math.fround(Math.fround(this.oldAreaAngle - angleMouseMove) + this.angleMousePress);
                if (this.alignmentActivated || this.magnetismEnabled){
                    const angleStep: number = Math.fround(2 * Math.fround(Math.PI) / RoomAreaRotationState.STEP_COUNT);
                    newAngle = Math.fround(Math.roundToInt(Math.fround(newAngle / angleStep)) * angleStep); // Java's int Math.round(float) (PlanController.java:14842, defect 537)
                }
                this.selectedRoom.setAreaAngle(newAngle);
                this.__parent.getView().makePointVisible(x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postRoomAreaRotation(this.selectedRoom, this.oldAreaAngle);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedRoom.setAreaAngle(this.oldAreaAngle);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().setResizeIndicatorVisible(false);
            this.selectedRoom = null;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedRoom === undefined) { this.selectedRoom = null; }
            if (this.oldAreaAngle === undefined) { this.oldAreaAngle = 0; }
            if (this.angleMousePress === undefined) { this.angleMousePress = 0; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
        }
    }
    RoomAreaRotationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomAreaRotationState";


    /**
     * Polyline modification state.
     * @extends PlanController.ControllerState
     * @class
     */
    export abstract class AbstractPolylineState extends PlanController.ControllerState {
        public __parent: any;
        polylineSegmentLengthToolTipFeedback: string;

        polylineSegmentAngleToolTipFeedback: string;

        /**
         * 
         */
        public enter() {
            this.polylineSegmentLengthToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "polylineSegmentLengthToolTipFeedback");
            try {
                this.polylineSegmentAngleToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "polylineSegmentAngleToolTipFeedback");
            } catch(ex) {
            }
        }

        getToolTipFeedbackText(polyline: Polyline, pointIndex: number): string {
            const length: number = this.getPolylineSegmentLength(polyline, pointIndex);
            const angle: number = this.getPolylineSegmentAngle(polyline, pointIndex);
            let toolTipFeedbackText: string = "<html>" + CoreTools.format(this.polylineSegmentLengthToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(length));
            if (this.polylineSegmentAngleToolTipFeedback != null && this.polylineSegmentAngleToolTipFeedback.length > 0){
                toolTipFeedbackText += "<br>" + CoreTools.format(this.polylineSegmentAngleToolTipFeedback, angle);
            }
            return toolTipFeedbackText;
        }

        getPolylineSegmentLength(polyline: Polyline, pointIndex: number): number {
            if (pointIndex === 0 && !polyline.isClosedPath()){
                pointIndex++;
            }
            const points: number[][] = polyline.getPoints();
            const previousPoint: number[] = points[(pointIndex + points.length - 1) % points.length];
            return Math.fround(java.awt.geom.Point2D.distance(previousPoint[0], previousPoint[1], points[pointIndex][0], points[pointIndex][1])); // Java's (float) cast (PlanController.java:14961, defect 538)
        }

        /**
         * Returns polyline segment angle at the given point index in degrees.
         * @param {Polyline} polyline
         * @param {number} pointIndex
         * @return {number}
         */
        getPolylineSegmentAngle(polyline: Polyline, pointIndex: number): number {
            if (pointIndex === 0 && !polyline.isClosedPath()){
                pointIndex++;
            }
            const points: number[][] = polyline.getPoints();
            const point: number[] = points[pointIndex];
            const previousPoint: number[] = points[(pointIndex + points.length - 1) % points.length];
            const previousPreviousPoint: number[] = points[(pointIndex + points.length - 2) % points.length];
            // Java's float casts, quotients, products and differences (PlanController.java:14972-14993, defect 538)
            const segmentLength: number = Math.fround(java.awt.geom.Point2D.distance(previousPoint[0], previousPoint[1], points[pointIndex][0], points[pointIndex][1]));
            const previousSegmentLength: number = Math.fround(java.awt.geom.Point2D.distance(previousPreviousPoint[0], previousPreviousPoint[1], previousPoint[0], previousPoint[1]));
            if (previousPreviousPoint !== point && segmentLength !== 0 && previousSegmentLength !== 0){
                const xSegmentVector: number = Math.fround(Math.fround(point[0] - previousPoint[0]) / segmentLength);
                const ySegmentVector: number = Math.fround(Math.fround(point[1] - previousPoint[1]) / segmentLength);
                const xPreviousSegmentVector: number = Math.fround(Math.fround(previousPoint[0] - previousPreviousPoint[0]) / previousSegmentLength);
                const yPreviousSegmentVector: number = Math.fround(Math.fround(previousPoint[1] - previousPreviousPoint[1]) / previousSegmentLength);
                let segmentAngle: number = (<number>Math.round(180 - /* toDegrees */(x => x * 180 / Math.PI)(Math.atan2(Math.fround(Math.fround(ySegmentVector * xPreviousSegmentVector) - Math.fround(xSegmentVector * yPreviousSegmentVector)), Math.fround(Math.fround(xSegmentVector * xPreviousSegmentVector) + Math.fround(ySegmentVector * yPreviousSegmentVector)))))|0);
                if (segmentAngle > 180){
                    segmentAngle -= 360;
                }
                return segmentAngle;
            }
            if (segmentLength === 0){
                return 0;
            } else {
                return (<number>Math.round(/* toDegrees */(x => x * 180 / Math.PI)(Math.atan2(Math.fround(previousPoint[1] - point[1]), Math.fround(point[0] - previousPoint[0]))))|0);
            }
        }

        showPolylineAngleFeedback(polyline: Polyline, pointIndex: number) {
            const points: number[][] = polyline.getPoints();
            if (this.polylineSegmentAngleToolTipFeedback != null && this.polylineSegmentAngleToolTipFeedback.length > 0 && (pointIndex >= 2 || points.length > 2 && polyline.isClosedPath())){
                const previousPoint: number[] = points[(pointIndex + points.length - 1) % points.length];
                const previousPreviousPoint: number[] = points[(pointIndex + points.length - 2) % points.length];
                this.__parent.getView().setAngleFeedback(previousPoint[0], previousPoint[1], previousPreviousPoint[0], previousPreviousPoint[1], points[pointIndex][0], points[pointIndex][1]);
            }
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.polylineSegmentLengthToolTipFeedback === undefined) { this.polylineSegmentLengthToolTipFeedback = null; }
            if (this.polylineSegmentAngleToolTipFeedback === undefined) { this.polylineSegmentAngleToolTipFeedback = null; }
        }
    }
    AbstractPolylineState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.AbstractPolylineState";


    /**
     * Label rotation state. This state manages the rotation of a label.
     * @extends PlanController.ControllerState
     * @class
     */
    export class LabelRotationState extends PlanController.ControllerState {
        public __parent: any;
        static STEP_COUNT: number = 24;

        selectedLabel: Label;

        oldAngle: number;

        angleMousePress: number;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.selectedLabel = <Label><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            // Java's float differences and cast (PlanController.java:15551-15552, defect 541)
            this.angleMousePress = Math.fround(Math.atan2(Math.fround(this.selectedLabel.getY() - this.__parent.getYLastMousePress()), Math.fround(this.__parent.getXLastMousePress() - this.selectedLabel.getX())));
            this.oldAngle = this.selectedLabel.getAngle();
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (x !== this.selectedLabel.getX() || y !== this.selectedLabel.getY()){
                // Java's float differences, cast, sums, step, quotient and product (PlanController.java:15569-15577, defect 541)
                const angleMouseMove: number = Math.fround(Math.atan2(Math.fround(this.selectedLabel.getY() - y), Math.fround(x - this.selectedLabel.getX())));
                let newAngle: number = Math.fround(Math.fround(this.oldAngle - angleMouseMove) + this.angleMousePress);
                if (this.alignmentActivated || this.magnetismEnabled){
                    const angleStep: number = Math.fround(2 * Math.fround(Math.PI) / LabelRotationState.STEP_COUNT);
                    newAngle = Math.fround(Math.roundToInt(Math.fround(newAngle / angleStep)) * angleStep); // Java's int Math.round(float) (PlanController.java:15577, defect 542)
                }
                this.selectedLabel.setAngle(newAngle);
                this.__parent.getView().makePointVisible(x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postLabelRotation(this.selectedLabel, this.oldAngle);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedLabel.setAngle(this.oldAngle);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().setResizeIndicatorVisible(false);
            this.selectedLabel = null;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedLabel === undefined) { this.selectedLabel = null; }
            if (this.oldAngle === undefined) { this.oldAngle = 0; }
            if (this.angleMousePress === undefined) { this.angleMousePress = 0; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
        }
    }
    LabelRotationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.LabelRotationState";


    /**
     * Label elevation state. This states manages the elevation change of a label.
     * @extends PlanController.ControllerState
     * @class
     */
    export class LabelElevationState extends PlanController.ControllerState {
        public __parent: any;
        magnetismEnabled: boolean;

        deltaYToElevationPoint: number;

        selectedLabel: Label;

        oldElevation: number;

        elevationToolTipFeedback: string;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.elevationToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "elevationToolTipFeedback");
            this.selectedLabel = <Label><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            const textStyle: TextStyle = this.__parent.getItemTextStyle(this.selectedLabel, this.selectedLabel.getStyle());
            const textBounds: number[][] = this.__parent.getView().getTextBounds(this.selectedLabel.getText(), textStyle, this.selectedLabel.getX(), this.selectedLabel.getY(), this.selectedLabel.getAngle());
            // Java's float sum, quotient and difference (PlanController.java:15657, defect 543)
            this.deltaYToElevationPoint = Math.fround(this.__parent.getYLastMousePress() - Math.fround(textBounds[2][1] + textBounds[3][1]) / 2);
            this.oldElevation = this.selectedLabel.getElevation();
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.oldElevation), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            const textStyle: TextStyle = this.__parent.getItemTextStyle(this.selectedLabel, this.selectedLabel.getStyle());
            const textBounds: number[][] = this.__parent.getView().getTextBounds(this.selectedLabel.getText(), textStyle, this.selectedLabel.getX(), this.selectedLabel.getY(), this.selectedLabel.getAngle());
            // Java's float differences and its length unit's floats (PlanController.java:15675-15680, defect 543)
            const deltaY: number = Math.fround(Math.fround(y - this.deltaYToElevationPoint) - Math.fround(textBounds[2][1] + textBounds[3][1]) / 2);
            let newElevation: number = Math.fround(this.oldElevation - deltaY);
            newElevation = Math.min(Math.max(newElevation, 0.0), this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumElevation());
            if (this.magnetismEnabled){
                newElevation = Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMagnetizedLength(newElevation, planView.getPixelLength()));
            }
            this.selectedLabel.setElevation(newElevation);
            planView.makePointVisible(x, y);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(newElevation), x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postLabelElevation(this.selectedLabel, this.oldElevation);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedLabel.setElevation(this.oldElevation);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedLabel = null;
        }

        getToolTipFeedbackText(height: number): string {
            return CoreTools.format(this.elevationToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(height));
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.deltaYToElevationPoint === undefined) { this.deltaYToElevationPoint = 0; }
            if (this.selectedLabel === undefined) { this.selectedLabel = null; }
            if (this.oldElevation === undefined) { this.oldElevation = 0; }
            if (this.elevationToolTipFeedback === undefined) { this.elevationToolTipFeedback = null; }
        }
    }
    LabelElevationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.LabelElevationState";


    /**
     * Compass rotation state. This states manages the rotation of the compass.
     * @extends PlanController.ControllerState
     * @class
     */
    export class CompassRotationState extends PlanController.ControllerState {
        public __parent: any;
        selectedCompass: Compass;

        angleMousePress: number;

        oldNorthDirection: number;

        rotationToolTipFeedback: string;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.rotationToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "rotationToolTipFeedback");
            this.selectedCompass = <Compass><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            // Java's float differences and cast (PlanController.java:15755-15756, defect 544)
            this.angleMousePress = Math.fround(Math.atan2(Math.fround(this.selectedCompass.getY() - this.__parent.getYLastMousePress()), Math.fround(this.__parent.getXLastMousePress() - this.selectedCompass.getX())));
            this.oldNorthDirection = this.selectedCompass.getNorthDirection();
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.oldNorthDirection), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (x !== this.selectedCompass.getX() || y !== this.selectedCompass.getY()){
                // Java's float differences, cast, sums, step, quotient, product and remainder (PlanController.java:15774-15780, defect 544)
                const angleMouseMove: number = Math.fround(Math.atan2(Math.fround(this.selectedCompass.getY() - y), Math.fround(x - this.selectedCompass.getX())));
                let newNorthDirection: number = Math.fround(Math.fround(this.oldNorthDirection - angleMouseMove) + this.angleMousePress);
                const angleStep: number = Math.fround(Math.fround(Math.PI) / 180);
                newNorthDirection = Math.fround(Math.roundToInt(Math.fround(newNorthDirection / angleStep)) * angleStep); // Java's int Math.round(float) (PlanController.java:15779, defect 545)
                newNorthDirection = Math.fround((newNorthDirection + 2 * Math.PI) % (2 * Math.PI));
                this.selectedCompass.setNorthDirection(newNorthDirection);
                const planView: PlanView = this.__parent.getView();
                planView.makePointVisible(x, y);
                if (this.__parent.feedbackDisplayed){
                    planView.setToolTipFeedback(this.getToolTipFeedbackText(newNorthDirection), x, y);
                }
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postCompassRotation(this.selectedCompass, this.oldNorthDirection);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public escape() {
            this.selectedCompass.setNorthDirection(this.oldNorthDirection);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedCompass = null;
        }

        getToolTipFeedbackText(angle: number): string {
            return CoreTools.format(this.rotationToolTipFeedback, Math.roundToLong(/* toDegrees */(x => x * 180 / Math.PI)(angle))); // Java's long Math.round(double) (PlanController.java:15801, defect 545)
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedCompass === undefined) { this.selectedCompass = null; }
            if (this.angleMousePress === undefined) { this.angleMousePress = 0; }
            if (this.oldNorthDirection === undefined) { this.oldNorthDirection = 0; }
            if (this.rotationToolTipFeedback === undefined) { this.rotationToolTipFeedback = null; }
        }
    }
    CompassRotationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.CompassRotationState";


    /**
     * Compass resize state. This states manages the resizing of the compass.
     * @extends PlanController.ControllerState
     * @class
     */
    export class CompassResizeState extends PlanController.ControllerState {
        public __parent: any;
        selectedCompass: Compass;

        oldDiameter: number;

        deltaXToResizePoint: number;

        deltaYToResizePoint: number;

        resizeToolTipFeedback: string;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            this.resizeToolTipFeedback = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLocalizedString(PlanController, "diameterToolTipFeedback");
            this.selectedCompass = <Compass><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            const compassPoints: number[][] = this.selectedCompass.getPoints();
            // Java's float sums, quotients and differences (PlanController.java:15833-15836, defect 546); the halving of a float is exact
            const xMiddleSecondAndThirdPoint: number = Math.fround(compassPoints[1][0] + compassPoints[2][0]) / 2;
            const yMiddleSecondAndThirdPoint: number = Math.fround(compassPoints[1][1] + compassPoints[2][1]) / 2;
            this.deltaXToResizePoint = Math.fround(this.__parent.getXLastMousePress() - xMiddleSecondAndThirdPoint);
            this.deltaYToResizePoint = Math.fround(this.__parent.getYLastMousePress() - yMiddleSecondAndThirdPoint);
            this.oldDiameter = this.selectedCompass.getDiameter();
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.oldDiameter), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            // Java's float differences, cast, product and its length unit's floats (PlanController.java:15855-15859, defect 546)
            let newDiameter: number = Math.fround(Math.fround(java.awt.geom.Point2D.distance(this.selectedCompass.getX(), this.selectedCompass.getY(), Math.fround(x - this.deltaXToResizePoint), Math.fround(y - this.deltaYToResizePoint))) * 2);
            newDiameter = Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMagnetizedLength(newDiameter, planView.getPixelLength()));
            newDiameter = Math.min(Math.max(newDiameter, Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMinimumLength())), Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumLength() / 10));
            this.selectedCompass.setDiameter(newDiameter);
            planView.makePointVisible(x, y);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(newDiameter), x, y);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postCompassResize(this.selectedCompass, this.oldDiameter);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public escape() {
            this.selectedCompass.setDiameter(this.oldDiameter);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedCompass = null;
        }

        getToolTipFeedbackText(diameter: number): string {
            return CoreTools.format(this.resizeToolTipFeedback, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getFormatWithUnit().format(diameter));
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            if (this.selectedCompass === undefined) { this.selectedCompass = null; }
            if (this.oldDiameter === undefined) { this.oldDiameter = 0; }
            if (this.deltaXToResizePoint === undefined) { this.deltaXToResizePoint = 0; }
            if (this.deltaYToResizePoint === undefined) { this.deltaYToResizePoint = 0; }
            if (this.resizeToolTipFeedback === undefined) { this.resizeToolTipFeedback = null; }
        }
    }
    CompassResizeState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.CompassResizeState";


    /**
     * Default selection state. This state manages transition to other modes,
     * the deletion of selected items, and the move of selected items with arrow keys.
     * @extends PlanController.AbstractModeChangeState
     * @class
     */
    export class SelectionState extends PlanController.AbstractModeChangeState {
        public __parent: any;
        selectionListener: SelectionListener;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         */
        public enter() {
            if (this.__parent.getView() != null){
                if (this.__parent.getPointerTypeLastMousePress() !== View.PointerType.TOUCH){
                    this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
                }
                this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.addSelectionListener(this.selectionListener);
                this.selectionListener.selectionChanged(null);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (this.__parent.getRotatedLabelAt(x, y) != null || this.__parent.getYawRotatedCameraAt(x, y) != null || this.__parent.getPitchRotatedCameraAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.ROTATION);
            } else if (this.__parent.getElevatedLabelAt(x, y) != null || this.__parent.getElevatedCameraAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.ELEVATION);
            } else if (this.__parent.getRoomNameAt(x, y) != null || this.__parent.getRoomAreaAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.RESIZE);
            } else if (this.__parent.getRoomRotatedNameAt(x, y) != null || this.__parent.getRoomRotatedAreaAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.ROTATION);
            } else if (this.__parent.getResizedDimensionLineStartAt(x, y) != null || this.__parent.getResizedDimensionLineEndAt(x, y) != null || this.__parent.getHeightResizedDimensionLineAt(x, y) != null || this.__parent.getWidthAndDepthResizedPieceOfFurnitureAt(x, y) != null || this.__parent.getResizedWallStartAt(x, y) != null || this.__parent.getResizedWallEndAt(x, y) != null || this.__parent.getResizedPolylineAt(x, y) != null || this.__parent.getResizedRoomAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.RESIZE);
            } else if (this.__parent.getPitchRotatedPieceOfFurnitureAt(x, y) != null || this.__parent.getRollRotatedPieceOfFurnitureAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.ROTATION);
            } else if (this.__parent.getModifiedLightPowerAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.POWER);
            } else if (this.__parent.getOffsetDimensionLineAt(x, y) != null || this.__parent.getHeightResizedPieceOfFurnitureAt(x, y) != null || this.__parent.getArcExtentWallAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.HEIGHT);
            } else if (this.__parent.getRotatedPieceOfFurnitureAt(x, y) != null || this.__parent.getPitchRotatedDimensionLineAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.ROTATION);
            } else if (this.__parent.getElevatedPieceOfFurnitureAt(x, y) != null || this.__parent.getElevatedDimensionLineAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.ELEVATION);
            } else if (this.__parent.getPieceOfFurnitureNameAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.RESIZE);
            } else if (this.__parent.getPieceOfFurnitureRotatedNameAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.ROTATION);
            } else if (this.__parent.getRotatedCompassAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.ROTATION);
            } else if (this.__parent.getResizedCompassAt(x, y) != null){
                this.__parent.getView().setCursor(PlanView.CursorType.RESIZE);
            } else {
                if (this.__parent.isItemSelectedAt(x, y)){
                    this.__parent.getView().setCursor(PlanView.CursorType.MOVE);
                } else {
                    this.__parent.getView().setCursor(PlanView.CursorType.SELECTION);
                }
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         * @param {number} clickCount
         * @param {boolean} shiftDown
         * @param {boolean} duplicationActivated
         */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
            if (clickCount === 1){
                if (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH){
                    this.moveMouse(x, y);
                }
                if (this.__parent.getRotatedLabelAt(x, y) != null){
                    this.__parent.setState(this.__parent.getLabelRotationState());
                } else if (this.__parent.getYawRotatedCameraAt(x, y) != null){
                    this.__parent.setState(this.__parent.getCameraYawRotationState());
                } else if (this.__parent.getPitchRotatedCameraAt(x, y) != null){
                    this.__parent.setState(this.__parent.getCameraPitchRotationState());
                } else if (this.__parent.getElevatedLabelAt(x, y) != null){
                    this.__parent.setState(this.__parent.getLabelElevationState());
                } else if (this.__parent.getElevatedCameraAt(x, y) != null){
                    this.__parent.setState(this.__parent.getCameraElevationState());
                } else if (this.__parent.getRoomNameAt(x, y) != null){
                    this.__parent.setState(this.__parent.getRoomNameOffsetState());
                } else if (this.__parent.getRoomRotatedNameAt(x, y) != null){
                    this.__parent.setState(this.__parent.getRoomNameRotationState());
                } else if (this.__parent.getRoomAreaAt(x, y) != null){
                    this.__parent.setState(this.__parent.getRoomAreaOffsetState());
                } else if (this.__parent.getRoomRotatedAreaAt(x, y) != null){
                    this.__parent.setState(this.__parent.getRoomAreaRotationState());
                } else if (this.__parent.getResizedDimensionLineStartAt(x, y) != null || this.__parent.getResizedDimensionLineEndAt(x, y) != null){
                    this.__parent.setState(this.__parent.getDimensionLineResizeState());
                } else if (this.__parent.getHeightResizedDimensionLineAt(x, y) != null){
                    this.__parent.setState(this.__parent.getDimensionLineHeightState());
                } else if (this.__parent.getWidthAndDepthResizedPieceOfFurnitureAt(x, y) != null){
                    this.__parent.setState(this.__parent.getPieceOfFurnitureResizeState());
                } else if (this.__parent.getResizedWallStartAt(x, y) != null || this.__parent.getResizedWallEndAt(x, y) != null){
                    this.__parent.setState(this.__parent.getWallResizeState());
                } else if (this.__parent.getResizedRoomAt(x, y) != null){
                    this.__parent.setState(this.__parent.getRoomResizeState());
                } else if (this.__parent.getOffsetDimensionLineAt(x, y) != null){
                    this.__parent.setState(this.__parent.getDimensionLineOffsetState());
                } else if (this.__parent.getResizedPolylineAt(x, y) != null){
                    this.__parent.setState(this.__parent.getPolylineResizeState());
                } else if (this.__parent.getPitchRotatedPieceOfFurnitureAt(x, y) != null){
                    this.__parent.setState(this.__parent.getPieceOfFurniturePitchRotationState());
                } else if (this.__parent.getRollRotatedPieceOfFurnitureAt(x, y) != null){
                    this.__parent.setState(this.__parent.getPieceOfFurnitureRollRotationState());
                } else if (this.__parent.getModifiedLightPowerAt(x, y) != null){
                    this.__parent.setState(this.__parent.getLightPowerModificationState());
                } else if (this.__parent.getHeightResizedPieceOfFurnitureAt(x, y) != null){
                    this.__parent.setState(this.__parent.getPieceOfFurnitureHeightState());
                } else if (this.__parent.getArcExtentWallAt(x, y) != null){
                    this.__parent.setState(this.__parent.getWallArcExtentState());
                } else if (this.__parent.getRotatedPieceOfFurnitureAt(x, y) != null){
                    this.__parent.setState(this.__parent.getPieceOfFurnitureRotationState());
                } else if (this.__parent.getPitchRotatedDimensionLineAt(x, y) != null){
                    this.__parent.setState(this.__parent.getDimensionLinePitchRotationState());
                } else if (this.__parent.getElevatedPieceOfFurnitureAt(x, y) != null){
                    this.__parent.setState(this.__parent.getPieceOfFurnitureElevationState());
                } else if (this.__parent.getElevatedDimensionLineAt(x, y) != null){
                    this.__parent.setState(this.__parent.getDimensionLineElevationState());
                } else if (this.__parent.getPieceOfFurnitureNameAt(x, y) != null){
                    this.__parent.setState(this.__parent.getPieceOfFurnitureNameOffsetState());
                } else if (this.__parent.getPieceOfFurnitureRotatedNameAt(x, y) != null){
                    this.__parent.setState(this.__parent.getPieceOfFurnitureNameRotationState());
                } else if (this.__parent.getRotatedCompassAt(x, y) != null){
                    this.__parent.setState(this.__parent.getCompassRotationState());
                } else if (this.__parent.getResizedCompassAt(x, y) != null){
                    this.__parent.setState(this.__parent.getCompassResizeState());
                } else {
                    if (!shiftDown && (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH || this.__parent.getSelectableItemAt(x, y) != null)){
                        this.__parent.setState(this.__parent.getSelectionMoveState());
                    } else {
                        this.__parent.setState(this.__parent.getRectangleSelectionState());
                    }
                }
            } else if (clickCount === 2){
                const item: Selectable = this.__parent.getSelectableItemAt(x, y);
                if (!shiftDown && item != null){
                    this.__parent.modifySelectedItem();
                }
            }
        }

        /**
         * 
         */
        public exit() {
            if (this.__parent.getView() != null){
                this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.removeSelectionListener(this.selectionListener);
                this.__parent.getView().setResizeIndicatorVisible(false);
            }
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            this.selectionListener = new SelectionState.SelectionState$0(this);
        }
    }
    SelectionState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.SelectionState";


    export namespace SelectionState {

        export class SelectionState$0 implements SelectionListener {
            public __parent: any;
            public selectionChanged(selectionEvent: SelectionEvent) {
                const selectedItems: Array<Selectable> = this.__parent.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
                this.__parent.__parent.getView().setResizeIndicatorVisible(/* size */(<number>selectedItems.length) === 1 && (this.__parent.__parent.isItemResizable(/* get */selectedItems[0]) || this.__parent.__parent.isItemMovable(/* get */selectedItems[0])));
            }

            constructor(__parent: any) {
                this.__parent = __parent;
            }
        }
        SelectionState$0["__interfaces"] = ["com.eteks.sweethome3d.model.SelectionListener"];


    }


    /**
     * Wall creation state. This state manages transition to other modes,
     * and initial wall creation.
     * @extends PlanController.AbstractModeChangeState
     * @class
     */
    export class WallCreationState extends PlanController.AbstractModeChangeState {
        public __parent: any;
        magnetismEnabled: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.WALL_CREATION_$LI$();
        }

        /**
         * 
         */
        public enter() {
            this.__parent.getView().setCursor(PlanView.CursorType.DRAW);
            this.toggleMagnetism(this.__parent.wasMagnetismToggledLastMousePress());
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (this.magnetismEnabled){
                const point: PlanController.WallPointWithAngleMagnetism = new PlanController.WallPointWithAngleMagnetism(this.__parent, null, x, y, x, y);
                x = point.getX();
                y = point.getY();
            }
            if (this.__parent.feedbackDisplayed){
                this.__parent.getView().setAlignmentFeedback(Wall, null, x, y, false);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         * @param {number} clickCount
         * @param {boolean} shiftDown
         * @param {boolean} duplicationActivated
         */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
            this.__parent.setState(this.__parent.getWallDrawingState());
        }

        /**
         * 
         * @param {boolean} editionActivated
         */
        public setEditionActivated(editionActivated: boolean) {
            if (editionActivated){
                this.__parent.setState(this.__parent.getWallDrawingState());
                // Java's PlanController.this.setEditionActivated: the controller's, which hands it to the new state (PlanController.java:10370, defect 493)
                this.__parent.setEditionActivated(editionActivated);
            }
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            if (this.__parent.getPointerTypeLastMousePress() !== View.PointerType.TOUCH){
                this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
            }
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().deleteFeedback();
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
        }
    }
    WallCreationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.WallCreationState";


    /**
     * Dimension line creation state. This state manages transition to
     * other modes, and initial dimension line creation.
     * @extends PlanController.AbstractModeChangeState
     * @class
     */
    export class DimensionLineCreationState extends PlanController.AbstractModeChangeState {
        public __parent: any;
        magnetismEnabled: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.DIMENSION_LINE_CREATION_$LI$();
        }

        /**
         * 
         */
        public enter() {
            this.__parent.getView().setCursor(PlanView.CursorType.DRAW);
            this.toggleMagnetism(this.__parent.wasMagnetismToggledLastMousePress());
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (this.__parent.feedbackDisplayed){
                this.__parent.getView().setAlignmentFeedback(DimensionLine, null, x, y, false);
                const dimensionLine: DimensionLine = this.__parent.getMeasuringDimensionLineAt(x, y, this.magnetismEnabled);
                if (dimensionLine != null){
                    this.__parent.getView().setDimensionLinesFeedback(/* asList */[dimensionLine].slice(0));
                } else {
                    this.__parent.getView().setDimensionLinesFeedback(null);
                }
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         * @param {number} clickCount
         * @param {boolean} shiftDown
         * @param {boolean} duplicationActivated
         */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
            if (clickCount === 1){
                if (this.__parent.wasDuplicationActivatedLastMousePress()){
                    this.__parent.getView().deleteFeedback();
                    this.__parent.createDimensionLine(x, y);
                } else {
                    this.__parent.setState(this.__parent.getDimensionLineDrawingState());
                }
            }
        }

        /**
         * 
         * @param {boolean} editionActivated
         */
        public setEditionActivated(editionActivated: boolean) {
            if (editionActivated){
                this.__parent.setState(this.__parent.getDimensionLineDrawingState());
                // Java's PlanController.this.setEditionActivated: the controller's, which hands it to the new state (defect 521)
                this.__parent.setEditionActivated(editionActivated);
            }
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            if (this.__parent.getPointerTypeLastMousePress() !== View.PointerType.TOUCH){
                this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
            }
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().deleteFeedback();
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
        }
    }
    DimensionLineCreationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.DimensionLineCreationState";


    /**
     * Room creation state. This state manages transition to
     * other modes, and initial room creation.
     * @extends PlanController.AbstractModeChangeState
     * @class
     */
    export class RoomCreationState extends PlanController.AbstractModeChangeState {
        public __parent: any;
        magnetismEnabled: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.ROOM_CREATION_$LI$();
        }

        /**
         * 
         */
        public enter() {
            this.__parent.getView().setCursor(PlanView.CursorType.DRAW);
            this.toggleMagnetism(this.__parent.wasMagnetismToggledLastMousePress());
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            if (this.__parent.feedbackDisplayed && this.magnetismEnabled){
                const point: PlanController.PointMagnetizedToClosestWallOrRoomPoint = new PlanController.PointMagnetizedToClosestWallOrRoomPoint(this.__parent, x, y);
                if (point.isMagnetized()){
                    this.__parent.getView().setAlignmentFeedback(Room, null, point.getX(), point.getY(), point.isMagnetized());
                } else {
                    const pointWithAngleMagnetism: PlanController.RoomPointWithAngleMagnetism = new PlanController.RoomPointWithAngleMagnetism(this.__parent, null, -1, this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove(), this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
                    this.__parent.getView().setAlignmentFeedback(Room, null, pointWithAngleMagnetism.getX(), pointWithAngleMagnetism.getY(), point.isMagnetized());
                }
            } else {
                this.__parent.getView().setAlignmentFeedback(Room, null, x, y, false);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         * @param {number} clickCount
         * @param {boolean} shiftDown
         * @param {boolean} duplicationActivated
         */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
            this.__parent.setState(this.__parent.getRoomDrawingState());
        }

        /**
         * 
         * @param {boolean} editionActivated
         */
        public setEditionActivated(editionActivated: boolean) {
            if (editionActivated){
                this.__parent.setState(this.__parent.getRoomDrawingState());
                // Java's PlanController.this.setEditionActivated: the controller's, which hands it to the new state (defect 521)
                this.__parent.setEditionActivated(editionActivated);
            }
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            if (this.__parent.getPointerTypeLastMousePress() !== View.PointerType.TOUCH){
                this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
            }
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().deleteFeedback();
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
        }
    }
    RoomCreationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomCreationState";


    /**
     * Polyline creation state. This state manages transition to
     * other modes, and initial polyline creation.
     * @extends PlanController.AbstractModeChangeState
     * @class
     */
    export class PolylineCreationState extends PlanController.AbstractModeChangeState {
        public __parent: any;
        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.POLYLINE_CREATION_$LI$();
        }

        /**
         * 
         */
        public enter() {
            this.__parent.getView().setCursor(PlanView.CursorType.DRAW);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         * @param {number} clickCount
         * @param {boolean} shiftDown
         * @param {boolean} duplicationActivated
         */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
            this.__parent.setState(this.__parent.getPolylineDrawingState());
        }

        /**
         * 
         * @param {boolean} editionActivated
         */
        public setEditionActivated(editionActivated: boolean) {
            if (editionActivated){
                this.__parent.setState(this.__parent.getPolylineDrawingState());
                // Java's PlanController.this.setEditionActivated: the controller's, which hands it to the new state (defect 521)
                this.__parent.setEditionActivated(editionActivated);
            }
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
        }
    }
    PolylineCreationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PolylineCreationState";


    /**
     * Label creation state. This state manages transition to
     * other modes, and initial label creation.
     * @extends PlanController.AbstractModeChangeState
     * @class
     */
    export class LabelCreationState extends PlanController.AbstractModeChangeState {
        public __parent: any;
        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.LABEL_CREATION_$LI$();
        }

        /**
         * 
         */
        public enter() {
            this.__parent.getView().setCursor(PlanView.CursorType.DRAW);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         * @param {number} clickCount
         * @param {boolean} shiftDown
         * @param {boolean} duplicationActivated
         */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
            this.__parent.createLabel(x, y);
            if (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH){
                this.__parent.setState(this.__parent.getSelectionState());
            }
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
        }
    }
    LabelCreationState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.LabelCreationState";


    /**
     * Wall drawing state. This state manages wall creation at each mouse press.
     * @extends PlanController.AbstractWallState
     * @class
     */
    export class WallDrawingState extends PlanController.AbstractWallState {
        public __parent: any;
        xStart: number;

        yStart: number;

        xLastEnd: number;

        yLastEnd: number;

        wallStartAtStart: Wall;

        wallEndAtStart: Wall;

        newWall: Wall;

        wallStartAtEnd: Wall;

        wallEndAtEnd: Wall;

        lastWall: Wall;

        oldSelection: Array<Selectable>;

        oldBasePlanLocked: boolean;

        oldAllLevelsSelection: boolean;

        newWalls: Array<Wall>;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        roundWall: boolean;

        lastWallCreationTime: number;

        wallArcExtent: number;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.WALL_CREATION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @param {PlanController.Mode} mode
         */
        public setMode(mode: PlanController.Mode) {
            this.escape();
            if (mode === PlanController.Mode.SELECTION_$LI$()){
                this.__parent.setState(this.__parent.getSelectionState());
            } else if (mode === PlanController.Mode.PANNING_$LI$()){
                this.__parent.setState(this.__parent.getPanningState());
            } else if (mode === PlanController.Mode.ROOM_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getRoomCreationState());
            } else if (mode === PlanController.Mode.POLYLINE_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getPolylineCreationState());
            } else if (mode === PlanController.Mode.DIMENSION_LINE_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getDimensionLineCreationState());
            } else if (mode === PlanController.Mode.LABEL_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getLabelCreationState());
            }
        }

        /**
         * 
         */
        public enter() {
            super.enter();
            this.oldSelection = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            this.oldBasePlanLocked = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
            this.oldAllLevelsSelection = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection();
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.toggleMagnetism(this.__parent.wasMagnetismToggledLastMousePress());
            this.xStart = this.__parent.getXLastMouseMove();
            this.yStart = this.__parent.getYLastMouseMove();
            this.wallEndAtStart = this.__parent.getWallEndAt(this.xStart, this.yStart, null);
            if (this.wallEndAtStart != null){
                this.wallStartAtStart = null;
                this.xStart = this.wallEndAtStart.getXEnd();
                this.yStart = this.wallEndAtStart.getYEnd();
            } else {
                this.wallStartAtStart = this.__parent.getWallStartAt(this.xStart, this.yStart, null);
                if (this.wallStartAtStart != null){
                    this.xStart = this.wallStartAtStart.getXStart();
                    this.yStart = this.wallStartAtStart.getYStart();
                } else if (this.magnetismEnabled){
                    const point: PlanController.WallPointWithAngleMagnetism = new PlanController.WallPointWithAngleMagnetism(this.__parent, null, this.xStart, this.yStart, this.xStart, this.yStart);
                    this.xStart = point.getX();
                    this.yStart = point.getY();
                }
            }
            this.newWall = null;
            this.wallStartAtEnd = null;
            this.wallEndAtEnd = null;
            this.lastWall = null;
            this.newWalls = <any>([]);
            this.lastWallCreationTime = -1;
            this.__parent.deselectAll();
            this.setDuplicationActivated(this.__parent.wasDuplicationActivatedLastMousePress());
            if (this.__parent.feedbackDisplayed){
                this.__parent.getView().setAlignmentFeedback(Wall, null, this.xStart, this.yStart, false);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            let xEnd: number;
            let yEnd: number;
            if (this.alignmentActivated){
                const point: PlanController.PointWithAngleMagnetism = new PlanController.PointWithAngleMagnetism(this.xStart, this.yStart, x, y, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), planView.getPixelLength());
                xEnd = point.getX();
                yEnd = point.getY();
            } else if (this.magnetismEnabled){
                const point: PlanController.WallPointWithAngleMagnetism = new PlanController.WallPointWithAngleMagnetism(this.__parent, this.newWall, this.xStart, this.yStart, x, y);
                xEnd = point.getX();
                yEnd = point.getY();
            } else {
                xEnd = x;
                yEnd = y;
            }
            if (this.newWall == null){
                this.newWall = this.__parent.createWall(this.xStart, this.yStart, xEnd, yEnd, this.wallStartAtStart, this.wallEndAtStart);
                /* add */(this.newWalls.push(this.newWall)>0);
            } else if (this.wallArcExtent != null){
                this.wallArcExtent = this.getArcExtent(this.newWall.getXStart(), this.newWall.getXEnd(), this.newWall.getYStart(), this.newWall.getYEnd(), x, y);
                if (this.alignmentActivated || this.magnetismEnabled){
                    // Java's float cast (PlanController.java:10694, defect 495)
                    this.wallArcExtent = Math.fround(/* toRadians */(x => x * Math.PI / 180)(Number(Math.roundToLong(/* toDegrees */(x => x * 180 / Math.PI)(this.wallArcExtent))))); // Java's long Math.round(double): 0 for NaN (defect 519)
                }
                this.newWall.setArcExtent(this.wallArcExtent);
            } else {
                this.newWall.setXEnd(xEnd);
                this.newWall.setYEnd(yEnd);
            }
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.newWall, false), x, y);
                planView.setAlignmentFeedback(Wall, this.newWall, xEnd, yEnd, false);
                this.showWallAngleFeedback(this.newWall, false);
            }
            this.wallStartAtEnd = this.__parent.getWallStartAt(xEnd, yEnd, this.newWall);
            if (this.wallStartAtEnd != null){
                this.wallEndAtEnd = null;
                this.__parent.selectItem(this.wallStartAtEnd);
            } else {
                this.wallEndAtEnd = this.__parent.getWallEndAt(xEnd, yEnd, this.newWall);
                if (this.wallEndAtEnd != null){
                    this.__parent.selectItem(this.wallEndAtEnd);
                } else {
                    this.__parent.deselectAll();
                }
            }
            planView.makePointVisible(x, y);
            this.xLastEnd = xEnd;
            this.yLastEnd = yEnd;
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         * @param {number} clickCount
         * @param {boolean} shiftDown
         * @param {boolean} duplicationActivated
         */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
            if (clickCount === 2){
                const selectableItem: Selectable = this.__parent.getSelectableItemAt(x, y);
                if (/* size */(<number>this.newWalls.length) === 0 && (selectableItem != null && selectableItem instanceof <any>Room)){
                    this.createWallsAroundRoom(<Room><any>selectableItem);
                } else {
                    if (this.roundWall && this.newWall != null){
                        this.endWallCreation();
                    }
                    if (this.lastWall != null){
                        this.__parent.joinNewWallEndToWall(this.lastWall, this.wallStartAtEnd, this.wallEndAtEnd);
                    }
                }
                this.validateDrawnWalls();
            } else {
                if (this.newWall != null && this.newWall.getStartPointToEndPointDistance() > 0){
                    if (this.roundWall && this.wallArcExtent == null){
                        this.wallArcExtent = Math.fround(Math.PI); // Java's (float)Math.PI (PlanController.java:10757, defect 495)
                        this.newWall.setArcExtent(this.wallArcExtent);
                        if (this.__parent.feedbackDisplayed){
                            this.__parent.getView().setToolTipFeedback(this.getToolTipFeedbackText(this.newWall, false), x, y);
                        }
                    } else {
                        this.__parent.getView().deleteToolTipFeedback();
                        this.__parent.selectItem(this.newWall);
                        this.endWallCreation();
                    }
                }
            }
        }

        /**
         * Creates walls around the given <code>room</code>.
         * @param {Room} room
         * @private
         */
        createWallsAroundRoom(room: Room) {
            if (room.isSingular()){
                let roomPoints: number[][] = room.getPoints();
                const pointsList: Array<number[]> = <any>(/* asList */roomPoints.slice(0).slice(0));
                if (!room.isClockwise()){
                    /* reverse */pointsList.reverse();
                }
                for(let i: number = 0; i < /* size */(<number>pointsList.length); ) {{
                    const point: number[] = /* get */pointsList[i];
                    const nextPoint: number[] = /* get */pointsList[(i + 1) % /* size */(<number>pointsList.length)];
                    if (point[0] === nextPoint[0] && point[1] === nextPoint[1]){
                        /* remove */pointsList.splice(i, 1)[0];
                    } else {
                        i++;
                    }
                };}
                roomPoints = /* toArray */pointsList.slice(0);
                // Java's float half thickness, differences, casts and halves (PlanController.java:10795-10882, defect 495)
                const halfWallThickness: number = Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getNewWallThickness() / 2);
                const largerRoomPoints: number[][] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(roomPoints.length);
                for(let i: number = 0; i < roomPoints.length; i++) {{
                    const point: number[] = roomPoints[i];
                    const previousPoint: number[] = roomPoints[(i + roomPoints.length - 1) % roomPoints.length];
                    const nextPoint: number[] = roomPoints[(i + 1) % roomPoints.length];
                    const previousAngle: number = Math.atan2(Math.fround(point[0] - previousPoint[0]), Math.fround(previousPoint[1] - point[1]));
                    let deltaX: number = Math.fround(Math.cos(previousAngle) * halfWallThickness);
                    let deltaY: number = Math.fround(Math.sin(previousAngle) * halfWallThickness);
                    const point1: number[] = [Math.fround(previousPoint[0] - deltaX), Math.fround(previousPoint[1] - deltaY)];
                    const point2: number[] = [Math.fround(point[0] - deltaX), Math.fround(point[1] - deltaY)];
                    const nextAngle: number = Math.atan2(Math.fround(nextPoint[0] - point[0]), Math.fround(point[1] - nextPoint[1]));
                    deltaX = Math.fround(Math.cos(nextAngle) * halfWallThickness);
                    deltaY = Math.fround(Math.sin(nextAngle) * halfWallThickness);
                    const point3: number[] = [Math.fround(point[0] - deltaX), Math.fround(point[1] - deltaY)];
                    const point4: number[] = [Math.fround(nextPoint[0] - deltaX), Math.fround(nextPoint[1] - deltaY)];
                    largerRoomPoints[i] = PlanController.computeIntersection(point1, point2, point3, point4);
                };}
                let lastWall: Wall = null;
                const wallsArea: java.awt.geom.Area = this.__parent.getWallsArea(false);
                const thinThickness: number = 0.05;
                for(let i: number = 0; i < largerRoomPoints.length; i++) {{
                    const sidePoint: number[] = largerRoomPoints[i];
                    const nextSidePoint: number[] = largerRoomPoints[(i + 1) % roomPoints.length];
                    const lineArea: java.awt.geom.Area = new java.awt.geom.Area(this.__parent.getPath(new Wall(sidePoint[0], sidePoint[1], nextSidePoint[0], nextSidePoint[1], thinThickness, 0).getPoints()));
                    lineArea.subtract(wallsArea);
                    const newWallPaths: Array<java.awt.geom.GeneralPath> = this.__parent.getAreaPaths(lineArea);
                    const roomSideWalls: Array<Wall> = <any>([]);
                    let ignoredWall: number = 0;
                    for(let j: number = 0; j < /* size */(<number>newWallPaths.length); j++) {{
                        let newWallPoints: number[][] = this.__parent.getPathPoints(/* get */newWallPaths[j], false);
                        if (newWallPoints.length > 4){
                            newWallPoints = this.__parent.getPathPoints(/* get */newWallPaths[j], true);
                        }
                        if (newWallPoints.length === 4){
                            let point1: number[];
                            let point2: number[];
                            if (java.awt.geom.Point2D.distanceSq(newWallPoints[0][0], newWallPoints[0][1], newWallPoints[1][0], newWallPoints[1][1]) < java.awt.geom.Point2D.distanceSq(newWallPoints[0][0], newWallPoints[0][1], newWallPoints[3][0], newWallPoints[3][1])){
                                point1 = [Math.fround(Math.fround(newWallPoints[0][0] + newWallPoints[1][0]) / 2), Math.fround(Math.fround(newWallPoints[0][1] + newWallPoints[1][1]) / 2)];
                                point2 = [Math.fround(Math.fround(newWallPoints[2][0] + newWallPoints[3][0]) / 2), Math.fround(Math.fround(newWallPoints[2][1] + newWallPoints[3][1]) / 2)];
                            } else {
                                point1 = [Math.fround(Math.fround(newWallPoints[0][0] + newWallPoints[3][0]) / 2), Math.fround(Math.fround(newWallPoints[0][1] + newWallPoints[3][1]) / 2)];
                                point2 = [Math.fround(Math.fround(newWallPoints[1][0] + newWallPoints[2][0]) / 2), Math.fround(Math.fround(newWallPoints[1][1] + newWallPoints[2][1]) / 2)];
                            }
                            let startPoint: number[];
                            let endPoint: number[];
                            if (java.awt.geom.Point2D.distanceSq(point1[0], point1[1], sidePoint[0], sidePoint[1]) < java.awt.geom.Point2D.distanceSq(point2[0], point2[1], sidePoint[0], sidePoint[1])){
                                startPoint = point1;
                                endPoint = point2;
                            } else {
                                startPoint = point2;
                                endPoint = point1;
                            }
                            if (java.awt.geom.Point2D.distanceSq(startPoint[0], startPoint[1], endPoint[0], endPoint[1]) > 0.01){
                                /* add */(roomSideWalls.push(this.__parent.createWall(startPoint[0], startPoint[1], endPoint[0], endPoint[1], null, lastWall != null && java.awt.geom.Point2D.distanceSq(lastWall.getXEnd(), lastWall.getYEnd(), startPoint[0], startPoint[1]) < 0.01 ? lastWall : null))>0);
                            } else {
                                ignoredWall++;
                            }
                        }
                    };}
                    if (/* size */(<number>newWallPaths.length) > ignoredWall && /* isEmpty */(roomSideWalls.length == 0)){
                        let existingWall: Wall = null;
                        {
                            let array = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getWalls();
                            for(let index = 0; index < array.length; index++) {
                                let wall = array[index];
                                {
                                    if (wall.isAtLevel(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel()) && Math.abs(Math.fround(wall.getXStart() - sidePoint[0])) < 0.05 && Math.abs(Math.fround(wall.getYStart() - sidePoint[1])) < 0.05 && Math.abs(Math.fround(wall.getXEnd() - nextSidePoint[0])) < 0.05 && Math.abs(Math.fround(wall.getYEnd() - nextSidePoint[1])) < 0.05 && (wall.getArcExtent() == null || wall.getArcExtent() === 0)){
                                        existingWall = wall;
                                        break;
                                    }
                                }
                            }
                        }
                        if (existingWall == null){
                            /* add */(roomSideWalls.push(this.__parent.createWall(sidePoint[0], sidePoint[1], nextSidePoint[0], nextSidePoint[1], null, lastWall))>0);
                        }
                    }
                    if (/* size */(<number>roomSideWalls.length) > 0){
                        /* sort */((l,c) => { if((<any>c).compare) l.sort((e1,e2)=>(<any>c).compare(e1,e2)); else l.sort(<any>c); })(roomSideWalls,new WallDrawingState.WallDrawingState$0(this, sidePoint));
                        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(this.newWalls, roomSideWalls);
                        lastWall = /* get */roomSideWalls[/* size */(<number>roomSideWalls.length) - 1];
                    } else {
                        lastWall = null;
                    }
                };}
                if (lastWall != null && java.awt.geom.Point2D.distanceSq(lastWall.getXEnd(), lastWall.getYEnd(), /* get */this.newWalls[0].getXStart(), /* get */this.newWalls[0].getYStart()) < 0.01){
                    this.__parent.joinNewWallEndToWall(lastWall, /* get */this.newWalls[0], null);
                }
            }
        }

        validateDrawnWalls() {
            if (/* size */(<number>this.newWalls.length) > 0){
                this.__parent.postCreateWalls(this.newWalls, this.oldSelection, this.oldBasePlanLocked, this.oldAllLevelsSelection);
                this.__parent.selectItems(this.newWalls);
            }
            if (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH){
                this.__parent.setState(this.__parent.getSelectionState());
            } else {
                this.__parent.setState(this.__parent.getWallCreationState());
            }
        }

        endWallCreation() {
            this.lastWall = this.wallEndAtStart = this.newWall;
            this.wallStartAtStart = null;
            this.xStart = this.newWall.getXEnd();
            this.yStart = this.newWall.getYEnd();
            this.newWall = null;
            this.wallArcExtent = null;
        }

        /**
         * 
         * @param {boolean} editionActivated
         */
        public setEditionActivated(editionActivated: boolean) {
            const planView: PlanView = this.__parent.getView();
            if (editionActivated){
                planView.deleteFeedback();
                if (/* size */(<number>this.newWalls.length) === 0 && this.wallEndAtStart == null && this.wallStartAtStart == null){
                    planView.setToolTipEditedProperties(["X", "Y"], [this.xStart, this.yStart], this.xStart, this.yStart);
                } else {
                    if (this.newWall == null){
                        this.createNextWall();
                    }
                    if (this.wallArcExtent == null){
                        planView.setToolTipEditedProperties(["LENGTH", "ANGLE", "THICKNESS"], [this.newWall.getLength(), this.getWallAngleInDegrees$com_eteks_sweethome3d_model_Wall(this.newWall), this.newWall.getThickness()], this.newWall.getXEnd(), this.newWall.getYEnd());
                    } else {
                        planView.setToolTipEditedProperties(["ARC_EXTENT"], [new Number((<number>Math.round(/* toDegrees */(x => x * 180 / Math.PI)(this.wallArcExtent))|0)).valueOf()], this.newWall.getXEnd(), this.newWall.getYEnd());
                    }
                }
                if (this.__parent.feedbackDisplayed){
                    this.showWallFeedback();
                }
            } else {
                if (this.newWall == null){
                    const lengthUnit: any = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit();
                    // Java's float length and sum (PlanController.java:10977-10978, defect 495)
                    const defaultLength: number = !lengthUnit.isMetric() ? 300 : Math.fround(LengthUnit.footToCentimeter(10));
                    this.xLastEnd = Math.fround(this.xStart + defaultLength);
                    this.yLastEnd = this.yStart;
                    this.newWall = this.__parent.createWall(this.xStart, this.yStart, this.xLastEnd, this.yLastEnd, this.wallStartAtStart, this.wallEndAtStart);
                    /* add */(this.newWalls.push(this.newWall)>0);
                    planView.deleteFeedback();
                    this.setEditionActivated(true);
                } else if (this.roundWall && this.wallArcExtent == null){
                    this.wallArcExtent = Math.fround(Math.PI); // Java's (float)Math.PI (PlanController.java:10988, defect 495)
                    this.newWall.setArcExtent(this.wallArcExtent);
                    this.setEditionActivated(true);
                } else if (/* currentTimeMillis */Date.now() - this.lastWallCreationTime < 300){
                    if (/* size */(<number>this.newWalls.length) > 1){
                        /* remove */(a => { let index = a.indexOf(this.newWall); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(this.newWalls);
                        this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteWall(this.newWall);
                    }
                    this.validateDrawnWalls();
                } else {
                    this.endWallCreation();
                    if (/* size */(<number>this.newWalls.length) > 2 && this.wallStartAtEnd != null){
                        this.__parent.joinNewWallEndToWall(this.lastWall, this.wallStartAtEnd, null);
                        this.validateDrawnWalls();
                        return;
                    }
                    this.createNextWall();
                    planView.deleteToolTipFeedback();
                    this.setEditionActivated(true);
                }
            }
        }

        createNextWall() {
            const previousWall: Wall = this.wallEndAtStart != null ? this.wallEndAtStart : this.wallStartAtStart;
            // Java's float differences and casts (PlanController.java:11020-11026, defect 495)
            let previousWallAngle: number = Math.PI - Math.atan2(Math.fround(previousWall.getYStart() - previousWall.getYEnd()), Math.fround(previousWall.getXStart() - previousWall.getXEnd()));
            previousWallAngle -= Math.PI / 2;
            const previousWallSegmentDistance: number = previousWall.getStartPointToEndPointDistance();
            this.xLastEnd = Math.fround(this.xStart + previousWallSegmentDistance * Math.cos(previousWallAngle));
            this.yLastEnd = Math.fround(this.yStart - previousWallSegmentDistance * Math.sin(previousWallAngle));
            this.newWall = this.__parent.createWall(this.xStart, this.yStart, this.xLastEnd, this.yLastEnd, this.wallStartAtStart, previousWall);
            this.newWall.setThickness(previousWall.getThickness());
            /* add */(this.newWalls.push(this.newWall)>0);
            this.lastWallCreationTime = /* currentTimeMillis */Date.now();
            this.__parent.deselectAll();
        }

        /**
         * 
         * @param {string} editableProperty
         * @param {Object} value
         */
        public updateEditableProperty(editableProperty: any, value: any) {
            // Java's floatValue, float maximum length and minimum, differences and casts (PlanController.java:11036-11082, defect 495)
            if (this.newWall == null){
                const maximumLength: number = Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumLength());
                switch((editableProperty)) {
                case "X":
                    this.xStart = value != null ? Math.fround(<number>value) : 0;
                    this.xStart = Math.max(-maximumLength, Math.min(this.xStart, maximumLength));
                    break;
                case "Y":
                    this.yStart = value != null ? Math.fround(<number>value) : 0;
                    this.yStart = Math.max(-maximumLength, Math.min(this.yStart, maximumLength));
                    break;
                }
            } else {
                if (editableProperty === "THICKNESS"){
                    // Java's floatValue: setThickness rounds first, and the round commutes with this clamp (fround(0.01) is 0.01f, 1000 a float; V4-T3-F2)
                    let thickness: number = value != null ? Math.abs(<number>value) : 0;
                    thickness = Math.max(0.01, Math.min(thickness, 1000));
                    this.newWall.setThickness(thickness);
                } else if (editableProperty === "ARC_EXTENT"){
                    const arcExtent: number = /* toRadians */(x => x * Math.PI / 180)(value != null ? /* doubleValue */(<number>value) : 0);
                    // Java's Math.signum(double), which keeps a zero's sign (PlanController.java:11056, defect 496)
                    this.wallArcExtent = Math.fround(Math.signum(arcExtent) * Math.min(Math.abs(arcExtent), 3 * Math.PI / 2));
                    this.newWall.setArcExtent(this.wallArcExtent);
                    if (this.__parent.feedbackDisplayed){
                        this.showWallAngleFeedback(this.newWall, false);
                    }
                    return;
                } else {
                    switch((editableProperty)) {
                    case "LENGTH":
                        let length: number = value != null ? Math.fround(<number>value) : 0;
                        length = Math.max(Math.fround(0.001), Math.min(length, Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumLength())));
                        let wallAngle: number = Math.PI - Math.atan2(Math.fround(this.yStart - this.yLastEnd), Math.fround(this.xStart - this.xLastEnd));
                        this.xLastEnd = Math.fround(this.xStart + length * Math.cos(wallAngle));
                        this.yLastEnd = Math.fround(this.yStart - length * Math.sin(wallAngle));
                        break;
                    case "ANGLE":
                        wallAngle = /* toRadians */(x => x * Math.PI / 180)(value != null ? /* doubleValue */(<number>value) : 0);
                        const previousWall: Wall = this.newWall.getWallAtStart();
                        if (previousWall != null && previousWall.getStartPointToEndPointDistance() > 0){
                            wallAngle -= Math.atan2(Math.fround(previousWall.getYStart() - previousWall.getYEnd()), Math.fround(previousWall.getXStart() - previousWall.getXEnd()));
                        }
                        const startPointToEndPointDistance: number = this.newWall.getStartPointToEndPointDistance();
                        this.xLastEnd = Math.fround(this.xStart + startPointToEndPointDistance * Math.cos(wallAngle));
                        this.yLastEnd = Math.fround(this.yStart - startPointToEndPointDistance * Math.sin(wallAngle));
                        break;
                    default:
                        return;
                    }
                    this.newWall.setXEnd(this.xLastEnd);
                    this.newWall.setYEnd(this.yLastEnd);
                }
            }
            if (this.__parent.feedbackDisplayed){
                this.showWallFeedback();
            }
        }

        showWallFeedback() {
            const planView: PlanView = this.__parent.getView();
            if (this.newWall == null){
                planView.setAlignmentFeedback(Wall, null, this.xStart, this.yStart, true);
                planView.makePointVisible(this.xStart, this.yStart);
            } else {
                planView.setAlignmentFeedback(Wall, this.newWall, this.xLastEnd, this.yLastEnd, false);
                this.showWallAngleFeedback(this.newWall, false);
                planView.makePointVisible(this.xStart, this.yStart);
                planView.makePointVisible(this.xLastEnd, this.yLastEnd);
                if (/* size */(<number>this.newWalls.length) > 2 && /* get */this.newWalls[0].getWallAtStart() == null && /* get */this.newWalls[0].containsWallStartAt(this.xLastEnd, this.yLastEnd, 0.001)){
                    this.wallStartAtEnd = /* get */this.newWalls[0];
                    this.__parent.selectItem(this.wallStartAtEnd);
                } else {
                    this.wallStartAtEnd = null;
                    this.__parent.deselectAll();
                }
            }
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            if (this.newWall != null){
                this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
            }
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} duplicationActivated
         */
        public setDuplicationActivated(duplicationActivated: boolean) {
            this.roundWall = duplicationActivated;
        }

        /**
         * 
         */
        public escape() {
            if (this.newWall != null){
                this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteWall(this.newWall);
                /* remove */(a => { let index = a.indexOf(this.newWall); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(this.newWalls);
            }
            this.validateDrawnWalls();
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.deleteFeedback();
            this.wallStartAtStart = null;
            this.wallEndAtStart = null;
            this.newWall = null;
            this.wallArcExtent = null;
            this.wallStartAtEnd = null;
            this.wallEndAtEnd = null;
            this.lastWall = null;
            this.oldSelection = null;
            this.newWalls = null;
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            if (this.xStart === undefined) { this.xStart = 0; }
            if (this.yStart === undefined) { this.yStart = 0; }
            if (this.xLastEnd === undefined) { this.xLastEnd = 0; }
            if (this.yLastEnd === undefined) { this.yLastEnd = 0; }
            if (this.wallStartAtStart === undefined) { this.wallStartAtStart = null; }
            if (this.wallEndAtStart === undefined) { this.wallEndAtStart = null; }
            if (this.newWall === undefined) { this.newWall = null; }
            if (this.wallStartAtEnd === undefined) { this.wallStartAtEnd = null; }
            if (this.wallEndAtEnd === undefined) { this.wallEndAtEnd = null; }
            if (this.lastWall === undefined) { this.lastWall = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldAllLevelsSelection === undefined) { this.oldAllLevelsSelection = false; }
            if (this.newWalls === undefined) { this.newWalls = null; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
            if (this.roundWall === undefined) { this.roundWall = false; }
            if (this.lastWallCreationTime === undefined) { this.lastWallCreationTime = 0; }
            if (this.wallArcExtent === undefined) { this.wallArcExtent = null; }
        }
    }
    WallDrawingState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.WallDrawingState";


    export namespace WallDrawingState {

        export class WallDrawingState$0 {
            public __parent: any;
            public compare(wall1: Wall, wall2: Wall): number {
                return /* compare */(java.awt.geom.Point2D.distanceSq(wall1.getXStart(), wall1.getYStart(), this.sidePoint[0], this.sidePoint[1]) - java.awt.geom.Point2D.distanceSq(wall2.getXStart(), wall2.getYStart(), this.sidePoint[0], this.sidePoint[1]));
            }

            constructor(__parent: any, private sidePoint: any) {
                this.__parent = __parent;
            }
        }

    }


    /**
     * Wall resize state. This state manages wall resizing.
     * @extends PlanController.AbstractWallState
     * @class
     */
    export class WallResizeState extends PlanController.AbstractWallState {
        public __parent: any;
        selectedWall: Wall;

        startPoint: boolean;

        oldX: number;

        oldY: number;

        deltaXToResizePoint: number;

        deltaYToResizePoint: number;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            super.enter();
            this.selectedWall = <Wall><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.startPoint = this.selectedWall === this.__parent.getResizedWallStartAt(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
            if (this.startPoint){
                this.oldX = this.selectedWall.getXStart();
                this.oldY = this.selectedWall.getYStart();
            } else {
                this.oldX = this.selectedWall.getXEnd();
                this.oldY = this.selectedWall.getYEnd();
            }
            // Java's float differences (PlanController.java:11214-11215, defect 497)
            this.deltaXToResizePoint = Math.fround(this.__parent.getXLastMousePress() - this.oldX);
            this.deltaYToResizePoint = Math.fround(this.__parent.getYLastMousePress() - this.oldY);
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.toggleMagnetism(this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.selectedWall, true), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
                planView.setAlignmentFeedback(Wall, this.selectedWall, this.oldX, this.oldY, false);
                this.showWallAngleFeedback(this.selectedWall, true);
                planView.setDimensionLinesFeedback(this.getDimensionLinesAlongWall(this.selectedWall));
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            // Java's float differences (PlanController.java:11232-11233, defect 497)
            let newX: number = Math.fround(x - this.deltaXToResizePoint);
            let newY: number = Math.fround(y - this.deltaYToResizePoint);
            const opositeEndX: number = this.startPoint ? this.selectedWall.getXEnd() : this.selectedWall.getXStart();
            const opositeEndY: number = this.startPoint ? this.selectedWall.getYEnd() : this.selectedWall.getYStart();
            if (this.alignmentActivated){
                const point: PlanController.PointWithAngleMagnetism = new PlanController.PointWithAngleMagnetism(opositeEndX, opositeEndY, newX, newY, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), planView.getPixelLength());
                newX = point.getX();
                newY = point.getY();
            } else if (this.magnetismEnabled){
                const point: PlanController.WallPointWithAngleMagnetism = new PlanController.WallPointWithAngleMagnetism(this.__parent, this.selectedWall, opositeEndX, opositeEndY, newX, newY);
                newX = point.getX();
                newY = point.getY();
            }
            PlanController.moveWallPoint(this.selectedWall, newX, newY, this.startPoint);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.selectedWall, true), x, y);
                planView.setAlignmentFeedback(Wall, this.selectedWall, newX, newY, false);
                this.showWallAngleFeedback(this.selectedWall, true);
                planView.setDimensionLinesFeedback(this.getDimensionLinesAlongWall(this.selectedWall));
            }
            planView.makePointVisible(x, y);
        }

        getDimensionLinesAlongWall(wall: Wall): Array<DimensionLine> {
            const dimensionLines: Array<DimensionLine> = <any>([]);
            if (wall.getArcExtent() == null || wall.getArcExtent() === 0){
                // the float 0.01f the lengths are compared with (PlanController.java:11299-11304, defect 497; item 11's :11299 half); the float offset is rounded by
                // getDimensionLineBetweenPoints, its only receiver (V4-T3-F2)
                const offset: number = 20 / this.__parent.getView().getScale();
                const wallPoints: number[][] = wall.getPoints();
                const roomPaths: Array<java.awt.geom.GeneralPath> = this.__parent.getRoomPathsFromWalls();
                for(let i: number = 0; i < /* size */(<number>roomPaths.length); i++) {{
                    const roomPoints: number[][] = this.__parent.getPathPoints(/* get */roomPaths[i], true);
                    for(let j: number = 0; j < roomPoints.length; j++) {{
                        const startPoint: number[] = roomPoints[j];
                        const endPoint: number[] = roomPoints[(j + 1) % roomPoints.length];
                        const segmentPartOfLeftSide: boolean = java.awt.geom.Line2D.ptLineDistSq(wallPoints[0][0], wallPoints[0][1], wallPoints[1][0], wallPoints[1][1], startPoint[0], startPoint[1]) < 1.0E-4 && java.awt.geom.Line2D.ptLineDistSq(wallPoints[0][0], wallPoints[0][1], wallPoints[1][0], wallPoints[1][1], endPoint[0], endPoint[1]) < 1.0E-4;
                        let segmentAccepted: boolean;
                        if (segmentPartOfLeftSide){
                            segmentAccepted = java.awt.geom.Line2D.ptSegDistSq(wallPoints[0][0], wallPoints[0][1], wallPoints[1][0], wallPoints[1][1], startPoint[0], startPoint[1]) < 1.0E-4 || java.awt.geom.Line2D.ptSegDistSq(wallPoints[0][0], wallPoints[0][1], wallPoints[1][0], wallPoints[1][1], endPoint[0], endPoint[1]) < 1.0E-4 || java.awt.geom.Line2D.ptSegDistSq(startPoint[0], startPoint[1], endPoint[0], endPoint[1], wallPoints[0][0], wallPoints[0][1]) < 1.0E-4 || java.awt.geom.Line2D.ptSegDistSq(startPoint[0], startPoint[1], endPoint[0], endPoint[1], wallPoints[1][0], wallPoints[1][1]) < 1.0E-4;
                        } else {
                            segmentAccepted = java.awt.geom.Line2D.ptLineDistSq(wallPoints[2][0], wallPoints[2][1], wallPoints[3][0], wallPoints[3][1], startPoint[0], startPoint[1]) < 1.0E-4 && java.awt.geom.Line2D.ptLineDistSq(wallPoints[2][0], wallPoints[2][1], wallPoints[3][0], wallPoints[3][1], endPoint[0], endPoint[1]) < 1.0E-4 && (java.awt.geom.Line2D.ptSegDistSq(wallPoints[2][0], wallPoints[2][1], wallPoints[3][0], wallPoints[3][1], startPoint[0], startPoint[1]) < 1.0E-4 || java.awt.geom.Line2D.ptSegDistSq(wallPoints[2][0], wallPoints[2][1], wallPoints[3][0], wallPoints[3][1], endPoint[0], endPoint[1]) < 1.0E-4 || java.awt.geom.Line2D.ptSegDistSq(startPoint[0], startPoint[1], endPoint[0], endPoint[1], wallPoints[2][0], wallPoints[2][1]) < 1.0E-4 || java.awt.geom.Line2D.ptSegDistSq(startPoint[0], startPoint[1], endPoint[0], endPoint[1], wallPoints[3][0], wallPoints[3][1]) < 1.0E-4);
                        }
                        if (segmentAccepted){
                            /* add */(dimensionLines.push(this.__parent.getDimensionLineBetweenPoints(startPoint, endPoint, this.isDimensionInsideWall(wall, startPoint, endPoint) ? -offset : offset, false))>0);
                        }
                    };}
                };}
                for(let i: number = /* size */(<number>dimensionLines.length) - 1; i >= 0; i--) {{
                    if (/* get */dimensionLines[i].getLength() < Math.fround(0.01)){
                        /* remove */dimensionLines.splice(i, 1)[0];
                    }
                };}
                if (/* size */(<number>dimensionLines.length) === 2 && Math.abs(Math.fround(/* get */dimensionLines[0].getLength() - /* get */dimensionLines[1].getLength())) < Math.fround(0.01)){
                    /* remove */dimensionLines.splice(1, 1)[0];
                }
            }
            return dimensionLines;
        }

        isDimensionInsideWall(wall: Wall, point1: number[], point2: number[]): boolean {
            // Java's float differences, cast and sum (PlanController.java:11313-11315, defect 497)
            const rotation: java.awt.geom.AffineTransform = java.awt.geom.AffineTransform.getRotateInstance(Math.atan2(Math.fround(point2[1] - point1[1]), Math.fround(point2[0] - point1[0])), point1[0], point1[1]);
            const dimensionPoint: number[] = [Math.fround(point1[0] + java.awt.geom.Point2D.distance(point1[0], point1[1], point2[0], point2[1]) / 2), Math.fround(point1[1] + Math.fround(0.01))];
            rotation.transform(dimensionPoint, 0, dimensionPoint, 0, 1);
            return wall.containsPoint(dimensionPoint[0], dimensionPoint[1], 0);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postWallResize(this.selectedWall, this.oldX, this.oldY, this.startPoint);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            PlanController.moveWallPoint(this.selectedWall, this.oldX, this.oldY, this.startPoint);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedWall = null;
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            if (this.selectedWall === undefined) { this.selectedWall = null; }
            if (this.startPoint === undefined) { this.startPoint = false; }
            if (this.oldX === undefined) { this.oldX = 0; }
            if (this.oldY === undefined) { this.oldY = 0; }
            if (this.deltaXToResizePoint === undefined) { this.deltaXToResizePoint = 0; }
            if (this.deltaYToResizePoint === undefined) { this.deltaYToResizePoint = 0; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
        }
    }
    WallResizeState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.WallResizeState";


    /**
     * Wall arc extent state. This state manages wall arc extent change.
     * @extends PlanController.AbstractWallState
     * @class
     */
    export class WallArcExtentState extends PlanController.AbstractWallState {
        public __parent: any;
        selectedWall: Wall;

        oldArcExtent: number;

        deltaXToMiddlePoint: number;

        deltaYToMiddlePoint: number;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            super.enter();
            this.selectedWall = <Wall><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.oldArcExtent = this.selectedWall.getArcExtent();
            const wallPoints: number[][] = this.selectedWall.getPoints();
            let leftSideMiddlePointIndex: number = (wallPoints.length / 4|0);
            const rightSideMiddlePointIndex: number = wallPoints.length - 1 - leftSideMiddlePointIndex;
            if (wallPoints.length % 4 === 0){
                leftSideMiddlePointIndex--;
            }
            // Java's float sums, halves and differences (PlanController.java:11392-11395, defect 498)
            const middleX: number = Math.fround(Math.fround(wallPoints[leftSideMiddlePointIndex][0] + wallPoints[rightSideMiddlePointIndex][0]) / 2);
            const middleY: number = Math.fround(Math.fround(wallPoints[leftSideMiddlePointIndex][1] + wallPoints[rightSideMiddlePointIndex][1]) / 2);
            this.deltaXToMiddlePoint = Math.fround(this.__parent.getXLastMousePress() - middleX);
            this.deltaYToMiddlePoint = Math.fround(this.__parent.getYLastMousePress() - middleY);
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.selectedWall, false), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
                this.showWallAngleFeedback(this.selectedWall, false);
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            // Java's float cast (PlanController.java:11417, defect 498); the float differences newX and newY are rounded by getArcExtent's entry, their only receiver (V4-T3-F2)
            const newX: number = x - this.deltaXToMiddlePoint;
            const newY: number = y - this.deltaYToMiddlePoint;
            let arcExtent: number = this.getArcExtent(this.selectedWall.getXStart(), this.selectedWall.getYStart(), this.selectedWall.getXEnd(), this.selectedWall.getYEnd(), newX, newY);
            if (this.alignmentActivated || this.magnetismEnabled){
                arcExtent = Math.fround(/* toRadians */(x => x * Math.PI / 180)(Number(Math.roundToLong(/* toDegrees */(x => x * 180 / Math.PI)(arcExtent))))); // Java's long Math.round(double) (defect 519)
            }
            this.selectedWall.setArcExtent(arcExtent);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.selectedWall, false), x, y);
                this.showWallAngleFeedback(this.selectedWall, false);
            }
            planView.makePointVisible(x, y);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postWallArcExtent(this.selectedWall, this.oldArcExtent);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedWall.setArcExtent(this.oldArcExtent);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedWall = null;
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            if (this.selectedWall === undefined) { this.selectedWall = null; }
            if (this.oldArcExtent === undefined) { this.oldArcExtent = null; }
            if (this.deltaXToMiddlePoint === undefined) { this.deltaXToMiddlePoint = 0; }
            if (this.deltaYToMiddlePoint === undefined) { this.deltaYToMiddlePoint = 0; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
        }
    }
    WallArcExtentState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.WallArcExtentState";


    /**
     * Room drawing state. This state manages room creation at mouse press.
     * @extends PlanController.AbstractRoomState
     * @class
     */
    export class RoomDrawingState extends PlanController.AbstractRoomState {
        public __parent: any;
        xPreviousPoint: number;

        yPreviousPoint: number;

        newRoom: Room;

        newPoint: number[];

        oldSelection: Array<Selectable>;

        oldBasePlanLocked: boolean;

        oldAllLevelsSelection: boolean;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        lastPointCreationTime: number;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.ROOM_CREATION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @param {PlanController.Mode} mode
         */
        public setMode(mode: PlanController.Mode) {
            this.escape();
            if (mode === PlanController.Mode.SELECTION_$LI$()){
                this.__parent.setState(this.__parent.getSelectionState());
            } else if (mode === PlanController.Mode.PANNING_$LI$()){
                this.__parent.setState(this.__parent.getPanningState());
            } else if (mode === PlanController.Mode.WALL_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getWallCreationState());
            } else if (mode === PlanController.Mode.POLYLINE_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getPolylineCreationState());
            } else if (mode === PlanController.Mode.DIMENSION_LINE_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getDimensionLineCreationState());
            } else if (mode === PlanController.Mode.LABEL_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getLabelCreationState());
            }
        }

        /**
         * 
         */
        public enter() {
            super.enter();
            this.oldSelection = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            this.oldBasePlanLocked = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
            this.oldAllLevelsSelection = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection();
            this.newRoom = null;
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.toggleMagnetism(this.__parent.wasMagnetismToggledLastMousePress());
            if (this.magnetismEnabled){
                const point: PlanController.PointMagnetizedToClosestWallOrRoomPoint = new PlanController.PointMagnetizedToClosestWallOrRoomPoint(this.__parent, this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
                if (point.isMagnetized()){
                    this.xPreviousPoint = point.getX();
                    this.yPreviousPoint = point.getY();
                } else {
                    const pointWithAngleMagnetism: PlanController.RoomPointWithAngleMagnetism = new PlanController.RoomPointWithAngleMagnetism(this.__parent, null, -1, this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove(), this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
                    this.xPreviousPoint = pointWithAngleMagnetism.getX();
                    this.yPreviousPoint = pointWithAngleMagnetism.getY();
                }
                if (this.__parent.feedbackDisplayed){
                    this.__parent.getView().setAlignmentFeedback(Room, null, this.xPreviousPoint, this.yPreviousPoint, point.isMagnetized());
                }
            } else {
                this.xPreviousPoint = this.__parent.getXLastMousePress();
                this.yPreviousPoint = this.__parent.getYLastMousePress();
                if (this.__parent.feedbackDisplayed){
                    this.__parent.getView().setAlignmentFeedback(Room, null, this.xPreviousPoint, this.yPreviousPoint, false);
                }
            }
            this.__parent.deselectAll();
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            let xEnd: number = x;
            let yEnd: number = y;
            let magnetizedPoint: boolean = false;
            if (this.alignmentActivated){
                const pointWithAngleMagnetism: PlanController.PointWithAngleMagnetism = new PlanController.PointWithAngleMagnetism(this.xPreviousPoint, this.yPreviousPoint, x, y, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), planView.getPixelLength());
                xEnd = pointWithAngleMagnetism.getX();
                yEnd = pointWithAngleMagnetism.getY();
            } else if (this.magnetismEnabled){
                const point: PlanController.PointMagnetizedToClosestWallOrRoomPoint = this.newRoom != null ? new PlanController.PointMagnetizedToClosestWallOrRoomPoint(this.__parent, this.newRoom, this.newRoom.getPointCount() - 1, x, y) : new PlanController.PointMagnetizedToClosestWallOrRoomPoint(this.__parent, x, y);
                magnetizedPoint = point.isMagnetized();
                if (magnetizedPoint){
                    xEnd = point.getX();
                    yEnd = point.getY();
                } else {
                    const editedPointIndex: number = this.newRoom != null ? this.newRoom.getPointCount() - 1 : -1;
                    const pointWithAngleMagnetism: PlanController.RoomPointWithAngleMagnetism = new PlanController.RoomPointWithAngleMagnetism(this.__parent, this.newRoom, editedPointIndex, this.xPreviousPoint, this.yPreviousPoint, x, y);
                    xEnd = pointWithAngleMagnetism.getX();
                    yEnd = pointWithAngleMagnetism.getY();
                }
            }
            if (this.newRoom == null){
                this.newRoom = this.createAndSelectRoom(this.xPreviousPoint, this.yPreviousPoint, xEnd, yEnd);
            } else if (this.newPoint != null){
                const points: number[][] = this.newRoom.getPoints();
                this.xPreviousPoint = points[points.length - 1][0];
                this.yPreviousPoint = points[points.length - 1][1];
                this.newRoom.addPoint(xEnd, yEnd);
                this.newPoint = null;
            } else {
                this.newRoom.setPoint(xEnd, yEnd, this.newRoom.getPointCount() - 1);
            }
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.newRoom, this.newRoom.getPointCount() - 1), x, y);
                planView.setAlignmentFeedback(Room, this.newRoom, xEnd, yEnd, magnetizedPoint);
                this.showRoomAngleFeedback(this.newRoom, this.newRoom.getPointCount() - 1);
                planView.setDimensionLinesFeedback(this.getTriangulationDimensionLines(this.newRoom, this.newRoom.getPointCount() - 1));
            }
            planView.makePointVisible(x, y);
        }

        /**
         * Returns a new room instance with one side between (<code>xStart</code>,
         * <code>yStart</code>) and (<code>xEnd</code>, <code>yEnd</code>) points.
         * The new room is added to home and selected
         * @param {number} xStart
         * @param {number} yStart
         * @param {number} xEnd
         * @param {number} yEnd
         * @return {Room}
         * @private
         */
        createAndSelectRoom(xStart: number, yStart: number, xEnd: number, yEnd: number): Room {
            const newRoom: Room = this.__parent.createRoom([[xStart, yStart], [xEnd, yEnd]]);
            const insideWallsArea: java.awt.geom.Area = this.__parent.getInsideWallsArea();
            newRoom.setCeilingVisible(insideWallsArea.contains(xStart, yStart));
            this.__parent.selectItem(newRoom);
            return newRoom;
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         * @param {number} clickCount
         * @param {boolean} shiftDown
         * @param {boolean} duplicationActivated
         */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
            if (clickCount === 2){
                if (this.newRoom == null){
                    const roomPoints: number[][] = this.__parent.computeRoomPointsAt(x, y);
                    if (roomPoints != null){
                        this.newRoom = this.__parent.createRoom(roomPoints);
                        this.__parent.selectItem(this.newRoom);
                    }
                }
                this.validateDrawnRoom();
            } else {
                this.endRoomSide();
            }
        }

        validateDrawnRoom() {
            if (this.newRoom != null){
                const points: number[][] = this.newRoom.getPoints();
                if (points.length < 3){
                    this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deleteRoom(this.newRoom);
                } else {
                    this.__parent.postCreateRooms(/* asList */[this.newRoom].slice(0), this.oldSelection, this.oldBasePlanLocked, this.oldAllLevelsSelection);
                }
            }
            if (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH){
                this.__parent.setState(this.__parent.getSelectionState());
            } else {
                this.__parent.setState(this.__parent.getRoomCreationState());
            }
        }

        endRoomSide() {
            if (this.newRoom != null && this.getRoomSideLength(this.newRoom, this.newRoom.getPointCount() - 1) > 0){
                this.newPoint = [0, 0];
                if (this.newRoom.isCeilingVisible()){
                    const roomPoints: number[][] = this.newRoom.getPoints();
                    const lastPoint: number[] = roomPoints[roomPoints.length - 1];
                    if (!this.__parent.getInsideWallsArea().contains(lastPoint[0], lastPoint[1])){
                        this.newRoom.setCeilingVisible(false);
                    }
                }
            }
        }

        /**
         * 
         * @param {boolean} editionActivated
         */
        public setEditionActivated(editionActivated: boolean) {
            const planView: PlanView = this.__parent.getView();
            if (editionActivated){
                planView.deleteFeedback();
                if (this.newRoom == null){
                    planView.setToolTipEditedProperties(["X", "Y"], [this.xPreviousPoint, this.yPreviousPoint], this.xPreviousPoint, this.yPreviousPoint);
                } else {
                    if (this.newPoint != null){
                        this.createNextSide();
                    }
                    const points: number[][] = this.newRoom.getPoints();
                    if (points.length > 2){
                        planView.setToolTipEditedProperties(["LENGTH", "DIAGONAL", "ANGLE"], [this.getRoomSideLength(this.newRoom, points.length - 1), this.getRoomDiagonalLength(this.newRoom, points.length - 1), this.getRoomSideAngle(this.newRoom, points.length - 1)], points[points.length - 1][0], points[points.length - 1][1]);
                    } else {
                        planView.setToolTipEditedProperties(["LENGTH", "ANGLE"], [this.getRoomSideLength(this.newRoom, points.length - 1), this.getRoomSideAngle(this.newRoom, points.length - 1)], points[points.length - 1][0], points[points.length - 1][1]);
                    }
                }
                this.showRoomFeedback();
            } else {
                if (this.newRoom == null){
                    const lengthUnit: any = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit();
                    // Java's float length (PlanController.java:14241-14243, defect 530); the sum takes no round: createRoom's Room rounds its points (V4-T3-F2)
                    const defaultLength: number = lengthUnit.isMetric() ? 300 : Math.fround(LengthUnit.footToCentimeter(10));
                    this.newRoom = this.createAndSelectRoom(this.xPreviousPoint, this.yPreviousPoint, this.xPreviousPoint + defaultLength, this.yPreviousPoint);
                    planView.deleteFeedback();
                    this.setEditionActivated(true);
                } else if (/* currentTimeMillis */Date.now() - this.lastPointCreationTime < 300){
                    this.escape();
                } else {
                    this.endRoomSide();
                    const points: number[][] = this.newRoom.getPoints();
                    if (points.length > 2 && this.newRoom.getPointIndexAt(points[points.length - 1][0], points[points.length - 1][1], 0.001) === 0){
                        this.newRoom.removePoint(this.newRoom.getPointCount() - 1);
                        this.validateDrawnRoom();
                        return;
                    }
                    this.createNextSide();
                    planView.deleteToolTipFeedback();
                    this.setEditionActivated(true);
                }
            }
        }

        createNextSide() {
            const points: number[][] = this.newRoom.getPoints();
            this.xPreviousPoint = points[points.length - 1][0];
            this.yPreviousPoint = points[points.length - 1][1];
            // Java's float differences (PlanController.java:14261-14262, defect 530)
            let previousSideAngle: number = Math.PI - Math.atan2(Math.fround(points[points.length - 2][1] - points[points.length - 1][1]), Math.fround(points[points.length - 2][0] - points[points.length - 1][0]));
            previousSideAngle -= Math.PI / 2;
            const previousSideLength: number = this.getRoomSideLength(this.newRoom, points.length - 1);
            this.newRoom.addPoint(<number>(this.xPreviousPoint + previousSideLength * Math.cos(previousSideAngle)), <number>(this.yPreviousPoint - previousSideLength * Math.sin(previousSideAngle)));
            this.newPoint = null;
            this.lastPointCreationTime = /* currentTimeMillis */Date.now();
        }

        /**
         * 
         * @param {string} editableProperty
         * @param {Object} value
         */
        public updateEditableProperty(editableProperty: any, value: any) {
            if (this.newRoom == null){
                // Java's float maximum length, floatValue, minimum, differences, products and quotient (PlanController.java:14280-14376, defect 530); the new points take no round: setPoint rounds
                const maximumLength: number = Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumLength());
                switch((editableProperty)) {
                case "X":
                    this.xPreviousPoint = value != null ? Math.fround(<number>value) : 0;
                    this.xPreviousPoint = Math.max(-maximumLength, Math.min(this.xPreviousPoint, maximumLength));
                    break;
                case "Y":
                    this.yPreviousPoint = value != null ? Math.fround(<number>value) : 0;
                    this.yPreviousPoint = Math.max(-maximumLength, Math.min(this.yPreviousPoint, maximumLength));
                    break;
                }
            } else {
                const planView: PlanView = this.__parent.getView();
                const roomPoints: number[][] = this.newRoom.getPoints();
                const previousPoint: number[] = roomPoints[roomPoints.length - 2];
                const point: number[] = roomPoints[roomPoints.length - 1];
                switch((editableProperty)) {
                case "LENGTH":
                    let sideLength: number = value != null ? Math.fround(<number>value) : 0;
                    sideLength = Math.max(Math.fround(0.001), Math.min(sideLength, Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumLength())));
                    let sideAngle: number = Math.PI - Math.atan2(Math.fround(previousPoint[1] - point[1]), Math.fround(previousPoint[0] - point[0]));
                    let newX: number = previousPoint[0] + sideLength * Math.cos(sideAngle);
                    let newY: number = previousPoint[1] - sideLength * Math.sin(sideAngle);
                    this.newRoom.setPoint(newX, newY, roomPoints.length - 1);
                    if (roomPoints.length > 2){
                        planView.setToolTipEditedPropertyValue("DIAGONAL", this.getRoomDiagonalLength(this.newRoom, roomPoints.length - 1));
                    }
                    break;
                case "DIAGONAL":
                    const diagonalLength: number = value != null ? Math.fround(<number>value) : 0;
                    sideLength = this.getRoomSideLength(this.newRoom, roomPoints.length - 1);
                    const previousSideLength: number = this.getRoomSideLength(this.newRoom, roomPoints.length - 2);
                    if (diagonalLength >= sideLength && diagonalLength <= sideLength + previousSideLength){
                        const cosAngle: number = Math.fround(Math.fround(Math.fround(Math.fround(sideLength * sideLength) + Math.fround(previousSideLength * previousSideLength)) - Math.fround(diagonalLength * diagonalLength)) / Math.fround(2 * sideLength * previousSideLength));
                        sideAngle = /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(this.getRoomSideAngle(this.newRoom, roomPoints.length - 1)) * Math.acos(cosAngle);
                        sideAngle -= Math.atan2(Math.fround(roomPoints[roomPoints.length - 3][1] - previousPoint[1]), Math.fround(roomPoints[roomPoints.length - 3][0] - previousPoint[0]));
                        newX = previousPoint[0] + sideLength * Math.cos(sideAngle);
                        newY = previousPoint[1] - sideLength * Math.sin(sideAngle);
                        this.newRoom.setPoint(newX, newY, roomPoints.length - 1);
                        planView.setToolTipEditedPropertyValue("ANGLE", this.getRoomSideAngle(this.newRoom, roomPoints.length - 1));
                    }
                    break;
                case "ANGLE":
                    sideAngle = /* toRadians */(x => x * Math.PI / 180)(value != null ? Math.fround(<number>value) : 0);
                    if (roomPoints.length > 2){
                        sideAngle -= Math.atan2(Math.fround(roomPoints[roomPoints.length - 3][1] - previousPoint[1]), Math.fround(roomPoints[roomPoints.length - 3][0] - previousPoint[0]));
                    }
                    sideLength = this.getRoomSideLength(this.newRoom, roomPoints.length - 1);
                    newX = previousPoint[0] + sideLength * Math.cos(sideAngle);
                    newY = previousPoint[1] - sideLength * Math.sin(sideAngle);
                    this.newRoom.setPoint(newX, newY, roomPoints.length - 1);
                    if (roomPoints.length > 2){
                        planView.setToolTipEditedPropertyValue("DIAGONAL", this.getRoomDiagonalLength(this.newRoom, roomPoints.length - 1));
                    }
                    break;
                default:
                    return;
                }
            }
            this.showRoomFeedback();
        }

        showRoomFeedback() {
            const planView: PlanView = this.__parent.getView();
            if (this.newRoom == null){
                if (this.__parent.feedbackDisplayed){
                    planView.setAlignmentFeedback(Room, null, this.xPreviousPoint, this.yPreviousPoint, true);
                }
                planView.makePointVisible(this.xPreviousPoint, this.yPreviousPoint);
            } else {
                const roomPoints: number[][] = this.newRoom.getPoints();
                const editedPoint: number[] = roomPoints[roomPoints.length - 1];
                if (this.__parent.feedbackDisplayed){
                    planView.setAlignmentFeedback(Room, this.newRoom, editedPoint[0], editedPoint[1], false);
                    this.showRoomAngleFeedback(this.newRoom, roomPoints.length - 1);
                    planView.setDimensionLinesFeedback(this.getTriangulationDimensionLines(this.newRoom, roomPoints.length - 1));
                }
                const previousPoint: number[] = roomPoints[roomPoints.length - 2];
                planView.makePointVisible(previousPoint[0], previousPoint[1]);
                planView.makePointVisible(editedPoint[0], editedPoint[1]);
            }
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            if (this.newRoom != null){
                this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
            }
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            if (this.newRoom != null && this.newPoint == null){
                this.newRoom.removePoint(this.newRoom.getPointCount() - 1);
            }
            this.validateDrawnRoom();
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().deleteFeedback();
            this.newRoom = null;
            this.newPoint = null;
            this.oldSelection = null;
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            if (this.xPreviousPoint === undefined) { this.xPreviousPoint = 0; }
            if (this.yPreviousPoint === undefined) { this.yPreviousPoint = 0; }
            if (this.newRoom === undefined) { this.newRoom = null; }
            if (this.newPoint === undefined) { this.newPoint = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldAllLevelsSelection === undefined) { this.oldAllLevelsSelection = false; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
            if (this.lastPointCreationTime === undefined) { this.lastPointCreationTime = 0; }
        }
    }
    RoomDrawingState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomDrawingState";


    /**
     * Room resize state. This state manages room resizing.
     * @extends PlanController.AbstractRoomState
     * @class
     */
    export class RoomResizeState extends PlanController.AbstractRoomState {
        public __parent: any;
        selectedRoom: Room;

        roomPointIndex: number;

        oldX: number;

        oldY: number;

        deltaXToResizePoint: number;

        deltaYToResizePoint: number;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            super.enter();
            this.selectedRoom = <Room><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            const margin: number = this.__parent.getIndicatorMargin();
            this.roomPointIndex = this.selectedRoom.getPointIndexAt(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress(), margin);
            const roomPoints: number[][] = this.selectedRoom.getPoints();
            this.oldX = roomPoints[this.roomPointIndex][0];
            this.oldY = roomPoints[this.roomPointIndex][1];
            // Java's float differences (PlanController.java:14455-14456, defect 531)
            this.deltaXToResizePoint = Math.fround(this.__parent.getXLastMousePress() - this.oldX);
            this.deltaYToResizePoint = Math.fround(this.__parent.getYLastMousePress() - this.oldY);
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.toggleMagnetism(this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.selectedRoom, this.roomPointIndex), this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
                this.showRoomAngleFeedback(this.selectedRoom, this.roomPointIndex);
                planView.setDimensionLinesFeedback(this.getTriangulationDimensionLines(this.selectedRoom, this.roomPointIndex));
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            // Java's float differences, handed to the magnetism as floats (PlanController.java:14478-14479, defect 531)
            let newX: number = Math.fround(x - this.deltaXToResizePoint);
            let newY: number = Math.fround(y - this.deltaYToResizePoint);
            const roomPoints: number[][] = this.selectedRoom.getPoints();
            const previousPointIndex: number = this.roomPointIndex === 0 ? roomPoints.length - 1 : this.roomPointIndex - 1;
            const xPreviousPoint: number = roomPoints[previousPointIndex][0];
            const yPreviousPoint: number = roomPoints[previousPointIndex][1];
            let magnetizedPoint: boolean = false;
            if (this.alignmentActivated){
                const pointWithAngleMagnetism: PlanController.PointWithAngleMagnetism = new PlanController.PointWithAngleMagnetism(xPreviousPoint, yPreviousPoint, newX, newY, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), planView.getPixelLength());
                newX = pointWithAngleMagnetism.getX();
                newY = pointWithAngleMagnetism.getY();
            } else if (this.magnetismEnabled){
                const point: PlanController.PointMagnetizedToClosestWallOrRoomPoint = new PlanController.PointMagnetizedToClosestWallOrRoomPoint(this.__parent, this.selectedRoom, this.roomPointIndex, newX, newY);
                magnetizedPoint = point.isMagnetized();
                if (magnetizedPoint){
                    newX = point.getX();
                    newY = point.getY();
                } else {
                    const pointWithAngleMagnetism: PlanController.RoomPointWithAngleMagnetism = new PlanController.RoomPointWithAngleMagnetism(this.__parent, this.selectedRoom, this.roomPointIndex, xPreviousPoint, yPreviousPoint, newX, newY);
                    newX = pointWithAngleMagnetism.getX();
                    newY = pointWithAngleMagnetism.getY();
                }
            }
            PlanController.moveRoomPoint(this.selectedRoom, newX, newY, this.roomPointIndex);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.selectedRoom, this.roomPointIndex), x, y);
                planView.setAlignmentFeedback(Room, this.selectedRoom, newX, newY, magnetizedPoint);
                this.showRoomAngleFeedback(this.selectedRoom, this.roomPointIndex);
                planView.setDimensionLinesFeedback(this.getTriangulationDimensionLines(this.selectedRoom, this.roomPointIndex));
            }
            planView.makePointVisible(x, y);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postRoomResize(this.selectedRoom, this.oldX, this.oldY, this.roomPointIndex);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            PlanController.moveRoomPoint(this.selectedRoom, this.oldX, this.oldY, this.roomPointIndex);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedRoom = null;
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            if (this.selectedRoom === undefined) { this.selectedRoom = null; }
            if (this.roomPointIndex === undefined) { this.roomPointIndex = 0; }
            if (this.oldX === undefined) { this.oldX = 0; }
            if (this.oldY === undefined) { this.oldY = 0; }
            if (this.deltaXToResizePoint === undefined) { this.deltaXToResizePoint = 0; }
            if (this.deltaYToResizePoint === undefined) { this.deltaYToResizePoint = 0; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
        }
    }
    RoomResizeState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.RoomResizeState";


    /**
     * Polyline drawing state. This state manages polyline creation at mouse press.
     * @extends PlanController.AbstractPolylineState
     * @class
     */
    export class PolylineDrawingState extends PlanController.AbstractPolylineState {
        public __parent: any;
        xPreviousPoint: number;

        yPreviousPoint: number;

        newPolyline: Polyline;

        newPoint: number[];

        oldSelection: Array<Selectable>;

        oldBasePlanLocked: boolean;

        oldAllLevelsSelection: boolean;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        curvedPolyline: boolean;

        lastPointCreationTime: number;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.POLYLINE_CREATION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @param {PlanController.Mode} mode
         */
        public setMode(mode: PlanController.Mode) {
            this.escape();
            if (mode === PlanController.Mode.SELECTION_$LI$()){
                this.__parent.setState(this.__parent.getSelectionState());
            } else if (mode === PlanController.Mode.PANNING_$LI$()){
                this.__parent.setState(this.__parent.getPanningState());
            } else if (mode === PlanController.Mode.WALL_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getWallCreationState());
            } else if (mode === PlanController.Mode.ROOM_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getRoomCreationState());
            } else if (mode === PlanController.Mode.DIMENSION_LINE_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getDimensionLineCreationState());
            } else if (mode === PlanController.Mode.LABEL_CREATION_$LI$()){
                this.__parent.setState(this.__parent.getLabelCreationState());
            }
        }

        /**
         * 
         */
        public enter() {
            super.enter();
            this.oldSelection = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems();
            this.oldBasePlanLocked = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isBasePlanLocked();
            this.oldAllLevelsSelection = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection();
            this.newPolyline = null;
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.toggleMagnetism(this.__parent.wasMagnetismToggledLastMousePress());
            this.xPreviousPoint = this.__parent.getXLastMousePress();
            this.yPreviousPoint = this.__parent.getYLastMousePress();
            this.setDuplicationActivated(this.__parent.wasDuplicationActivatedLastMousePress());
            this.__parent.deselectAll();
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            let xEnd: number = x;
            let yEnd: number = y;
            if (this.alignmentActivated || this.magnetismEnabled){
                const pointWithAngleMagnetism: PlanController.PointWithAngleMagnetism = new PlanController.PointWithAngleMagnetism(this.xPreviousPoint, this.yPreviousPoint, x, y, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), planView.getPixelLength());
                xEnd = pointWithAngleMagnetism.getX();
                yEnd = pointWithAngleMagnetism.getY();
            }
            if (this.newPolyline == null){
                this.newPolyline = this.createAndSelectPolyline(this.xPreviousPoint, this.yPreviousPoint, xEnd, yEnd);
            } else if (this.newPoint != null){
                const points: number[][] = this.newPolyline.getPoints();
                this.xPreviousPoint = points[points.length - 1][0];
                this.yPreviousPoint = points[points.length - 1][1];
                this.newPolyline.addPoint(xEnd, yEnd);
                this.newPoint[0] = xEnd;
                this.newPoint[1] = yEnd;
                this.newPoint = null;
            } else {
                this.newPolyline.setPoint(xEnd, yEnd, this.newPolyline.getPointCount() - 1);
            }
            if (this.__parent.feedbackDisplayed){
                planView.setAlignmentFeedback(Polyline, null, x, y, false);
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.newPolyline, this.newPolyline.getPointCount() - 1), x, y);
                if (this.newPolyline.getJoinStyle() !== Polyline.JoinStyle.CURVED){
                    this.showPolylineAngleFeedback(this.newPolyline, this.newPolyline.getPointCount() - 1);
                }
            }
            planView.makePointVisible(x, y);
        }

        /**
         * Returns a new polyline instance with one segment between (<code>xStart</code>,
         * <code>yStart</code>) and (<code>xEnd</code>, <code>yEnd</code>) points.
         * The new polyline is added to home and selected
         * @param {number} xStart
         * @param {number} yStart
         * @param {number} xEnd
         * @param {number} yEnd
         * @return {Polyline}
         * @private
         */
        createAndSelectPolyline(xStart: number, yStart: number, xEnd: number, yEnd: number): Polyline {
            const newPolyline: Polyline = this.__parent.createPolyline([[xStart, yStart], [xEnd, yEnd]]);
            if (this.curvedPolyline){
                newPolyline.setJoinStyle(Polyline.JoinStyle.CURVED);
            }
            this.__parent.selectItems(/* asList */[newPolyline].slice(0));
            return newPolyline;
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         * @param {number} clickCount
         * @param {boolean} shiftDown
         * @param {boolean} duplicationActivated
         */
        public pressMouse(x: number, y: number, clickCount: number, shiftDown: boolean, duplicationActivated: boolean) {
            if (clickCount === 2){
                if (this.newPolyline != null){
                    const pointIndex: number = this.newPolyline.getPointIndexAt(x, y, this.__parent.getSelectionMargin());
                    if (pointIndex === 0){
                        this.newPolyline.removePoint(this.newPolyline.getPointCount() - 1);
                        this.newPolyline.setClosedPath(true);
                    }
                    this.validateDrawnPolyline();
                } else {
                    if (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH){
                        this.__parent.setState(this.__parent.getSelectionState());
                    } else {
                        this.__parent.setState(this.__parent.getPolylineCreationState());
                    }
                }
            } else {
                this.endPolylineSegment();
            }
        }

        validateDrawnPolyline() {
            if (this.newPolyline != null){
                const points: number[][] = this.newPolyline.getPoints();
                if (points.length < 2){
                    this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.deletePolyline(this.newPolyline);
                } else {
                    this.__parent.postCreatePolylines(/* asList */[this.newPolyline].slice(0), this.oldSelection, this.oldBasePlanLocked, this.oldAllLevelsSelection);
                }
            }
            if (this.__parent.getPointerTypeLastMousePress() === View.PointerType.TOUCH){
                this.__parent.setState(this.__parent.getSelectionState());
            } else {
                this.__parent.setState(this.__parent.getPolylineCreationState());
            }
        }

        endPolylineSegment() {
            if (this.newPolyline != null && this.getPolylineSegmentLength(this.newPolyline, this.newPolyline.getPointCount() - 1) > 0){
                this.newPoint = [0, 0];
                if (this.newPolyline.getPointCount() <= 2 && this.curvedPolyline && this.newPolyline.getJoinStyle() !== Polyline.JoinStyle.CURVED){
                    this.newPolyline.setJoinStyle(Polyline.JoinStyle.CURVED);
                }
            }
        }

        /**
         * 
         * @param {boolean} editionActivated
         */
        public setEditionActivated(editionActivated: boolean) {
            const planView: PlanView = this.__parent.getView();
            if (editionActivated){
                planView.deleteFeedback();
                if (this.newPolyline == null){
                    planView.setToolTipEditedProperties(["X", "Y"], [this.xPreviousPoint, this.yPreviousPoint], this.xPreviousPoint, this.yPreviousPoint);
                } else {
                    if (this.newPoint != null){
                        this.createNextSegment();
                    }
                    const points: number[][] = this.newPolyline.getPoints();
                    planView.setToolTipEditedProperties(["LENGTH", "ANGLE"], [this.getPolylineSegmentLength(this.newPolyline, points.length - 1), this.getPolylineSegmentAngle(this.newPolyline, points.length - 1)], points[points.length - 1][0], points[points.length - 1][1]);
                }
                this.showPolylineFeedback();
            } else {
                if (this.newPolyline == null){
                    const lengthUnit: any = this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit();
                    // Java's float length (PlanController.java:15225-15227, defect 539); the sum takes no round: the Polyline rounds its points (V4-T3-F2)
                    const defaultLength: number = lengthUnit.isMetric() ? 300 : Math.fround(LengthUnit.footToCentimeter(10));
                    this.newPolyline = this.createAndSelectPolyline(this.xPreviousPoint, this.yPreviousPoint, this.xPreviousPoint + defaultLength, this.yPreviousPoint);
                    planView.deleteFeedback();
                    this.setEditionActivated(true);
                } else if (/* currentTimeMillis */Date.now() - this.lastPointCreationTime < 300){
                    this.escape();
                } else {
                    this.endPolylineSegment();
                    const points: number[][] = this.newPolyline.getPoints();
                    if (points.length > 2 && this.newPolyline.getPointIndexAt(points[points.length - 1][0], points[points.length - 1][1], 0.001) === 0){
                        this.newPolyline.removePoint(this.newPolyline.getPointCount() - 1);
                        this.newPolyline.setClosedPath(true);
                        this.validateDrawnPolyline();
                        return;
                    }
                    this.createNextSegment();
                    planView.deleteToolTipFeedback();
                    this.setEditionActivated(true);
                }
            }
        }

        createNextSegment() {
            const points: number[][] = this.newPolyline.getPoints();
            this.xPreviousPoint = points[points.length - 1][0];
            this.yPreviousPoint = points[points.length - 1][1];
            // Java's float differences (PlanController.java:15247-15248, defect 539)
            let previousSegmentAngle: number = Math.PI - Math.atan2(Math.fround(points[points.length - 2][1] - points[points.length - 1][1]), Math.fround(points[points.length - 2][0] - points[points.length - 1][0]));
            previousSegmentAngle -= Math.PI / 2;
            const previousSegmentLength: number = this.getPolylineSegmentLength(this.newPolyline, points.length - 1);
            this.newPolyline.addPoint(<number>(this.xPreviousPoint + previousSegmentLength * Math.cos(previousSegmentAngle)), <number>(this.yPreviousPoint - previousSegmentLength * Math.sin(previousSegmentAngle)));
            this.newPoint = null;
            this.lastPointCreationTime = /* currentTimeMillis */Date.now();
        }

        /**
         * 
         * @param {string} editableProperty
         * @param {Object} value
         */
        public updateEditableProperty(editableProperty: any, value: any) {
            if (this.newPolyline == null){
                switch((editableProperty)) {
                case "X":
                    // Java's floatValue, minimum, differences and products (PlanController.java:15262-15305, defect 539); the new points take no round: setPoint rounds
                    this.xPreviousPoint = value != null ? Math.fround(<number>value) : 0;
                    this.xPreviousPoint = Math.max(-100000.0, Math.min(this.xPreviousPoint, 100000.0));
                    break;
                case "Y":
                    this.yPreviousPoint = value != null ? Math.fround(<number>value) : 0;
                    this.yPreviousPoint = Math.max(-100000.0, Math.min(this.yPreviousPoint, 100000.0));
                    break;
                }
            } else {
                const points: number[][] = this.newPolyline.getPoints();
                const previousPoint: number[] = points[points.length - 2];
                const point: number[] = points[points.length - 1];
                let newX: number;
                let newY: number;
                switch((editableProperty)) {
                case "LENGTH":
                    let length: number = value != null ? Math.fround(<number>value) : 0;
                    length = Math.max(Math.fround(0.001), Math.min(length, Math.fround(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit().getMaximumLength())));
                    let segmentAngle: number = Math.PI - Math.atan2(Math.fround(previousPoint[1] - point[1]), Math.fround(previousPoint[0] - point[0]));
                    newX = previousPoint[0] + length * Math.cos(segmentAngle);
                    newY = previousPoint[1] - length * Math.sin(segmentAngle);
                    break;
                case "ANGLE":
                    segmentAngle = /* toRadians */(x => x * Math.PI / 180)(value != null ? Math.fround(<number>value) : 0);
                    if (points.length > 2){
                        segmentAngle -= Math.atan2(Math.fround(points[points.length - 3][1] - previousPoint[1]), Math.fround(points[points.length - 3][0] - previousPoint[0]));
                    }
                    const segmentLength: number = this.getPolylineSegmentLength(this.newPolyline, points.length - 1);
                    newX = previousPoint[0] + segmentLength * Math.cos(segmentAngle);
                    newY = previousPoint[1] - segmentLength * Math.sin(segmentAngle);
                    break;
                default:
                    return;
                }
                this.newPolyline.setPoint(newX, newY, points.length - 1);
            }
            this.showPolylineFeedback();
        }

        showPolylineFeedback() {
            const planView: PlanView = this.__parent.getView();
            if (this.newPolyline == null){
                if (this.__parent.feedbackDisplayed){
                    planView.setAlignmentFeedback(Polyline, null, this.xPreviousPoint, this.yPreviousPoint, true);
                }
                planView.makePointVisible(this.xPreviousPoint, this.yPreviousPoint);
            } else {
                const points: number[][] = this.newPolyline.getPoints();
                const previousPoint: number[] = points[points.length - 2];
                const editedPoint: number[] = points[points.length - 1];
                if (this.__parent.feedbackDisplayed){
                    if (this.newPolyline.getJoinStyle() !== Polyline.JoinStyle.CURVED){
                        this.showPolylineAngleFeedback(this.newPolyline, points.length - 1);
                    }
                    planView.setAlignmentFeedback(Polyline, null, editedPoint[0], editedPoint[1], false);
                }
                planView.makePointVisible(previousPoint[0], previousPoint[1]);
                planView.makePointVisible(editedPoint[0], editedPoint[1]);
            }
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            if (this.newPolyline != null){
                this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
            }
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} duplicationActivated
         */
        public setDuplicationActivated(duplicationActivated: boolean) {
            this.curvedPolyline = duplicationActivated;
        }

        /**
         * 
         */
        public escape() {
            if (this.newPolyline != null && this.newPoint == null){
                this.newPolyline.removePoint(this.newPolyline.getPointCount() - 1);
            }
            this.validateDrawnPolyline();
        }

        /**
         * 
         */
        public exit() {
            this.__parent.getView().deleteFeedback();
            this.newPolyline = null;
            this.newPoint = null;
            this.oldSelection = null;
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            if (this.xPreviousPoint === undefined) { this.xPreviousPoint = 0; }
            if (this.yPreviousPoint === undefined) { this.yPreviousPoint = 0; }
            if (this.newPolyline === undefined) { this.newPolyline = null; }
            if (this.newPoint === undefined) { this.newPoint = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldAllLevelsSelection === undefined) { this.oldAllLevelsSelection = false; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
            if (this.curvedPolyline === undefined) { this.curvedPolyline = false; }
            if (this.lastPointCreationTime === undefined) { this.lastPointCreationTime = 0; }
        }
    }
    PolylineDrawingState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PolylineDrawingState";


    /**
     * Polyline resize state. This state manages polyline resizing.
     * @extends PlanController.AbstractPolylineState
     * @class
     */
    export class PolylineResizeState extends PlanController.AbstractPolylineState {
        public __parent: any;
        polylines: Array<Polyline>;

        selectedPolyline: Polyline;

        polylinePointIndex: number;

        oldX: number;

        oldY: number;

        deltaXToResizePoint: number;

        deltaYToResizePoint: number;

        magnetismEnabled: boolean;

        alignmentActivated: boolean;

        /**
         * 
         * @return {PlanController.Mode}
         */
        public getMode(): PlanController.Mode {
            return PlanController.Mode.SELECTION_$LI$();
        }

        /**
         * 
         * @return {boolean}
         */
        public isModificationState(): boolean {
            return true;
        }

        /**
         * 
         * @return {boolean}
         */
        public isBasePlanModificationState(): boolean {
            return true;
        }

        /**
         * 
         */
        public enter() {
            super.enter();
            this.selectedPolyline = <Polyline><any>/* get */this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems()[0];
            this.polylines = <any>(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getPolylines().slice(0));
            /* remove */(a => { let index = a.indexOf(this.selectedPolyline); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(this.polylines);
            const margin: number = this.__parent.getIndicatorMargin();
            this.polylinePointIndex = this.selectedPolyline.getPointIndexAt(this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress(), margin);
            const polylinePoints: number[][] = this.selectedPolyline.getPoints();
            this.oldX = polylinePoints[this.polylinePointIndex][0];
            this.oldY = polylinePoints[this.polylinePointIndex][1];
            // Java's float differences (PlanController.java:15432-15433, defect 540)
            this.deltaXToResizePoint = Math.fround(this.__parent.getXLastMousePress() - this.oldX);
            this.deltaYToResizePoint = Math.fround(this.__parent.getYLastMousePress() - this.oldY);
            this.alignmentActivated = this.__parent.wasAlignmentActivatedLastMousePress();
            this.toggleMagnetism(this.__parent.wasMagnetismToggledLastMousePress());
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(true);
            const toolTipFeedbackText: string = this.getToolTipFeedbackText(this.selectedPolyline, this.polylinePointIndex);
            if (this.__parent.feedbackDisplayed && toolTipFeedbackText != null){
                planView.setToolTipFeedback(toolTipFeedbackText, this.__parent.getXLastMousePress(), this.__parent.getYLastMousePress());
                if (this.selectedPolyline.getJoinStyle() !== Polyline.JoinStyle.CURVED){
                    this.showPolylineAngleFeedback(this.selectedPolyline, this.polylinePointIndex);
                }
            }
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public moveMouse(x: number, y: number) {
            const planView: PlanView = this.__parent.getView();
            let newX: number = x - this.deltaXToResizePoint;
            let newY: number = y - this.deltaYToResizePoint;
            if (this.alignmentActivated || this.magnetismEnabled){
                const polylinePoints: number[][] = this.selectedPolyline.getPoints();
                const previousPointIndex: number = this.polylinePointIndex === 0 ? (this.selectedPolyline.isClosedPath() ? polylinePoints.length - 1 : 1) : this.polylinePointIndex - 1;
                const xPreviousPoint: number = polylinePoints[previousPointIndex][0];
                const yPreviousPoint: number = polylinePoints[previousPointIndex][1];
                const pointWithAngleMagnetism: PlanController.PointWithAngleMagnetism = new PlanController.PointWithAngleMagnetism(xPreviousPoint, yPreviousPoint, newX, newY, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.getLengthUnit(), planView.getPixelLength());
                newX = pointWithAngleMagnetism.getX();
                newY = pointWithAngleMagnetism.getY();
            }
            this.selectedPolyline.setPoint(newX, newY, this.polylinePointIndex);
            if (this.__parent.feedbackDisplayed){
                planView.setToolTipFeedback(this.getToolTipFeedbackText(this.selectedPolyline, this.polylinePointIndex), x, y);
                if (this.selectedPolyline.getJoinStyle() !== Polyline.JoinStyle.CURVED){
                    this.showPolylineAngleFeedback(this.selectedPolyline, this.polylinePointIndex);
                }
            }
            planView.makePointVisible(x, y);
        }

        /**
         * 
         * @param {number} x
         * @param {number} y
         */
        public releaseMouse(x: number, y: number) {
            this.__parent.postPolylineResize(this.selectedPolyline, this.oldX, this.oldY, this.polylinePointIndex);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         * @param {boolean} magnetismToggled
         */
        public toggleMagnetism(magnetismToggled: boolean) {
            this.magnetismEnabled = (this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_preferences.isMagnetismEnabled()) !== (magnetismToggled);
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         * @param {boolean} alignmentActivated
         */
        public setAlignmentActivated(alignmentActivated: boolean) {
            this.alignmentActivated = alignmentActivated;
            this.moveMouse(this.__parent.getXLastMouseMove(), this.__parent.getYLastMouseMove());
        }

        /**
         * 
         */
        public escape() {
            this.selectedPolyline.setPoint(this.oldX, this.oldY, this.polylinePointIndex);
            this.__parent.setState(this.__parent.getSelectionState());
        }

        /**
         * 
         */
        public exit() {
            const planView: PlanView = this.__parent.getView();
            planView.setResizeIndicatorVisible(false);
            planView.deleteFeedback();
            this.selectedPolyline = null;
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            if (this.polylines === undefined) { this.polylines = null; }
            if (this.selectedPolyline === undefined) { this.selectedPolyline = null; }
            if (this.polylinePointIndex === undefined) { this.polylinePointIndex = 0; }
            if (this.oldX === undefined) { this.oldX = 0; }
            if (this.oldY === undefined) { this.oldY = 0; }
            if (this.deltaXToResizePoint === undefined) { this.deltaXToResizePoint = 0; }
            if (this.deltaYToResizePoint === undefined) { this.deltaYToResizePoint = 0; }
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; }
            if (this.alignmentActivated === undefined) { this.alignmentActivated = false; }
        }
    }
    PolylineResizeState["__class"] = "com.eteks.sweethome3d.viewcontroller.PlanController.PolylineResizeState";


    export class PlanController$0 {
        public __parent: any;
        public compare(wall1: Wall, wall2: Wall): number {
            const intersection1: number[] = PlanController.computeIntersection(wall1.getXStart(), wall1.getYStart(), wall1.getXEnd(), wall1.getYEnd(), this.walls[0].getXStart(), this.walls[0].getYStart(), this.walls[0].getXEnd(), this.walls[0].getYEnd());
            const intersection2: number[] = PlanController.computeIntersection(wall2.getXStart(), wall2.getYStart(), wall2.getXEnd(), wall2.getYEnd(), this.walls[0].getXStart(), this.walls[0].getYStart(), this.walls[0].getXEnd(), this.walls[0].getYEnd());
            const closestPoint1: number = Math.min(java.awt.geom.Point2D.distanceSq(this.walls[0].getXStart(), this.walls[0].getYStart(), intersection1[0], intersection1[1]), java.awt.geom.Point2D.distanceSq(this.walls[0].getXEnd(), this.walls[0].getYEnd(), intersection1[0], intersection1[1]));
            const closestPoint2: number = Math.min(java.awt.geom.Point2D.distanceSq(this.walls[0].getXStart(), this.walls[0].getYStart(), intersection2[0], intersection2[1]), java.awt.geom.Point2D.distanceSq(this.walls[0].getXEnd(), this.walls[0].getYEnd(), intersection2[0], intersection2[1]));
            return Double.compare(closestPoint1, closestPoint2);
        }

        constructor(__parent: any, private walls: any) {
            this.__parent = __parent;
        }
    }


    export class PlanController$1 implements SelectionListener {
        public __parent: any;
        public selectionChanged(ev: SelectionEvent) {
            this.__parent.selectLevelFromSelectedItems();
            if (this.__parent.getView() != null){
                this.__parent.getView().makeSelectionVisible();
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }
    PlanController$1["__interfaces"] = ["com.eteks.sweethome3d.model.SelectionListener"];



    export class PlanController$2 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            if (/* contains */(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems().indexOf(<any>(ev.getSource())) >= 0)){
                if (this.__parent.getView() != null){
                    this.__parent.getView().makeSelectionVisible();
                }
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class PlanController$3 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            const propertyName: string = ev.getPropertyName();
            if ((/* name */"X_START" === propertyName) || (/* name */"X_END" === propertyName) || (/* name */"Y_START" === propertyName) || (/* name */"Y_END" === propertyName) || (/* name */"WALL_AT_START" === propertyName) || (/* name */"WALL_AT_END" === propertyName) || (/* name */"THICKNESS" === propertyName) || (/* name */"ARC_EXTENT" === propertyName) || (/* name */"LEVEL" === propertyName) || (/* name */"HEIGHT" === propertyName) || (/* name */"HEIGHT_AT_END" === propertyName) || (/* name */"LEFT_SIDE_BASEBOARD" === propertyName) || (/* name */"RIGHT_SIDE_BASEBOARD" === propertyName)){
                this.__parent.resetAreaCache();
                const wall: Wall = <Wall>ev.getSource();
                if (!wall.isAtLevel(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedLevel())){
                    const selectedItems: Array<Selectable> = <any>(this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.getSelectedItems().slice(0));
                    if (/* remove */(a => { let index = a.indexOf(wall); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(selectedItems)){
                        this.__parent.selectItems(selectedItems, this.__parent.__com_eteks_sweethome3d_viewcontroller_PlanController_home.isAllLevelsSelection());
                    }
                }
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class PlanController$4 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            const propertyName: string = ev.getPropertyName();
            if ((/* name */"X" === propertyName) || (/* name */"Y" === propertyName) || (/* name */"WIDTH_IN_PLAN" === propertyName) || (/* name */"DEPTH_IN_PLAN" === propertyName)){
                this.__parent.furnitureSidesCache.delete(<HomePieceOfFurniture>ev.getSource());
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class PlanController$5 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            const piece: HomePieceOfFurniture = <HomePieceOfFurniture>ev.getSource();
            const propertyName: string = ev.getPropertyName();
            if ((/* name */"MODEL" === propertyName) || (/* name */"MODEL_MIRRORED" === propertyName) || (/* name */"MODEL_ROTATION" === propertyName) || (/* name */"WIDTH" === propertyName) || (/* name */"DEPTH" === propertyName) || (/* name */"HEIGHT" === propertyName) || (/* name */"ROLL" === propertyName) || (/* name */"PITCH" === propertyName)){
                const size: number[] = this.__parent.getView().getPieceOfFurnitureSizeInPlan(piece);
                if (size != null){
                    piece.setWidthInPlan(size[0]);
                    piece.setDepthInPlan(size[1]);
                    piece.setHeightInPlan(size[2]);
                } else if (/* name */"WIDTH" === propertyName){
                    const scale: number = Math.fround(piece.getWidth() / /* floatValue */(<number>ev.getOldValue()));
                    piece.setWidthInPlan(scale * piece.getWidthInPlan());
                    piece.setDepthInPlan(scale * piece.getDepthInPlan());
                    piece.setHeightInPlan(scale * piece.getHeightInPlan());
                }
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class PlanController$6 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.resetAreaCache();
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class PlanController$7 {
        public __parent: any;
        public compare(p1: HomePieceOfFurniture, p2: HomePieceOfFurniture): number {
            return -Float.compare(p1.getGroundElevation(), p2.getGroundElevation());
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }

}




