/*
 * Copyright (c) 1997, 2013, Oracle and/or its affiliates. All rights reserved.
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
// java.awt.BasicStroke: our TypeScript port of OpenJDK 8's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/stroke/strokes.txt: stroke.min.js).
/**
 * The attributes of the outline of a shape drawn with a pen: its width, the ends of the open subpaths (cap), the corners (join, with a miter limit)
 * and a dash pattern. <code>createStrokedShape</code> returns the outline of the area the pen covers, made by the Pisces stroker (the OpenJDK 8
 * one, as stroke.min.js converted it: ruling L2-C). Everything it holds is a double, as stroke.min.js's, where Java keeps floats.
 */
namespace java.awt {
    /** Gives what the stroker emits to a <code>Path2D.Double</code>, which keeps each coordinate a double. */
    class Path2DConsumer implements sun.awt.geom.PathConsumer2D {
        private readonly p2d: geom.Path2D.Double;

        public constructor(p2d: geom.Path2D.Double) {
            this.p2d = p2d;
        }

        public moveTo(x0: number, y0: number): void {
            this.p2d.moveTo(x0, y0);
        }

        public lineTo(x1: number, y1: number): void {
            this.p2d.lineTo(x1, y1);
        }

        public quadTo(x1: number, y1: number, x2: number, y2: number): void {
            this.p2d.quadTo(x1, y1, x2, y2);
        }

        public curveTo(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void {
            this.p2d.curveTo(x1, y1, x2, y2, x3, y3);
        }

        public closePath(): void {
            this.p2d.closePath();
        }

        public pathDone(): void {
            // nothing to finish: the path is complete as it stands
        }
    }

    export class BasicStroke implements Stroke {
        public static readonly __class: string = "java.awt.BasicStroke";

        public static readonly __interfaces: string[] = ["java.awt.Stroke"];

        /** Joins path segments by extending their outside edges until they meet. */
        public static readonly JOIN_MITER: number = 0;

        /** Joins path segments by rounding off the corner at a radius of half the line width. */
        public static readonly JOIN_ROUND: number = 1;

        /** Joins path segments by connecting the outer corners of their wide outlines with a straight segment. */
        public static readonly JOIN_BEVEL: number = 2;

        /** Ends unclosed subpaths and dash segments with no added decoration. */
        public static readonly CAP_BUTT: number = 0;

        /** Ends unclosed subpaths and dash segments with a round decoration whose radius is half the width of the pen. */
        public static readonly CAP_ROUND: number = 1;

        /** Ends unclosed subpaths and dash segments with a square projection that extends beyond the end by half the width of the pen. */
        public static readonly CAP_SQUARE: number = 2;

        private readonly width: number;

        private readonly join: number;

        private readonly cap: number;

        private readonly miterlimit: number;

        private readonly dash: number[] | null;

        private readonly dashPhase: number;

        /**
         * Creates a stroke.
         * @param width the width of the pen, not below 0
         * @param cap CAP_BUTT, CAP_ROUND or CAP_SQUARE
         * @param join JOIN_MITER, JOIN_ROUND or JOIN_BEVEL
         * @param miterlimit the miter length over half the width above which a join is bevelled, at least 1 (checked only for JOIN_MITER)
         * @param dash the lengths of the dashes and the gaps, in turn, none below 0 and one above 0, or null for a solid line
         * @param dashPhase where the pattern starts, not below 0 (checked only with a dash)
         * @throws IllegalArgumentException (message as Java's) when an argument is out of range
         */
        public constructor(width: number, cap: number = BasicStroke.CAP_SQUARE, join: number = BasicStroke.JOIN_MITER, miterlimit: number = 10,
                           dash: number[] | null = null, dashPhase: number = 0) {
            if (width < 0) {
                throw new IllegalArgumentException("negative width");
            }
            if (cap !== BasicStroke.CAP_BUTT && cap !== BasicStroke.CAP_ROUND && cap !== BasicStroke.CAP_SQUARE) {
                throw new IllegalArgumentException("illegal end cap value");
            }
            if (join === BasicStroke.JOIN_MITER) {
                if (miterlimit < 1) {
                    throw new IllegalArgumentException("miter limit < 1");
                }
            } else if (join !== BasicStroke.JOIN_ROUND && join !== BasicStroke.JOIN_BEVEL) {
                throw new IllegalArgumentException("illegal line join value");
            }
            if (dash != null) {
                if (dashPhase < 0) {
                    throw new IllegalArgumentException("negative dash phase");
                }
                let allzero = true;
                for (let i = 0; i < dash.length; i++) {
                    const d = dash[i];
                    if (d > 0) {
                        allzero = false;
                    } else if (d < 0) {
                        throw new IllegalArgumentException("negative dash length");
                    }
                }
                if (allzero) {
                    throw new IllegalArgumentException("dash lengths all zero");
                }
            }
            this.width = width;
            this.cap = cap;
            this.join = join;
            this.miterlimit = miterlimit;
            this.dash = dash != null ? dash.slice(0) : null;
            this.dashPhase = dashPhase;
        }

        /**
         * Returns the outline of the area the pen covers while it follows the outline of <code>s</code>, as a <code>Path2D.Double</code> (OpenJDK 21 gives doubles too). Java goes
         * through <code>RenderingEngine</code> and <code>PiscesRenderingEngine.strokeTo</code>, whose transform, normalisation and thin-line branches
         * are not reached with the null transform used here (ruling L2-T5-1); what is left is the chain of the stroker (behind the dasher when there is
         * a dash pattern) fed with the segments of <code>s</code> as doubles.
         */
        public createStrokedShape(s: Shape): Shape {
            const p2d = new geom.Path2D.Double();
            let pc2d: sun.awt.geom.PathConsumer2D = new sun.java2d.pisces.Stroker(new Path2DConsumer(p2d), this.width, this.cap, this.join, this.miterlimit);
            if (this.dash != null) {
                pc2d = new sun.java2d.pisces.Dasher(pc2d, this.dash, this.dashPhase);
            }
            const coords: number[] = [0, 0, 0, 0, 0, 0];
            for (const pi = s.getPathIterator(null); !pi.isDone(); pi.next()) {
                switch (pi.currentSegment(coords)) {
                case geom.PathIterator.SEG_MOVETO:
                    pc2d.moveTo(coords[0], coords[1]);
                    break;
                case geom.PathIterator.SEG_LINETO:
                    pc2d.lineTo(coords[0], coords[1]);
                    break;
                case geom.PathIterator.SEG_QUADTO:
                    pc2d.quadTo(coords[0], coords[1], coords[2], coords[3]);
                    break;
                case geom.PathIterator.SEG_CUBICTO:
                    pc2d.curveTo(coords[0], coords[1], coords[2], coords[3], coords[4], coords[5]);
                    break;
                default:
                    pc2d.closePath();
                }
            }
            pc2d.pathDone();
            return p2d;
        }

        /** Returns the width of the pen. */
        public getLineWidth(): number {
            return this.width;
        }

        /** Returns the end cap style. */
        public getEndCap(): number {
            return this.cap;
        }

        /** Returns the line join style. */
        public getLineJoin(): number {
            return this.join;
        }

        /** Returns the miter limit. */
        public getMiterLimit(): number {
            return this.miterlimit;
        }

        /** Returns a copy of the dash lengths, or null for a solid line. */
        public getDashArray(): number[] | null {
            return this.dash == null ? null : this.dash.slice(0);
        }

        /** Returns the dash phase. */
        public getDashPhase(): number {
            return this.dashPhase;
        }
    }
}
