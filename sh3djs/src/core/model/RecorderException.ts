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
 * Creates a <code>RecorderException</code> with its message
 * and the internal cause that initiated this exception.
 * @param {string} message
 * @param {Error} cause
 * @class
 * @extends Error
 * @author Emmanuel Puybaret
 * @ignore
 */
class RecorderException extends Error {
    public constructor(message?: any, cause?: any) {
        if (((typeof message === 'string') || message === null) && ((cause != null && (cause["__classes"] && cause["__classes"].indexOf("java.lang.Throwable") >= 0) || cause != null && cause instanceof <any>Error) || cause === null)) {
            let __args = arguments;
            super(message); this.message=message;
        } else if (((typeof message === 'string') || message === null) && cause === undefined) {
            let __args = arguments;
            super(message); this.message=message;
        } else if (message === undefined && cause === undefined) {
            let __args = arguments;
            super();
        } else throw new Error('invalid overload');
    }
}
RecorderException["__class"] = "com.eteks.sweethome3d.model.RecorderException";


