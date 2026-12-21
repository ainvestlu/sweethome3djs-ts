/*
 * RoomTags.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the room tags of the home's 3D view, which let a lamp light its own room only (the lighting design,
 * docs/superpowers/specs/2026-12-21-lighting-design.md, section 7; ruling L-K).
 */

/**
 * The room tags: a number per room of the home, given the first time the room is seen and never given to another while the view lives, and the tag of the home's
 * items: a room's floor and ceiling have the room's tag, a wall side the tags of up to {@link RoomTags.WALL_TAGS} rooms along it ({@link RoomTags.Tagger#tagsOfItem}), a door or window
 * {@link RoomTags.ALL} (lit by every lamp), any other piece (a lamp included) the tag of the room containing its centre, anything else (the ground, a label)
 * {@link RoomTags.OUTDOORS}. A point is in a room of its own level only (a room displayed at that level: <code>Room.isAtLevel</code>).
 */
namespace RoomTags {
    /** The tag of what is in no room. */
    export const OUTDOORS = -1;
    /** The tag of the doors and windows: lit by every lamp (a lamp never has it). */
    export const ALL = -2;
    /**
     * How far outside a wall side the points that find its rooms are (cm), in the order they are tried at each place along it: the first inside a room of the wall's
     * level wins, so that a hand-drawn room that stops short of its walls still takes them (the pre-review fix of the lighting plan's Task 3 amended section 7's single
     * 2 cm).
     */
    export const WALL_SIDE_OFFSETS: readonly number[] = [2, 10, 30];
    /** The greatest distance (cm) between two places along a wall side where its rooms are looked for, its two ends included (fix round 1, ruling T3-R4). */
    export const WALL_SAMPLE_STEP = 25;
    /** The most rooms a wall side is tagged with: those of the most places along it (ruling T3-R4). */
    export const WALL_TAGS = 4;

    /**
     * Gives the room tags of the items of a home. The tags of the walls and the pieces are kept until {@link #invalidate} (the rooms, the walls, the levels or the
     * furniture changed); the rooms keep their numbers.
     */
    export class Tagger {
        private readonly home: Home;
        private readonly numbers: Record<string, number> = {};
        private count = 0;
        private kept: Record<string, number> = {};
        private keptSides: Record<string, number[]> = {};

        public constructor(home: Home) {
            this.home = home;
        }

        /**
         * Returns the tag of <code>item</code>: a room's own, a wall side's first ({@link #tagsOfItem}; <code>wallSide</code> 0 for the left side, 1 for the right side;
         * -1, not a side, is outdoors), {@link RoomTags.ALL} for a door or window, the room under the centre of any other piece, else {@link RoomTags.OUTDOORS}.
         */
        public tagOfItem(item: object | null, wallSide: number): number {
            if (item instanceof Room) {
                return this.numberOf(item);
            } else if (item instanceof Wall && (wallSide === 0 || wallSide === 1)) {
                return this.tagsOfSide(item, wallSide)[0];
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
        /**
         * Returns the tags of <code>item</code>: for a wall side (<code>wallSide</code> 0 or 1), the rooms of its level found along it (fix round 1, ruling T3-R4): at
         * each place every {@link WALL_SAMPLE_STEP} cm at most along the side, its two ends included, the room of the first point {@link WALL_SIDE_OFFSETS} out of it
         * that is in one; the {@link WALL_TAGS} rooms of the most places, the most first (the first found first among equals); {@link RoomTags.OUTDOORS} alone when no
         * place is in a room. For anything else, its one tag ({@link #tagOfItem}).
         */
        public tagsOfItem(item: object | null, wallSide: number): number[] {
            if (item instanceof Wall && (wallSide === 0 || wallSide === 1)) {
                return this.tagsOfSide(item, wallSide).slice(0);
            }
            return [this.tagOfItem(item, wallSide)];
        }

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
            this.keptSides = {};
        }

        /** The tags of a wall side, kept until {@link #invalidate}. */
        private tagsOfSide(wall: Wall, wallSide: number): number[] {
            const key = "w" + wallSide + wall.getId();
            let tags = this.keptSides[key];
            if (tags === undefined) {
                const probes = WALL_SIDE_OFFSETS.map((offset: number): number[][] => samplesOf(wall, wallSide, offset));
                const counts: Record<string, number> = {};
                const found: number[] = [];
                for (let place = 0; place < probes[0].length; place++) {
                    let tag = OUTDOORS;
                    for (let i = 0; i < probes.length && tag === OUTDOORS; i++) {
                        tag = this.tagOfPoint(probes[i][place][0], probes[i][place][1], wall.getLevel());
                    }
                    if (tag !== OUTDOORS) {
                        if (counts[tag] === undefined) {
                            counts[tag] = 0;
                            found.push(tag);
                        }
                        counts[tag]++;
                    }
                }
                // the most places first, the first found first among equals (a stable order, whatever the engine's sort)
                const order = found.map((tag: number, index: number): number[] => [tag, index]);
                order.sort((a: number[], b: number[]): number => counts[b[0]] - counts[a[0]] || a[1] - b[1]);
                tags = order.length > 0 ? order.slice(0, WALL_TAGS).map((entry: number[]): number => entry[0]) : [OUTDOORS];
                this.keptSides[key] = tags;
            }
            return tags;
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
     * Returns the points <code>offset</code> cm out of a side of <code>wall</code> (0 the left one, its points from the first to the middle one, 1 the right one) at
     * places along the side's outline at most {@link WALL_SAMPLE_STEP} cm apart, the first at its start and the last at its end; each moved across the piece of the
     * outline it is on, away from the wall (the left of the outline's direction, for either side). A side of no length gives its point.
     */
    export function samplesOf(wall: Wall, wallSide: number, offset: number): number[][] {
        const points = wall.getPoints();
        const half = Math.floor(points.length / 2);
        const outline = wallSide === 0 ? points.slice(0, half) : points.slice(half);
        // the outline without its pieces of no length
        const side: number[][] = [outline[0]];
        const lengths: number[] = [];
        let total = 0;
        for (let i = 1; i < outline.length; i++) {
            const last = side[side.length - 1];
            const length = Math.sqrt((outline[i][0] - last[0]) * (outline[i][0] - last[0]) + (outline[i][1] - last[1]) * (outline[i][1] - last[1]));
            if (length > 0) {
                side.push(outline[i]);
                lengths.push(length);
                total += length;
            }
        }
        if (total === 0) {
            return [[side[0][0], side[0][1]]];
        }
        const count = Math.ceil(total / WALL_SAMPLE_STEP);
        const samples: number[][] = [];
        let piece = 0;
        let start = 0;
        for (let k = 0; k <= count; k++) {
            const at = total * k / count;
            // the piece of the outline holding the place (the last one for the end)
            while (piece < lengths.length - 1 && start + lengths[piece] < at) {
                start += lengths[piece];
                piece++;
            }
            const from = side[piece];
            const to = side[piece + 1];
            const part = Math.min(1, (at - start) / lengths[piece]);
            const dx = (to[0] - from[0]) / lengths[piece];
            const dy = (to[1] - from[1]) / lengths[piece];
            samples.push([from[0] + (to[0] - from[0]) * part + dy * offset, from[1] + (to[1] - from[1]) * part - dx * offset]);
        }
        return samples;
    }
}
