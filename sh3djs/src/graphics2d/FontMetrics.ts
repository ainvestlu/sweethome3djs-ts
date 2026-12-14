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
 * This utility class allows to get the metrics of a given font. Note that this class will approximate
 * the metrics on older browsers where CanvasRenderingContext2D.measureText() is only partially implemented.
 * Builds a font metrics instance for the given font.
 * @author Renaud Pawlak
 * @author Emmanuel Puybaret
 */
class FontMetrics {
    /** The context of a canvas that measures the texts of every font. */
    private static readonly shared: { context: CanvasRenderingContext2D | null } = { context: null };

    private approximated: boolean = false;

    private readonly font: string;

    private cached: boolean = false;

    private ascent: number = 0;

    private descent: number = 0;

    private height: number = 0;

    private width: number = 0;

    /**
     * @param font the given font, in a CSS canvas-compatible representation
     */
    public constructor(font: string) {
        this.font = font;
    }

    /**
     * Gets the bounds of the given string for this font metrics.
     * @param aString the string to get the bounds of
     * @return the bounds as an instance of Rectangle2D
     */
    public getStringBounds(aString: string): Rectangle2D {
        this.compute(aString);
        this.cached = false;
        return new Rectangle2D.Double(0, -this.ascent, this.width, this.height);
    }

    /**
     * Gets the font ascent.
     * @return the font ascent
     */
    public getAscent(): number {
        if (!this.cached) {
            this.compute("Llp");
        }
        return this.ascent;
    }

    /**
     * Gets the font descent.
     * @return the font descent
     */
    public getDescent(): number {
        if (!this.cached) {
            this.compute("Llp");
        }
        return this.descent;
    }

    /**
     * Gets the font height.
     * @return the font height
     */
    public getHeight(): number {
        if (!this.cached) {
            this.compute("Llp");
        }
        return this.height;
    }

    /**
     * Computes the various dimensions of the given string, for the current canvas and font.
     * This function caches the results so that it can be fast accessed in other functions.
     * @param aString the string to compute the dimensions of
     */
    private compute(aString: string): void {
        let context = FontMetrics.shared.context;
        if (context == null) {
            context = document.createElement("canvas").getContext("2d");
            if (context == null) {
                throw new TypeError("The canvas has no 2D context");
            }
            FontMetrics.shared.context = context;
        }
        context.font = this.font;
        const textMetrics = context.measureText(aString);
        if (textMetrics.fontBoundingBoxAscent) {
            this.cached = true;
            this.ascent = textMetrics.fontBoundingBoxAscent;
            this.descent = textMetrics.fontBoundingBoxDescent;
            this.height = this.ascent + this.descent;
            this.width = textMetrics.width;
        } else {
            // height info is not available on old browsers, so we build an approx.
            if (!this.approximated) {
                this.approximated = true;
                const font = new Font(this.font);
                this.height = parseInt(font.size);
                if (["Times", "Serif", "Helvetica"].indexOf(font.family) === -1) {
                    this.height *= 1.18;
                }
                this.descent = 0.23 * this.height;
                this.ascent = this.height - this.descent;
                this.cached = true;
            }
            this.width = textMetrics.width;
        }
    }
}
