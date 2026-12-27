/*
 * Converted from Sweet Home 3D JS 7.5.2's HomePane.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomePane.js
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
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
 * Where a piece of furniture dropped in the 3D view goes in the home: on the piece, against the wall or on the floor seen at that place.
 */
class View3DDropLocation {
    /** The level the piece goes to, null in a home without levels. */
    public readonly level: Level | null;
    public readonly x: number;
    public readonly y: number;
    /** The elevation, null when the home decides it. */
    public readonly elevation: number | null;

    /** @param x, y a place in the 3D view, in pixels */
    public constructor(home: Home, view: HomeComponent3D, piece: HomePieceOfFurniture, x: number, y: number) {
        const target = view.getClosestSelectableItemAt(x, y);
        const selectedLevel = home.getSelectedLevel();
        this.level = target != null && Objects.implementsInterface<Elevatable>(target, "com.eteks.sweethome3d.model.Elevatable") && !target.isAtLevel(selectedLevel)
            ? target.getLevel()
            : selectedLevel;
        const getPointOnFloor = (): number[] => view.getVirtualWorldPointAt(x, y, this.level == null ? 0 : this.level.getElevation());
        let location: number[];
        if (target instanceof HomePieceOfFurniture) {
            location = View3DDropLocation.onPiece(home, target, piece, getPointOnFloor());
        } else if (target instanceof Wall && target.getArcExtent() == null) {
            location = View3DDropLocation.againstWall(home.getCamera(), target, piece, getPointOnFloor());
        } else if (home.isEmpty()) {
            location = [0, 0, 0];
        } else {
            location = View3DDropLocation.centered(piece, getPointOnFloor());
        }
        this.x = location[0];
        this.y = location[1];
        this.elevation = location.length === 3 ? location[2] : null;
    }

    /** Returns the corner of <code>piece</code> when its center is at <code>point</code>. */
    private static centered(piece: HomePieceOfFurniture, point: number[]): number[] {
        return [point[0] - piece.getWidth() / 2, point[1] - piece.getDepth() / 2];
    }

    private static onPiece(home: Home, target: HomePieceOfFurniture, piece: HomePieceOfFurniture, pointOnFloor: number[]): number[] {
        const camera = home.getCamera();
        let center = [target.getX(), target.getY()];
        const middle = PlanController.computeIntersection(pointOnFloor[0], pointOnFloor[1], camera.getX(), camera.getY(),
            center[0], center[1], center[0] + Math.cos(target.getAngle()), center[1] + Math.sin(target.getAngle()));
        if (Point2D.distance(middle[0], middle[1], center[0], center[1]) < target.getWidth() / 2) {
            center = middle;
        }
        const [x, y] = View3DDropLocation.centered(piece, center);
        return [x, y, View3DDropLocation.getElevation(home, target, pointOnFloor, x, y)];
    }

    /** Returns the elevation of a piece put on <code>target</code>: for a shelf unit, the one of the place seen; else its top, or the floor when nothing goes on it. */
    private static getElevation(home: Home, target: HomePieceOfFurniture, pointOnFloor: number[], x: number, y: number): number {
        if (target instanceof HomeShelfUnit) {
            const camera = home.getCamera();
            const level = home.getSelectedLevel();
            return (camera.getZ() - (level == null ? 0 : level.getElevation()))
                / Point2D.distance(pointOnFloor[0], pointOnFloor[1], camera.getX(), camera.getY()) * Point2D.distance(pointOnFloor[0], pointOnFloor[1], x, y);
        }
        if (target.isHorizontallyRotated()) {
            return target.getElevation() + target.getHeightInPlan();
        }
        return target.getDropOnTopElevation() >= 0 ? target.getElevation() + target.getHeight() * target.getDropOnTopElevation() : 0;
    }

    /** The side of the wall that faces the camera, where the line from the camera to the floor crosses it. */
    private static againstWall(camera: Camera, wall: Wall, piece: HomePieceOfFurniture, pointOnFloor: number[]): number[] {
        const points = wall.getPoints();
        const crossing = (start: number[], end: number[]): number[] =>
            PlanController.computeIntersection(pointOnFloor[0], pointOnFloor[1], camera.getX(), camera.getY(), start[0], start[1], end[0], end[1]);
        const left = crossing(points[0], points[1]);
        const right = crossing(points[3], points[2]);
        const side = Point2D.distanceSq(camera.getX(), camera.getY(), left[0], left[1]) < Point2D.distanceSq(camera.getX(), camera.getY(), right[0], right[1]) ? left : right;
        const angle = Math.atan((wall.getYEnd() - wall.getYStart()) / (wall.getXEnd() - wall.getXStart()));
        return [side[0] - piece.getWidth() / 2 * Math.cos(angle), side[1] - piece.getWidth() / 2 * Math.sin(angle)];
    }
}
