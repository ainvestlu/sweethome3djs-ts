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
 * A MVC controller for room view.
 * @author Emmanuel Puybaret
 */
class RoomController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.RoomController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly contentManager: ContentManager | null;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport | null;

    private floorTextureController: TextureChoiceController | null = null;

    private ceilingTextureController: TextureChoiceController | null = null;

    private wallSidesTextureController: TextureChoiceController | null = null;

    private wallSidesBaseboardController: BaseboardChoiceController | null = null;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private roomView: DialogView | null = null;

    private name: string | null = null;

    private areaVisible: boolean | null = null;

    private floorVisible: boolean | null = null;

    private floorColor: number | null = null;

    private floorPaint: RoomController.RoomPaint | null = null;

    private floorShininess: number | null = null;

    private ceilingVisible: boolean | null = null;

    private ceilingColor: number | null = null;

    private ceilingPaint: RoomController.RoomPaint | null = null;

    private ceilingShininess: number | null = null;

    private ceilingFlat: boolean | null = null;

    private wallSidesEditable: boolean = false;

    private splitSurroundingWalls: boolean = false;

    private splitSurroundingWallsNeeded: boolean = false;

    private wallSidesColor: number | null = null;

    private wallSidesPaint: RoomController.RoomPaint | null = null;

    private wallSidesShininess: number | null = null;

    /** Creates the controller of room view with undo support. */
    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null,
                       undoSupport: javax.swing.undo.UndoableEditSupport | null) {
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);

        this.updateProperties();
    }

    /** Returns the texture controller of the room floor. */
    public getFloorTextureController(): TextureChoiceController {
        // Create sub controller lazily only once it's needed
        if (this.floorTextureController == null) {
            this.floorTextureController = new TextureChoiceController(this.preferences.getLocalizedString(RoomController, "floorTextureTitle"),
                this.preferences, this.viewFactory, this.contentManager);
            this.floorTextureController.addPropertyChangeListener("TEXTURE", () => this.setFloorPaint(RoomController.RoomPaint.TEXTURED));
        }
        return this.floorTextureController;
    }

    /** Returns the texture controller of the room ceiling. */
    public getCeilingTextureController(): TextureChoiceController {
        // Create sub controller lazily only once it's needed
        if (this.ceilingTextureController == null) {
            this.ceilingTextureController = new TextureChoiceController(this.preferences.getLocalizedString(RoomController, "ceilingTextureTitle"),
                this.preferences, this.viewFactory, this.contentManager);
            this.ceilingTextureController.addPropertyChangeListener("TEXTURE", () => this.setCeilingPaint(RoomController.RoomPaint.TEXTURED));
        }
        return this.ceilingTextureController;
    }

    /** Returns the texture controller of the room wall sides. */
    public getWallSidesTextureController(): TextureChoiceController {
        // Create sub controller lazily only once it's needed
        if (this.wallSidesTextureController == null) {
            this.wallSidesTextureController = new TextureChoiceController(this.preferences.getLocalizedString(RoomController, "wallSidesTextureTitle"),
                this.preferences, this.viewFactory, this.contentManager);
            this.wallSidesTextureController.addPropertyChangeListener("TEXTURE", () => this.setWallSidesPaint(RoomController.RoomPaint.TEXTURED));
        }
        return this.wallSidesTextureController;
    }

    /** Returns the controller of the wall sides baseboard. */
    public getWallSidesBaseboardController(): BaseboardChoiceController {
        // Create sub controller lazily only once it's needed
        if (this.wallSidesBaseboardController == null) {
            this.wallSidesBaseboardController = new BaseboardChoiceController(this.preferences, this.viewFactory, this.contentManager);
        }
        return this.wallSidesBaseboardController;
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        // Create view lazily only once it's needed
        if (this.roomView == null) {
            this.roomView = this.viewFactory.createRoomView(this.preferences, this);
        }
        return this.roomView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: RoomController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.RoomController$Property.name()" because "property" is null'); // defect 388
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: RoomController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.RoomController$Property.name()" because "property" is null'); // defect 388
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /**
     * Returns <code>true</code> if the given <code>property</code> is editable.
     * Depending on whether a property is editable or not, the view associated to this controller
     * may render it differently.
     * The implementation of this method always returns <code>true</code> except for <code>WALL</code> properties.
     */
    public isPropertyEditable(property: RoomController.Property): boolean {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.RoomController$Property.ordinal()" because "property" is null'); // defect 394
        }
        switch (property) {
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

    /** Updates edited properties from selected rooms in the home edited by this controller. */
    protected updateProperties(): void {
        const selectedRooms: Room[] = Home.getRoomsSubList(this.home.getSelectedItems());
        if (selectedRooms.length === 0) {
            this.setAreaVisible(null); // Nothing to edit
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
            // Search the common properties among selected rooms
            const firstRoom: Room = selectedRooms[0];

            let name: string | null = firstRoom.getName();
            if (name != null) {
                for (let i = 1; i < selectedRooms.length; i++) {
                    if (name !== selectedRooms[i].getName()) {
                        name = null;
                        break;
                    }
                }
            }
            this.setName(name);

            // Search the common areaVisible value among rooms
            let areaVisible: boolean | null = firstRoom.isAreaVisible();
            for (let i = 1; i < selectedRooms.length; i++) {
                if (areaVisible !== selectedRooms[i].isAreaVisible()) {
                    areaVisible = null;
                    break;
                }
            }
            this.setAreaVisible(areaVisible);

            // Search the common floorVisible value among rooms
            let floorVisible: boolean | null = firstRoom.isFloorVisible();
            for (let i = 1; i < selectedRooms.length; i++) {
                if (floorVisible !== selectedRooms[i].isFloorVisible()) {
                    floorVisible = null;
                    break;
                }
            }
            this.setFloorVisible(floorVisible);

            // Search the common floor color among rooms
            let floorColor: number | null = firstRoom.getFloorColor();
            if (floorColor != null) {
                for (let i = 1; i < selectedRooms.length; i++) {
                    if (floorColor !== selectedRooms[i].getFloorColor()) {
                        floorColor = null;
                        break;
                    }
                }
            }
            this.setFloorColor(floorColor);

            // Search the common floor texture among rooms
            let floorTexture: HomeTexture | null = firstRoom.getFloorTexture();
            if (floorTexture != null) {
                for (let i = 1; i < selectedRooms.length; i++) {
                    if (!floorTexture.equals(selectedRooms[i].getFloorTexture())) {
                        floorTexture = null;
                        break;
                    }
                }
            }
            this.getFloorTextureController().setTexture(floorTexture);

            let defaultColorsAndTextures = true;
            for (let i = 0; i < selectedRooms.length; i++) {
                const room: Room = selectedRooms[i];
                if (room.getFloorColor() != null || room.getFloorTexture() != null) {
                    defaultColorsAndTextures = false;
                    break;
                }
            }

            if (floorColor != null) {
                this.setFloorPaint(RoomController.RoomPaint.COLORED);
            } else if (floorTexture != null) {
                this.setFloorPaint(RoomController.RoomPaint.TEXTURED);
            } else if (defaultColorsAndTextures) {
                this.setFloorPaint(RoomController.RoomPaint.DEFAULT);
            } else {
                this.setFloorPaint(null);
            }

            // Search the common floor shininess among rooms
            let floorShininess: number | null = firstRoom.getFloorShininess();
            for (let i = 1; i < selectedRooms.length; i++) {
                if (!Object.is(floorShininess, selectedRooms[i].getFloorShininess())) { // Float.equals (defect 389)
                    floorShininess = null;
                    break;
                }
            }
            this.setFloorShininess(floorShininess);

            // Search the common ceilingVisible value among rooms
            let ceilingVisible: boolean | null = firstRoom.isCeilingVisible();
            for (let i = 1; i < selectedRooms.length; i++) {
                if (ceilingVisible !== selectedRooms[i].isCeilingVisible()) {
                    ceilingVisible = null;
                    break;
                }
            }
            this.setCeilingVisible(ceilingVisible);

            // Search the common ceiling color among rooms
            let ceilingColor: number | null = firstRoom.getCeilingColor();
            if (ceilingColor != null) {
                for (let i = 1; i < selectedRooms.length; i++) {
                    if (ceilingColor !== selectedRooms[i].getCeilingColor()) {
                        ceilingColor = null;
                        break;
                    }
                }
            }
            this.setCeilingColor(ceilingColor);

            // Search the common ceiling texture among rooms
            let ceilingTexture: HomeTexture | null = firstRoom.getCeilingTexture();
            if (ceilingTexture != null) {
                for (let i = 1; i < selectedRooms.length; i++) {
                    if (!ceilingTexture.equals(selectedRooms[i].getCeilingTexture())) {
                        ceilingTexture = null;
                        break;
                    }
                }
            }
            this.getCeilingTextureController().setTexture(ceilingTexture);

            defaultColorsAndTextures = true;
            for (let i = 0; i < selectedRooms.length; i++) {
                const room: Room = selectedRooms[i];
                if (room.getCeilingColor() != null || room.getCeilingTexture() != null) {
                    defaultColorsAndTextures = false;
                    break;
                }
            }

            if (ceilingColor != null) {
                this.setCeilingPaint(RoomController.RoomPaint.COLORED);
            } else if (ceilingTexture != null) {
                this.setCeilingPaint(RoomController.RoomPaint.TEXTURED);
            } else if (defaultColorsAndTextures) {
                this.setCeilingPaint(RoomController.RoomPaint.DEFAULT);
            } else {
                this.setCeilingPaint(null);
            }

            // Search the common ceiling shininess among rooms
            let ceilingShininess: number | null = firstRoom.getCeilingShininess();
            for (let i = 1; i < selectedRooms.length; i++) {
                if (!Object.is(ceilingShininess, selectedRooms[i].getCeilingShininess())) { // Float.equals (defect 389)
                    ceilingShininess = null;
                    break;
                }
            }
            this.setCeilingShininess(ceilingShininess);

            // Search the common ceilingFlat value among rooms
            let ceilingFlat: boolean | null = firstRoom.isCeilingFlat();
            for (let i = 1; i < selectedRooms.length; i++) {
                if (ceilingFlat !== selectedRooms[i].isCeilingFlat()) {
                    ceilingFlat = null;
                    break;
                }
            }
            this.setCeilingFlat(ceilingFlat);
        }

        const wallSides: RoomController.WallSide[] = this.getRoomsWallSides(selectedRooms, null);
        const wallSidesBaseboardController: BaseboardChoiceController = this.getWallSidesBaseboardController();
        if (wallSides.length === 0) {
            this.wallSidesEditable = this.splitSurroundingWallsNeeded = this.splitSurroundingWalls = false;
            this.setWallSidesColor(null);
            this.setWallSidesPaint(null);
            this.setWallSidesShininess(null);
            wallSidesBaseboardController.setVisible(null);
            wallSidesBaseboardController.setThickness(null);
            wallSidesBaseboardController.setHeight(null);
            wallSidesBaseboardController.setColor(null);
            wallSidesBaseboardController.getTextureController().setTexture(null);
            wallSidesBaseboardController.setPaint(null);
        } else {
            this.wallSidesEditable = true;
            this.splitSurroundingWallsNeeded = this.splitWalls(wallSides, null);
            this.splitSurroundingWalls = false;
            const firstWallSide: RoomController.WallSide = wallSides[0];

            // Search the common wall color among wall sides
            let wallSidesColor: number | null = firstWallSide.getColor();
            if (wallSidesColor != null) {
                for (let i = 1; i < wallSides.length; i++) {
                    if (wallSidesColor !== wallSides[i].getColor()) {
                        wallSidesColor = null;
                        break;
                    }
                }
            }
            this.setWallSidesColor(wallSidesColor);

            // Search the common wall texture among wall sides
            let wallSidesTexture: HomeTexture | null = firstWallSide.getTexture();
            if (wallSidesTexture != null) {
                for (let i = 1; i < wallSides.length; i++) {
                    if (!wallSidesTexture.equals(wallSides[i].getTexture())) {
                        wallSidesTexture = null;
                        break;
                    }
                }
            }
            this.getWallSidesTextureController().setTexture(wallSidesTexture);

            let defaultColorsAndTextures = true;
            for (let i = 0; i < wallSides.length; i++) {
                const wallSide: RoomController.WallSide = wallSides[i];
                if (wallSide.getColor() != null || wallSide.getTexture() != null) {
                    defaultColorsAndTextures = false;
                    break;
                }
            }

            if (wallSidesColor != null) {
                this.setWallSidesPaint(RoomController.RoomPaint.COLORED);
            } else if (wallSidesTexture != null) {
                this.setWallSidesPaint(RoomController.RoomPaint.TEXTURED);
            } else if (defaultColorsAndTextures) {
                this.setWallSidesPaint(RoomController.RoomPaint.DEFAULT);
            } else {
                this.setWallSidesPaint(null);
            }

            // Search the common wall sides shininess among wall sides
            let wallSidesShininess: number | null = firstWallSide.getShininess();
            for (let i = 1; i < wallSides.length; i++) {
                if (!Object.is(wallSidesShininess, wallSides[i].getShininess())) { // Float.equals (defect 389)
                    wallSidesShininess = null;
                    break;
                }
            }
            this.setWallSidesShininess(wallSidesShininess);

            const firstWallSideBaseboard: Baseboard | null = firstWallSide.getBaseboard();
            let wallSidesBaseboardVisible: boolean | null = firstWallSideBaseboard != null;
            for (let i = 1; i < wallSides.length; i++) {
                if (wallSidesBaseboardVisible !== (wallSides[i].getBaseboard() != null)) {
                    wallSidesBaseboardVisible = null;
                    break;
                }
            }
            wallSidesBaseboardController.setVisible(wallSidesBaseboardVisible);

            // Search the common baseboard thickness among walls
            let wallSidesBaseboardThickness: number | null = firstWallSideBaseboard != null
                ? firstWallSideBaseboard.getThickness() : this.preferences.getNewWallBaseboardThickness();
            for (let i = 1; i < wallSides.length; i++) {
                const baseboard: Baseboard | null = wallSides[i].getBaseboard();
                if (!Object.is(wallSidesBaseboardThickness, baseboard != null ? baseboard.getThickness() : this.preferences.getNewWallBaseboardThickness())) { // Float.equals (defect 389)
                    wallSidesBaseboardThickness = null;
                    break;
                }
            }
            wallSidesBaseboardController.setThickness(wallSidesBaseboardThickness);

            // Search the common baseboard height among walls
            let wallSidesBaseboardHeight: number | null = firstWallSideBaseboard != null
                ? firstWallSideBaseboard.getHeight() : this.preferences.getNewWallBaseboardHeight();
            for (let i = 1; i < wallSides.length; i++) {
                const baseboard: Baseboard | null = wallSides[i].getBaseboard();
                if (!Object.is(wallSidesBaseboardHeight, baseboard != null ? baseboard.getHeight() : this.preferences.getNewWallBaseboardHeight())) { // Float.equals (defect 389)
                    wallSidesBaseboardHeight = null;
                    break;
                }
            }
            wallSidesBaseboardController.setHeight(wallSidesBaseboardHeight);

            // Search the maximum height among walls
            let maxBaseboardHeight: number = RoomController.maxHeightOf(firstWallSide.getWall());
            for (let i = 1; i < wallSides.length; i++) {
                maxBaseboardHeight = Math.max(maxBaseboardHeight, RoomController.maxHeightOf(wallSides[i].getWall()));
            }
            wallSidesBaseboardController.setMaxHeight(maxBaseboardHeight);

            // Search the common baseboard color among walls
            let wallSidesBaseboardColor: number | null = firstWallSideBaseboard != null ? firstWallSideBaseboard.getColor() : null;
            if (wallSidesBaseboardColor != null) {
                for (let i = 1; i < wallSides.length; i++) {
                    const baseboard: Baseboard | null = wallSides[i].getBaseboard();
                    if (baseboard == null || wallSidesBaseboardColor !== baseboard.getColor()) {
                        wallSidesBaseboardColor = null;
                        break;
                    }
                }
            }
            wallSidesBaseboardController.setColor(wallSidesBaseboardColor);

            // Search the common baseboard texture among walls
            let wallSidesBaseboardTexture: HomeTexture | null = firstWallSideBaseboard != null ? firstWallSideBaseboard.getTexture() : null;
            if (wallSidesBaseboardTexture != null) {
                for (let i = 1; i < wallSides.length; i++) {
                    const baseboard: Baseboard | null = wallSides[i].getBaseboard();
                    if (baseboard == null || !wallSidesBaseboardTexture.equals(baseboard.getTexture())) {
                        wallSidesBaseboardTexture = null;
                        break;
                    }
                }
            }
            wallSidesBaseboardController.getTextureController().setTexture(wallSidesBaseboardTexture);

            defaultColorsAndTextures = true;
            for (let i = 0; i < wallSides.length; i++) {
                const baseboard: Baseboard | null = wallSides[i].getBaseboard();
                if (baseboard != null && (baseboard.getColor() != null || baseboard.getTexture() != null)) {
                    defaultColorsAndTextures = false;
                    break;
                }
            }

            if (wallSidesBaseboardColor != null) {
                wallSidesBaseboardController.setPaint(BaseboardChoiceController.BaseboardPaint.COLORED);
            } else if (wallSidesBaseboardTexture != null) {
                wallSidesBaseboardController.setPaint(BaseboardChoiceController.BaseboardPaint.TEXTURED);
            } else if (defaultColorsAndTextures) {
                wallSidesBaseboardController.setPaint(BaseboardChoiceController.BaseboardPaint.DEFAULT);
            } else {
                wallSidesBaseboardController.setPaint(null);
            }
        }
    }

    /** Returns the wall sides close to each room of <code>rooms</code>. */
    private getRoomsWallSides(rooms: Room[], defaultWallSides: RoomController.WallSide[] | null): RoomController.WallSide[] {
        const wallSides: RoomController.WallSide[] = [];
        for (const room of rooms) {
            const roomArea: java.awt.geom.Area = new java.awt.geom.Area(this.getPath(room.getPoints(), true));
            if (defaultWallSides != null) {
                for (const wallSide of defaultWallSides) {
                    if (this.isRoomItersectingWallSide(wallSide.getWall().getPoints(), wallSide.getSide(), roomArea)) {
                        wallSides.push(wallSide);
                    }
                }
            } else {
                for (const wall of this.home.getWalls()) {
                    const level: Level | null = wall.getLevel();
                    if ((level == null || level.isViewable()) && wall.isAtLevel(this.home.getSelectedLevel())) {
                        const wallPoints: number[][] = wall.getPoints();
                        if (this.isRoomItersectingWallSide(wallPoints, RoomController.WallSide.LEFT_SIDE, roomArea)) {
                            wallSides.push(new RoomController.WallSide(wall, RoomController.WallSide.LEFT_SIDE));
                        }
                        if (this.isRoomItersectingWallSide(wallPoints, RoomController.WallSide.RIGHT_SIDE, roomArea)) {
                            wallSides.push(new RoomController.WallSide(wall, RoomController.WallSide.RIGHT_SIDE));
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
     */
    private isRoomItersectingWallSide(wallPoints: number[][], wallSide: number, roomArea: java.awt.geom.Area): boolean {
        const wallSideTestArea: java.awt.geom.Area = this.getWallSideArea(wallPoints, wallSide);
        const wallSideTestAreaSurface: number = this.getSurface(wallSideTestArea);
        wallSideTestArea.intersect(roomArea);
        if (!wallSideTestArea.isEmpty()) {
            const wallSideIntersectionSurface: number = this.getSurface(wallSideTestArea);
            // Take into account only walls that shares a minimum surface with the room
            // (float arithmetic, the 0.02f of Java: defect 392)
            if (wallSideIntersectionSurface > Math.fround(wallSideTestAreaSurface * Math.fround(0.02))) {
                return true;
            }
        }
        return false;
    }

    /** Returns the area of the side of the given <code>wall</code>. */
    private getWallSideArea(wallPoints: number[][], wallSide: number): java.awt.geom.Area {
        const thickness = 2;
        // Build an area of the given thickness using walls instances
        if (wallPoints.length === 4) {
            if (wallSide === RoomController.WallSide.LEFT_SIDE) {
                return new java.awt.geom.Area(this.getPath(new Wall(
                    wallPoints[0][0], wallPoints[0][1], wallPoints[1][0], wallPoints[1][1], thickness, 0).getPoints(), true));
            } else {
                return new java.awt.geom.Area(this.getPath(new Wall(
                    wallPoints[2][0], wallPoints[2][1], wallPoints[3][0], wallPoints[3][1], thickness, 0).getPoints(), true));
            }
        } else {
            const halfLength: number = wallPoints.length / 2 | 0;
            const firstPoint: number = wallSide === RoomController.WallSide.LEFT_SIDE ? 0 : halfLength;
            let wallSidePoints: number[][] = wallPoints.slice(firstPoint, firstPoint + halfLength);
            const wallSideWalls: Wall[] = [];
            for (let i = 0; i < wallSidePoints.length - 1; i++) {
                const wallSideWall: Wall = new Wall(wallSidePoints[i][0], wallSidePoints[i][1], wallSidePoints[i + 1][0], wallSidePoints[i + 1][1], thickness, 0);
                wallSideWalls.push(wallSideWall);
                if (i > 0) {
                    wallSideWall.setWallAtStart(wallSideWalls[i - 1]);
                    wallSideWalls[i - 1].setWallAtEnd(wallSideWall);
                }
            }
            wallSidePoints = new Array<number[]>(wallPoints.length);
            let wallSideWallPoints: number[][] = [];
            for (let i = 0; i < wallSideWalls.length; i++) {
                wallSideWallPoints = wallSideWalls[i].getPoints();
                wallSidePoints[i] = wallSideWallPoints[0];
                wallSidePoints[wallSidePoints.length - i - 1] = wallSideWallPoints[3];
            }
            wallSidePoints[wallSidePoints.length / 2 - 1] = wallSideWallPoints[1];
            wallSidePoints[wallSidePoints.length / 2] = wallSideWallPoints[2];
            return new java.awt.geom.Area(this.getPath(wallSidePoints, true));
        }
    }

    /** Returns the shape matching the coordinates in <code>points</code> array. */
    private getPath(points: number[][], closedPath: boolean): java.awt.geom.GeneralPath {
        const path: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
        path.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) {
            path.lineTo(points[i][0], points[i][1]);
        }
        if (closedPath) {
            path.closePath();
        }
        return path;
    }

    /** Returns the surface of the given <code>area</code>, in floats as Java does (defect 392). */
    private getSurface(area: java.awt.geom.Area): number {
        // Add the surface of the different polygons of this room
        let surface = 0;
        const currentPathPoints: number[][] = [];
        for (const it = area.getPathIterator(null); !it.isDone();) {
            const roomPoint: number[] = [0, 0];
            const segment: number = it.currentSegment(roomPoint);
            roomPoint[0] = Math.fround(roomPoint[0]); // a float[] holds floats
            roomPoint[1] = Math.fround(roomPoint[1]);
            switch (segment) {
                case java.awt.geom.PathIterator.SEG_MOVETO:
                    currentPathPoints.push(roomPoint);
                    break;
                case java.awt.geom.PathIterator.SEG_LINETO:
                    currentPathPoints.push(roomPoint);
                    break;
                case java.awt.geom.PathIterator.SEG_CLOSE:
                    surface = Math.fround(surface + Math.abs(this.getSignedSurface(currentPathPoints)));
                    currentPathPoints.length = 0;
                    break;
            }
            it.next();
        }
        return surface;
    }

    private getSignedSurface(areaPoints: number[][]): number {
        // From "Area of a General Polygon" algorithm described in
        // http://www.davidchandler.com/AreaOfAGeneralPolygon.pdf
        let area = 0;
        for (let i = 1; i < areaPoints.length; i++) {
            area = Math.fround(area + Math.fround(areaPoints[i][0] * areaPoints[i - 1][1]));
            area = Math.fround(area - Math.fround(areaPoints[i][1] * areaPoints[i - 1][0]));
        }
        area = Math.fround(area + Math.fround(areaPoints[0][0] * areaPoints[areaPoints.length - 1][1]));
        area = Math.fround(area - Math.fround(areaPoints[0][1] * areaPoints[areaPoints.length - 1][0]));
        return Math.fround(area / 2);
    }

    /** Sets the edited name. */
    public setName(name: string | null): void {
        if (name !== this.name) {
            const oldName: string | null = this.name;
            this.name = name;
            this.propertyChangeSupport.firePropertyChange("NAME", oldName, name);
        }
    }

    /** Returns the edited name. */
    public getName(): string | null {
        return this.name;
    }

    /** Sets whether room area is visible or not. */
    public setAreaVisible(areaVisible: boolean | null): void {
        if (areaVisible !== this.areaVisible) {
            const oldAreaVisible: boolean | null = this.areaVisible;
            this.areaVisible = areaVisible;
            this.propertyChangeSupport.firePropertyChange("AREA_VISIBLE", oldAreaVisible, areaVisible);
        }
    }

    /** Returns whether room area is visible or not. */
    public getAreaVisible(): boolean | null {
        return this.areaVisible;
    }

    /** Sets whether room floor is visible or not. */
    public setFloorVisible(floorVisible: boolean | null): void {
        if (floorVisible !== this.floorVisible) {
            const oldFloorVisible: boolean | null = this.floorVisible;
            this.floorVisible = floorVisible;
            this.propertyChangeSupport.firePropertyChange("FLOOR_VISIBLE", oldFloorVisible, floorVisible);
        }
    }

    /** Returns whether room floor is visible or not. */
    public getFloorVisible(): boolean | null {
        return this.floorVisible;
    }

    /** Sets the edited color of the floor. */
    public setFloorColor(floorColor: number | null): void {
        if (floorColor !== this.floorColor) {
            const oldFloorColor: number | null = this.floorColor;
            this.floorColor = floorColor;
            this.propertyChangeSupport.firePropertyChange("FLOOR_COLOR", oldFloorColor, floorColor);

            this.setFloorPaint(RoomController.RoomPaint.COLORED);
        }
    }

    /** Returns the edited color of the floor. */
    public getFloorColor(): number | null {
        return this.floorColor;
    }

    /** Sets whether the floor is colored, textured or unknown painted. */
    public setFloorPaint(floorPaint: RoomController.RoomPaint | null): void {
        if (floorPaint !== this.floorPaint) {
            const oldFloorPaint: RoomController.RoomPaint | null = this.floorPaint;
            this.floorPaint = floorPaint;
            this.propertyChangeSupport.firePropertyChange("FLOOR_PAINT", oldFloorPaint, floorPaint);
        }
    }

    /** Returns whether the floor is colored, textured or unknown painted. */
    public getFloorPaint(): RoomController.RoomPaint | null {
        return this.floorPaint;
    }

    /** Sets the edited shininess of the floor. */
    public setFloorShininess(floorShininess: number | null): void {
        if (floorShininess != null) {
            floorShininess = Math.fround(floorShininess); // a Java Float holds a float (defect 390)
        }
        if (!Object.is(floorShininess, this.floorShininess)) {
            const oldFloorShininess: number | null = this.floorShininess;
            this.floorShininess = floorShininess;
            this.propertyChangeSupport.firePropertyChange("FLOOR_SHININESS", oldFloorShininess, floorShininess);
        }
    }

    /** Returns the edited shininess of the floor. */
    public getFloorShininess(): number | null {
        return this.floorShininess;
    }

    /** Sets whether room ceiling is visible or not. */
    public setCeilingVisible(ceilingCeilingVisible: boolean | null): void {
        if (ceilingCeilingVisible !== this.ceilingVisible) {
            const oldCeilingVisible: boolean | null = this.ceilingVisible;
            this.ceilingVisible = ceilingCeilingVisible;
            this.propertyChangeSupport.firePropertyChange("CEILING_VISIBLE", oldCeilingVisible, ceilingCeilingVisible);
        }
    }

    /** Returns whether room ceiling is visible or not. */
    public getCeilingVisible(): boolean | null {
        return this.ceilingVisible;
    }

    /** Sets the edited color of the ceiling. */
    public setCeilingColor(ceilingColor: number | null): void {
        if (ceilingColor !== this.ceilingColor) {
            const oldCeilingColor: number | null = this.ceilingColor;
            this.ceilingColor = ceilingColor;
            this.propertyChangeSupport.firePropertyChange("CEILING_COLOR", oldCeilingColor, ceilingColor);

            this.setCeilingPaint(RoomController.RoomPaint.COLORED);
        }
    }

    /** Returns the edited color of the ceiling. */
    public getCeilingColor(): number | null {
        return this.ceilingColor;
    }

    /** Sets whether the ceiling is colored, textured or unknown painted. */
    public setCeilingPaint(ceilingPaint: RoomController.RoomPaint | null): void {
        if (ceilingPaint !== this.ceilingPaint) {
            const oldCeilingPaint: RoomController.RoomPaint | null = this.ceilingPaint;
            this.ceilingPaint = ceilingPaint;
            this.propertyChangeSupport.firePropertyChange("CEILING_PAINT", oldCeilingPaint, ceilingPaint);
        }
    }

    /** Returns whether the ceiling is colored, textured or unknown painted. */
    public getCeilingPaint(): RoomController.RoomPaint | null {
        return this.ceilingPaint;
    }

    /** Sets the edited shininess of the ceiling. */
    public setCeilingShininess(ceilingShininess: number | null): void {
        if (ceilingShininess != null) {
            ceilingShininess = Math.fround(ceilingShininess); // a Java Float holds a float (defect 390)
        }
        if (!Object.is(ceilingShininess, this.ceilingShininess)) {
            const oldCeilingShininess: number | null = this.ceilingShininess;
            this.ceilingShininess = ceilingShininess;
            this.propertyChangeSupport.firePropertyChange("CEILING_SHININESS", oldCeilingShininess, ceilingShininess);
        }
    }

    /** Returns the edited shininess of the ceiling. */
    public getCeilingShininess(): number | null {
        return this.ceilingShininess;
    }

    /**
     * Sets whether room ceiling should remain flat whatever its environment or not.
     * @since 7.0
     */
    public setCeilingFlat(ceilingCeilingFlat: boolean | null): void {
        if (ceilingCeilingFlat !== this.ceilingFlat) {
            const oldCeilingFlat: boolean | null = this.ceilingFlat;
            this.ceilingFlat = ceilingCeilingFlat;
            this.propertyChangeSupport.firePropertyChange("CEILING_FLAT", oldCeilingFlat, ceilingCeilingFlat);
        }
    }

    /**
     * Returns whether room ceiling should remain flat whatever its environment or not.
     * @since 7.0
     */
    public getCeilingFlat(): boolean | null {
        return this.ceilingFlat;
    }

    /**
     * Returns <code>true</code> if walls around the edited rooms should be split.
     * @since 4.0
     */
    public isSplitSurroundingWalls(): boolean {
        return this.splitSurroundingWalls;
    }

    /**
     * Sets whether walls around the edited rooms should be split or not.
     * @since 4.0
     */
    public setSplitSurroundingWalls(splitSurroundingWalls: boolean): void {
        if (splitSurroundingWalls !== this.splitSurroundingWalls) {
            this.splitSurroundingWalls = splitSurroundingWalls;
            this.propertyChangeSupport.firePropertyChange("SPLIT_SURROUNDING_WALLS", !splitSurroundingWalls, splitSurroundingWalls);
        }
    }

    /**
     * Returns <code>true</code> if walls around the edited rooms need to be split
     * to avoid changing the color of wall sides that belong to neighborhood rooms.
     * @since 4.0
     */
    public isSplitSurroundingWallsNeeded(): boolean {
        return this.splitSurroundingWallsNeeded;
    }

    /**
     * Sets the edited color of the wall sides.
     * @since 4.0
     */
    public setWallSidesColor(wallSidesColor: number | null): void {
        if (wallSidesColor !== this.wallSidesColor) {
            const oldWallSidesColor: number | null = this.wallSidesColor;
            this.wallSidesColor = wallSidesColor;
            this.propertyChangeSupport.firePropertyChange("WALL_SIDES_COLOR", oldWallSidesColor, wallSidesColor);

            this.setWallSidesPaint(RoomController.RoomPaint.COLORED);
        }
    }

    /**
     * Returns the edited color of the wall sides.
     * @since 4.0
     */
    public getWallSidesColor(): number | null {
        return this.wallSidesColor;
    }

    /**
     * Sets whether the wall sides are colored, textured or unknown painted.
     * @since 4.0
     */
    public setWallSidesPaint(wallSidesPaint: RoomController.RoomPaint | null): void {
        if (wallSidesPaint !== this.wallSidesPaint) {
            const oldWallSidesPaint: RoomController.RoomPaint | null = this.wallSidesPaint;
            this.wallSidesPaint = wallSidesPaint;
            this.propertyChangeSupport.firePropertyChange("WALL_SIDES_PAINT", oldWallSidesPaint, wallSidesPaint);
        }
    }

    /**
     * Returns whether the wall sides are colored, textured or unknown painted.
     * @since 4.0
     */
    public getWallSidesPaint(): RoomController.RoomPaint | null {
        return this.wallSidesPaint;
    }

    /**
     * Sets the edited shininess of the wall sides.
     * @since 4.0
     */
    public setWallSidesShininess(wallSidesShininess: number | null): void {
        if (wallSidesShininess != null) {
            wallSidesShininess = Math.fround(wallSidesShininess); // a Java Float holds a float (defect 390)
        }
        if (!Object.is(wallSidesShininess, this.wallSidesShininess)) {
            const oldWallSidesShininess: number | null = this.wallSidesShininess;
            this.wallSidesShininess = wallSidesShininess;
            this.propertyChangeSupport.firePropertyChange("WALL_SIDES_SHININESS", oldWallSidesShininess, wallSidesShininess);
        }
    }

    /**
     * Returns the edited shininess of the wall sides.
     * @since 4.0
     */
    public getWallSidesShininess(): number | null {
        return this.wallSidesShininess;
    }

    /** Controls the modification of selected rooms in edited home. */
    public modifyRooms(): void {
        const oldSelection: Selectable[] = this.home.getSelectedItems();
        const selectedRooms: Room[] = Home.getRoomsSubList(oldSelection);
        if (selectedRooms.length !== 0) {
            const name: string | null = this.getName();
            const areaVisible: boolean | null = this.getAreaVisible();
            const floorVisible: boolean | null = this.getFloorVisible();
            const floorPaint: RoomController.RoomPaint | null = this.getFloorPaint();
            const floorColor: number | null = floorPaint === RoomController.RoomPaint.COLORED ? this.getFloorColor() : null;
            const floorTexture: HomeTexture | null = floorPaint === RoomController.RoomPaint.TEXTURED ? this.getFloorTextureController().getTexture() : null;
            const floorShininess: number | null = this.getFloorShininess();
            const ceilingVisible: boolean | null = this.getCeilingVisible();
            const ceilingPaint: RoomController.RoomPaint | null = this.getCeilingPaint();
            const ceilingColor: number | null = ceilingPaint === RoomController.RoomPaint.COLORED ? this.getCeilingColor() : null;
            const ceilingTexture: HomeTexture | null = ceilingPaint === RoomController.RoomPaint.TEXTURED ? this.getCeilingTextureController().getTexture() : null;
            const ceilingShininess: number | null = this.getCeilingShininess();
            const ceilingFlat: boolean | null = this.getCeilingFlat();
            const wallSidesPaint: RoomController.RoomPaint | null = this.getWallSidesPaint();
            const wallSidesColor: number | null = wallSidesPaint === RoomController.RoomPaint.COLORED ? this.getWallSidesColor() : null;
            const wallSidesTexture: HomeTexture | null = wallSidesPaint === RoomController.RoomPaint.TEXTURED ? this.getWallSidesTextureController().getTexture() : null;
            const wallSidesShininess: number | null = this.getWallSidesShininess();
            const wallSidesBaseboardVisible: boolean | null = this.getWallSidesBaseboardController().getVisible();
            const wallSidesBaseboardThickness: number | null = this.getWallSidesBaseboardController().getThickness();
            const wallSidesBaseboardHeight: number | null = this.getWallSidesBaseboardController().getHeight();
            const wallSidesBaseboardPaint: BaseboardChoiceController.BaseboardPaint | null = this.getWallSidesBaseboardController().getPaint();
            const wallSidesBaseboardColor: number | null = wallSidesBaseboardPaint === BaseboardChoiceController.BaseboardPaint.COLORED
                ? this.getWallSidesBaseboardController().getColor() : null;
            const wallSidesBaseboardTexture: HomeTexture | null = wallSidesBaseboardPaint === BaseboardChoiceController.BaseboardPaint.TEXTURED
                ? this.getWallSidesBaseboardController().getTextureController().getTexture() : null;
            let selectedRoomsWallSides: RoomController.WallSide[] = this.getRoomsWallSides(selectedRooms, null);

            // Create an array of modified rooms with their current properties values
            const modifiedRooms: RoomController.ModifiedRoom[] = [];
            for (const selectedRoom of selectedRooms) {
                modifiedRooms.push(new RoomController.ModifiedRoom(selectedRoom));
            }

            // Apply modification
            const deletedWalls: RoomController.ModifiedWall[] = [];
            const addedWalls: RoomController.ModifiedWall[] = [];
            const newSelection: Selectable[] = oldSelection.slice(0);
            if (this.splitSurroundingWalls) {
                if (this.splitWalls(selectedRoomsWallSides, { deletedWalls, addedWalls, selectedItems: newSelection })) {
                    this.home.setSelectedItems(newSelection);
                    // Update wall sides
                    selectedRoomsWallSides = this.getRoomsWallSides(selectedRooms, selectedRoomsWallSides);
                }
            }

            // Create an array of modified wall sides with their current properties values
            const modifiedWallSides: RoomController.ModifiedWallSide[] = [];
            for (const selectedRoomWallSide of selectedRoomsWallSides) {
                modifiedWallSides.push(new RoomController.ModifiedWallSide(selectedRoomWallSide));
            }
            RoomController.doModifyRoomsAndWallSides(this.home, modifiedRooms, name, areaVisible,
                floorVisible, floorPaint, floorColor, floorTexture, floorShininess, ceilingVisible,
                ceilingPaint, ceilingColor, ceilingTexture, ceilingShininess, ceilingFlat, modifiedWallSides,
                this.preferences.getNewWallBaseboardThickness(), this.preferences.getNewWallBaseboardHeight(), wallSidesPaint,
                wallSidesColor, wallSidesTexture, wallSidesShininess, wallSidesBaseboardVisible,
                wallSidesBaseboardThickness, wallSidesBaseboardHeight, wallSidesBaseboardPaint,
                wallSidesBaseboardColor, wallSidesBaseboardTexture, [], []);
            if (this.undoSupport != null) {
                this.undoSupport.postEdit(new RoomController.RoomsAndWallSidesModificationUndoableEdit(this.home, this.preferences,
                    oldSelection.slice(0), newSelection.slice(0),
                    modifiedRooms, name, areaVisible,
                    floorVisible, floorPaint, floorColor, floorTexture, floorShininess, ceilingVisible,
                    ceilingPaint, ceilingColor, ceilingTexture, ceilingShininess, ceilingFlat, modifiedWallSides,
                    this.preferences.getNewWallBaseboardThickness(), this.preferences.getNewWallBaseboardHeight(), wallSidesPaint,
                    wallSidesColor, wallSidesTexture, wallSidesShininess, wallSidesBaseboardVisible,
                    wallSidesBaseboardThickness, wallSidesBaseboardHeight, wallSidesBaseboardPaint,
                    wallSidesBaseboardColor, wallSidesBaseboardTexture, deletedWalls.slice(0), addedWalls.slice(0)));
            }
            if (name != null) {
                this.preferences.addAutoCompletionString("RoomName", name);
            }
        }
    }

    /**
     * Splits walls that overfill on other rooms if needed and returns <code>false</code> if the operation wasn't needed.
     * <code>changes</code> is null when the method is called for test purpose.
     */
    private splitWalls(wallSides: RoomController.WallSide[],
                       changes: { deletedWalls: RoomController.ModifiedWall[], addedWalls: RoomController.ModifiedWall[], selectedItems: Selectable[] } | null): boolean {
        let existingWalls: Map<Wall, RoomController.ModifiedWall> | null = null;
        const newWalls: Wall[] = [];
        let split: { wallSide: RoomController.WallSide, firstWall: Wall, secondWall: Wall, deletedWall: RoomController.ModifiedWall | undefined,
            changes: { deletedWalls: RoomController.ModifiedWall[], addedWalls: RoomController.ModifiedWall[], selectedItems: Selectable[] } } | null;
        do {
            split = null;
            for (let i = 0; i < wallSides.length && split == null; i++) {
                const wallSide: RoomController.WallSide = wallSides[i];
                const wall: Wall = wallSide.getWall();
                const arcExtent: number | null = wall.getArcExtent();
                if (arcExtent == null || arcExtent === 0) { // Ignore round walls
                    const wallArea: java.awt.geom.Area = new java.awt.geom.Area(this.getPath(wall.getPoints(), true));
                    for (const intersectedWallSide of wallSides) {
                        const intersectedWall: Wall = intersectedWallSide.getWall();
                        if (wall !== intersectedWall) {
                            const intersectedWallArea: java.awt.geom.Area = new java.awt.geom.Area(this.getPath(intersectedWall.getPoints(), true));
                            intersectedWallArea.intersect(wallArea);
                            if (!intersectedWallArea.isEmpty() && intersectedWallArea.isSingular()) {
                                const intersection: number[] | null = this.computeIntersection(
                                    wall.getXStart(), wall.getYStart(), wall.getXEnd(), wall.getYEnd(),
                                    intersectedWall.getXStart(), intersectedWall.getYStart(), intersectedWall.getXEnd(), intersectedWall.getYEnd());
                                if (intersection != null) {
                                    // Duplicate new walls to copy their characteristics
                                    const firstWall: Wall = wall.duplicate() as Wall; // Java's (Wall)wall.duplicate()
                                    const secondWall: Wall = wall.duplicate() as Wall;
                                    // Store wall level to add new walls at the same level as the split wall
                                    firstWall.setLevel(wall.getLevel());
                                    secondWall.setLevel(wall.getLevel());

                                    // Change split walls end and start point
                                    firstWall.setXEnd(intersection[0]);
                                    firstWall.setYEnd(intersection[1]);
                                    secondWall.setXStart(intersection[0]);
                                    secondWall.setYStart(intersection[1]);

                                    if (firstWall.getLength() > intersectedWall.getThickness() / 2
                                        && secondWall.getLength() > intersectedWall.getThickness() / 2) {
                                        // If method is called for test purpose
                                        if (changes == null) {
                                            return true;
                                        }

                                        if (existingWalls == null) {
                                            // Store all walls at start and end in case there would be more than one change on a wall
                                            existingWalls = new Map<Wall, RoomController.ModifiedWall>();
                                            for (const side of wallSides) {
                                                if (!existingWalls.has(side.getWall())) {
                                                    existingWalls.set(side.getWall(), new RoomController.ModifiedWall(side.getWall()));
                                                }
                                            }
                                        }

                                        // Java's HashMap.get: null (undefined here) for a half made by an earlier split, which is no key
                                        const deletedWall: RoomController.ModifiedWall | undefined = existingWalls.get(wall);
                                        const wallAtStart: Wall | null = wall.getWallAtStart();
                                        if (wallAtStart != null) {
                                            firstWall.setWallAtStart(wallAtStart);
                                            if (wallAtStart.getWallAtEnd() === wall) {
                                                wallAtStart.setWallAtEnd(firstWall);
                                            } else {
                                                wallAtStart.setWallAtStart(firstWall);
                                            }
                                        }

                                        const wallAtEnd: Wall | null = wall.getWallAtEnd();
                                        if (wallAtEnd != null) {
                                            secondWall.setWallAtEnd(wallAtEnd);
                                            if (wallAtEnd.getWallAtEnd() === wall) {
                                                wallAtEnd.setWallAtEnd(secondWall);
                                            } else {
                                                wallAtEnd.setWallAtStart(secondWall);
                                            }
                                        }

                                        firstWall.setWallAtEnd(secondWall);
                                        secondWall.setWallAtStart(firstWall);

                                        const heightAtEnd: number | null = wall.getHeightAtEnd();
                                        if (heightAtEnd != null) {
                                            // float arithmetic, the height of the wall unboxed first (defects 391 and 393)
                                            const height: number = RoomController.heightOf(wall);
                                            const heightAtIntersecion: number = Math.fround(height + Math.fround(Math.fround(Math.fround(heightAtEnd - height)
                                                * Math.fround(java.awt.geom.Point2D.distance(wall.getXStart(), wall.getYStart(), intersection[0], intersection[1])))
                                                / wall.getLength()));
                                            firstWall.setHeightAtEnd(heightAtIntersecion);
                                            secondWall.setHeight(heightAtIntersecion);
                                        }

                                        split = { wallSide, firstWall, secondWall, deletedWall, changes };
                                        break;
                                    }
                                }
                            }
                        }
                    }
                }
            }

            if (split != null) {
                const { wallSide: splitWallSide, firstWall, secondWall, deletedWall, changes: splitChanges } = split;
                newWalls.push(firstWall);
                newWalls.push(secondWall);
                const splitWall: Wall = splitWallSide.getWall();
                if (this.home.getWalls().indexOf(splitWall) >= 0) {
                    // the wall is one of the home's, so it was one of the keys from the start (the assertion is that)
                    splitChanges.deletedWalls.push(deletedWall!);
                } else {
                    // Remove from newWalls in case it was a wall split twice
                    for (let i = newWalls.length - 1; i >= 0; i--) {
                        if (newWalls[i] === splitWall) {
                            newWalls.splice(i, 1);
                            break;
                        }
                    }
                }
                // Update selected items
                const splitWallIndex: number = splitChanges.selectedItems.indexOf(splitWall);
                if (splitWallIndex >= 0) {
                    splitChanges.selectedItems.splice(splitWallIndex, 1);
                    splitChanges.selectedItems.push(firstWall);
                    splitChanges.selectedItems.push(secondWall);
                }

                wallSides.splice(wallSides.indexOf(splitWallSide), 1);
                wallSides.push(new RoomController.WallSide(firstWall, splitWallSide.getSide()));
                wallSides.push(new RoomController.WallSide(secondWall, splitWallSide.getSide()));
                // Update any wall side that reference the same wall
                const sameWallSides: RoomController.WallSide[] = [];
                for (let i = wallSides.length - 1; i >= 0; i--) {
                    const wallSide: RoomController.WallSide = wallSides[i];
                    if (wallSide.getWall() === splitWall) {
                        wallSides.splice(i, 1);
                        sameWallSides.push(new RoomController.WallSide(firstWall, wallSide.getSide()));
                        sameWallSides.push(new RoomController.WallSide(secondWall, wallSide.getSide()));
                    }
                }
                wallSides.push(...sameWallSides);
            }
        } while (split != null);

        // If method is called for test purpose
        if (changes == null) {
            return false;
        } else {
            for (const newWall of newWalls) {
                const addedWall: RoomController.ModifiedWall = new RoomController.ModifiedWall(newWall);
                changes.addedWalls.push(addedWall);
                this.home.addWall(newWall);
                newWall.setLevel(addedWall.getLevel());
            }
            for (const deletedWall of changes.deletedWalls) {
                this.home.deleteWall(deletedWall.getWall());
            }
            return changes.deletedWalls.length !== 0;
        }
    }

    /**
     * Returns the height of <code>wall</code> as a <code>float</code>: Java unboxes <code>Wall.getHeight()</code> and throws a
     * NullPointerException for a wall that has none (defect 393).
     */
    private static heightOf(wall: Wall): number {
        const height: number | null = wall.getHeight();
        if (height == null) {
            throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because the return value of "com.eteks.sweethome3d.model.Wall.getHeight()" is null');
        }
        return height;
    }

    /**
     * Returns the height of <code>wall</code>, or the greater of its height and its height at end when it is trapezoidal
     * (<code>Wall.isTrapezoidal()</code> is false for a wall that has no height, whose unboxing then throws: defect 393).
     */
    private static maxHeightOf(wall: Wall): number {
        const height: number = RoomController.heightOf(wall);
        const heightAtEnd: number | null = wall.getHeightAtEnd();
        return heightAtEnd != null && wall.isTrapezoidal() ? Math.max(height, heightAtEnd) : height;
    }

    /** Returns the intersection between a line segment and a second line. Java subtracts floats (<code>float</code> operands, RoomController.java:1334-1337): each difference is rounded to a float before the 1E-4 comparison (defect 395). */
    private computeIntersection(xPoint1: number, yPoint1: number, xPoint2: number, yPoint2: number,
                                xPoint3: number, yPoint3: number, xPoint4: number, yPoint4: number): number[] | null {
        const point: number[] = PlanController.computeIntersection$float$float$float$float$float$float$float$float(xPoint1, yPoint1, xPoint2, yPoint2,
            xPoint3, yPoint3, xPoint4, yPoint4);
        if (java.awt.geom.Line2D.ptSegDistSq(xPoint1, yPoint1, xPoint2, yPoint2, point[0], point[1]) < 1E-7
            && (Math.abs(Math.fround(xPoint1 - point[0])) > 1E-4
                || Math.abs(Math.fround(yPoint1 - point[1])) > 1E-4)
            && (Math.abs(Math.fround(xPoint2 - point[0])) > 1E-4
                || Math.abs(Math.fround(yPoint2 - point[1])) > 1E-4)) {
            return point;
        } else {
            return null;
        }
    }

    /** Modifies rooms and walls properties with the values in parameter; public (Java's private static) because the undoable edit calls it. */
    public static doModifyRoomsAndWallSides(home: Home, modifiedRooms: RoomController.ModifiedRoom[],
                                            name: string | null, areaVisible: boolean | null,
                                            floorVisible: boolean | null, floorPaint: RoomController.RoomPaint | null, floorColor: number | null,
                                            floorTexture: HomeTexture | null, floorShininess: number | null, ceilingVisible: boolean | null,
                                            ceilingPaint: RoomController.RoomPaint | null, ceilingColor: number | null, ceilingTexture: HomeTexture | null,
                                            ceilingShininess: number | null, ceilingFlat: boolean | null, modifiedWallSides: RoomController.ModifiedWallSide[],
                                            newWallBaseboardThickness: number, newWallBaseboardHeight: number, wallSidesPaint: RoomController.RoomPaint | null,
                                            wallSidesColor: number | null, wallSidesTexture: HomeTexture | null, wallSidesShininess: number | null,
                                            wallSidesBaseboardVisible: boolean | null, wallSidesBaseboardThickness: number | null,
                                            wallSidesBaseboardHeight: number | null, wallSidesBaseboardPaint: BaseboardChoiceController.BaseboardPaint | null,
                                            wallSidesBaseboardColor: number | null, wallSidesBaseboardTexture: HomeTexture | null,
                                            deletedWalls: RoomController.ModifiedWall[], addedWalls: RoomController.ModifiedWall[]): void {
        // the walls the first modification split are already added and deleted: it passes no wall
        for (const newWall of addedWalls) {
            newWall.resetJoinedWalls();
            home.addWall(newWall.getWall());
            newWall.getWall().setLevel(newWall.getLevel());
        }
        for (const deletedWall of deletedWalls) {
            home.deleteWall(deletedWall.getWall());
        }
        for (const modifiedRoom of modifiedRooms) {
            const room: Room = modifiedRoom.getRoom();
            if (name != null) {
                room.setName(name);
            }
            if (areaVisible != null) {
                room.setAreaVisible(areaVisible);
            }
            if (floorVisible != null) {
                room.setFloorVisible(floorVisible);
            }
            if (floorPaint != null) {
                switch (floorPaint) {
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
            if (floorShininess != null) {
                room.setFloorShininess(floorShininess);
            }
            if (ceilingVisible != null) {
                room.setCeilingVisible(ceilingVisible);
            }
            if (ceilingPaint != null) {
                switch (ceilingPaint) {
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
            if (ceilingShininess != null) {
                room.setCeilingShininess(ceilingShininess);
            }
            if (ceilingFlat != null) {
                room.setCeilingFlat(ceilingFlat);
            }
        }
        for (const modifiedWallSide of modifiedWallSides) {
            const wallSide: RoomController.WallSide = modifiedWallSide.getWallSide();
            const wall: Wall = wallSide.getWall();
            if (wallSide.getSide() === RoomController.WallSide.LEFT_SIDE) {
                if (wallSidesPaint != null) {
                    switch (wallSidesPaint) {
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
                if (wallSidesShininess != null) {
                    wall.setLeftSideShininess(wallSidesShininess);
                }
            } else {
                if (wallSidesPaint != null) {
                    switch (wallSidesPaint) {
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
                if (wallSidesShininess != null) {
                    wall.setRightSideShininess(wallSidesShininess);
                }
            }

            if (wallSidesBaseboardVisible === false) {
                if (wallSide.getSide() === RoomController.WallSide.LEFT_SIDE) {
                    wall.setLeftSideBaseboard(null);
                } else {
                    wall.setRightSideBaseboard(null);
                }
            } else {
                let baseboard: Baseboard | null = wallSide.getBaseboard();
                if (wallSidesBaseboardVisible === true || baseboard != null) {
                    const baseboardThickness: number = baseboard != null ? baseboard.getThickness() : newWallBaseboardThickness;
                    const baseboardHeight: number = baseboard != null ? baseboard.getHeight() : newWallBaseboardHeight;
                    let baseboardColor: number | null = baseboard != null ? baseboard.getColor() : null;
                    let baseboardTexture: HomeTexture | null = baseboard != null ? baseboard.getTexture() : null;
                    if (wallSidesBaseboardPaint != null) {
                        switch (wallSidesBaseboardPaint) {
                            case BaseboardChoiceController.BaseboardPaint.DEFAULT:
                                baseboardColor = null;
                                baseboardTexture = null;
                                break;
                            case BaseboardChoiceController.BaseboardPaint.COLORED:
                                if (wallSidesBaseboardColor != null) {
                                    baseboardColor = wallSidesBaseboardColor;
                                }
                                baseboardTexture = null;
                                break;
                            case BaseboardChoiceController.BaseboardPaint.TEXTURED:
                                baseboardColor = null;
                                if (wallSidesBaseboardTexture != null) {
                                    baseboardTexture = wallSidesBaseboardTexture;
                                }
                                break;
                        }
                    }
                    baseboard = Baseboard.getInstance(
                        wallSidesBaseboardThickness != null ? wallSidesBaseboardThickness : baseboardThickness,
                        wallSidesBaseboardHeight != null ? wallSidesBaseboardHeight : baseboardHeight,
                        baseboardColor, baseboardTexture);
                    if (wallSide.getSide() === RoomController.WallSide.LEFT_SIDE) {
                        wall.setLeftSideBaseboard(baseboard);
                    } else {
                        wall.setRightSideBaseboard(baseboard);
                    }
                }
            }
        }
    }

    /**
     * Restores room properties from the values stored in <code>modifiedRooms</code> and <code>modifiedWallSides</code>;
     * public (Java's private static) because the undoable edit calls it.
     */
    public static undoModifyRoomsAndWallSides(home: Home, modifiedRooms: RoomController.ModifiedRoom[],
                                              modifiedWallSides: RoomController.ModifiedWallSide[],
                                              deletedWalls: RoomController.ModifiedWall[], addedWalls: RoomController.ModifiedWall[]): void {
        for (const modifiedRoom of modifiedRooms) {
            modifiedRoom.reset();
        }
        for (const modifiedWallSide of modifiedWallSides) {
            modifiedWallSide.reset();
        }
        for (const newWall of addedWalls) {
            home.deleteWall(newWall.getWall());
        }
        for (const deletedWall of deletedWalls) {
            deletedWall.resetJoinedWalls();
            home.addWall(deletedWall.getWall());
            deletedWall.getWall().setLevel(deletedWall.getLevel());
        }
    }
}

namespace RoomController {
    /** The properties that may be edited by the view associated to this controller. */
    export type Property = "NAME" | "AREA_VISIBLE" | "FLOOR_VISIBLE" | "FLOOR_COLOR" | "FLOOR_PAINT" | "FLOOR_SHININESS"
        | "CEILING_VISIBLE" | "CEILING_COLOR" | "CEILING_PAINT" | "CEILING_SHININESS" | "CEILING_FLAT"
        | "SPLIT_SURROUNDING_WALLS" | "WALL_SIDES_COLOR" | "WALL_SIDES_PAINT" | "WALL_SIDES_SHININESS" | "WALL_SIDES_BASEBOARD";

    /** The possible values for {@linkplain RoomController#getFloorPaint() room paint type}. */
    export enum RoomPaint {
        DEFAULT, COLORED, TEXTURED
    }

    /**
     * Undoable edit for rooms modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     */
    export class RoomsAndWallSidesModificationUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.RoomController.RoomsAndWallSidesModificationUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly newSelection: Selectable[];

        private readonly modifiedRooms: ModifiedRoom[];

        private readonly name: string | null;

        private readonly areaVisible: boolean | null;

        private readonly floorVisible: boolean | null;

        private readonly floorPaint: RoomController.RoomPaint | null;

        private readonly floorColor: number | null;

        private readonly floorTexture: HomeTexture | null;

        private readonly floorShininess: number | null;

        private readonly ceilingVisible: boolean | null;

        private readonly ceilingPaint: RoomController.RoomPaint | null;

        private readonly ceilingColor: number | null;

        private readonly ceilingTexture: HomeTexture | null;

        private readonly ceilingShininess: number | null;

        private readonly ceilingFlat: boolean | null;

        private readonly modifiedWallSides: ModifiedWallSide[];

        private readonly newWallBaseboardHeight: number;

        private readonly newWallBaseboardThickness: number;

        private readonly wallSidesPaint: RoomController.RoomPaint | null;

        private readonly wallSidesColor: number | null;

        private readonly wallSidesTexture: HomeTexture | null;

        private readonly wallSidesShininess: number | null;

        private readonly wallSidesBaseboardVisible: boolean | null;

        private readonly wallSidesBaseboardThickness: number | null;

        private readonly wallSidesBaseboardHeight: number | null;

        private readonly wallSidesBaseboardPaint: BaseboardChoiceController.BaseboardPaint | null;

        private readonly wallSidesBaseboardColor: number | null;

        private readonly wallSidesBaseboardTexture: HomeTexture | null;

        private readonly deletedWalls: ModifiedWall[];

        private readonly addedWalls: ModifiedWall[];

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], newSelection: Selectable[], modifiedRooms: ModifiedRoom[],
                           name: string | null, areaVisible: boolean | null, floorVisible: boolean | null, floorPaint: RoomController.RoomPaint | null,
                           floorColor: number | null, floorTexture: HomeTexture | null, floorShininess: number | null, ceilingVisible: boolean | null,
                           ceilingPaint: RoomController.RoomPaint | null, ceilingColor: number | null, ceilingTexture: HomeTexture | null,
                           ceilingShininess: number | null, ceilingFlat: boolean | null, modifiedWallSides: ModifiedWallSide[],
                           newWallBaseboardThickness: number, newWallBaseboardHeight: number, wallSidesPaint: RoomController.RoomPaint | null,
                           wallSidesColor: number | null, wallSidesTexture: HomeTexture | null, wallSidesShininess: number | null,
                           wallSidesBaseboardVisible: boolean | null, wallSidesBaseboardThickness: number | null, wallSidesBaseboardHeight: number | null,
                           wallSidesBaseboardPaint: BaseboardChoiceController.BaseboardPaint | null, wallSidesBaseboardColor: number | null,
                           wallSidesBaseboardTexture: HomeTexture | null, deletedWalls: ModifiedWall[], addedWalls: ModifiedWall[]) {
            super(preferences, RoomController, "undoModifyRoomsName");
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

        public undo(): void {
            super.undo();
            RoomController.undoModifyRoomsAndWallSides(this.home, this.modifiedRooms, this.modifiedWallSides, this.deletedWalls, this.addedWalls);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            RoomController.doModifyRoomsAndWallSides(this.home,
                this.modifiedRooms, this.name, this.areaVisible,
                this.floorVisible, this.floorPaint, this.floorColor, this.floorTexture, this.floorShininess, this.ceilingVisible,
                this.ceilingPaint, this.ceilingColor, this.ceilingTexture, this.ceilingShininess, this.ceilingFlat, this.modifiedWallSides,
                this.newWallBaseboardThickness, this.newWallBaseboardHeight, this.wallSidesPaint,
                this.wallSidesColor, this.wallSidesTexture, this.wallSidesShininess, this.wallSidesBaseboardVisible,
                this.wallSidesBaseboardThickness, this.wallSidesBaseboardHeight, this.wallSidesBaseboardPaint,
                this.wallSidesBaseboardColor, this.wallSidesBaseboardTexture, this.deletedWalls,
                this.addedWalls);
            this.home.setSelectedItems(this.newSelection.slice(0));
        }
    }

    /** Stores the current properties values of a modified room. */
    export class ModifiedRoom {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedRoom";

        public static readonly __interfaces: string[] = [];

        private readonly room: Room;

        private readonly name: string | null;

        private readonly areaVisible: boolean;

        private readonly floorVisible: boolean;

        private readonly floorColor: number | null;

        private readonly floorTexture: HomeTexture | null;

        private readonly floorShininess: number;

        private readonly ceilingVisible: boolean;

        private readonly ceilingColor: number | null;

        private readonly ceilingTexture: HomeTexture | null;

        private readonly ceilingShininess: number;

        private readonly ceilingFlat: boolean;

        public constructor(room: Room) {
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

        public reset(): void {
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

    /** A wall side. */
    export class WallSide {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.RoomController.WallSide";

        public static readonly __interfaces: string[] = [];

        public static readonly LEFT_SIDE: number = 0;

        public static readonly RIGHT_SIDE: number = 1;

        private readonly wall: Wall;

        private readonly side: number;

        private readonly wallAtStart: Wall | null;

        private readonly wallAtEnd: Wall | null;

        private readonly joinedAtEndOfWallAtStart: boolean;

        private readonly joinedAtStartOfWallAtEnd: boolean;

        public constructor(wall: Wall, side: number) {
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

        /** Returns the color of this side of the wall (Java writes this test of the side at each use). */
        public getColor(): number | null {
            return this.side === WallSide.LEFT_SIDE ? this.wall.getLeftSideColor() : this.wall.getRightSideColor();
        }

        /** Returns the texture of this side of the wall. */
        public getTexture(): HomeTexture | null {
            return this.side === WallSide.LEFT_SIDE ? this.wall.getLeftSideTexture() : this.wall.getRightSideTexture();
        }

        /** Returns the shininess of this side of the wall. */
        public getShininess(): number {
            return this.side === WallSide.LEFT_SIDE ? this.wall.getLeftSideShininess() : this.wall.getRightSideShininess();
        }

        /** Returns the baseboard of this side of the wall. */
        public getBaseboard(): Baseboard | null {
            return this.side === WallSide.LEFT_SIDE ? this.wall.getLeftSideBaseboard() : this.wall.getRightSideBaseboard();
        }

        public getWallAtStart(): Wall | null {
            return this.wallAtStart;
        }

        public getWallAtEnd(): Wall | null {
            return this.wallAtEnd;
        }

        public isJoinedAtEndOfWallAtStart(): boolean {
            return this.joinedAtEndOfWallAtStart;
        }

        public isJoinedAtStartOfWallAtEnd(): boolean {
            return this.joinedAtStartOfWallAtEnd;
        }
    }

    /** A modified wall. */
    export class ModifiedWall {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedWall";

        public static readonly __interfaces: string[] = [];

        private readonly wall: Wall;

        private readonly level: Level | null;

        private readonly wallAtStart: Wall | null;

        private readonly wallAtEnd: Wall | null;

        private readonly joinedAtEndOfWallAtStart: boolean;

        private readonly joinedAtStartOfWallAtEnd: boolean;

        public constructor(wall: Wall) {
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

        public getLevel(): Level | null {
            return this.level;
        }

        public resetJoinedWalls(): void {
            if (this.wallAtStart != null) {
                this.wall.setWallAtStart(this.wallAtStart);
                if (this.joinedAtEndOfWallAtStart) {
                    this.wallAtStart.setWallAtEnd(this.wall);
                } else {
                    this.wallAtStart.setWallAtStart(this.wall);
                }
            }
            if (this.wallAtEnd != null) {
                this.wall.setWallAtEnd(this.wallAtEnd);
                if (this.joinedAtStartOfWallAtEnd) {
                    this.wallAtEnd.setWallAtStart(this.wall);
                } else {
                    this.wallAtEnd.setWallAtEnd(this.wall);
                }
            }
        }
    }

    /** Stores the current properties values of a modified wall side. */
    export class ModifiedWallSide {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.RoomController.ModifiedWallSide";

        public static readonly __interfaces: string[] = [];

        private readonly wallSide: WallSide;

        private readonly wallColor: number | null;

        private readonly wallTexture: HomeTexture | null;

        private readonly wallShininess: number;

        private readonly wallBaseboard: Baseboard | null;

        public constructor(wallSide: WallSide) {
            this.wallSide = wallSide;
            this.wallColor = wallSide.getColor();
            this.wallTexture = wallSide.getTexture();
            this.wallShininess = wallSide.getShininess();
            this.wallBaseboard = wallSide.getBaseboard();
        }

        public getWallSide(): WallSide {
            return this.wallSide;
        }

        public reset(): void {
            const wall: Wall = this.wallSide.getWall();
            if (this.wallSide.getSide() === WallSide.LEFT_SIDE) {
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
            const wallAtStart: Wall | null = this.wallSide.getWallAtStart();
            if (wallAtStart != null) {
                wall.setWallAtStart(wallAtStart);
                if (this.wallSide.isJoinedAtEndOfWallAtStart()) {
                    wallAtStart.setWallAtEnd(wall);
                } else {
                    wallAtStart.setWallAtStart(wall);
                }
            }
            const wallAtEnd: Wall | null = this.wallSide.getWallAtEnd();
            if (wallAtEnd != null) {
                wall.setWallAtEnd(wallAtEnd);
                if (this.wallSide.isJoinedAtStartOfWallAtEnd()) {
                    wallAtEnd.setWallAtStart(wall);
                } else {
                    wallAtEnd.setWallAtEnd(wall);
                }
            }
        }
    }
}
