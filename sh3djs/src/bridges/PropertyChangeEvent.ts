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
 * A change of a property of a bean: its source, the name of the property (null when several properties changed) and its old and new values.
 * Adapted from java.beans.PropertyChangeEvent
 */
class PropertyChangeEvent extends EventObject {
    private readonly propertyName: string | null;
    private readonly newValue: unknown;
    private readonly oldValue: unknown;

    public constructor(source: unknown, propertyName: string | null, oldValue: unknown, newValue: unknown) {
        super(source);
        this.propertyName = propertyName;
        this.newValue = newValue;
        this.oldValue = oldValue;
    }

    /** Returns the name of the modified property. */
    public getPropertyName(): string | null {
        return this.propertyName;
    }

    /** Returns the new value of the property. */
    public getNewValue(): unknown {
        return this.newValue;
    }

    /** Returns the old value of the property. */
    public getOldValue(): unknown {
        return this.oldValue;
    }
}
