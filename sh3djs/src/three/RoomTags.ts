/*
 * RoomTags.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the room tags of the home's 3D view, which let a lamp light its own room only (the lighting design,
 * docs/superpowers/specs/2026-12-21-lighting-design.md, section 7; ruling L-K).
 */

/**
 * The room tags: a number per room of the home, given the first time the room is seen and never given to another while the view lives, and the tag of the home's
 * items: a room's floor and ceiling have the room's tag, a wall side the tag of the room containing the point 2 cm outside the middle of that side, a door or window
 * {@link RoomTags.ALL} (lit by every lamp), any other piece (a lamp included) the tag of the room containing its centre, anything else (the ground, a label)
 * {@link RoomTags.OUTDOORS}. A point is in a room of its own level only (a room displayed at that level: <code>Room.isAtLevel</code>).
 */
namespace RoomTags {
    /** The tag of what is in no room. */
    export const OUTDOORS = -1;
    /** The tag of the doors and windows: lit by every lamp (a lamp never has it). */
    export const ALL = -2;
    /**
     * How far outside the middle of a wall side the points that find its room are (cm), in the order they are tried: the first inside a room of the wall's level wins,
     * so that a hand-drawn room that stops short of its walls still takes them (the pre-review fix of the lighting plan's Task 3 amended section 7's single 2 cm).
     */
    export const WALL_SIDE_OFFSETS: readonly number[] = [2, 10, 30];

    /**
     * Gives the room tags of the items of a home. The tags of the walls and the pieces are kept until {@link #invalidate} (the rooms, the walls, the levels or the
     * furniture changed); the rooms keep their numbers.
     */
    export class Tagger {
        private readonly home: Home;
        private readonly numbers: Record<string, number> = {};
        private count = 0;
        private kept: Record<string, number> = {};

        public constructor(home: Home) {
            this.home = home;
        }

        /**
         * Returns the tag of <code>item</code>: a room's own, a wall side's (<code>wallSide</code> 0 for the left side, 1 for the right side; -1, not a side, is
         * outdoors), {@link RoomTags.ALL} for a door or window, the room under the centre of any other piece, else {@link RoomTags.OUTDOORS}.
         */
        public tagOfItem(item: object | null, wallSide: number): number {
            if (item instanceof Room) {
                return this.numberOf(item);
            } else if (item instanceof Wall && (wallSide === 0 || wallSide === 1)) {
                const key = "w" + wallSide + item.getId();
                let tag = this.kept[key];
                if (tag === undefined) {
                    tag = OUTDOORS;
                    for (let i = 0; i < WALL_SIDE_OFFSETS.length && tag === OUTDOORS; i++) {
                        const point = RoomTags.outsideSide(item, wallSide, WALL_SIDE_OFFSETS[i]);
                        tag = this.tagOfPoint(point[0], point[1], item.getLevel());
                    }
                    this.kept[key] = tag;
                }
                return tag;
            } else if (item instanceof HomeDoorOrWindow) {
                return ALL;
            } else if (item instanceof HomePieceOfFurniture) {
                const key = "p" + item.getId();
                let tag = this.kept[key];
                if (tag === undefined) {
                    tag = this.tagOfPoint(item.getX(), item.getY(), item.getLevel());
                    this.kept[key] = tag;
                }
                return tag;
            }
            return OUTDOORS;
        }

        /**
         * Returns the tag of the room of <code>level</code> that contains the point (<code>x</code>, <code>y</code>), the last of the home's rooms when several do,
         * or {@link RoomTags.OUTDOORS}.
         */
        public tagOfPoint(x: number, y: number, level: Level | null): number {
            const found = this.roomOfPoint(x, y, level);
            return found != null ? this.numberOf(found) : OUTDOORS;
        }

        /**
         * Returns the room under the point (<code>x</code>, <code>y</code>) at the level the height <code>z</code> stands on (the pre-review fix (b) of the lighting
         * plan's Task 3: the room the virtual visitor's eye is in): the last viewable and visible level of the home whose elevation is at most <code>z</code>, none under
         * the first; in a home without levels, its rooms at any height.
         */
        public roomAt(x: number, y: number, z: number): Room | null {
            const levels = this.home.getLevels();
            if (levels.length === 0) {
                return this.roomOfPoint(x, y, null);
            }
            let standing: Level | null = null;
            for (const level of levels) {
                if (level.getElevation() <= z && level.isViewableAndVisible()) {
                    standing = level;
                }
            }
            return standing != null ? this.roomOfPoint(x, y, standing) : null;
        }

        /** The last room of the home at <code>level</code> containing the point (the one drawn last, on top). */
        private roomOfPoint(x: number, y: number, level: Level | null): Room | null {
            let found: Room | null = null;
            for (const room of this.home.getRooms()) {
                if (room.isAtLevel(level) && room.containsPoint(x, y, 0)) {
                    found = room;
                }
            }
            return found;
        }

        /** Forgets the tags of the walls and the pieces: the rooms, the walls, the levels or the furniture changed. The rooms keep their numbers. */
        public invalidate(): void {
            this.kept = {};
        }

        private numberOf(room: Room): number {
            const id = room.getId();
            let tag = this.numbers[id];
            if (tag === undefined) {
                tag = this.count++;
                this.numbers[id] = tag;
            }
            return tag;
        }
    }

    /**
     * Returns the point <code>offset</code> cm (by default the first of {@link WALL_SIDE_OFFSETS}) outside the middle of a side of <code>wall</code> (0 the left one, its points from the first to the middle one, 1 the
     * right one): halfway along the side's outline, moved across the line from the wall's start to its end, to the left for the left side, to the right for the right
     * side (the middle of an arc's side is where the arc's normal is across that line).
     */
    export function outsideSide(wall: Wall, wallSide: number, offset: number = WALL_SIDE_OFFSETS[0]): number[] {
        const points = wall.getPoints();
        const half = Math.floor(points.length / 2);
        const side = wallSide === 0 ? points.slice(0, half) : points.slice(half);
        const middle = middleOf(side);
        const dx = wall.getXEnd() - wall.getXStart();
        const dy = wall.getYEnd() - wall.getYStart();
        const length = Math.sqrt(dx * dx + dy * dy);
        if (length === 0) {
            return middle;
        }
        // the left side of a wall from (0, 0) to (1, 0) is at y < 0 (Wall.getPoints)
        const sign = wallSide === 0 ? 1 : -1;
        return [middle[0] + sign * dy / length * offset, middle[1] - sign * dx / length * offset];
    }

    /** Returns the point halfway along the outline <code>points</code>. */
    function middleOf(points: number[][]): number[] {
        let total = 0;
        for (let i = 1; i < points.length; i++) {
            total += Math.sqrt((points[i][0] - points[i - 1][0]) * (points[i][0] - points[i - 1][0]) + (points[i][1] - points[i - 1][1]) * (points[i][1] - points[i - 1][1]));
        }
        let left = total / 2;
        for (let i = 1; i < points.length; i++) {
            const length = Math.sqrt((points[i][0] - points[i - 1][0]) * (points[i][0] - points[i - 1][0]) + (points[i][1] - points[i - 1][1]) * (points[i][1] - points[i - 1][1]));
            if (left <= length && length > 0) {
                const part = left / length;
                return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * part, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * part];
            }
            left -= length;
        }
        return points[0];
    }
}
