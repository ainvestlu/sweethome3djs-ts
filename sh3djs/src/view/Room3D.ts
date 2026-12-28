/*
 * Converted from Sweet Home 3D JS 7.5.2's Room3D.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * Room3D.js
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
 * Root of room branch.
 * @author Emmanuel Puybaret
 */
class Room3D extends Object3DBranch {
    public static readonly FLOOR_PART: number = 0;

    public static readonly CEILING_PART: number = 1;

    private readonly roomHome: Home;

    /**
     * Creates the 3D room matching the given home <code>room</code>.
     */
    public constructor(room: Room, home: Home, preferences: UserPreferences | null, ignoreCeilingPart: boolean, waitTextureLoadingEnd: boolean) {
        super(room, home, preferences);
        this.roomHome = home;

        // Add room floor and ceiling empty shapes to branch
        this.addChild(this.createRoomPartShape());
        this.addChild(this.createRoomPartShape());

        // Add selection node
        const roomSelectionShape = new Shape3D();
        roomSelectionShape.setAppearance(this.getSelectionAppearance());
        roomSelectionShape.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
        this.addChild(roomSelectionShape);

        // Set room shape geometry and appearance
        this.updateRoomGeometry();
        this.updateRoomAppearance(waitTextureLoadingEnd);
        if (ignoreCeilingPart) {
            this.removeChild(Room3D.CEILING_PART);
        }
    }

    /**
     * Returns a new room part shape with no geometry
     * and a default appearance with a white material.
     */
    private createRoomPartShape(): Shape3D {
        const roomShape = new Shape3D();
        roomShape.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
        const roomAppearance = new Appearance3D();
        roomShape.setAppearance(roomAppearance);
        this.updateAppearanceMaterial(roomAppearance, Object3DBranch.DEFAULT_COLOR, Object3DBranch.DEFAULT_AMBIENT_COLOR, 0);
        return roomShape;
    }

    public update(): void {
        this.updateRoomGeometry();
        this.updateRoomAppearance(false);
    }

    /**
     * Sets the 3D geometry of this room shapes that matches its 2D geometry.
     */
    private updateRoomGeometry(): void {
        const room = this.getUserData() as Room;
        this.updateRoomPartGeometry(Room3D.FLOOR_PART, room.getFloorTexture());
        if (this.hasCeilingPart()) {
            this.updateRoomPartGeometry(Room3D.CEILING_PART, room.getCeilingTexture());
        }
        const level = room.getLevel();
        this.setPickable(this.roomHome.getEnvironment().getWallsAlpha() === 0
            || level == null
            || level.getElevation() <= 0);
    }

    /**
     * Returns <code>true</code> if the ceiling part wasn't removed by the constructor (<code>ignoreCeilingPart</code>).
     */
    private hasCeilingPart(): boolean {
        return this.getChildren().length > 2;
    }

    /**
     * Returns the selection shape, the last child: the one after the ceiling part, or after the floor part when the ceiling part was removed.
     */
    private getSelectionShape(): Shape3D {
        return this.getChild(this.hasCeilingPart() ? 2 : 1) as Shape3D;
    }

    private updateRoomPartGeometry(roomPart: number, texture: HomeTexture | null): void {
        const roomShape = this.getChild(roomPart) as Shape3D;
        const currentGeometriesCount = roomShape.getGeometries().length;
        const room = this.getUserData() as Room;
        const level = room.getLevel();
        // a level hidden from the view is still built: it casts its shadow (HomeLighting draws it for the shadow maps only); an unviewable one is not
        if (level == null || level.isViewable()) {
            const geometries = this.createRoomGeometries(roomPart, texture);
            for (let i = 0; i < geometries.length; i++) {
                roomShape.addGeometry(geometries[i]);
            }
        }
        for (let i = currentGeometriesCount - 1; i >= 0; i--) {
            roomShape.removeGeometry(i);
        }

        const roomSelectionShape = this.getSelectionShape();
        roomSelectionShape.addGeometry(this.createRoomSelectionGeometry());
        if (roomSelectionShape.getGeometries().length > 1) {
            roomSelectionShape.removeGeometry(0);
        }
    }

    /**
     * Returns room geometry computed from its points.
     */
    private createRoomGeometries(roomPart: number, texture: HomeTexture | null): IndexedGeometryArray3D[] {
        const room = this.getUserData() as Room;
        let points = room.getPoints();
        if ((roomPart === Room3D.FLOOR_PART && room.isFloorVisible()
                || roomPart === Room3D.CEILING_PART && room.isCeilingVisible())
            && points.length > 2) {
            const roomLevel = room.getLevel();
            const levels = this.roomHome.getLevels();
            const lastLevel = this.isLastLevel(roomLevel, levels);
            let floorBottomElevation: number;
            let roomElevation: number;
            if (roomLevel != null) {
                roomElevation = roomLevel.getElevation();
                floorBottomElevation = roomElevation - roomLevel.getFloorThickness();
            } else {
                roomElevation = 0;
                floorBottomElevation = 0;
            }
            const firstLevelElevation = levels.length === 0 ? 0 : levels[0].getElevation();
            const floorBottomVisible = roomPart === Room3D.FLOOR_PART
                && roomLevel != null
                && roomElevation !== firstLevelElevation;

            // The floor of a container is as thick as its insulation (PieceShell.ts, no Java original)
            const floorThickness = Number(room.getProperty(PieceShell.FLOOR_PROPERTY)) || 0;

            const roomsAtSameElevation: Room[] = [];
            const ceilingsAtSameFloorBottomElevation: Room[] = [];
            const rooms = this.roomHome.getRooms();
            for (let i = 0; i < rooms.length; i++) {
                const homeRoom = rooms[i];
                const homeRoomLevel = homeRoom.getLevel();
                if (homeRoomLevel == null || homeRoomLevel.isViewableAndVisible()) {
                    if (room === homeRoom
                        || roomLevel === homeRoomLevel
                            && (roomPart === Room3D.FLOOR_PART && homeRoom.isFloorVisible()
                                || roomPart === Room3D.CEILING_PART && homeRoom.isCeilingVisible())
                        || roomLevel != null
                            && homeRoomLevel != null
                            && (roomPart === Room3D.FLOOR_PART
                                    && homeRoom.isFloorVisible()
                                    && Math.abs(roomElevation - homeRoomLevel.getElevation()) < 1.0E-4
                                || roomPart === Room3D.CEILING_PART
                                    && homeRoom.isCeilingVisible()
                                    && !lastLevel
                                    && !this.isLastLevel(homeRoomLevel, levels)
                                    && Math.abs(roomElevation + roomLevel.getHeight() - (homeRoomLevel.getElevation() + homeRoomLevel.getHeight())) < 1.0E-4)) {
                        roomsAtSameElevation.push(homeRoom);
                    } else if (floorBottomVisible
                            && homeRoomLevel != null
                            && homeRoom.isCeilingVisible()
                            && !this.isLastLevel(homeRoomLevel, levels)
                            && Math.abs(floorBottomElevation - (homeRoomLevel.getElevation() + homeRoomLevel.getHeight())) < 1.0E-4) {
                        ceilingsAtSameFloorBottomElevation.push(homeRoom);
                    }
                }
            }
            if (roomLevel != null) {
                roomsAtSameElevation.sort((room1: Room, room2: Room): number => {
                    const level1 = room1.getLevel() as Level;
                    const level2 = room2.getLevel() as Level;
                    const comparison = level1.getElevation() - level2.getElevation();
                    if (comparison !== 0) {
                        return comparison;
                    } else {
                        return level1.getElevationIndex() - level2.getElevationIndex();
                    }
                });
            }

            let visibleStaircases: HomePieceOfFurniture[];
            if (roomLevel == null
                || roomPart === Room3D.CEILING_PART
                    && lastLevel) {
                visibleStaircases = [];
            } else {
                visibleStaircases = this.getVisibleStaircases(this.roomHome.getFurniture(), roomPart, roomLevel,
                    roomLevel.getElevation() === firstLevelElevation);
            }

            let sameElevation = true;
            if (roomPart === Room3D.CEILING_PART && (roomLevel == null || lastLevel)) {
                const firstPointElevation = this.getRoomHeightAt(points[0][0], points[0][1]);
                for (let i = 1; i < points.length && sameElevation; i++) {
                    sameElevation = this.getRoomHeightAt(points[i][0], points[i][1]) === firstPointElevation;
                }
            }

            let roomPoints: number[][][];
            let roomHoles: number[][][];
            let roomPointsWithoutHoles: number[][][];
            let roomVisibleArea: Area | null;
            if (!room.isSingular()
                || sameElevation
                    && (roomsAtSameElevation[roomsAtSameElevation.length - 1] !== room
                        || visibleStaircases.length > 0)) {
                roomVisibleArea = new Area(this.getShape(points));
                if (roomsAtSameElevation.indexOf(room) >= 0) {
                    for (let i = roomsAtSameElevation.length - 1; i > 0 && roomsAtSameElevation[i] !== room; i--) {
                        const otherRoom = roomsAtSameElevation[i];
                        roomVisibleArea.subtract(new Area(this.getShape(otherRoom.getPoints())));
                    }
                }
                this.removeStaircasesFromArea(visibleStaircases, roomVisibleArea);
                roomPoints = [];
                roomHoles = [];
                roomPointsWithoutHoles = this.getAreaPoints(roomVisibleArea, roomPoints, roomHoles, 1, roomPart === Room3D.CEILING_PART);
            } else {
                const clockwise = room.isClockwise();
                if (clockwise && roomPart === Room3D.FLOOR_PART
                    || !clockwise && roomPart === Room3D.CEILING_PART) {
                    points = Room3D.getReversedArray(points);
                }
                roomPoints = [points];
                roomPointsWithoutHoles = roomPoints;
                roomHoles = [];
                roomVisibleArea = null;
            }

            const geometries: IndexedGeometryArray3D[] = [];
            const subpartSize = this.roomHome.getEnvironment().getSubpartSizeUnderLight();

            if (roomPointsWithoutHoles.length !== 0) {
                const roomPointElevations: number[][] = [];
                let roomAtSameElevation = true;
                for (let i = 0; i < roomPointsWithoutHoles.length; i++) {
                    const roomPartPoints = roomPointsWithoutHoles[i];
                    const roomPartPointElevations: number[] = new Array(roomPartPoints.length);
                    for (let j = 0; j < roomPartPoints.length; j++) {
                        roomPartPointElevations[j] = roomPart === Room3D.FLOOR_PART
                            ? roomElevation + floorThickness
                            : this.getRoomHeightAt(roomPartPoints[j][0], roomPartPoints[j][1]);
                        if (roomAtSameElevation && j > 0) {
                            roomAtSameElevation = roomPartPointElevations[j] === roomPartPointElevations[j - 1];
                        }
                    }
                    roomPointElevations.push(roomPartPointElevations);
                }

                if (roomAtSameElevation && subpartSize > 0) {
                    for (let i = 0; i < roomPointsWithoutHoles.length; i++) {
                        const roomPartPoints = roomPointsWithoutHoles[i];
                        // Subdivide area in smaller squares to ensure a smoother effect with point lights
                        const bounds = Room3D.getPointsBounds(roomPartPoints);
                        const roomPartArea = new Area(this.getShape(roomPartPoints));
                        for (let xSquare = bounds.xMin; xSquare < bounds.xMax; xSquare += subpartSize) {
                            for (let zSquare = bounds.zMin; zSquare < bounds.zMax; zSquare += subpartSize) {
                                const roomPartSquare = new Area(new Rectangle2D.Float(xSquare, zSquare, subpartSize, subpartSize));
                                roomPartSquare.intersect(roomPartArea);
                                if (!roomPartSquare.isEmpty()) {
                                    const geometryPartPointsWithoutHoles = this.getAreaPoints(roomPartSquare, 1, roomPart === Room3D.CEILING_PART);
                                    if (geometryPartPointsWithoutHoles.length !== 0) {
                                        geometries.push(this.computeRoomPartGeometry(geometryPartPointsWithoutHoles,
                                            null, roomPointElevations[i][0], floorBottomElevation,
                                            roomPart === Room3D.FLOOR_PART, false, texture));
                                    }
                                }
                            }
                        }
                    }
                } else {
                    geometries.push(this.computeRoomPartGeometry(roomPointsWithoutHoles, roomPointElevations,
                        roomElevation, floorBottomElevation, roomPart === Room3D.FLOOR_PART, false, texture));
                }
                if (roomLevel != null
                    && roomPart === Room3D.FLOOR_PART
                    && roomLevel.getElevation() !== firstLevelElevation) {
                    geometries.push(this.computeRoomBorderGeometry(roomPoints, roomHoles, roomLevel, roomElevation, texture));
                }
            }

            if (floorBottomVisible) {
                let floorBottomPointsWithoutHoles: number[][][];
                if (roomVisibleArea != null
                    || ceilingsAtSameFloorBottomElevation.length > 0) {
                    const floorBottomVisibleArea = roomVisibleArea != null ? roomVisibleArea : new Area(this.getShape(points));
                    for (let i = 0; i < ceilingsAtSameFloorBottomElevation.length; i++) {
                        const otherRoom = ceilingsAtSameFloorBottomElevation[i];
                        floorBottomVisibleArea.subtract(new Area(this.getShape(otherRoom.getPoints())));
                    }
                    floorBottomPointsWithoutHoles = this.getAreaPoints(floorBottomVisibleArea, 1, true);
                } else {
                    floorBottomPointsWithoutHoles = [Room3D.getReversedArray(points)];
                }

                if (floorBottomPointsWithoutHoles.length !== 0) {
                    if (subpartSize > 0) {
                        for (let i = 0; i < floorBottomPointsWithoutHoles.length; i++) {
                            const floorBottomPartPoints = floorBottomPointsWithoutHoles[i];
                            const bounds = Room3D.getPointsBounds(floorBottomPartPoints);
                            const floorBottomPartArea = new Area(this.getShape(floorBottomPartPoints));
                            for (let xSquare = bounds.xMin; xSquare < bounds.xMax; xSquare += subpartSize) {
                                for (let zSquare = bounds.zMin; zSquare < bounds.zMax; zSquare += subpartSize) {
                                    const floorBottomPartSquare = new Area(new Rectangle2D.Float(xSquare, zSquare, subpartSize, subpartSize));
                                    floorBottomPartSquare.intersect(floorBottomPartArea);
                                    if (!floorBottomPartSquare.isEmpty()) {
                                        const geometryPartPointsWithoutHoles = this.getAreaPoints(floorBottomPartSquare, 1, true);
                                        if (geometryPartPointsWithoutHoles.length !== 0) {
                                            geometries.push(this.computeRoomPartGeometry(geometryPartPointsWithoutHoles,
                                                null, roomElevation, floorBottomElevation,
                                                true, true, texture));
                                        }
                                    }
                                }
                            }
                        }
                    } else {
                        geometries.push(this.computeRoomPartGeometry(floorBottomPointsWithoutHoles, null,
                            roomElevation, floorBottomElevation, true, true, texture));
                    }
                }
            }

            return geometries;
        } else {
            return [];
        }
    }

    /**
     * Returns the bounds in x and z of the given points.
     */
    private static getPointsBounds(points: number[][]): { xMin: number, xMax: number, zMin: number, zMax: number } {
        const bounds = { xMin: Infinity, xMax: -Infinity, zMin: Infinity, zMax: -Infinity };
        for (let i = 0; i < points.length; i++) {
            bounds.xMin = Math.min(bounds.xMin, points[i][0]);
            bounds.xMax = Math.max(bounds.xMax, points[i][0]);
            bounds.zMin = Math.min(bounds.zMin, points[i][1]);
            bounds.zMax = Math.max(bounds.zMax, points[i][1]);
        }
        return bounds;
    }

    /**
     * Returns the room part geometry matching the given points.
     */
    private computeRoomPartGeometry(geometryPoints: number[][][], roomPointElevations: number[][] | null,
                                    roomPartElevation: number, floorBottomElevation: number,
                                    floorPart: boolean, floorBottomPart: boolean, texture: HomeTexture | null): IndexedGeometryArray3D {
        const stripCounts: number[] = new Array(geometryPoints.length);
        let vertexCount = 0;
        for (let i = 0; i < geometryPoints.length; i++) {
            stripCounts[i] = geometryPoints[i].length;
            vertexCount += stripCounts[i];
        }
        const coords: Float32Array[] = new Array(vertexCount);
        let i = 0;
        for (let j = 0; j < geometryPoints.length; j++) {
            const areaPoints = geometryPoints[j];
            const roomPartPointElevations = roomPointElevations != null
                ? roomPointElevations[j]
                : null;
            for (let k = 0; k < areaPoints.length; k++) {
                const y = floorBottomPart
                    ? floorBottomElevation
                    : (roomPartPointElevations != null
                        ? roomPartPointElevations[k]
                        : roomPartElevation);
                coords[i++] = vec3.fromValues(areaPoints[k][0], y, areaPoints[k][1]);
            }
        }

        const geometryInfo = new GeometryInfo3D(GeometryInfo3D.POLYGON_ARRAY);
        geometryInfo.setCoordinates(coords);
        geometryInfo.setStripCounts(stripCounts);

        if (texture != null) {
            const textureCoords: Float32Array[] = new Array(vertexCount);
            i = 0;
            for (let j = 0; j < geometryPoints.length; j++) {
                const areaPoints = geometryPoints[j];
                for (let k = 0; k < areaPoints.length; k++) {
                    textureCoords[i++] = vec2.fromValues(areaPoints[k][0],
                        floorPart
                            ? -areaPoints[k][1]
                            : areaPoints[k][1]);
                }
            }
            geometryInfo.setTextureCoordinates(textureCoords);
        }
        geometryInfo.setGeneratedNormals(true);
        return geometryInfo.getIndexedGeometryArray();
    }

    /**
     * Returns the room border geometry matching the given points.
     */
    private computeRoomBorderGeometry(geometryRooms: number[][][], geometryHoles: number[][][],
                                      roomLevel: Level, roomElevation: number, texture: HomeTexture | null): IndexedGeometryArray3D {
        let vertexCount = 0;
        for (let i = 0; i < geometryRooms.length; i++) {
            vertexCount += geometryRooms[i].length;
        }
        for (let i = 0; i < geometryHoles.length; i++) {
            vertexCount += geometryHoles[i].length;
        }
        vertexCount = vertexCount * 4;

        let i = 0;
        const coords: Float32Array[] = new Array(vertexCount);
        const floorBottomElevation = roomElevation - roomLevel.getFloorThickness();
        for (let index = 0; index < geometryRooms.length; index++) {
            const geometryPoints = geometryRooms[index];
            for (let j = 0; j < geometryPoints.length; j++) {
                coords[i++] = vec3.fromValues(geometryPoints[j][0], roomElevation, geometryPoints[j][1]);
                coords[i++] = vec3.fromValues(geometryPoints[j][0], floorBottomElevation, geometryPoints[j][1]);
                const nextPoint = j < geometryPoints.length - 1
                    ? j + 1
                    : 0;
                coords[i++] = vec3.fromValues(geometryPoints[nextPoint][0], floorBottomElevation, geometryPoints[nextPoint][1]);
                coords[i++] = vec3.fromValues(geometryPoints[nextPoint][0], roomElevation, geometryPoints[nextPoint][1]);
            }
        }
        for (let index = 0; index < geometryHoles.length; index++) {
            const geometryHole = geometryHoles[index];
            for (let j = 0; j < geometryHole.length; j++) {
                coords[i++] = vec3.fromValues(geometryHole[j][0], roomElevation, geometryHole[j][1]);
                const nextPoint = j < geometryHole.length - 1
                    ? j + 1
                    : 0;
                coords[i++] = vec3.fromValues(geometryHole[nextPoint][0], roomElevation, geometryHole[nextPoint][1]);
                coords[i++] = vec3.fromValues(geometryHole[nextPoint][0], floorBottomElevation, geometryHole[nextPoint][1]);
                coords[i++] = vec3.fromValues(geometryHole[j][0], floorBottomElevation, geometryHole[j][1]);
            }
        }

        const geometryInfo = new GeometryInfo3D(GeometryInfo3D.QUAD_ARRAY);
        geometryInfo.setCoordinates(coords);

        if (texture != null) {
            const textureCoords: Float32Array[] = new Array(vertexCount);
            i = 0;
            if (texture.isFittingArea()) {
                for (let index = 0; index < geometryRooms.length; index++) {
                    const geometryPoints = geometryRooms[index];
                    for (let j = 0; j < geometryPoints.length; j++) {
                        const nextPoint = j < geometryPoints.length - 1
                            ? j + 1
                            : 0;
                        const start = vec2.fromValues(geometryPoints[j][0], -geometryPoints[j][1]);
                        const end = vec2.fromValues(geometryPoints[nextPoint][0], -geometryPoints[nextPoint][1]);
                        textureCoords[i++] = start;
                        textureCoords[i++] = start;
                        textureCoords[i++] = end;
                        textureCoords[i++] = end;
                    }
                }
                for (let index = 0; index < geometryHoles.length; index++) {
                    const geometryHole = geometryHoles[index];
                    for (let j = 0; j < geometryHole.length; j++) {
                        const nextPoint = j < geometryHole.length - 1
                            ? j + 1
                            : 0;
                        const start = vec2.fromValues(geometryHole[j][0], -geometryHole[j][1]);
                        const end = vec2.fromValues(geometryHole[nextPoint][0], -geometryHole[nextPoint][1]);
                        textureCoords[i++] = start;
                        textureCoords[i++] = end;
                        textureCoords[i++] = end;
                        textureCoords[i++] = start;
                    }
                }
            } else {
                for (let index = 0; index < geometryRooms.length; index++) {
                    const geometryPoints = geometryRooms[index];
                    for (let j = 0; j < geometryPoints.length; j++) {
                        textureCoords[i++] = vec2.fromValues(0, roomLevel.getFloorThickness());
                        textureCoords[i++] = vec2.fromValues(0, 0);
                        const nextPoint = j < geometryPoints.length - 1
                            ? j + 1
                            : 0;
                        const textureCoord = Point2D.distance(geometryPoints[j][0], geometryPoints[j][1], geometryPoints[nextPoint][0], geometryPoints[nextPoint][1]);
                        textureCoords[i++] = vec2.fromValues(textureCoord, 0);
                        textureCoords[i++] = vec2.fromValues(textureCoord, roomLevel.getFloorThickness());
                    }
                }
                for (let index = 0; index < geometryHoles.length; index++) {
                    const geometryHole = geometryHoles[index];
                    for (let j = 0; j < geometryHole.length; j++) {
                        textureCoords[i++] = vec2.fromValues(0, 0);
                        const nextPoint = j < geometryHole.length - 1
                            ? j + 1
                            : 0;
                        const textureCoord = Point2D.distance(geometryHole[j][0], geometryHole[j][1], geometryHole[nextPoint][0], geometryHole[nextPoint][1]);
                        textureCoords[i++] = vec2.fromValues(textureCoord, 0);
                        textureCoords[i++] = vec2.fromValues(textureCoord, roomLevel.getFloorThickness());
                        textureCoords[i++] = vec2.fromValues(0, roomLevel.getFloorThickness());
                    }
                }
            }
            geometryInfo.setTextureCoordinates(textureCoords);
        }

        geometryInfo.setCreaseAngle(Math.PI / 8);
        geometryInfo.setGeneratedNormals(true);
        return geometryInfo.getIndexedGeometryArray();
    }

    private removeStaircasesFromArea(visibleStaircases: HomePieceOfFurniture[], area: Area): void {
        const modelManager = ModelManager.getInstance();
        for (let i = 0; i < visibleStaircases.length; i++) {
            area.subtract(modelManager.getAreaOnFloor(visibleStaircases[i]));
        }
    }

    /**
     * Returns the visible staircases among the given <code>furniture</code>.
     */
    private getVisibleStaircases(furniture: HomePieceOfFurniture[], roomPart: number, roomLevel: Level, firstLevel: boolean): HomePieceOfFurniture[] {
        const visibleStaircases: HomePieceOfFurniture[] = [];
        for (let i = 0; i < furniture.length; i++) {
            const piece = furniture[i];
            const pieceLevel = piece.getLevel();
            if (piece.isVisible()
                && (pieceLevel == null
                    || pieceLevel.isViewable())) {
                if (piece instanceof HomeFurnitureGroup) {
                    for (const item of this.getVisibleStaircases(piece.getFurniture(), roomPart, roomLevel, firstLevel)) {
                        visibleStaircases.push(item);
                    }
                } else {
                    const cutOutShape = piece.getStaircaseCutOutShape();
                    if (cutOutShape != null
                        && "false" !== cutOutShape.toLowerCase()
                        && (roomPart === Room3D.FLOOR_PART
                                && piece.getGroundElevation() < roomLevel.getElevation()
                                && piece.getGroundElevation() + piece.getHeight() >= roomLevel.getElevation() - (firstLevel ? 0 : roomLevel.getFloorThickness())
                            || roomPart === Room3D.CEILING_PART
                                && piece.getGroundElevation() < roomLevel.getElevation() + roomLevel.getHeight()
                                && piece.getGroundElevation() + piece.getHeight() >= roomLevel.getElevation() + roomLevel.getHeight())) {
                        visibleStaircases.push(piece);
                    }
                }
            }
        }
        return visibleStaircases;
    }

    /**
     * Returns an array that cites <code>points</code> in reverse order.
     */
    private static getReversedArray(points: number[][]): number[][] {
        return points.slice(0).reverse();
    }

    /**
     * Returns the room height at the given point.
     */
    private getRoomHeightAt(x: number, y: number): number {
        let smallestDistance = Infinity;
        const room = this.getUserData() as Room;
        const home = this.roomHome;
        const roomLevel = room.getLevel();
        const roomElevation = roomLevel != null
            ? roomLevel.getElevation()
            : 0;
        let roomHeight = roomElevation
            + (roomLevel == null ? home.getWallHeight() : roomLevel.getHeight());
        const levels = home.getLevels();
        if (roomLevel == null || this.isLastLevel(roomLevel, levels)) {
            const walls = home.getWalls();
            if (room.isCeilingFlat()) {
                // Search the highest wall at last level
                let roomHeightSet = false;
                for (let index = 0; index < walls.length; index++) {
                    const wall = walls[index];
                    const wallLevel = wall.getLevel();
                    if ((wallLevel == null || wallLevel.isViewable())
                        && wall.isAtLevel(roomLevel)) {
                        const height = wall.getHeight();
                        if (height != null) {
                            let wallHeight = height;
                            if (wallLevel != null) {
                                wallHeight += wallLevel.getElevation();
                            }
                            if (roomHeightSet) {
                                roomHeight = Math.max(roomHeight, wallHeight);
                            } else {
                                roomHeight = wallHeight;
                                roomHeightSet = true;
                            }
                        }
                        const heightAtEnd = wall.getHeightAtEnd();
                        if (heightAtEnd != null) {
                            let wallHeightAtEnd = heightAtEnd;
                            if (wallLevel != null) {
                                wallHeightAtEnd += wallLevel.getElevation();
                            }
                            if (roomHeightSet) {
                                roomHeight = Math.max(roomHeight, wallHeightAtEnd);
                            } else {
                                roomHeight = wallHeightAtEnd;
                                roomHeightSet = true;
                            }
                        }
                    }
                }
            } else {
                let closestWall: Wall | null = null;
                let closestWallPoints: number[][] = [];
                let closestIndex = -1;
                for (let index = 0; index < walls.length; index++) {
                    const wall = walls[index];
                    const wallLevel = wall.getLevel();
                    if ((wallLevel == null || wallLevel.isViewable())
                        && wall.isAtLevel(roomLevel)) {
                        const points = wall.getPoints();
                        for (let i = 0; i < points.length; i++) {
                            const distanceToWallPoint = Point2D.distanceSq(points[i][0], points[i][1], x, y);
                            if (distanceToWallPoint < smallestDistance) {
                                closestWall = wall;
                                closestWallPoints = points;
                                closestIndex = i;
                                smallestDistance = distanceToWallPoint;
                            }
                        }
                    }
                }

                if (closestWall != null) {
                    const closestWallLevel = closestWall.getLevel();
                    roomHeight = closestWallLevel == null ? 0 : closestWallLevel.getElevation();
                    const wallHeightAtStart = closestWall.getHeight();
                    if (closestIndex === 0 || closestIndex === closestWallPoints.length - 1) {
                        roomHeight += wallHeightAtStart != null
                            ? wallHeightAtStart
                            : home.getWallHeight();
                    } else {
                        if (closestWall.isTrapezoidal()) {
                            const arcExtent = closestWall.getArcExtent();
                            const heightAtEnd = closestWall.getHeightAtEnd() as number;
                            if (arcExtent == null
                                || arcExtent === 0
                                || closestIndex === Math.floor(closestWallPoints.length / 2)
                                || closestIndex === Math.floor(closestWallPoints.length / 2) - 1) {
                                roomHeight += heightAtEnd;
                            } else {
                                const xArcCircleCenter = closestWall.getXArcCircleCenter() as number;
                                const yArcCircleCenter = closestWall.getYArcCircleCenter() as number;
                                const xClosestPoint = closestWallPoints[closestIndex][0];
                                const yClosestPoint = closestWallPoints[closestIndex][1];
                                const centerToClosestPointDistance = Point2D.distance(xArcCircleCenter, yArcCircleCenter, xClosestPoint, yClosestPoint);
                                const xStart = closestWall.getXStart();
                                const yStart = closestWall.getYStart();
                                const centerToStartPointDistance = Point2D.distance(xArcCircleCenter, yArcCircleCenter, xStart, yStart);
                                let scalarProduct = (xClosestPoint - xArcCircleCenter) * (xStart - xArcCircleCenter)
                                    + (yClosestPoint - yArcCircleCenter) * (yStart - yArcCircleCenter);
                                scalarProduct /= (centerToClosestPointDistance * centerToStartPointDistance);
                                const arcExtentToClosestWallPoint = Math.acos(scalarProduct) * (arcExtent > 0 ? 1 : -1);
                                const heightAtStart = wallHeightAtStart as number;
                                roomHeight += heightAtStart
                                    + (heightAtEnd - heightAtStart) * arcExtentToClosestWallPoint / arcExtent;
                            }
                        } else {
                            roomHeight += (wallHeightAtStart != null ? wallHeightAtStart : home.getWallHeight());
                        }
                    }
                }
            }
        }
        return roomHeight;
    }

    /**
     * Returns <code>true</code> if the given level is the last level in home.
     */
    private isLastLevel(level: Level | null, levels: Level[]): boolean {
        return level == null
            ? levels.length === 0
            : levels.indexOf(level) === levels.length - 1;
    }

    /**
     * Returns the selection geometry of this room.
     */
    private createRoomSelectionGeometry(): IndexedLineArray3D {
        const room = this.getUserData() as Room;
        const roomLevel = room.getLevel();
        const levels = this.roomHome.getLevels();
        let floorBottomElevation: number;
        let roomElevation: number;
        if (roomLevel != null) {
            roomElevation = roomLevel.getElevation();
            floorBottomElevation = roomElevation - roomLevel.getFloorThickness();
        } else {
            roomElevation = 0;
            floorBottomElevation = 0;
        }
        const firstLevelElevation = levels.length === 0 ? 0 : levels[0].getElevation();
        let floorVisible = room.isFloorVisible();
        const floorBottomVisible = floorVisible
            && roomLevel != null
            && roomElevation !== firstLevelElevation;

        const roomPoints = room.getPoints();
        const ceilingVisible = room.isCeilingVisible();
        if (!floorVisible && !ceilingVisible) {
            // If floor and ceiling not visible, draw at least floor contour for feedback
            floorVisible = true;
        }
        const selectionCoordinates: Float32Array[] = new Array(roomPoints.length * ((floorVisible ? (floorBottomVisible ? 2 : 1) : 0)
            + (ceilingVisible ? 1 : 0)));
        const indices: number[] = new Array((floorVisible ? (floorBottomVisible ? roomPoints.length * 6 : roomPoints.length * 2) : 0)
            + (ceilingVisible ? (roomPoints.length * 2) : 0));
        let j = 0;
        let k = 0;
        if (floorVisible) {
            // Contour at room elevation
            for (let i = 0; i < roomPoints.length; i++, j++) {
                selectionCoordinates[j] = vec3.fromValues(roomPoints[i][0], roomElevation, roomPoints[i][1]);
                indices[k++] = j;
                if (i > 0) {
                    indices[k++] = j;
                }
            }
            indices[k++] = 0;

            if (floorBottomVisible) {
                // Contour at floor bottom
                for (let i = 0; i < roomPoints.length; i++, j++) {
                    selectionCoordinates[j] = vec3.fromValues(roomPoints[i][0], floorBottomElevation, roomPoints[i][1]);
                    indices[k++] = j;
                    if (i > 0) {
                        indices[k++] = j;
                    }
                }
                indices[k++] = roomPoints.length;

                for (let i = 0; i < roomPoints.length; i++) {
                    indices[k++] = i;
                    indices[k++] = i + roomPoints.length;
                }
            }
        }

        if (ceilingVisible) {
            // Contour at room ceiling
            for (let i = 0; i < roomPoints.length; i++, j++) {
                selectionCoordinates[j] = vec3.fromValues(roomPoints[i][0], this.getRoomHeightAt(roomPoints[i][0], roomPoints[i][1]), roomPoints[i][1]);
                indices[k++] = j;
                if (i > 0) {
                    indices[k++] = j;
                }
            }
            indices[k++] = selectionCoordinates.length - roomPoints.length;
        }

        return new IndexedLineArray3D(selectionCoordinates, indices);
    }

    /**
     * Sets room appearance with its color, texture.
     */
    private updateRoomAppearance(waitTextureLoadingEnd: boolean): void {
        const room = this.getUserData() as Room;
        const level = room.getLevel();
        const ignoreFloorTransparency = level == null || level.getElevation() <= 0;
        this.updateRoomPartAppearance((this.getChild(Room3D.FLOOR_PART) as Shape3D).getAppearance() as Appearance3D,
            room.getFloorTexture(), waitTextureLoadingEnd, room.getFloorColor(), room.getFloorShininess(), room.isFloorVisible(), ignoreFloorTransparency, true);
        if (this.hasCeilingPart()) {
            const ignoreCeillingTransparency = level == null;
            this.updateRoomPartAppearance((this.getChild(Room3D.CEILING_PART) as Shape3D).getAppearance() as Appearance3D,
                room.getCeilingTexture(), waitTextureLoadingEnd, room.getCeilingColor(), room.getCeilingShininess(), room.isCeilingVisible(), ignoreCeillingTransparency, false);
        }
        const selectionShapeAppearance = this.getSelectionShape().getAppearance() as Appearance3D;
        const userPreferences = this.getUserPreferences();
        selectionShapeAppearance.setVisible(userPreferences != null
            && userPreferences.isEditingIn3DViewEnabled()
            && this.roomHome.isItemSelected(room));
    }

    /**
     * Sets room part appearance with its color, texture and visibility.
     */
    private updateRoomPartAppearance(roomPartAppearance: Appearance3D, roomPartTexture: HomeTexture | null, waitTextureLoadingEnd: boolean,
                                     roomPartColor: number | null, shininess: number, visible: boolean, ignoreTransparency: boolean, floor: boolean): void {
        if (roomPartTexture == null) {
            this.updateAppearanceMaterial(roomPartAppearance, roomPartColor, roomPartColor, shininess);
            this.clearAppearanceTexture(roomPartAppearance);
        } else {
            this.updateAppearanceMaterial(roomPartAppearance, Object3DBranch.DEFAULT_COLOR, Object3DBranch.DEFAULT_AMBIENT_COLOR, shininess);
            const room = this.getUserData() as Room;
            if (roomPartTexture.isFittingArea()) {
                this.updateTextureTransformFittingArea(roomPartAppearance, roomPartTexture, room.getPoints(), floor);
            } else {
                this.updateTextureTransform(roomPartAppearance, roomPartTexture, true);
            }
            this.loadAppearanceTexture(roomPartAppearance, roomPartTexture, waitTextureLoadingEnd);
        }
        const upperRoomsAlpha = this.roomHome.getEnvironment().getWallsAlpha();
        if (ignoreTransparency || upperRoomsAlpha === 0) {
            roomPartAppearance.setTransparency(0);
        } else {
            roomPartAppearance.setTransparency(upperRoomsAlpha);
        }
        roomPartAppearance.setVisible(visible);
    }
}
