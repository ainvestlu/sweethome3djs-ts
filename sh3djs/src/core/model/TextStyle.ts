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

    static textStylesCache: Array<TextStyle>; public static textStylesCache_$LI$(): Array<TextStyle> { if (TextStyle.textStylesCache == null) { TextStyle.textStylesCache = []; }  return TextStyle.textStylesCache; }

    public constructor(fontName?: any, fontSize?: any, bold?: any, italic?: any, alignment?: any, cached?: any) {
        if (((typeof fontName === 'string') || fontName === null) && ((typeof fontSize === 'number') || fontSize === null) && ((typeof bold === 'boolean') || bold === null) && ((typeof italic === 'boolean') || italic === null) && ((typeof alignment === 'number') || alignment === null) && ((typeof cached === 'boolean') || cached === null)) {
            let __args = arguments;
            if (this.fontName === undefined) { this.fontName = null; } 
            if (this.fontSize === undefined) { this.fontSize = 0; } 
            if (this.bold === undefined) { this.bold = false; } 
            if (this.italic === undefined) { this.italic = false; } 
            if (this.alignment === undefined) { this.alignment = null; } 
            this.fontName = fontName;
            this.fontSize = fontSize;
            this.bold = bold;
            this.italic = italic;
            this.alignment = alignment;
            if (cached){
                /* add */(TextStyle.textStylesCache_$LI$().push(this)>0);
            }
        } else if (((typeof fontName === 'string') || fontName === null) && ((typeof fontSize === 'number') || fontSize === null) && ((typeof bold === 'boolean') || bold === null) && ((typeof italic === 'boolean') || italic === null) && ((typeof alignment === 'number') || alignment === null) && cached === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let cached: any = true;
                if (this.fontName === undefined) { this.fontName = null; } 
                if (this.fontSize === undefined) { this.fontSize = 0; } 
                if (this.bold === undefined) { this.bold = false; } 
                if (this.italic === undefined) { this.italic = false; } 
                if (this.alignment === undefined) { this.alignment = null; } 
                this.fontName = fontName;
                this.fontSize = fontSize;
                this.bold = bold;
                this.italic = italic;
                this.alignment = alignment;
                if (cached){
                    /* add */(TextStyle.textStylesCache_$LI$().push(this)>0);
                }
            }
            if (this.fontName === undefined) { this.fontName = null; } 
            if (this.fontSize === undefined) { this.fontSize = 0; } 
            if (this.bold === undefined) { this.bold = false; } 
            if (this.italic === undefined) { this.italic = false; } 
            if (this.alignment === undefined) { this.alignment = null; } 
        } else if (((typeof fontName === 'string') || fontName === null) && ((typeof fontSize === 'number') || fontSize === null) && ((typeof bold === 'boolean') || bold === null) && ((typeof italic === 'boolean') || italic === null) && alignment === undefined && cached === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let alignment: any = TextStyle.Alignment.CENTER;
                {
                    let __args = arguments;
                    let cached: any = true;
                    if (this.fontName === undefined) { this.fontName = null; } 
                    if (this.fontSize === undefined) { this.fontSize = 0; } 
                    if (this.bold === undefined) { this.bold = false; } 
                    if (this.italic === undefined) { this.italic = false; } 
                    if (this.alignment === undefined) { this.alignment = null; } 
                    this.fontName = fontName;
                    this.fontSize = fontSize;
                    this.bold = bold;
                    this.italic = italic;
                    this.alignment = alignment;
                    if (cached){
                        /* add */(TextStyle.textStylesCache_$LI$().push(this)>0);
                    }
                }
                if (this.fontName === undefined) { this.fontName = null; } 
                if (this.fontSize === undefined) { this.fontSize = 0; } 
                if (this.bold === undefined) { this.bold = false; } 
                if (this.italic === undefined) { this.italic = false; } 
                if (this.alignment === undefined) { this.alignment = null; } 
            }
            if (this.fontName === undefined) { this.fontName = null; } 
            if (this.fontSize === undefined) { this.fontSize = 0; } 
            if (this.bold === undefined) { this.bold = false; } 
            if (this.italic === undefined) { this.italic = false; } 
            if (this.alignment === undefined) { this.alignment = null; } 
        } else if (((typeof fontName === 'number') || fontName === null) && ((typeof fontSize === 'boolean') || fontSize === null) && ((typeof bold === 'boolean') || bold === null) && italic === undefined && alignment === undefined && cached === undefined) {
            let __args = arguments;
            let fontSize: any = __args[0];
            let bold: any = __args[1];
            let italic: any = __args[2];
            {
                let __args = arguments;
                let fontName: any = null;
                {
                    let __args = arguments;
                    let alignment: any = TextStyle.Alignment.CENTER;
                    {
                        let __args = arguments;
                        let cached: any = true;
                        if (this.fontName === undefined) { this.fontName = null; } 
                        if (this.fontSize === undefined) { this.fontSize = 0; } 
                        if (this.bold === undefined) { this.bold = false; } 
                        if (this.italic === undefined) { this.italic = false; } 
                        if (this.alignment === undefined) { this.alignment = null; } 
                        this.fontName = fontName;
                        this.fontSize = fontSize;
                        this.bold = bold;
                        this.italic = italic;
                        this.alignment = alignment;
                        if (cached){
                            /* add */(TextStyle.textStylesCache_$LI$().push(this)>0);
                        }
                    }
                    if (this.fontName === undefined) { this.fontName = null; } 
                    if (this.fontSize === undefined) { this.fontSize = 0; } 
                    if (this.bold === undefined) { this.bold = false; } 
                    if (this.italic === undefined) { this.italic = false; } 
                    if (this.alignment === undefined) { this.alignment = null; } 
                }
                if (this.fontName === undefined) { this.fontName = null; } 
                if (this.fontSize === undefined) { this.fontSize = 0; } 
                if (this.bold === undefined) { this.bold = false; } 
                if (this.italic === undefined) { this.italic = false; } 
                if (this.alignment === undefined) { this.alignment = null; } 
            }
            if (this.fontName === undefined) { this.fontName = null; } 
            if (this.fontSize === undefined) { this.fontSize = 0; } 
            if (this.bold === undefined) { this.bold = false; } 
            if (this.italic === undefined) { this.italic = false; } 
            if (this.alignment === undefined) { this.alignment = null; } 
        } else if (((typeof fontName === 'number') || fontName === null) && fontSize === undefined && bold === undefined && italic === undefined && alignment === undefined && cached === undefined) {
            let __args = arguments;
            let fontSize: any = __args[0];
            {
                let __args = arguments;
                let bold: any = false;
                let italic: any = false;
                {
                    let __args = arguments;
                    let fontName: any = null;
                    {
                        let __args = arguments;
                        let alignment: any = TextStyle.Alignment.CENTER;
                        {
                            let __args = arguments;
                            let cached: any = true;
                            if (this.fontName === undefined) { this.fontName = null; } 
                            if (this.fontSize === undefined) { this.fontSize = 0; } 
                            if (this.bold === undefined) { this.bold = false; } 
                            if (this.italic === undefined) { this.italic = false; } 
                            if (this.alignment === undefined) { this.alignment = null; } 
                            this.fontName = fontName;
                            this.fontSize = fontSize;
                            this.bold = bold;
                            this.italic = italic;
                            this.alignment = alignment;
                            if (cached){
                                /* add */(TextStyle.textStylesCache_$LI$().push(this)>0);
                            }
                        }
                        if (this.fontName === undefined) { this.fontName = null; } 
                        if (this.fontSize === undefined) { this.fontSize = 0; } 
                        if (this.bold === undefined) { this.bold = false; } 
                        if (this.italic === undefined) { this.italic = false; } 
                        if (this.alignment === undefined) { this.alignment = null; } 
                    }
                    if (this.fontName === undefined) { this.fontName = null; } 
                    if (this.fontSize === undefined) { this.fontSize = 0; } 
                    if (this.bold === undefined) { this.bold = false; } 
                    if (this.italic === undefined) { this.italic = false; } 
                    if (this.alignment === undefined) { this.alignment = null; } 
                }
                if (this.fontName === undefined) { this.fontName = null; } 
                if (this.fontSize === undefined) { this.fontSize = 0; } 
                if (this.bold === undefined) { this.bold = false; } 
                if (this.italic === undefined) { this.italic = false; } 
                if (this.alignment === undefined) { this.alignment = null; } 
            }
            if (this.fontName === undefined) { this.fontName = null; } 
            if (this.fontSize === undefined) { this.fontSize = 0; } 
            if (this.bold === undefined) { this.bold = false; } 
            if (this.italic === undefined) { this.italic = false; } 
            if (this.alignment === undefined) { this.alignment = null; } 
        } else throw new Error('invalid overload');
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
        for(let i: number = /* size */(<number>TextStyle.textStylesCache_$LI$().length) - 1; i >= 0; i--) {{
            const cachedTextStyle: TextStyle = /* get *//* get */TextStyle.textStylesCache_$LI$()[i];
            if (cachedTextStyle == null){
                /* remove */TextStyle.textStylesCache_$LI$().splice(i, 1)[0];
            } else if (cachedTextStyle.equals(textStyle)){
                return textStyle;
            }
        };}
        /* add */(TextStyle.textStylesCache_$LI$().push(textStyle)>0);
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

    public deriveStyle$java_lang_String(fontName: string): TextStyle {
        if (this.getFontName() === fontName || (fontName != null && (fontName === this.getFontName()))){
            return this;
        } else {
            return this.getInstance(fontName, this.getFontSize(), this.isBold(), this.isItalic(), this.getAlignment());
        }
    }

    /**
     * Returns a derived style of this text style with a given font name.
     * @param {string} fontName
     * @return {TextStyle}
     */
    public deriveStyle(fontName?: any): TextStyle {
        if (((typeof fontName === 'string') || fontName === null)) {
            return <any>this.deriveStyle$java_lang_String(fontName);
        } else if (((typeof fontName === 'number' && TextStyle.Alignment[fontName] !== undefined) || fontName === null)) {
            // TextStyle.Alignment is a number in JS: only one of its values is an alignment, any other number is a size
            // (TextStyle.java:164 at bb90e71, deriveStyle(float), was never reached; docs/FORK.md, "Defects fixed after the conversion")
            return <any>this.deriveStyle$com_eteks_sweethome3d_model_TextStyle_Alignment(fontName);
        } else if (((typeof fontName === 'number') || fontName === null)) {
            return <any>this.deriveStyle$float(fontName);
        } else throw new Error('invalid overload');
    }

    public deriveStyle$float(fontSize: number): TextStyle {
        if (this.getFontSize() === fontSize){
            return this;
        } else {
            return this.getInstance(this.getFontName(), fontSize, this.isBold(), this.isItalic(), this.getAlignment());
        }
    }

    public deriveStyle$com_eteks_sweethome3d_model_TextStyle_Alignment(alignment: TextStyle.Alignment): TextStyle {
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


