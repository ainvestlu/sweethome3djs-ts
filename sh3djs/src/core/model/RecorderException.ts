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
 * Exception thrown by methods that access to data in IO layer.
 * @author Emmanuel Puybaret
 */
// An ES5 `class extends Error` returns the Error that `super(...)` made, whose prototype is Error's: without the setPrototypeOf
// after super(...), instanceof RecorderException and its subclasses' methods are lost (docs/FORK.md, "Defects fixed after the
// conversion"). new.target is the class actually built, so the subclasses need no setPrototypeOf of their own.
class RecorderException extends Error {
    public static readonly __class: string = "com.eteks.sweethome3d.model.RecorderException";

    /** The internal cause that initiated this exception (Java's getCause()), when one was given. */
    public readonly cause?: Throwable | null;

    /**
     * Creates a <code>RecorderException</code> with its message and the internal cause that initiated this exception. The
     * three Java constructors (RecorderException.java:32-49) telescope: a missing message or cause is Java's null, here left
     * unset (an Error without a message has the empty one).
     * @java RecorderException()
     * @java RecorderException(java.lang.String)
     * @java RecorderException(java.lang.String,java.lang.Throwable)
     */
    public constructor(message?: string | null, cause?: Throwable | null) {
        // Error turns the message into a string itself (null into "null"); the null is set back below
        super(message === undefined ? undefined : String(message));
        // Object.setPrototypeOf is ES2015: the ES5 library the core compiles against does not declare it
        (Object as unknown as { setPrototypeOf(target: object, prototype: object): object }).setPrototypeOf(this, new.target.prototype);
        if (message !== undefined) {
            // Java's message may be null
            (this as { message: string | null }).message = message;
        }
        if (cause !== undefined) {
            // RecorderException.java:47-49 super(message, cause): kept as the standard `cause` of a JavaScript Error
            this.cause = cause;
        }
    }
}
