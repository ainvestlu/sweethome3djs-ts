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
 * Creates the controller of room view with undo support.
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 * @author Emmanuel Puybaret
 */
class RoomController implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ floorTextureController: TextureChoiceController;

    /*private*/ ceilingTextureController: TextureChoiceController;

    /*private*/ wallSidesTextureController: TextureChoiceController;

    /*private*/ wallSidesBaseboardController: BaseboardChoiceController;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ roomView: DialogView;

    /*private*/ name: string;

    /*private*/ areaVisible: boolean;

    /*private*/ floorVisible: boolean;

    /*private*/ floorColor: number;

    /*private*/ floorPaint: RoomController.RoomPaint;

    /*private*/ floorShininess: number;

    /*private*/ ceilingVisible: boolean;

    /*private*/ ceilingColor: number;

    /*private*/ ceilingPaint: RoomController.RoomPaint;

    /*private*/ ceilingShininess: number;

    /*private*/ ceilingFlat: boolean;

    /*private*/ wallSidesEditable: boolean;

    /*private*/ splitSurroundingWalls: boolean;

    /*private*/ splitSurroundingWallsNeeded: boolean;

    /*private*/ wallSidesColor: number;

    /*private*/ wallSidesPaint: RoomController.RoomPaint;

    /*private*/ wallSidesShininess: number;

    public constructor(home: Home, preferences: any, viewFactory: ViewFactory, contentManager: ContentManager, undoSupport: javax.swing.undo.UndoableEditSupport) {
        if (this.home === undefined) { this.home = null; }
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.contentManager === undefined) { this.contentManager = null; }
        if (this.undoSupport === undefined) { this.undoSupport = null; }
        if (this.floorTextureController === undefined) { this.floorTextureController = null; }
        if (this.ceilingTextureController === undefined) { this.ceilingTextureController = null; }
        if (this.wallSidesTextureController === undefined) { this.wallSidesTextureController = null; }
        if (this.wallSidesBaseboardController === undefined) { this.wallSidesBaseboardController = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.roomView === undefined) { this.roomView = null; }
        if (this.name === undefined) { this.name = null; }
        if (this.areaVisible === undefined) { this.areaVisible = null; }
        if (this.floorVisible === undefined) { this.floorVisible = null; }
        if (this.floorColor === undefined) { this.floorColor = null; }
        if (this.floorPaint === undefined) { this.floorPaint = null; }
        if (this.floorShininess === undefined) { this.floorShininess = null; }
        if (this.ceilingVisible === undefined) { this.ceilingVisible = null; }
        if (this.ceilingColor === undefined) { this.ceilingColor = null; }
        if (this.ceilingPaint === undefined) { this.ceilingPaint = null; }
        if (this.ceilingShininess === undefined) { this.ceilingShininess = null; }
        if (this.ceilingFlat === undefined) { this.ceilingFlat = null; }
        if (this.wallSidesEditable === undefined) { this.wallSidesEditable = false; }
        if (this.splitSurroundingWalls === undefined) { this.splitSurroundingWalls = false; }
        if (this.splitSurroundingWallsNeeded === undefined) { this.splitSurroundingWallsNeeded = false; }
        if (this.wallSidesColor === undefined) { this.wallSidesColor = null; }
        if (this.wallSidesPaint === undefined) { this.wallSidesPaint = null; }
        if (this.wallSidesShininess === undefined) { this.wallSidesShininess = null; }
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
    }

    /**
     * Returns the texture controller of the room floor.
     * @return {TextureChoiceController}
     */
    public getFloorTextureController(): TextureChoiceController {
        if (this.floorTextureController == null){
            this.floorTextureController = new TextureChoiceController(this.preferences.getLocalizedString(RoomController, "floorTextureTitle"), this.preferences, this.viewFactory, this.contentManager);
            this.floorTextureController.addPropertyChangeListener("TEXTURE", new RoomController.RoomController$0(this));
        }
        return this.floorTextureController;
    }

    /**
     * Returns the texture controller of the room ceiling.
     * @return {TextureChoiceController}
     */
    public getCeilingTextureController(): TextureChoiceController {
        if (this.ceilingTextureController == null){
            this.ceilingTextureController = new TextureChoiceController(this.preferences.getLocalizedString(RoomController, "ceilingTextureTitle"), this.preferences, this.viewFactory, this.contentManager);
            this.ceilingTextureController.addPropertyChangeListener("TEXTURE", new RoomController.RoomController$1(this));
        }
        return this.ceilingTextureController;
    }

    /**
     * Returns the texture controller of the room wall sides.
     * @return {TextureChoiceController}
     */
    public getWallSidesTextureController(): TextureChoiceController {
        if (this.wallSidesTextureController == null){
            this.wallSidesTextureController = new TextureChoiceController(this.preferences.getLocalizedString(RoomController, "wallSidesTextureTitle"), this.preferences, this.viewFactory, this.contentManager);
            this.wallSidesTextureController.addPropertyChangeListener("TEXTURE", new RoomController.RoomController$2(this));
        }
        return this.wallSidesTextureController;
    }

    /**
     * Returns the controller of the wall sides baseboard.
     * @return {BaseboardChoiceController}
     */
    public getWallSidesBaseboardController(): BaseboardChoiceController {
        if (this.wallSidesBaseboardController == null){
            this.wallSidesBaseboardController = new BaseboardChoiceController(this.preferences, this.viewFactory, this.contentManager);
        }
        return this.wallSidesBaseboardController;
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.roomView == null){
            this.roomView = this.viewFactory.createRoomView(this.preferences, this);
        }
        return this.roomView;
    }

    /**
     * Displays the view controlled by this controller.
     * @param {Object} parentView
     */
    public displayView(parentView: View) {
        this.getView().displayView(parentView);
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public addPropertyChangeListener(property: any, listener: PropertyChangeListener) {
        if (property == null){
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.RoomController$Property.name()" because "property" is null'); // defect 388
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
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.RoomController$Property.name()" because "property" is null'); // defect 388
        }
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Returns <code>true</code> if the given <code>property</code> is editable.
     * Depending on whether a property is editable or not, the view associated to this controller
     * may render it differently.
     * The implementation of this method always returns <code>true</code> except for <code>WALL</code> properties.
     * @param {string} property
     * @return {boolean}
     */
    public isPropertyEditable(property: any): boolean {
        if (property == null){
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.RoomController$Property.ordinal()" because "property" is null'); // defect 394
        }
        switch((property)) {
        case "SPLIT_SURROUNDING_WALLS":
        case "WALL_SIDES_COLOR":
        case "WALL_SIDES_PAINT":
        case "WALL_SIDES_SHININESS":
        case "WALL_SIDES_BASEBOARD":
            return this.wallSidesEditable;
        default:
            return true;
        }
    }

    /**
     * Updates edited properties from selected rooms in the home edited by this controller.
     */
    updateProperties() {
        const selectedRooms: Array<Room> = Home.getRoomsSubList(this.home.getSelectedItems());
        if (/* isEmpty */(selectedRooms.length == 0)){
            this.setAreaVisible(null);
            this.setFloorColor(null);
            this.getFloorTextureController().setTexture(null);
            this.setFloorPaint(null);
            this.setFloorShininess(null);
            this.setCeilingColor(null);
            this.getCeilingTextureController().setTexture(null);
            this.setCeilingPaint(null);
            this.setCeilingShininess(null);
            this.setCeilingFlat(null);
        } else {
            const firstRoom: Room = /* get */selectedRooms[0];
            let name: string = firstRoom.getName();
            if (name != null){
                for(let i: number = 1; i < /* size */(<number>selectedRooms.length); i++) {{
                    if (!(name === /* get */selectedRooms[i].getName())){
                        name = null;
                        break;
                    }
                };}
            }
            this.setName(name);
            let areaVisible: boolean = firstRoom.isAreaVisible();
            for(let i: number = 1; i < /* size */(<number>selectedRooms.length); i++) {{
                if (areaVisible !== /* get */selectedRooms[i].isAreaVisible()){
                    areaVisible = null;
                    break;
                }
            };}
            this.setAreaVisible(areaVisible);
            let floorVisible: boolean = firstRoom.isFloorVisible();
            for(let i: number = 1; i < /* size */(<number>selectedRooms.length); i++) {{
                if (floorVisible !== /* get */selectedRooms[i].isFloorVisible()){
                    floorVisible = null;
                    break;
                }
            };}
            this.setFloorVisible(floorVisible);
            let floorColor: number = firstRoom.getFloorColor();
            if (floorColor != null){
                for(let i: number = 1; i < /* size */(<number>selectedRooms.length); i++) {{
                    if (!(floorColor === /* get */selectedRooms[i].getFloorColor())){
                        floorColor = null;
                        break;
                    }
                };}
            }
            this.setFloorColor(floorColor);
            let floorTexture: HomeTexture = firstRoom.getFloorTexture();
            if (floorTexture != null){
                for(let i: number = 1; i < /* size */(<number>selectedRooms.length); i++) {{
                    if (!floorTexture.equals(/* get */selectedRooms[i].getFloorTexture())){
                        floorTexture = null;
                        break;
                    }
                };}
            }
            this.getFloorTextureController().setTexture(floorTexture);
            let defaultColorsAndTextures: boolean = true;
            for(let i: number = 0; i < /* size */(<number>selectedRooms.length); i++) {{
                const room: Room = /* get */selectedRooms[i];
                if (room.getFloorColor() != null || room.getFloorTexture() != null){
                    defaultColorsAndTextures = false;
                    break;
                }
            };}
            if (floorColor != null){
                this.setFloorPaint(RoomController.RoomPaint.COLORED);
            } else if (floorTexture != null){
                this.setFloorPaint(RoomController.RoomPaint.TEXTURED);
            } else if (defaultColorsAndTextures){
                this.setFloorPaint(RoomController.RoomPaint.DEFAULT);
            } else {
                this.setFloorPaint(null);
            }
            let floorShininess: number = firstRoom.getFloorShininess();
            for(let i: number = 1; i < /* size */(<number>selectedRooms.length); i++) {{
                if (!Object.is(floorShininess, /* get */selectedRooms[i].getFloorShininess())){ // Float.equals (defect 389)
                    floorShininess = null;
                    break;
                }
            };}
            this.setFloorShininess(floorShininess);
            let ceilingVisible: boolean = firstRoom.isCeilingVisible();
            for(let i: number = 1; i < /* size */(<number>selectedRooms.length); i++) {{
                if (ceilingVisible !== /* get */selectedRooms[i].isCeilingVisible()){
                    ceilingVisible = null;
                    break;
                }
            };}
            this.setCeilingVisible(ceilingVisible);
            let ceilingColor: number = firstRoom.getCeilingColor();
            if (ceilingColor != null){
                for(let i: number = 1; i < /* size */(<number>selectedRooms.length); i++) {{
                    if (!(ceilingColor === /* get */selectedRooms[i].getCeilingColor())){
                        ceilingColor = null;
                        break;
                    }
                };}
            }
            this.setCeilingColor(ceilingColor);
            let ceilingTexture: HomeTexture = firstRoom.getCeilingTexture();
            if (ceilingTexture != null){
                for(let i: number = 1; i < /* size */(<number>selectedRooms.length); i++) {{
                    if (!ceilingTexture.equals(/* get */selectedRooms[i].getCeilingTexture())){
                        ceilingTexture = null;
                        break;
                    }
                };}
            }
            this.getCeilingTextureController().setTexture(ceilingTexture);
            defaultColorsAndTextures = true;
            for(let i: number = 0; i < /* size */(<number>selectedRooms.length); i++) {{
                const room: Room = /* get */selectedRooms[i];
                if (room.getCeilingColor() != null || room.getCeilingTexture() != null){
                    defaultColorsAndTextures = false;
                    break;
                }
            };}
            if (ceilingColor != null){
                this.setCeilingPaint(RoomController.RoomPaint.COLORED);
            } else if (ceilingTexture != null){
                this.setCeilingPaint(RoomController.RoomPaint.TEXTURED);
            } else if (defaultColorsAndTextures){
                this.setCeilingPaint(RoomController.RoomPaint.DEFAULT);
            } else {
                this.setCeilingPaint(null);
            }
            let ceilingShininess: number = firstRoom.getCeilingShininess();
            for(let i: number = 1; i < /* size */(<number>selectedRooms.length); i++) {{
                if (!Object.is(ceilingShininess, /* get */selectedRooms[i].getCeilingShininess())){ // Float.equals (defect 389)
                    ceilingShininess = null;
                    break;
                }
            };}
            this.setCeilingShininess(ceilingShininess);
            let ceilingFlat: boolean = firstRoom.isCeilingFlat();
            for(let i: number = 1; i < /* size */(<number>selectedRooms.length); i++) {{
                if (ceilingFlat !== /* get */selectedRooms[i].isCeilingFlat()){
                    ceilingFlat = null;
                    break;
                }
            };}
            this.setCeilingFlat(ceilingFlat);
        }
        const wallSides: Array<RoomController.WallSide> = this.getRoomsWallSides(selectedRooms, null);
        if (/* isEmpty */(wallSides.length == 0)){
            this.wallSidesEditable = this.splitSurroundingWallsNeeded = this.splitSurroundingWalls = false;
            this.setWallSidesColor(null);
            this.setWallSidesPaint(null);
            this.setWallSidesShininess(null);
            this.getWallSidesBaseboardController().setVisible(null);
            this.getWallSidesBaseboardController().setThickness(null);
            this.getWallSidesBaseboardController().setHeight(null);
            this.getWallSidesBaseboardController().setColor(null);
            this.getWallSidesBaseboardController().getTextureController().setTexture(null);
            this.getWallSidesBaseboardController().setPaint(null);
        } else {
            this.wallSidesEditable = true;
            this.splitSurroundingWallsNeeded = this.splitWalls(wallSides, null, null, null);
            this.splitSurroundingWalls = false;
            const firstWallSide: RoomController.WallSide = /* get */wallSides[0];
            let wallSidesColor: number = firstWallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? firstWallSide.getWall().getLeftSideColor() : firstWallSide.getWall().getRightSideColor();
            if (wallSidesColor != null){
                for(let i: number = 1; i < /* size */(<number>wallSides.length); i++) {{
                    const wallSide: RoomController.WallSide = /* get */wallSides[i];
                    if (!(wallSidesColor === (wallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? wallSide.getWall().getLeftSideColor() : wallSide.getWall().getRightSideColor()))){
                        wallSidesColor = null;
                        break;
                    }
                };}
            }
            this.setWallSidesColor(wallSidesColor);
            let wallSidesTexture: HomeTexture = firstWallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? firstWallSide.getWall().getLeftSideTexture() : firstWallSide.getWall().getRightSideTexture();
            if (wallSidesTexture != null){
                for(let i: number = 1; i < /* size */(<number>wallSides.length); i++) {{
                    const wallSide: RoomController.WallSide = /* get */wallSides[i];
                    if (!wallSidesTexture.equals(wallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? wallSide.getWall().getLeftSideTexture() : wallSide.getWall().getRightSideTexture())){
                        wallSidesTexture = null;
                        break;
                    }
                };}
            }
            this.getWallSidesTextureController().setTexture(wallSidesTexture);
            let defaultColorsAndTextures: boolean = true;
            for(let i: number = 0; i < /* size */(<number>wallSides.length); i++) {{
                const wallSide: RoomController.WallSide = /* get */wallSides[i];
                if ((wallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? wallSide.getWall().getLeftSideColor() : wallSide.getWall().getRightSideColor()) != null || (wallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? wallSide.getWall().getLeftSideTexture() : wallSide.getWall().getRightSideTexture()) != null){
                    defaultColorsAndTextures = false;
                    break;
                }
            };}
            if (wallSidesColor != null){
                this.setWallSidesPaint(RoomController.RoomPaint.COLORED);
            } else if (wallSidesTexture != null){
                this.setWallSidesPaint(RoomController.RoomPaint.TEXTURED);
            } else if (defaultColorsAndTextures){
                this.setWallSidesPaint(RoomController.RoomPaint.DEFAULT);
            } else {
                this.setWallSidesPaint(null);
            }
            let wallSidesShininess: number = firstWallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? firstWallSide.getWall().getLeftSideShininess() : firstWallSide.getWall().getRightSideShininess();
            if (wallSidesShininess != null){
                for(let i: number = 1; i < /* size */(<number>wallSides.length); i++) {{
                    const wallSide: RoomController.WallSide = /* get */wallSides[i];
                    if (!Object.is(wallSidesShininess, (wallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? wallSide.getWall().getLeftSideShininess() : wallSide.getWall().getRightSideShininess()))){ // Float.equals (defect 389)
                        wallSidesShininess = null;
                        break;
                    }
                };}
            }
            this.setWallSidesShininess(wallSidesShininess);
            const firstWallSideBaseboard: Baseboard = firstWallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? firstWallSide.getWall().getLeftSideBaseboard() : firstWallSide.getWall().getRightSideBaseboard();
            let wallSidesBaseboardVisible: boolean = firstWallSideBaseboard != null;
            for(let i: number = 1; i < /* size */(<number>wallSides.length); i++) {{
                const wallSide: RoomController.WallSide = /* get */wallSides[i];
                if (wallSidesBaseboardVisible !== (wallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? wallSide.getWall().getLeftSideBaseboard() != null : wallSide.getWall().getRightSideBaseboard() != null)){
                    wallSidesBaseboardVisible = null;
                    break;
                }
            };}
            this.getWallSidesBaseboardController().setVisible(wallSidesBaseboardVisible);
            let wallSidesBaseboardThickness: number = firstWallSideBaseboard != null ? firstWallSideBaseboard.getThickness() : this.preferences.getNewWallBaseboardThickness();
            for(let i: number = 1; i < /* size */(<number>wallSides.length); i++) {{
                const wallSide: RoomController.WallSide = /* get */wallSides[i];
                const baseboard: Baseboard = wallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? wallSide.getWall().getLeftSideBaseboard() : wallSide.getWall().getRightSideBaseboard();
                if (!Object.is(wallSidesBaseboardThickness, (baseboard != null ? baseboard.getThickness() : this.preferences.getNewWallBaseboardThickness()))){ // Float.equals (defect 389)
                    wallSidesBaseboardThickness = null;
                    break;
                }
            };}
            this.getWallSidesBaseboardController().setThickness(wallSidesBaseboardThickness);
            let wallSidesBaseboardHeight: number = firstWallSideBaseboard != null ? firstWallSideBaseboard.getHeight() : this.preferences.getNewWallBaseboardHeight();
            for(let i: number = 1; i < /* size */(<number>wallSides.length); i++) {{
                const wallSide: RoomController.WallSide = /* get */wallSides[i];
                const baseboard: Baseboard = wallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? wallSide.getWall().getLeftSideBaseboard() : wallSide.getWall().getRightSideBaseboard();
                if (!Object.is(wallSidesBaseboardHeight, (baseboard != null ? baseboard.getHeight() : this.preferences.getNewWallBaseboardHeight()))){ // Float.equals (defect 389)
                    wallSidesBaseboardHeight = null;
                    break;
                }
            };}
            this.getWallSidesBaseboardController().setHeight(wallSidesBaseboardHeight);
            let maxBaseboardHeight: number = firstWallSide.getWall().isTrapezoidal() ? Math.max(firstWallSide.getWall().getHeight(), firstWallSide.getWall().getHeightAtEnd()) : RoomController.heightOf(firstWallSide.getWall());
            for(let i: number = 1; i < /* size */(<number>wallSides.length); i++) {{
                const wall: Wall = /* get */wallSides[i].getWall();
                maxBaseboardHeight = Math.max(maxBaseboardHeight, wall.isTrapezoidal() ? Math.max(wall.getHeight(), wall.getHeightAtEnd()) : RoomController.heightOf(wall));
            };}
            this.getWallSidesBaseboardController().setMaxHeight(maxBaseboardHeight);
            let wallSidesBaseboardColor: number = firstWallSideBaseboard != null ? firstWallSideBaseboard.getColor() : null;
            if (wallSidesBaseboardColor != null){
                for(let i: number = 1; i < /* size */(<number>wallSides.length); i++) {{
                    const wallSide: RoomController.WallSide = /* get */wallSides[i];
                    const baseboard: Baseboard = wallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? wallSide.getWall().getLeftSideBaseboard() : wallSide.getWall().getRightSideBaseboard();
                    if (baseboard == null || !(wallSidesBaseboardColor === baseboard.getColor())){
                        wallSidesBaseboardColor = null;
                        break;
                    }
                };}
            }
            this.getWallSidesBaseboardController().setColor(wallSidesBaseboardColor);
            let wallSidesBaseboardTexture: HomeTexture = firstWallSideBaseboard != null ? firstWallSideBaseboard.getTexture() : null;
            if (wallSidesBaseboardTexture != null){
                for(let i: number = 1; i < /* size */(<number>wallSides.length); i++) {{
                    const wallSide: RoomController.WallSide = /* get */wallSides[i];
                    const baseboard: Baseboard = wallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? wallSide.getWall().getLeftSideBaseboard() : wallSide.getWall().getRightSideBaseboard();
                    if (baseboard == null || !wallSidesBaseboardTexture.equals(baseboard.getTexture())){
                        wallSidesBaseboardTexture = null;
                        break;
                    }
                };}
            }
            this.getWallSidesBaseboardController().getTextureController().setTexture(wallSidesBaseboardTexture);
            defaultColorsAndTextures = true;
            for(let i: number = 0; i < /* size */(<number>wallSides.length); i++) {{
                const wallSide: RoomController.WallSide = /* get */wallSides[i];
                const baseboard: Baseboard = wallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? wallSide.getWall().getLeftSideBaseboard() : wallSide.getWall().getRightSideBaseboard();
                if (baseboard != null && (baseboard.getColor() != null || baseboard.getTexture() != null)){
                    defaultColorsAndTextures = false;
                    break;
                }
            };}
            if (wallSidesBaseboardColor != null){
                this.getWallSidesBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.COLORED);
            } else if (wallSidesBaseboardTexture != null){
                this.getWallSidesBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.TEXTURED);
            } else if (defaultColorsAndTextures){
                this.getWallSidesBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.DEFAULT);
            } else {
                this.getWallSidesBaseboardController().setPaint(null);
            }
        }
    }

    /**
     * Returns the wall sides close to each room of <code>rooms</code>.
     * @param {Room[]} rooms
     * @param {RoomController.WallSide[]} defaultWallSides
     * @return {RoomController.WallSide[]}
     * @private
     */
    getRoomsWallSides(rooms: Array<Room>, defaultWallSides: Array<RoomController.WallSide>): Array<RoomController.WallSide> {
        const wallSides: Array<RoomController.WallSide> = <any>([]);
        for(let index = 0; index < rooms.length; index++) {
            let room = rooms[index];
            {
                const roomArea: java.awt.geom.Area = new java.awt.geom.Area(this.getPath(room.getPoints(), true));
                if (defaultWallSides != null){
                    for(let index1 = 0; index1 < defaultWallSides.length; index1++) {
                        let wallSide = defaultWallSides[index1];
                        {
                            if (this.isRoomItersectingWallSide(wallSide.getWall().getPoints(), wallSide.getSide(), roomArea)){
                                /* add */(wallSides.push(wallSide)>0);
                            }
                        }
                    }
                } else {
                    {
                        let array = this.home.getWalls();
                        for(let index1 = 0; index1 < array.length; index1++) {
                            let wall = array[index1];
                            {
                                if ((wall.getLevel() == null || wall.getLevel().isViewable()) && wall.isAtLevel(this.home.getSelectedLevel())){
                                    const wallPoints: number[][] = wall.getPoints();
                                    if (this.isRoomItersectingWallSide(wallPoints, RoomController.WallSide.LEFT_SIDE, roomArea)){
                                        /* add */(wallSides.push(new RoomController.WallSide(wall, RoomController.WallSide.LEFT_SIDE))>0);
                                    }
                                    if (this.isRoomItersectingWallSide(wallPoints, RoomController.WallSide.RIGHT_SIDE, roomArea)){
                                        /* add */(wallSides.push(new RoomController.WallSide(wall, RoomController.WallSide.RIGHT_SIDE))>0);
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        return wallSides;
    }

    /**
     * Returns <code>true</code> if the wall points on the given <code>wallSide</code>
     * intersects room area.
     * @param {float[][]} wallPoints
     * @param {number} wallSide
     * @param {java.awt.geom.Area} roomArea
     * @return {boolean}
     * @private
     */
    isRoomItersectingWallSide(wallPoints: number[][], wallSide: number, roomArea: java.awt.geom.Area): boolean {
        const wallSideTestArea: java.awt.geom.Area = this.getWallSideArea(wallPoints, wallSide);
        const wallSideTestAreaSurface: number = this.getSurface(wallSideTestArea);
        wallSideTestArea.intersect(roomArea);
        if (!wallSideTestArea.isEmpty()){
            const wallSideIntersectionSurface: number = this.getSurface(wallSideTestArea);
            if (wallSideIntersectionSurface > Math.fround(wallSideTestAreaSurface * Math.fround(0.02))){ // float arithmetic (defect 392)
                return true;
            }
        }
        return false;
    }

    /**
     * Returns the area of the side of the given <code>wall</code>.
     * @param {float[][]} wallPoints
     * @param {number} wallSide
     * @return {java.awt.geom.Area}
     * @private
     */
    getWallSideArea(wallPoints: number[][], wallSide: number): java.awt.geom.Area {
        const thickness: number = 2.0;
        if (wallPoints.length === 4){
            if (wallSide === RoomController.WallSide.LEFT_SIDE){
                return new java.awt.geom.Area(this.getPath(new Wall(wallPoints[0][0], wallPoints[0][1], wallPoints[1][0], wallPoints[1][1], thickness, 0).getPoints(), true));
            } else {
                return new java.awt.geom.Area(this.getPath(new Wall(wallPoints[2][0], wallPoints[2][1], wallPoints[3][0], wallPoints[3][1], thickness, 0).getPoints(), true));
            }
        } else {
            let wallSidePoints: number[][] = (s => { let a=[]; while(s-->0) a.push(null); return a; })((wallPoints.length / 2|0));
            /* arraycopy */((srcPts, srcOff, dstPts, dstOff, size) => { if(srcPts !== dstPts || dstOff >= srcOff + size) { while (--size >= 0) dstPts[dstOff++] = srcPts[srcOff++];} else { let tmp = srcPts.slice(srcOff, srcOff + size); for (let i = 0; i < size; i++) dstPts[dstOff++] = tmp[i]; }})(wallPoints, wallSide === RoomController.WallSide.LEFT_SIDE ? 0 : wallSidePoints.length, wallSidePoints, 0, wallSidePoints.length);
            const wallSideWalls: Wall[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(wallSidePoints.length - 1);
            for(let i: number = 0; i < wallSideWalls.length; i++) {{
                wallSideWalls[i] = new Wall(wallSidePoints[i][0], wallSidePoints[i][1], wallSidePoints[i + 1][0], wallSidePoints[i + 1][1], thickness, 0);
                if (i > 0){
                    wallSideWalls[i].setWallAtStart(wallSideWalls[i - 1]);
                    wallSideWalls[i - 1].setWallAtEnd(wallSideWalls[i]);
                }
            };}
            wallSidePoints = (s => { let a=[]; while(s-->0) a.push(null); return a; })(wallPoints.length);
            let wallSideWallPoints: number[][] = null;
            for(let i: number = 0; i < wallSideWalls.length; i++) {{
                wallSideWallPoints = wallSideWalls[i].getPoints();
                wallSidePoints[i] = wallSideWallPoints[0];
                wallSidePoints[wallSidePoints.length - i - 1] = wallSideWallPoints[3];
            };}
            wallSidePoints[(wallSidePoints.length / 2|0) - 1] = wallSideWallPoints[1];
            wallSidePoints[(wallSidePoints.length / 2|0)] = wallSideWallPoints[2];
            return new java.awt.geom.Area(this.getPath(wallSidePoints, true));
        }
    }

    /**
     * Returns the shape matching the coordinates in <code>points</code> array.
     * @param {float[][]} points
     * @param {boolean} closedPath
     * @return {java.awt.geom.GeneralPath}
     * @private
     */
    getPath(points: number[][], closedPath: boolean): java.awt.geom.GeneralPath {
        const path: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
        path.moveTo(points[0][0], points[0][1]);
        for(let i: number = 1; i < points.length; i++) {{
            path.lineTo(points[i][0], points[i][1]);
        };}
        if (closedPath){
            path.closePath();
        }
        return path;
    }

    /**
     * Returns the surface of the given <code>area</code>.
     * @param {java.awt.geom.Area} area
     * @return {number}
     * @private
     */
    getSurface(area: java.awt.geom.Area): number {
        let surface: number = 0;
        const currentPathPoints: Array<number[]> = <any>([]);
        for(const it: java.awt.geom.PathIterator = area.getPathIterator(null); !it.isDone(); ) {{
            const roomPoint: number[] = [0, 0];
            const segment: number = it.currentSegment(roomPoint);
            roomPoint[0] = Math.fround(roomPoint[0]); // a float[] holds floats (defect 392)
            roomPoint[1] = Math.fround(roomPoint[1]);
            switch((segment)) {
            case java.awt.geom.PathIterator.SEG_MOVETO:
                /* add */(currentPathPoints.push(roomPoint)>0);
                break;
            case java.awt.geom.PathIterator.SEG_LINETO:
                /* add */(currentPathPoints.push(roomPoint)>0);
                break;
            case java.awt.geom.PathIterator.SEG_CLOSE:
                const pathPoints: number[][] = /* toArray */currentPathPoints.slice(0);
                surface = Math.fround(surface + Math.abs(this.getSignedSurface(pathPoints)));
                /* clear */(currentPathPoints.length = 0);
                break;
            }
            it.next();
        };}
        return surface;
    }

    getSignedSurface(areaPoints: number[][]): number {
        let area: number = 0;
        for(let i: number = 1; i < areaPoints.length; i++) {{
            area = Math.fround(area + Math.fround(areaPoints[i][0] * areaPoints[i - 1][1]));
            area = Math.fround(area - Math.fround(areaPoints[i][1] * areaPoints[i - 1][0]));
        };}
        area = Math.fround(area + Math.fround(areaPoints[0][0] * areaPoints[areaPoints.length - 1][1]));
        area = Math.fround(area - Math.fround(areaPoints[0][1] * areaPoints[areaPoints.length - 1][0]));
        return Math.fround(area / 2);
    }

    /**
     * Sets the edited name.
     * @param {string} name
     */
    public setName(name: string) {
        if (name !== this.name){
            const oldName: string = this.name;
            this.name = name;
            this.propertyChangeSupport.firePropertyChange(/* name */"NAME", oldName, name);
        }
    }

    /**
     * Returns the edited name.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Sets whether room area is visible or not.
     * @param {boolean} areaVisible
     */
    public setAreaVisible(areaVisible: boolean) {
        if (areaVisible !== this.areaVisible){
            const oldAreaVisible: boolean = this.areaVisible;
            this.areaVisible = areaVisible;
            this.propertyChangeSupport.firePropertyChange(/* name */"AREA_VISIBLE", oldAreaVisible, areaVisible);
        }
    }

    /**
     * Returns whether room area is visible or not.
     * @return {boolean}
     */
    public getAreaVisible(): boolean {
        return this.areaVisible;
    }

    /**
     * Sets whether room floor is visible or not.
     * @param {boolean} floorVisible
     */
    public setFloorVisible(floorVisible: boolean) {
        if (floorVisible !== this.floorVisible){
            const oldFloorVisible: boolean = this.floorVisible;
            this.floorVisible = floorVisible;
            this.propertyChangeSupport.firePropertyChange(/* name */"FLOOR_VISIBLE", oldFloorVisible, floorVisible);
        }
    }

    /**
     * Returns whether room floor is visible or not.
     * @return {boolean}
     */
    public getFloorVisible(): boolean {
        return this.floorVisible;
    }

    /**
     * Sets the edited color of the floor.
     * @param {number} floorColor
     */
    public setFloorColor(floorColor: number) {
        if (floorColor !== this.floorColor){
            const oldFloorColor: number = this.floorColor;
            this.floorColor = floorColor;
            this.propertyChangeSupport.firePropertyChange(/* name */"FLOOR_COLOR", oldFloorColor, floorColor);
            this.setFloorPaint(RoomController.RoomPaint.COLORED);
        }
    }

    /**
     * Returns the edited color of the floor.
     * @return {number}
     */
    public getFloorColor(): number {
        return this.floorColor;
    }

    /**
     * Sets whether the floor is colored, textured or unknown painted.
     * @param {RoomController.RoomPaint} floorPaint
     */
    public setFloorPaint(floorPaint: RoomController.RoomPaint) {
        if (floorPaint !== this.floorPaint){
            const oldFloorPaint: RoomController.RoomPaint = this.floorPaint;
            this.floorPaint = floorPaint;
            this.propertyChangeSupport.firePropertyChange(/* name */"FLOOR_PAINT", oldFloorPaint, floorPaint);
        }
    }

    /**
     * Returns whether the floor is colored, textured or unknown painted.
     * @return {RoomController.RoomPaint}
     */
    public getFloorPaint(): RoomController.RoomPaint {
        return this.floorPaint;
    }

    /**
     * Sets the edited shininess of the floor.
     * @param {number} floorShininess
     */
    public setFloorShininess(floorShininess: number) {
        if (floorShininess != null){
            floorShininess = Math.fround(floorShininess); // a Java Float holds a float (defect 390)
        }
        if (!Object.is(floorShininess, this.floorShininess)){
            const oldFloorShininess: number = this.floorShininess;
            this.floorShininess = floorShininess;
            this.propertyChangeSupport.firePropertyChange(/* name */"FLOOR_SHININESS", oldFloorShininess, floorShininess);
        }
    }

    /**
     * Returns the edited shininess of the floor.
     * @return {number}
     */
    public getFloorShininess(): number {
        return this.floorShininess;
    }

    /**
     * Sets whether room ceiling is visible or not.
     * @param {boolean} ceilingCeilingVisible
     */
    public setCeilingVisible(ceilingCeilingVisible: boolean) {
        if (ceilingCeilingVisible !== this.ceilingVisible){
            const oldCeilingVisible: boolean = this.ceilingVisible;
            this.ceilingVisible = ceilingCeilingVisible;
            this.propertyChangeSupport.firePropertyChange(/* name */"CEILING_VISIBLE", oldCeilingVisible, ceilingCeilingVisible);
        }
    }

    /**
     * Returns whether room ceiling is visible or not.
     * @return {boolean}
     */
    public getCeilingVisible(): boolean {
        return this.ceilingVisible;
    }

    /**
     * Sets the edited color of the ceiling.
     * @param {number} ceilingColor
     */
    public setCeilingColor(ceilingColor: number) {
        if (ceilingColor !== this.ceilingColor){
            const oldCeilingColor: number = this.ceilingColor;
            this.ceilingColor = ceilingColor;
            this.propertyChangeSupport.firePropertyChange(/* name */"CEILING_COLOR", oldCeilingColor, ceilingColor);
            this.setCeilingPaint(RoomController.RoomPaint.COLORED);
        }
    }

    /**
     * Returns the edited color of the ceiling.
     * @return {number}
     */
    public getCeilingColor(): number {
        return this.ceilingColor;
    }

    /**
     * Sets whether the ceiling is colored, textured or unknown painted.
     * @param {RoomController.RoomPaint} ceilingPaint
     */
    public setCeilingPaint(ceilingPaint: RoomController.RoomPaint) {
        if (ceilingPaint !== this.ceilingPaint){
            const oldCeilingPaint: RoomController.RoomPaint = this.ceilingPaint;
            this.ceilingPaint = ceilingPaint;
            this.propertyChangeSupport.firePropertyChange(/* name */"CEILING_PAINT", oldCeilingPaint, ceilingPaint);
        }
    }

    /**
     * Returns whether the ceiling is colored, textured or unknown painted.
     * @return {RoomController.RoomPaint}
     */
    public getCeilingPaint(): RoomController.RoomPaint {
        return this.ceilingPaint;
    }

    /**
     * Sets the edited shininess of the ceiling.
     * @param {number} ceilingShininess
     */
    public setCeilingShininess(ceilingShininess: number) {
        if (ceilingShininess != null){
            ceilingShininess = Math.fround(ceilingShininess); // a Java Float holds a float (defect 390)
        }
        if (!Object.is(ceilingShininess, this.ceilingShininess)){
            const oldCeilingShininess: number = this.ceilingShininess;
            this.ceilingShininess = ceilingShininess;
            this.propertyChangeSupport.firePropertyChange(/* name */"CEILING_SHININESS", oldCeilingShininess, ceilingShininess);
        }
    }

    /**
     * Returns the edited shininess of the ceiling.
     * @return {number}
     */
    public getCeilingShininess(): number {
        return this.ceilingShininess;
    }

    /**
     * Sets whether room ceiling should remain flat whatever its environment or not.
     * @param {boolean} ceilingCeilingFlat
     */
    public setCeilingFlat(ceilingCeilingFlat: boolean) {
        if (ceilingCeilingFlat !== this.ceilingFlat){
            const oldCeilingFlat: boolean = this.ceilingFlat;
            this.ceilingFlat = ceilingCeilingFlat;
            this.propertyChangeSupport.firePropertyChange(/* name */"CEILING_FLAT", oldCeilingFlat, ceilingCeilingFlat);
        }
    }

    /**
     * Returns whether room ceiling should remain flat whatever its environment or not.
     * @return {boolean}
     */
    public getCeilingFlat(): boolean {
        return this.ceilingFlat;
    }

    /**
     * Returns <code>true</code> if walls around the edited rooms should be split.
     * @return {boolean}
     */
    public isSplitSurroundingWalls(): boolean {
        return this.splitSurroundingWalls;
    }

    /**
     * Sets whether walls around the edited rooms should be split or not.
     * @param {boolean} splitSurroundingWalls
     */
    public setSplitSurroundingWalls(splitSurroundingWalls: boolean) {
        if (splitSurroundingWalls !== this.splitSurroundingWalls){
            this.splitSurroundingWalls = splitSurroundingWalls;
            this.propertyChangeSupport.firePropertyChange(/* name */"SPLIT_SURROUNDING_WALLS", !splitSurroundingWalls, splitSurroundingWalls);
        }
    }

    /**
     * Returns <code>true</code> if walls around the edited rooms need to be split
     * to avoid changing the color of wall sides that belong to neighborhood rooms.
     * @return {boolean}
     */
    public isSplitSurroundingWallsNeeded(): boolean {
        return this.splitSurroundingWallsNeeded;
    }

    /**
     * Sets the edited color of the wall sides.
     * @param {number} wallSidesColor
     */
    public setWallSidesColor(wallSidesColor: number) {
        if (wallSidesColor !== this.wallSidesColor){
            const oldWallSidesColor: number = this.wallSidesColor;
            this.wallSidesColor = wallSidesColor;
            this.propertyChangeSupport.firePropertyChange(/* name */"WALL_SIDES_COLOR", oldWallSidesColor, wallSidesColor);
            this.setWallSidesPaint(RoomController.RoomPaint.COLORED);
        }
    }

    /**
     * Returns the edited color of the wall sides.
     * @return {number}
     */
    public getWallSidesColor(): number {
        return this.wallSidesColor;
    }

    /**
     * Sets whether the wall sides are colored, textured or unknown painted.
     * @param {RoomController.RoomPaint} wallSidesPaint
     */
    public setWallSidesPaint(wallSidesPaint: RoomController.RoomPaint) {
        if (wallSidesPaint !== this.wallSidesPaint){
            const oldWallSidesPaint: RoomController.RoomPaint = this.wallSidesPaint;
            this.wallSidesPaint = wallSidesPaint;
            this.propertyChangeSupport.firePropertyChange(/* name */"WALL_SIDES_PAINT", oldWallSidesPaint, wallSidesPaint);
        }
    }

    /**
     * Returns whether the wall sides are colored, textured or unknown painted.
     * @return {RoomController.RoomPaint}
     */
    public getWallSidesPaint(): RoomController.RoomPaint {
        return this.wallSidesPaint;
    }

    /**
     * Sets the edited shininess of the wall sides.
     * @param {number} wallSidesShininess
     */
    public setWallSidesShininess(wallSidesShininess: number) {
        if (wallSidesShininess != null){
            wallSidesShininess = Math.fround(wallSidesShininess); // a Java Float holds a float (defect 390)
        }
        if (!Object.is(wallSidesShininess, this.wallSidesShininess)){
            const oldWallSidesShininess: number = this.wallSidesShininess;
            this.wallSidesShininess = wallSidesShininess;
            this.propertyChangeSupport.firePropertyChange(/* name */"WALL_SIDES_SHININESS", oldWallSidesShininess, wallSidesShininess);
        }
    }

    /**
     * Returns the edited shininess of the wall sides.
     * @return {number}
     */
    public getWallSidesShininess(): number {
        return this.wallSidesShininess;
    }

    /**
     * Controls the modification of selected rooms in edited home.
     */
    public modifyRooms() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        const selectedRooms: Array<Room> = Home.getRoomsSubList(oldSelection);
        if (!/* isEmpty */(selectedRooms.length == 0)){
            const name: string = this.getName();
            const areaVisible: boolean = this.getAreaVisible();
            const floorVisible: boolean = this.getFloorVisible();
            const floorPaint: RoomController.RoomPaint = this.getFloorPaint();
            const floorColor: number = floorPaint === RoomController.RoomPaint.COLORED ? this.getFloorColor() : null;
            const floorTexture: HomeTexture = floorPaint === RoomController.RoomPaint.TEXTURED ? this.getFloorTextureController().getTexture() : null;
            const floorShininess: number = this.getFloorShininess();
            const ceilingVisible: boolean = this.getCeilingVisible();
            const ceilingPaint: RoomController.RoomPaint = this.getCeilingPaint();
            const ceilingColor: number = ceilingPaint === RoomController.RoomPaint.COLORED ? this.getCeilingColor() : null;
            const ceilingTexture: HomeTexture = ceilingPaint === RoomController.RoomPaint.TEXTURED ? this.getCeilingTextureController().getTexture() : null;
            const ceilingShininess: number = this.getCeilingShininess();
            const ceilingFlat: boolean = this.getCeilingFlat();
            const wallSidesPaint: RoomController.RoomPaint = this.getWallSidesPaint();
            const wallSidesColor: number = wallSidesPaint === RoomController.RoomPaint.COLORED ? this.getWallSidesColor() : null;
            const wallSidesTexture: HomeTexture = wallSidesPaint === RoomController.RoomPaint.TEXTURED ? this.getWallSidesTextureController().getTexture() : null;
            const wallSidesShininess: number = this.getWallSidesShininess();
            const wallSidesBaseboardVisible: boolean = this.getWallSidesBaseboardController().getVisible();
            const wallSidesBaseboardThickness: number = this.getWallSidesBaseboardController().getThickness();
            const wallSidesBaseboardHeight: number = this.getWallSidesBaseboardController().getHeight();
            const wallSidesBaseboardPaint: BaseboardChoiceController.BaseboardPaint = this.getWallSidesBaseboardController().getPaint();
            const wallSidesBaseboardColor: number = wallSidesBaseboardPaint === BaseboardChoiceController.BaseboardPaint.COLORED ? this.getWallSidesBaseboardController().getColor() : null;
            const wallSidesBaseboardTexture: HomeTexture = wallSidesBaseboardPaint === BaseboardChoiceController.BaseboardPaint.TEXTURED ? this.getWallSidesBaseboardController().getTextureController().getTexture() : null;
            let selectedRoomsWallSides: Array<RoomController.WallSide> = this.getRoomsWallSides(selectedRooms, null);
            const modifiedRooms: RoomController.ModifiedRoom[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>selectedRooms.length));
            for(let i: number = 0; i < modifiedRooms.length; i++) {{
                modifiedRooms[i] = new RoomController.ModifiedRoom(/* get */selectedRooms[i]);
            };}
            const deletedWalls: Array<RoomController.ModifiedWall> = <any>([]);
            const addedWalls: Array<RoomController.ModifiedWall> = <any>([]);
            const newSelection: Array<Selectable> = <any>(oldSelection.slice(0));
            if (this.splitSurroundingWalls){
                if (this.splitWalls(selectedRoomsWallSides, deletedWalls, addedWalls, newSelection)){
                    this.home.setSelectedItems(newSelection);
                    selectedRoomsWallSides = this.getRoomsWallSides(selectedRooms, selectedRoomsWallSides);
                }
            }
            const modifiedWallSides: RoomController.ModifiedWallSide[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>selectedRoomsWallSides.length));
            for(let i: number = 0; i < modifiedWallSides.length; i++) {{
                modifiedWallSides[i] = new RoomController.ModifiedWallSide(/* get */selectedRoomsWallSides[i]);
            };}
            RoomController.doModifyRoomsAndWallSides(this.home, modifiedRooms, name, areaVisible, floorVisible, floorPaint, floorColor, floorTexture, floorShininess, ceilingVisible, ceilingPaint, ceilingColor, ceilingTexture, ceilingShininess, ceilingFlat, modifiedWallSides, this.preferences.getNewWallBaseboardThickness(), this.preferences.getNewWallBaseboardHeight(), wallSidesPaint, wallSidesColor, wallSidesTexture, wallSidesShininess, wallSidesBaseboardVisible, wallSidesBaseboardThickness, wallSidesBaseboardHeight, wallSidesBaseboardPaint, wallSidesBaseboardColor, wallSidesBaseboardTexture, null, null);
            if (this.undoSupport != null){
                this.undoSupport.postEdit(new RoomController.RoomsAndWallSidesModificationUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), /* toArray */newSelection.slice(0), modifiedRooms, name, areaVisible, floorVisible, floorPaint, floorColor, floorTexture, floorShininess, ceilingVisible, ceilingPaint, ceilingColor, ceilingTexture, ceilingShininess, ceilingFlat, modifiedWallSides, this.preferences.getNewWallBaseboardThickness(), this.preferences.getNewWallBaseboardHeight(), wallSidesPaint, wallSidesColor, wallSidesTexture, wallSidesShininess, wallSidesBaseboardVisible, wallSidesBaseboardThickness, wallSidesBaseboardHeight, wallSidesBaseboardPaint, wallSidesBaseboardColor, wallSidesBaseboardTexture, /* toArray */deletedWalls.slice(0), /* toArray */addedWalls.slice(0)));
            }
            if (name != null){
                this.preferences.addAutoCompletionString("RoomName", name);
            }
        }
    }

    /**
     * Splits walls that overfill on other rooms if needed and returns <code>false</code> if the operation wasn't needed.
     * @param {RoomController.WallSide[]} wallSides
     * @param {RoomController.ModifiedWall[]} deletedWalls
     * @param {RoomController.ModifiedWall[]} addedWalls
     * @param {*[]} selectedItems
     * @return {boolean}
     * @private
     */
    splitWalls(wallSides: Array<RoomController.WallSide>, deletedWalls: Array<RoomController.ModifiedWall>, addedWalls: Array<RoomController.ModifiedWall>, selectedItems: Array<Selectable>): boolean {
        let existingWalls: any = null;
        const newWalls: Array<Wall> = <any>([]);
        let splitWallSide: RoomController.WallSide;
        do {{
            splitWallSide = null;
            let firstWall: Wall = null;
            let secondWall: Wall = null;
            let deletedWall: RoomController.ModifiedWall = null;
            for(let i: number = 0; i < /* size */(<number>wallSides.length) && splitWallSide == null; i++) {{
                const wallSide: RoomController.WallSide = /* get */wallSides[i];
                const wall: Wall = wallSide.getWall();
                const arcExtent: number = wall.getArcExtent();
                if (arcExtent == null || /* floatValue */arcExtent === 0){
                    const wallArea: java.awt.geom.Area = new java.awt.geom.Area(this.getPath(wall.getPoints(), true));
                    for(let index = 0; index < wallSides.length; index++) {
                        let intersectedWallSide = wallSides[index];
                        {
                            const intersectedWall: Wall = intersectedWallSide.getWall();
                            if (wall !== intersectedWall){
                                const intersectedWallArea: java.awt.geom.Area = new java.awt.geom.Area(this.getPath(intersectedWall.getPoints(), true));
                                intersectedWallArea.intersect(wallArea);
                                if (!intersectedWallArea.isEmpty() && intersectedWallArea.isSingular()){
                                    const intersection: number[] = this.computeIntersection(wall.getXStart(), wall.getYStart(), wall.getXEnd(), wall.getYEnd(), intersectedWall.getXStart(), intersectedWall.getYStart(), intersectedWall.getXEnd(), intersectedWall.getYEnd());
                                    if (intersection != null){
                                        firstWall = <Wall>wall.duplicate();
                                        secondWall = <Wall>wall.duplicate();
                                        firstWall.setLevel(wall.getLevel());
                                        secondWall.setLevel(wall.getLevel());
                                        firstWall.setXEnd(intersection[0]);
                                        firstWall.setYEnd(intersection[1]);
                                        secondWall.setXStart(intersection[0]);
                                        secondWall.setYStart(intersection[1]);
                                        if (firstWall.getLength() > intersectedWall.getThickness() / 2 && secondWall.getLength() > intersectedWall.getThickness() / 2){
                                            if (deletedWalls == null){
                                                return true;
                                            }
                                            if (existingWalls == null){
                                                existingWalls = <any>({});
                                                for(let index1 = 0; index1 < wallSides.length; index1++) {
                                                    let side = wallSides[index1];
                                                    {
                                                        if (!/* containsKey */((m,k) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { return true; } return false; })(<any>existingWalls, side.getWall())){
                                                            /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>existingWalls, side.getWall(), new RoomController.ModifiedWall(side.getWall()));
                                                        }
                                                    }
                                                }
                                            }
                                            deletedWall = /* get */((m,k) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { return m.entries[i].value; } return null; })(<any>existingWalls, wall);
                                            const wallAtStart: Wall = wall.getWallAtStart();
                                            if (wallAtStart != null){
                                                firstWall.setWallAtStart(wallAtStart);
                                                if (wallAtStart.getWallAtEnd() === wall){
                                                    wallAtStart.setWallAtEnd(firstWall);
                                                } else {
                                                    wallAtStart.setWallAtStart(firstWall);
                                                }
                                            }
                                            const wallAtEnd: Wall = wall.getWallAtEnd();
                                            if (wallAtEnd != null){
                                                secondWall.setWallAtEnd(wallAtEnd);
                                                if (wallAtEnd.getWallAtEnd() === wall){
                                                    wallAtEnd.setWallAtEnd(secondWall);
                                                } else {
                                                    wallAtEnd.setWallAtStart(secondWall);
                                                }
                                            }
                                            firstWall.setWallAtEnd(secondWall);
                                            secondWall.setWallAtStart(firstWall);
                                            if (wall.getHeightAtEnd() != null){
                                                const heightAtIntersecion: number = Math.fround(RoomController.heightOf(wall) + Math.fround(Math.fround(Math.fround(wall.getHeightAtEnd() - wall.getHeight()) * Math.fround(java.awt.geom.Point2D.distance(wall.getXStart(), wall.getYStart(), intersection[0], intersection[1]))) / wall.getLength())); // float arithmetic (defect 391)
                                                firstWall.setHeightAtEnd(heightAtIntersecion);
                                                secondWall.setHeight(heightAtIntersecion);
                                            }
                                            splitWallSide = wallSide;
                                            break;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            };}
            if (splitWallSide != null){
                /* add */(newWalls.push(firstWall)>0);
                /* add */(newWalls.push(secondWall)>0);
                const splitWall: Wall = splitWallSide.getWall();
                if (/* contains */(this.home.getWalls().indexOf(<any>(splitWall)) >= 0)){
                    /* add */(deletedWalls.push(deletedWall)>0);
                } else {
                    for(let i: number = /* size */(<number>newWalls.length) - 1; i >= 0; i--) {{
                        if (/* get */newWalls[i] === splitWall){
                            /* remove */newWalls.splice(i, 1)[0];
                            break;
                        }
                    };}
                }
                if (/* remove */(a => { let index = a.indexOf(splitWall); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(selectedItems)){
                    /* add */(selectedItems.push(firstWall)>0);
                    /* add */(selectedItems.push(secondWall)>0);
                }
                /* remove */(a => { let index = a.indexOf(splitWallSide); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(wallSides);
                /* add */(wallSides.push(new RoomController.WallSide(firstWall, splitWallSide.getSide()))>0);
                /* add */(wallSides.push(new RoomController.WallSide(secondWall, splitWallSide.getSide()))>0);
                const sameWallSides: Array<RoomController.WallSide> = <any>([]);
                for(let i: number = /* size */(<number>wallSides.length) - 1; i >= 0; i--) {{
                    const wallSide: RoomController.WallSide = /* get */wallSides[i];
                    if (wallSide.getWall() === splitWall){
                        /* remove */wallSides.splice(i, 1)[0];
                        /* add */(sameWallSides.push(new RoomController.WallSide(firstWall, wallSide.getSide()))>0);
                        /* add */(sameWallSides.push(new RoomController.WallSide(secondWall, wallSide.getSide()))>0);
                    }
                };}
                /* addAll */((l1, l2) => l1.push.apply(l1, l2))(wallSides, sameWallSides);
            }
        }} while((splitWallSide != null));
        if (deletedWalls == null){
            return false;
        } else {
            for(let index = 0; index < newWalls.length; index++) {
                let newWall = newWalls[index];
                {
                    const addedWall: RoomController.ModifiedWall = new RoomController.ModifiedWall(newWall);
                    /* add */(addedWalls.push(addedWall)>0);
                    this.home.addWall(newWall);
                    newWall.setLevel(addedWall.getLevel());
                }
            }
            for(let index = 0; index < deletedWalls.length; index++) {
                let deletedWall = deletedWalls[index];
                {
                    this.home.deleteWall(deletedWall.getWall());
                }
            }
            return !/* isEmpty */(deletedWalls.length == 0);
        }
    }

    /**
     * Returns the height of <code>wall</code> as a <code>float</code>: Java unboxes <code>Wall.getHeight()</code> and throws a
     * NullPointerException for a wall that has none (defect 393).
     * @param {Wall} wall
     * @return {number}
     * @private
     */
    static heightOf(wall: Wall): number {
        const height: number = wall.getHeight();
        if (height == null){
            throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because the return value of "com.eteks.sweethome3d.model.Wall.getHeight()" is null');
        }
        return height;
    }

    /**
     * Returns the intersection between a line segment and a second line.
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
    computeIntersection(xPoint1: number, yPoint1: number, xPoint2: number, yPoint2: number, xPoint3: number, yPoint3: number, xPoint4: number, yPoint4: number): number[] {
        const point: number[] = PlanController.computeIntersection$float$float$float$float$float$float$float$float(xPoint1, yPoint1, xPoint2, yPoint2, xPoint3, yPoint3, xPoint4, yPoint4);
        if (java.awt.geom.Line2D.ptSegDistSq(xPoint1, yPoint1, xPoint2, yPoint2, point[0], point[1]) < 1.0E-7 && (Math.abs(xPoint1 - point[0]) > 1.0E-4 || Math.abs(yPoint1 - point[1]) > 1.0E-4) && (Math.abs(xPoint2 - point[0]) > 1.0E-4 || Math.abs(yPoint2 - point[1]) > 1.0E-4)){
            return point;
        } else {
            return null;
        }
    }

    /**
     * Modifies rooms and walls properties with the values in parameter.
     * @param {Home} home
     * @param {com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedRoom[]} modifiedRooms
     * @param {string} name
     * @param {boolean} areaVisible
     * @param {boolean} floorVisible
     * @param {RoomController.RoomPaint} floorPaint
     * @param {number} floorColor
     * @param {HomeTexture} floorTexture
     * @param {number} floorShininess
     * @param {boolean} ceilingVisible
     * @param {RoomController.RoomPaint} ceilingPaint
     * @param {number} ceilingColor
     * @param {HomeTexture} ceilingTexture
     * @param {number} ceilingShininess
     * @param {boolean} ceilingFlat
     * @param {com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedWallSide[]} modifiedWallSides
     * @param {number} newWallBaseboardThickness
     * @param {number} newWallBaseboardHeight
     * @param {RoomController.RoomPaint} wallSidesPaint
     * @param {number} wallSidesColor
     * @param {HomeTexture} wallSidesTexture
     * @param {number} wallSidesShininess
     * @param {boolean} wallSidesBaseboardVisible
     * @param {number} wallSidesBaseboardThickness
     * @param {number} wallSidesBaseboardHeight
     * @param {BaseboardChoiceController.BaseboardPaint} wallSidesBaseboardPaint
     * @param {number} wallSidesBaseboardColor
     * @param {HomeTexture} wallSidesBaseboardTexture
     * @param {com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedWall[]} deletedWalls
     * @param {com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedWall[]} addedWalls
     * @private
     */
    static doModifyRoomsAndWallSides(home: Home, modifiedRooms: RoomController.ModifiedRoom[], name: string, areaVisible: boolean, floorVisible: boolean, floorPaint: RoomController.RoomPaint, floorColor: number, floorTexture: HomeTexture, floorShininess: number, ceilingVisible: boolean, ceilingPaint: RoomController.RoomPaint, ceilingColor: number, ceilingTexture: HomeTexture, ceilingShininess: number, ceilingFlat: boolean, modifiedWallSides: RoomController.ModifiedWallSide[], newWallBaseboardThickness: number, newWallBaseboardHeight: number, wallSidesPaint: RoomController.RoomPaint, wallSidesColor: number, wallSidesTexture: HomeTexture, wallSidesShininess: number, wallSidesBaseboardVisible: boolean, wallSidesBaseboardThickness: number, wallSidesBaseboardHeight: number, wallSidesBaseboardPaint: BaseboardChoiceController.BaseboardPaint, wallSidesBaseboardColor: number, wallSidesBaseboardTexture: HomeTexture, deletedWalls: RoomController.ModifiedWall[], addedWalls: RoomController.ModifiedWall[]) {
        if (deletedWalls != null){
            for(let index = 0; index < addedWalls.length; index++) {
                let newWall = addedWalls[index];
                {
                    newWall.resetJoinedWalls();
                    home.addWall(newWall.getWall());
                    newWall.getWall().setLevel(newWall.getLevel());
                }
            }
            for(let index = 0; index < deletedWalls.length; index++) {
                let deletedWall = deletedWalls[index];
                {
                    home.deleteWall(deletedWall.getWall());
                }
            }
        }
        for(let index = 0; index < modifiedRooms.length; index++) {
            let modifiedRoom = modifiedRooms[index];
            {
                const room: Room = modifiedRoom.getRoom();
                if (name != null){
                    room.setName(name);
                }
                if (areaVisible != null){
                    room.setAreaVisible(areaVisible);
                }
                if (floorVisible != null){
                    room.setFloorVisible(floorVisible);
                }
                if (floorPaint != null){
                    switch((floorPaint)) {
                    case RoomController.RoomPaint.DEFAULT:
                        room.setFloorColor(null);
                        room.setFloorTexture(null);
                        break;
                    case RoomController.RoomPaint.COLORED:
                        room.setFloorColor(floorColor);
                        room.setFloorTexture(null);
                        break;
                    case RoomController.RoomPaint.TEXTURED:
                        room.setFloorColor(null);
                        room.setFloorTexture(floorTexture);
                        break;
                    }
                }
                if (floorShininess != null){
                    room.setFloorShininess(floorShininess);
                }
                if (ceilingVisible != null){
                    room.setCeilingVisible(ceilingVisible);
                }
                if (ceilingPaint != null){
                    switch((ceilingPaint)) {
                    case RoomController.RoomPaint.DEFAULT:
                        room.setCeilingColor(null);
                        room.setCeilingTexture(null);
                        break;
                    case RoomController.RoomPaint.COLORED:
                        room.setCeilingColor(ceilingColor);
                        room.setCeilingTexture(null);
                        break;
                    case RoomController.RoomPaint.TEXTURED:
                        room.setCeilingColor(null);
                        room.setCeilingTexture(ceilingTexture);
                        break;
                    }
                }
                if (ceilingShininess != null){
                    room.setCeilingShininess(ceilingShininess);
                }
                if (ceilingFlat != null){
                    room.setCeilingFlat(ceilingFlat);
                }
            }
        }
        for(let index = 0; index < modifiedWallSides.length; index++) {
            let modifiedWallSide = modifiedWallSides[index];
            {
                const wallSide: RoomController.WallSide = modifiedWallSide.getWallSide();
                const wall: Wall = wallSide.getWall();
                if (wallSide.getSide() === RoomController.WallSide.LEFT_SIDE){
                    if (wallSidesPaint != null){
                        switch((wallSidesPaint)) {
                        case RoomController.RoomPaint.DEFAULT:
                            wall.setLeftSideColor(null);
                            wall.setLeftSideTexture(null);
                            break;
                        case RoomController.RoomPaint.COLORED:
                            wall.setLeftSideColor(wallSidesColor);
                            wall.setLeftSideTexture(null);
                            break;
                        case RoomController.RoomPaint.TEXTURED:
                            wall.setLeftSideColor(null);
                            wall.setLeftSideTexture(wallSidesTexture);
                            break;
                        }
                    }
                    if (wallSidesShininess != null){
                        wall.setLeftSideShininess(wallSidesShininess);
                    }
                } else {
                    if (wallSidesPaint != null){
                        switch((wallSidesPaint)) {
                        case RoomController.RoomPaint.DEFAULT:
                            wall.setRightSideColor(null);
                            wall.setRightSideTexture(null);
                            break;
                        case RoomController.RoomPaint.COLORED:
                            wall.setRightSideColor(wallSidesColor);
                            wall.setRightSideTexture(null);
                            break;
                        case RoomController.RoomPaint.TEXTURED:
                            wall.setRightSideColor(null);
                            wall.setRightSideTexture(wallSidesTexture);
                            break;
                        }
                    }
                    if (wallSidesShininess != null){
                        wall.setRightSideShininess(wallSidesShininess);
                    }
                }
                if (wallSidesBaseboardVisible === false){
                    if (wallSide.getSide() === RoomController.WallSide.LEFT_SIDE){
                        wall.setLeftSideBaseboard(null);
                    } else {
                        wall.setRightSideBaseboard(null);
                    }
                } else {
                    let baseboard: Baseboard = wallSide.getSide() === RoomController.WallSide.LEFT_SIDE ? wall.getLeftSideBaseboard() : wall.getRightSideBaseboard();
                    if (wallSidesBaseboardVisible === true || baseboard != null){
                        const baseboardThickness: number = baseboard != null ? baseboard.getThickness() : newWallBaseboardThickness;
                        const baseboardHeight: number = baseboard != null ? baseboard.getHeight() : newWallBaseboardHeight;
                        let baseboardColor: number = baseboard != null ? baseboard.getColor() : null;
                        let baseboardTexture: HomeTexture = baseboard != null ? baseboard.getTexture() : null;
                        if (wallSidesBaseboardPaint != null){
                            switch((wallSidesBaseboardPaint)) {
                            case BaseboardChoiceController.BaseboardPaint.DEFAULT:
                                baseboardColor = null;
                                baseboardTexture = null;
                                break;
                            case BaseboardChoiceController.BaseboardPaint.COLORED:
                                if (wallSidesBaseboardColor != null){
                                    baseboardColor = wallSidesBaseboardColor;
                                }
                                baseboardTexture = null;
                                break;
                            case BaseboardChoiceController.BaseboardPaint.TEXTURED:
                                baseboardColor = null;
                                if (wallSidesBaseboardTexture != null){
                                    baseboardTexture = wallSidesBaseboardTexture;
                                }
                                break;
                            }
                        }
                        baseboard = Baseboard.getInstance(wallSidesBaseboardThickness != null ? wallSidesBaseboardThickness : baseboardThickness, wallSidesBaseboardHeight != null ? wallSidesBaseboardHeight : baseboardHeight, baseboardColor, baseboardTexture);
                        if (wallSide.getSide() === RoomController.WallSide.LEFT_SIDE){
                            wall.setLeftSideBaseboard(baseboard);
                        } else {
                            wall.setRightSideBaseboard(baseboard);
                        }
                    }
                }
            }
        }
    }

    /**
     * Restores room properties from the values stored in <code>modifiedRooms</code> and <code>modifiedWallSides</code>.
     * @param {Home} home
     * @param {com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedRoom[]} modifiedRooms
     * @param {com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedWallSide[]} modifiedWallSides
     * @param {com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedWall[]} deletedWalls
     * @param {com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedWall[]} addedWalls
     * @private
     */
    static undoModifyRoomsAndWallSides(home: Home, modifiedRooms: RoomController.ModifiedRoom[], modifiedWallSides: RoomController.ModifiedWallSide[], deletedWalls: RoomController.ModifiedWall[], addedWalls: RoomController.ModifiedWall[]) {
        for(let index = 0; index < modifiedRooms.length; index++) {
            let modifiedRoom = modifiedRooms[index];
            {
                modifiedRoom.reset();
            }
        }
        for(let index = 0; index < modifiedWallSides.length; index++) {
            let modifiedWallSide = modifiedWallSides[index];
            {
                modifiedWallSide.reset();
            }
        }
        for(let index = 0; index < addedWalls.length; index++) {
            let newWall = addedWalls[index];
            {
                home.deleteWall(newWall.getWall());
            }
        }
        for(let index = 0; index < deletedWalls.length; index++) {
            let deletedWall = deletedWalls[index];
            {
                deletedWall.resetJoinedWalls();
                home.addWall(deletedWall.getWall());
                deletedWall.getWall().setLevel(deletedWall.getLevel());
            }
        }
    }
}
RoomController["__class"] = "com.eteks.sweethome3d.viewcontroller.RoomController";
RoomController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace RoomController {

    /**
     * The possible values for {@linkplain #getFloorPaint() room paint type}.
     * @enum
     * @property {RoomController.RoomPaint} DEFAULT
     * @property {RoomController.RoomPaint} COLORED
     * @property {RoomController.RoomPaint} TEXTURED
     * @class
     */
    export enum RoomPaint {
        DEFAULT, COLORED, TEXTURED
    }

    /**
     * Undoable edit for rooms modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class RoomsAndWallSidesModificationUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        newSelection: Selectable[];

        modifiedRooms: RoomController.ModifiedRoom[];

        name: string;

        areaVisible: boolean;

        floorVisible: boolean;

        floorPaint: RoomController.RoomPaint;

        floorColor: number;

        floorTexture: HomeTexture;

        floorShininess: number;

        ceilingVisible: boolean;

        ceilingPaint: RoomController.RoomPaint;

        ceilingColor: number;

        ceilingTexture: HomeTexture;

        ceilingShininess: number;

        ceilingFlat: boolean;

        modifiedWallSides: RoomController.ModifiedWallSide[];

        newWallBaseboardHeight: number;

        newWallBaseboardThickness: number;

        wallSidesPaint: RoomController.RoomPaint;

        wallSidesColor: number;

        wallSidesTexture: HomeTexture;

        wallSidesShininess: number;

        wallSidesBaseboardVisible: boolean;

        wallSidesBaseboardThickness: number;

        wallSidesBaseboardHeight: number;

        wallSidesBaseboardPaint: BaseboardChoiceController.BaseboardPaint;

        wallSidesBaseboardColor: number;

        wallSidesBaseboardTexture: HomeTexture;

        deletedWalls: RoomController.ModifiedWall[];

        addedWalls: RoomController.ModifiedWall[];

        constructor(home: Home, preferences: any, oldSelection: Selectable[], newSelection: Selectable[], modifiedRooms: RoomController.ModifiedRoom[], name: string, areaVisible: boolean, floorVisible: boolean, floorPaint: RoomController.RoomPaint, floorColor: number, floorTexture: HomeTexture, floorShininess: number, ceilingVisible: boolean, ceilingPaint: RoomController.RoomPaint, ceilingColor: number, ceilingTexture: HomeTexture, ceilingShininess: number, ceilingFlat: boolean, modifiedWallSides: RoomController.ModifiedWallSide[], newWallBaseboardThickness: number, newWallBaseboardHeight: number, wallSidesPaint: RoomController.RoomPaint, wallSidesColor: number, wallSidesTexture: HomeTexture, wallSidesShininess: number, wallSidesBaseboardVisible: boolean, wallSidesBaseboardThickness: number, wallSidesBaseboardHeight: number, wallSidesBaseboardPaint: BaseboardChoiceController.BaseboardPaint, wallSidesBaseboardColor: number, wallSidesBaseboardTexture: HomeTexture, deletedWalls: RoomController.ModifiedWall[], addedWalls: RoomController.ModifiedWall[]) {
            super(preferences, RoomController, "undoModifyRoomsName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.newSelection === undefined) { this.newSelection = null; }
            if (this.modifiedRooms === undefined) { this.modifiedRooms = null; }
            if (this.name === undefined) { this.name = null; }
            if (this.areaVisible === undefined) { this.areaVisible = null; }
            if (this.floorVisible === undefined) { this.floorVisible = null; }
            if (this.floorPaint === undefined) { this.floorPaint = null; }
            if (this.floorColor === undefined) { this.floorColor = null; }
            if (this.floorTexture === undefined) { this.floorTexture = null; }
            if (this.floorShininess === undefined) { this.floorShininess = null; }
            if (this.ceilingVisible === undefined) { this.ceilingVisible = null; }
            if (this.ceilingPaint === undefined) { this.ceilingPaint = null; }
            if (this.ceilingColor === undefined) { this.ceilingColor = null; }
            if (this.ceilingTexture === undefined) { this.ceilingTexture = null; }
            if (this.ceilingShininess === undefined) { this.ceilingShininess = null; }
            if (this.ceilingFlat === undefined) { this.ceilingFlat = null; }
            if (this.modifiedWallSides === undefined) { this.modifiedWallSides = null; }
            if (this.newWallBaseboardHeight === undefined) { this.newWallBaseboardHeight = 0; }
            if (this.newWallBaseboardThickness === undefined) { this.newWallBaseboardThickness = 0; }
            if (this.wallSidesPaint === undefined) { this.wallSidesPaint = null; }
            if (this.wallSidesColor === undefined) { this.wallSidesColor = null; }
            if (this.wallSidesTexture === undefined) { this.wallSidesTexture = null; }
            if (this.wallSidesShininess === undefined) { this.wallSidesShininess = null; }
            if (this.wallSidesBaseboardVisible === undefined) { this.wallSidesBaseboardVisible = null; }
            if (this.wallSidesBaseboardThickness === undefined) { this.wallSidesBaseboardThickness = null; }
            if (this.wallSidesBaseboardHeight === undefined) { this.wallSidesBaseboardHeight = null; }
            if (this.wallSidesBaseboardPaint === undefined) { this.wallSidesBaseboardPaint = null; }
            if (this.wallSidesBaseboardColor === undefined) { this.wallSidesBaseboardColor = null; }
            if (this.wallSidesBaseboardTexture === undefined) { this.wallSidesBaseboardTexture = null; }
            if (this.deletedWalls === undefined) { this.deletedWalls = null; }
            if (this.addedWalls === undefined) { this.addedWalls = null; }
            this.home = home;
            this.oldSelection = oldSelection;
            this.newSelection = newSelection;
            this.modifiedRooms = modifiedRooms;
            this.name = name;
            this.areaVisible = areaVisible;
            this.floorVisible = floorVisible;
            this.floorPaint = floorPaint;
            this.floorColor = floorColor;
            this.floorTexture = floorTexture;
            this.floorShininess = floorShininess;
            this.ceilingVisible = ceilingVisible;
            this.ceilingPaint = ceilingPaint;
            this.ceilingColor = ceilingColor;
            this.ceilingTexture = ceilingTexture;
            this.ceilingShininess = ceilingShininess;
            this.ceilingFlat = ceilingFlat;
            this.modifiedWallSides = modifiedWallSides;
            this.newWallBaseboardThickness = newWallBaseboardThickness;
            this.newWallBaseboardHeight = newWallBaseboardHeight;
            this.wallSidesPaint = wallSidesPaint;
            this.wallSidesColor = wallSidesColor;
            this.wallSidesTexture = wallSidesTexture;
            this.wallSidesShininess = wallSidesShininess;
            this.wallSidesBaseboardVisible = wallSidesBaseboardVisible;
            this.wallSidesBaseboardThickness = wallSidesBaseboardThickness;
            this.wallSidesBaseboardHeight = wallSidesBaseboardHeight;
            this.wallSidesBaseboardPaint = wallSidesBaseboardPaint;
            this.wallSidesBaseboardColor = wallSidesBaseboardColor;
            this.wallSidesBaseboardTexture = wallSidesBaseboardTexture;
            this.deletedWalls = deletedWalls;
            this.addedWalls = addedWalls;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            RoomController.undoModifyRoomsAndWallSides(this.home, this.modifiedRooms, this.modifiedWallSides, this.deletedWalls, this.addedWalls);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            RoomController.doModifyRoomsAndWallSides(this.home, this.modifiedRooms, this.name, this.areaVisible, this.floorVisible, this.floorPaint, this.floorColor, this.floorTexture, this.floorShininess, this.ceilingVisible, this.ceilingPaint, this.ceilingColor, this.ceilingTexture, this.ceilingShininess, this.ceilingFlat, this.modifiedWallSides, this.newWallBaseboardThickness, this.newWallBaseboardHeight, this.wallSidesPaint, this.wallSidesColor, this.wallSidesTexture, this.wallSidesShininess, this.wallSidesBaseboardVisible, this.wallSidesBaseboardThickness, this.wallSidesBaseboardHeight, this.wallSidesBaseboardPaint, this.wallSidesBaseboardColor, this.wallSidesBaseboardTexture, this.deletedWalls, this.addedWalls);
            this.home.setSelectedItems(/* asList */this.newSelection.slice(0));
        }
    }
    RoomsAndWallSidesModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.RoomController.RoomsAndWallSidesModificationUndoableEdit";
    RoomsAndWallSidesModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Stores the current properties values of a modified room.
     * @param {Room} room
     * @class
     */
    export class ModifiedRoom {
        room: Room;

        name: string;

        areaVisible: boolean;

        floorVisible: boolean;

        floorColor: number;

        floorTexture: HomeTexture;

        floorShininess: number;

        ceilingVisible: boolean;

        ceilingColor: number;

        ceilingTexture: HomeTexture;

        ceilingShininess: number;

        ceilingFlat: boolean;

        public constructor(room: Room) {
            if (this.room === undefined) { this.room = null; }
            if (this.name === undefined) { this.name = null; }
            if (this.areaVisible === undefined) { this.areaVisible = false; }
            if (this.floorVisible === undefined) { this.floorVisible = false; }
            if (this.floorColor === undefined) { this.floorColor = null; }
            if (this.floorTexture === undefined) { this.floorTexture = null; }
            if (this.floorShininess === undefined) { this.floorShininess = 0; }
            if (this.ceilingVisible === undefined) { this.ceilingVisible = false; }
            if (this.ceilingColor === undefined) { this.ceilingColor = null; }
            if (this.ceilingTexture === undefined) { this.ceilingTexture = null; }
            if (this.ceilingShininess === undefined) { this.ceilingShininess = 0; }
            if (this.ceilingFlat === undefined) { this.ceilingFlat = false; }
            this.room = room;
            this.name = room.getName();
            this.areaVisible = room.isAreaVisible();
            this.floorVisible = room.isFloorVisible();
            this.floorColor = room.getFloorColor();
            this.floorTexture = room.getFloorTexture();
            this.floorShininess = room.getFloorShininess();
            this.ceilingVisible = room.isCeilingVisible();
            this.ceilingColor = room.getCeilingColor();
            this.ceilingTexture = room.getCeilingTexture();
            this.ceilingShininess = room.getCeilingShininess();
            this.ceilingFlat = room.isCeilingFlat();
        }

        public getRoom(): Room {
            return this.room;
        }

        public reset() {
            this.room.setName(this.name);
            this.room.setAreaVisible(this.areaVisible);
            this.room.setFloorVisible(this.floorVisible);
            this.room.setFloorColor(this.floorColor);
            this.room.setFloorTexture(this.floorTexture);
            this.room.setFloorShininess(this.floorShininess);
            this.room.setCeilingVisible(this.ceilingVisible);
            this.room.setCeilingColor(this.ceilingColor);
            this.room.setCeilingTexture(this.ceilingTexture);
            this.room.setCeilingShininess(this.ceilingShininess);
            this.room.setCeilingFlat(this.ceilingFlat);
        }
    }
    ModifiedRoom["__class"] = "com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedRoom";


    /**
     * A wall side.
     * @param {Wall} wall
     * @param {number} side
     * @class
     */
    export class WallSide {
        public static LEFT_SIDE: number = 0;

        public static RIGHT_SIDE: number = 1;

        wall: Wall;

        side: number;

        wallAtStart: Wall;

        wallAtEnd: Wall;

        joinedAtEndOfWallAtStart: boolean;

        joinedAtStartOfWallAtEnd: boolean;

        public constructor(wall: Wall, side: number) {
            if (this.wall === undefined) { this.wall = null; }
            if (this.side === undefined) { this.side = 0; }
            if (this.wallAtStart === undefined) { this.wallAtStart = null; }
            if (this.wallAtEnd === undefined) { this.wallAtEnd = null; }
            if (this.joinedAtEndOfWallAtStart === undefined) { this.joinedAtEndOfWallAtStart = false; }
            if (this.joinedAtStartOfWallAtEnd === undefined) { this.joinedAtStartOfWallAtEnd = false; }
            this.wall = wall;
            this.side = side;
            this.wallAtStart = wall.getWallAtStart();
            this.joinedAtEndOfWallAtStart = this.wallAtStart != null && this.wallAtStart.getWallAtEnd() === wall;
            this.wallAtEnd = wall.getWallAtEnd();
            this.joinedAtStartOfWallAtEnd = this.wallAtEnd != null && this.wallAtEnd.getWallAtStart() === wall;
        }

        public getWall(): Wall {
            return this.wall;
        }

        public getSide(): number {
            return this.side;
        }

        public getWallAtStart(): Wall {
            return this.wallAtStart;
        }

        public getWallAtEnd(): Wall {
            return this.wallAtEnd;
        }

        public isJoinedAtEndOfWallAtStart(): boolean {
            return this.joinedAtEndOfWallAtStart;
        }

        public isJoinedAtStartOfWallAtEnd(): boolean {
            return this.joinedAtStartOfWallAtEnd;
        }
    }
    WallSide["__class"] = "com.eteks.sweethome3d.viewcontroller.RoomController.WallSide";


    /**
     * A modified wall.
     * @param {Wall} wall
     * @class
     */
    export class ModifiedWall {
        wall: Wall;

        level: Level;

        wallAtStart: Wall;

        wallAtEnd: Wall;

        joinedAtEndOfWallAtStart: boolean;

        joinedAtStartOfWallAtEnd: boolean;

        public constructor(wall: Wall) {
            if (this.wall === undefined) { this.wall = null; }
            if (this.level === undefined) { this.level = null; }
            if (this.wallAtStart === undefined) { this.wallAtStart = null; }
            if (this.wallAtEnd === undefined) { this.wallAtEnd = null; }
            if (this.joinedAtEndOfWallAtStart === undefined) { this.joinedAtEndOfWallAtStart = false; }
            if (this.joinedAtStartOfWallAtEnd === undefined) { this.joinedAtStartOfWallAtEnd = false; }
            this.wall = wall;
            this.level = wall.getLevel();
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

        public resetJoinedWalls() {
            if (this.wallAtStart != null){
                this.wall.setWallAtStart(this.wallAtStart);
                if (this.joinedAtEndOfWallAtStart){
                    this.wallAtStart.setWallAtEnd(this.wall);
                } else {
                    this.wallAtStart.setWallAtStart(this.wall);
                }
            }
            if (this.wallAtEnd != null){
                this.wall.setWallAtEnd(this.wallAtEnd);
                if (this.joinedAtStartOfWallAtEnd){
                    this.wallAtEnd.setWallAtStart(this.wall);
                } else {
                    this.wallAtEnd.setWallAtEnd(this.wall);
                }
            }
        }
    }
    ModifiedWall["__class"] = "com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedWall";


    /**
     * Stores the current properties values of a modified wall side.
     * @param {RoomController.WallSide} wallSide
     * @class
     */
    export class ModifiedWallSide {
        wallSide: RoomController.WallSide;

        wallColor: number;

        wallTexture: HomeTexture;

        wallShininess: number;

        wallBaseboard: Baseboard;

        public constructor(wallSide: RoomController.WallSide) {
            if (this.wallSide === undefined) { this.wallSide = null; }
            if (this.wallColor === undefined) { this.wallColor = null; }
            if (this.wallTexture === undefined) { this.wallTexture = null; }
            if (this.wallShininess === undefined) { this.wallShininess = null; }
            if (this.wallBaseboard === undefined) { this.wallBaseboard = null; }
            this.wallSide = wallSide;
            const wall: Wall = wallSide.getWall();
            if (wallSide.getSide() === RoomController.WallSide.LEFT_SIDE){
                this.wallColor = wall.getLeftSideColor();
                this.wallTexture = wall.getLeftSideTexture();
                this.wallShininess = wall.getLeftSideShininess();
                this.wallBaseboard = wall.getLeftSideBaseboard();
            } else {
                this.wallColor = wall.getRightSideColor();
                this.wallTexture = wall.getRightSideTexture();
                this.wallShininess = wall.getRightSideShininess();
                this.wallBaseboard = wall.getRightSideBaseboard();
            }
        }

        public getWallSide(): RoomController.WallSide {
            return this.wallSide;
        }

        public reset() {
            const wall: Wall = this.wallSide.getWall();
            if (this.wallSide.getSide() === RoomController.WallSide.LEFT_SIDE){
                wall.setLeftSideColor(this.wallColor);
                wall.setLeftSideTexture(this.wallTexture);
                wall.setLeftSideShininess(this.wallShininess);
                wall.setLeftSideBaseboard(this.wallBaseboard);
            } else {
                wall.setRightSideColor(this.wallColor);
                wall.setRightSideTexture(this.wallTexture);
                wall.setRightSideShininess(this.wallShininess);
                wall.setRightSideBaseboard(this.wallBaseboard);
            }
            const wallAtStart: Wall = this.wallSide.getWallAtStart();
            if (wallAtStart != null){
                wall.setWallAtStart(wallAtStart);
                if (this.wallSide.isJoinedAtEndOfWallAtStart()){
                    wallAtStart.setWallAtEnd(wall);
                } else {
                    wallAtStart.setWallAtStart(wall);
                }
            }
            const wallAtEnd: Wall = this.wallSide.getWallAtEnd();
            if (wallAtEnd != null){
                wall.setWallAtEnd(wallAtEnd);
                if (this.wallSide.isJoinedAtStartOfWallAtEnd()){
                    wallAtEnd.setWallAtStart(wall);
                } else {
                    wallAtEnd.setWallAtEnd(wall);
                }
            }
        }
    }
    ModifiedWallSide["__class"] = "com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedWallSide";


    export class RoomController$0 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.setFloorPaint(RoomController.RoomPaint.TEXTURED);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class RoomController$1 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.setCeilingPaint(RoomController.RoomPaint.TEXTURED);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class RoomController$2 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.setWallSidesPaint(RoomController.RoomPaint.TEXTURED);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }

}


