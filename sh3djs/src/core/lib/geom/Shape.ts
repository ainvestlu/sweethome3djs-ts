/*
 * Copyright (c) 1996, 2023, Oracle and/or its affiliates. All rights reserved.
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
// java.awt.Shape: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * The interface of the geometric shapes (Java's <code>Shape</code>, without <code>getBounds</code>, whose <code>java.awt.Rectangle</code>
 * nothing reaches): its bounds, whether it holds a point or a rectangle, whether it meets a rectangle, and its outline as a path iterator.
 */
namespace java.awt {
    export interface Shape {
        /** Returns the bounding box of this shape, in double precision. */
        getBounds2D(): geom.Rectangle2D;

        /** Tells whether the point is inside this shape. */
        contains(x: number, y: number): boolean;

        /** Tells whether the point is inside this shape. */
        contains(point: geom.Point2D): boolean;

        /** Tells whether the rectangle is entirely inside this shape. */
        contains(x: number, y: number, w: number, h: number): boolean;

        /** Tells whether the rectangle is entirely inside this shape. */
        contains(rectangle: geom.Rectangle2D): boolean;

        /** Tells whether the interior of this shape meets the interior of the rectangle. */
        intersects(x: number, y: number, w: number, h: number): boolean;

        /** Tells whether the interior of this shape meets the interior of the rectangle. */
        intersects(rectangle: geom.Rectangle2D): boolean;

        /** Returns an iterator over the outline of this shape, transformed by <code>at</code> when it is not null. */
        getPathIterator(at: geom.AffineTransform | null): geom.PathIterator;

        /** Returns an iterator over the outline of this shape, flattened to the given flatness. */
        getPathIterator(at: geom.AffineTransform | null, flatness: number): geom.PathIterator;
    }
}
