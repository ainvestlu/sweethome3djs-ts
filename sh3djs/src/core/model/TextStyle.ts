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
 * Creates a text style from its font's name, its size, style and alignment.
 * @param {string} fontName
 * @param {number} fontSize
 * @param {boolean} bold
 * @param {boolean} italic
 * @param {TextStyle.Alignment} alignment
 * @class
 * @author Emmanuel Puybaret
 */
class TextStyle {
    /*private*/ fontName: string;

    /*private*/ fontSize: number;

    /*private*/ bold: boolean;

    /*private*/ italic: boolean;

    /*private*/ alignment: TextStyle.Alignment;

    static textStylesCache: Array<TextStyle> = [];

    /**
     * Creates a text style from its font size and style, without font name, centered: TextStyle.java:47-53, where
     * <code>TextStyle(float)</code> is <code>this(fontSize, false, false)</code>.
     * @java TextStyle(float)
     * @java TextStyle(float,boolean,boolean)
     */
    public constructor(fontSize: number, bold?: boolean, italic?: boolean);
    /**
     * Creates a text style from its font's name, its size, style and alignment: TextStyle.java:59-82, where the 4-argument
     * shape is centered (<code>Alignment.CENTER</code>) and every public shape is cached (<code>cached</code> true); the
     * 6-argument shape is private in Java (the uncached styles of <code>getInstance</code>).
     * @java TextStyle(java.lang.String,float,boolean,boolean)
     * @java TextStyle(java.lang.String,float,boolean,boolean,com.eteks.sweethome3d.model.TextStyle.Alignment)
     * @java TextStyle(java.lang.String,float,boolean,boolean,com.eteks.sweethome3d.model.TextStyle.Alignment,boolean)
     */
    public constructor(fontName: string | null, fontSize: number, bold: boolean, italic: boolean, alignment?: TextStyle.Alignment | null, cached?: boolean);
    public constructor(fontNameOrSize: string | number | null, fontSizeOrBold?: number | boolean, boldOrItalic?: boolean, italic?: boolean,
                       alignment: TextStyle.Alignment | null = TextStyle.Alignment.CENTER, cached: boolean = true) {
        // a size first is TextStyle(float) or TextStyle(float, boolean, boolean): this(null, fontSize, bold, italic) (TJ:47-53)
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
        if (cached){
            TextStyle.textStylesCache.push(this);
        }
    }

    /**
     * Returns the text style instance matching the given parameters.
     * @param {string} fontName
     * @param {number} fontSize
     * @param {boolean} bold
     * @param {boolean} italic
     * @param {TextStyle.Alignment} alignment
     * @return {TextStyle}
     * @private
     */
    getInstance(fontName: string, fontSize: number, bold: boolean, italic: boolean, alignment: TextStyle.Alignment): TextStyle {
        const textStyle: TextStyle = new TextStyle(fontName, fontSize, bold, italic, alignment, false);
        for(let i: number = /* size */(<number>TextStyle.textStylesCache.length) - 1; i >= 0; i--) {{
            const cachedTextStyle: TextStyle = /* get *//* get */TextStyle.textStylesCache[i];
            if (cachedTextStyle == null){
                /* remove */TextStyle.textStylesCache.splice(i, 1)[0];
            } else if (cachedTextStyle.equals(textStyle)){
                return textStyle;
            }
        };}
        /* add */(TextStyle.textStylesCache.push(textStyle)>0);
        return textStyle;
    }

    /**
     * Returns the font name of this text style.
     * @return {string}
     */
    public getFontName(): string {
        return this.fontName;
    }

    /**
     * Returns the font size of this text style.
     * @return {number}
     */
    public getFontSize(): number {
        return this.fontSize;
    }

    /**
     * Returns whether this text style is bold or not.
     * @return {boolean}
     */
    public isBold(): boolean {
        return this.bold;
    }

    /**
     * Returns whether this text style is italic or not.
     * @return {boolean}
     */
    public isItalic(): boolean {
        return this.italic;
    }

    /**
     * Returns the alignment applied on text using this style.
     * @return {TextStyle.Alignment}
     */
    public getAlignment(): TextStyle.Alignment {
        return this.alignment;
    }

    /**
     * Returns a derived style of this text style with a given font name.
     * @param {string} fontName
     * @return {TextStyle}
     * @java deriveStyle(java.lang.String)
     */
    public deriveStyle(fontName: string | null): TextStyle {
        if (this.getFontName() === fontName || (fontName != null && (fontName === this.getFontName()))){
            return this;
        } else {
            return this.getInstance(fontName, this.getFontSize(), this.isBold(), this.isItalic(), this.getAlignment());
        }
    }

    /**
     * Returns a derived style of this text style with a given font size (TextStyle.java's <code>deriveStyle(float)</code>: a size
     * and an alignment are both numbers here, so each has its own name).
     * @param {number} fontSize
     * @return {TextStyle}
     * @java deriveStyle(float)
     */
    public deriveStyleWithFontSize(fontSize: number): TextStyle {
        if (this.getFontSize() === fontSize){
            return this;
        } else {
            return this.getInstance(this.getFontName(), fontSize, this.isBold(), this.isItalic(), this.getAlignment());
        }
    }

    /**
     * Returns a derived style of this text style with a given alignment (TextStyle.java's <code>deriveStyle(Alignment)</code>).
     * @param {TextStyle.Alignment} alignment
     * @return {TextStyle}
     * @java deriveStyle(com.eteks.sweethome3d.model.TextStyle.Alignment)
     */
    public deriveStyleWithAlignment(alignment: TextStyle.Alignment | null): TextStyle {
        if (this.getAlignment() === alignment){
            return this;
        } else {
            return this.getInstance(this.getFontName(), this.getFontSize(), this.isBold(), this.isItalic(), alignment);
        }
    }

    /**
     * Returns a derived style of this text style with a given bold style.
     * @param {boolean} bold
     * @return {TextStyle}
     */
    public deriveBoldStyle(bold: boolean): TextStyle {
        if (this.isBold() === bold){
            return this;
        } else {
            return this.getInstance(this.getFontName(), this.getFontSize(), bold, this.isItalic(), this.getAlignment());
        }
    }

    /**
     * Returns a derived style of this text style with a given italic style.
     * @param {boolean} italic
     * @return {TextStyle}
     */
    public deriveItalicStyle(italic: boolean): TextStyle {
        if (this.isItalic() === italic){
            return this;
        } else {
            return this.getInstance(this.getFontName(), this.getFontSize(), this.isBold(), italic, this.getAlignment());
        }
    }

    /**
     * Returns <code>true</code> if this text style is equal to <code>object</code>.
     * @param {Object} object
     * @return {boolean}
     */
    public equals(object: any): boolean {
        if (object != null && object instanceof <any>TextStyle){
            const textStyle: TextStyle = <TextStyle>object;
            return (textStyle.fontName === this.fontName || (textStyle.fontName != null && (textStyle.fontName === this.fontName))) && textStyle.fontSize === this.fontSize && textStyle.bold === this.bold && textStyle.italic === this.italic && textStyle.alignment === this.alignment;
        }
        return false;
    }

    /**
     * Returns a hash code for this text style, in Java's int arithmetic (docs/FORK.md, defect 23).
     * @return {number}
     */
    public hashCode(): number {
        let hashCode: number = Float.floatToIntBits(this.fontSize);
        if (this.fontName != null){
            // java.lang.String.hashCode: 31 * h + c over the UTF-16 code units
            let nameHashCode = 0;
            for (let i = 0; i < this.fontName.length; i++) {
                nameHashCode = (31 * nameHashCode + this.fontName.charCodeAt(i)) | 0;
            }
            hashCode = (hashCode + nameHashCode) | 0;
        }
        if (this.bold){
            hashCode = (hashCode + 1) | 0;
        }
        if (this.italic){
            hashCode = (hashCode + 1) | 0;
        }
        // Java adds this.alignment.hashCode(), java.lang.Enum's identity hash, which Java leaves unspecified: 0 here for every
        // alignment, as before; reading the alignment throws for a null one, as Java's NullPointerException
        this.alignment.valueOf();
        return hashCode;
    }
}
TextStyle["__class"] = "com.eteks.sweethome3d.model.TextStyle";


namespace TextStyle {

    export enum Alignment {
        LEFT, CENTER, RIGHT
    }
}


