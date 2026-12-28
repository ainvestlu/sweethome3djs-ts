/*
 * PieceWalls.ts
 *
 * Written for sweethome3djs-ts (2026-12-28, no Java original): the walls and the floor a piece of the catalogue brings. Sweet Home 3D,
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
 * Placing pieces of the catalogue. One that is a building ({@link PieceShell}) brings its floor, its four joined walls and its ceiling: doors and windows go in walls only.
 * Its thicknesses are measured from its outline inwards, so they count all of it. The ceiling is the floor of the level above, made when there is none, so the level of the piece
 * shows its inside. The other properties are optional: `wallsInset` (cm: how far behind the outline the outer face of the walls is), `wallsLayers` ({@link WallLayers}, from outside
 * to inside), and the looks `wallsOutside` (of the roof too), `wallsInside` (of the ceiling too) and `wallsFloor`, each the id of a texture of the catalogue or a colour as `#rrggbb`.
 */
class PieceWalls {
    private readonly home: Home;
    private readonly preferences: UserPreferences;
    private readonly controller: HomeController;

    public constructor(home: Home, preferences: UserPreferences, controller: HomeController) {
        this.home = home;
        this.preferences = preferences;
        this.controller = controller;
    }

    /** Runs <code>add</code>, which adds <code>pieces</code> of the catalogue to the home, then adds the walls they bring: one undoable step, all selected. */
    public place(pieces: PieceOfFurniture[], add: () => void): void {
        if (!pieces.some((piece: PieceOfFurniture): boolean => PieceShell.isShell(piece))) {
            add();
            return;
        }
        const undoSupport = this.controller.getUndoableEditSupport();
        undoSupport.beginUpdate();
        const placed = this.home.getFurniture().slice(0);
        add();
        const added = this.home.getFurniture().filter((piece: HomePieceOfFurniture): boolean => placed.indexOf(piece) < 0);
        const walls: Wall[] = [];
        const rooms: Room[] = [];
        const shells: HomePieceOfFurniture[] = [];
        for (const piece of added) {
            const thickness = PieceShell.numberOf(piece, "wallsThickness");
            const inset = PieceShell.numberOf(piece, "wallsInset");
            if (thickness > inset && 2 * thickness < Math.min(piece.getWidth(), piece.getDepth())) {
                // Walls stand on their level: so does the piece
                piece.setElevation(0);
                shells.push(piece);
                for (const wall of this.createWalls(piece, thickness, inset)) {
                    walls.push(wall);
                }
                rooms.push(this.createFloor(piece, thickness));
            }
        }
        if (shells.length > 0) {
            const planController = this.controller.getPlanController();
            planController.addWalls(walls);
            planController.addRooms(rooms);
            for (const shell of shells) {
                if (PieceShell.numberOf(shell, "wallsCeilingThickness") > 0) {
                    rooms.push(this.addCeiling(shell));
                }
            }
            const items = (added as Selectable[]).concat(walls, rooms);
            this.home.setSelectedItems(items);
            undoSupport.postEdit(new PieceWalls.PlacingEdit(this.home, this.preferences, items));
        }
        undoSupport.endUpdate();
    }

    private createWalls(piece: HomePieceOfFurniture, thickness: number, inset: number): Wall[] {
        const corners = PieceWalls.getCorners(piece, (inset + thickness) / 2);
        const outside = this.lookOf(piece, "wallsOutside");
        const inside = this.lookOf(piece, "wallsInside");
        const walls = corners.map((corner: number[], i: number): Wall => {
            const next = corners[(i + 1) % corners.length];
            // Clockwise: the left side of each wall is the outer one
            const wall = new Wall(corner[0], corner[1], next[0], next[1], thickness - inset,
                piece.getHeight() - (PieceShell.numberOf(piece, "wallsCeilingThickness") || inset), this.preferences.getNewWallPattern());
            wall.setLeftSideTexture(outside.texture);
            wall.setLeftSideColor(outside.color);
            wall.setRightSideTexture(inside.texture);
            wall.setRightSideColor(inside.color);
            wall.setProperty(WallLayers.PROPERTY, piece.getProperty("wallsLayers"));
            return wall;
        });
        for (let i = 0; i < walls.length; i++) {
            const next = walls[(i + 1) % walls.length];
            walls[i].setWallAtEnd(next);
            next.setWallAtStart(walls[i]);
        }
        return walls;
    }

    private createFloor(piece: HomePieceOfFurniture, thickness: number): Room {
        const room = new Room(PieceWalls.getCorners(piece, thickness));
        const floor = this.lookOf(piece, "wallsFloor");
        room.setFloorTexture(floor.texture);
        room.setFloorColor(floor.color);
        const ceiling = this.lookOf(piece, "wallsInside");
        room.setCeilingTexture(ceiling.texture);
        room.setCeilingColor(ceiling.color);
        room.setAreaVisible(true);
        room.setProperty(PieceShell.FLOOR_PROPERTY, piece.getProperty("wallsFloorThickness"));
        return room;
    }

    /** Adds the ceiling of <code>shell</code> to the level above it, and comes back to the level of the shell. */
    private addCeiling(shell: HomePieceOfFurniture): Room {
        const planController = this.controller.getPlanController();
        const above = PieceShell.getLevelAbove(this.home, shell);
        if (above != null) {
            planController.setSelectedLevel(above);
        } else {
            planController.addLevelAt(shell.getGroundElevation() + shell.getHeight(), PieceShell.numberOf(shell, "wallsCeilingThickness"));
        }
        const room = new Room(PieceWalls.getCorners(shell, PieceShell.numberOf(shell, "wallsInset")));
        const roof = this.lookOf(shell, "wallsOutside");
        room.setFloorTexture(roof.texture);
        room.setFloorColor(roof.color);
        room.setCeilingVisible(false);
        room.setAreaVisible(false);
        room.setProperty(PieceShell.CEILING_PROPERTY, "true");
        planController.addRooms([room]);
        planController.setSelectedLevel(shell.getLevel());
        return room;
    }

    /** The four corners of the piece in the plan, clockwise, brought <code>inset</code> inside its outline. */
    private static getCorners(piece: HomePieceOfFurniture, inset: number): number[][] {
        const halfWidth = piece.getWidth() / 2 - inset;
        const halfDepth = piece.getDepth() / 2 - inset;
        const cos = Math.cos(piece.getAngle());
        const sin = Math.sin(piece.getAngle());
        return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]: number[]): number[] =>
            [piece.getX() + x * halfWidth * cos - y * halfDepth * sin, piece.getY() + x * halfWidth * sin + y * halfDepth * cos]);
    }

    private lookOf(piece: HomePieceOfFurniture, name: string): PieceWalls.Look {
        const value = piece.getProperty(name);
        if (value != null && /^#[0-9a-f]{6}$/i.test(value)) {
            return { texture: null, color: parseInt(value.substring(1), 16) };
        }
        for (const category of value != null ? this.preferences.getTexturesCatalog().getCategories() : []) {
            for (const texture of category.getTextures()) {
                if (texture.getId() === value) {
                    return { texture: new HomeTexture(texture), color: null };
                }
            }
        }
        return { texture: null, color: null };
    }
}

namespace PieceWalls {
    export interface Look {
        readonly texture: HomeTexture | null;
        readonly color: number | null;
    }

    /** The last edit of the step, that names it; redone after the others, it selects all the step brought back, so the piece moves with its walls. */
    export class PlacingEdit extends LocalizedUndoableEdit {
        private readonly home: Home;
        private readonly items: Selectable[];
        private readonly level: Level | null;

        public constructor(home: Home, preferences: UserPreferences, items: Selectable[]) {
            super(preferences, HomeController, "undoDropName");
            this.home = home;
            this.items = items;
            this.level = home.getSelectedLevel();
        }

        public override redo(): void {
            super.redo();
            this.home.setSelectedLevel(this.level);
            this.home.setSelectedItems(this.items);
        }
    }
}
