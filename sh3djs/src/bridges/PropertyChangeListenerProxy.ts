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
/** An object told of the changes of a property: <code>propertyChange</code> receives each one. A page listener may also be a function ({@link PropertyChangeSupport.Listener}). */
interface PropertyChangeListener {
    propertyChange(event: PropertyChangeEvent): void;
}

/**
 * A listener added for a property name, as <code>PropertyChangeSupport.getPropertyChangeListeners()</code> lists it.
 * Adapted from java.beans.PropertyChangeListenerProxy
 */
class PropertyChangeListenerProxy implements PropertyChangeListener {
    private readonly propertyName: string;
    private readonly listener: PropertyChangeSupport.Listener;

    public constructor(propertyName: string, listener: PropertyChangeSupport.Listener) {
        this.propertyName = propertyName;
        this.listener = listener;
    }

    /** Returns the name of the property this proxy's listener was added for. */
    public getPropertyName(): string {
        return this.propertyName;
    }

    /**
     * Returns the listener of this proxy.
     * Adapted from java.util.EventListenerProxy.getListener()
     */
    public getListener(): PropertyChangeSupport.Listener {
        return this.listener;
    }

    /** Passes <code>event</code> to the listener of this proxy: its <code>propertyChange</code> method, or the listener itself when it is a function (a listener of the page). */
    public propertyChange(event: PropertyChangeEvent): void {
        if (typeof this.listener === "function") {
            this.listener(event);
        } else {
            this.listener.propertyChange(event);
        }
    }
}
