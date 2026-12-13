/*
 * Copyright (c) 1997, 2021, Oracle and/or its affiliates. All rights reserved.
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
// java.awt.geom.IllegalPathStateException: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * Thrown by an operation on a path that is in a state that does not allow it, as a line to without a move to. Java's is a
 * <code>RuntimeException</code>; it is made by <code>javaException</code> of src/core.js, as the other exceptions of the core.
 */
namespace java.awt.geom {
    export interface IllegalPathStateException extends Error {
        /** The Java class, then its superclasses, as JSweet lists them: java.lang.Throwable first. */
        __classes: string[];
    }

    export const IllegalPathStateException: new (message?: string | null) => IllegalPathStateException =
        javaException("IllegalPathStateException", "java.awt.geom.IllegalPathStateException",
            ["java.lang.Object", "java.lang.RuntimeException", "java.lang.Exception"]);
}
