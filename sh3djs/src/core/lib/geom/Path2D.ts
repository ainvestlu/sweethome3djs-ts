/*
 * Copyright (c) 2006, 2021, Oracle and/or its affiliates. All rights reserved.
 * DO NOT ALTER OR REMOVE COPYRIGHT NOTICES OR THIS FILE HEADER.
 *
 * This code is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License version 2 only, as
 * published by the Free Software Foundation.  Oracle designates this
 * particular file as subject to the "Classpath" exception as provided
 * by Oracle in the LICENSE file that accompanied this code.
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
 *
 * Please contact Oracle, 500 Oracle Parkway, Redwood Shores, CA 94065 USA
 * or visit www.oracle.com if you need additional information or have any
 * questions.
 */
// java.awt.geom.Path2D: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * A path made of lines and curves, stored as the types of its segments and their coordinates. The single-precision form <code>Path2D.Float</code> (and its subclass <code>GeneralPath</code>) and the double-precision <code>Path2D.Double</code>, which the stroker gives back as OpenJDK 21's DMarlinRenderingEngine does. The coordinates are held in a
 * <code>Float32Array</code>, so that a store rounds to a float as Java's float cast does; the capacities Java passes to its constructors only
 * size that array, and its growth policy is not ported (it cannot be seen). The fields Java leaves to its package are public here, for the
 * iterators.
 */
namespace java.awt.geom {
    export abstract class Path2D implements java.awt.Shape {
        public static readonly __class: string = "java.awt.geom.Path2D";

        public static readonly __interfaces: string[] = ["java.awt.Shape", "java.lang.Cloneable"];

        /** An even-odd winding rule for determining the interior of a path. */
        public static readonly WIND_EVEN_ODD: number = PathIterator.WIND_EVEN_ODD;

        /** A non-zero winding rule for determining the interior of a path. */
        public static readonly WIND_NON_ZERO: number = PathIterator.WIND_NON_ZERO;

        /** The number of coordinates each segment type holds: a move to, a line to, a quadratic, a cubic and a close. */
        public static readonly CURVE_COORDS: number[] = [2, 2, 4, 6, 0];

        /** The initial capacity, in segments, of a path. */
        public static readonly INIT_SIZE: number = 20;

        /** The segment types (SEG_MOVETO to SEG_CLOSE) of the first <code>numTypes</code> entries. Package-private in Java. */
        public pointTypes: number[] = [];

        /** The number of segments. Package-private in Java. */
        public numTypes: number = 0;

        /** The number of coordinates the segments use. Package-private in Java. */
        public numCoords: number = 0;

        /** The winding rule. Package-private in Java. */
        public windingRule: number = Path2D.WIND_NON_ZERO;

        /** Makes room for a segment of <code>newCoords</code> coordinates; a segment other than a move to needs a move to before it. */
        protected abstract needRoom(needMove: boolean, newCoords: number): void;

        /** Returns the point whose coordinates start at <code>coordindex</code>. */
        protected abstract getPoint(coordindex: number): Point2D;

        /** Returns the number of times a ray from the point to the right crosses the path, the sign telling its direction. */
        protected abstract pointCrossings(px: number, py: number): number;

        /** Returns the crossings of the path with the rectangle, or <code>sun.awt.geom.Curve.RECT_INTERSECTS</code> when the path enters it. */
        protected abstract rectCrossings(rxmin: number, rymin: number, rxmax: number, rymax: number): number;

        /** Returns the iterator over the segments of this path, transformed by <code>at</code> when it is not null. */
        protected abstract createIterator(at: AffineTransform | null): PathIterator;

        /** Adds a point to the path by moving to the point (x, y). */
        public abstract moveTo(x: number, y: number): void;

        /** Adds a point to the path by drawing a straight line from the current point to the point (x, y). */
        public abstract lineTo(x: number, y: number): void;

        /** Adds a curved segment, defined by two new points, to the path by drawing a quadratic curve. */
        public abstract quadTo(x1: number, y1: number, x2: number, y2: number): void;

        /** Adds a curved segment, defined by three new points, to the path by drawing a Bézier curve. */
        public abstract curveTo(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void;

        /** Appends the geometry of a shape, or of an iterator, to the path, joining its first move to the current point when <code>connect</code> is true. */
        public abstract append(s: Shape | PathIterator, connect: boolean): void;

        /** Transforms the geometry of this path using the specified transform. */
        public abstract transform(at: AffineTransform): void;

        /** Returns a copy of this path, of the same class. */
        public abstract clone(): Path2D;

        /** Closes the current subpath by drawing a straight line back to the coordinates of the last move to. */
        public closePath(): void {
            if (this.numTypes === 0 || this.pointTypes[this.numTypes - 1] !== PathIterator.SEG_CLOSE) {
                this.needRoom(true, 0);
                this.pointTypes[this.numTypes++] = PathIterator.SEG_CLOSE;
            }
        }

        /** Returns the fill style winding rule. */
        public getWindingRule(): number {
            return this.windingRule;
        }

        /** Sets the winding rule for this path to the specified value: <code>WIND_EVEN_ODD</code> or <code>WIND_NON_ZERO</code>. */
        public setWindingRule(rule: number): void {
            if (rule !== Path2D.WIND_EVEN_ODD && rule !== Path2D.WIND_NON_ZERO) {
                throw new IllegalArgumentException("winding rule must be WIND_EVEN_ODD or WIND_NON_ZERO");
            }
            this.windingRule = rule;
        }

        /** Returns the coordinates most recently added to the end of the path as a Point2D object, or null when the path has no segment. */
        public getCurrentPoint(): Point2D | null {
            let index = this.numCoords;
            if (this.numTypes < 1 || index < 1) {
                return null;
            }
            if (this.pointTypes[this.numTypes - 1] === PathIterator.SEG_CLOSE) {
                // the current point after a close is the last move to: walk back over the segments of the closed subpath
                for (let i = this.numTypes - 2; i > 0 && this.pointTypes[i] !== PathIterator.SEG_MOVETO; i--) {
                    index -= Path2D.CURVE_COORDS[this.pointTypes[i]];
                }
            }
            return this.getPoint(index - 2);
        }

        /** Resets the path to empty. The append position is set back to the beginning of the path and all coordinates and point types are forgotten. */
        public reset(): void {
            this.numTypes = this.numCoords = 0;
        }

        /** Returns a new Shape representing a transformed version of this path, or a copy of it when <code>at</code> is null. */
        public createTransformedShape(at: AffineTransform | null): Shape {
            const p2d = this.clone();
            if (at != null) {
                p2d.transform(at);
            }
            return p2d;
        }

        /**
         * Returns the bounding box of the path an iterator walks, tight around its curves: the segment ends, then the extrema of each curve between them
         * (OpenJDK 19 and later; OpenJDK 8 took the control points). Package-private in Java, which <code>CubicCurve2D</code> calls too. The first
         * segment of every iterator it is given is a move to.
         */
        public static getBounds2D(pi: PathIterator): Rectangle2D {
            if (pi.isDone()) {
                return new Rectangle2D.Double();
            }
            const coeff = [0, 0, 0, 0];
            const derivCoeff = [0, 0, 0];
            const coords = [0, 0, 0, 0, 0, 0];
            let lastX = 0.0;
            let lastY = 0.0;
            let endX = 0.0;
            let endY = 0.0;
            let startX = 0.0;
            let startY = 0.0;
            pi.currentSegment(coords);
            const bounds = [coords[0], coords[0], coords[1], coords[1]];
            for (; !pi.isDone(); pi.next()) {
                const type = pi.currentSegment(coords);
                switch (type) {
                case PathIterator.SEG_MOVETO:
                    startX = endX = coords[0];
                    startY = endY = coords[1];
                    break;
                case PathIterator.SEG_LINETO:
                    endX = coords[0];
                    endY = coords[1];
                    break;
                case PathIterator.SEG_QUADTO:
                    endX = coords[2];
                    endY = coords[3];
                    break;
                case PathIterator.SEG_CUBICTO:
                    endX = coords[4];
                    endY = coords[5];
                    break;
                case PathIterator.SEG_CLOSE:
                    endX = startX;
                    endY = startY;
                    break;
                }
                if (endX < bounds[0]) {
                    bounds[0] = endX;
                }
                if (endX > bounds[1]) {
                    bounds[1] = endX;
                }
                if (endY < bounds[2]) {
                    bounds[2] = endY;
                }
                if (endY > bounds[3]) {
                    bounds[3] = endY;
                }
                if (type === PathIterator.SEG_QUADTO) {
                    sun.awt.geom.Curve.accumulateExtremaBoundsForQuad(bounds, 0, lastX, coords[0], coords[2], coeff, derivCoeff);
                    sun.awt.geom.Curve.accumulateExtremaBoundsForQuad(bounds, 2, lastY, coords[1], coords[3], coeff, derivCoeff);
                } else if (type === PathIterator.SEG_CUBICTO) {
                    sun.awt.geom.Curve.accumulateExtremaBoundsForCubic(bounds, 0, lastX, coords[0], coords[2], coords[4], coeff, derivCoeff);
                    sun.awt.geom.Curve.accumulateExtremaBoundsForCubic(bounds, 2, lastY, coords[1], coords[3], coords[5], coeff, derivCoeff);
                }
                lastX = endX;
                lastY = endY;
            }
            return new Rectangle2D.Double(bounds[0], bounds[2], bounds[1] - bounds[0], bounds[3] - bounds[2]);
        }

        /** Returns the bounding box of this path. */
        public getBounds2D(): Rectangle2D {
            return Path2D.getBounds2D(this.getPathIterator(null));
        }

        /** Tells whether the point, given by its coordinates or as a point, or the rectangle, given by its coordinates or as a rectangle, is inside this path. */
        public contains(...args: [number, number] | [Point2D] | [number, number, number, number] | [Rectangle2D]): boolean {
            if (args.length === 2) {
                return this.containsPoint(args[0], args[1]);
            }
            if (args.length === 4) {
                return this.containsRectangle(args[0], args[1], args[2], args[3]);
            }
            const area = args[0];
            return area instanceof Point2D ? this.containsPoint(area.getX(), area.getY())
                : this.containsRectangle(area.getX(), area.getY(), area.getWidth(), area.getHeight());
        }

        private containsPoint(x: number, y: number): boolean {
            if (x * 0.0 + y * 0.0 === 0.0) {
                // N * 0.0 is 0.0 only for finite N
                if (this.numTypes < 2) {
                    return false;
                }
                const mask = this.windingRule === Path2D.WIND_NON_ZERO ? -1 : 1;
                return (this.pointCrossings(x, y) & mask) !== 0;
            } else {
                return false;
            }
        }

        private containsRectangle(x: number, y: number, w: number, h: number): boolean {
            if (isNaN(x + w) || isNaN(y + h)) {
                // fast-reject for NaN
                return false;
            }
            if (w <= 0 || h <= 0) {
                return false;
            }
            const mask = this.windingRule === Path2D.WIND_NON_ZERO ? -1 : 2;
            const crossings = this.rectCrossings(x, y, x + w, y + h);
            return crossings !== sun.awt.geom.Curve.RECT_INTERSECTS && (crossings & mask) !== 0;
        }

        /** Tells whether the interior of this path meets the interior of the rectangle, given by its coordinates or as a rectangle. */
        public intersects(...args: [number, number, number, number] | [Rectangle2D]): boolean {
            if (args.length === 4) {
                return this.intersectsRectangle(args[0], args[1], args[2], args[3]);
            }
            const rectangle = args[0];
            return this.intersectsRectangle(rectangle.getX(), rectangle.getY(), rectangle.getWidth(), rectangle.getHeight());
        }

        private intersectsRectangle(x: number, y: number, w: number, h: number): boolean {
            if (isNaN(x + w) || isNaN(y + h)) {
                // fast-reject for NaN
                return false;
            }
            if (w <= 0 || h <= 0) {
                return false;
            }
            const mask = this.windingRule === Path2D.WIND_NON_ZERO ? -1 : 2;
            const crossings = this.rectCrossings(x, y, x + w, y + h);
            return crossings === sun.awt.geom.Curve.RECT_INTERSECTS || (crossings & mask) !== 0;
        }

        /** Returns an iterator over the geometry of this path, transformed by <code>at</code> when it is not null and flattened when <code>flatness</code> is given. */
        public getPathIterator(at: AffineTransform | null, flatness?: number): PathIterator {
            const iterator = this.createIterator(at);
            return flatness === undefined ? iterator : new FlatteningPathIterator(iterator, flatness);
        }
    }

    export namespace Path2D {
        /** The base of the iterators over a path: the segment and the coordinate the iterator is at. Package-private in Java. */
        abstract class Iterator implements PathIterator {
            protected typeIdx: number = 0;

            protected pointIdx: number = 0;

            protected readonly path: Float | Double;

            public constructor(path: Float | Double) {
                this.path = path;
            }

            public getWindingRule(): number {
                return this.path.getWindingRule();
            }

            public isDone(): boolean {
                return this.typeIdx >= this.path.numTypes;
            }

            public next(): void {
                const type = this.path.pointTypes[this.typeIdx++];
                this.pointIdx += Path2D.CURVE_COORDS[type];
            }

            public abstract currentSegment(coords: PathCoordinates): number;
        }

        /** The iterator over a path whose coordinates are not transformed. */
        class CopyIterator extends Iterator {
            private readonly floatCoords: Float32Array | Float64Array;

            public constructor(p2df: Float | Double, coords: Float32Array | Float64Array) {
                super(p2df);
                this.floatCoords = coords;
            }

            public currentSegment(coords: PathCoordinates): number {
                const type = this.path.pointTypes[this.typeIdx];
                const numCoords = Path2D.CURVE_COORDS[type];
                for (let i = 0; i < numCoords; i++) {
                    coords[i] = this.floatCoords[this.pointIdx + i];
                }
                return type;
            }
        }

        /** The iterator over a path whose coordinates are transformed by an affine transform. */
        class TxIterator extends Iterator {
            private readonly floatCoords: Float32Array | Float64Array;

            private readonly affine: AffineTransform;

            public constructor(p2df: Float | Double, coords: Float32Array | Float64Array, at: AffineTransform) {
                super(p2df);
                this.floatCoords = coords;
                this.affine = at;
            }

            public currentSegment(coords: PathCoordinates): number {
                const type = this.path.pointTypes[this.typeIdx];
                const numCoords = Path2D.CURVE_COORDS[type];
                if (numCoords > 0) {
                    this.affine.transform(this.floatCoords, this.pointIdx, coords, 0, numCoords / 2);
                }
                return type;
            }
        }

        /** A path whose coordinates are floats. */
        export class Float extends Path2D {
            public static readonly __class: string = "java.awt.geom.Path2D.Float";

            /** The coordinates of the segments, as floats. Package-private in Java. */
            public floatCoords: Float32Array;

            /**
             * Makes an empty path with the winding rule <code>WIND_NON_ZERO</code> or the given one and room for the given number of segments, or a copy
             * of a shape: the winding rule and the segments of its iterator.
             */
            public constructor(...args: [] | [number] | [number, number] | [Shape]) {
                super();
                const first = args[0];
                if (first === undefined || typeof first === "number") {
                    this.setWindingRule(typeof first === "number" ? first : Path2D.WIND_NON_ZERO);
                    this.floatCoords = new Float32Array((args.length === 2 ? args[1] : Path2D.INIT_SIZE) * 2);
                } else if (first instanceof Path2D.Float) {
                    this.windingRule = first.windingRule;
                    this.numTypes = first.numTypes;
                    this.pointTypes = first.pointTypes.slice(0, first.numTypes);
                    this.numCoords = first.numCoords;
                    this.floatCoords = first.floatCoords.slice(0, first.numCoords);
                } else {
                    const pi = first.getPathIterator(null);
                    this.setWindingRule(pi.getWindingRule());
                    this.floatCoords = new Float32Array(Path2D.INIT_SIZE * 2);
                    this.append(pi, false);
                }
            }

            protected needRoom(needMove: boolean, newCoords: number): void {
                if (this.numTypes === 0 && needMove) {
                    throw new IllegalPathStateException("missing initial moveto in path definition");
                }
                if (this.numCoords > this.floatCoords.length - newCoords) {
                    const expanded = new Float32Array(Math.max(this.floatCoords.length * 2, this.numCoords + newCoords));
                    expanded.set(this.floatCoords);
                    this.floatCoords = expanded;
                }
            }

            protected getPoint(coordindex: number): Point2D {
                return new Point2D.Float(this.floatCoords[coordindex], this.floatCoords[coordindex + 1]);
            }

            public moveTo(x: number, y: number): void {
                if (this.numTypes > 0 && this.pointTypes[this.numTypes - 1] === PathIterator.SEG_MOVETO) {
                    this.floatCoords[this.numCoords - 2] = x;
                    this.floatCoords[this.numCoords - 1] = y;
                } else {
                    this.needRoom(false, 2);
                    this.pointTypes[this.numTypes++] = PathIterator.SEG_MOVETO;
                    this.floatCoords[this.numCoords++] = x;
                    this.floatCoords[this.numCoords++] = y;
                }
            }

            public lineTo(x: number, y: number): void {
                this.needRoom(true, 2);
                this.pointTypes[this.numTypes++] = PathIterator.SEG_LINETO;
                this.floatCoords[this.numCoords++] = x;
                this.floatCoords[this.numCoords++] = y;
            }

            public quadTo(x1: number, y1: number, x2: number, y2: number): void {
                this.needRoom(true, 4);
                this.pointTypes[this.numTypes++] = PathIterator.SEG_QUADTO;
                this.floatCoords[this.numCoords++] = x1;
                this.floatCoords[this.numCoords++] = y1;
                this.floatCoords[this.numCoords++] = x2;
                this.floatCoords[this.numCoords++] = y2;
            }

            public curveTo(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void {
                this.needRoom(true, 6);
                this.pointTypes[this.numTypes++] = PathIterator.SEG_CUBICTO;
                this.floatCoords[this.numCoords++] = x1;
                this.floatCoords[this.numCoords++] = y1;
                this.floatCoords[this.numCoords++] = x2;
                this.floatCoords[this.numCoords++] = y2;
                this.floatCoords[this.numCoords++] = x3;
                this.floatCoords[this.numCoords++] = y3;
            }

            protected pointCrossings(px: number, py: number): number {
                let endx: number;
                let endy: number;
                const coords = this.floatCoords;
                let curx: number;
                let cury: number;
                let movx: number;
                let movy: number;
                curx = movx = coords[0];
                cury = movy = coords[1];
                let crossings = 0;
                let ci = 2;
                for (let i = 1; i < this.numTypes; i++) {
                    switch (this.pointTypes[i]) {
                    case PathIterator.SEG_MOVETO:
                        if (cury !== movy) {
                            crossings += sun.awt.geom.Curve.pointCrossingsForLine(px, py, curx, cury, movx, movy);
                        }
                        movx = curx = coords[ci++];
                        movy = cury = coords[ci++];
                        break;
                    case PathIterator.SEG_LINETO:
                        crossings += sun.awt.geom.Curve.pointCrossingsForLine(px, py, curx, cury, endx = coords[ci++], endy = coords[ci++]);
                        curx = endx;
                        cury = endy;
                        break;
                    case PathIterator.SEG_QUADTO:
                        crossings += sun.awt.geom.Curve.pointCrossingsForQuad(px, py, curx, cury, coords[ci++], coords[ci++], endx = coords[ci++], endy = coords[ci++], 0);
                        curx = endx;
                        cury = endy;
                        break;
                    case PathIterator.SEG_CUBICTO:
                        crossings += sun.awt.geom.Curve.pointCrossingsForCubic(px, py, curx, cury, coords[ci++], coords[ci++], coords[ci++], coords[ci++],
                            endx = coords[ci++], endy = coords[ci++], 0);
                        curx = endx;
                        cury = endy;
                        break;
                    case PathIterator.SEG_CLOSE:
                        if (cury !== movy) {
                            crossings += sun.awt.geom.Curve.pointCrossingsForLine(px, py, curx, cury, movx, movy);
                        }
                        curx = movx;
                        cury = movy;
                        break;
                    }
                }
                if (cury !== movy) {
                    crossings += sun.awt.geom.Curve.pointCrossingsForLine(px, py, curx, cury, movx, movy);
                }
                return crossings;
            }

            protected rectCrossings(rxmin: number, rymin: number, rxmax: number, rymax: number): number {
                if (this.numTypes === 0) {
                    return 0;
                }
                const coords = this.floatCoords;
                let curx: number;
                let cury: number;
                let movx: number;
                let movy: number;
                let endx: number;
                let endy: number;
                curx = movx = coords[0];
                cury = movy = coords[1];
                let crossings = 0;
                let ci = 2;
                for (let i = 1; crossings !== sun.awt.geom.Curve.RECT_INTERSECTS && i < this.numTypes; i++) {
                    switch (this.pointTypes[i]) {
                    case PathIterator.SEG_MOVETO:
                        if (curx !== movx || cury !== movy) {
                            crossings = sun.awt.geom.Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, curx, cury, movx, movy);
                        }
                        // Count should always be a multiple of 2 here. assert((crossings & 1) != 0);
                        movx = curx = coords[ci++];
                        movy = cury = coords[ci++];
                        break;
                    case PathIterator.SEG_LINETO:
                        crossings = sun.awt.geom.Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, curx, cury, endx = coords[ci++], endy = coords[ci++]);
                        curx = endx;
                        cury = endy;
                        break;
                    case PathIterator.SEG_QUADTO:
                        crossings = sun.awt.geom.Curve.rectCrossingsForQuad(crossings, rxmin, rymin, rxmax, rymax, curx, cury, coords[ci++], coords[ci++],
                            endx = coords[ci++], endy = coords[ci++], 0);
                        curx = endx;
                        cury = endy;
                        break;
                    case PathIterator.SEG_CUBICTO:
                        crossings = sun.awt.geom.Curve.rectCrossingsForCubic(crossings, rxmin, rymin, rxmax, rymax, curx, cury, coords[ci++], coords[ci++],
                            coords[ci++], coords[ci++], endx = coords[ci++], endy = coords[ci++], 0);
                        curx = endx;
                        cury = endy;
                        break;
                    case PathIterator.SEG_CLOSE:
                        if (curx !== movx || cury !== movy) {
                            crossings = sun.awt.geom.Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, curx, cury, movx, movy);
                        }
                        curx = movx;
                        cury = movy;
                        // Count should always be a multiple of 2 here. assert((crossings & 1) != 0);
                        break;
                    }
                }
                if (crossings !== sun.awt.geom.Curve.RECT_INTERSECTS && (curx !== movx || cury !== movy)) {
                    crossings = sun.awt.geom.Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, curx, cury, movx, movy);
                }
                // Count should always be a multiple of 2 here. assert((crossings & 1) != 0);
                return crossings;
            }

            /**
             * Appends the segments of a shape's outline or of an iterator. The coordinates are read as floats (the iterator's float version), and the first
             * move to of the iterator is dropped when <code>connect</code> is true and it is where the path ends (a close does not count): it becomes a line to
             * otherwise.
             */
            public append(s: Shape | PathIterator, connect: boolean): void {
                const pi = "getPathIterator" in s ? s.getPathIterator(null) : s;
                const coords = new Float32Array(6);
                while (!pi.isDone()) {
                    switch (pi.currentSegment(coords)) {
                    case PathIterator.SEG_MOVETO:
                        if (!connect || this.numTypes < 1 || this.numCoords < 1) {
                            this.moveTo(coords[0], coords[1]);
                            break;
                        }
                        if (this.pointTypes[this.numTypes - 1] !== PathIterator.SEG_CLOSE && this.floatCoords[this.numCoords - 2] === coords[0]
                            && this.floatCoords[this.numCoords - 1] === coords[1]) {
                            // Collapse out initial moveto/lineto
                            break;
                        }
                        this.lineTo(coords[0], coords[1]);
                        break;
                    case PathIterator.SEG_LINETO:
                        this.lineTo(coords[0], coords[1]);
                        break;
                    case PathIterator.SEG_QUADTO:
                        this.quadTo(coords[0], coords[1], coords[2], coords[3]);
                        break;
                    case PathIterator.SEG_CUBICTO:
                        this.curveTo(coords[0], coords[1], coords[2], coords[3], coords[4], coords[5]);
                        break;
                    case PathIterator.SEG_CLOSE:
                        this.closePath();
                        break;
                    }
                    pi.next();
                    connect = false;
                }
            }

            public transform(at: AffineTransform): void {
                at.transform(this.floatCoords, 0, this.floatCoords, 0, this.numCoords / 2);
            }

            protected createIterator(at: AffineTransform | null): PathIterator {
                return at == null ? new CopyIterator(this, this.floatCoords) : new TxIterator(this, this.floatCoords, at);
            }

            public clone(): Path2D {
                return this instanceof GeneralPath ? new GeneralPath(this) : new Path2D.Float(this);
            }
        }

        /** A path whose coordinates are doubles. */
        export class Double extends Path2D {
            public static readonly __class: string = "java.awt.geom.Path2D.Double";

            /** The coordinates of the segments, as doubles. Package-private in Java. */
            public doubleCoords: Float64Array;

            /**
             * Makes an empty path with the winding rule <code>WIND_NON_ZERO</code> or the given one and room for the given number of segments, or a copy
             * of a shape: the winding rule and the segments of its iterator.
             */
            public constructor(...args: [] | [number] | [number, number] | [Shape]) {
                super();
                const first = args[0];
                if (first === undefined || typeof first === "number") {
                    this.setWindingRule(typeof first === "number" ? first : Path2D.WIND_NON_ZERO);
                    this.doubleCoords = new Float64Array((args.length === 2 ? args[1] : Path2D.INIT_SIZE) * 2);
                } else if (first instanceof Path2D.Double) {
                    this.windingRule = first.windingRule;
                    this.numTypes = first.numTypes;
                    this.pointTypes = first.pointTypes.slice(0, first.numTypes);
                    this.numCoords = first.numCoords;
                    this.doubleCoords = first.doubleCoords.slice(0, first.numCoords);
                } else {
                    const pi = first.getPathIterator(null);
                    this.setWindingRule(pi.getWindingRule());
                    this.doubleCoords = new Float64Array(Path2D.INIT_SIZE * 2);
                    this.append(pi, false);
                }
            }

            protected needRoom(needMove: boolean, newCoords: number): void {
                if (this.numTypes === 0 && needMove) {
                    throw new IllegalPathStateException("missing initial moveto in path definition");
                }
                if (this.numCoords > this.doubleCoords.length - newCoords) {
                    const expanded = new Float64Array(Math.max(this.doubleCoords.length * 2, this.numCoords + newCoords));
                    expanded.set(this.doubleCoords);
                    this.doubleCoords = expanded;
                }
            }

            protected getPoint(coordindex: number): Point2D {
                return new Point2D.Double(this.doubleCoords[coordindex], this.doubleCoords[coordindex + 1]);
            }

            public moveTo(x: number, y: number): void {
                if (this.numTypes > 0 && this.pointTypes[this.numTypes - 1] === PathIterator.SEG_MOVETO) {
                    this.doubleCoords[this.numCoords - 2] = x;
                    this.doubleCoords[this.numCoords - 1] = y;
                } else {
                    this.needRoom(false, 2);
                    this.pointTypes[this.numTypes++] = PathIterator.SEG_MOVETO;
                    this.doubleCoords[this.numCoords++] = x;
                    this.doubleCoords[this.numCoords++] = y;
                }
            }

            public lineTo(x: number, y: number): void {
                this.needRoom(true, 2);
                this.pointTypes[this.numTypes++] = PathIterator.SEG_LINETO;
                this.doubleCoords[this.numCoords++] = x;
                this.doubleCoords[this.numCoords++] = y;
            }

            public quadTo(x1: number, y1: number, x2: number, y2: number): void {
                this.needRoom(true, 4);
                this.pointTypes[this.numTypes++] = PathIterator.SEG_QUADTO;
                this.doubleCoords[this.numCoords++] = x1;
                this.doubleCoords[this.numCoords++] = y1;
                this.doubleCoords[this.numCoords++] = x2;
                this.doubleCoords[this.numCoords++] = y2;
            }

            public curveTo(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void {
                this.needRoom(true, 6);
                this.pointTypes[this.numTypes++] = PathIterator.SEG_CUBICTO;
                this.doubleCoords[this.numCoords++] = x1;
                this.doubleCoords[this.numCoords++] = y1;
                this.doubleCoords[this.numCoords++] = x2;
                this.doubleCoords[this.numCoords++] = y2;
                this.doubleCoords[this.numCoords++] = x3;
                this.doubleCoords[this.numCoords++] = y3;
            }

            protected pointCrossings(px: number, py: number): number {
                let endx: number;
                let endy: number;
                const coords = this.doubleCoords;
                let curx: number;
                let cury: number;
                let movx: number;
                let movy: number;
                curx = movx = coords[0];
                cury = movy = coords[1];
                let crossings = 0;
                let ci = 2;
                for (let i = 1; i < this.numTypes; i++) {
                    switch (this.pointTypes[i]) {
                    case PathIterator.SEG_MOVETO:
                        if (cury !== movy) {
                            crossings += sun.awt.geom.Curve.pointCrossingsForLine(px, py, curx, cury, movx, movy);
                        }
                        movx = curx = coords[ci++];
                        movy = cury = coords[ci++];
                        break;
                    case PathIterator.SEG_LINETO:
                        crossings += sun.awt.geom.Curve.pointCrossingsForLine(px, py, curx, cury, endx = coords[ci++], endy = coords[ci++]);
                        curx = endx;
                        cury = endy;
                        break;
                    case PathIterator.SEG_QUADTO:
                        crossings += sun.awt.geom.Curve.pointCrossingsForQuad(px, py, curx, cury, coords[ci++], coords[ci++], endx = coords[ci++], endy = coords[ci++], 0);
                        curx = endx;
                        cury = endy;
                        break;
                    case PathIterator.SEG_CUBICTO:
                        crossings += sun.awt.geom.Curve.pointCrossingsForCubic(px, py, curx, cury, coords[ci++], coords[ci++], coords[ci++], coords[ci++],
                            endx = coords[ci++], endy = coords[ci++], 0);
                        curx = endx;
                        cury = endy;
                        break;
                    case PathIterator.SEG_CLOSE:
                        if (cury !== movy) {
                            crossings += sun.awt.geom.Curve.pointCrossingsForLine(px, py, curx, cury, movx, movy);
                        }
                        curx = movx;
                        cury = movy;
                        break;
                    }
                }
                if (cury !== movy) {
                    crossings += sun.awt.geom.Curve.pointCrossingsForLine(px, py, curx, cury, movx, movy);
                }
                return crossings;
            }

            protected rectCrossings(rxmin: number, rymin: number, rxmax: number, rymax: number): number {
                if (this.numTypes === 0) {
                    return 0;
                }
                const coords = this.doubleCoords;
                let curx: number;
                let cury: number;
                let movx: number;
                let movy: number;
                let endx: number;
                let endy: number;
                curx = movx = coords[0];
                cury = movy = coords[1];
                let crossings = 0;
                let ci = 2;
                for (let i = 1; crossings !== sun.awt.geom.Curve.RECT_INTERSECTS && i < this.numTypes; i++) {
                    switch (this.pointTypes[i]) {
                    case PathIterator.SEG_MOVETO:
                        if (curx !== movx || cury !== movy) {
                            crossings = sun.awt.geom.Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, curx, cury, movx, movy);
                        }
                        // Count should always be a multiple of 2 here. assert((crossings & 1) != 0);
                        movx = curx = coords[ci++];
                        movy = cury = coords[ci++];
                        break;
                    case PathIterator.SEG_LINETO:
                        crossings = sun.awt.geom.Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, curx, cury, endx = coords[ci++], endy = coords[ci++]);
                        curx = endx;
                        cury = endy;
                        break;
                    case PathIterator.SEG_QUADTO:
                        crossings = sun.awt.geom.Curve.rectCrossingsForQuad(crossings, rxmin, rymin, rxmax, rymax, curx, cury, coords[ci++], coords[ci++],
                            endx = coords[ci++], endy = coords[ci++], 0);
                        curx = endx;
                        cury = endy;
                        break;
                    case PathIterator.SEG_CUBICTO:
                        crossings = sun.awt.geom.Curve.rectCrossingsForCubic(crossings, rxmin, rymin, rxmax, rymax, curx, cury, coords[ci++], coords[ci++],
                            coords[ci++], coords[ci++], endx = coords[ci++], endy = coords[ci++], 0);
                        curx = endx;
                        cury = endy;
                        break;
                    case PathIterator.SEG_CLOSE:
                        if (curx !== movx || cury !== movy) {
                            crossings = sun.awt.geom.Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, curx, cury, movx, movy);
                        }
                        curx = movx;
                        cury = movy;
                        // Count should always be a multiple of 2 here. assert((crossings & 1) != 0);
                        break;
                    }
                }
                if (crossings !== sun.awt.geom.Curve.RECT_INTERSECTS && (curx !== movx || cury !== movy)) {
                    crossings = sun.awt.geom.Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, curx, cury, movx, movy);
                }
                // Count should always be a multiple of 2 here. assert((crossings & 1) != 0);
                return crossings;
            }

            /**
             * Appends the segments of a shape's outline or of an iterator. The coordinates are read as doubles (the iterator's double version), and the first
             * move to of the iterator is dropped when <code>connect</code> is true and it is where the path ends (a close does not count): it becomes a line to
             * otherwise.
             */
            public append(s: Shape | PathIterator, connect: boolean): void {
                const pi = "getPathIterator" in s ? s.getPathIterator(null) : s;
                const coords = new Float64Array(6);
                while (!pi.isDone()) {
                    switch (pi.currentSegment(coords)) {
                    case PathIterator.SEG_MOVETO:
                        if (!connect || this.numTypes < 1 || this.numCoords < 1) {
                            this.moveTo(coords[0], coords[1]);
                            break;
                        }
                        if (this.pointTypes[this.numTypes - 1] !== PathIterator.SEG_CLOSE && this.doubleCoords[this.numCoords - 2] === coords[0]
                            && this.doubleCoords[this.numCoords - 1] === coords[1]) {
                            // Collapse out initial moveto/lineto
                            break;
                        }
                        this.lineTo(coords[0], coords[1]);
                        break;
                    case PathIterator.SEG_LINETO:
                        this.lineTo(coords[0], coords[1]);
                        break;
                    case PathIterator.SEG_QUADTO:
                        this.quadTo(coords[0], coords[1], coords[2], coords[3]);
                        break;
                    case PathIterator.SEG_CUBICTO:
                        this.curveTo(coords[0], coords[1], coords[2], coords[3], coords[4], coords[5]);
                        break;
                    case PathIterator.SEG_CLOSE:
                        this.closePath();
                        break;
                    }
                    pi.next();
                    connect = false;
                }
            }

            public transform(at: AffineTransform): void {
                at.transform(this.doubleCoords, 0, this.doubleCoords, 0, this.numCoords / 2);
            }

            protected createIterator(at: AffineTransform | null): PathIterator {
                return at == null ? new CopyIterator(this, this.doubleCoords) : new TxIterator(this, this.doubleCoords, at);
            }

            public clone(): Path2D {
                return new Path2D.Double(this);
            }
        }
    }
}
