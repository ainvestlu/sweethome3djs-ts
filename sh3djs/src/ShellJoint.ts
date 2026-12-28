/*
 * PieceShell.ts
 *
 * Written for sweethome3djs-ts (2026-12-28, no Java original): the pieces of furniture that are a floor, walls and a ceiling. Sweet Home 3D,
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
 * Where two pieces that are buildings ({@link PieceShell}) touch: a line, across which <code>open</code> makes one space of the two. Nothing is stored about it: two that touch are one
 * space unless each has a wall of its own along the line, as they are placed. A partition drawn there later divides the space, not the building.
 */
class ShellJoint {
    /** Two pieces closer than this, in centimetres, can be brought together, and so can their ends. */
    private static readonly REACH: number = 30;
    /** What is closer than this, in centimetres, touches. */
    private static readonly TOUCH: number = 0.5;
    /** The narrowest opening, in centimetres. */
    private static readonly NARROWEST: number = 60;

    private readonly first: HomePieceOfFurniture;
    private readonly second: HomePieceOfFurniture;
    private readonly place: ShellJoint.Place;

    private constructor(first: HomePieceOfFurniture, second: HomePieceOfFurniture, place: ShellJoint.Place) {
        this.first = first;
        this.second = second;
        this.place = place;
    }

    /** The joint of two pieces that touch along more than a corner, or null. */
    public static between(first: HomePieceOfFurniture, second: HomePieceOfFurniture): ShellJoint | null {
        const place = ShellJoint.placeOf(first, second);
        return place != null && Math.abs(place.gap) < ShellJoint.TOUCH && ShellJoint.isWide(ShellJoint.overlap(first, second, place, 0, "wallsThickness"))
            ? new ShellJoint(first, second, place) : null;
    }

    /** How to move <code>second</code> so it touches <code>first</code>, their nearest ends in line when they nearly are, or null when the two are not side by side. */
    public static getShift(first: HomePieceOfFurniture, second: HomePieceOfFurniture): number[] | null {
        const place = ShellJoint.placeOf(first, second);
        if (place == null || Math.abs(place.gap) > ShellJoint.REACH) {
            return null;
        }
        const starts = place.firstRange[0] - place.secondRange[0];
        const ends = place.firstRange[1] - place.secondRange[1];
        const nearest = Math.abs(starts) <= Math.abs(ends) ? starts : ends;
        const slide = Math.abs(nearest) <= ShellJoint.REACH ? nearest : 0;
        if (!ShellJoint.isWide(ShellJoint.overlap(first, second, place, slide, "wallsThickness"))) {
            return null;
        }
        return [0, 1].map((i: number): number => place.along[i] * slide - place.across[i] * place.gap);
    }

    /** <code>shell</code> and those that are one space with it, directly or through others. */
    public static getGroup(home: Home, shell: HomePieceOfFurniture): HomePieceOfFurniture[] {
        const others = home.getFurniture().filter((piece: HomePieceOfFurniture): boolean => piece !== shell && PieceShell.isShell(piece));
        const group = [shell];
        for (let i = 0; i < group.length; i++) {
            for (const other of others) {
                const joint = group.indexOf(other) < 0 ? ShellJoint.between(group[i], other) : null;
                if (joint != null && !joint.isApart(home)) {
                    group.push(other);
                }
            }
        }
        return group;
    }

    /** All that the pieces of the group of <code>shell</code> hold, and those pieces. */
    public static getContents(home: Home, shell: HomePieceOfFurniture): Selectable[] {
        const contents: Selectable[] = [];
        for (const piece of ShellJoint.getGroup(home, shell)) {
            for (const item of PieceShell.getContents(home, piece)) {
                if (contents.indexOf(item) < 0) {
                    contents.push(item);
                }
            }
        }
        return contents;
    }

    /** Whether walls close all the opening. */
    public isClosed(home: Home): boolean {
        return this.isCovered(home, -this.thicknessOf(this.first), this.thicknessOf(this.second));
    }

    /** Whether each piece has a wall of its own along all the opening. */
    private isApart(home: Home): boolean {
        return this.isCovered(home, -this.thicknessOf(this.first), -2 * ShellJoint.TOUCH) && this.isCovered(home, 2 * ShellJoint.TOUCH, this.thicknessOf(this.second));
    }

    /**
     * Makes one space of the two: what is in the opening goes (walls, doors, windows), the walls that ended there go on to the line and meet, and so do the floors and the ceilings.
     * A wall that still looks outside stays, up to the opening.
     */
    public open(home: Home): void {
        const opening = this.getOpening();
        const [from, to] = [-this.thicknessOf(this.first), this.thicknessOf(this.second)];
        const level = this.first.getLevel();
        for (const piece of home.getFurniture().slice(0)) {
            const [along, across] = this.locate(piece.getX(), piece.getY());
            if (piece.isDoorOrWindow() && piece.getLevel() === level && along > opening[0] && along < opening[1] && across > from && across < to) {
                home.deletePieceOfFurniture(piece);
            }
        }
        const walls = this.getWallsAlong(home, from, to);
        const ends: ShellJoint.WallEnd[] = [];
        for (const wall of walls) {
            this.cut(home, wall, opening, walls, ends);
        }
        for (const end of ends) {
            for (const other of ends) {
                if (other.wall !== end.wall && Point2D.distance(end.x, end.y, other.x, other.y) < ShellJoint.TOUCH) {
                    ShellJoint.setNeighbour(end, other.wall);
                }
            }
        }
        const above = PieceShell.getLevelAbove(home, this.first);
        const roof = ShellJoint.overlap(this.first, this.second, this.place, 0, "wallsInset");
        for (const room of home.getRooms()) {
            const isCeiling = room.getProperty(PieceShell.CEILING_PROPERTY) != null;
            if (room.getLevel() === (isCeiling ? above : level)) {
                const thickness = isCeiling ? "wallsInset" : "wallsThickness";
                const range = isCeiling ? roof : opening;
                const points = this.extend(room.getPoints(), -PieceShell.numberOf(this.first, thickness), range);
                room.setPoints(this.extend(points, PieceShell.numberOf(this.second, thickness), range));
            }
        }
    }

    /** Takes <code>wall</code> out of the opening. The walls that ended on a part that goes are brought to the line, and added to <code>ends</code>. */
    private cut(home: Home, wall: Wall, opening: number[], walls: Wall[], ends: ShellJoint.WallEnd[]): void {
        const start = this.locate(wall.getXStart(), wall.getYStart());
        const end = this.locate(wall.getXEnd(), wall.getYEnd());
        const [low, high] = this.trim(Math.min(start[0], end[0]), Math.max(start[0], end[0]), opening);
        if (low >= high) {
            return;
        }
        const forward = start[0] < end[0];
        // The places of the cut in the direction of the wall
        const [near, far] = forward ? [low, high] : [high, low];
        const keepsStart = near !== start[0];
        const keepsEnd = far !== end[0];
        const atStart = wall.getWallAtStart();
        const atEnd = wall.getWallAtEnd();
        if (!keepsStart && atStart != null && walls.indexOf(atStart) < 0) {
            ends.push(this.bringToLine(atStart, wall));
        }
        if (!keepsEnd && atEnd != null && walls.indexOf(atEnd) < 0) {
            ends.push(this.bringToLine(atEnd, wall));
        }
        if (!keepsStart && !keepsEnd) {
            home.deleteWall(wall);
            return;
        }
        let rest = wall;
        if (keepsStart && keepsEnd) {
            rest = wall.duplicate() as Wall;
            home.addWall(rest);
            rest.setLevel(wall.getLevel());
            if (atEnd != null) {
                const isStart = atEnd.getWallAtStart() === wall;
                rest.setWallAtEnd(atEnd);
                ShellJoint.setNeighbour({ wall: atEnd, isStart, x: 0, y: 0 }, rest);
            }
        }
        if (keepsStart) {
            const point = this.pointAt(near, start[1]);
            wall.setWallAtEnd(null);
            wall.setXEnd(point[0]);
            wall.setYEnd(point[1]);
        }
        if (keepsEnd) {
            const point = this.pointAt(far, end[1]);
            rest.setWallAtStart(null);
            rest.setXStart(point[0]);
            rest.setYStart(point[1]);
        }
    }

    /** Moves the end of <code>wall</code> that is joined to <code>removed</code> straight to the line, and detaches it. */
    private bringToLine(wall: Wall, removed: Wall): ShellJoint.WallEnd {
        const isStart = wall.getWallAtStart() === removed;
        const [along] = isStart ? this.locate(wall.getXStart(), wall.getYStart()) : this.locate(wall.getXEnd(), wall.getYEnd());
        const [x, y] = this.pointAt(along, 0);
        const end = { wall, isStart, x, y };
        ShellJoint.setNeighbour(end, null);
        if (isStart) {
            wall.setXStart(x);
            wall.setYStart(y);
        } else {
            wall.setXEnd(x);
            wall.setYEnd(y);
        }
        return end;
    }

    private static setNeighbour(end: ShellJoint.WallEnd, neighbour: Wall | null): void {
        if (end.isStart) {
            end.wall.setWallAtStart(neighbour);
        } else {
            end.wall.setWallAtEnd(neighbour);
        }
    }

    /** Brings to the line the sides of a polygon that are <code>across</code> from it, where <code>range</code> is. */
    private extend(points: number[][], across: number, range: number[]): number[][] {
        const extended: number[][] = [];
        for (let i = 0; i < points.length; i++) {
            const point = points[i];
            const next = points[(i + 1) % points.length];
            const [start, startAcross] = this.locate(point[0], point[1]);
            const [end, endAcross] = this.locate(next[0], next[1]);
            extended.push(point);
            if (Math.abs(startAcross - across) < 0.1 && Math.abs(endAcross - across) < 0.1) {
                const [low, high] = this.trim(Math.min(start, end), Math.max(start, end), range);
                if (low < high) {
                    const [near, far] = start < end ? [low, high] : [high, low];
                    extended.push(this.pointAt(near, across), this.pointAt(near, 0), this.pointAt(far, 0), this.pointAt(far, across));
                }
            }
        }
        return ShellJoint.simplify(extended);
    }

    /** Leaves out the points that are no corner. */
    private static simplify(points: number[][]): number[][] {
        const corners = points.slice(0);
        for (let i = corners.length - 1; i >= 0 && corners.length > 3; i--) {
            const point = corners[i];
            const before = corners[(i + corners.length - 1) % corners.length];
            const after = corners[(i + 1) % corners.length];
            const side = Point2D.distance(before[0], before[1], after[0], after[1]);
            const area = Math.abs((point[0] - before[0]) * (after[1] - before[1]) - (point[1] - before[1]) * (after[0] - before[0]));
            if (area <= 0.01 * side || Point2D.distance(point[0], point[1], before[0], before[1]) < 0.01) {
                corners.splice(i, 1);
            }
        }
        return corners;
    }

    /** The part of <code>range</code> between two places. A rest no longer than a corner of walls goes with it. */
    private trim(low: number, high: number, range: number[]): number[] {
        const rest = 1.5 * Math.max(this.thicknessOf(this.first), this.thicknessOf(this.second));
        return [range[0] - low <= rest ? low : range[0], high - range[1] <= rest ? high : range[1]];
    }

    /** Whether walls between two distances from the line cover all the opening. */
    private isCovered(home: Home, from: number, to: number): boolean {
        const opening = this.getOpening();
        const ranges = this.getWallsAlong(home, from, to).map((wall: Wall): number[] =>
            [this.locate(wall.getXStart(), wall.getYStart())[0], this.locate(wall.getXEnd(), wall.getYEnd())[0]].sort((a: number, b: number): number => a - b));
        ranges.sort((a: number[], b: number[]): number => a[0] - b[0]);
        let covered = opening[0];
        for (const range of ranges) {
            if (range[0] <= covered + ShellJoint.TOUCH) {
                covered = Math.max(covered, range[1]);
            }
        }
        return covered >= opening[1] - ShellJoint.TOUCH;
    }

    /** The straight walls whose both ends are between two distances from the line. */
    private getWallsAlong(home: Home, from: number, to: number): Wall[] {
        return home.getWalls().filter((wall: Wall): boolean =>
            wall.getLevel() === this.first.getLevel() && wall.getArcExtent() == null
            && [this.locate(wall.getXStart(), wall.getYStart()), this.locate(wall.getXEnd(), wall.getYEnd())].every((end: number[]): boolean => end[1] >= from && end[1] <= to));
    }

    private getOpening(): number[] {
        return ShellJoint.overlap(this.first, this.second, this.place, 0, "wallsThickness");
    }

    private thicknessOf(piece: HomePieceOfFurniture): number {
        return PieceShell.numberOf(piece, "wallsThickness");
    }

    /** How far along the line and across it a point of the plan is. */
    private locate(x: number, y: number): number[] {
        const { origin, along, across } = this.place;
        const [dx, dy] = [x - origin[0], y - origin[1]];
        return [dx * along[0] + dy * along[1], dx * across[0] + dy * across[1]];
    }

    private pointAt(alongLine: number, acrossLine: number): number[] {
        const { origin, along, across } = this.place;
        return [0, 1].map((i: number): number => origin[i] + along[i] * alongLine + across[i] * acrossLine);
    }

    private static isWide(range: number[]): boolean {
        return range[1] - range[0] >= ShellJoint.NARROWEST;
    }

    /** What the two have in common along the line, each without the thickness <code>name</code> gives at its ends, the second moved of <code>slide</code>. */
    private static overlap(first: HomePieceOfFurniture, second: HomePieceOfFurniture, place: ShellJoint.Place, slide: number, name: string): number[] {
        const [a, b] = [PieceShell.numberOf(first, name), PieceShell.numberOf(second, name)];
        return [Math.max(place.firstRange[0] + a, place.secondRange[0] + slide + b), Math.min(place.firstRange[1] - a, place.secondRange[1] + slide - b)];
    }

    /** Where <code>second</code> is from <code>first</code>, or null when they are not on the same level, as high and square to each other. */
    private static placeOf(first: HomePieceOfFurniture, second: HomePieceOfFurniture): ShellJoint.Place | null {
        const turn = second.getAngle() - first.getAngle();
        if (first.getLevel() !== second.getLevel() || Math.abs(first.getHeight() - second.getHeight()) > ShellJoint.TOUCH
            || Math.abs(first.getElevation() - second.getElevation()) > ShellJoint.TOUCH || Math.abs(Math.sin(2 * turn)) > 0.01) {
            return null;
        }
        const [cos, sin] = [Math.cos(first.getAngle()), Math.sin(first.getAngle())];
        const axes = [[cos, sin], [-sin, cos]];
        const [dx, dy] = [second.getX() - first.getX(), second.getY() - first.getY()];
        const distances = axes.map((axis: number[]): number => dx * axis[0] + dy * axis[1]);
        const halves = [first.getWidth() / 2, first.getDepth() / 2];
        const isQuarter = Math.abs(Math.sin(turn)) > 0.5;
        const otherHalves = isQuarter ? [second.getDepth() / 2, second.getWidth() / 2] : [second.getWidth() / 2, second.getDepth() / 2];
        const gaps = distances.map((distance: number, i: number): number => Math.abs(distance) - halves[i] - otherHalves[i]);
        const facing = gaps[0] >= gaps[1] ? 0 : 1;
        const side = 1 - facing;
        const across = axes[facing].map((value: number): number => distances[facing] < 0 ? -value : value);
        return {
            origin: [first.getX() + across[0] * halves[facing], first.getY() + across[1] * halves[facing]],
            along: axes[side],
            across,
            gap: gaps[facing],
            firstRange: [-halves[side], halves[side]],
            secondRange: [distances[side] - otherHalves[side], distances[side] + otherHalves[side]]
        };
    }
}

namespace ShellJoint {
    /** The line of the joint is the side of the first piece that faces the second. The ranges are the places of the two along it. */
    export interface Place {
        readonly origin: number[];
        readonly along: number[];
        readonly across: number[];
        readonly gap: number;
        readonly firstRange: number[];
        readonly secondRange: number[];
    }

    export interface WallEnd {
        readonly wall: Wall;
        readonly isStart: boolean;
        readonly x: number;
        readonly y: number;
    }
}
