/*
 * Converted from the Sweet Home 3D 7.5 Java sources with JSweet 3.2.0 on 2026-11-22, modified for sweethome3djs-ts (docs/FORK.md).
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 */
/**
 * Creates a <code>InterruptedRecorderException</code> from its message.
 * @param {string} message
 * @class
 * @extends RecorderException
 * @author Emmanuel Puybaret
 * @ignore
 */
class InterruptedRecorderException extends RecorderException {
    /**
     * The two Java constructors (InterruptedRecorderException.java:32-41) telescope: without a message, super() (a missing message
     * is RecorderException's none).
     * @java InterruptedRecorderException()
     * @java InterruptedRecorderException(java.lang.String)
     */
    public constructor(message?: string) {
        super(message);
        (<{ setPrototypeOf(target: object, prototype: object): object }><unknown>Object).setPrototypeOf(this, InterruptedRecorderException.prototype);
    }
}
InterruptedRecorderException["__class"] = "com.eteks.sweethome3d.model.InterruptedRecorderException";


