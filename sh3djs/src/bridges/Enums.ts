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
 * The constants of a TypeScript numeric enum, as those of a Java enum.
 * Adapted from java.lang.Enum
 */
namespace Enums {
    /**
     * Returns the constant of <code>enumType</code>, a TypeScript numeric enum, named <code>name</code>. Only a number found under
     * its own key is a constant: neither an ordinal's reverse entry ("0") nor a member of Object.prototype ("constructor") nor
     * another member of a namespace merged with the enum ("__class") is one. Any other name throws Java's
     * IllegalArgumentException ("No enum constant <className>.<name>"), a null name Java's NullPointerException ("Name is null").
     * Adapted from java.lang.Enum.valueOf(Class, String)
     * @param className the canonical name of the Java enum (java.lang.Class.getCanonicalName), for the message
     */
    export function valueOf(enumType: object, className: string, name: string | null): number {
        if (name == null) {
            throw new TypeError("Name is null");
        }
        const value = Object.prototype.hasOwnProperty.call(enumType, name) ? (enumType as { [name: string]: unknown })[name] : undefined;
        if (typeof value !== "number") {
            throw new IllegalArgumentError("No enum constant " + className + "." + name);
        }
        return value;
    }
}
