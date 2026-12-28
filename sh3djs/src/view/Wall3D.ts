/*
 * Converted from Sweet Home 3D JS 7.5.2's Wall3D.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * Wall3D.js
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
 * Root of wall branch.
 * @author Emmanuel Puybaret
 */
class Wall3D extends Object3DBranch {
    private static readonly LEVEL_ELEVATION_SHIFT: number = 0.1;

    private static readonly FULL_FACE_CUT_OUT_AREA: Area = new Area(new Rectangle2D.Float(-0.5, 0.5, 1, 1));

    private static readonly WALL_LEFT_SIDE: number = 0;

    private static readonly WALL_RIGHT_SIDE: number = 1;

    /** The front areas computed for the models of doors and windows, for each model, rotation and cut out shape. */
    private static readonly rotatedModelsFrontAreas: Wall3D.RotatedModelFrontArea[] = [];

    /** The place of the first inner layer among the children: after the parts of the two sides and the selection shape. */
    private static readonly FIRST_LAYER_CHILD: number = 9;

    private readonly wallHome: Home;

    /** The shapes of the layers between the two outer ones (WallLayers), none for a wall without layers. */
    private readonly layerShapes: Shape3D[] = [];

    /**
     * Creates the 3D wall matching the given home <code>wall</code>.
     */
    public constructor(wall: Wall, home: Home, preferences: UserPreferences | null, waitModelAndTextureLoadingEnd: boolean) {
        super(wall, home, preferences);
        this.wallHome = home;

        for (let i = 0; i < 8; i++) {
            const wallSideGroup = new Group3D();
            wallSideGroup.addChild(this.createWallPartShape());
            this.addChild(wallSideGroup);
        }

        // Add selection node
        const wallSelectionShape = new Shape3D();
        wallSelectionShape.setAppearance(this.getSelectionAppearance());
        wallSelectionShape.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
        this.addChild(wallSelectionShape);

        const layers = WallLayers.of(wall);
        for (let i = 0; layers != null && i < layers.colors.length; i++) {
            const layerShape = this.createWallPartShape();
            this.layerShapes.push(layerShape);
            this.addChild(layerShape);
        }

        this.updateWallGeometry(waitModelAndTextureLoadingEnd);
        this.updateWallAppearance(waitModelAndTextureLoadingEnd);
    }

    /**
     * Returns the layers this wall is drawn with, <code>null</code> for a wall drawn in two halves: one without layers, or bent.
     */
    private getLayers(): WallLayers | null {
        const wall = this.getUserData() as Wall;
        const arcExtent = wall.getArcExtent();
        const layers = arcExtent == null || arcExtent === 0 ? WallLayers.of(wall) : null;
        return layers != null && layers.colors.length === this.layerShapes.length ? layers : null;
    }

    /**
     * Returns a new wall part shape with no geometry and a default appearance with
     * a white material.
     */
    private createWallPartShape(): Shape3D {
        const wallShape = new Shape3D();
        wallShape.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
        const wallAppearance = new Appearance3D();
        wallShape.setAppearance(wallAppearance);
        this.updateAppearanceMaterial(wallAppearance, Object3DBranch.DEFAULT_COLOR, Object3DBranch.DEFAULT_AMBIENT_COLOR, 0);
        return wallShape;
    }

    public update(): void {
        this.updateWallGeometry(false);
        this.updateWallAppearance(false);
    }

    /**
     * Sets the 3D geometry of this wall shapes that matches its 2D geometry.
     */
    private updateWallGeometry(waitDoorOrWindowModelsLoadingEnd: boolean): void {
        this.updateWallSideGeometry(Wall3D.WALL_LEFT_SIDE, waitDoorOrWindowModelsLoadingEnd);
        this.updateWallSideGeometry(Wall3D.WALL_RIGHT_SIDE, waitDoorOrWindowModelsLoadingEnd);
        for (let i = 0; i < this.layerShapes.length; i++) {
            this.updateLayerGeometry(i, waitDoorOrWindowModelsLoadingEnd);
        }
        this.setPickable(this.wallHome.getEnvironment().getWallsAlpha() === 0);

        const wallSelectionShape = this.getChild(8) as Shape3D;
        wallSelectionShape.addGeometry(this.createWallSelectionGeometry());
        if (wallSelectionShape.getGeometries().length > 1) {
            wallSelectionShape.removeGeometry(0);
        }
    }

    /**
     * Sets the geometry of the inner layer <code>index</code>: what the top, the ends and the holes of the wall show of it, in one shape.
     */
    private updateLayerGeometry(index: number, waitDoorOrWindowModelsLoadingEnd: boolean): void {
        const wall = this.getUserData() as Wall;
        const level = wall.getLevel();
        const layerShape = this.layerShapes[index];
        const currentGeometriesCount = layerShape.getGeometries().length;
        if (this.getLayers() != null && (level == null || level.isViewable())) {
            const geometries: (IndexedGeometryArray3D | null)[] = [];
            // The surroundings of a window that is not rectangular are drawn by the two sides, up to the middle of the wall
            this.createWallGeometries(geometries, geometries, geometries, Wall3D.FIRST_LAYER_CHILD + index, null, null, waitDoorOrWindowModelsLoadingEnd, null);
            for (const geometry of geometries) {
                if (geometry != null) {
                    layerShape.addGeometry(geometry);
                }
            }
        }
        for (let j = currentGeometriesCount - 1; j >= 0; j--) {
            layerShape.removeGeometry(j);
        }
    }

    private updateWallSideGeometry(wallSide: number, waitDoorOrWindowModelsLoadingEnd: boolean): void {
        const wall = this.getUserData() as Wall;
        let wallTexture: HomeTexture | null;
        let baseboard: Baseboard | null;
        if (wallSide === Wall3D.WALL_LEFT_SIDE) {
            wallTexture = wall.getLeftSideTexture();
            baseboard = wall.getLeftSideBaseboard();
        } else {
            wallTexture = wall.getRightSideTexture();
            baseboard = wall.getRightSideBaseboard();
        }
        const wallFilledShapes: Shape3D[] = [];
        const currentGeometriesCounts: number[] = [];
        for (let i = 0; i < 4; i++) {
            const wallSideGroup = this.getChild(wallSide + 2 * i) as Group3D;
            const wallFilledShape = wallSideGroup.getChild(0) as Shape3D;
            wallFilledShapes.push(wallFilledShape);
            currentGeometriesCounts.push(wallFilledShape.getGeometries().length);
        }
        const level = wall.getLevel();
        // The doors and windows whose model is to be loaded, for the wall's pass and the baseboard's: one rebuild once they are all there
        const requests: Wall3D.ModelRequests = { missing: [], loaded: false, building: true, rebuild: (): void => {
            if (!requests.building && requests.loaded && requests.missing.length === 0) {
                setTimeout((): void => {
                    this.updateWallSideGeometry(wallSide, waitDoorOrWindowModelsLoadingEnd);
                }, 0);
            }
        } };
        // a level hidden from the view is still built: it casts its shadow (HomeLighting draws it for the shadow maps only); an unviewable one is not
        if (level == null || level.isViewable()) {
            const wallGeometries: (IndexedGeometryArray3D | null)[][] = [[], [], [], []];
            this.createWallGeometries(wallGeometries[0], wallGeometries[2], wallGeometries[3], wallSide,
                null, wallTexture, waitDoorOrWindowModelsLoadingEnd, requests);
            if (baseboard != null) {
                let baseboardTexture = baseboard.getTexture();
                if (baseboardTexture == null && baseboard.getColor() == null) {
                    baseboardTexture = wallTexture;
                }
                this.createWallGeometries(wallGeometries[1], wallGeometries[1], wallGeometries[1], wallSide,
                    baseboard, baseboardTexture, waitDoorOrWindowModelsLoadingEnd, requests);
            }
            for (let i = 0; i < wallFilledShapes.length; i++) {
                for (let j = 0; j < wallGeometries[i].length; j++) {
                    const wallGeometry = wallGeometries[i][j];
                    if (wallGeometry != null) {
                        wallFilledShapes[i].addGeometry(wallGeometry);
                    }
                }
            }
        }
        for (let i = 0; i < wallFilledShapes.length; i++) {
            for (let j = currentGeometriesCounts[i] - 1; j >= 0; j--) {
                wallFilledShapes[i].removeGeometry(j);
            }
        }
        requests.building = false;
        requests.rebuild();
    }

    /**
     * Creates <code>wall</code> or baseboard geometries computed with windows or doors
     * that intersect wall.
     */
    private createWallGeometries(bottomGeometries: (IndexedGeometryArray3D | null)[], sideGeometries: (IndexedGeometryArray3D | null)[],
                                 topGeometries: (IndexedGeometryArray3D | null)[], wallSide: number,
                                 baseboard: Baseboard | null, texture: HomeTexture | null, waitDoorOrWindowModelsLoadingEnd: boolean,
                                 requests: Wall3D.ModelRequests | null): void {
        const wall = this.getUserData() as Wall;
        const wallShape = this.getShape(wall.getPoints());
        const wallSidePoints = this.getWallSidePoints(wallSide);
        const wallSideShape = this.getShape(wallSidePoints);
        const wallSideOrBaseboardPoints = baseboard == null
            ? wallSidePoints
            : this.getWallBaseboardPoints(wallSide);
        const wallSideOrBaseboardShape = this.getShape(wallSideOrBaseboardPoints);
        const wallSideOrBaseboardArea = new Area(wallSideOrBaseboardShape);
        const textureReferencePoint = wallSide === Wall3D.WALL_LEFT_SIDE
            ? wallSideOrBaseboardPoints[0].slice(0)
            : wallSideOrBaseboardPoints[wallSideOrBaseboardPoints.length - 1].slice(0);
        const wallElevation = this.getWallElevation(baseboard != null);
        let topElevationAtStart: number;
        let topElevationAtEnd: number;
        if (baseboard == null) {
            topElevationAtStart = this.getWallTopElevationAtStart();
            topElevationAtEnd = this.getWallTopElevationAtEnd();
        } else {
            topElevationAtStart = this.getBaseboardTopElevation(baseboard);
            topElevationAtEnd = topElevationAtStart;
        }
        const maxTopElevation = Math.max(topElevationAtStart, topElevationAtEnd);

        const wallYawAngle = Math.atan2(wall.getYEnd() - wall.getYStart(), wall.getXEnd() - wall.getXStart());
        const cosWallYawAngle = Math.cos(wallYawAngle);
        const sinWallYawAngle = Math.sin(wallYawAngle);
        const wallXStartWithZeroYaw = cosWallYawAngle * wall.getXStart() + sinWallYawAngle * wall.getYStart();
        const wallXEndWithZeroYaw = cosWallYawAngle * wall.getXEnd() + sinWallYawAngle * wall.getYEnd();
        const arcExtent = wall.getArcExtent();
        const roundWall = arcExtent != null && arcExtent !== 0;
        let topLineAlpha: number;
        let topLineBeta: number;
        if (topElevationAtStart === topElevationAtEnd) {
            topLineAlpha = 0;
            topLineBeta = topElevationAtStart;
        } else {
            topLineAlpha = (topElevationAtEnd - topElevationAtStart) / (wallXEndWithZeroYaw - wallXStartWithZeroYaw);
            topLineBeta = topElevationAtStart - topLineAlpha * wallXStartWithZeroYaw;
        }
        const windowIntersections: Wall3D.DoorOrWindowArea[] = [];
        const intersectingDoorOrWindows: HomePieceOfFurniture[] = [];
        const visibleDoorsAndWindows = this.getVisibleDoorsAndWindows(this.wallHome.getFurniture());
        for (let i = 0; i < visibleDoorsAndWindows.length; i++) {
            const piece = visibleDoorsAndWindows[i];
            const pieceElevation = piece.getGroundElevation();
            if (pieceElevation + piece.getHeight() > wallElevation
                && pieceElevation < maxTopElevation) {
                let pieceArea = new Area(this.getShape(piece.getPoints()));
                let intersectionArea = new Area(wallShape);
                intersectionArea.intersect(pieceArea);
                if (!intersectionArea.isEmpty()) {
                    let deeperPiece: HomePieceOfFurniture | null = null;
                    if (piece.isParallelToWall(wall)) {
                        if (baseboard != null) {
                            // Increase piece depth to ensure baseboard will be cut even if the window is as thick as the wall
                            deeperPiece = piece.clone();
                            deeperPiece.setDepthInPlan(deeperPiece.getDepth() + 2 * baseboard.getThickness());
                        }
                        if (piece instanceof HomeDoorOrWindow
                            && piece.isWallCutOutOnBothSides()) {
                            if (deeperPiece == null) {
                                deeperPiece = piece.clone();
                            }
                            // Increase piece depth to ensure the wall will be cut on both sides
                            deeperPiece.setDepthInPlan(deeperPiece.getDepth() + 4 * wall.getThickness());
                        }
                    }
                    // Recompute intersection on wall side shape only
                    if (deeperPiece != null) {
                        pieceArea = new Area(this.getShape(deeperPiece.getPoints()));
                        intersectionArea = new Area(wallSideOrBaseboardShape);
                        intersectionArea.intersect(pieceArea);
                    } else {
                        intersectionArea = new Area(wallSideShape);
                        intersectionArea.intersect(pieceArea);
                    }
                    if (!intersectionArea.isEmpty()
                        && (!wall.isTrapezoidal()
                            || pieceElevation < this.getMaxElevationAtWallIntersection(intersectionArea, cosWallYawAngle, sinWallYawAngle, topLineAlpha, topLineBeta))) {
                        windowIntersections.push({ area: intersectionArea, doorsOrWindows: [piece] });
                        intersectingDoorOrWindows.push(piece);
                        wallSideOrBaseboardArea.subtract(pieceArea);
                    }
                }
            }
        }
        if (windowIntersections.length > 1) {
            for (let windowIndex = 0; windowIndex < windowIntersections.length; windowIndex++) {
                const windowIntersection = windowIntersections[windowIndex];
                const otherWindowIntersections: Wall3D.DoorOrWindowArea[] = [];
                let otherWindowIndex = 0;
                for (let i = 0; i < windowIntersections.length; i++) {
                    const otherWindowIntersection = windowIntersections[i];
                    if (windowIntersection.area.isEmpty()) {
                        break;
                    } else if (otherWindowIndex > windowIndex) {
                        const windowsIntersectionArea = new Area(otherWindowIntersection.area);
                        windowsIntersectionArea.intersect(windowIntersection.area);
                        if (!windowsIntersectionArea.isEmpty()) {
                            otherWindowIntersection.area.subtract(windowsIntersectionArea);
                            windowIntersection.area.subtract(windowsIntersectionArea);
                            const doorsOrWindows = windowIntersection.doorsOrWindows.slice(0);
                            for (const item of otherWindowIntersection.doorsOrWindows) {
                                doorsOrWindows.push(item);
                            }
                            otherWindowIntersections.push({ area: windowsIntersectionArea, doorsOrWindows: doorsOrWindows });
                        }
                    }
                    otherWindowIndex++;
                }
                for (const item of otherWindowIntersections) {
                    windowIntersections.push(item);
                }
            }
        }
        const points: number[][] = [];
        let previousPoint: number[] | null = null;
        for (const it = wallSideOrBaseboardArea.getPathIterator(null); !it.isDone(); it.next()) {
            const wallPoint = [0, 0];
            if (it.currentSegment(wallPoint) === PathIterator.SEG_CLOSE) {
                if (points.length > 2) {
                    if (points[0][0] === points[points.length - 1][0]
                        && points[0][1] === points[points.length - 1][1]) {
                        points.splice(points.length - 1, 1);
                    }
                    if (points.length > 2) {
                        const wallPartPoints = points.slice(0);
                        sideGeometries.push(this.createVerticalPartGeometry(wall, wallPartPoints, wallElevation,
                            cosWallYawAngle, sinWallYawAngle, topLineAlpha, topLineBeta, baseboard, texture,
                            textureReferencePoint, wallSide));
                        bottomGeometries.push(this.createHorizontalPartGeometry(wallPartPoints, wallElevation, true, roundWall));
                        topGeometries.push(this.createTopPartGeometry(wallPartPoints,
                            cosWallYawAngle, sinWallYawAngle, topLineAlpha, topLineBeta, roundWall));
                    }
                }
                points.length = 0;
                previousPoint = null;
            } else if (previousPoint == null
                       || wallPoint[0] !== previousPoint[0]
                       || wallPoint[1] !== previousPoint[1]) {
                points.push(wallPoint);
                previousPoint = wallPoint;
            }
        }

        const level = wall.getLevel();
        previousPoint = null;
        for (let index = 0; index < windowIntersections.length; index++) {
            const windowIntersection = windowIntersections[index];
            if (!windowIntersection.area.isEmpty()) {
                for (const it = windowIntersection.area.getPathIterator(null); !it.isDone(); it.next()) {
                    const wallPoint = [0, 0];
                    if (it.currentSegment(wallPoint) === PathIterator.SEG_CLOSE) {
                        if (points[0][0] === points[points.length - 1][0]
                            && points[0][1] === points[points.length - 1][1]) {
                            points.splice(points.length - 1, 1);
                        }

                        if (points.length > 2) {
                            const wallPartPoints = points.slice(0);
                            const doorsOrWindows = windowIntersection.doorsOrWindows;
                            if (doorsOrWindows.length > 1) {
                                doorsOrWindows.sort((piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number => {
                                    const piece1Elevation = piece1.getGroundElevation();
                                    const piece2Elevation = piece2.getGroundElevation();
                                    if (piece1Elevation < piece2Elevation) {
                                        return -1;
                                    } else if (piece1Elevation > piece2Elevation) {
                                        return 1;
                                    } else {
                                        return 0;
                                    }
                                });
                            }
                            const lowestDoorOrWindow = doorsOrWindows[0];
                            let lowestDoorOrWindowElevation = lowestDoorOrWindow.getGroundElevation();
                            if (lowestDoorOrWindowElevation > wallElevation) {
                                if (level != null
                                    && level.getElevation() !== wallElevation
                                    && lowestDoorOrWindow.getElevation() < Wall3D.LEVEL_ELEVATION_SHIFT) {
                                    lowestDoorOrWindowElevation -= Wall3D.LEVEL_ELEVATION_SHIFT;
                                }
                                sideGeometries.push(this.createVerticalPartGeometry(wall, wallPartPoints, wallElevation,
                                    cosWallYawAngle, sinWallYawAngle, 0, lowestDoorOrWindowElevation, baseboard, texture,
                                    textureReferencePoint, wallSide));
                                bottomGeometries.push(this.createHorizontalPartGeometry(wallPartPoints, wallElevation, true, roundWall));
                                sideGeometries.push(this.createHorizontalPartGeometry(wallPartPoints,
                                    lowestDoorOrWindowElevation, false, roundWall));
                            }
                            for (let i = 0; i < doorsOrWindows.length - 1;) {
                                const lowerDoorOrWindow = doorsOrWindows[i];
                                const lowerDoorOrWindowElevation = lowerDoorOrWindow.getGroundElevation();
                                let higherDoorOrWindow = doorsOrWindows[++i];
                                const higherDoorOrWindowElevation = higherDoorOrWindow.getGroundElevation();
                                while ((lowerDoorOrWindowElevation + lowerDoorOrWindow.getHeight() >= higherDoorOrWindowElevation + higherDoorOrWindow.getHeight()
                                    && ++i < doorsOrWindows.length)) {
                                    higherDoorOrWindow = doorsOrWindows[i];
                                }
                                if (i < doorsOrWindows.length
                                    && lowerDoorOrWindowElevation + lowerDoorOrWindow.getHeight() < higherDoorOrWindowElevation) {
                                    sideGeometries.push(this.createVerticalPartGeometry(wall, wallPartPoints, lowerDoorOrWindowElevation + lowerDoorOrWindow.getHeight(),
                                        cosWallYawAngle, sinWallYawAngle, 0, higherDoorOrWindowElevation, baseboard, texture, textureReferencePoint, wallSide));
                                    sideGeometries.push(this.createHorizontalPartGeometry(wallPartPoints,
                                        lowerDoorOrWindowElevation + lowerDoorOrWindow.getHeight(), true, roundWall));
                                    sideGeometries.push(this.createHorizontalPartGeometry(wallPartPoints, higherDoorOrWindowElevation, false, roundWall));
                                }
                            }
                            let highestDoorOrWindow = doorsOrWindows[doorsOrWindows.length - 1];
                            const highestDoorOrWindowElevation = highestDoorOrWindow.getGroundElevation();
                            for (let i = doorsOrWindows.length - 2; i >= 0; i--) {
                                const doorOrWindow = doorsOrWindows[i];
                                if (doorOrWindow.getGroundElevation() + doorOrWindow.getHeight() > highestDoorOrWindowElevation + highestDoorOrWindow.getHeight()) {
                                    highestDoorOrWindow = doorOrWindow;
                                }
                            }
                            const doorOrWindowTop = highestDoorOrWindowElevation + highestDoorOrWindow.getHeight();
                            let generateGeometry = true;
                            for (let i = 0; i < wallPartPoints.length; i++) {
                                const xTopPointWithZeroYaw = cosWallYawAngle * wallPartPoints[i][0] + sinWallYawAngle * wallPartPoints[i][1];
                                const topPointWithZeroYawElevation = topLineAlpha * xTopPointWithZeroYaw + topLineBeta;
                                if (doorOrWindowTop > topPointWithZeroYawElevation) {
                                    if (topLineAlpha === 0 || roundWall) {
                                        generateGeometry = false;
                                        break;
                                    }
                                    const translation = (doorOrWindowTop - topPointWithZeroYawElevation) / topLineAlpha;
                                    wallPartPoints[i][0] += (translation * cosWallYawAngle);
                                    wallPartPoints[i][1] += (translation * sinWallYawAngle);
                                }
                            }
                            if (generateGeometry) {
                                sideGeometries.push(this.createVerticalPartGeometry(wall, wallPartPoints, doorOrWindowTop,
                                    cosWallYawAngle, sinWallYawAngle, topLineAlpha, topLineBeta, baseboard, texture, textureReferencePoint, wallSide));
                                sideGeometries.push(this.createHorizontalPartGeometry(wallPartPoints, doorOrWindowTop, true, roundWall));
                                topGeometries.push(this.createTopPartGeometry(wallPartPoints,
                                    cosWallYawAngle, sinWallYawAngle, topLineAlpha, topLineBeta, roundWall));
                            }
                        }
                        points.length = 0;
                        previousPoint = null;
                    } else if (previousPoint == null
                               || wallPoint[0] !== previousPoint[0]
                               || wallPoint[1] !== previousPoint[1]) {
                        points.push(wallPoint);
                        previousPoint = wallPoint;
                    }
                }
            }
        }

        // Generate geometry around non rectangular doors and windows placed in straight walls along the same axis
        if (!roundWall && intersectingDoorOrWindows.length > 0 && requests != null) {
            const epsilon = Math.PI / 720; // Quarter of a degree
            // A wall that waits for its models has them at once, and keeps its own list; the others share the list of the side
            const missingModels = waitDoorOrWindowModelsLoadingEnd ? [] : requests.missing;
            const requestedModels: Wall3D.MissingModel[] = [];
            // Compute geometry for doors or windows that have a known front area
            for (let i = 0; i < intersectingDoorOrWindows.length; i++) {
                const piece = intersectingDoorOrWindows[i];
                const model = piece instanceof HomeDoorOrWindow ? piece.getModel() : null;
                if (piece instanceof HomeDoorOrWindow
                    && model instanceof URLContent
                    && (PieceOfFurniture.DEFAULT_CUT_OUT_SHAPE !== piece.getCutOutShape()
                        || piece.getWallWidth() !== 1
                        || piece.getWallLeft() !== 0
                        || piece.getWallHeight() !== 1
                        || piece.getWallTop() !== 0)) {
                    const angleDifference = Math.abs(wallYawAngle - piece.getAngle()) % (2 * Math.PI);
                    if (angleDifference < epsilon
                        || angleDifference > 2 * Math.PI - epsilon
                        || Math.abs(angleDifference - Math.PI) < epsilon) {
                        const frontOrBackSide = Math.abs(angleDifference - Math.PI) < epsilon ? 1 : -1;
                        const rotatedModelFrontArea = Wall3D.getRotatedModelFrontArea(piece, model);
                        if (rotatedModelFrontArea != null
                            && (missingModels.length === 0 || !waitDoorOrWindowModelsLoadingEnd)) {
                            // a model that could not be read has no surroundings: the opening stays as the window cuts it
                            if (rotatedModelFrontArea !== Wall3D.FULL_FACE_CUT_OUT_AREA) {
                                this.createGeometriesSurroundingDoorOrWindow(piece, rotatedModelFrontArea, frontOrBackSide,
                                    wall, sideGeometries, topGeometries,
                                    wallSideOrBaseboardPoints, wallElevation, cosWallYawAngle, sinWallYawAngle, topLineAlpha, topLineBeta,
                                    texture, textureReferencePoint, wallSide);
                            }
                        } else if (!missingModels.some((missing: Wall3D.MissingModel): boolean => missing.doorOrWindow === piece)) {
                            const missingModel = { doorOrWindow: piece, model: model };
                            missingModels.push(missingModel);
                            requestedModels.push(missingModel);
                        }
                    }
                }
            }
            if (requestedModels.length > 0) {
                const modelManager = ModelManager.getInstance();
                // The models are requested from a list of their own: a cached model notifies its observer at once, which removes it from missingModels
                for (let i = 0; i < requestedModels.length; i++) {
                    const doorOrWindow = requestedModels[i].doorOrWindow;
                    const model = requestedModels[i].model;
                    // Request a new update only once all missing models are handled, and one of them was read
                    const modelHandled = (read: boolean): void => {
                        missingModels.splice(missingModels.indexOf(requestedModels[i]), 1);
                        if (read) {
                            requests.loaded = true;
                        }
                        requests.rebuild();
                    };
                    const modelObserver: ModelManager.ModelObserver = {
                        modelUpdated: (modelRoot: Node3D): void => {
                            let frontArea = Wall3D.getRotatedModelFrontArea(doorOrWindow, model);
                            if (frontArea == null) {
                                const rotation = new TransformGroup3D(modelManager.getRotationTransformation(doorOrWindow.getModelRotation()));
                                rotation.addChild(modelRoot);
                                frontArea = modelManager.getFrontArea(doorOrWindow.getCutOutShape(), rotation);
                                Wall3D.rotatedModelsFrontAreas.push({
                                    model: model,
                                    modelRotation: doorOrWindow.getModelRotation(),
                                    cutOutShape: doorOrWindow.getCutOutShape(),
                                    frontArea: frontArea
                                });
                            }

                            const angleDifference = Math.abs(wallYawAngle - doorOrWindow.getAngle()) % (2 * Math.PI);
                            const frontOrBackSide = Math.abs(angleDifference - Math.PI) < epsilon ? 1 : -1;
                            if (waitDoorOrWindowModelsLoadingEnd) {
                                this.createGeometriesSurroundingDoorOrWindow(doorOrWindow, frontArea, frontOrBackSide,
                                    wall, sideGeometries, topGeometries, wallSideOrBaseboardPoints, wallElevation, cosWallYawAngle, sinWallYawAngle, topLineAlpha, topLineBeta,
                                    texture, textureReferencePoint, wallSide);
                            } else {
                                modelHandled(true);
                            }
                        },
                        modelError: (): void => {
                            // In case of problem, ignore door or window geometry by using default full face cut out area
                            if (Wall3D.getRotatedModelFrontArea(doorOrWindow, model) == null) {
                                Wall3D.rotatedModelsFrontAreas.push({
                                    model: model,
                                    modelRotation: doorOrWindow.getModelRotation(),
                                    cutOutShape: doorOrWindow.getCutOutShape(),
                                    frontArea: Wall3D.FULL_FACE_CUT_OUT_AREA
                                });
                            }
                            if (!waitDoorOrWindowModelsLoadingEnd) {
                                modelHandled(false);
                            }
                        }
                    };
                    modelManager.loadModel(model, waitDoorOrWindowModelsLoadingEnd, modelObserver);
                }
            }
        }
    }

    /**
     * Returns the front area of the given piece if already computed.
     */
    private static getRotatedModelFrontArea(piece: HomeDoorOrWindow, model: URLContent): Area | null {
        for (let j = 0; j < Wall3D.rotatedModelsFrontAreas.length; j++) {
            const rotatedModelFrontArea = Wall3D.rotatedModelsFrontAreas[j];
            if (rotatedModelFrontArea.model.equals(model)
                && Object3DBranch.areModelRotationsEqual(rotatedModelFrontArea.modelRotation, piece.getModelRotation())
                && rotatedModelFrontArea.cutOutShape === piece.getCutOutShape()) {
                return rotatedModelFrontArea.frontArea;
            }
        }
        return null;
    }

    /**
     * Returns all the visible doors and windows in the given <code>furniture</code>.
     */
    private getVisibleDoorsAndWindows(furniture: HomePieceOfFurniture[]): HomePieceOfFurniture[] {
        const visibleDoorsAndWindows: HomePieceOfFurniture[] = [];
        for (let i = 0; i < furniture.length; i++) {
            const piece = furniture[i];
            const pieceLevel = piece.getLevel();
            if (piece.isVisible()
                && (pieceLevel == null
                    || pieceLevel.isViewable())) {
                if (piece instanceof HomeFurnitureGroup) {
                    for (const item of this.getVisibleDoorsAndWindows(piece.getFurniture())) {
                        visibleDoorsAndWindows.push(item);
                    }
                } else if (piece.isDoorOrWindow()) {
                    visibleDoorsAndWindows.push(piece);
                }
            }
        }
        return visibleDoorsAndWindows;
    }

    /**
     * Returns the points of one of the side of this wall.
     */
    private getWallSidePoints(wallSide: number): number[][] {
        const wall = this.getUserData() as Wall;
        const wallPoints = wall.getPoints();
        const layers = this.getLayers();
        if (layers != null) {
            const [start, end] = Wall3D.getLayerBounds(layers, wallSide);
            // The points of the left side, then the ones of the right side in the opposite order
            return wallPoints.map((point: number[], i: number): number[] => {
                const opposite = wallPoints[wallPoints.length - i - 1];
                const fraction = i < wallPoints.length / 2 ? start : 1 - end;
                return [point[0] + (opposite[0] - point[0]) * fraction, point[1] + (opposite[1] - point[1]) * fraction];
            });
        }

        if (wallSide === Wall3D.WALL_LEFT_SIDE) {
            for (let i = (wallPoints.length / 2 | 0); i < wallPoints.length; i++) {
                wallPoints[i][0] = (wallPoints[i][0] + wallPoints[wallPoints.length - i - 1][0]) / 2;
                wallPoints[i][1] = (wallPoints[i][1] + wallPoints[wallPoints.length - i - 1][1]) / 2;
            }
        } else {
            for (let i = 0, n = (wallPoints.length / 2 | 0); i < n; i++) {
                wallPoints[i][0] = (wallPoints[i][0] + wallPoints[wallPoints.length - i - 1][0]) / 2;
                wallPoints[i][1] = (wallPoints[i][1] + wallPoints[wallPoints.length - i - 1][1]) / 2;
            }
        }
        return wallPoints;
    }

    /**
     * Returns where the layer drawn as <code>wallSide</code> (a side, or the place of an inner layer among the children) starts and ends in the thickness, from the left.
     */
    private static getLayerBounds(layers: WallLayers, wallSide: number): [number, number] {
        const bounds = [0].concat(layers.bounds, 1);
        const index = wallSide === Wall3D.WALL_LEFT_SIDE ? 0
            : wallSide === Wall3D.WALL_RIGHT_SIDE ? bounds.length - 2 : wallSide - Wall3D.FIRST_LAYER_CHILD + 1;
        return [bounds[index], bounds[index + 1]];
    }

    /**
     * Returns the points of one of the baseboard of this wall.
     */
    private getWallBaseboardPoints(wallSide: number): number[][] {
        const wall = this.getUserData() as Wall;
        const wallPointsIncludingBaseboards = wall.getPoints(true);
        const wallPoints = wall.getPoints();

        if (wallSide === Wall3D.WALL_LEFT_SIDE) {
            for (let i = Math.floor(wallPointsIncludingBaseboards.length / 2); i < wallPointsIncludingBaseboards.length; i++) {
                wallPointsIncludingBaseboards[i] = wallPoints[wallPoints.length - i - 1];
            }
        } else {
            for (let i = 0, n = Math.floor(wallPoints.length / 2); i < n; i++) {
                wallPointsIncludingBaseboards[i] = wallPoints[wallPoints.length - i - 1];
            }
        }
        return wallPointsIncludingBaseboards;
    }

    /**
     * Returns the vertical rectangles that join each point of <code>points</code>
     * and spread from <code>minElevation</code> to a top line (y = ax + b) described by <code>topLineAlpha</code>
     * and <code>topLineBeta</code> factors in a vertical plan that is rotated around
     * vertical axis matching <code>cosWallYawAngle</code> and <code>sinWallYawAngle</code>.
     */
    private createVerticalPartGeometry(wall: Wall, points: number[][], minElevation: number,
                                       cosWallYawAngle: number, sinWallYawAngle: number, topLineAlpha: number, topLineBeta: number,
                                       baseboard: Baseboard | null, texture: HomeTexture | null, textureReferencePoint: number[],
                                       wallSide: number): IndexedGeometryArray3D | null {
        const subpartSize = this.wallHome.getEnvironment().getSubpartSizeUnderLight();
        const arcExtent = wall.getArcExtent();
        if ((arcExtent == null || arcExtent === 0) && subpartSize > 0) {
            const pointsList: number[][] = [];
            pointsList.push(points[0]);
            for (let i = 1; i < points.length; i++) {
                const distance = Point2D.distance(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1]) - subpartSize / 2;
                const angle = Math.atan2(points[i][1] - points[i - 1][1], points[i][0] - points[i - 1][0]);
                const cosAngle = Math.cos(angle);
                const sinAngle = Math.sin(angle);
                for (let d = 0; d < distance; d += subpartSize) {
                    pointsList.push([(points[i - 1][0] + d * cosAngle), (points[i - 1][1] + d * sinAngle)]);
                }
                pointsList.push(points[i]);
            }
            points = pointsList;
        }

        const bottom: Float32Array[] = new Array(points.length);
        const top: Float32Array[] = new Array(points.length);
        const pointUCoordinates: number[] = new Array(points.length);
        const xStart = wall.getXStart();
        const yStart = wall.getYStart();
        const xEnd = wall.getXEnd();
        const yEnd = wall.getYEnd();
        let arcCircleCenter: number[] | null = null;
        let arcCircleRadius = 0;
        let referencePointAngle = 0;
        if (arcExtent != null && arcExtent !== 0) {
            arcCircleCenter = [wall.getXArcCircleCenter() as number, wall.getYArcCircleCenter() as number];
            arcCircleRadius = Point2D.distance(arcCircleCenter[0], arcCircleCenter[1], xStart, yStart);
            referencePointAngle = Math.fround(Math.atan2(textureReferencePoint[1] - arcCircleCenter[1], textureReferencePoint[0] - arcCircleCenter[0]));
        }
        for (let i = 0; i < points.length; i++) {
            bottom[i] = vec3.fromValues(points[i][0], minElevation, points[i][1]);
            const topY = this.getWallPointElevation(points[i][0], points[i][1], cosWallYawAngle, sinWallYawAngle, topLineAlpha, topLineBeta);
            top[i] = vec3.fromValues(points[i][0], topY, points[i][1]);
        }
        const distanceSqToWallMiddle: number[] = new Array(points.length);
        for (let i = 0; i < points.length; i++) {
            if (arcCircleCenter == null) {
                distanceSqToWallMiddle[i] = Line2D.ptLineDistSq(xStart, yStart, xEnd, yEnd, bottom[i][0], bottom[i][2]);
            } else {
                distanceSqToWallMiddle[i] = arcCircleRadius - Point2D.distance(arcCircleCenter[0], arcCircleCenter[1], bottom[i][0], bottom[i][2]);
                distanceSqToWallMiddle[i] *= distanceSqToWallMiddle[i];
            }
        }
        // The faces inside the wall are not drawn: the one in its middle, or with layers the ones between a layer and the next
        let facesInside: (index: number, nextIndex: number) => boolean = (index: number, nextIndex: number): boolean =>
            distanceSqToWallMiddle[index] <= 0.001 && distanceSqToWallMiddle[nextIndex] <= 0.001;
        const layers = this.getLayers();
        if (layers != null) {
            const thickness = wall.getThickness();
            // How far each point is from the left side, in the thickness
            const places = points.map((point: number[]): number =>
                0.5 + ((point[1] - yStart) * cosWallYawAngle - (point[0] - xStart) * sinWallYawAngle) / thickness);
            const isAt = (index: number, bound: number): boolean => Math.abs(places[index] - bound) * thickness < 0.03;
            facesInside = (index: number, nextIndex: number): boolean =>
                layers.bounds.some((bound: number): boolean => isAt(index, bound) && isAt(nextIndex, bound));
        }
        let rectanglesCount = points.length;
        const usedRectangle: boolean[] = new Array(points.length);
        if (baseboard == null) {
            for (let i = 0; i < points.length - 1; i++) {
                usedRectangle[i] = !facesInside(i, i + 1);
                if (!usedRectangle[i]) {
                    rectanglesCount--;
                }
            }
            usedRectangle[usedRectangle.length - 1] = !facesInside(points.length - 1, 0);
            if (!usedRectangle[usedRectangle.length - 1]) {
                rectanglesCount--;
            }
            if (rectanglesCount === 0) {
                return null;
            }
        } else {
            for (let i = 0; i < usedRectangle.length; i++) {
                usedRectangle[i] = true;
            }
        }

        const coords: Float32Array[] = [];
        for (let index = 0; index < points.length; index++) {
            if (usedRectangle[index]) {
                let y = minElevation;
                let point1 = bottom[index];
                const nextIndex = (index + 1) % points.length;
                let point2 = bottom[nextIndex];
                if (subpartSize > 0) {
                    for (let yMax = Math.min(top[index][1], top[nextIndex][1]) - subpartSize / 2; y < yMax; y += subpartSize) {
                        coords.push(point1);
                        coords.push(point2);
                        point1 = vec3.fromValues(bottom[index][0], y, bottom[index][2]);
                        point2 = vec3.fromValues(bottom[nextIndex][0], y, bottom[nextIndex][2]);
                        coords.push(point2);
                        coords.push(point1);
                    }
                }
                coords.push(point1);
                coords.push(point2);
                coords.push(top[nextIndex]);
                coords.push(top[index]);
            }
        }

        const geometryInfo = new GeometryInfo3D(GeometryInfo3D.QUAD_ARRAY);
        geometryInfo.setCoordinates(coords);

        if (texture != null) {
            let halfThicknessSq: number;
            if (baseboard != null) {
                halfThicknessSq = wall.getThickness() / 2 + baseboard.getThickness();
                halfThicknessSq *= halfThicknessSq;
            } else {
                halfThicknessSq = (wall.getThickness() * wall.getThickness()) / 4;
            }
            const textureCoords: Float32Array[] = new Array(coords.length);
            const firstTextureCoords = vec2.fromValues(0, minElevation);
            let j = 0;
            const epsilon = arcCircleCenter == null
                ? wall.getThickness() / 10000.0
                : halfThicknessSq / 4;
            for (let index = 0; index < points.length; index++) {
                if (usedRectangle[index]) {
                    const nextIndex = (index + 1) % points.length;
                    let textureCoords1: Float32Array;
                    let textureCoords2: Float32Array;
                    if (Math.abs(distanceSqToWallMiddle[index] - halfThicknessSq) < epsilon
                        && Math.abs(distanceSqToWallMiddle[nextIndex] - halfThicknessSq) < epsilon) {
                        let firstHorizontalTextureCoords: number;
                        let secondHorizontalTextureCoords: number;
                        if (arcCircleCenter == null) {
                            firstHorizontalTextureCoords = Point2D.distance(textureReferencePoint[0], textureReferencePoint[1],
                                points[index][0], points[index][1]);
                            secondHorizontalTextureCoords = Point2D.distance(textureReferencePoint[0], textureReferencePoint[1],
                                points[nextIndex][0], points[nextIndex][1]);
                        } else {
                            if (pointUCoordinates[index] === undefined) {
                                let pointAngle = Math.fround(Math.atan2(points[index][1] - arcCircleCenter[1], points[index][0] - arcCircleCenter[0]));
                                pointAngle = this.adjustAngleOnReferencePointAngle(pointAngle, referencePointAngle, arcExtent as number);
                                pointUCoordinates[index] = (pointAngle - referencePointAngle) * arcCircleRadius;
                            }
                            if (pointUCoordinates[nextIndex] === undefined) {
                                let pointAngle = Math.fround(Math.atan2(points[nextIndex][1] - arcCircleCenter[1], points[nextIndex][0] - arcCircleCenter[0]));
                                pointAngle = this.adjustAngleOnReferencePointAngle(pointAngle, referencePointAngle, arcExtent as number);
                                pointUCoordinates[nextIndex] = (pointAngle - referencePointAngle) * arcCircleRadius;
                            }
                            firstHorizontalTextureCoords = pointUCoordinates[index];
                            secondHorizontalTextureCoords = pointUCoordinates[nextIndex];
                        }
                        if (wallSide === Wall3D.WALL_LEFT_SIDE && texture.isLeftToRightOriented()) {
                            firstHorizontalTextureCoords = -firstHorizontalTextureCoords;
                            secondHorizontalTextureCoords = -secondHorizontalTextureCoords;
                        }

                        textureCoords1 = vec2.fromValues(firstHorizontalTextureCoords, minElevation);
                        textureCoords2 = vec2.fromValues(secondHorizontalTextureCoords, minElevation);
                    } else {
                        textureCoords1 = firstTextureCoords;
                        const horizontalTextureCoords = Point2D.distance(points[index][0], points[index][1], points[nextIndex][0],
                            points[nextIndex][1]);
                        textureCoords2 = vec2.fromValues(horizontalTextureCoords, minElevation);
                    }

                    if (subpartSize > 0) {
                        let y = minElevation;
                        for (let yMax = Math.min(top[index][1], top[nextIndex][1]) - subpartSize / 2; y < yMax; y += subpartSize) {
                            textureCoords[j++] = textureCoords1;
                            textureCoords[j++] = textureCoords2;
                            textureCoords1 = vec2.fromValues(textureCoords1[0], y);
                            textureCoords2 = vec2.fromValues(textureCoords2[0], y);
                            textureCoords[j++] = textureCoords2;
                            textureCoords[j++] = textureCoords1;
                        }
                    }
                    textureCoords[j++] = textureCoords1;
                    textureCoords[j++] = textureCoords2;
                    textureCoords[j++] = vec2.fromValues(textureCoords2[0], top[nextIndex][1]);
                    textureCoords[j++] = vec2.fromValues(textureCoords1[0], top[index][1]);
                }
            }
            geometryInfo.setTextureCoordinates(textureCoords);
        }
        if (arcCircleCenter == null) {
            geometryInfo.setCreaseAngle(0);
        }
        geometryInfo.setGeneratedNormals(true);
        return geometryInfo.getIndexedGeometryArray();
    }

    /**
     * Returns the maximum wall elevation of each point of the given intersection.
     */
    private getMaxElevationAtWallIntersection(pieceWallIntersection: Area, cosWallYawAngle: number, sinWallYawAngle: number,
                                              topLineAlpha: number, topLineBeta: number): number {
        let maxElevation = -Infinity;
        for (const it = pieceWallIntersection.getPathIterator(null); !it.isDone(); it.next()) {
            const wallPoint = [0, 0];
            if (it.currentSegment(wallPoint) !== PathIterator.SEG_CLOSE) {
                maxElevation = Math.max(maxElevation, this.getWallPointElevation(wallPoint[0], wallPoint[1],
                    cosWallYawAngle, sinWallYawAngle, topLineAlpha, topLineBeta));
            }
        }
        return maxElevation;
    }

    /**
     * Returns the elevation of the wall at the given point.
     */
    private getWallPointElevation(xWallPoint: number, yWallPoint: number, cosWallYawAngle: number, sinWallYawAngle: number,
                                  topLineAlpha: number, topLineBeta: number): number {
        const xTopPointWithZeroYaw = cosWallYawAngle * xWallPoint + sinWallYawAngle * yWallPoint;
        return topLineAlpha * xTopPointWithZeroYaw + topLineBeta;
    }

    /**
     * Returns <code>pointAngle</code> plus or minus 2 PI to ensure <code>pointAngle</code> value
     * will be greater or lower than <code>referencePointAngle</code> depending on <code>arcExtent</code> direction.
     */
    private adjustAngleOnReferencePointAngle(pointAngle: number, referencePointAngle: number, arcExtent: number): number {
        if (arcExtent > 0) {
            if ((referencePointAngle > 0
                    && (pointAngle < 0
                        || pointAngle < referencePointAngle))
                || (referencePointAngle < 0
                    && pointAngle < referencePointAngle)) {
                pointAngle += 2 * Math.PI;
            }
        } else {
            if ((referencePointAngle < 0
                    && (pointAngle > 0
                        || referencePointAngle < pointAngle))
                || (referencePointAngle > 0
                    && referencePointAngle < pointAngle)) {
                pointAngle -= 2 * Math.PI;
            }
        }
        return pointAngle;
    }

    /**
     * Returns the geometry of an horizontal part of a wall or a baseboard at <code>y</code>.
     */
    private createHorizontalPartGeometry(points: number[][], y: number, reverseOrder: boolean, roundWall: boolean): IndexedGeometryArray3D {
        const coords: Float32Array[] = new Array(points.length);
        for (let i = 0; i < points.length; i++) {
            coords[i] = vec3.fromValues(points[i][0], y, points[i][1]);
        }
        const geometryInfo = new GeometryInfo3D(GeometryInfo3D.POLYGON_ARRAY);
        geometryInfo.setCoordinates(reverseOrder ? coords.reverse() : coords);
        geometryInfo.setStripCounts([coords.length]);
        if (roundWall) {
            geometryInfo.setCreaseAngle(0);
        }
        geometryInfo.setGeneratedNormals(true);
        return geometryInfo.getIndexedGeometryArray();
    }

    /**
     * Returns the geometry of the top part of a wall or a baseboard.
     */
    private createTopPartGeometry(points: number[][], cosWallYawAngle: number, sinWallYawAngle: number,
                                  topLineAlpha: number, topLineBeta: number, roundWall: boolean): IndexedGeometryArray3D {
        const coords: Float32Array[] = new Array(points.length);
        for (let i = 0; i < points.length; i++) {
            const xTopPointWithZeroYaw = cosWallYawAngle * points[i][0] + sinWallYawAngle * points[i][1];
            const topY = topLineAlpha * xTopPointWithZeroYaw + topLineBeta;
            coords[i] = vec3.fromValues(points[i][0], topY, points[i][1]);
        }
        const geometryInfo = new GeometryInfo3D(GeometryInfo3D.POLYGON_ARRAY);
        geometryInfo.setCoordinates(coords);
        geometryInfo.setStripCounts([coords.length]);
        if (roundWall) {
            geometryInfo.setCreaseAngle(0);
        }
        geometryInfo.setGeneratedNormals(true);
        return geometryInfo.getIndexedGeometryArray();
    }

    /**
     * Creates the geometry surrounding the given non rectangular door or window.
     */
    private createGeometriesSurroundingDoorOrWindow(doorOrWindow: HomeDoorOrWindow, doorOrWindowFrontArea: Area, frontOrBackSide: number,
                                                    wall: Wall, wallGeometries: (IndexedGeometryArray3D | null)[],
                                                    wallTopGeometries: (IndexedGeometryArray3D | null)[],
                                                    wallSidePoints: number[][], wallElevation: number, cosWallYawAngle: number, sinWallYawAngle: number,
                                                    topLineAlpha: number, topLineBeta: number,
                                                    texture: HomeTexture | null, textureReferencePoint: number[], wallSide: number): void {
        if (doorOrWindow.getModelTransformations() != null) {
            doorOrWindowFrontArea = new Area(doorOrWindowFrontArea);
            doorOrWindowFrontArea.transform(AffineTransform.getTranslateInstance(0.5, 0.5));
            doorOrWindowFrontArea.transform(AffineTransform.getScaleInstance(
                doorOrWindow.getWidth() * doorOrWindow.getWallWidth(),
                doorOrWindow.getHeight() * doorOrWindow.getWallHeight()));
            doorOrWindowFrontArea.transform(AffineTransform.getTranslateInstance(
                doorOrWindow.getWallLeft() * doorOrWindow.getWidth(),
                (1 - doorOrWindow.getWallHeight() - doorOrWindow.getWallTop()) * doorOrWindow.getHeight()));
            doorOrWindowFrontArea.transform(AffineTransform.getScaleInstance(
                1 / doorOrWindow.getWidth(),
                1 / doorOrWindow.getHeight()));
            doorOrWindowFrontArea.transform(AffineTransform.getTranslateInstance(-0.5, -0.5));
        }

        const fullFaceArea = new Area(Wall3D.FULL_FACE_CUT_OUT_AREA);
        fullFaceArea.subtract(doorOrWindowFrontArea);
        if (!fullFaceArea.isEmpty()) {
            const doorOrWindowDepth = doorOrWindow.getDepth();
            const xPieceSide = (doorOrWindow.getX() - frontOrBackSide * doorOrWindowDepth / 2 * Math.sin(doorOrWindow.getAngle()));
            const yPieceSide = (doorOrWindow.getY() + frontOrBackSide * doorOrWindowDepth / 2 * Math.cos(doorOrWindow.getAngle()));
            const wallFirstPoint = wallSide === Wall3D.WALL_LEFT_SIDE
                ? wallSidePoints[0]
                : wallSidePoints[wallSidePoints.length - 1];
            const wallSecondPoint = wallSide === Wall3D.WALL_LEFT_SIDE
                ? wallSidePoints[(wallSidePoints.length / 2 | 0) - 1]
                : wallSidePoints[(wallSidePoints.length / 2 | 0)];
            const frontSideToWallDistance = Line2D.ptLineDist(wallFirstPoint[0], wallFirstPoint[1], wallSecondPoint[0],
                wallSecondPoint[1], xPieceSide, yPieceSide);
            const position = Line2D.relativeCCW(wallFirstPoint[0], wallFirstPoint[1],
                wallSecondPoint[0], wallSecondPoint[1], xPieceSide, yPieceSide);
            const depthTranslation = frontOrBackSide * (0.5 - position * frontSideToWallDistance / doorOrWindowDepth);

            const frontAreaTransform = ModelManager.getInstance().getPieceOfFurnitureNormalizedModelTransformation(doorOrWindow, null);
            const frontAreaTranslation = mat4.create();
            mat4.fromTranslation(frontAreaTranslation, vec3.fromValues(0, 0, depthTranslation));
            mat4.mul(frontAreaTransform, frontAreaTransform, frontAreaTranslation);

            const invertedFrontAreaTransform = mat4.create();
            mat4.invert(invertedFrontAreaTransform, frontAreaTransform);
            const wallPath = new GeneralPath();
            let wallPoint = vec3.fromValues(wallFirstPoint[0], wallElevation, wallFirstPoint[1]);
            vec3.transformMat4(wallPoint, wallPoint, invertedFrontAreaTransform);
            wallPath.moveTo(wallPoint[0], wallPoint[1]);
            wallPoint = vec3.fromValues(wallSecondPoint[0], wallElevation, wallSecondPoint[1]);
            vec3.transformMat4(wallPoint, wallPoint, invertedFrontAreaTransform);
            wallPath.lineTo(wallPoint[0], wallPoint[1]);
            const topWallPoint1 = vec3.fromValues(wallSecondPoint[0], this.getWallPointElevation(wallSecondPoint[0], wallSecondPoint[1], cosWallYawAngle, sinWallYawAngle, topLineAlpha, topLineBeta), wallSecondPoint[1]);
            vec3.transformMat4(topWallPoint1, topWallPoint1, invertedFrontAreaTransform);
            wallPath.lineTo(topWallPoint1[0], topWallPoint1[1]);
            const topWallPoint2 = vec3.fromValues(wallFirstPoint[0], this.getWallPointElevation(wallFirstPoint[0], wallFirstPoint[1], cosWallYawAngle, sinWallYawAngle, topLineAlpha, topLineBeta), wallFirstPoint[1]);
            vec3.transformMat4(topWallPoint2, topWallPoint2, invertedFrontAreaTransform);
            wallPath.lineTo(topWallPoint2[0], topWallPoint2[1]);
            wallPath.closePath();

            const doorOrWindowSurroundingPath = new GeneralPath();
            doorOrWindowSurroundingPath.moveTo(-0.5, -0.5);
            doorOrWindowSurroundingPath.lineTo(-0.5, 0.5);
            doorOrWindowSurroundingPath.lineTo(0.5, 0.5);
            doorOrWindowSurroundingPath.lineTo(0.5, -0.5);
            doorOrWindowSurroundingPath.closePath();

            const doorOrWindowSurroundingArea = new Area(doorOrWindowSurroundingPath);
            doorOrWindowSurroundingArea.intersect(new Area(wallPath));
            doorOrWindowSurroundingArea.subtract(doorOrWindowFrontArea);
            const flatness = 0.5 / (Math.max(doorOrWindow.getWidth(), doorOrWindow.getHeight()));
            if (!doorOrWindowSurroundingArea.isEmpty()) {
                const reversed = frontOrBackSide > 0 !== (wallSide === Wall3D.WALL_RIGHT_SIDE) !== doorOrWindow.isModelMirrored();
                const doorOrWindowSurroundingAreasPoints = this.getAreaPoints(doorOrWindowSurroundingArea, flatness, reversed);
                if (doorOrWindowSurroundingAreasPoints.length !== 0) {
                    const stripCounts: number[] = new Array(doorOrWindowSurroundingAreasPoints.length);
                    let vertexCount = 0;
                    for (let i = 0; i < doorOrWindowSurroundingAreasPoints.length; i++) {
                        stripCounts[i] = doorOrWindowSurroundingAreasPoints[i].length + 1;
                        vertexCount += stripCounts[i];
                    }
                    const halfWallThickness = wall.getThickness() / 2;
                    let deltaXToWallMiddle = halfWallThickness * sinWallYawAngle;
                    let deltaZToWallMiddle = -halfWallThickness * cosWallYawAngle;
                    if (wallSide === Wall3D.WALL_LEFT_SIDE) {
                        deltaXToWallMiddle *= -1;
                        deltaZToWallMiddle *= -1;
                    }
                    const coords: Float32Array[] = new Array(vertexCount);
                    const borderCoords: Float32Array[] = [];
                    const slopingTopCoords: Float32Array[] = [];
                    const textureCoords: Float32Array[] = texture != null ? new Array(coords.length) : [];
                    const borderTextureCoords: Float32Array[] = [];
                    let i = 0;
                    for (let index = 0; index < doorOrWindowSurroundingAreasPoints.length; index++) {
                        const areaPoints = doorOrWindowSurroundingAreasPoints[index];
                        let point = vec3.fromValues(areaPoints[0][0], areaPoints[0][1], 0);
                        vec3.transformMat4(point, point, frontAreaTransform);
                        let textureCoord: Float32Array | null = null;
                        if (texture != null) {
                            let horizontalTextureCoords = Point2D.distance(textureReferencePoint[0], textureReferencePoint[1], point[0], point[2]);
                            if (wallSide === Wall3D.WALL_LEFT_SIDE && texture.isLeftToRightOriented()) {
                                horizontalTextureCoords = -horizontalTextureCoords;
                            }
                            textureCoord = vec2.fromValues(horizontalTextureCoords, point[1]);
                        }
                        let distanceToTop = Line2D.ptLineDistSq(topWallPoint1[0], topWallPoint1[1], topWallPoint2[0], topWallPoint2[1],
                            areaPoints[0][0], areaPoints[0][1]);

                        for (let j = 0; j < areaPoints.length; j++, i++) {
                            coords[i] = point;
                            if (textureCoord != null) {
                                textureCoords[i] = textureCoord;
                            }

                            const nextPointIndex = j < areaPoints.length - 1
                                ? j + 1
                                : 0;
                            const nextDistanceToTop = Line2D.ptLineDistSq(topWallPoint1[0], topWallPoint1[1], topWallPoint2[0], topWallPoint2[1],
                                areaPoints[nextPointIndex][0], areaPoints[nextPointIndex][1]);
                            const coordsList = distanceToTop < 1.0E-10 && nextDistanceToTop < 1.0E-10
                                ? slopingTopCoords
                                : borderCoords;

                            const nextPoint = vec3.fromValues(areaPoints[nextPointIndex][0], areaPoints[nextPointIndex][1], 0);
                            vec3.transformMat4(nextPoint, nextPoint, frontAreaTransform);
                            coordsList.push(point);
                            coordsList.push(vec3.fromValues(point[0] + deltaXToWallMiddle, point[1], point[2] + deltaZToWallMiddle));
                            coordsList.push(vec3.fromValues(nextPoint[0] + deltaXToWallMiddle, nextPoint[1], nextPoint[2] + deltaZToWallMiddle));
                            coordsList.push(nextPoint);

                            let nextTextureCoord: Float32Array | null = null;
                            if (texture != null) {
                                let horizontalTextureCoords = Point2D.distance(textureReferencePoint[0], textureReferencePoint[1],
                                    nextPoint[0], nextPoint[2]);
                                if (wallSide === Wall3D.WALL_LEFT_SIDE && texture.isLeftToRightOriented()) {
                                    horizontalTextureCoords = -horizontalTextureCoords;
                                }
                                nextTextureCoord = vec2.fromValues(horizontalTextureCoords, nextPoint[1]);
                                if (coordsList === borderCoords && textureCoord != null) {
                                    borderTextureCoords.push(textureCoord);
                                    borderTextureCoords.push(textureCoord);
                                    borderTextureCoords.push(nextTextureCoord);
                                    borderTextureCoords.push(nextTextureCoord);
                                }
                            }

                            distanceToTop = nextDistanceToTop;
                            point = nextPoint;
                            textureCoord = nextTextureCoord;
                        }

                        coords[i] = point;
                        if (textureCoord != null) {
                            textureCoords[i] = textureCoord;
                        }
                        i++;
                    }

                    let geometryInfo = new GeometryInfo3D(GeometryInfo3D.POLYGON_ARRAY);
                    geometryInfo.setStripCounts(stripCounts);
                    geometryInfo.setCoordinates(coords);
                    if (texture != null) {
                        geometryInfo.setTextureCoordinates(textureCoords);
                    }
                    geometryInfo.setGeneratedNormals(true);
                    wallGeometries.push(geometryInfo.getIndexedGeometryArray());

                    if (borderCoords.length > 0) {
                        geometryInfo = new GeometryInfo3D(GeometryInfo3D.QUAD_ARRAY);
                        geometryInfo.setCoordinates(borderCoords);
                        if (texture != null) {
                            geometryInfo.setTextureCoordinates(borderTextureCoords);
                        }
                        geometryInfo.setCreaseAngle(Math.PI / 2);
                        geometryInfo.setGeneratedNormals(true);
                        wallGeometries.push(geometryInfo.getIndexedGeometryArray());
                    }

                    if (slopingTopCoords.length > 0) {
                        geometryInfo = new GeometryInfo3D(GeometryInfo3D.QUAD_ARRAY);
                        geometryInfo.setCoordinates(slopingTopCoords);
                        geometryInfo.setGeneratedNormals(true);
                        wallTopGeometries.push(geometryInfo.getIndexedGeometryArray());
                    }
                }
            }
        }
    }

    /**
     * Returns the elevation of the wall managed by this 3D object.
     */
    private getWallElevation(ignoreFloorThickness: boolean): number {
        const wall = this.getUserData() as Wall;
        const level = wall.getLevel();
        if (level == null) {
            return 0;
        } else if (ignoreFloorThickness) {
            return level.getElevation();
        } else {
            let floorThicknessBottomWall = this.getFloorThicknessBottomWall();
            if (floorThicknessBottomWall > 0) {
                floorThicknessBottomWall -= Wall3D.LEVEL_ELEVATION_SHIFT;
            }
            return level.getElevation() - floorThicknessBottomWall;
        }
    }

    /**
     * Returns the floor thickness at the bottom of the wall managed by this 3D object.
     */
    private getFloorThicknessBottomWall(): number {
        const wall = this.getUserData() as Wall;
        const level = wall.getLevel();
        if (level == null) {
            return 0;
        } else {
            const levels = this.wallHome.getLevels();
            if (levels.length !== 0 && levels[0].getElevation() === level.getElevation()) {
                return 0;
            } else {
                return level.getFloorThickness();
            }
        }
    }

    /**
     * Returns the elevation of the wall top at its start.
     */
    private getWallTopElevationAtStart(): number {
        const wallHeight = (this.getUserData() as Wall).getHeight();
        let wallHeightAtStart: number;
        if (wallHeight != null) {
            wallHeightAtStart = wallHeight + this.getWallElevation(false) + this.getFloorThicknessBottomWall();
        } else {
            wallHeightAtStart = this.wallHome.getWallHeight() + this.getWallElevation(false) + this.getFloorThicknessBottomWall();
        }
        return wallHeightAtStart + this.getTopElevationShift();
    }

    private getTopElevationShift(): number {
        const level = (this.getUserData() as Wall).getLevel();
        if (level != null) {
            const levels = this.wallHome.getLevels();
            if (levels[levels.length - 1] !== level) {
                return Wall3D.LEVEL_ELEVATION_SHIFT;
            }
        }
        return 0;
    }

    /**
     * Returns the elevation of the wall top at its end.
     */
    private getWallTopElevationAtEnd(): number {
        const wall = this.getUserData() as Wall;
        const heightAtEnd = wall.getHeightAtEnd();
        if (wall.isTrapezoidal() && heightAtEnd != null) {
            return heightAtEnd + this.getWallElevation(false) + this.getFloorThicknessBottomWall() + this.getTopElevationShift();
        } else {
            return this.getWallTopElevationAtStart();
        }
    }

    /**
     * Returns the elevation of the given baseboard top.
     */
    private getBaseboardTopElevation(baseboard: Baseboard): number {
        return baseboard.getHeight() + this.getWallElevation(true);
    }

    /**
     * Returns the selection geometry of this wall.
     */
    private createWallSelectionGeometry(): IndexedLineArray3D {
        const wall = this.getUserData() as Wall;
        const wallElevation = this.getWallElevation(true);
        const leftSideBaseboard = wall.getLeftSideBaseboard();
        const rightSideBaseboard = wall.getRightSideBaseboard();
        const wallPoints = wall.getPoints();
        const wallPointsIncludingBaseboards = wall.getPoints(true);
        const selectionCoordinates: Float32Array[] = new Array(wallPoints.length * 2
            + (leftSideBaseboard != null ? 4 : 0)
            + (rightSideBaseboard != null ? 4 : 0));
        const indices: number[] = new Array(wallPoints.length * 4
            + (leftSideBaseboard != null ? 12 : 4)
            + (rightSideBaseboard != null ? 12 : 4));
        // Contour at bottom
        let j = 0;
        let k = 0;
        for (let i = 0; i < wallPoints.length; i++, j++) {
            selectionCoordinates[j] = vec3.fromValues(wallPointsIncludingBaseboards[i][0], wallElevation, wallPointsIncludingBaseboards[i][1]);
            indices[k++] = j;
            if (i > 0) {
                indices[k++] = j;
            }
        }
        indices[k++] = 0;

        // Compute wall angles and top line factors to generate top contour
        const topElevationAtStart = this.getWallTopElevationAtStart();
        const topElevationAtEnd = this.getWallTopElevationAtEnd();
        const wallYawAngle = Math.atan2(wall.getYEnd() - wall.getYStart(), wall.getXEnd() - wall.getXStart());
        const cosWallYawAngle = Math.cos(wallYawAngle);
        const sinWallYawAngle = Math.sin(wallYawAngle);
        const wallXStartWithZeroYaw = cosWallYawAngle * wall.getXStart() + sinWallYawAngle * wall.getYStart();
        const wallXEndWithZeroYaw = cosWallYawAngle * wall.getXEnd() + sinWallYawAngle * wall.getYEnd();
        let topLineAlpha: number;
        let topLineBeta: number;
        if (topElevationAtStart === topElevationAtEnd) {
            topLineAlpha = 0;
            topLineBeta = topElevationAtStart;
        } else {
            topLineAlpha = (topElevationAtEnd - topElevationAtStart) / (wallXEndWithZeroYaw - wallXStartWithZeroYaw);
            topLineBeta = topElevationAtStart - topLineAlpha * wallXStartWithZeroYaw;
        }

        // Contour at top
        for (let i = 0; i < wallPoints.length; i++, j++) {
            const xTopPointWithZeroYaw = cosWallYawAngle * wallPoints[i][0] + sinWallYawAngle * wallPoints[i][1];
            const topY = topLineAlpha * xTopPointWithZeroYaw + topLineBeta;
            selectionCoordinates[j] = vec3.fromValues(wallPoints[i][0], topY, wallPoints[i][1]);
            indices[k++] = j;
            if (i > 0) {
                indices[k++] = j;
            }
        }
        indices[k++] = wallPoints.length;

        // Vertical lines at corners
        const middle = wallPoints.length / 2;
        indices[k++] = 0;
        if (leftSideBaseboard != null) {
            const leftBaseboardHeight = this.getBaseboardTopElevation(leftSideBaseboard);
            selectionCoordinates[j] = vec3.fromValues(wallPointsIncludingBaseboards[0][0], Math.min(leftBaseboardHeight, topElevationAtStart), wallPointsIncludingBaseboards[0][1]);
            indices[k++] = j;
            indices[k++] = j++;
            selectionCoordinates[j] = vec3.fromValues(wallPoints[0][0], Math.min(leftBaseboardHeight, topElevationAtStart), wallPoints[0][1]);
            indices[k++] = j;
            indices[k++] = j++;
        }
        indices[k++] = wallPoints.length;
        indices[k++] = middle - 1;
        if (leftSideBaseboard != null) {
            const leftBaseboardHeight = this.getBaseboardTopElevation(leftSideBaseboard);
            selectionCoordinates[j] = vec3.fromValues(wallPointsIncludingBaseboards[middle - 1][0], Math.min(leftBaseboardHeight, topElevationAtEnd), wallPointsIncludingBaseboards[middle - 1][1]);
            indices[k++] = j;
            indices[k++] = j++;
            selectionCoordinates[j] = vec3.fromValues(wallPoints[middle - 1][0], Math.min(leftBaseboardHeight, topElevationAtEnd), wallPoints[middle - 1][1]);
            indices[k++] = j;
            indices[k++] = j++;
        }
        indices[k++] = wallPoints.length + middle - 1;
        indices[k++] = wallPoints.length - 1;
        if (rightSideBaseboard != null) {
            const rightBaseboardHeight = this.getBaseboardTopElevation(rightSideBaseboard);
            selectionCoordinates[j] = vec3.fromValues(wallPointsIncludingBaseboards[wallPoints.length - 1][0], Math.min(rightBaseboardHeight, topElevationAtStart), wallPointsIncludingBaseboards[wallPoints.length - 1][1]);
            indices[k++] = j;
            indices[k++] = j++;
            selectionCoordinates[j] = vec3.fromValues(wallPoints[wallPoints.length - 1][0], Math.min(rightBaseboardHeight, topElevationAtStart), wallPoints[wallPoints.length - 1][1]);
            indices[k++] = j;
            indices[k++] = j++;
        }
        indices[k++] = 2 * wallPoints.length - 1;
        indices[k++] = middle;
        if (rightSideBaseboard != null) {
            const rightBaseboardHeight = this.getBaseboardTopElevation(rightSideBaseboard);
            selectionCoordinates[j] = vec3.fromValues(wallPointsIncludingBaseboards[middle][0], Math.min(rightBaseboardHeight, topElevationAtEnd), wallPointsIncludingBaseboards[middle][1]);
            indices[k++] = j;
            indices[k++] = j++;
            selectionCoordinates[j] = vec3.fromValues(wallPoints[middle][0], Math.min(rightBaseboardHeight, topElevationAtEnd), wallPoints[middle][1]);
            indices[k++] = j;
            indices[k++] = j++;
        }
        indices[k++] = wallPoints.length + middle;

        return new IndexedLineArray3D(selectionCoordinates, indices);
    }

    /**
     * Sets wall appearance with its color, texture and transparency.
     */
    private updateWallAppearance(waitTextureLoadingEnd: boolean): void {
        const wall = this.getUserData() as Wall;
        const wallsTopColor = wall.getTopColor();
        for (let i = 0; i < 4; i++) {
            const leftAppearance = ((this.getChild(2 * i) as Group3D).getChild(0) as Shape3D).getAppearance() as Appearance3D;
            const rightAppearance = ((this.getChild(2 * i + 1) as Group3D).getChild(0) as Shape3D).getAppearance() as Appearance3D;
            if (i === 1) {
                const leftSideBaseboard = wall.getLeftSideBaseboard();
                if (leftSideBaseboard != null) {
                    let texture = leftSideBaseboard.getTexture();
                    let color = leftSideBaseboard.getColor();
                    if (color == null && texture == null) {
                        texture = wall.getLeftSideTexture();
                        color = wall.getLeftSideColor();
                    }
                    this.updateFilledWallSideAppearance(leftAppearance, texture, waitTextureLoadingEnd, color, wall.getLeftSideShininess());
                }
                const rightSideBaseboard = wall.getRightSideBaseboard();
                if (rightSideBaseboard != null) {
                    let texture = rightSideBaseboard.getTexture();
                    let color = rightSideBaseboard.getColor();
                    if (color == null && texture == null) {
                        texture = wall.getRightSideTexture();
                        color = wall.getRightSideColor();
                    }
                    this.updateFilledWallSideAppearance(rightAppearance, texture, waitTextureLoadingEnd, color, wall.getRightSideShininess());
                }
            } else if (i !== 3 || wallsTopColor == null) {
                this.updateFilledWallSideAppearance(leftAppearance,
                    wall.getLeftSideTexture(), waitTextureLoadingEnd, wall.getLeftSideColor(), wall.getLeftSideShininess());
                this.updateFilledWallSideAppearance(rightAppearance,
                    wall.getRightSideTexture(), waitTextureLoadingEnd, wall.getRightSideColor(), wall.getRightSideShininess());
            } else {
                this.updateFilledWallSideAppearance(leftAppearance, null, waitTextureLoadingEnd, wallsTopColor, 0);
                this.updateFilledWallSideAppearance(rightAppearance, null, waitTextureLoadingEnd, wallsTopColor, 0);
            }
        }

        const layers = WallLayers.of(wall);
        for (let i = 0; layers != null && i < this.layerShapes.length; i++) {
            this.updateFilledWallSideAppearance(this.layerShapes[i].getAppearance() as Appearance3D, null, waitTextureLoadingEnd, layers.colors[i], 0);
        }

        const selectionShapeAppearance = (this.getChild(8) as Shape3D).getAppearance() as Appearance3D;
        const userPreferences = this.getUserPreferences();
        selectionShapeAppearance.setVisible(userPreferences != null
            && userPreferences.isEditingIn3DViewEnabled()
            && this.wallHome.isItemSelected(wall));
    }

    /**
     * Sets filled wall side appearance with its color, texture, transparency and visibility.
     */
    private updateFilledWallSideAppearance(wallSideAppearance: Appearance3D, wallSideTexture: HomeTexture | null, waitTextureLoadingEnd: boolean,
                                           wallSideColor: number | null, shininess: number): void {
        if (wallSideTexture == null) {
            this.updateAppearanceMaterial(wallSideAppearance, wallSideColor, wallSideColor, shininess);
            this.clearAppearanceTexture(wallSideAppearance);
        } else {
            this.updateAppearanceMaterial(wallSideAppearance, Object3DBranch.DEFAULT_COLOR, Object3DBranch.DEFAULT_AMBIENT_COLOR, shininess);
            this.updateTextureTransform(wallSideAppearance, wallSideTexture, true);
            this.loadAppearanceTexture(wallSideAppearance, wallSideTexture, waitTextureLoadingEnd);
        }
        const wallsAlpha = this.wallHome.getEnvironment().getWallsAlpha();
        wallSideAppearance.setTransparency(wallsAlpha);
    }
}

namespace Wall3D {
    /** The front area computed for the model of a door or window with a rotation and a cut out shape. */
    export interface RotatedModelFrontArea {
        model: URLContent;
        modelRotation: number[][] | null;
        cutOutShape: string | null;
        frontArea: Area;
    }

    /** The models a wall side waits for: its wall's pass and its baseboard's share it, and ask for one rebuild. */
    export interface ModelRequests {
        missing: MissingModel[];
        /** Whether a model was read (a side of failed models has nothing new to draw). */
        loaded: boolean;
        /** True while the side is being built: a cached model tells its observer before the second pass has run. */
        building: boolean;
        rebuild: () => void;
    }

    /** A door or window whose model is to be loaded to know its front area. */
    export interface MissingModel {
        doorOrWindow: HomeDoorOrWindow;
        model: URLContent;
    }

    /** An area used to compute holes in walls. */
    export interface DoorOrWindowArea {
        area: Area;
        doorsOrWindows: HomePieceOfFurniture[];
    }
}
