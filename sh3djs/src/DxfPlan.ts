/*
 * DxfPlan.ts
 *
 * Written for sweethome3djs-ts (2026-12-28, no Java original): the plan of a home as a DXF file, one layer for each kind of thing. Sweet Home 3D,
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
 * The plan of a home for a CAD program: a DXF file with its floors side by side, at the same height, each kind of thing on a layer of its own ({@link DxfTexts}). The building and what is
 * in it are as drawn; the installations are a proposal ({@link DxfServices}).
 */
class DxfPlan {
    /** Between two floors, in centimetres. */
    private static readonly GAP: number = 300;
    /** An opening lower than this above its floor, in centimetres, is walked through. */
    public static readonly SILL: number = 40;

    private readonly home: Home;
    private readonly words: DxfTexts.Words;
    private readonly names: Record<DxfTexts.Key, string>;
    private readonly comma: boolean;
    private readonly drawing: DxfDrawing;
    private right: number = 0;

    private constructor(home: Home, language: string) {
        this.home = home;
        this.words = DxfTexts.wordsOf(language);
        this.names = DxfTexts.namesOf(this.words);
        this.comma = this.words !== DxfTexts.wordsOf("en");
        this.drawing = new DxfDrawing(DxfTexts.layersOf(this.words));
    }

    /** The text of the file. */
    public static of(home: Home, language: string): string {
        return new DxfPlan(home, language).draw();
    }

    private draw(): string {
        const levels: (Level | null)[] = this.home.getLevels().filter((level: Level): boolean => level.isViewable());
        const floors = (levels.length === 0 ? [null] : levels).map((level: Level | null): DxfPlan.Floor => this.floorOf(level)).filter((floor: DxfPlan.Floor): boolean => floor.points.length > 0);
        const ys = floors.reduce((all: number[], floor: DxfPlan.Floor): number[] => all.concat(floor.points.map((point: number[]): number => point[1])), []);
        const [top, bottom] = ys.length === 0 ? [0, 0] : [Math.min(...ys), Math.max(...ys)];
        floors.forEach((floor: DxfPlan.Floor, i: number): void => {
            const xs = floor.points.map((point: number[]): number => point[0]);
            const [low, high] = [Math.min(...xs), Math.max(...xs)];
            this.drawing.setShift(i === 0 ? 0 : this.right + DxfPlan.GAP - low);
            this.right = i === 0 ? high : this.right + DxfPlan.GAP + high - low;
            this.drawFloor(floor);
            const name = floor.level == null ? null : floor.level.getName();
            this.drawing.addText(this.names.text, [(low + high) / 2, top - 120], 25, name == null || name === "" ? this.words.floor : name);
            new DxfServices(this.drawing, this.names, this.words, floor).draw([(low + high) / 2, bottom + 150]);
        });
        if (floors.length > 0) {
            this.drawing.setShift(this.right);
            this.drawNorth([150, top]);
        }
        return this.drawing.toString();
    }

    /** What stands on a level, the groups as their pieces, with every point of its outlines. */
    private floorOf(level: Level | null): DxfPlan.Floor {
        const here = (item: Elevatable): boolean => item.getLevel() === level;
        const pieces: HomePieceOfFurniture[] = [];
        const add = (piece: HomePieceOfFurniture): void => {
            if (piece instanceof HomeFurnitureGroup) {
                piece.getFurniture().forEach(add);
            } else if (piece.isVisible() || PieceShell.isShell(piece)) {
                pieces.push(piece);
            }
        };
        this.home.getFurniture().filter(here).forEach(add);
        const floor: DxfPlan.Floor = {
            level,
            walls: this.home.getWalls().filter(here),
            rooms: this.home.getRooms().filter((room: Room): boolean => here(room) && room.getProperty(PieceShell.CEILING_PROPERTY) == null),
            shells: pieces.filter(PieceShell.isShell),
            openings: pieces.filter((piece: HomePieceOfFurniture): boolean => piece.isDoorOrWindow()),
            pieces: pieces.filter((piece: HomePieceOfFurniture): boolean => !PieceShell.isShell(piece) && !piece.isDoorOrWindow()),
            dimensions: this.home.getDimensionLines().filter((line: DimensionLine): boolean => here(line) && !line.isElevationDimensionLine()),
            labels: this.home.getLabels().filter(here),
            polylines: this.home.getPolylines().filter(here),
            points: []
        };
        const items: readonly Selectable[] = ([] as Selectable[]).concat(floor.walls, floor.rooms, pieces, floor.dimensions, floor.polylines);
        for (const item of items) {
            floor.points.push(...item.getPoints());
        }
        floor.points.push(...floor.labels.map((label: Label): number[] => [label.getX(), label.getY()]));
        return floor;
    }

    private drawFloor(floor: DxfPlan.Floor): void {
        for (const shell of floor.shells) {
            this.drawing.addPolyline(this.names.shell, shell.getPoints(), true);
        }
        for (const wall of floor.walls) {
            this.drawWall(wall, floor);
        }
        for (const opening of floor.openings) {
            this.drawOpening(opening);
        }
        for (const room of floor.rooms) {
            this.drawRoom(room, floor);
        }
        for (const piece of floor.pieces) {
            this.drawing.addPolyline(this.names[DxfServices.layerOf(piece)], piece.getPoints(), true);
            const name = piece.getName() || "";
            this.drawing.addText(this.names.text, [piece.getX(), piece.getY()], Math.min(6, Math.max(2, piece.getWidth() * 1.1 / (name.length + 1))), name, DxfPlan.readable(piece.getAngle()));
        }
        for (const line of floor.dimensions) {
            this.drawDimension(line);
        }
        for (const label of floor.labels) {
            this.drawing.addText(this.names.text, [label.getX(), label.getY()], 12, label.getText() || "", label.getAngle());
        }
        for (const polyline of floor.polylines) {
            this.drawing.addPolyline(this.names.text, polyline.getPoints(), polyline.isClosedPath());
        }
    }

    /** Draws each layer of a wall, or the wall, but where a door or a window is: the parts of a round one are not cut. */
    private drawWall(wall: Wall, floor: DxfPlan.Floor): void {
        const layers = WallLayers.of(wall);
        const bounds = [0].concat(layers == null ? [] : layers.bounds, 1);
        const keys = layers == null ? ["wall" as const] : DxfPlan.keysOf(bounds, DxfPlan.isOutsideRight(wall, floor.shells));
        const [left, right] = DxfPlan.sidesOf(wall);
        const side = (share: number): number[][] => left.map((point: number[], i: number): number[] =>
            [point[0] + (right[i][0] - point[0]) * share, point[1] + (right[i][1] - point[1]) * share]);
        const direction = [wall.getXEnd() - wall.getXStart(), wall.getYEnd() - wall.getYStart()];
        const free = left.length > 2 ? [[-Infinity, Infinity]] : DxfPlan.freeParts(wall, floor.openings);
        keys.forEach((key: DxfTexts.Key, i: number): void => {
            const strip = side(bounds[i]).concat(side(bounds[i + 1]).reverse());
            for (const [from, to] of free) {
                const part = DxfPlan.clip(DxfPlan.clip(strip, direction, [wall.getXStart(), wall.getYStart()], from, 1), direction, [wall.getXStart(), wall.getYStart()], to, -1);
                if (part.length > 2) {
                    this.drawing.addPolyline(this.names[key], part, true);
                }
            }
        });
    }

    /** The corners of a wall along its left side and along its right side, each from its start to its end. */
    public static sidesOf(wall: Wall): [number[][], number[][]] {
        const points = wall.getPoints();
        return [points.slice(0, points.length / 2), points.slice(points.length / 2).reverse()];
    }

    /** Whether the right side of a wall is the one that is out of the shell the wall is in. */
    private static isOutsideRight(wall: Wall, shells: readonly HomePieceOfFurniture[]): boolean {
        const middle = [(wall.getXStart() + wall.getXEnd()) / 2, (wall.getYStart() + wall.getYEnd()) / 2];
        const shell = shells.filter((piece: HomePieceOfFurniture): boolean => PieceShell.isInside(piece, middle[0], middle[1], 0))[0];
        if (shell === undefined) {
            return false;
        }
        // Along the right side's normal, with y down
        return (middle[0] - shell.getX()) * (wall.getYStart() - wall.getYEnd()) + (middle[1] - shell.getY()) * (wall.getXEnd() - wall.getXStart()) > 0;
    }

    /** What each layer of a wall is, from its left: steel outside, the finish inside, between them the insulation (the thickest) and boards. */
    private static keysOf(bounds: readonly number[], outsideRight: boolean): DxfTexts.Key[] {
        const shares = bounds.slice(1).map((bound: number, i: number): number => bound - bounds[i]);
        const between = shares.slice(1, -1);
        const thickest = between.indexOf(Math.max(...between)) + 1;
        const keys = shares.map((_share: number, i: number): DxfTexts.Key => i === 0 ? "steel" : i === shares.length - 1 ? "finish" : i === thickest ? "insulation" : "board");
        if (outsideRight) {
            keys[0] = "finish";
            keys[keys.length - 1] = "steel";
        }
        return keys;
    }

    /** The parts of a straight wall between its doors and windows, as distances from its start. */
    private static freeParts(wall: Wall, openings: readonly HomePieceOfFurniture[]): number[][] {
        const length = wall.getStartPointToEndPointDistance();
        const [cos, sin] = [(wall.getXEnd() - wall.getXStart()) / length, (wall.getYEnd() - wall.getYStart()) / length];
        const cuts: number[][] = [];
        for (const opening of openings) {
            const [dx, dy] = [opening.getX() - wall.getXStart(), opening.getY() - wall.getYStart()];
            const along = dx * cos + dy * sin;
            const across = Math.abs(dy * cos - dx * sin);
            const turned = Math.abs(Math.sin(opening.getAngle()) * cos - Math.cos(opening.getAngle()) * sin);
            if (turned < 0.1 && across < (wall.getThickness() + opening.getDepth()) / 2 && along > 0 && along < length) {
                cuts.push([along - opening.getWidth() / 2, along + opening.getWidth() / 2]);
            }
        }
        cuts.sort((a: number[], b: number[]): number => a[0] - b[0]);
        const free: number[][] = [];
        let from = -Infinity;
        for (const [start, end] of cuts) {
            if (start > from) {
                free.push([from, start]);
            }
            from = Math.max(from, end);
        }
        return free.concat([[from, Infinity]]);
    }

    /** The part of a polygon on one side (<code>sign</code> 1: beyond) of the line across <code>direction</code> at <code>distance</code> from <code>origin</code>. */
    private static clip(points: readonly number[][], direction: readonly number[], origin: readonly number[], distance: number, sign: number): number[][] {
        if (!isFinite(distance)) {
            return points.slice();
        }
        const length = DxfDrawing.distance(direction[0], direction[1]);
        const over = points.map((point: number[]): number =>
            sign * (((point[0] - origin[0]) * direction[0] + (point[1] - origin[1]) * direction[1]) / length - distance));
        const part: number[][] = [];
        points.forEach((point: number[], i: number): void => {
            const j = (i + 1) % points.length;
            if (over[i] >= 0) {
                part.push(point);
            }
            if (over[i] * over[j] < 0) {
                const share = over[i] / (over[i] - over[j]);
                part.push([point[0] + (points[j][0] - point[0]) * share, point[1] + (points[j][1] - point[1]) * share]);
            }
        });
        return part;
    }

    /** Draws the outline of a door or a window, and its leaves open, as the plan shows them. */
    private drawOpening(opening: HomePieceOfFurniture): void {
        const layer = this.names[DxfServices.layerOf(opening)];
        this.drawing.addPolyline(layer, opening.getPoints(), true);
        if (!(opening instanceof HomeDoorOrWindow)) {
            return;
        }
        const mirror = opening.isModelMirrored() ? -1 : 1;
        for (const sash of opening.getSashes()) {
            const hinge = DxfServices.pointOf(opening, mirror * (sash.getXAxis() - 0.5) * opening.getWidth(), (sash.getYAxis() - 0.5) * opening.getDepth());
            const radius = sash.getWidth() * opening.getWidth();
            const [start, end] = [sash.getStartAngle(), sash.getEndAngle()].map((angle: number): number => opening.getAngle() + (mirror < 0 ? angle - Math.PI : -angle));
            this.drawing.addArc(layer, hinge, radius, start, end);
            this.drawing.addLine(layer, hinge, [hinge[0] + radius * Math.cos(end), hinge[1] + radius * Math.sin(end)]);
        }
    }

    /** Draws the outline, the name and the area of a room. The floor of a shell runs under its walls: its area is what they leave. */
    private drawRoom(room: Room, floor: DxfPlan.Floor): void {
        let area = room.getArea();
        if (room.getProperty(PieceShell.FLOOR_PROPERTY) == null) {
            this.drawing.addPolyline(this.names.room, room.getPoints(), true);
        } else {
            for (const wall of floor.walls) {
                if (room.containsPoint((wall.getXStart() + wall.getXEnd()) / 2, (wall.getYStart() + wall.getYEnd()) / 2, 0)) {
                    area -= new Room(wall.getPoints()).getArea();
                }
            }
        }
        const center = [room.getXCenter(), room.getYCenter()];
        this.drawing.addText(this.names.text, [center[0], center[1] + 25], 15, room.getName() || "");
        this.drawing.addText(this.names.area, [center[0], center[1] + 50], 12, this.format(area / 10000) + " m²");
    }

    private drawDimension(line: DimensionLine): void {
        const [start, end] = [[line.getXStart(), line.getYStart()], [line.getXEnd(), line.getYEnd()]];
        const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
        const moved = (point: number[], offset: number): number[] => [point[0] - Math.sin(angle) * offset, point[1] + Math.cos(angle) * offset];
        const [from, to] = [moved(start, line.getOffset()), moved(end, line.getOffset())];
        this.drawing.addLine(this.names.dimension, from, to);
        this.drawing.addLine(this.names.dimension, start, from);
        this.drawing.addLine(this.names.dimension, end, to);
        this.drawing.addText(this.names.dimension, moved([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], -10), 10, this.format(line.getLength() / 100), DxfPlan.readable(angle));
    }

    private drawNorth(center: number[]): void {
        const north = this.home.getCompass().getNorthDirection();
        const [x, y] = [Math.sin(north), -Math.cos(north)];
        const at = (along: number, across: number): number[] => [center[0] + x * along - y * across, center[1] + y * along + x * across];
        this.drawing.addLine(this.names.text, at(-50, 0), at(50, 0));
        this.drawing.addPolyline(this.names.text, [at(25, -12), at(50, 0), at(25, 12)], false);
        this.drawing.addText(this.names.text, at(70, 0), 20, this.words.north);
        this.drawing.addText(this.names.text, [center[0], center[1] + 110], 10, this.words.units);
    }

    private format(value: number): string {
        const text = value.toFixed(2);
        return this.comma ? text.replace(".", ",") : text;
    }

    /** The angle of a text along something turned by <code>angle</code>, never upside down. */
    private static readable(angle: number): number {
        return Math.cos(angle) < -1e-6 ? angle + Math.PI : angle;
    }
}

namespace DxfPlan {
    /** What is drawn of a level. */
    export interface Floor {
        readonly level: Level | null;
        readonly walls: readonly Wall[];
        readonly rooms: readonly Room[];
        readonly shells: readonly HomePieceOfFurniture[];
        readonly openings: readonly HomePieceOfFurniture[];
        readonly pieces: readonly HomePieceOfFurniture[];
        readonly dimensions: readonly DimensionLine[];
        readonly labels: readonly Label[];
        readonly polylines: readonly Polyline[];
        /** Every corner of what is drawn. */
        readonly points: number[][];
    }
}
