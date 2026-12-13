/*
 * Converted from Sweet Home 3D JS 7.5.2's ShapeTools.js on 2026-12-13, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * ShapeTools.js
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
 * Gathers some useful tools for shapes.
 * @author Emmanuel Puybaret
 */
namespace ShapeTools {
    /** The shapes of the SVG paths already parsed, by path (ShapeTools.java:44 keeps them in a weak map; ruling P1-T1-3). */
    const parsedShapes = new Map<string, java.awt.Shape>();

    /**
     * Returns the line stroke matching the given line styles.
     * @param dashPattern the lengths of the dashes and the gaps in thicknesses, or null for a solid line
     */
    export function getStroke(thickness: number, capStyle: Polyline.CapStyle | null, joinStyle: Polyline.JoinStyle | null,
                            dashPattern: number[] | null, dashOffset: number): java.awt.BasicStroke {
        let strokeCapStyle: number;
        switch (capStyle) {
            case Polyline.CapStyle.ROUND:
                strokeCapStyle = java.awt.BasicStroke.CAP_ROUND;
                break;
            case Polyline.CapStyle.SQUARE:
                strokeCapStyle = java.awt.BasicStroke.CAP_SQUARE;
                break;
            default:
                strokeCapStyle = java.awt.BasicStroke.CAP_BUTT;
                break;
        }

        let strokeJoinStyle: number;
        switch (joinStyle) {
            case Polyline.JoinStyle.ROUND:
            case Polyline.JoinStyle.CURVED:
                strokeJoinStyle = java.awt.BasicStroke.JOIN_ROUND;
                break;
            case Polyline.JoinStyle.BEVEL:
                strokeJoinStyle = java.awt.BasicStroke.JOIN_BEVEL;
                break;
            default:
                strokeJoinStyle = java.awt.BasicStroke.JOIN_MITER;
                break;
        }

        let dashPhase = 0;
        let strokeDashPattern: number[] | null = null;
        if (dashPattern != null) {
            strokeDashPattern = dashPattern.slice(0);
            for (let i = 0; i < strokeDashPattern.length; i++) {
                strokeDashPattern[i] = Math.fround(strokeDashPattern[i] * thickness);
                dashPhase = Math.fround(dashPhase + strokeDashPattern[i]);
            }
            dashPhase = Math.fround(dashPhase * dashOffset);
        }
        return new java.awt.BasicStroke(thickness, strokeCapStyle, strokeJoinStyle, 10, strokeDashPattern, dashPhase);
    }

    /**
     * Returns the shape of a polyline.
     */
    export function getPolylineShape(points: number[][], curved: boolean, closedPath: boolean): java.awt.Shape {
        if (curved) {
            const polylineShape = new java.awt.geom.GeneralPath();
            for (let i = 0, n = closedPath ? points.length : points.length - 1; i < n; i++) {
                const curve2D = new java.awt.geom.CubicCurve2D.Float();
                const previousPoint = points[i === 0 ? points.length - 1 : i - 1];
                const point = points[i];
                const nextPoint = points[i === points.length - 1 ? 0 : i + 1];
                const vectorToBisectorPoint = [Math.fround(nextPoint[0] - previousPoint[0]), Math.fround(nextPoint[1] - previousPoint[1])];
                const nextNextPoint = points[(i + 2) % points.length];
                const vectorToBisectorNextPoint = [Math.fround(point[0] - nextNextPoint[0]), Math.fround(point[1] - nextNextPoint[1])];
                curve2D.setCurve(point[0], point[1],
                    Math.fround(point[0] + (i !== 0 || closedPath ? Math.fround(vectorToBisectorPoint[0] / 3.625) : 0)),
                    Math.fround(point[1] + (i !== 0 || closedPath ? Math.fround(vectorToBisectorPoint[1] / 3.625) : 0)),
                    Math.fround(nextPoint[0] + (i !== points.length - 2 || closedPath ? Math.fround(vectorToBisectorNextPoint[0] / 3.625) : 0)),
                    Math.fround(nextPoint[1] + (i !== points.length - 2 || closedPath ? Math.fround(vectorToBisectorNextPoint[1] / 3.625) : 0)),
                    nextPoint[0], nextPoint[1]);
                polylineShape.append(curve2D, true);
            }
            return polylineShape;
        } else {
            return getShape(points, closedPath, null);
        }
    }

    /**
     * Returns the shape matching the coordinates in <code>points</code> array.
     */
    export function getShape(points: number[][], closedPath?: boolean, transform?: java.awt.geom.AffineTransform | null): java.awt.geom.GeneralPath;
    /**
     * Returns the shape matching the given <a href="http://www.w3.org/TR/SVG/paths.html">SVG path shape</a>: the default square when
     * the path is incorrect (Java's ShapeTools lets an exception of Batik other than a parse error out: ruling P1-T1-2).
     */
    export function getShape(svgPathShape: string): java.awt.Shape;
    export function getShape(points: number[][] | string, closedPath?: boolean, transform?: java.awt.geom.AffineTransform | null): java.awt.Shape {
        if (typeof points === "string") {
            let shape2D = parsedShapes.get(points);
            if (shape2D === undefined) {
                shape2D = new java.awt.geom.Rectangle2D.Float(0, 0, 1, 1);
                try {
                    shape2D = SvgPathParser.parse(points);
                } catch (ex) {
                    // Keep the default value if the path is incorrect
                }
                parsedShapes.set(points, shape2D);
            }
            return shape2D;
        }
        const path = new java.awt.geom.GeneralPath();
        path.moveTo(Math.fround(points[0][0]), Math.fround(points[0][1]));
        for (let i = 1; i < points.length; i++) {
            path.lineTo(Math.fround(points[i][0]), Math.fround(points[i][1]));
        }
        if (closedPath === true) {
            path.closePath();
        }
        if (transform != null) {
            path.transform(transform);
        }
        return path;
    }
}
