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
 * Exception thrown when a home data read in IO layer is damaged with possible invalid content in dependencies.
 * @author Emmanuel Puybaret
 */
class DamagedHomeRecorderException extends RecorderException {
    public static readonly __class: string = "com.eteks.sweethome3d.model.DamagedHomeRecorderException";

    private readonly damagedHome: Home | null;

    private readonly invalidContent: Array<Content> | null;

    /**
     * Creates an exception for the given damaged home with the invalid content it may contain. The two Java constructors
     * (DamagedHomeRecorderException.java:38-54) telescope: without a message, RecorderException's none.
     * @java DamagedHomeRecorderException(com.eteks.sweethome3d.model.Home,java.util.List)
     * @java DamagedHomeRecorderException(com.eteks.sweethome3d.model.Home,java.util.List,java.lang.String)
     */
    public constructor(damagedHome: Home | null, invalidContent: Array<Content> | null, message?: string | null) {
        super(message);
        this.damagedHome = damagedHome;
        this.invalidContent = invalidContent;
    }

    /**
     * Returns the damaged home containing some possible invalid content. This home can be handled and saved correctly only once
     * the invalid content is removed.
     */
    public getDamagedHome(): Home | null {
        return this.damagedHome;
    }

    /** Returns the invalid content in the damaged home. */
    public getInvalidContent(): Array<Content> | null {
        return this.invalidContent;
    }
}
