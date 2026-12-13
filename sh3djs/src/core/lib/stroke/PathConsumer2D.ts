/*
 * Copyright (c) 2007, Oracle and/or its affiliates. All rights reserved.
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
// sun.awt.geom.PathConsumer2D: our TypeScript port of OpenJDK 8's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/stroke/strokes.txt: stroke.min.js).
/**
 * The consumer of a path given as segments (Java's <code>sun.awt.geom.PathConsumer2D</code>, without <code>getNativeConsumer</code>, which
 * nothing here uses): the stroker and the dasher read and write one.
 */
namespace sun.awt.geom {
    export interface PathConsumer2D {
        /** Starts a new subpath at (x0, y0). */
        moveTo(x0: number, y0: number): void;

        /** Adds a line segment to (x1, y1). */
        lineTo(x1: number, y1: number): void;

        /** Adds a quadratic curve to (x2, y2) with the control point (x1, y1). */
        quadTo(x1: number, y1: number, x2: number, y2: number): void;

        /** Adds a cubic curve to (x3, y3) with the control points (x1, y1) and (x2, y2). */
        curveTo(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void;

        /** Closes the current subpath. */
        closePath(): void;

        /** Tells that the path is complete. */
        pathDone(): void;
    }
}
