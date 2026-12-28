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
 * A piece of furniture that is a building: a container or a prefabricated house, whose floor, walls and ceiling are real ones (<code>PieceWalls</code> adds them). Its additional
 * properties give their thicknesses in centimetres: `wallsThickness` (without it the piece is an ordinary one), `wallsFloorThickness` and `wallsCeilingThickness`.
 * The plan shows and catches its outline only, what is put in it stands on its floor, and a click on it takes all it holds. A namespace of functions: nothing to make.
 */
namespace PieceShell {
    /** On the room that is the ceiling of a shell, and the floor of the level above. */
    export const CEILING_PROPERTY: string = "sweethome3djs-ts.ceiling";
    /** On the room that is the floor of a shell: how far above its level it is, in centimetres. */
    export const FLOOR_PROPERTY: string = "sweethome3djs-ts.floorThickness";
    /** On a level: how far what its buildings stand on lifts it ({@link ShellStands}), in centimetres. */
    export const LIFT_PROPERTY: string = "sweethome3djs-ts.lift";
    /** Two levels closer than this, in centimetres, are the same. */
    const SAME_ELEVATION: number = 0.5;

    /** How far under its ceiling, in centimetres, the piece itself is drawn: in one plane the two would show through each other. */
    const FRAME_GAP: number = 2;

    /** The height <code>piece</code> is drawn with: its own, less a little for a shell with a ceiling, which is at its top. */
    export function getDrawnHeight(piece: HomePieceOfFurniture): number {
        return isShell(piece) && numberOf(piece, "wallsCeilingThickness") > FRAME_GAP ? piece.getHeight() - FRAME_GAP : piece.getHeight();
    }

    export function isShell(piece: PieceOfFurniture): boolean {
        return numberOf(piece, "wallsThickness") > 0;
    }

    /** A length of the piece in centimetres, 0 for none and for what is no length. */
    export function numberOf(piece: PieceOfFurniture, name: string): number {
        const value = Number(piece.getProperty(name));
        return value > 0 ? value : 0;
    }

    /** Whether a point is inside the outline of <code>piece</code>, further from it than <code>margin</code>. */
    export function isInside(piece: HomePieceOfFurniture, x: number, y: number, margin: number): boolean {
        const [dx, dy] = [x - piece.getX(), y - piece.getY()];
        const [cos, sin] = [Math.cos(piece.getAngle()), Math.sin(piece.getAngle())];
        return Math.abs(dx * cos + dy * sin) < piece.getWidth() / 2 - margin && Math.abs(dy * cos - dx * sin) < piece.getDepth() / 2 - margin;
    }

    /** How far above <code>level</code> what stands at a point stands, in centimetres: on the floor of the shell that is there, on the level, or on the ground under a level that is lifted. */
    export function getGroundAt(home: Home, level: Level | null, x: number, y: number): number {
        for (const piece of home.getFurniture()) {
            if (isShell(piece) && piece.isAtLevel(level) && isInside(piece, x, y, 0)) {
                return Math.fround(numberOf(piece, "wallsFloorThickness"));
            }
        }
        const lift = getLift(level);
        return lift === 0 || isOnRoom(home, level, x, y) ? 0 : Math.fround(-lift);
    }

    export function getLift(level: Level | null): number {
        const lift = level != null ? Number(level.getProperty(LIFT_PROPERTY)) : 0;
        return lift > 0 ? lift : 0;
    }

    /** What a piece at <code>level</code> stands on, as {@link getGroundAt}; a door outside is in a wall, which stands on the level. */
    export function getGroundUnder(home: Home, level: Level | null, piece: HomePieceOfFurniture): number {
        const ground = getGroundAt(home, level, piece.getX(), piece.getY());
        return piece.isDoorOrWindow() ? Math.max(0, ground) : ground;
    }

    /** Whether the elevation of a piece, no building itself, is one of what stands on the ground: none, that of a lifted level's ground, or that of the floor of a shell of the level. */
    export function isOnGround(home: Home, level: Level | null, piece: HomePieceOfFurniture): boolean {
        const elevation = piece.getElevation();
        return !isShell(piece) && (elevation === 0 || elevation === Math.fround(-getLift(level))
            || home.getFurniture().some((shell: HomePieceOfFurniture): boolean =>
                isShell(shell) && shell.isAtLevel(level) && elevation === Math.fround(numberOf(shell, "wallsFloorThickness"))));
    }

    export function isOnRoom(home: Home, level: Level | null, x: number, y: number): boolean {
        return home.getRooms().some((room: Room): boolean => room.getLevel() === level && room.containsPoint(x, y, 0));
    }

    /** The level whose floor is the top of <code>shell</code>, or null when the home has none there. */
    export function getLevelAbove(home: Home, shell: HomePieceOfFurniture): Level | null {
        const top = shell.getGroundElevation() + shell.getHeight();
        for (const level of home.getLevels()) {
            if (Math.abs(level.getElevation() - top) < SAME_ELEVATION) {
                return level;
            }
        }
        return null;
    }

    /** The shells of <code>home</code> whose ceiling is on a level that is hidden from the view, and so are seen open from above. */
    export function getOpenShells(home: Home): HomePieceOfFurniture[] {
        return home.getFurniture().filter((piece: HomePieceOfFurniture): boolean => {
            const above = numberOf(piece, "wallsCeilingThickness") > 0 && isShell(piece) ? getLevelAbove(home, piece) : null;
            return above != null && above.isViewable() && !above.isVisible();
        });
    }

    /** <code>shell</code> and all it holds: its walls and those added in it, its floor and ceiling, its doors, its windows and the furniture in it. */
    export function getContents(home: Home, shell: HomePieceOfFurniture): Selectable[] {
        const level = shell.getLevel();
        const above = getLevelAbove(home, shell);
        const holds = (x: number, y: number): boolean => isInside(shell, x, y, -SAME_ELEVATION);
        const furniture = home.getFurniture().filter((piece: HomePieceOfFurniture): boolean =>
            !isShell(piece) && piece.getLevel() === level && holds(piece.getX(), piece.getY()));
        const walls = home.getWalls().filter((wall: Wall): boolean =>
            wall.getLevel() === level && holds(wall.getXStart(), wall.getYStart()) && holds(wall.getXEnd(), wall.getYEnd()));
        const rooms = home.getRooms().filter((room: Room): boolean =>
            (room.getProperty(CEILING_PROPERTY) != null ? room.getLevel() === above : room.getLevel() === level)
            && room.getPoints().every((point: number[]): boolean => holds(point[0], point[1])));
        // The walls before what is in them: a door that is moved stays bound to its wall when the wall is there already
        return ([shell] as Selectable[]).concat(walls, rooms, furniture);
    }
}
