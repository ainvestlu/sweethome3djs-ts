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
// An ES5 `class extends Error` returns the Error that `super(...)` made, whose prototype is Error's: without the setPrototypeOf
// after each super(...), instanceof RecorderException and its subclasses' methods are lost (docs/FORK.md, "Defects fixed after the conversion")
class RecorderException extends Error {
    /**
     * The three Java constructors (RecorderException.java:32-49) telescope: a missing message or cause is Java's null (Throwable()
     * and Throwable(String) leave the message and the cause null), here left unset (an Error without a message has the empty one).
     * @java RecorderException()
     * @java RecorderException(java.lang.String)
     * @java RecorderException(java.lang.String,java.lang.Throwable)
     */
    public constructor(message?: string, cause?: Error) {
        super(message);
        (<{ setPrototypeOf(target: object, prototype: object): object }><unknown>Object).setPrototypeOf(this, RecorderException.prototype);
        if (message !== undefined) {
            // a null message stays null (Error(null) would make it "null")
            this.message = message;
        }
        if (cause !== undefined) {
            // RecorderException.java:47-49 super(message, cause): the cause is kept as the standard `cause` of a JavaScript Error
            (<{ cause: unknown }><unknown>this).cause = cause;
        }
    }
}
RecorderException["__class"] = "com.eteks.sweethome3d.model.RecorderException";


