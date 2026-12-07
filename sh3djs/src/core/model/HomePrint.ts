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
 * The print attributes for a home.
 * @author Emmanuel Puybaret
 */
class HomePrint {
    public static readonly __class: string = "com.eteks.sweethome3d.model.HomePrint";

    private readonly paperOrientation: HomePrint.PaperOrientation | null;

    private readonly paperWidth: number;

    private readonly paperHeight: number;

    private readonly paperTopMargin: number;

    private readonly paperLeftMargin: number;

    private readonly paperBottomMargin: number;

    private readonly paperRightMargin: number;

    private readonly furniturePrinted: boolean;

    private readonly planPrinted: boolean;

    private readonly printedLevels: Level[] | null;

    private readonly view3DPrinted: boolean;

    private readonly planScale: number | null;

    private readonly headerFormat: string | null;

    private readonly footerFormat: string | null;

    /**
     * Creates a print attributes for home from the given parameters, with no list of printed levels (all levels printed).
     * @java HomePrint(com.eteks.sweethome3d.model.HomePrint.PaperOrientation,float,float,float,float,float,float,boolean,boolean,boolean,java.lang.Float,java.lang.String,java.lang.String)
     */
    public constructor(paperOrientation: HomePrint.PaperOrientation | null, paperWidth: number, paperHeight: number,
                       paperTopMargin: number, paperLeftMargin: number, paperBottomMargin: number, paperRightMargin: number,
                       furniturePrinted: boolean, planPrinted: boolean, view3DPrinted: boolean, planScale: number | null,
                       headerFormat: string | null, footerFormat: string | null);
    /**
     * Creates a print attributes for home from the given parameters.
     * @java HomePrint(com.eteks.sweethome3d.model.HomePrint.PaperOrientation,float,float,float,float,float,float,boolean,boolean,java.util.List,boolean,java.lang.Float,java.lang.String,java.lang.String)
     */
    public constructor(paperOrientation: HomePrint.PaperOrientation | null, paperWidth: number, paperHeight: number,
                       paperTopMargin: number, paperLeftMargin: number, paperBottomMargin: number, paperRightMargin: number,
                       furniturePrinted: boolean, planPrinted: boolean, printedLevels: Level[] | null, view3DPrinted: boolean,
                       planScale: number | null, headerFormat: string | null, footerFormat: string | null);
    public constructor(paperOrientation: HomePrint.PaperOrientation | null, paperWidth: number, paperHeight: number,
                       paperTopMargin: number, paperLeftMargin: number, paperBottomMargin: number, paperRightMargin: number,
                       furniturePrinted: boolean, planPrinted: boolean, printedLevels: Level[] | boolean | null,
                       view3DPrinted: boolean | number | null, planScale: number | string | null, headerFormat: string | null,
                       footerFormat?: string | null) {
        // The parameters are those of the 14-argument shape; the 13-argument shape's last four arguments move one place on
        // and its printed levels are null, as its this(...) call gives them (HomePrint.java:69-70)
        if (arguments.length === 13) {
            footerFormat = headerFormat;
            headerFormat = planScale as string | null;
            planScale = view3DPrinted as number | null;
            view3DPrinted = printedLevels as boolean;
            printedLevels = null;
        } else {
            // HomePrint.java:77-90: each argument in its place
        }
        // the float and Float parameters of both Java constructors (HP:57-62, :66, :78-83, :88): a double that is not a float is its float
        // (docs/FORK.md, defect 402)
        this.paperOrientation = paperOrientation;
        this.paperWidth = Math.fround(paperWidth);
        this.paperHeight = Math.fround(paperHeight);
        this.paperTopMargin = Math.fround(paperTopMargin);
        this.paperLeftMargin = Math.fround(paperLeftMargin);
        this.paperBottomMargin = Math.fround(paperBottomMargin);
        this.paperRightMargin = Math.fround(paperRightMargin);
        this.furniturePrinted = furniturePrinted;
        this.planPrinted = planPrinted;
        // Java keeps an unmodifiable view of the list (HomePrint.java:100-102); the JS edition keeps a copy, its array form of a
        // List (no caller changes the list it passed)
        this.printedLevels = printedLevels != null ? (printedLevels as Level[]).slice(0) : null;
        this.view3DPrinted = view3DPrinted as boolean;
        this.planScale = planScale == null ? null : Math.fround(planScale as number);
        this.headerFormat = headerFormat;
        this.footerFormat = footerFormat as string | null;
    }

    /** Returns the paper orientation. */
    public getPaperOrientation(): HomePrint.PaperOrientation | null {
        return this.paperOrientation;
    }

    /** Returns the margin at paper bottom in 1/72nds of an inch. */
    public getPaperBottomMargin(): number {
        return this.paperBottomMargin;
    }

    /** Returns the paper height in 1/72nds of an inch. */
    public getPaperHeight(): number {
        return this.paperHeight;
    }

    /** Returns the margin at paper left in 1/72nds of an inch. */
    public getPaperLeftMargin(): number {
        return this.paperLeftMargin;
    }

    /** Returns the margin at paper right in 1/72nds of an inch. */
    public getPaperRightMargin(): number {
        return this.paperRightMargin;
    }

    /** Returns the margin at paper top in 1/72nds of an inch. */
    public getPaperTopMargin(): number {
        return this.paperTopMargin;
    }

    /** Returns the paper width in 1/72nds of an inch. */
    public getPaperWidth(): number {
        return this.paperWidth;
    }

    /** Returns whether home furniture should be printed or not. */
    public isFurniturePrinted(): boolean {
        return this.furniturePrinted;
    }

    /** Returns whether home plan should be printed or not. */
    public isPlanPrinted(): boolean {
        return this.planPrinted;
    }

    /** Returns the printed levels or <code>null</code> if all levels should be printed. */
    public getPrintedLevels(): Level[] | null {
        return this.printedLevels;
    }

    /** Returns whether home 3D view should be printed or not. */
    public isView3DPrinted(): boolean {
        return this.view3DPrinted;
    }

    /** Returns the scale used to print home plan or <code>null</code> if no special scale is desired. */
    public getPlanScale(): number | null {
        return this.planScale;
    }

    /** Returns the string format used to print page headers. */
    public getHeaderFormat(): string | null {
        return this.headerFormat;
    }

    /** Returns the string format used to print page footers. */
    public getFooterFormat(): string | null {
        return this.footerFormat;
    }
}

namespace HomePrint {
    /** Paper orientation. */
    export enum PaperOrientation {
        PORTRAIT, LANDSCAPE, REVERSE_LANDSCAPE
    }
}
