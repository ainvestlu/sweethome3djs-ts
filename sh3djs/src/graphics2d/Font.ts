/*
 * Converted from Sweet Home 3D JS 7.5.2's graphics2d.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * graphics2d.js
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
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
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 */

/**
 * A font utility class.
 * Creates a new font from a CSS font descriptor.
 * @author Renaud Pawlak
 */
class Font {
    /** The element whose style normalizes every font descriptor, hidden in the document's body. */
    private static readonly shared: { element: HTMLSpanElement | null } = { element: null };

    public readonly size: string;

    public readonly family: string;

    private readonly style: string;

    private readonly weight: string;

    /**
     * @param cssFontDecriptor the font descriptor as a CSS string or an object {style, size, family, weight}
     */
    public constructor(cssFontDecriptor: string | Font.Descriptor) {
        // font desciptors are normalized by the browser using the getComputedStyle function
        let element = Font.shared.element;
        if (element == null) {
            element = document.createElement("span");
            element.style.display = "none";
            document.body.appendChild(element);
            Font.shared.element = element;
        }
        if (typeof cssFontDecriptor === "string") {
            element.style.font = cssFontDecriptor;
        } else {
            if (Font.isGiven(cssFontDecriptor.style)) {
                element.style.fontStyle = cssFontDecriptor.style;
            }
            if (Font.isGiven(cssFontDecriptor.size)) {
                element.style.fontSize = cssFontDecriptor.size;
            }
            if (Font.isGiven(cssFontDecriptor.family)) {
                element.style.fontFamily = cssFontDecriptor.family;
            }
            if (Font.isGiven(cssFontDecriptor.weight)) {
                element.style.fontWeight = cssFontDecriptor.weight;
            }
        }
        const computedStyle = window.getComputedStyle(element);
        this.size = computedStyle.fontSize;
        this.family = computedStyle.fontFamily;
        this.style = computedStyle.fontStyle;
        this.weight = computedStyle.fontWeight;
    }

    /** Tells whether a part of a descriptor is given: a non-empty text. */
    private static isGiven(part: string | undefined): part is string {
        return part != null && part !== "";
    }

    /**
     * Returns the font as a browser-normalized CSS string.
     */
    public toString(): string {
        let font = "";
        if (this.weight !== "normal") {
            font = this.weight + " ";
        }
        if (this.style !== "normal") {
            font += this.style + " ";
        }
        font += this.size + " " + this.family;
        return font;
    }
}

namespace Font {
    /** A font descriptor as an object: the parts that are given replace the ones of the previous descriptor. */
    export interface Descriptor {
        style?: string;
        size?: string;
        family?: string;
        weight?: string;
    }
}
