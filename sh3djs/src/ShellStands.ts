/*
 * ShellStands.ts
 *
 * Written for sweethome3djs-ts (2026-12-28, no Java original): the pieces that are buildings, lifted by what they stand on. Sweet Home 3D,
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
 * A piece with the additional property `standHeight` (cm: how high above the ground is what stands on it) is a stand: feet, wheels, a trailer. The buildings ({@link PieceShell}) of
 * a level with a stand under one of them are on it: walls have no height of their own, so their level goes up, and those above it. The stands and what is outside stay on the ground.
 * How far a level is lifted is written on it ({@link PieceShell.LIFT_PROPERTY}). A namespace of functions: nothing to make.
 */
namespace ShellStands {
    const STAND_HEIGHT: string = "standHeight";
    /** What is this near a building, in centimetres, and above the ground, hangs on it. */
    const HANGING: number = 10;

    export function isStand(piece: PieceOfFurniture): boolean {
        return PieceShell.numberOf(piece, STAND_HEIGHT) > 0;
    }

    /** Puts the buildings of <code>home</code> on their stands after <code>edit</code>: returns the edit, or one that also undoes and redoes what moved. */
    export function settle(home: Home, catalog: FurnitureCatalog | null, edit: UndoableEdit): UndoableEdit {
        const moves: Move[] = [];
        for (const level of home.getLevels().slice(0)) {
            const lifted = PieceShell.getLift(level);
            const furniture = home.getFurniture().filter((piece: HomePieceOfFurniture): boolean => piece.getLevel() === level);
            const shells = furniture.filter(PieceShell.isShell);
            if (shells.length > 0 || lifted > 0) {
                settleLevel(home, level, furniture, shells, catalog, moves);
            }
        }
        if (moves.length === 0) {
            return edit;
        }
        const settled = new SettledEdit(edit);
        settled.addEdit(edit);
        settled.addEdit(new LiftEdit(moves));
        settled.end();
        return settled;
    }

    function settleLevel(home: Home, level: Level, furniture: HomePieceOfFurniture[], shells: HomePieceOfFurniture[], catalog: FurnitureCatalog | null, moves: Move[]): void {
        const before = PieceShell.getLift(level);
        let lift = 0;
        const stands: HomePieceOfFurniture[] = [];
        for (const piece of furniture) {
            const height = getStandHeight(piece, catalog);
            if (height > 0) {
                stands.push(piece);
                if (shells.some((shell: HomePieceOfFurniture): boolean => isUnder(piece, shell))) {
                    lift = Math.max(lift, height);
                }
            }
        }
        // Where each piece goes is read before anything moves
        const elevations = furniture.map((piece: HomePieceOfFurniture): number =>
            stands.indexOf(piece) >= 0 ? 0 - lift : getElevation(home, level, piece, shells, before, lift));
        if (lift !== before) {
            const elevation = level.getElevation();
            for (const other of home.getLevels().slice(0)) {
                if (other === level || other.getElevation() > elevation) {
                    move(moves, other, Math.fround(other.getElevation() - before + lift));
                }
            }
            const property = new LiftMove(level, before, lift);
            property.apply(true);
            moves.push(property);
        }
        furniture.forEach((piece: HomePieceOfFurniture, i: number): void => {
            if (Math.fround(elevations[i]) !== piece.getElevation()) {
                move(moves, piece, Math.fround(elevations[i]));
            }
        });
    }

    /** The height of a piece that is no stand above its level, once this one is lifted by <code>after</code> and no more by <code>before</code>. */
    function getElevation(home: Home, level: Level, piece: HomePieceOfFurniture, shells: HomePieceOfFurniture[], before: number, after: number): number {
        const elevation = piece.getElevation();
        const onGround = elevation === 0 || elevation === Math.fround(-before);
        const reach = onGround ? 0 : Math.min(piece.getWidth(), piece.getDepth()) / 2 + HANGING;
        if (piece.isDoorOrWindow() || PieceShell.isShell(piece) || PieceShell.isOnRoom(home, level, piece.getX(), piece.getY())
                || shells.some((shell: HomePieceOfFurniture): boolean => PieceShell.isInside(shell, piece.getX(), piece.getY(), -reach))) {
            return elevation;
        }
        return onGround ? 0 - after : elevation + before - after;
    }

    /** The catalogue's height, in proportion when the piece was resized, so that a design saved before it had one, or a corrected one, has it too; else the piece's own. */
    function getStandHeight(piece: HomePieceOfFurniture, catalog: FurnitureCatalog | null): number {
        const id = piece.getCatalogId();
        const listed = catalog != null && id != null ? catalog.getPieceOfFurnitureWithId(id) : null;
        return Math.fround(listed != null ? PieceShell.numberOf(listed, STAND_HEIGHT) * piece.getHeight() / listed.getHeight() : PieceShell.numberOf(piece, STAND_HEIGHT));
    }

    /** Feet are at the corners of a building, a trailer may be longer than it: the middle of one is in the other. */
    function isUnder(stand: HomePieceOfFurniture, shell: HomePieceOfFurniture): boolean {
        return PieceShell.isInside(shell, stand.getX(), stand.getY(), -Math.min(stand.getWidth(), stand.getDepth()) / 2)
            || PieceShell.isInside(stand, shell.getX(), shell.getY(), 0);
    }

    function move(moves: Move[], item: Level | HomePieceOfFurniture, elevation: number): void {
        const done = new ElevationMove(item, item.getElevation(), elevation);
        done.apply(true);
        moves.push(done);
    }

    interface Move {
        apply(isDone: boolean): void;
    }

    class ElevationMove implements Move {
        private readonly item: Level | HomePieceOfFurniture;
        private readonly before: number;
        private readonly after: number;

        public constructor(item: Level | HomePieceOfFurniture, before: number, after: number) {
            this.item = item;
            this.before = before;
            this.after = after;
        }

        public apply(isDone: boolean): void {
            this.item.setElevation(isDone ? this.after : this.before);
        }
    }

    class LiftMove implements Move {
        private readonly level: Level;
        private readonly before: number;
        private readonly after: number;

        public constructor(level: Level, before: number, after: number) {
            this.level = level;
            this.before = before;
            this.after = after;
        }

        public apply(isDone: boolean): void {
            const lift = isDone ? this.after : this.before;
            this.level.setProperty(PieceShell.LIFT_PROPERTY, lift > 0 ? String(lift) : null);
        }
    }

    class LiftEdit extends AbstractUndoableEdit {
        private readonly moves: Move[];

        public constructor(moves: Move[]) {
            super();
            this.moves = moves;
        }

        public override undo(): void {
            super.undo();
            for (let i = this.moves.length - 1; i >= 0; i--) {
                this.moves[i].apply(false);
            }
        }

        public override redo(): void {
            super.redo();
            for (const done of this.moves) {
                done.apply(true);
            }
        }
    }

    /** The user's edit and what it lifted, under the user's name for it. */
    class SettledEdit extends CompoundEdit {
        private readonly edit: UndoableEdit;

        public constructor(edit: UndoableEdit) {
            super();
            this.edit = edit;
        }

        public override isSignificant(): boolean {
            return this.edit.isSignificant();
        }

        public override getPresentationName(): string {
            return this.edit.getPresentationName();
        }

        public override getUndoPresentationName(): string {
            return this.edit.getUndoPresentationName();
        }

        public override getRedoPresentationName(): string {
            return this.edit.getRedoPresentationName();
        }
    }
}
