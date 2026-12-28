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
 * Joining pieces that are buildings into one space ({@link ShellJoint}): the selected one with the nearest that is beside it, or the selected ones with each other. The one that has
 * to move takes all it holds. A building also turns with all it holds, a quarter at a time.
 */
class ShellJoining {
    private readonly home: Home;
    private readonly preferences: UserPreferences;
    private readonly controller: HomeController;

    public constructor(home: Home, preferences: UserPreferences, controller: HomeController) {
        this.home = home;
        this.preferences = preferences;
        this.controller = controller;
    }

    public canJoin(): boolean {
        return this.findPair(this.getSelectedShells()) != null;
    }

    /** Joins in one undoable step, and selects all that is now one space. */
    public join(): void {
        const chosen = this.getSelectedShells();
        let pair = this.findPair(chosen);
        if (pair == null) {
            return;
        }
        const several = this.getGroups(chosen).length > 1;
        const before = new ShellJoining.State(this.home);
        while (pair != null) {
            this.joinPair(pair);
            pair = several ? this.findPairOf(this.getGroups(chosen)) : null;
        }
        const items: Selectable[] = [];
        for (const group of this.getGroups(chosen)) {
            for (const item of ShellJoint.getContents(this.home, group[0])) {
                items.push(item);
            }
        }
        this.home.setSelectedItems(items);
        this.controller.getUndoableEditSupport().postEdit(new ShellJoining.ShellsEdit(this.preferences, before, new ShellJoining.State(this.home), "undoJoinShellsName"));
    }

    public canTurn(): boolean {
        return this.getSelectedShells().length > 0;
    }

    /** Turns each selected building a quarter clockwise in the plan, about its middle, with all it holds: one undoable step. */
    public turn(): void {
        const groups = this.getGroups(this.getSelectedShells());
        if (groups.length === 0) {
            return;
        }
        const before = new ShellJoining.State(this.home);
        const items: Selectable[] = [];
        for (const group of groups) {
            const contents = ShellJoint.getContents(this.home, group[0]);
            const corners: number[][] = [];
            for (const shell of group) {
                for (const corner of shell.getPoints()) {
                    corners.push(corner);
                }
            }
            const [x, y] = [0, 1].map((k: number): number => {
                const values = corners.map((corner: number[]): number => corner[k]);
                return (Math.min.apply(null, values) + Math.max.apply(null, values)) / 2;
            });
            ShellJoining.turnItems(contents, (point: number[]): number[] => [x - (point[1] - y), y + (point[0] - x)]);
            for (const item of contents) {
                items.push(item);
            }
        }
        this.home.setSelectedItems(items);
        this.controller.getUndoableEditSupport().postEdit(new ShellJoining.ShellsEdit(this.preferences, before, new ShellJoining.State(this.home), "undoTurnShellsName"));
    }

    private static turnItems(items: Selectable[], turned: (point: number[]) => number[]): void {
        for (const item of items) {
            if (item instanceof HomePieceOfFurniture) {
                const isBound = item instanceof HomeDoorOrWindow && item.isBoundToWall();
                const [x, y] = turned([item.getX(), item.getY()]);
                item.setX(x);
                item.setY(y);
                item.setAngle((item.getAngle() + Math.PI / 2) % (2 * Math.PI));
                if (item instanceof HomeDoorOrWindow) {
                    item.setBoundToWall(isBound);
                }
            } else if (item instanceof Wall) {
                const start = turned([item.getXStart(), item.getYStart()]);
                const end = turned([item.getXEnd(), item.getYEnd()]);
                item.setXStart(start[0]);
                item.setYStart(start[1]);
                item.setXEnd(end[0]);
                item.setYEnd(end[1]);
            } else if (item instanceof Room) {
                item.setPoints(item.getPoints().map(turned));
            }
        }
    }

    private getSelectedShells(): HomePieceOfFurniture[] {
        return Home.getFurnitureSubList(this.home.getSelectedItems()).filter((piece: HomePieceOfFurniture): boolean => PieceShell.isShell(piece));
    }

    private getGroups(shells: HomePieceOfFurniture[]): HomePieceOfFurniture[][] {
        const groups: HomePieceOfFurniture[][] = [];
        for (const shell of shells) {
            if (!groups.some((group: HomePieceOfFurniture[]): boolean => group.indexOf(shell) >= 0)) {
                groups.push(ShellJoint.getGroup(this.home, shell));
            }
        }
        return groups;
    }

    private findPair(chosen: HomePieceOfFurniture[]): ShellJoining.Pair | null {
        const groups = this.getGroups(chosen);
        if (groups.length !== 1) {
            return this.findPairOf(groups);
        }
        const others = this.home.getFurniture().filter((piece: HomePieceOfFurniture): boolean => PieceShell.isShell(piece) && groups[0].indexOf(piece) < 0);
        let nearest: ShellJoining.Pair | null = null;
        for (const group of this.getGroups(others)) {
            nearest = ShellJoining.nearestOf(nearest, this.findPairOf([group, groups[0]]));
        }
        return nearest != null ? nearest : this.findDivided(groups[0]);
    }

    /** The nearest two pieces of two of <code>groups</code>: the later group is the one that moves. */
    private findPairOf(groups: HomePieceOfFurniture[][]): ShellJoining.Pair | null {
        let nearest: ShellJoining.Pair | null = null;
        for (let i = 0; i < groups.length; i++) {
            for (let j = i + 1; j < groups.length; j++) {
                for (const still of groups[i]) {
                    for (const moved of groups[j]) {
                        const shift = ShellJoint.getShift(still, moved);
                        nearest = ShellJoining.nearestOf(nearest, shift == null ? null : { still: groups[i], moved: groups[j], shift });
                    }
                }
            }
        }
        return nearest;
    }

    /** Two pieces that are one building already, with a wall all along the line between them. */
    private findDivided(group: HomePieceOfFurniture[]): ShellJoining.Pair | null {
        for (let i = 0; i < group.length; i++) {
            for (let j = i + 1; j < group.length; j++) {
                const joint = ShellJoint.between(group[i], group[j]);
                if (joint != null && joint.isClosed(this.home)) {
                    return { still: [group[i]], moved: [group[j]], shift: [0, 0] };
                }
            }
        }
        return null;
    }

    private static nearestOf(a: ShellJoining.Pair | null, b: ShellJoining.Pair | null): ShellJoining.Pair | null {
        if (a == null || b == null) {
            return a == null ? b : a;
        }
        return Point2D.distance(0, 0, b.shift[0], b.shift[1]) < Point2D.distance(0, 0, a.shift[0], a.shift[1]) ? b : a;
    }

    private joinPair(pair: ShellJoining.Pair): void {
        if (pair.shift[0] !== 0 || pair.shift[1] !== 0) {
            this.controller.getPlanController().moveItems(ShellJoint.getContents(this.home, pair.moved[0]), pair.shift[0], pair.shift[1]);
        }
        for (const still of pair.still) {
            for (const moved of pair.moved) {
                const joint = ShellJoint.between(still, moved);
                if (joint != null) {
                    joint.open(this.home);
                }
            }
        }
    }
}

namespace ShellJoining {
    export interface Pair {
        readonly still: HomePieceOfFurniture[];
        readonly moved: HomePieceOfFurniture[];
        readonly shift: number[];
    }

    interface WallState {
        readonly wall: Wall;
        readonly level: Level | null;
        readonly start: number[];
        readonly end: number[];
        readonly atStart: Wall | null;
        readonly atEnd: Wall | null;
    }

    interface PieceState {
        readonly piece: HomePieceOfFurniture;
        readonly level: Level | null;
        readonly x: number;
        readonly y: number;
        readonly angle: number;
        readonly isBound: boolean;
    }

    interface RoomState {
        readonly room: Room;
        readonly points: number[][];
    }

    /** All that joining and turning change in a home: its walls, the places of its furniture, the outlines of its rooms, and the selection. */
    export class State {
        private readonly home: Home;
        private readonly walls: WallState[];
        private readonly furniture: PieceState[];
        private readonly rooms: RoomState[];
        private readonly selection: Selectable[];
        private readonly level: Level | null;

        public constructor(home: Home) {
            this.home = home;
            this.walls = home.getWalls().map((wall: Wall): WallState => ({
                wall, level: wall.getLevel(), start: [wall.getXStart(), wall.getYStart()], end: [wall.getXEnd(), wall.getYEnd()],
                atStart: wall.getWallAtStart(), atEnd: wall.getWallAtEnd()
            }));
            this.furniture = home.getFurniture().map((piece: HomePieceOfFurniture): PieceState => ({
                piece, level: piece.getLevel(), x: piece.getX(), y: piece.getY(), angle: piece.getAngle(), isBound: piece instanceof HomeDoorOrWindow && piece.isBoundToWall()
            }));
            this.rooms = home.getRooms().map((room: Room): RoomState => ({ room, points: room.getPoints() }));
            this.selection = home.getSelectedItems().slice(0);
            this.level = home.getSelectedLevel();
        }

        public restore(): void {
            const home = this.home;
            home.setSelectedLevel(this.level);
            const kept = this.walls.map((state: WallState): Wall => state.wall);
            for (const wall of home.getWalls().slice(0)) {
                if (kept.indexOf(wall) < 0) {
                    home.deleteWall(wall);
                } else {
                    wall.setWallAtStart(null);
                    wall.setWallAtEnd(null);
                }
            }
            for (const { wall, level, start, end } of this.walls) {
                if (home.getWalls().indexOf(wall) < 0) {
                    home.addWall(wall);
                    wall.setLevel(level);
                }
                wall.setXStart(start[0]);
                wall.setYStart(start[1]);
                wall.setXEnd(end[0]);
                wall.setYEnd(end[1]);
            }
            for (const { wall, atStart, atEnd } of this.walls) {
                wall.setWallAtStart(atStart);
                wall.setWallAtEnd(atEnd);
            }
            this.restoreFurniture();
            for (const { room, points } of this.rooms) {
                room.setPoints(points);
            }
            home.setSelectedItems(this.selection);
        }

        private restoreFurniture(): void {
            const home = this.home;
            // Joining only takes pieces out: redone, it takes them out again
            const kept = this.furniture.map((state: PieceState): HomePieceOfFurniture => state.piece);
            for (const piece of home.getFurniture().slice(0)) {
                if (kept.indexOf(piece) < 0) {
                    home.deletePieceOfFurniture(piece);
                }
            }
            this.furniture.forEach(({ piece, level, x, y, angle, isBound }: PieceState, i: number): void => {
                if (home.getFurniture().indexOf(piece) < 0) {
                    home.addPieceOfFurniture(piece, i);
                    piece.setLevel(level);
                }
                piece.setX(x);
                piece.setY(y);
                piece.setAngle(angle);
                if (piece instanceof HomeDoorOrWindow) {
                    piece.setBoundToWall(isBound);
                }
            });
        }
    }

    export class ShellsEdit extends LocalizedUndoableEdit {
        private readonly before: State;
        private readonly after: State;

        public constructor(preferences: UserPreferences, before: State, after: State, nameKey: string) {
            super(preferences, HomeController, nameKey);
            this.before = before;
            this.after = after;
        }

        public override undo(): void {
            super.undo();
            this.before.restore();
        }

        public override redo(): void {
            super.redo();
            this.after.restore();
        }
    }
}
