/*
 * Converted from Sweet Home 3D JS 7.5.2's Polyline3D.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * Polyline3D.js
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
 * Root of a polyline branch.
 * @author Emmanuel Puybaret
 */
class Polyline3D extends Object3DBranch {
    /** The arrow of the polyline ends, pointing to the right. */
    private static readonly ARROW: GeneralPath = Polyline3D.createArrow();

    /**
     * Creates the 3D object matching the given <code>polyline</code>.
     */
    public constructor(polyline: Polyline, home: Home, preferences: UserPreferences | null, waitModelAndTextureLoadingEnd: boolean) {
        super(polyline, home, preferences);

        this.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);

        this.update();
    }

    private static createArrow(): GeneralPath {
        const arrow = new GeneralPath();
        arrow.moveTo(-5, -2);
        arrow.lineTo(0, 0);
        arrow.lineTo(-5, 2);
        return arrow;
    }

    /**
     * Updates this branch from the polyline.
     */
    public update(): void {
        const polyline = this.getUserData() as Polyline;
        const level = polyline.getLevel();
        if (polyline.isVisibleIn3D() && (level == null || level.isViewableAndVisible())) {
            const stroke = ShapeTools.getStroke(polyline.getThickness(), polyline.getCapStyle(), polyline.getJoinStyle(),
                polyline.getDashStyle() !== Polyline.DashStyle.SOLID ? polyline.getDashPattern() : null, // null renders better closed shapes with a solid style
                polyline.getDashOffset());
            const polylineShape = ShapeTools.getPolylineShape(polyline.getPoints(),
                polyline.getJoinStyle() === Polyline.JoinStyle.CURVED, polyline.isClosedPath());

            // Search angle at start and at end
            let firstPoint: Float32Array | null = null;
            let secondPoint: Float32Array | null = null;
            let beforeLastPoint: Float32Array | null = null;
            let lastPoint: Float32Array | null = null;
            for (const it = polylineShape.getPathIterator(null, 0.5); !it.isDone(); it.next()) {
                const pathPoint = new Float32Array(2);
                if (it.currentSegment(pathPoint) !== PathIterator.SEG_CLOSE) {
                    if (firstPoint == null) {
                        firstPoint = pathPoint;
                    } else if (secondPoint == null) {
                        secondPoint = pathPoint;
                    }
                    beforeLastPoint = lastPoint;
                    lastPoint = pathPoint;
                }
            }
            if (firstPoint == null || secondPoint == null || beforeLastPoint == null || lastPoint == null) {
                throw new RangeError("A polyline shape has at least two points");
            }
            const angleAtStart = Math.fround(Math.atan2(Math.fround(firstPoint[1] - secondPoint[1]), Math.fround(firstPoint[0] - secondPoint[0])));
            const angleAtEnd = Math.fround(Math.atan2(Math.fround(lastPoint[1] - beforeLastPoint[1]), Math.fround(lastPoint[0] - beforeLastPoint[0])));
            const arrowDelta = polyline.getCapStyle() !== Polyline.CapStyle.BUTT
                ? Math.fround(polyline.getThickness() / 2)
                : 0;
            const polylineShapes = [this.getArrowShape(firstPoint, angleAtStart, polyline.getStartArrowStyle(), polyline.getThickness(), arrowDelta),
                                    this.getArrowShape(lastPoint, angleAtEnd, polyline.getEndArrowStyle(), polyline.getThickness(), arrowDelta),
                                    stroke.createStrokedShape(polylineShape)];
            const polylineArea = new Area();
            for (const shape of polylineShapes) {
                if (shape != null) {
                    polylineArea.add(new Area(shape));
                }
            }
            const polylinePoints = this.getAreaPoints(polylineArea, 0.5, false);
            let pointsCount = 0;
            for (const points of polylinePoints) {
                pointsCount += points.length;
            }
            const vertices: Float32Array[] = new Array(pointsCount);
            const stripCounts: number[] = new Array(polylinePoints.length);
            const selectionIndices: number[] = [];
            for (let i = 0, j = 0; i < polylinePoints.length; i++) {
                const points = polylinePoints[i];
                const initialIndex = j;
                for (let l = 0; l < points.length; l++) {
                    selectionIndices.push(j);
                    if (l > 0) {
                        selectionIndices.push(j);
                    }
                    vertices[j++] = vec3.fromValues(points[l][0], 0, points[l][1]);
                }
                selectionIndices.push(initialIndex);
                stripCounts[i] = points.length;
            }

            const geometryInfo = new GeometryInfo3D(GeometryInfo3D.POLYGON_ARRAY);
            geometryInfo.setCoordinates(vertices);
            const normal = vec3.fromValues(0, 1, 0);
            geometryInfo.setNormals(vertices.map(() => normal));
            geometryInfo.setStripCounts(stripCounts);
            const geometry = geometryInfo.getIndexedGeometryArray();

            const selectionGeometry = new IndexedLineArray3D(vertices, selectionIndices);

            let transformGroup: TransformGroup3D;
            let selectionAppearance: Appearance3D;
            if (this.getChildren().length === 0) {
                const group = new BranchGroup3D();
                transformGroup = new TransformGroup3D();
                // Allow the change of the transformation that sets polyline position and orientation
                transformGroup.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
                group.addChild(transformGroup);

                const appearance = new Appearance3D();
                this.updateAppearanceMaterial(appearance, Object3DBranch.DEFAULT_COLOR, Object3DBranch.DEFAULT_AMBIENT_COLOR, 0);
                appearance.setCullFace(Appearance3D.CULL_NONE);
                const shape = new Shape3D(geometry, appearance);
                shape.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
                transformGroup.addChild(shape);
                this.addChild(group);

                selectionAppearance = this.getSelectionAppearance();
                const selectionLinesShape = new Shape3D(selectionGeometry, selectionAppearance);
                selectionLinesShape.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
                selectionLinesShape.setPickable(false);
                transformGroup.addChild(selectionLinesShape);
            } else {
                transformGroup = (this.getChild(0) as Group3D).getChild(0) as TransformGroup3D;
                (transformGroup.getChild(0) as Shape3D).setGeometry(geometry, 0);

                const selectionLinesShape = transformGroup.getChild(1) as Shape3D;
                selectionLinesShape.setGeometry(selectionGeometry, 0);
                selectionAppearance = selectionLinesShape.getAppearance() as Appearance3D;
            }

            // Apply elevation
            const transform = mat4.create();
            mat4.fromTranslation(transform, vec3.fromValues(0,
                Math.fround(polyline.getGroundElevation() + (polyline.getElevation() < Math.fround(0.05) ? Math.fround(0.05) : 0)), 0));
            transformGroup.setTransform(transform);
            const shapeAppearance = (transformGroup.getChild(0) as Shape3D).getAppearance() as Appearance3D;
            this.updateAppearanceMaterial(shapeAppearance, polyline.getColor(), polyline.getColor(), 0);

            const userPreferences = this.getUserPreferences();
            const home = this.getHome();
            selectionAppearance.setVisible(userPreferences != null
                && userPreferences.isEditingIn3DViewEnabled()
                && home != null
                && home.isItemSelected(polyline));
        } else {
            this.removeAllChildren();
        }
    }

    /**
     * Returns the shape of polyline arrow at the given point and orientation.
     */
    private getArrowShape(point: Float32Array, angle: number, arrowStyle: Polyline.ArrowStyle | null, thickness: number, arrowDelta: number): Shape | null {
        if (arrowStyle != null && arrowStyle !== Polyline.ArrowStyle.NONE) {
            const transform = AffineTransform.getTranslateInstance(point[0], point[1]);
            transform.rotate(angle);
            transform.translate(arrowDelta, 0);
            const scale = Math.pow(thickness, Math.fround(0.66)) * 2;
            transform.scale(scale, scale);
            const arrowPath = new GeneralPath();
            switch (arrowStyle) {
                case Polyline.ArrowStyle.DISC:
                    arrowPath.append(new Ellipse2D.Float(-3.5, -2, 4, 4), false);
                    break;
                case Polyline.ArrowStyle.OPEN: {
                    const arrowStroke = new BasicStroke(Math.fround(thickness / scale / 0.9), BasicStroke.CAP_BUTT, BasicStroke.JOIN_MITER);
                    arrowPath.append(arrowStroke.createStrokedShape(Polyline3D.ARROW).getPathIterator(AffineTransform.getScaleInstance(0.9, 0.9), 0), false);
                    break;
                }
                default: {
                    // Polyline.ArrowStyle.DELTA
                    const deltaPath = new GeneralPath(Polyline3D.ARROW);
                    deltaPath.closePath();
                    arrowPath.append(deltaPath.getPathIterator(AffineTransform.getTranslateInstance(Math.fround(1.65), 0), 0), false);
                }
            }
            return arrowPath.createTransformedShape(transform);
        }
        return null;
    }
}
