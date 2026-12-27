/*
 * Converted from Sweet Home 3D JS 7.5.2's Object3DBranch.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * Object3DBranch.js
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
 * Root of a 3D branch that matches a home object.
 * @author Emmanuel Puybaret
 */
class Object3DBranch extends BranchGroup3D {
    /** The diffuse color of the objects that have none. */
    public static readonly DEFAULT_COLOR: number = 0xFFFFFF;

    /** The ambient color of the objects that have none. */
    public static readonly DEFAULT_AMBIENT_COLOR: number = 0x333333;

    private readonly home: Home | null;

    private readonly userPreferences: UserPreferences | null;

    public constructor(item?: unknown, home?: Home | null, userPreferences?: UserPreferences | null) {
        super();
        this.home = home ?? null;
        this.userPreferences = userPreferences ?? null;
        if (item !== undefined) {
            this.setUserData(item);
        }
    }

    /**
     * Returns home instance or <code>null</code>.
     */
    public getHome(): Home | null {
        return this.home;
    }

    /**
     * Returns user preferences.
     */
    public getUserPreferences(): UserPreferences | null {
        return this.userPreferences;
    }

    /**
     * Returns <code>true</code> if the 3D drawing may tone map the shapes of this branch (the lit shapes of a home are). A branch that draws what the user
     * colours as an annotation (a polyline, a label) says <code>false</code>: its colour is shown as it was chosen.
     * Ours (Task 6 of the plan "The 3D drawing on Three.js"): the base had no tone mapping.
     */
    public isToneMapped(): boolean {
        return true;
    }

    /** The request of the texture each appearance waits for: the last one asked for, whose image is the one the appearance gets. */
    private static readonly textureRequests = new WeakMap<Appearance3D, object>();

    /**
     * Asks for the image of a texture of <code>appearance</code>, in place of the one it was waiting for, and gives it to <code>imageLoaded</code> once
     * it is loaded, or the error image when it cannot be loaded (an image that is not given by an URL cannot be loaded). <code>current</code> is false
     * when the appearance was given another texture or none in the meantime: the image is not for it any more. The image keeps <code>catalogId</code>, the catalogue id
     * of the texture, by which the 3D view finds the texture's relief (<code>SurfaceRelief</code>).
     */
    public static requestTexture(appearance: Appearance3D, image: Content | null, waitTextureLoadingEnd: boolean,
                                 imageLoaded: (textureImage: TextureManager.TextureImage, current: boolean) => void, catalogId: string | null = null): void {
        const request = {};
        Object3DBranch.textureRequests.set(appearance, request);
        const imageReady = (textureImage: TextureManager.TextureImage): void =>
            imageLoaded(textureImage, Object3DBranch.textureRequests.get(appearance) === request);
        const textureUpdated = (textureImage: TextureManager.TextureImage): void => {
            if (catalogId != null) {
                textureImage.catalogId = catalogId;
            }
            imageReady(textureImage);
        };
        const textureError = (): void => imageReady(TextureManager.getInstance().getErrorImage());
        if (image instanceof URLContent) {
            TextureManager.getInstance().loadTexture(image, waitTextureLoadingEnd, {
                textureUpdated: textureUpdated,
                textureError: textureError
            });
        } else {
            textureError();
        }
    }

    /**
     * Cancels the request of the texture <code>appearance</code> waits for, if any: its image will be ignored when it arrives.
     */
    public static cancelTextureRequest(appearance: Appearance3D): void {
        Object3DBranch.textureRequests.set(appearance, {});
    }

    /**
     * Gives <code>appearance</code> the image of <code>texture</code> once it is loaded.
     */
    protected loadAppearanceTexture(appearance: Appearance3D, texture: HomeTexture, waitTextureLoadingEnd: boolean): void {
        Object3DBranch.requestTexture(appearance, texture.getImage(), waitTextureLoadingEnd, (textureImage: TextureManager.TextureImage, current: boolean): void => {
            if (current) {
                appearance.setTextureImage(textureImage);
            }
        }, texture.getCatalogId());
    }

    /**
     * Gives <code>appearance</code> no texture.
     */
    protected clearAppearanceTexture(appearance: Appearance3D): void {
        Object3DBranch.cancelTextureRequest(appearance);
        appearance.setTextureImage(null);
    }

    /**
     * Returns the closed shape matching the coordinates in <code>points</code> array.
     */
    protected getShape(points: number[][]): Shape {
        return ShapeTools.getShape(points, true, null);
    }

    /**
     * Updates an appearance with the given colors; an appearance that has them already fires no event.
     */
    protected updateAppearanceMaterial(appearance: Appearance3D, diffuseColor: number | null, ambientColor: number | null, shininess: number): void {
        let ambient: Float32Array;
        let diffuse: Float32Array;
        if (diffuseColor != null) {
            // A null ambient colour is black, as the base's `null >>> 16` gave (Java's unboxing throws)
            const ambientRgb = ambientColor ?? 0;
            ambient = vec3.fromValues(((ambientRgb >>> 16) & 0xFF) / 255,
                                      ((ambientRgb >>> 8) & 0xFF) / 255,
                                      (ambientRgb & 0xFF) / 255);
            diffuse = vec3.fromValues(((diffuseColor >>> 16) & 0xFF) / 255,
                                      ((diffuseColor >>> 8) & 0xFF) / 255,
                                      (diffuseColor & 0xFF) / 255);
        } else {
            ambient = vec3.fromValues(((Object3DBranch.DEFAULT_AMBIENT_COLOR >>> 16) & 0xFF) / 255,
                                      ((Object3DBranch.DEFAULT_AMBIENT_COLOR >>> 8) & 0xFF) / 255,
                                      (Object3DBranch.DEFAULT_AMBIENT_COLOR & 0xFF) / 255);
            diffuse = vec3.fromValues(1, 1, 1);
        }
        const specular = vec3.fromValues(shininess, shininess, shininess);
        const appearanceShininess = Math.max(1, Math.fround(shininess * 128));
        if (!TransformGroup3D.areTransformationsEqual(appearance.getAmbientColor(), ambient)) {
            appearance.setAmbientColor(ambient);
        }
        if (!TransformGroup3D.areTransformationsEqual(appearance.getDiffuseColor(), diffuse)) {
            appearance.setDiffuseColor(diffuse);
        }
        if (!TransformGroup3D.areTransformationsEqual(appearance.getSpecularColor(), specular)) {
            appearance.setSpecularColor(specular);
        }
        if (appearance.getShininess() !== appearanceShininess) {
            appearance.setShininess(appearanceShininess);
        }
    }

    /**
     * Updates the texture transformation of an appearance, scaled if required.
     * The matrix is computed in double precision as Java 3D's <code>Transform3D</code> does, from the float values of the texture.
     */
    public updateTextureTransform(appearance: Appearance3D, texture: HomeTexture, scaled: boolean = false): void {
        let textureWidth = texture.getWidth();
        let textureHeight = texture.getHeight();
        if (textureWidth === -1 || textureHeight === -1) {
            // Set a default value of 1m for textures with width and height equal to -1
            // (this may happen for textures retrieved from 3D models)
            textureWidth = 100;
            textureHeight = 100;
        }
        const textureXOffset = texture.getXOffset();
        const textureYOffset = texture.getYOffset();
        const textureScale = Math.fround(1 / texture.getScale());
        const rotation = DoubleMatrix.rotationZ(texture.getAngle());
        let translation: DoubleMatrix.Matrix;
        let transform: DoubleMatrix.Matrix;
        // Change scale if required
        if (scaled) {
            translation = DoubleMatrix.translation(Math.fround(Math.fround(-textureXOffset / textureScale) * textureWidth),
                Math.fround(Math.fround(-textureYOffset / textureScale) * textureHeight), 0);
            transform = DoubleMatrix.scaling(Math.fround(textureScale / textureWidth), Math.fround(textureScale / textureHeight), textureScale);
        } else {
            translation = DoubleMatrix.translation(Math.fround(-textureXOffset / textureScale), Math.fround(-textureYOffset / textureScale), 0);
            transform = DoubleMatrix.scaling(textureScale, textureScale, textureScale);
        }
        appearance.setTextureTransform(Object3DBranch.textureMatrix(DoubleMatrix.multiply(transform, DoubleMatrix.multiply(rotation, translation))));
    }

    /**
     * Updates the texture transformation of an appearance to fit the surface matching <code>areaPoints</code>.
     */
    public updateTextureTransformFittingArea(appearance: Appearance3D, texture: HomeTexture, areaPoints: number[][], invertY: boolean): void {
        let minX = Number.POSITIVE_INFINITY;
        let minY = Number.POSITIVE_INFINITY;
        let maxX = Number.NEGATIVE_INFINITY;
        let maxY = Number.NEGATIVE_INFINITY;
        for (const point of areaPoints) {
            minX = Math.min(minX, point[0]);
            minY = Math.min(minY, point[1]);
            maxX = Math.max(maxX, point[0]);
            maxY = Math.max(maxY, point[1]);
        }
        if (Math.fround(maxX - minX) <= 0 || Math.fround(maxY - minY) <= 0) {
            this.updateTextureTransform(appearance, texture, true);
            return;
        }

        const translation = DoubleMatrix.translation(Math.fround(-minX), invertY ? minY : Math.fround(-minY), 0);
        const transform = DoubleMatrix.scaling(Math.fround(1 / Math.fround(maxX - minX)), Math.fround(1 / Math.fround(maxY - minY)), 1);
        appearance.setTextureTransform(Object3DBranch.textureMatrix(DoubleMatrix.multiply(transform, translation)));
    }

    /**
     * Returns the 3x3 matrix, in the float precision of the page's matrices, that applies to texture coordinates what the 4x4 <code>matrix</code> does to a point
     * of the plane z = 0.
     */
    private static textureMatrix(matrix: DoubleMatrix.Matrix): Float32Array {
        const result = mat3.create();
        result.set([matrix[0], matrix[1], 0, matrix[4], matrix[5], 0, matrix[12], matrix[13], 1]);
        return result;
    }

    /**
     * Returns an appearance for selection shapes.
     */
    protected getSelectionAppearance(): Appearance3D {
        const selectionAppearance = new Appearance3D();
        selectionAppearance.setCullFace(Appearance3D.CULL_NONE);
        selectionAppearance.setIllumination(0);
        selectionAppearance.setDiffuseColor(vec3.fromValues(0, 0, 0.7102));
        return selectionAppearance;
    }

    private static insertAll(points: number[][], index: number, inserted: number[][]): void {
        for (let i = 0; i < inserted.length; i++) {
            points.splice(index + i, 0, inserted[i]);
        }
    }

    /**
     * Returns the list of polygons points matching the given <code>area</code>.
     */
    protected getAreaPoints(area: Area, flatness: number, reversed: boolean): number[][][];

    /**
     * Returns the list of polygons points matching the given <code>area</code> with detailed information in <code>areaPoints</code> and <code>areaHoles</code>
     * when they are not <code>null</code>.
     */
    protected getAreaPoints(area: Area, areaPoints: number[][][] | null, areaHoles: number[][][] | null, flatness: number, reversed: boolean): number[][][];

    protected getAreaPoints(area: Area, first: number | number[][][] | null, second: boolean | number[][][] | null, third: number = 0, fourth: boolean = false): number[][][] {
        const areaPoints = typeof first === "number" ? null : first;
        const areaHoles = typeof second === "boolean" ? null : second;
        const flatness = typeof first === "number" ? first : third;
        const reversed = typeof second === "boolean" ? second : fourth;
        const areaPointsLists: number[][][] = [];
        const areaHolesLists: number[][][] = [];
        let currentPathPoints: number[][] = [];
        let previousPoint: number[] = [];
        const coordinates = new Float32Array(2);
        for (const it = area.getPathIterator(null, flatness); !it.isDone(); it.next()) {
            const segment = it.currentSegment(coordinates);
            // The points are floats, as the float [] of the Java class
            const point = [coordinates[0], coordinates[1]];
            if (segment === PathIterator.SEG_MOVETO) {
                currentPathPoints = [point];
                previousPoint = point;
            } else if (segment === PathIterator.SEG_LINETO) {
                if (point[0] !== previousPoint[0] || point[1] !== previousPoint[1]) {
                    currentPathPoints.push(point);
                }
                previousPoint = point;
            } else if (segment === PathIterator.SEG_CLOSE) {
                const firstPoint = currentPathPoints[0];
                if (firstPoint[0] === previousPoint[0] && firstPoint[1] === previousPoint[1]) {
                    currentPathPoints.pop();
                }
                if (currentPathPoints.length > 2) {
                    const subRoom = new Room(currentPathPoints);
                    if (subRoom.getArea() > 0) {
                        const pathPointsClockwise = subRoom.isClockwise();
                        if (pathPointsClockwise) {
                            // Keep holes points to remove them from the area once all points are retrieved
                            areaHolesLists.push(currentPathPoints);
                        } else {
                            areaPointsLists.push(currentPathPoints);
                        }
                        if (areaPoints != null || areaHoles != null) {
                            // Store path points in returned lists, as a copy (Java's toArray): joining the holes below changes currentPathPoints
                            const areaPartPoints = currentPathPoints.slice(0);
                            if (pathPointsClockwise !== reversed) {
                                areaPartPoints.reverse();
                            }
                            if (pathPointsClockwise) {
                                if (areaHoles != null) {
                                    areaHoles.push(areaPartPoints);
                                }
                            } else if (areaPoints != null) {
                                areaPoints.push(areaPartPoints);
                            }
                        }
                    }
                }
            }
        }

        const areaPointsWithoutHoles: number[][][] = [];
        if (areaHolesLists.length === 0 && areaPoints != null) {
            for (const points of areaPoints) {
                areaPointsWithoutHoles.push(points);
            }
        } else {
            // Sort areas from larger areas to smaller ones included in larger ones
            let sortedAreaPoints: number[][][];
            const subAreas = new Map<number[][], Area>();
            if (areaPointsLists.length > 1) {
                sortedAreaPoints = [];
                for (let i = 0; areaPointsLists.length !== 0; ) {
                    const testedArea = areaPointsLists[i];
                    let j = 0;
                    for ( ; j < areaPointsLists.length; j++) {
                        if (i !== j) {
                            const testedAreaPoints = areaPointsLists[j];
                            let subArea = subAreas.get(testedAreaPoints);
                            if (subArea === undefined) {
                                subArea = new Area(this.getShape(testedAreaPoints.slice(0)));
                                // Store computed area for future reuse
                                subAreas.set(testedAreaPoints, subArea);
                            }
                            if (subArea.contains(testedArea[0][0], testedArea[0][1])) {
                                break;
                            }
                        }
                    }
                    if (j === areaPointsLists.length) {
                        areaPointsLists.splice(i, 1);
                        sortedAreaPoints.push(testedArea);
                        i = 0;
                    } else {
                        i++;
                    }
                }
            } else {
                sortedAreaPoints = areaPointsLists;
            }
            for (let i = sortedAreaPoints.length - 1; i >= 0; i--) {
                const enclosingAreaPartPoints = sortedAreaPoints[i];
                let subArea = subAreas.get(enclosingAreaPartPoints);
                if (subArea === undefined) {
                    subArea = new Area(this.getShape(enclosingAreaPartPoints.slice(0)));
                    // No need to store computed area because it won't be reused
                }
                const holesInArea: number[][][] = [];
                // Search the holes contained in the current area part
                for (const holePoints of areaHolesLists) {
                    if (subArea.contains(holePoints[0][0], holePoints[0][1])) {
                        holesInArea.push(holePoints);
                    }
                }

                let lastEnclosingAreaPointJoiningHoles: number[] | null = null;
                while (holesInArea.length !== 0) {
                    // Search the closest points in the enclosing area and the holes
                    let minDistance = 3.4028234663852886E38;
                    let closestHolePointsIndex = 0;
                    let closestPointIndex = 0;
                    let areaClosestPointIndex = 0;
                    for (let j = 0; j < holesInArea.length && minDistance > 0; j++) {
                        const holePoints = holesInArea[j];
                        for (let k = 0; k < holePoints.length && minDistance > 0; k++) {
                            for (let l = 0; l < enclosingAreaPartPoints.length && minDistance > 0; l++) {
                                const enclosingAreaPartPoint = enclosingAreaPartPoints[l];
                                const distance = Math.fround(Point2D.distanceSq(holePoints[k][0], holePoints[k][1],
                                    enclosingAreaPartPoint[0], enclosingAreaPartPoint[1]));
                                if (distance < minDistance
                                    && lastEnclosingAreaPointJoiningHoles !== enclosingAreaPartPoint) {
                                    minDistance = distance;
                                    closestHolePointsIndex = j;
                                    closestPointIndex = k;
                                    areaClosestPointIndex = l;
                                }
                            }
                        }
                    }
                    // Combine the areas at their closest points
                    const closestHolePoints = holesInArea[closestHolePointsIndex];
                    if (minDistance !== 0) {
                        // Store the point joining enclosing area to the current hole to avoid reusing it for next hole
                        lastEnclosingAreaPointJoiningHoles = enclosingAreaPartPoints[areaClosestPointIndex];
                        enclosingAreaPartPoints.splice(areaClosestPointIndex, 0, lastEnclosingAreaPointJoiningHoles);
                        enclosingAreaPartPoints.splice(++areaClosestPointIndex, 0, closestHolePoints[closestPointIndex]);
                    }
                    const lastPartPoints = closestHolePoints.slice(closestPointIndex);
                    Object3DBranch.insertAll(enclosingAreaPartPoints, areaClosestPointIndex, lastPartPoints);
                    Object3DBranch.insertAll(enclosingAreaPartPoints, areaClosestPointIndex + lastPartPoints.length, closestHolePoints.slice(0, closestPointIndex));

                    holesInArea.splice(closestHolePointsIndex, 1);
                    areaHolesLists.splice(areaHolesLists.indexOf(closestHolePoints), 1);
                }
            }

            for (const pathPoints of sortedAreaPoints) {
                if (reversed) {
                    pathPoints.reverse();
                }
                areaPointsWithoutHoles.push(pathPoints.slice(0));
            }
        }

        return areaPointsWithoutHoles;
    }

    /**
     * Returns <code>true</code> if the given arrays contain the same values.
     */
    public static areModelRotationsEqual(rotation1: number[][] | null, rotation2: number[][] | null): boolean {
        if (rotation1 === rotation2) {
            return true;
        } else if (rotation1 == null || rotation2 == null) {
            return false;
        } else {
            for (let i = 0; i < rotation1.length; i++) {
                for (let j = 0; j < rotation2.length; j++) {
                    if (rotation1[i][j] !== rotation2[i][j]) {
                        return false;
                    }
                }
            }
            return true;
        }
    }
}
