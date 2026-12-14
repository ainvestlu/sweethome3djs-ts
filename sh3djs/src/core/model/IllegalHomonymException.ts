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
 * Exception thrown when a method didn't accept an homonym.
 * @author Emmanuel Puybaret
 */
// IllegalHomonymException.java:26 at bb90e71 extends IllegalArgumentException (the IllegalArgumentError bridge of src/bridges/Errors.ts that the core throws for
// it); JSweet emitted no superclass and no super(s), so the message was lost (docs/FORK.md, "Defects fixed after the conversion").
// The bridge's constructor returns the Error it makes, whose prototype is the bridge's: the class built (new.target) takes it
// back and puts its own Java class after Throwable in __classes, as a subclass of a bridged exception does
class IllegalHomonymException extends IllegalArgumentError {
    public static readonly __class: string = "com.eteks.sweethome3d.model.IllegalHomonymException";

    /**
     * Creates an <code>IllegalHomonymException</code> with its message. The two Java constructors telescope:
     * IllegalHomonymException.java:38-40 super(s); IllegalHomonymException.java:32-33 the implicit super(), Throwable's message
     * null, so a missing message is null.
     * @java IllegalHomonymException()
     * @java IllegalHomonymException(java.lang.String)
     */
    public constructor(s: string | null = null) {
        super(s);
        // Object.setPrototypeOf is ES2015: the ES5 library the core compiles against does not declare it
        (Object as unknown as { setPrototypeOf(target: object, prototype: object): object }).setPrototypeOf(this, new.target.prototype);
        this.__classes.splice(1, 0, IllegalHomonymException.__class);
    }
}
