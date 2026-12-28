/*
 * DxfServices.ts
 *
 * Written for sweethome3djs-ts (2026-12-28, no Java original): the installations the DXF plan proposes. Sweet Home 3D,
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
 * A first proposal of the installations of a floor, for someone to correct in a CAD program: the home says nothing about them. They follow from the rooms, the walls, the doors and
 * from what the names of the pieces say they are (a sink, an oven...). The rules are the constants below and the words of {@link DxfServices.WORDS}.
 */
class DxfServices {
    /** Along a wall there is a socket at least each so many centimetres. */
    private static readonly SOCKET_EVERY: number = 300;
    /** The shortest wall with a socket. */
    private static readonly SOCKET_WALL: number = 100;
    /** How far a socket is from water. */
    private static readonly DRY: number = 60;

    /** The words that say what a piece is, with no accents, in English, Spanish, French and German. */
    private static readonly WORDS: Record<DxfServices.Kind, RegExp> = {
        sink: DxfServices.words("sink|washbasin|basin|fregadero|lavabo|pica|evier|vasque|waschbecken|spule|spulbecken"),
        shower: DxfServices.words("shower|bathtub|ducha|banera|plato de ducha|douche|baignoire|dusche|badewanne"),
        toilet: DxfServices.words("toilet|wc|inodoro|toilettes|toilette|klo"),
        washer: DxfServices.words("washing machine|washer|dishwasher|lavadora|lavavajillas|lave-linge|lave-vaisselle|waschmaschine|geschirrspuler|spulmaschine"),
        boiler: DxfServices.words("water heater|boiler|calentador|termo|chauffe-eau|ballon d'eau chaude|warmwasserbereiter"),
        cooking: DxfServices.words("oven|stove|cooker|hob|cooktop|hood|fridge|refrigerator|freezer|horno|placa de coccion|vitroceramica|campana|frigorifico|nevera|congelador"
            + "|cuisiniere|plaque de cuisson|hotte|refrigerateur|backofen|herd|kochfeld|dunstabzugshaube|kuhlschrank"),
        air: DxfServices.words("air conditioner|air conditioning|unidad interior|unidad exterior|aire acondicionado|climatiseur|unite interieure|unite exterieure|klimaanlage|klimagerat")
    };
    private static readonly KITCHEN: RegExp = DxfServices.words("kitchen|cocina|mueble bajo|mueble alto|fregadero|isla|cuisine|evier|kuche|spule");
    private static readonly BATHROOM: RegExp = DxfServices.words("bathroom|bano|salle de bain|bad|badezimmer");
    private static readonly EQUIPMENT: RegExp = DxfServices.words("solar panel|placa solar|panel solar|panneau solaire|solarmodul|battery|bateria|inverter|inversor|water tank|deposito|pump|bomba");
    private static readonly DOOR: RegExp = DxfServices.words("doors?|puertas?|portes?|turen?");
    private static readonly WINDOW: RegExp = DxfServices.words("windows?|ventanas?|ventanal|fenetres?|fenster");

    private readonly drawing: DxfDrawing;
    private readonly names: Record<DxfTexts.Key, string>;
    private readonly words: DxfTexts.Words;
    private readonly floor: DxfPlan.Floor;
    private readonly used: Partial<Record<DxfTexts.Key, true>> = {};

    public constructor(drawing: DxfDrawing, names: Record<DxfTexts.Key, string>, words: DxfTexts.Words, floor: DxfPlan.Floor) {
        this.drawing = drawing;
        this.names = names;
        this.words = words;
        this.floor = floor;
    }

    /** Draws the installations, and under <code>place</code> the layers that have some, each with the note that it is a proposal. */
    public draw(place: number[]): void {
        const panel = this.drawPanel();
        this.drawSockets(panel);
        this.drawLights();
        this.drawWater();
        this.drawAir();
        DxfTexts.PROPOSED.filter((key: DxfTexts.Key): boolean => this.used[key] === true).forEach((key: DxfTexts.Key, i: number): void => {
            this.drawing.addText(this.names[key], [place[0], place[1] + 25 * i], 12, this.names[key] + ": " + this.words.proposal);
        });
    }

    /** The layer of a piece. */
    public static layerOf(piece: HomePieceOfFurniture): DxfTexts.Key {
        const name = DxfServices.nameOf(piece);
        if (piece.isDoorOrWindow()) {
            return DxfServices.DOOR.test(name) ? "door" : DxfServices.WINDOW.test(name) || piece.getElevation() >= DxfPlan.SILL ? "window" : "door";
        }
        const is = (kind: DxfServices.Kind): boolean => DxfServices.WORDS[kind].test(name);
        if (DxfServices.BATHROOM.test(name) || is("shower") || is("toilet")) {
            return "bathroom";
        }
        if (DxfServices.KITCHEN.test(name) || is("cooking") || is("washer")) {
            return "kitchen";
        }
        if (is("sink")) {
            return "bathroom";
        }
        return is("air") || is("boiler") || DxfServices.EQUIPMENT.test(name) ? "equipment" : "furniture";
    }

    /** The point of the plan <code>x</code> to the right and <code>y</code> to the front of the middle of a piece. */
    public static pointOf(piece: HomePieceOfFurniture, x: number, y: number): number[] {
        const [cos, sin] = [Math.cos(piece.getAngle()), Math.sin(piece.getAngle())];
        return [piece.getX() + x * cos - y * sin, piece.getY() + x * sin + y * cos];
    }

    /** Beside the first door that leads out, on its inner side; null with no such door. */
    private drawPanel(): number[] | null {
        for (const door of this.doors()) {
            const inner = this.besideDoor(door, 50);
            if (inner.length === 1) {
                const [x, y] = inner[0];
                this.drawing.addPolyline(this.names.power, [[x - 15, y - 5], [x + 15, y - 5], [x + 15, y + 5], [x - 15, y + 5]], true);
                this.write("power", [x, y - 14], this.words.panel);
                return inner[0];
            }
        }
        return null;
    }

    /** Sockets along the walls inside, then what needs a line of its own, all fed from the panel. */
    private drawSockets(panel: number[] | null): void {
        const sockets: number[][] = [];
        for (const wall of this.floor.walls) {
            for (const side of DxfPlan.sidesOf(wall)) {
                const length = DxfServices.lengthOf(side);
                const count = length < DxfServices.SOCKET_WALL ? 0 : Math.ceil(length / DxfServices.SOCKET_EVERY);
                for (let i = 0; i < count; i++) {
                    const [x, y] = DxfServices.along(side, length * (i + 0.5) / count);
                    const [centerX, centerY] = DxfServices.along(DxfServices.axisOf(wall), DxfServices.lengthOf(DxfServices.axisOf(wall)) * (i + 0.5) / count);
                    const out = Math.atan2(y - centerY, x - centerX);
                    if (this.isFree([x + 5 * Math.cos(out), y + 5 * Math.sin(out)])) {
                        this.drawing.addArc(this.names.power, [x, y], 8, out - Math.PI / 2, out + Math.PI / 2);
                        this.drawing.addLine(this.names.power, [x + 8 * Math.cos(out), y + 8 * Math.sin(out)], [x + 14 * Math.cos(out), y + 14 * Math.sin(out)]);
                        sockets.push([x, y]);
                    }
                }
            }
        }
        this.drawRun("power", panel, sockets, 0);
        for (const piece of this.piecesOf("cooking", "washer", "boiler", "air")) {
            const point = DxfServices.pointOf(piece, 15, -piece.getDepth() / 2);
            this.drawing.addCircle(this.names.power, point, 6);
            this.used.power = true;
            this.drawRun("power", panel, [point], 0);
        }
        this.used.power = this.used.power || sockets.length > 0 || undefined;
    }

    /** The lamps of the home, or one in the middle of a room with none, and a switch by each door of the room; those of a room with no door are switched with the nearest others. */
    private drawLights(): void {
        const switched: number[][] = [];
        const unswitched: number[][][] = [];
        for (const room of this.floor.rooms) {
            const inRoom = (point: number[]): boolean => room.containsPoint(point[0], point[1], 0);
            const lamps = this.floor.pieces.filter((piece: HomePieceOfFurniture): boolean => piece instanceof HomeLight)
                .map((piece: HomePieceOfFurniture): number[] => [piece.getX(), piece.getY()]).filter(inRoom);
            const places = lamps.length > 0 ? lamps : [[room.getXCenter(), room.getYCenter()]];
            this.used.light = true;
            for (const [x, y] of places) {
                this.drawing.addCircle(this.names.light, [x, y], 12);
                this.drawing.addLine(this.names.light, [x - 8.5, y - 8.5], [x + 8.5, y + 8.5]);
                this.drawing.addLine(this.names.light, [x - 8.5, y + 8.5], [x + 8.5, y - 8.5]);
            }
            let switches = 0;
            for (const door of this.doors()) {
                for (const place of this.besideDoor(door, 15).filter(inRoom)) {
                    this.drawing.addCircle(this.names.light, place, 5);
                    this.drawRun("light", place, places, 0);
                    switches++;
                }
            }
            if (switches > 0) {
                switched.push(...places);
            } else {
                unswitched.push(places);
            }
        }
        if (switched.length > 0) {
            for (const places of unswitched) {
                const far = (lamp: number[]): number => DxfDrawing.distance(lamp[0] - places[0][0], lamp[1] - places[0][1]);
                this.drawRun("light", switched.reduce((nearest: number[], lamp: number[]): number[] => far(lamp) < far(nearest) ? lamp : nearest), places, 0);
            }
        }
    }

    /** Cold and hot water to the back of what takes them, and the drains, from the point of the outer walls nearest to one of them. */
    private drawWater(): void {
        const wet = this.wetPieces().concat(this.piecesOf("boiler"));
        if (wet.length === 0) {
            return;
        }
        const back = (across: number) => (piece: HomePieceOfFurniture): number[] => DxfServices.pointOf(piece, across, -piece.getDepth() / 2 + 5);
        const entry = this.entryOf(wet.map(back(0)));
        const [x, y] = entry;
        this.drawing.addPolyline(this.names.cold, [[x - 8, y - 8], [x + 8, y - 8], [x + 8, y + 8], [x - 8, y + 8]], true);
        this.write("cold", [x, y - 20], this.words.supply);
        this.drawPoints("cold", wet.map(back(-6)), 3);
        this.drawRun("cold", entry, wet.map(back(-6)), 0);
        const boilers = this.piecesOf("boiler").map(back(6));
        const hot = this.piecesOf("sink", "shower").map(back(6));
        if (hot.length > 0) {
            this.drawPoints("hot", hot.concat(boilers), 3);
            this.drawRun("hot", boilers.length > 0 ? boilers[0] : null, hot, 4);
        }
        const drains = this.wetPieces().map((piece: HomePieceOfFurniture): number[] => [piece.getX(), piece.getY()]);
        if (drains.length > 0) {
            this.drawPoints("drain", drains, 5.5);
            this.drawRun("drain", [x + 30, y], drains, 0);
        }
    }

    private drawAir(): void {
        const units = this.piecesOf("air").map((piece: HomePieceOfFurniture): number[] => [piece.getX(), piece.getY()]);
        if (units.length > 1) {
            this.used.air = true;
            this.drawRun("air", null, units, 0);
        }
    }

    private drawPoints(key: DxfTexts.Key, points: readonly number[][], radius: number): void {
        this.used[key] = true;
        for (const point of points) {
            this.drawing.addCircle(this.names[key], point, radius);
        }
    }

    /** Lines square to the plan from <code>start</code> (or the first point) to the nearest point, from there to the nearest left, and so on; <code>aside</code> moves their corners. */
    private drawRun(key: DxfTexts.Key, start: number[] | null, points: readonly number[][], aside: number): void {
        const left = points.slice();
        let at = start != null ? start : left.shift();
        while (at !== undefined && left.length > 0) {
            const from = at;
            const distances = left.map((point: number[]): number => DxfDrawing.distance(point[0] - from[0], point[1] - from[1]));
            const [next] = left.splice(distances.indexOf(Math.min(...distances)), 1);
            this.drawing.addPolyline(this.names[key], [from, [next[0], from[1] + aside], next], false);
            at = next;
        }
    }

    private write(key: DxfTexts.Key, center: number[], text: string): void {
        this.used[key] = true;
        this.drawing.addText(this.names[key], center, 8, text);
    }

    /** The point on the outer side of a wall nearest to one of <code>points</code>; with no outer wall, a metre behind the first of them. */
    private entryOf(points: readonly number[][]): number[] {
        let nearest = [points[0][0], points[0][1] - 100];
        let least = Infinity;
        for (const wall of this.floor.walls) {
            for (const side of DxfPlan.sidesOf(wall)) {
                const length = DxfServices.lengthOf(side);
                for (let distance = 10; distance < length; distance += 20) {
                    const place = DxfServices.along(side, distance);
                    if (!this.isIndoors(place) && !this.isIndoors(DxfServices.beyond(wall, side, distance, 5))) {
                        for (const point of points) {
                            const far = DxfDrawing.distance(point[0] - place[0], point[1] - place[1]);
                            if (far < least) {
                                least = far;
                                nearest = place;
                            }
                        }
                    }
                }
            }
        }
        return nearest;
    }

    private doors(): HomePieceOfFurniture[] {
        return this.floor.openings.filter((opening: HomePieceOfFurniture): boolean => DxfServices.layerOf(opening) === "door");
    }

    /** The places on the wall <code>distance</code> centimetres beside a door, on each of its sides that is in a room. */
    private besideDoor(door: HomePieceOfFurniture, distance: number): number[][] {
        const wall = this.floor.walls.filter((each: Wall): boolean => each.containsPoint(door.getX(), door.getY(), 1))[0];
        const out = (wall === undefined ? door.getDepth() : wall.getThickness()) / 2 + 6;
        const places: number[][] = [];
        for (const side of [-out, out]) {
            const beside = [1, -1].map((hand: number): number[] => DxfServices.pointOf(door, hand * (door.getWidth() / 2 + distance), side))
                .filter((point: number[]): boolean => this.isIndoors(point));
            if (beside.length > 0) {
                places.push(beside[0]);
            }
        }
        return places;
    }

    /** Whether a socket can be at a point: in a room, not in a wall, not in what is walked through and not near water. */
    private isFree(point: number[]): boolean {
        const away = (margin: number) => (piece: HomePieceOfFurniture): boolean => !PieceShell.isInside(piece, point[0], point[1], -margin);
        return this.isIndoors(point) && this.wetPieces().every(away(DxfServices.DRY + 5))
            && this.floor.openings.filter((opening: HomePieceOfFurniture): boolean => opening.getElevation() < DxfPlan.SILL || DxfServices.layerOf(opening) === "door").every(away(15));
    }

    /** Whether a point is in a room and in no wall: the floor of a shell runs under its walls. */
    private isIndoors(point: number[]): boolean {
        return this.floor.rooms.some((room: Room): boolean => room.containsPoint(point[0], point[1], 0))
            && !this.floor.walls.some((wall: Wall): boolean => wall.containsPoint(point[0], point[1], 0));
    }

    private wetPieces(): HomePieceOfFurniture[] {
        return this.piecesOf("sink", "shower", "toilet", "washer");
    }

    private piecesOf(...kinds: DxfServices.Kind[]): HomePieceOfFurniture[] {
        return this.floor.pieces.filter((piece: HomePieceOfFurniture): boolean => {
            const name = DxfServices.nameOf(piece);
            return kinds.some((kind: DxfServices.Kind): boolean => DxfServices.WORDS[kind].test(name));
        });
    }

    /** The name of a piece in small letters with no accents. */
    private static nameOf(piece: HomePieceOfFurniture): string {
        return (piece.getName() || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }

    private static words(words: string): RegExp {
        return new RegExp("(^|[^a-z0-9])(" + words + ")($|[^a-z0-9])");
    }

    /** The middle line of a wall. */
    private static axisOf(wall: Wall): number[][] {
        const [left, right] = DxfPlan.sidesOf(wall);
        return left.map((point: number[], i: number): number[] => [(point[0] + right[i][0]) / 2, (point[1] + right[i][1]) / 2]);
    }

    /** <code>depth</code> centimetres out of a wall from the point <code>distance</code> along one of its sides. */
    private static beyond(wall: Wall, side: number[][], distance: number, depth: number): number[] {
        const axis = DxfServices.axisOf(wall);
        const [x, y] = DxfServices.along(side, distance);
        const middle = DxfServices.along(axis, distance / DxfServices.lengthOf(side) * DxfServices.lengthOf(axis));
        const far = DxfDrawing.distance(x - middle[0], y - middle[1]);
        return [x + (x - middle[0]) / far * depth, y + (y - middle[1]) / far * depth];
    }

    private static lengthOf(line: readonly number[][]): number {
        return line.slice(1).reduce((sum: number, point: number[], i: number): number => sum + DxfDrawing.distance(point[0] - line[i][0], point[1] - line[i][1]), 0);
    }

    /** The point <code>distance</code> along a line, its end when the line is shorter. */
    private static along(line: readonly number[][], distance: number): number[] {
        let left = distance;
        for (let i = 1; i < line.length; i++) {
            const [from, to] = [line[i - 1], line[i]];
            const length = DxfDrawing.distance(to[0] - from[0], to[1] - from[1]);
            if (left <= length && length > 0) {
                return [from[0] + (to[0] - from[0]) * left / length, from[1] + (to[1] - from[1]) * left / length];
            }
            left -= length;
        }
        return line[line.length - 1];
    }
}

namespace DxfServices {
    export type Kind = "sink" | "shower" | "toilet" | "washer" | "boiler" | "cooking" | "air";
}
