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
 * Create a print attributes for home from the given parameters.
 * @param {HomePrint.PaperOrientation} paperOrientation
 * @param {number} paperWidth
 * @param {number} paperHeight
 * @param {number} paperTopMargin
 * @param {number} paperLeftMargin
 * @param {number} paperBottomMargin
 * @param {number} paperRightMargin
 * @param {boolean} furniturePrinted
 * @param {boolean} planPrinted
 * @param {Level[]} printedLevels
 * @param {boolean} view3DPrinted
 * @param {number} planScale
 * @param {string} headerFormat
 * @param {string} footerFormat
 * @class
 * @author Emmanuel Puybaret
 */
class HomePrint {
    /*private*/ paperOrientation: HomePrint.PaperOrientation;

    /*private*/ paperWidth: number;

    /*private*/ paperHeight: number;

    /*private*/ paperTopMargin: number;

    /*private*/ paperLeftMargin: number;

    /*private*/ paperBottomMargin: number;

    /*private*/ paperRightMargin: number;

    /*private*/ furniturePrinted: boolean;

    /*private*/ planPrinted: boolean;

    /*private*/ printedLevels: Array<Level>;

    /*private*/ view3DPrinted: boolean;

    /*private*/ planScale: number;

    /*private*/ headerFormat: string;

    /*private*/ footerFormat: string;

    /**
     * Creates a print attributes for home from the given parameters, without printed levels.
     * @java HomePrint(com.eteks.sweethome3d.model.HomePrint.PaperOrientation,float,float,float,float,float,float,boolean,boolean,boolean,java.lang.Float,java.lang.String,java.lang.String)
     */
    public constructor(paperOrientation: HomePrint.PaperOrientation, paperWidth: number, paperHeight: number, paperTopMargin: number, paperLeftMargin: number, paperBottomMargin: number, paperRightMargin: number, furniturePrinted: boolean, planPrinted: boolean, view3DPrinted: boolean, planScale: number, headerFormat: string, footerFormat: string);
    /**
     * Creates a print attributes for home from the given parameters.
     * @java HomePrint(com.eteks.sweethome3d.model.HomePrint.PaperOrientation,float,float,float,float,float,float,boolean,boolean,java.util.List,boolean,java.lang.Float,java.lang.String,java.lang.String)
     */
    public constructor(paperOrientation: HomePrint.PaperOrientation, paperWidth: number, paperHeight: number, paperTopMargin: number, paperLeftMargin: number, paperBottomMargin: number, paperRightMargin: number, furniturePrinted: boolean, planPrinted: boolean, printedLevels: Array<Level>, view3DPrinted: boolean, planScale: number, headerFormat: string, footerFormat: string);
    public constructor(paperOrientation: HomePrint.PaperOrientation, paperWidth: number, paperHeight: number, paperTopMargin: number, paperLeftMargin: number, paperBottomMargin: number, paperRightMargin: number, furniturePrinted: boolean, planPrinted: boolean, printedLevels: Array<Level> | boolean, view3DPrinted: boolean | number, planScale: number | string, headerFormat: string, footerFormat?: string) {
        // The parameters are those of the 14-argument shape; the 13-argument shape's last four arguments are moved one place on
        // and its printed levels are null, as its this(...) call gives them (HP:69-70)
        if (arguments.length === 13) {
            footerFormat = headerFormat;
            headerFormat = <string>planScale;
            planScale = <number>view3DPrinted;
            view3DPrinted = <boolean>printedLevels;
            printedLevels = null;
        } else {
            // HP:77-90: each argument in its place
        }
        this.paperOrientation = paperOrientation;
        this.paperWidth = paperWidth;
        this.paperHeight = paperHeight;
        this.paperTopMargin = paperTopMargin;
        this.paperLeftMargin = paperLeftMargin;
        this.paperBottomMargin = paperBottomMargin;
        this.paperRightMargin = paperRightMargin;
        this.furniturePrinted = furniturePrinted;
        this.planPrinted = planPrinted;
        // HP:100-102: Java keeps an unmodifiable view of the list; JSweet's representation of a List is an array, so a copy
        // (no caller changes the list it passed, as for TexturesCatalog's lists, docs/FORK.md defect 29's note)
        this.printedLevels = printedLevels != null ? (<Array<Level>>printedLevels).slice(0) : null;
        this.view3DPrinted = <boolean>view3DPrinted;
        this.planScale = <number>planScale;
        this.headerFormat = headerFormat;
        this.footerFormat = footerFormat;
    }

    /**
     * Returns the paper orientation.
     * @return {HomePrint.PaperOrientation}
     */
    public getPaperOrientation(): HomePrint.PaperOrientation {
        return this.paperOrientation;
    }

    /**
     * Returns the margin at paper bottom in 1/72nds of an inch.
     * @return {number}
     */
    public getPaperBottomMargin(): number {
        return this.paperBottomMargin;
    }

    /**
     * Returns the paper height in 1/72nds of an inch.
     * @return {number}
     */
    public getPaperHeight(): number {
        return this.paperHeight;
    }

    /**
     * Returns the margin at paper left in 1/72nds of an inch.
     * @return {number}
     */
    public getPaperLeftMargin(): number {
        return this.paperLeftMargin;
    }

    /**
     * Returns the margin at paper right in 1/72nds of an inch.
     * @return {number}
     */
    public getPaperRightMargin(): number {
        return this.paperRightMargin;
    }

    /**
     * Returns the margin at paper top in 1/72nds of an inch.
     * @return {number}
     */
    public getPaperTopMargin(): number {
        return this.paperTopMargin;
    }

    /**
     * Returns the paper width in 1/72nds of an inch.
     * @return {number}
     */
    public getPaperWidth(): number {
        return this.paperWidth;
    }

    /**
     * Returns whether home furniture should be printed or not.
     * @return {boolean}
     */
    public isFurniturePrinted(): boolean {
        return this.furniturePrinted;
    }

    /**
     * Returns whether home plan should be printed or not.
     * @return {boolean}
     */
    public isPlanPrinted(): boolean {
        return this.planPrinted;
    }

    /**
     * Returns the printed levels or <code>null</code> if all levels should be printed.
     * @return {Level[]}
     */
    public getPrintedLevels(): Array<Level> {
        return this.printedLevels;
    }

    /**
     * Returns whether home 3D view should be printed or not.
     * @return {boolean}
     */
    public isView3DPrinted(): boolean {
        return this.view3DPrinted;
    }

    /**
     * Returns the scale used to print home plan or
     * <code>null</code> if no special scale is desired.
     * @return {number}
     */
    public getPlanScale(): number {
        return this.planScale;
    }

    /**
     * Returns the string format used to print page headers.
     * @return {string}
     */
    public getHeaderFormat(): string {
        return this.headerFormat;
    }

    /**
     * Returns the string format used to print page footers.
     * @return {string}
     */
    public getFooterFormat(): string {
        return this.footerFormat;
    }
}
HomePrint["__class"] = "com.eteks.sweethome3d.model.HomePrint";


namespace HomePrint {

    /**
     * Paper orientation.
     * @enum
     * @property {HomePrint.PaperOrientation} PORTRAIT
     * @property {HomePrint.PaperOrientation} LANDSCAPE
     * @property {HomePrint.PaperOrientation} REVERSE_LANDSCAPE
     * @class
     */
    export enum PaperOrientation {
        PORTRAIT, LANDSCAPE, REVERSE_LANDSCAPE
    }
}


