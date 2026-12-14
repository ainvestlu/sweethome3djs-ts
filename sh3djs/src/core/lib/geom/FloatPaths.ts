/*
 * Converted from Sweet Home 3D JS 7.5.2's core.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * core.js
 *
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * Copyright (c) 1997, 2013, Oracle and/or its affiliates. All rights reserved.
 * DO NOT ALTER OR REMOVE COPYRIGHT NOTICES OR THIS FILE HEADER.
 *
 * This code is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License version 2 only, as
 * published by the Free Software Foundation.  Oracle designates this
 * particular file as subject to the "Classpath" exception as provided
 * by Oracle in the LICENSE file that accompanied OpenJDK 8 source code.
 *
 * This code is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
 * FITNESS FOR A PARTICULAR PURPOSE.  See the GNU General Public License
 * version 2 for more details (a copy is included in the LICENSE file that
 * accompanied this code).
 *
 * You should have received a copy of the GNU General Public License version
 * 2 along with this work; if not, write to the Free Software Foundation,
 * Inc., 51 Franklin St, Fifth Floor, Boston, MA 02110-1301 USA.
 */
/**
 * The paths Java builds by appending a <code>Rectangle2D.Float</code> or an <code>Ellipse2D.Float</code> through its path iterator,
 * transformed or not, to a <code>GeneralPath</code>: java.awt.geom's <code>RectIterator</code> and <code>EllipseIterator</code> compute
 * each point of their segments as a float (<code>currentSegment(float[])</code>: the corner plus the size, in floats, for a rectangle;
 * <code>(float)(x + ctrl * w)</code> for an ellipse's curves) before the transform, the transform's result is a float again, and the
 * <code>GeneralPath</code>, a <code>Path2D.Float</code>, stores floats. The page's old geom.js (deleted at the switch) did all three in doubles; our
 * <code>GeomPath2D.Float</code> now does them as Java does, and this namespace reproduces the same for the page's code. Each returns a
 * <code>GeneralPath</code> holding Java's float points, an empty one for a negative width or height (the
 * iterators are done at once then: <code>w &lt; 0 || h &lt; 0</code>). <code>spanningRectangle</code> returns the
 * <code>Rectangle2D.Float</code> itself that Java builds from two corners, its four fields floats as Java stores them.
 * <code>createTransformedShape</code> turns a path of float points as <code>Path2D.Float.createTransformedShape</code> does.
 * Adapted from java.awt.geom.RectIterator, java.awt.geom.EllipseIterator, java.awt.geom.Path2D.Float.append,
 * java.awt.geom.Rectangle2D.add, java.awt.geom.Rectangle2D.Float.setRect and java.awt.geom.Path2D.createTransformedShape (OpenJDK 21)
 */
namespace FloatPaths {
    const CONTROL = 0.5522847498307933;
    const PCV = 0.5 + CONTROL * 0.5;
    const NCV = 0.5 - CONTROL * 0.5;
    /**
     * The control points of the four cubic curves of <code>EllipseIterator</code>, as fractions of the width and the height, built from its
     * <code>CtrlVal</code> as OpenJDK 21's <code>pcv</code> and <code>ncv</code> are.
     */
    const ELLIPSE_CONTROL_POINTS: number[][] = [[1.0, PCV, PCV, 1.0, 0.5, 1.0], [NCV, 1.0, 0.0, PCV, 0.0, 0.5], [0.0, NCV, NCV, 0.0, 0.5, 0.0], [PCV, 0.0, 1.0, NCV, 1.0, 0.5]];

    /**
     * Returns the float points <code>coordinates</code> (x, y pairs, already floats) through <code>transform</code> (or as they are when it
     * is null), each rounded to a float, as <code>AffineTransform.transform(float[], int, float[], int, int)</code> gives them. The array is
     * changed in place and returned.
     */
    export function transformed(coordinates: number[], transform: AffineTransform | null): number[] {
        if (transform != null) {
            transform.transform(coordinates, 0, coordinates, 0, coordinates.length / 2);
        }
        for (let i = 0; i < coordinates.length; i++) {
            coordinates[i] = Math.fround(coordinates[i]);
        }
        return coordinates;
    }

    /**
     * Returns the path of <code>new Rectangle2D.Float(x, y, width, height)</code> appended through <code>getPathIterator(transform)</code>
     * to a new <code>GeneralPath</code>: a move to the corner, four lines (the last one back to the corner) and a close.
     */
    export function rectangle(x: number, y: number, width: number, height: number, transform: AffineTransform | null): GeneralPath {
        const w = Math.fround(width);
        const h = Math.fround(height);
        if (w < 0 || h < 0) {
            // RectIterator: index = 6, no segment
            return new GeneralPath();
        }
        const left = Math.fround(x);
        const top = Math.fround(y);
        const right = Math.fround(left + w);
        const bottom = Math.fround(top + h);
        const points = transformed([left, top, right, top, right, bottom, left, bottom, left, top], transform);
        const path = new GeneralPath();
        path.moveTo(points[0], points[1]);
        for (let i = 2; i < points.length; i += 2) {
            path.lineTo(points[i], points[i + 1]);
        }
        path.closePath();
        return path;
    }

    /**
     * Returns the rectangle Java builds from the corners (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>), each a
     * float, as <code>new Rectangle2D.Float(x0, y0, 0, 0)</code> then <code>add(x1, y1)</code>: <code>Rectangle2D.add</code> takes the
     * least and the greatest abscissa and ordinate and calls <code>setRect(x1, y1, x2 - x1, y2 - y1)</code>, and
     * <code>Rectangle2D.Float.setRect(double, double, double, double)</code> stores <code>(float)</code> of each value, so the width and
     * the height are rounded to floats and the far sides may differ from the corner given. The old geom.js's <code>setRect</code> stored the doubles.
     */
    export function spanningRectangle(x0: number, y0: number, x1: number, y1: number): Rectangle2D.Float {
        // Java's parameters are floats; Math.min and Math.max treat -0 and NaN as Java's do (getMaxX() of the empty rectangle is x0 + 0)
        const left = Math.fround(x0);
        const top = Math.fround(y0);
        const right = Math.fround(x1);
        const bottom = Math.fround(y1);
        const minX = Math.min(left, right);
        const minY = Math.min(top, bottom);
        const maxX = Math.max(left + 0, right);
        const maxY = Math.max(top + 0, bottom);
        return new Rectangle2D.Float(Math.fround(minX), Math.fround(minY), Math.fround(maxX - minX), Math.fround(maxY - minY));
    }

    /**
     * Returns the path of <code>new Ellipse2D.Float(x, y, width, height)</code> appended through <code>getPathIterator(transform)</code>
     * to a new <code>GeneralPath</code>: a move to its right end, four cubic curves and a close.
     */
    export function ellipse(x: number, y: number, width: number, height: number, transform: AffineTransform | null): GeneralPath {
        const w = Math.fround(width);
        const h = Math.fround(height);
        if (w < 0 || h < 0) {
            // EllipseIterator: index = 6, no segment
            return new GeneralPath();
        }
        const left = Math.fround(x);
        const top = Math.fround(y);
        const curvePoints = (fractions: number[]): number[] => {
            const coordinates: number[] = [];
            for (let i = 0; i < fractions.length; i += 2) {
                coordinates.push(Math.fround(left + fractions[i] * w), Math.fround(top + fractions[i + 1] * h));
            }
            return transformed(coordinates, transform);
        };
        const path = new GeneralPath();
        const start = curvePoints([ELLIPSE_CONTROL_POINTS[3][4], ELLIPSE_CONTROL_POINTS[3][5]]);
        path.moveTo(start[0], start[1]);
        for (let i = 0; i < ELLIPSE_CONTROL_POINTS.length; i++) {
            const points = curvePoints(ELLIPSE_CONTROL_POINTS[i]);
            path.curveTo(points[0], points[1], points[2], points[3], points[4], points[5]);
        }
        path.closePath();
        return path;
    }

    /**
     * Returns <code>path.createTransformedShape(transform)</code> of a <code>GeneralPath</code> whose points are floats, as Java's
     * <code>Path2D.Float</code> gives it: a new path of the same winding rule and segments, each point through <code>transform</code> (or as
     * it is when it is null) rounded to a float, as <code>AffineTransform.transform(float[], int, float[], int, int)</code> stores it.
     * The old geom.js's own <code>createTransformedShape</code> kept the doubles. <code>path</code> is unchanged.
     * Adapted from java.awt.geom.Path2D.createTransformedShape and Path2D.Float.transform (OpenJDK 21)
     */
    export function createTransformedShape(path: GeneralPath, transform: AffineTransform | null): GeneralPath {
        const result = new GeneralPath(path.getWindingRule());
        const coordinates = [0, 0, 0, 0, 0, 0];
        for (const it = path.getPathIterator(null); !it.isDone(); it.next()) {
            const type = it.currentSegment(coordinates);
            // the point count of each segment type: SEG_MOVETO, SEG_LINETO, SEG_QUADTO, SEG_CUBICTO, SEG_CLOSE
            const points = transformed(coordinates.slice(0, 2 * [1, 1, 2, 3, 0][type]), transform);
            if (type === PathIterator.SEG_MOVETO) {
                result.moveTo(points[0], points[1]);
            } else if (type === PathIterator.SEG_LINETO) {
                result.lineTo(points[0], points[1]);
            } else if (type === PathIterator.SEG_QUADTO) {
                result.quadTo(points[0], points[1], points[2], points[3]);
            } else if (type === PathIterator.SEG_CUBICTO) {
                result.curveTo(points[0], points[1], points[2], points[3], points[4], points[5]);
            } else {
                result.closePath();
            }
        }
        return result;
    }
}
