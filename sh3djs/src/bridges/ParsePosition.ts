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
 * Parse position used to track current parsing position.
 * Adapted from java.text.ParsePosition.
 */
class ParsePosition {
    private index: number;
    private errorIndex: number;

    public constructor(index: number) {
        this.index = index;
        this.errorIndex = -1;
    }

    public getIndex(): number {
        return this.index;
    }

    public setIndex(index: number): void {
        this.index = index;
    }

    public getErrorIndex(): number {
        return this.errorIndex;
    }

    public setErrorIndex(errorIndex: number): void {
        this.errorIndex = errorIndex;
    }
}
