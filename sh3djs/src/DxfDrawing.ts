/*
 * DxfDrawing.ts
 *
 * Written for sweethome3djs-ts (2026-12-28, no Java original): a drawing in the DXF format, that CAD programs open. Sweet Home 3D,
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com> (the code it extends).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 *
 * Upstream's notice, for the Sweet Home 3D code this file extends:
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
 * A drawing in the text form of DXF, release 12 (AC1009): the oldest one every CAD program opens. The points given are those of the plan, in centimetres with y down; the file's are
 * in metres with y up, as in a CAD program. The text of the file is in the code page 1252 (<code>toBytes</code>). Each entity is on a layer declared in the constructor.
 */
class DxfDrawing {
    private readonly layers: readonly DxfDrawing.Layer[];
    private readonly entities: string[] = [];
    private readonly low: number[] = [Infinity, Infinity];
    private readonly high: number[] = [-Infinity, -Infinity];
    private shift: number = 0;

    public constructor(layers: readonly DxfDrawing.Layer[]) {
        this.layers = layers;
    }

    /** Draws from now on <code>shift</code> centimetres to the right. */
    public setShift(shift: number): void {
        this.shift = shift;
    }

    public addPolyline(layer: string, points: readonly number[][], closed: boolean): void {
        this.add("POLYLINE", layer, [[66, "1"], [10, "0"], [20, "0"], [30, "0"], [70, closed ? "1" : "0"]]);
        for (const point of points) {
            this.add("VERTEX", layer, this.at(10, point));
        }
        this.add("SEQEND", layer, []);
    }

    public addLine(layer: string, start: number[], end: number[]): void {
        this.add("LINE", layer, this.at(10, start).concat(this.at(11, end)));
    }

    public addCircle(layer: string, center: number[], radius: number): void {
        this.add("CIRCLE", layer, this.at(10, center).concat([[40, DxfDrawing.metres(radius)]]));
    }

    /** An arc between two angles of the plan, in radians and clockwise as it shows them, whichever comes first. */
    public addArc(layer: string, center: number[], radius: number, from: number, to: number): void {
        const degrees = [from, to].map((angle: number): number => -angle * 180 / Math.PI).sort((a: number, b: number): number => a - b);
        this.add("ARC", layer, this.at(10, center).concat([[40, DxfDrawing.metres(radius)], [50, DxfDrawing.number(degrees[0])], [51, DxfDrawing.number(degrees[1])]]));
    }

    /** A line of text whose middle is <code>center</code>, <code>height</code> centimetres high, turned by <code>angle</code> as the plan turns it; nothing for an empty one. */
    public addText(layer: string, center: number[], height: number, text: string, angle: number = 0): void {
        if (text === "") {
            return;
        }
        this.add("TEXT", layer, this.at(10, center).concat([[40, DxfDrawing.metres(height)], [1, DxfDrawing.encode(text)], [50, DxfDrawing.number(-angle * 180 / Math.PI)], [72, "1"], [73, "2"]],
            this.at(11, center)));
    }

    public toString(): string {
        const low = this.entities.length === 0 ? [0, 0] : this.low;
        const high = this.entities.length === 0 ? [0, 0] : this.high;
        const lines: string[] = [];
        const put = (...tags: DxfDrawing.Tag[]): void => {
            lines.push(DxfDrawing.write(tags));
        };
        put([0, "SECTION"], [2, "HEADER"], [9, "$ACADVER"], [1, "AC1009"], [9, "$DWGCODEPAGE"], [3, "ANSI_1252"], [9, "$INSBASE"], [10, "0"], [20, "0"], [30, "0"]);
        put([9, "$EXTMIN"], [10, DxfDrawing.number(low[0])], [20, DxfDrawing.number(low[1])], [30, "0"]);
        put([9, "$EXTMAX"], [10, DxfDrawing.number(high[0])], [20, DxfDrawing.number(high[1])], [30, "0"], [0, "ENDSEC"]);
        put([0, "SECTION"], [2, "TABLES"], [0, "TABLE"], [2, "LTYPE"], [70, "2"]);
        put([0, "LTYPE"], [2, "CONTINUOUS"], [70, "0"], [3, "Solid"], [72, "65"], [73, "0"], [40, "0"]);
        put([0, "LTYPE"], [2, "DASHED"], [70, "0"], [3, "Dashed"], [72, "65"], [73, "2"], [40, "0.15"], [49, "0.1"], [49, "-0.05"], [0, "ENDTAB"]);
        put([0, "TABLE"], [2, "LAYER"], [70, String(this.layers.length + 1)], [0, "LAYER"], [2, "0"], [70, "0"], [62, "7"], [6, "CONTINUOUS"]);
        for (const layer of this.layers) {
            put([0, "LAYER"], [2, layer.name], [70, "0"], [62, String(layer.color)], [6, layer.dashed ? "DASHED" : "CONTINUOUS"]);
        }
        put([0, "ENDTAB"], [0, "TABLE"], [2, "STYLE"], [70, "1"]);
        put([0, "STYLE"], [2, "STANDARD"], [70, "0"], [40, "0"], [41, "1"], [50, "0"], [71, "0"], [42, "0.2"], [3, "txt"], [4, ""], [0, "ENDTAB"], [0, "ENDSEC"]);
        put([0, "SECTION"], [2, "BLOCKS"], [0, "ENDSEC"], [0, "SECTION"], [2, "ENTITIES"]);
        return lines.concat(this.entities).join("") + DxfDrawing.write([[0, "ENDSEC"], [0, "EOF"]]);
    }

    private add(type: string, layer: string, tags: DxfDrawing.Tag[]): void {
        // On a dashed layer the lines that lead somewhere are dashed (the polylines), not the symbols
        const solid: DxfDrawing.Tag[] = ["LINE", "CIRCLE", "ARC"].indexOf(type) >= 0 && this.layers.some((each: DxfDrawing.Layer): boolean => each.dashed && each.name === layer)
            ? [[6, "CONTINUOUS"]] : [];
        this.entities.push(DxfDrawing.write(([[0, type], [8, layer]] as DxfDrawing.Tag[]).concat(solid, tags)));
    }

    /** The tags of a point, whose codes are <code>code</code>, 10 more and 20 more. */
    private at(code: number, point: number[]): DxfDrawing.Tag[] {
        const place = [(point[0] + this.shift) / 100, -point[1] / 100];
        for (let i = 0; i < 2; i++) {
            this.low[i] = Math.min(this.low[i], place[i]);
            this.high[i] = Math.max(this.high[i], place[i]);
        }
        return [[code, DxfDrawing.number(place[0])], [code + 10, DxfDrawing.number(place[1])], [code + 20, "0"]];
    }

    /** The bytes of the text of a file. */
    public static toBytes(text: string): Uint8Array<ArrayBuffer> {
        const bytes = new Uint8Array(text.length);
        for (let i = 0; i < text.length; i++) {
            bytes[i] = text.charCodeAt(i);
        }
        return bytes;
    }

    /** The length of a line that goes <code>dx</code> and <code>dy</code> far. */
    public static distance(dx: number, dy: number): number {
        return Math.sqrt(dx * dx + dy * dy);
    }

    private static metres(centimetres: number): string {
        return DxfDrawing.number(centimetres / 100);
    }

    private static number(value: number): string {
        return String(Math.round(value * 10000) / 10000 + 0);
    }

    /** One line of the code page 1252, whatever the text: the characters it lacks by their code, no line break that would end the value, no control code of CAD texts (%%, ^). */
    private static encode(text: string): string {
        return text.replace(/[\x00-\x1f\x7f]+/g, " ").replace(/%%/g, "% %").replace(/\^/g, "^ ").replace(/[^\x20-\x7e\xa0-\xff]/g, (character: string): string =>
            "\\U+" + ("000" + character.charCodeAt(0).toString(16).toUpperCase()).slice(-4));
    }

    private static write(tags: readonly DxfDrawing.Tag[]): string {
        return tags.map((tag: DxfDrawing.Tag): string => tag[0] + "\r\n" + tag[1] + "\r\n").join("");
    }
}

namespace DxfDrawing {
    /** A group code and its value. */
    export type Tag = [number, string];

    /** A layer, with its colour in the numbers of CAD programs (1 red, 2 yellow, 3 green, 4 cyan, 5 blue, 6 magenta, 7 black or white...). */
    export interface Layer {
        readonly name: string;
        readonly color: number;
        readonly dashed: boolean;
    }
}
