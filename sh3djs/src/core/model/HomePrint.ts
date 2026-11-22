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

    public constructor(paperOrientation?: any, paperWidth?: any, paperHeight?: any, paperTopMargin?: any, paperLeftMargin?: any, paperBottomMargin?: any, paperRightMargin?: any, furniturePrinted?: any, planPrinted?: any, printedLevels?: any, view3DPrinted?: any, planScale?: any, headerFormat?: any, footerFormat?: any) {
        if (((typeof paperOrientation === 'number') || paperOrientation === null) && ((typeof paperWidth === 'number') || paperWidth === null) && ((typeof paperHeight === 'number') || paperHeight === null) && ((typeof paperTopMargin === 'number') || paperTopMargin === null) && ((typeof paperLeftMargin === 'number') || paperLeftMargin === null) && ((typeof paperBottomMargin === 'number') || paperBottomMargin === null) && ((typeof paperRightMargin === 'number') || paperRightMargin === null) && ((typeof furniturePrinted === 'boolean') || furniturePrinted === null) && ((typeof planPrinted === 'boolean') || planPrinted === null) && ((printedLevels != null && (printedLevels instanceof Array)) || printedLevels === null) && ((typeof view3DPrinted === 'boolean') || view3DPrinted === null) && ((typeof planScale === 'number') || planScale === null) && ((typeof headerFormat === 'string') || headerFormat === null) && ((typeof footerFormat === 'string') || footerFormat === null)) {
            let __args = arguments;
            if (this.paperOrientation === undefined) { this.paperOrientation = null; } 
            if (this.paperWidth === undefined) { this.paperWidth = 0; } 
            if (this.paperHeight === undefined) { this.paperHeight = 0; } 
            if (this.paperTopMargin === undefined) { this.paperTopMargin = 0; } 
            if (this.paperLeftMargin === undefined) { this.paperLeftMargin = 0; } 
            if (this.paperBottomMargin === undefined) { this.paperBottomMargin = 0; } 
            if (this.paperRightMargin === undefined) { this.paperRightMargin = 0; } 
            if (this.furniturePrinted === undefined) { this.furniturePrinted = false; } 
            if (this.planPrinted === undefined) { this.planPrinted = false; } 
            if (this.printedLevels === undefined) { this.printedLevels = null; } 
            if (this.view3DPrinted === undefined) { this.view3DPrinted = false; } 
            if (this.planScale === undefined) { this.planScale = null; } 
            if (this.headerFormat === undefined) { this.headerFormat = null; } 
            if (this.footerFormat === undefined) { this.footerFormat = null; } 
            this.paperOrientation = paperOrientation;
            this.paperWidth = paperWidth;
            this.paperHeight = paperHeight;
            this.paperTopMargin = paperTopMargin;
            this.paperLeftMargin = paperLeftMargin;
            this.paperBottomMargin = paperBottomMargin;
            this.paperRightMargin = paperRightMargin;
            this.furniturePrinted = furniturePrinted;
            this.planPrinted = planPrinted;
            this.printedLevels = printedLevels != null ? /* unmodifiableList */printedLevels.slice(0) : null;
            this.view3DPrinted = view3DPrinted;
            this.planScale = planScale;
            this.headerFormat = headerFormat;
            this.footerFormat = footerFormat;
        } else if (((typeof paperOrientation === 'number') || paperOrientation === null) && ((typeof paperWidth === 'number') || paperWidth === null) && ((typeof paperHeight === 'number') || paperHeight === null) && ((typeof paperTopMargin === 'number') || paperTopMargin === null) && ((typeof paperLeftMargin === 'number') || paperLeftMargin === null) && ((typeof paperBottomMargin === 'number') || paperBottomMargin === null) && ((typeof paperRightMargin === 'number') || paperRightMargin === null) && ((typeof furniturePrinted === 'boolean') || furniturePrinted === null) && ((typeof planPrinted === 'boolean') || planPrinted === null) && ((typeof printedLevels === 'boolean') || printedLevels === null) && ((typeof view3DPrinted === 'number') || view3DPrinted === null) && ((typeof planScale === 'string') || planScale === null) && ((typeof headerFormat === 'string') || headerFormat === null) && footerFormat === undefined) {
            let __args = arguments;
            let view3DPrinted: any = __args[9];
            let planScale: any = __args[10];
            let headerFormat: any = __args[11];
            let footerFormat: any = __args[12];
            {
                let __args = arguments;
                let printedLevels: any = null;
                if (this.paperOrientation === undefined) { this.paperOrientation = null; } 
                if (this.paperWidth === undefined) { this.paperWidth = 0; } 
                if (this.paperHeight === undefined) { this.paperHeight = 0; } 
                if (this.paperTopMargin === undefined) { this.paperTopMargin = 0; } 
                if (this.paperLeftMargin === undefined) { this.paperLeftMargin = 0; } 
                if (this.paperBottomMargin === undefined) { this.paperBottomMargin = 0; } 
                if (this.paperRightMargin === undefined) { this.paperRightMargin = 0; } 
                if (this.furniturePrinted === undefined) { this.furniturePrinted = false; } 
                if (this.planPrinted === undefined) { this.planPrinted = false; } 
                if (this.printedLevels === undefined) { this.printedLevels = null; } 
                if (this.view3DPrinted === undefined) { this.view3DPrinted = false; } 
                if (this.planScale === undefined) { this.planScale = null; } 
                if (this.headerFormat === undefined) { this.headerFormat = null; } 
                if (this.footerFormat === undefined) { this.footerFormat = null; } 
                this.paperOrientation = paperOrientation;
                this.paperWidth = paperWidth;
                this.paperHeight = paperHeight;
                this.paperTopMargin = paperTopMargin;
                this.paperLeftMargin = paperLeftMargin;
                this.paperBottomMargin = paperBottomMargin;
                this.paperRightMargin = paperRightMargin;
                this.furniturePrinted = furniturePrinted;
                this.planPrinted = planPrinted;
                this.printedLevels = printedLevels != null ? /* unmodifiableList */printedLevels.slice(0) : null;
                this.view3DPrinted = view3DPrinted;
                this.planScale = planScale;
                this.headerFormat = headerFormat;
                this.footerFormat = footerFormat;
            }
            if (this.paperOrientation === undefined) { this.paperOrientation = null; } 
            if (this.paperWidth === undefined) { this.paperWidth = 0; } 
            if (this.paperHeight === undefined) { this.paperHeight = 0; } 
            if (this.paperTopMargin === undefined) { this.paperTopMargin = 0; } 
            if (this.paperLeftMargin === undefined) { this.paperLeftMargin = 0; } 
            if (this.paperBottomMargin === undefined) { this.paperBottomMargin = 0; } 
            if (this.paperRightMargin === undefined) { this.paperRightMargin = 0; } 
            if (this.furniturePrinted === undefined) { this.furniturePrinted = false; } 
            if (this.planPrinted === undefined) { this.planPrinted = false; } 
            if (this.printedLevels === undefined) { this.printedLevels = null; } 
            if (this.view3DPrinted === undefined) { this.view3DPrinted = false; } 
            if (this.planScale === undefined) { this.planScale = null; } 
            if (this.headerFormat === undefined) { this.headerFormat = null; } 
            if (this.footerFormat === undefined) { this.footerFormat = null; } 
        } else throw new Error('invalid overload');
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


