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
 * The 3D objects of a home, in {@link #root}: it makes one for each wall, room, piece of furniture, polyline, dimension line and label, and updates those a change concerns.
 */
class HomeObjects3D {
    /** The properties of a piece that change its shape or its place. */
    private static readonly GEOMETRY_PROPERTIES: (string | null)[] = ["X", "Y", "ANGLE", "ROLL", "PITCH", "WIDTH", "DEPTH", "HEIGHT", "ELEVATION", "MODEL", "MODEL_ROTATION",
        "MODEL_MIRRORED", "MODEL_FLAGS", "MODEL_TRANSFORMATIONS", "STAIRCASE_CUT_OUT_SHAPE", "VISIBLE", "LEVEL"];
    private static readonly WALL_CUT_OUT_PROPERTIES: (string | null)[] = ["CUT_OUT_SHAPE", "WALL_CUT_OUT_ON_BOTH_SIDES", "WALL_WIDTH", "WALL_LEFT", "WALL_HEIGHT", "WALL_TOP"];
    private static readonly APPEARANCE_PROPERTIES: (string | null)[] = ["COLOR", "TEXTURE", "MODEL_MATERIALS", "SHININESS"];
    private static readonly ROOM_APPEARANCE_PROPERTIES: (string | null)[] = ["FLOOR_COLOR", "FLOOR_TEXTURE", "FLOOR_SHININESS", "CEILING_COLOR", "CEILING_TEXTURE",
        "CEILING_SHININESS", "CEILING_FLAT"];

    private readonly home: Home;
    private readonly factory: Object3DBranchFactory;
    private readonly extent: HomeExtent;
    private readonly updateGround: () => void;
    public readonly root: BranchGroup3D = new BranchGroup3D();
    private readonly objects3D: Map<HomeObjects3D.Item, HomeObjects3D.Object3D> = new Map<HomeObjects3D.Item, HomeObjects3D.Object3D>();
    /** The items whose objects will be updated, <code>null</code> while no update is awaited. */
    private itemsToUpdate: HomeObjects3D.Item[] | null = null;

    /**
     * @param extent  forgets what it computed when an object changes
     * @param updateGround  called when a change may be seen on the ground
     */
    public constructor(home: Home, factory: Object3DBranchFactory, extent: HomeExtent, updateGround: () => void) {
        this.home = home;
        this.factory = factory;
        this.extent = extent;
        this.updateGround = updateGround;
        this.root.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
        // Add walls, pieces, rooms, polylines, dimension lines and labels already available
        for (const items of [home.getLabels(), home.getDimensionLines(), home.getPolylines(), home.getRooms(), home.getWalls()]) {
            for (const item of items) {
                this.addObject(item);
            }
        }
        for (const piece of home.getFurniture()) {
            this.addPieceOfFurniture(piece);
        }
        this.listen(true);
    }

    public dispose(): void {
        this.listen(false);
    }

    /** Adds the listeners of the home and its items, or removes them. */
    private listen(added: boolean): void {
        const home = this.home;
        for (const level of home.getLevels()) {
            HomeObjects3D.listenTo(level, this.levelChanged, added);
        }
        for (const wall of home.getWalls()) {
            HomeObjects3D.listenTo(wall, this.wallChanged, added);
        }
        for (const piece of home.getFurniture()) {
            HomeObjects3D.listenToPiece(piece, this.pieceChanged, added);
        }
        for (const room of home.getRooms()) {
            HomeObjects3D.listenTo(room, this.roomChanged, added);
        }
        for (const items of [home.getPolylines(), home.getDimensionLines(), home.getLabels()]) {
            for (const item of items) {
                HomeObjects3D.listenTo(item, this.itemChanged, added);
            }
        }
        if (added) {
            home.addLevelsListener(this.levelsChanged);
            home.addWallsListener(this.wallsChanged);
            home.addFurnitureListener(this.furnitureChanged);
            home.addRoomsListener(this.roomsChanged);
            home.addPolylinesListener(this.itemsChanged);
            home.addDimensionLinesListener(this.itemsChanged);
            home.addLabelsListener(this.itemsChanged);
            home.getEnvironment().addPropertyChangeListener("WALLS_ALPHA", this.wallsAlphaChanged);
            home.addSelectionListener(this.selectionListener);
        } else {
            home.removeLevelsListener(this.levelsChanged);
            home.removeWallsListener(this.wallsChanged);
            home.removeFurnitureListener(this.furnitureChanged);
            home.removeRoomsListener(this.roomsChanged);
            home.removePolylinesListener(this.itemsChanged);
            home.removeDimensionLinesListener(this.itemsChanged);
            home.removeLabelsListener(this.itemsChanged);
            home.getEnvironment().removePropertyChangeListener("WALLS_ALPHA", this.wallsAlphaChanged);
            home.removeSelectionListener(this.selectionListener);
        }
    }

    private static listenTo(source: HomeObjects3D.Source, listener: PropertyChangeSupport.Listener, added: boolean): void {
        if (added) {
            source.addPropertyChangeListener(listener);
        } else {
            source.removePropertyChangeListener(listener);
        }
    }

    /** Adds or removes the listener of a piece, or of the pieces of a group. */
    private static listenToPiece(piece: HomePieceOfFurniture, listener: PropertyChangeSupport.Listener, added: boolean): void {
        for (const single of HomeObjects3D.singlePieces(piece)) {
            HomeObjects3D.listenTo(single, listener, added);
        }
    }

    /** Returns the pieces of a group and of the groups in it, or the piece alone. */
    private static singlePieces(piece: HomePieceOfFurniture): HomePieceOfFurniture[] {
        return piece instanceof HomeFurnitureGroup
            ? piece.getAllFurniture().filter((child) => !(child instanceof HomeFurnitureGroup))
            : [piece];
    }

    /** Returns the item of the home whose object <code>node</code> is part of, <code>null</code> when it is part of none. */
    public getItem(node: Node3D | null): HomeObjects3D.Item | null {
        let found: HomeObjects3D.Item | null = null;
        for (let parent = node; parent != null && found == null; parent = parent.getParent()) {
            this.objects3D.forEach((object3D, item) => {
                if (object3D === parent) {
                    found = item;
                }
            });
        }
        return found;
    }

    private readonly levelsChanged = (ev: CollectionEvent<Level>): void => {
        HomeObjects3D.listenTo(ev.getItem(), this.levelChanged, ev.getType() === CollectionEvent.Type.ADD);
        this.update(this.home.getRooms());
    };

    private readonly levelChanged = (ev: PropertyChangeEvent): void => {
        switch (ev.getPropertyName()) {
            case "VISIBLE":
            case "VIEWABLE":
            case "ELEVATION":
            case "ELEVATION_INDEX":
                this.updateAll();
                this.updateGround();
                break;
            case "BACKGROUND_IMAGE":
                this.updateGround();
                break;
            case "FLOOR_THICKNESS":
                this.update(this.home.getWalls());
                this.update(this.home.getRooms());
                break;
            case "HEIGHT":
                this.update(this.home.getRooms());
                break;
        }
    };

    private readonly wallsChanged = (ev: CollectionEvent<Wall>): void => {
        this.itemAddedOrDeleted(ev, this.wallChanged);
        this.update(this.home.getRooms());
        this.updateGround();
    };

    private readonly wallChanged = (ev: PropertyChangeEvent): void => {
        if (ev.getPropertyName() !== "PATTERN") {
            const wall = ev.getSource() as Wall;
            // The walls at its end or start change with it
            this.update([wall, wall.getWallAtStart(), wall.getWallAtEnd()].filter((one): one is Wall => one != null));
            const level = wall.getLevel();
            const levels = this.home.getLevels();
            if (level == null || wall.isAtLevel(levels[levels.length - 1])) {
                this.update(this.home.getRooms());
            }
            this.updateGroundUnder(level);
        }
    };

    private readonly furnitureChanged = (ev: CollectionEvent<HomePieceOfFurniture>): void => {
        const piece = ev.getItem();
        const added = ev.getType() === CollectionEvent.Type.ADD;
        if (added) {
            this.addPieceOfFurniture(piece);
        } else {
            for (const single of HomeObjects3D.singlePieces(piece)) {
                this.deleteObject(single);
            }
        }
        HomeObjects3D.listenToPiece(piece, this.pieceChanged, added);
        // If piece is or contains a door or a window, update walls that intersect with piece
        if (HomeObjects3D.containsDoorsAndWindows(piece)) {
            this.updateIntersectingWalls([piece]);
        } else if (HomeObjects3D.containsStaircases(piece)) {
            this.update(this.home.getRooms());
        } else {
            this.extent.invalidate();
        }
        this.updateGround();
    };

    private readonly pieceChanged = (ev: PropertyChangeEvent): void => {
        const piece = ev.getSource() as HomePieceOfFurniture;
        const property = ev.getPropertyName();
        if (HomeObjects3D.GEOMETRY_PROPERTIES.indexOf(property) >= 0) {
            this.updatePieceGeometry(piece, property, ev.getOldValue());
        } else if (HomeObjects3D.WALL_CUT_OUT_PROPERTIES.indexOf(property) >= 0) {
            if (HomeObjects3D.containsDoorsAndWindows(piece)) {
                this.updateIntersectingWalls([piece]);
            }
        } else if (HomeObjects3D.APPEARANCE_PROPERTIES.indexOf(property) >= 0
                || property === "POWER" && this.home.getEnvironment().getSubpartSizeUnderLight() > 0) {
            this.update([piece]);
        }
    };

    private updatePieceGeometry(piece: HomePieceOfFurniture, property: string | null, oldValue: unknown): void {
        this.update([piece]);
        if (HomeObjects3D.containsDoorsAndWindows(piece)) {
            // The walls it left change with those it reached
            this.updateIntersectingWalls([HomeObjects3D.pieceBefore(piece, property, oldValue), piece]);
            this.update(this.home.getWalls());
        } else if (HomeObjects3D.containsStaircases(piece)) {
            this.update(this.home.getRooms());
        }
        this.updateGroundUnder(piece.getLevel());
    }

    /** Returns the piece where and as large as it was before a change (the ROLL and PITCH of a door or window can't change). */
    private static pieceBefore(piece: HomePieceOfFurniture, property: string | null, oldValue: unknown): HomePieceOfFurniture {
        const before = piece.clone();
        const value = oldValue as number;
        switch (property) {
            case "X":
                before.setX(value);
                break;
            case "Y":
                before.setY(value);
                break;
            case "ANGLE":
                before.setAngle(value);
                break;
            case "WIDTH":
                before.setWidth(value);
                break;
            case "DEPTH":
                before.setDepth(value);
                break;
        }
        return before;
    }

    private static containsDoorsAndWindows(piece: HomePieceOfFurniture): boolean {
        return HomeObjects3D.singlePieces(piece).some((single) => single.isDoorOrWindow());
    }

    /** Returns whether the given piece is or contains a staircase with a top cut out shape. */
    private static containsStaircases(piece: HomePieceOfFurniture): boolean {
        return HomeObjects3D.singlePieces(piece).some((single) => single.getStaircaseCutOutShape() != null);
    }

    private readonly roomsChanged = (ev: CollectionEvent<Room>): void => {
        this.itemAddedOrDeleted(ev, this.roomChanged, ev.getIndex());
        this.update(this.home.getRooms());
        this.updateGround();
    };

    private readonly roomChanged = (ev: PropertyChangeEvent): void => {
        const room = ev.getSource() as Room;
        const property = ev.getPropertyName();
        if (HomeObjects3D.ROOM_APPEARANCE_PROPERTIES.indexOf(property) >= 0) {
            this.update([room]);
        } else if (property === "FLOOR_VISIBLE"
                || property === "CEILING_VISIBLE"
                || property === "LEVEL") {
            this.update(this.home.getRooms());
            this.updateGround();
        } else if (property === "POINTS") {
            if (this.itemsToUpdate != null) {
                // Don't try to optimize if more than one room to update
                this.update(this.home.getRooms());
            } else {
                this.update([room]);
                this.updateOverlappingRooms(room, ev.getOldValue() as number[][], ev.getNewValue() as number[][]);
            }
            this.updateGround();
        }
    };

    /** Updates the rooms under or over the one whose points changed. */
    private updateOverlappingRooms(changed: Room, oldPoints: number[][], newPoints: number[][]): void {
        const oldArea = new Area(HomeObjects3D.getShape(oldPoints));
        const newArea = new Area(HomeObjects3D.getShape(newPoints));
        for (const room of this.home.getRooms()) {
            if (room !== changed && HomeObjects3D.mayOverlap(changed.getLevel(), room.getLevel())) {
                const area = new Area(HomeObjects3D.getShape(room.getPoints()));
                if (HomeObjects3D.intersect(area, newArea) || HomeObjects3D.intersect(area, oldArea)) {
                    this.update([room]);
                }
            }
        }
    }

    /** Returns whether a room at <code>level</code> has the ceiling of one at <code>changedLevel</code>, or its floor there. */
    private static mayOverlap(changedLevel: Level | null, level: Level | null): boolean {
        if (changedLevel == null || level == null) {
            return true;
        }
        const top = changedLevel.getElevation() + changedLevel.getHeight();
        return Math.abs(top - (level.getElevation() + level.getHeight())) < 1E-5
            || Math.abs(top - (level.getElevation() - level.getFloorThickness())) < 1E-5;
    }

    private static intersect(area1: Area, area2: Area): boolean {
        const intersection = new Area(area1);
        intersection.intersect(area2);
        return !intersection.isEmpty();
    }

    private static getShape(points: number[][]): Shape {
        return ShapeTools.getShape(points, true, null);
    }

    private readonly itemsChanged = (ev: CollectionEvent<HomeObjects3D.Item & HomeObjects3D.Source>): void => {
        this.itemAddedOrDeleted(ev, this.itemChanged);
    };

    private readonly itemChanged = (ev: PropertyChangeEvent): void => {
        this.update([ev.getSource() as HomeObjects3D.Item]);
    };

    private itemAddedOrDeleted(ev: CollectionEvent<HomeObjects3D.Item & HomeObjects3D.Source>, listener: PropertyChangeSupport.Listener, index?: number): void {
        const item = ev.getItem();
        const added = ev.getType() === CollectionEvent.Type.ADD;
        if (added) {
            this.addObject(item, index);
        } else {
            this.deleteObject(item);
        }
        HomeObjects3D.listenTo(item, listener, added);
    }

    private readonly wallsAlphaChanged = (): void => {
        this.update(this.home.getWalls());
        this.update(this.home.getRooms());
    };

    private readonly selectionListener: SelectionListener = {
        selectionChanged: (ev) => {
            if (ev != null) {
                this.updateWithGroups(ev.getOldSelectedItems() as Selectable[]);
                this.updateWithGroups(ev.getSelectedItems() as Selectable[]);
            }
        }
    };

    private addObject(item: HomeObjects3D.Item, index?: number): void {
        const object3D = this.factory.createObject3D(this.home, item, false) as HomeObjects3D.Object3D;
        this.objects3D.set(item, object3D);
        if (index === undefined) {
            this.root.addChild(object3D);
        } else {
            this.root.insertChild(object3D, index);
        }
    }

    private addPieceOfFurniture(piece: HomePieceOfFurniture): void {
        for (const single of HomeObjects3D.singlePieces(piece)) {
            this.addObject(single);
        }
    }

    /** Detaches from the scene the branch matching <code>item</code>. */
    private deleteObject(item: HomeObjects3D.Item): void {
        const object3D = this.objects3D.get(item);
        if (object3D !== undefined) {
            object3D.detach();
            this.objects3D.delete(item);
        }
    }

    private updateAll(): void {
        const items: HomeObjects3D.Item[] = [];
        this.objects3D.forEach((object3D, item) => {
            items.push(item);
        });
        this.update(items);
    }

    /** Updates the objects of <code>items</code> later, each once for all the changes made until then. */
    public update(items: HomeObjects3D.Item[]): void {
        let awaited = this.itemsToUpdate;
        if (awaited == null) {
            const all: HomeObjects3D.Item[] = [];
            window.setTimeout(() => this.updateNow(all), 0);
            this.itemsToUpdate = all;
            awaited = all;
        }
        for (const item of items) {
            if (awaited.indexOf(item) < 0) {
                awaited.push(item);
            }
        }
        this.extent.invalidate();
    }

    private updateNow(items: HomeObjects3D.Item[]): void {
        this.itemsToUpdate = null;
        for (const item of items) {
            // Check object wasn't deleted since the change
            const object3D = this.objects3D.get(item);
            if (object3D !== undefined) {
                object3D.update();
            }
        }
    }

    /** Updates the objects of <code>items</code>, and those of the pieces of the groups among them. */
    public updateWithGroups(items: Selectable[]): void {
        this.update(items);
        for (const item of items) {
            if (item instanceof HomeFurnitureGroup) {
                this.update(item.getAllFurniture());
            }
        }
    }

    private updateGroundUnder(level: Level | null): void {
        if (level != null && level.getElevation() < 0) {
            this.updateGround();
        }
    }

    /** Updates walls that may intersect from the given doors or window. */
    private updateIntersectingWalls(doorsOrWindows: HomePieceOfFurniture[]): void {
        const points = Array.prototype.concat.apply([], doorsOrWindows.map((piece) => piece.getPoints())) as number[][];
        const xs = points.map((point) => point[0]);
        const ys = points.map((point) => point[1]);
        const [xMin, yMin, xMax, yMax] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
        this.update(this.home.getWalls().filter((wall) => wall.intersectsRectangle(xMin, yMin, xMax, yMax)));
    }
}

namespace HomeObjects3D {
    export type Item = Selectable;
    export type Object3D = BranchGroup3D & { update(): void };

    /** What the listeners are added to: an item of the home or a level. */
    export interface Source {
        addPropertyChangeListener(listener: PropertyChangeSupport.Listener): void;
        removePropertyChangeListener(listener: PropertyChangeSupport.Listener): void;
    }
}
