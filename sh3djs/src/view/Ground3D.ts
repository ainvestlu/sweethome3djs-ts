/*
 * Converted from Sweet Home 3D JS 7.5.2's Ground3D.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * Ground3D.js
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
 * Root of ground branch.
 * @author Emmanuel Puybaret
 */
class Ground3D extends Object3DBranch {
    private readonly originX: number;

    private readonly originY: number;

    private readonly width: number;

    private readonly depth: number;

    /**
     * Creates a 3D ground for the given <code>home</code>.
     */
    public constructor(home: Home, originX: number, originY: number, width: number, depth: number, waitTextureLoadingEnd: boolean) {
        super(home, home, null);
        this.originX = originX;
        this.originY = originY;
        this.width = width;
        this.depth = depth;

        const groundAppearance = new Appearance3D();
        const groundShape = new Shape3D();
        groundShape.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
        groundShape.setAppearance(groundAppearance);

        this.addChild(groundShape);

        const backgroundImageAppearance = new Appearance3D();
        this.updateAppearanceMaterial(backgroundImageAppearance, Object3DBranch.DEFAULT_COLOR, Object3DBranch.DEFAULT_COLOR, 0);
        backgroundImageAppearance.setCullFace(Appearance3D.CULL_NONE);

        const transformGroup = new TransformGroup3D();
        // Allow the change of the transformation that sets background image size and position
        transformGroup.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
        const backgroundImageShape = new Shape3D(
            new IndexedTriangleArray3D(
                [vec3.fromValues(-0.5, 0, -0.5),
                 vec3.fromValues(-0.5, 0, 0.5),
                 vec3.fromValues(0.5, 0, 0.5),
                 vec3.fromValues(0.5, 0, -0.5)],
                [0, 1, 2, 0, 2, 3],
                [vec2.fromValues(0, 0),
                 vec2.fromValues(1, 0),
                 vec2.fromValues(1, 1),
                 vec2.fromValues(0, 1)],
                [3, 0, 1, 3, 1, 2],
                [vec3.fromValues(0, 1, 0)],
                [0, 0, 0, 0, 0, 0]), backgroundImageAppearance);
        transformGroup.addChild(backgroundImageShape);
        this.addChild(transformGroup);

        this.update(waitTextureLoadingEnd);
    }

    /**
     * Updates the geometry and attributes of ground and sublevels.
     */
    public update(waitTextureLoadingEnd: boolean = false): void {
        const home = this.getUserData() as Home;

        // Update background image viewed on ground
        const backgroundImageGroup = this.getChild(1) as TransformGroup3D;
        const backgroundImageShape = backgroundImageGroup.getChild(0) as Shape3D;
        const backgroundImageAppearance = backgroundImageShape.getAppearance() as Appearance3D;
        let backgroundImage: BackgroundImage | null = null;
        if (home.getEnvironment().isBackgroundImageVisibleOnGround3D()) {
            const levels = home.getLevels();
            if (levels.length > 0) {
                for (let i = levels.length - 1; i >= 0; i--) {
                    const level = levels[i];
                    const levelBackgroundImage = level.getBackgroundImage();
                    if (level.getElevation() === 0
                        && level.isViewableAndVisible()
                        && levelBackgroundImage != null
                        && levelBackgroundImage.isVisible()) {
                        backgroundImage = levelBackgroundImage;
                        break;
                    }
                }
            } else {
                const homeBackgroundImage = home.getBackgroundImage();
                if (homeBackgroundImage != null && homeBackgroundImage.isVisible()) {
                    backgroundImage = homeBackgroundImage;
                }
            }
        }
        if (backgroundImage != null) {
            const displayedBackgroundImage = backgroundImage;
            const observer: TextureManager.TextureObserver = {
                textureUpdated: (texture: TextureManager.TextureImage): void => {
                    // Update image location and size
                    const backgroundImageScale = displayedBackgroundImage.getScale();
                    const imageWidth = Math.fround(backgroundImageScale * texture.width);
                    const imageHeight = Math.fround(backgroundImageScale * texture.height);
                    const backgroundImageTransform = DoubleMatrix.multiply(
                        DoubleMatrix.translation(Math.fround(Math.fround(imageWidth / 2) - displayedBackgroundImage.getXOrigin()), 0,
                            Math.fround(Math.fround(imageHeight / 2) - displayedBackgroundImage.getYOrigin())),
                        DoubleMatrix.scaling(imageWidth, 1, imageHeight));
                    backgroundImageAppearance.setTextureImage(texture);
                    backgroundImageGroup.setTransform(backgroundImageTransform);
                    this.updateGround(waitTextureLoadingEnd,
                        new Rectangle2D.Float(-displayedBackgroundImage.getXOrigin(), -displayedBackgroundImage.getYOrigin(), imageWidth, imageHeight));
                },
                textureError: (): void => {
                    const errorImage = TextureManager.getInstance().getErrorImage();
                    if (observer.textureUpdated != null) {
                        observer.textureUpdated(errorImage);
                    }
                }
            };
            TextureManager.getInstance().loadTexture(Ground3D.getURLContent(displayedBackgroundImage.getImage()), waitTextureLoadingEnd, observer);
            backgroundImageAppearance.setVisible(true);
        } else {
            backgroundImageAppearance.setVisible(false);
            this.updateGround(waitTextureLoadingEnd, null);
        }
    }

    /**
     * Returns the content of a texture or a background image as the URL content the texture manager loads.
     */
    private static getURLContent(content: Content | null): URLContent {
        if (!(content instanceof URLContent)) {
            throw new TypeError("The ground loads only the images given by an URL");
        }
        return content;
    }

    private updateGround(waitTextureLoadingEnd: boolean, backgroundImageRectangle: Rectangle2D | null): void {
        const home = this.getUserData() as Home;

        const groundShape = this.getChild(0) as Shape3D;
        const currentGeometriesCount = groundShape.getGeometries().length;
        const groundAppearance = groundShape.getAppearance() as Appearance3D;
        const groundTexture = home.getEnvironment().getGroundTexture();
        if (groundTexture == null) {
            const groundColor = home.getEnvironment().getGroundColor();
            this.updateAppearanceMaterial(groundAppearance, groundColor, groundColor, 0);
            groundAppearance.setTextureImage(null);
        } else {
            this.updateAppearanceMaterial(groundAppearance, Object3DBranch.DEFAULT_COLOR, Object3DBranch.DEFAULT_COLOR, 0);
            this.updateTextureTransform(groundAppearance, groundTexture, true);
            const observer: TextureManager.TextureObserver = {
                textureUpdated: (texture: TextureManager.TextureImage): void => {
                    groundAppearance.setTextureImage(texture);
                },
                textureError: (): void => {
                    groundAppearance.setTextureImage(TextureManager.getInstance().getErrorImage());
                }
            };
            TextureManager.getInstance().loadTexture(Ground3D.getURLContent(groundTexture.getImage()), waitTextureLoadingEnd, observer);
        }

        const areaRemovedFromGround = new Area();
        if (backgroundImageRectangle != null) {
            areaRemovedFromGround.add(new Area(backgroundImageRectangle));
        }
        // Compute the union of the rooms, the underground walls and furniture areas
        const undergroundAreas: Ground3D.LevelAreas[] = [];
        for (const room of home.getRooms()) {
            const roomLevel = room.getLevel();
            if ((roomLevel == null || roomLevel.isViewable())
                && room.isFloorVisible()) {
                const roomPoints = room.getPoints();
                if (roomPoints.length > 2) {
                    const roomArea = new Area(this.getShape(roomPoints));
                    const levelAreas = roomLevel != null && roomLevel.getElevation() < 0
                        ? this.getUndergroundAreas(undergroundAreas, roomLevel)
                        : null;
                    if (roomLevel == null
                        || (roomLevel.getElevation() <= 0 && roomLevel.isViewableAndVisible())) {
                        areaRemovedFromGround.add(roomArea);
                        if (levelAreas != null) {
                            levelAreas.roomArea.add(roomArea);
                        }
                    }
                    if (levelAreas != null) {
                        levelAreas.undergroundArea.add(roomArea);
                    }
                }
            }
        }

        // Search all items at negative levels that could dig the ground
        this.updateUndergroundAreasDugByFurniture(undergroundAreas, home.getFurniture());

        for (const wall of home.getWalls()) {
            const wallLevel = wall.getLevel();
            if (wallLevel != null
                && wallLevel.isViewable()
                && wallLevel.getElevation() < 0) {
                this.getUndergroundAreas(undergroundAreas, wallLevel).wallArea.add(new Area(this.getShape(wall.getPoints())));
            }
        }
        // Consider that walls around a closed area define a hole
        for (const levelAreas of undergroundAreas) {
            for (const points of this.getPoints(levelAreas.wallArea)) {
                if (!new Room(points).isClockwise()) {
                    levelAreas.undergroundArea.add(new Area(this.getShape(points)));
                }
            }
        }

        // Sort underground areas in the reverse order of level elevation
        undergroundAreas.sort((levelAreas1, levelAreas2) => {
            const level1 = levelAreas1.level;
            const level2 = levelAreas2.level;
            const elevationComparison = -Floats.compare(level1.getElevation(), level2.getElevation());
            if (elevationComparison !== 0) {
                return elevationComparison;
            } else {
                return level1.getElevationIndex() - level2.getElevationIndex();
            }
        });
        for (const levelAreas of undergroundAreas) {
            const level = levelAreas.level;
            const area = levelAreas.undergroundArea;
            const areaAtStart = area.clone();
            levelAreas.undergroundSideArea.add(area.clone());
            // Remove lower levels areas from the area at the current level
            for (const otherLevelAreas of undergroundAreas) {
                if (otherLevelAreas.level.getElevation() < level.getElevation()) {
                    for (const points of this.getPoints(otherLevelAreas.undergroundArea)) {
                        if (!new Room(points).isClockwise()) {
                            const pointsArea = new Area(this.getShape(points));
                            area.subtract(pointsArea);
                            levelAreas.undergroundSideArea.add(pointsArea);
                        }
                    }
                }
            }
            // Add underground area to ground area at ground level
            for (const points of this.getPoints(area)) {
                if (new Room(points).isClockwise()) {
                    // Hole surrounded by a union of rooms that form a polygon
                    const coveredHole = new Area(this.getShape(points));
                    // Compute the missing hole area in the level area before other sublevels were subtracted from it
                    coveredHole.exclusiveOr(areaAtStart);
                    coveredHole.subtract(areaAtStart);
                    levelAreas.upperLevelArea.add(coveredHole);
                } else {
                    areaRemovedFromGround.add(new Area(this.getShape(points)));
                }
            }
        }
        // Remove room areas because they are displayed by Room3D instances
        for (const levelAreas of undergroundAreas) {
            levelAreas.undergroundArea.subtract(levelAreas.roomArea);
        }

        // Define ground and underground levels surfaces
        let groundArea = new Area(this.getShape(
            [[this.originX, this.originY],
             [this.originX, Math.fround(this.originY + this.depth)],
             [Math.fround(this.originX + this.width), Math.fround(this.originY + this.depth)],
             [Math.fround(this.originX + this.width), this.originY]]));
        let removedAreaBounds = areaRemovedFromGround.getBounds2D();
        if (!groundArea.getBounds2D().equals(removedAreaBounds)) {
            const outsideGroundArea = groundArea;
            if (areaRemovedFromGround.isEmpty()) {
                removedAreaBounds = new Rectangle2D.Float(Math.max(-5000, this.originX), Math.max(-5000, this.originY), 0, 0);
                removedAreaBounds.add(Math.min(5000, Math.fround(this.originX + this.width)),
                    Math.min(5000, Math.fround(this.originY + this.depth)));
            } else {
                removedAreaBounds.add(Math.max(removedAreaBounds.getMinX() - 5000, this.originX),
                    Math.max(removedAreaBounds.getMinY() - 5000, this.originY));
                removedAreaBounds.add(Math.min(removedAreaBounds.getMaxX() + 5000, Math.fround(this.originX + this.width)),
                    Math.min(removedAreaBounds.getMaxY() + 5000, Math.fround(this.originY + this.depth)));
            }
            groundArea = new Area(removedAreaBounds);
            outsideGroundArea.subtract(groundArea);
            // Divide the ground at level 0 in two geometries to limit visual artifacts on large zone
            this.addAreaGeometry(groundShape, groundTexture, outsideGroundArea, 0);
        }
        groundArea.subtract(areaRemovedFromGround);

        // Add level areas for ground level at index 0 because it's the highest level in the list
        undergroundAreas.splice(0, 0, Ground3D.createLevelAreas(new Level("Ground", 0, 0, 0), groundArea));
        let previousLevelElevation = 0;
        for (const levelAreas of undergroundAreas) {
            const elevation = levelAreas.level.getElevation();
            this.addAreaGeometry(groundShape, groundTexture, levelAreas.undergroundArea, elevation);
            if (Math.fround(previousLevelElevation - elevation) > 0) {
                for (const points of this.getPoints(levelAreas.undergroundSideArea)) {
                    this.addAreaSidesGeometry(groundShape, groundTexture, points, elevation, Math.fround(previousLevelElevation - elevation));
                }
                this.addAreaGeometry(groundShape, groundTexture, levelAreas.upperLevelArea, previousLevelElevation);
            }
            previousLevelElevation = elevation;
        }

        // Remove old geometries
        for (let i = currentGeometriesCount - 1; i >= 0; i--) {
            groundShape.removeGeometry(i);
        }
    }

    /**
     * Returns the list of points that defines the given area.
     */
    private getPoints(area: Area): number[][][] {
        const areaPoints: number[][][] = [];
        let areaPartPoints: number[][] = [];
        let previousRoomPoint: number[] | null = null;
        const coordinates = new Float32Array(2);
        for (const it = area.getPathIterator(null, 1); !it.isDone(); it.next()) {
            const segment = it.currentSegment(coordinates);
            if (segment === PathIterator.SEG_CLOSE) {
                if (previousRoomPoint != null
                    && areaPartPoints[0][0] === previousRoomPoint[0]
                    && areaPartPoints[0][1] === previousRoomPoint[1]) {
                    areaPartPoints.pop();
                }
                if (areaPartPoints.length > 2) {
                    areaPoints.push(areaPartPoints);
                }
                areaPartPoints = [];
                previousRoomPoint = null;
            } else {
                // The points are floats, as the float [] of the Java class
                const roomPoint = [coordinates[0], coordinates[1]];
                if (previousRoomPoint == null
                    || roomPoint[0] !== previousRoomPoint[0]
                    || roomPoint[1] !== previousRoomPoint[1]) {
                    areaPartPoints.push(roomPoint);
                }
                previousRoomPoint = roomPoint;
            }
        }
        return areaPoints;
    }

    private static createLevelAreas(level: Level, undergroundArea: Area = new Area()): Ground3D.LevelAreas {
        return {
            level,
            undergroundArea,
            roomArea: new Area(),
            wallArea: new Area(),
            undergroundSideArea: new Area(),
            upperLevelArea: new Area()
        };
    }

    /**
     * Returns the {@link Ground3D.LevelAreas} instance matching the given level.
     */
    private getUndergroundAreas(undergroundAreas: Ground3D.LevelAreas[], level: Level): Ground3D.LevelAreas {
        for (const levelAreas of undergroundAreas) {
            if (levelAreas.level === level) {
                return levelAreas;
            }
        }
        const levelAreas = Ground3D.createLevelAreas(level);
        undergroundAreas.push(levelAreas);
        return levelAreas;
    }

    /**
     * Updates underground level areas dug by the visible furniture placed at underground levels.
     */
    private updateUndergroundAreasDugByFurniture(undergroundLevelAreas: Ground3D.LevelAreas[], furniture: HomePieceOfFurniture[]): void {
        for (const piece of furniture) {
            const pieceLevel = piece.getLevel();
            if (piece.getGroundElevation() < 0
                && piece.isVisible()
                && pieceLevel != null
                && pieceLevel.isViewable()
                && pieceLevel.getElevation() < 0) {
                if (piece instanceof HomeFurnitureGroup) {
                    this.updateUndergroundAreasDugByFurniture(undergroundLevelAreas, piece.getFurniture());
                } else {
                    const levelAreas = this.getUndergroundAreas(undergroundLevelAreas, pieceLevel);
                    if (piece.getStaircaseCutOutShape() == null) {
                        levelAreas.undergroundArea.add(new Area(this.getShape(piece.getPoints())));
                    } else {
                        levelAreas.undergroundArea.add(ModelManager.getInstance().getAreaOnFloor(piece));
                    }
                }
            }
        }
    }

    /**
     * Adds to ground shape the geometry matching the given area.
     */
    private addAreaGeometry(groundShape: Shape3D, groundTexture: HomeTexture | null, area: Area, elevation: number): void {
        const areaPoints = this.getAreaPoints(area, 1, false);
        if (areaPoints.length !== 0) {
            let vertexCount = 0;
            const stripCounts: number[] = new Array(areaPoints.length);
            for (let i = 0; i < stripCounts.length; i++) {
                stripCounts[i] = areaPoints[i].length;
                vertexCount += stripCounts[i];
            }
            const geometryCoords: Float32Array[] = new Array(vertexCount);
            const geometryTextureCoords: Float32Array[] = new Array(vertexCount);

            let j = 0;
            for (const areaPartPoints of areaPoints) {
                for (const point of areaPartPoints) {
                    geometryCoords[j] = vec3.fromValues(point[0], elevation, point[1]);
                    geometryTextureCoords[j] = vec2.fromValues(Math.fround(point[0] - this.originX), Math.fround(this.originY - point[1]));
                    j++;
                }
            }

            const geometryInfo = new GeometryInfo3D(GeometryInfo3D.POLYGON_ARRAY);
            geometryInfo.setCoordinates(geometryCoords);
            if (groundTexture != null) {
                geometryInfo.setTextureCoordinates(geometryTextureCoords);
            }
            geometryInfo.setStripCounts(stripCounts);
            geometryInfo.setCreaseAngle(0);
            geometryInfo.setGeneratedNormals(true);
            groundShape.addGeometry(geometryInfo.getIndexedGeometryArray());
        }
    }

    /**
     * Adds to ground shape the geometry matching the given area sides.
     */
    private addAreaSidesGeometry(groundShape: Shape3D, groundTexture: HomeTexture | null, areaPoints: number[][], elevation: number, sideHeight: number): void {
        const geometryCoords: Float32Array[] = new Array(areaPoints.length * 4);
        const geometryTextureCoords: Float32Array[] = new Array(geometryCoords.length);
        for (let i = 0, j = 0; i < areaPoints.length; i++) {
            const point = areaPoints[i];
            const nextPoint = areaPoints[i < areaPoints.length - 1 ? i + 1 : 0];
            const upperElevation = Math.fround(elevation + sideHeight);
            geometryCoords[j++] = vec3.fromValues(point[0], elevation, point[1]);
            geometryCoords[j++] = vec3.fromValues(point[0], upperElevation, point[1]);
            geometryCoords[j++] = vec3.fromValues(nextPoint[0], upperElevation, nextPoint[1]);
            geometryCoords[j++] = vec3.fromValues(nextPoint[0], elevation, nextPoint[1]);
            const distance = Math.fround(Point2D.distance(point[0], point[1], nextPoint[0], nextPoint[1]));
            geometryTextureCoords[j - 4] = vec2.fromValues(point[0], elevation);
            geometryTextureCoords[j - 3] = vec2.fromValues(point[0], upperElevation);
            geometryTextureCoords[j - 2] = vec2.fromValues(Math.fround(point[0] - distance), upperElevation);
            geometryTextureCoords[j - 1] = vec2.fromValues(Math.fround(point[0] - distance), elevation);
        }

        const geometryInfo = new GeometryInfo3D(GeometryInfo3D.QUAD_ARRAY);
        geometryInfo.setCoordinates(geometryCoords);
        if (groundTexture != null) {
            geometryInfo.setTextureCoordinates(geometryTextureCoords);
        }
        geometryInfo.setCreaseAngle(0);
        geometryInfo.setGeneratedNormals(true);
        groundShape.addGeometry(geometryInfo.getIndexedGeometryArray());
    }
}

namespace Ground3D {
    /** The areas of an underground level. */
    export interface LevelAreas {
        level: Level;
        undergroundArea: Area;
        roomArea: Area;
        wallArea: Area;
        undergroundSideArea: Area;
        upperLevelArea: Area;
    }
}
