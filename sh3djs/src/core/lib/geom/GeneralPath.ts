/*
 * Copyright (c) 1996, 2021, Oracle and/or its affiliates. All rights reserved.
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
// java.awt.geom.GeneralPath: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * The <code>GeneralPath</code> class represents a geometric path constructed from straight lines, and quadratic and cubic Bézier curves. It is
 * <code>Path2D.Float</code> under the name the page and the core use: its constructors are those of <code>Path2D.Float</code>.
 */
namespace java.awt.geom {
    export class GeneralPath extends Path2D.Float {
        public static readonly __class: string = "java.awt.geom.GeneralPath";
    }
}
