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
 * The different attributes that define a text style.
 * @author Emmanuel Puybaret
 */
class TextStyle {
    public static readonly __class: string = "com.eteks.sweethome3d.model.TextStyle";

    /**
     * The styles made by the public constructors and by <code>getInstance</code> (TextStyle.java:45 keeps weak references; the
     * JS edition holds the styles themselves).
     */
    private static readonly textStylesCache: TextStyle[] = [];

    private readonly fontName: string | null;

    private readonly fontSize: number;

    private readonly bold: boolean;

    private readonly italic: boolean;

    private readonly alignment: TextStyle.Alignment | null;

    /**
     * Creates a text style from its font size, without font name, not bold nor italic, centered.
     * @java TextStyle(float)
     */
    public constructor(fontSize: number);
    /**
     * Creates a text style from its font size and style, without font name, centered.
     * @java TextStyle(float,boolean,boolean)
     */
    public constructor(fontSize: number, bold: boolean, italic: boolean);
    /**
     * Creates a text style from its font's name, its size and style, centered.
     * @java TextStyle(java.lang.String,float,boolean,boolean)
     */
    public constructor(fontName: string | null, fontSize: number, bold: boolean, italic: boolean);
    /**
     * Creates a text style from its font's name, its size, style and alignment.
     * @java TextStyle(java.lang.String,float,boolean,boolean,com.eteks.sweethome3d.model.TextStyle.Alignment)
     */
    public constructor(fontName: string | null, fontSize: number, bold: boolean, italic: boolean, alignment: TextStyle.Alignment | null);
    /**
     * Creates a text style added to the cache only when <code>cached</code> is true (private in Java: the uncached styles of
     * <code>getInstance</code>; every public shape is cached).
     * @java TextStyle(java.lang.String,float,boolean,boolean,com.eteks.sweethome3d.model.TextStyle.Alignment,boolean)
     */
    public constructor(fontName: string | null, fontSize: number, bold: boolean, italic: boolean, alignment: TextStyle.Alignment | null, cached: boolean);
    public constructor(fontNameOrSize: string | number | null, fontSizeOrBold?: number | boolean, boldOrItalic?: boolean, italic?: boolean,
                       alignment: TextStyle.Alignment | null = TextStyle.Alignment.CENTER, cached: boolean = true) {
        // a size first: TextStyle(float) or TextStyle(float, boolean, boolean), this(null, fontSize, bold, italic)
        if (typeof fontNameOrSize === 'number') {
            this.fontName = null;
            this.fontSize = fontNameOrSize;
            this.bold = fontSizeOrBold === undefined ? false : fontSizeOrBold as boolean;
            this.italic = boldOrItalic === undefined ? false : boldOrItalic;
            this.alignment = TextStyle.Alignment.CENTER;
        } else {
            this.fontName = fontNameOrSize;
            this.fontSize = fontSizeOrBold as number;
            this.bold = boldOrItalic as boolean;
            this.italic = italic as boolean;
            this.alignment = alignment;
        }
        if (cached) {
            TextStyle.textStylesCache.push(this);
        }
    }

    /**
     * Returns a new text style of the given values, added to the cache unless an equal style is there already (Java returns the
     * new instance either way).
     */
    private getInstance(fontName: string | null, fontSize: number, bold: boolean, italic: boolean, alignment: TextStyle.Alignment | null): TextStyle {
        const textStyle = new TextStyle(fontName, fontSize, bold, italic, alignment, false);
        const cache = TextStyle.textStylesCache;
        for (let i = cache.length - 1; i >= 0; i--) {
            const cachedTextStyle = cache[i];
            if (cachedTextStyle == null) {
                // a cleared weak reference in Java: removed
                cache.splice(i, 1);
            } else if (cachedTextStyle.equals(textStyle)) {
                return textStyle;
            }
        }
        cache.push(textStyle);
        return textStyle;
    }

    /** Returns the font name of this text style, or <code>null</code> for the default font. */
    public getFontName(): string | null {
        return this.fontName;
    }

    /** Returns the font size of this text style. */
    public getFontSize(): number {
        return this.fontSize;
    }

    /** Returns whether this text style is bold or not. */
    public isBold(): boolean {
        return this.bold;
    }

    /** Returns whether this text style is italic or not. */
    public isItalic(): boolean {
        return this.italic;
    }

    /** Returns the alignment applied on text using this style. */
    public getAlignment(): TextStyle.Alignment | null {
        return this.alignment;
    }

    /**
     * Returns a derived style of this text style with a given font name.
     * @java deriveStyle(java.lang.String)
     */
    public deriveStyle(fontName: string | null): TextStyle {
        return this.getFontName() === fontName
            ? this
            : this.getInstance(fontName, this.getFontSize(), this.isBold(), this.isItalic(), this.getAlignment());
    }

    /**
     * Returns a derived style of this text style with a given font size (Java's <code>deriveStyle(float)</code>: a size and an
     * alignment are both numbers here, so each has its own name).
     * @java deriveStyle(float)
     */
    public deriveStyleWithFontSize(fontSize: number): TextStyle {
        return this.getFontSize() === fontSize
            ? this
            : this.getInstance(this.getFontName(), fontSize, this.isBold(), this.isItalic(), this.getAlignment());
    }

    /**
     * Returns a derived style of this text style with a given alignment (Java's <code>deriveStyle(Alignment)</code>).
     * @java deriveStyle(com.eteks.sweethome3d.model.TextStyle.Alignment)
     */
    public deriveStyleWithAlignment(alignment: TextStyle.Alignment | null): TextStyle {
        return this.getAlignment() === alignment
            ? this
            : this.getInstance(this.getFontName(), this.getFontSize(), this.isBold(), this.isItalic(), alignment);
    }

    /** Returns a derived style of this text style with a given bold style. */
    public deriveBoldStyle(bold: boolean): TextStyle {
        return this.isBold() === bold
            ? this
            : this.getInstance(this.getFontName(), this.getFontSize(), bold, this.isItalic(), this.getAlignment());
    }

    /** Returns a derived style of this text style with a given italic style. */
    public deriveItalicStyle(italic: boolean): TextStyle {
        return this.isItalic() === italic
            ? this
            : this.getInstance(this.getFontName(), this.getFontSize(), this.isBold(), italic, this.getAlignment());
    }

    /** Returns <code>true</code> if <code>object</code> is a text style with the same name, size, style and alignment. */
    public equals(object: unknown): boolean {
        return object instanceof TextStyle
            && object.fontName === this.fontName
            && object.fontSize === this.fontSize
            && object.bold === this.bold
            && object.italic === this.italic
            && object.alignment === this.alignment;
    }

    /** Returns a hash code for this text style, in Java's int arithmetic (docs/FORK.md, defect 23). */
    public hashCode(): number {
        let hashCode = Float.floatToIntBits(this.fontSize);
        if (this.fontName != null) {
            // java.lang.String.hashCode: 31 * h + c over the UTF-16 code units
            let nameHashCode = 0;
            for (let i = 0; i < this.fontName.length; i++) {
                nameHashCode = (31 * nameHashCode + this.fontName.charCodeAt(i)) | 0;
            }
            hashCode = (hashCode + nameHashCode) | 0;
        }
        if (this.bold) {
            hashCode = (hashCode + 1) | 0;
        }
        if (this.italic) {
            hashCode = (hashCode + 1) | 0;
        }
        // Java adds this.alignment.hashCode(), java.lang.Enum's identity hash, which Java leaves unspecified: 0 here for every
        // alignment; a null one throws, as Java's NullPointerException
        if (this.alignment == null) {
            throw new TypeError('Cannot invoke "TextStyle.Alignment.hashCode()" because "this.alignment" is null');
        }
        return hashCode;
    }
}

namespace TextStyle {
    /** The alignment of a text. */
    export enum Alignment {
        LEFT, CENTER, RIGHT
    }
}
