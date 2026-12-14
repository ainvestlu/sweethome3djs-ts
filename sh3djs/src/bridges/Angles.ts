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
 * Java's angle conversions, which JavaScript's Math lacks.
 * Adapted from java.lang.Math.toDegrees and java.lang.Math.toRadians
 */
namespace Angles {
    /**
     * Returns the angle <code>angrad</code> in radians in degrees, multiplied by 180 / PI as one constant.
     * Adapted from java.lang.Math.toDegrees(double) (OpenJDK 21: angrad * RADIANS_TO_DEGREES)
     */
    export function toDegrees(angrad: number): number {
        return angrad * 57.29577951308232;
    }

    /**
     * Returns the angle <code>angdeg</code> in degrees in radians, multiplied by PI / 180 as one constant.
     * Adapted from java.lang.Math.toRadians(double) (OpenJDK 21: angdeg * DEGREES_TO_RADIANS)
     */
    export function toRadians(angdeg: number): number {
        return angdeg * 0.017453292519943295;
    }
}
