/*
 * Converted from Sweet Home 3D JS 7.5.2's HomeComponent3D.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomeComponent3D.js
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
 * How far the objects of a home reach, quickly computed and kept until {@link #invalidate}: what the 3D view sets its clip distances from.
 */
class HomeExtent {
    private readonly home: Home;
    /** The box around the objects of the home, <code>null</code> for a home without one; <code>undefined</code> until it is computed. */
    private bounds: BoundingBox3D | null | undefined;
    private height: number | undefined;

    public constructor(home: Home) {
        this.home = home;
    }

    /** Forgets what was computed: an object of the home changed. */
    public invalidate(): void {
        this.bounds = undefined;
        this.height = undefined;
    }

    /** Returns quickly computed bounds of the objects in home, in the coordinates of the home (z is the height). */
    public getBounds(): BoundingBox3D | null {
        if (this.bounds === undefined) {
            this.bounds = this.computeBounds();
        }
        return this.bounds;
    }

    private computeBounds(): BoundingBox3D | null {
        let bounds: BoundingBox3D | null = null;
        const add = (x: number, y: number, z: number): void => {
            const point = vec3.fromValues(x, y, z);
            if (bounds == null) {
                bounds = new BoundingBox3D(point, point);
            } else {
                bounds.combine(point);
            }
        };
        for (const piece of this.home.getFurniture()) {
            if (piece.isVisible() && HomeExtent.isViewable(piece)) {
                const halfMaxDimension = Math.max(piece.getWidthInPlan(), piece.getDepthInPlan()) / 2;
                const elevation = piece.getGroundElevation();
                add(piece.getX() - halfMaxDimension, piece.getY() - halfMaxDimension, elevation);
                add(piece.getX() + halfMaxDimension, piece.getY() + halfMaxDimension, elevation + piece.getHeightInPlan());
            }
        }
        for (const wall of this.home.getWalls()) {
            if (HomeExtent.isViewable(wall)) {
                const elevation = HomeExtent.elevationOf(wall);
                add(wall.getXStart(), wall.getYStart(), elevation);
                // The base read the elevation again from a member the point has not: the top of a wall was not a number (defect 873)
                add(wall.getXEnd(), wall.getYEnd(), elevation + this.heightOf(wall));
            }
        }
        for (const room of this.home.getRooms()) {
            if (HomeExtent.isViewable(room)) {
                add(room.getXCenter(), room.getYCenter(), HomeExtent.elevationOf(room));
            }
        }
        for (const dimensionLine of this.home.getDimensionLines()) {
            if (dimensionLine.isVisibleIn3D() && HomeExtent.isViewable(dimensionLine)) {
                const elevation = HomeExtent.elevationOf(dimensionLine);
                add(dimensionLine.getXStart(), dimensionLine.getYStart(), elevation + dimensionLine.getElevationStart());
                add(dimensionLine.getXEnd(), dimensionLine.getYEnd(), elevation + dimensionLine.getElevationEnd());
            }
        }
        for (const label of this.home.getLabels()) {
            if (label.getPitch() != null && HomeExtent.isViewable(label)) {
                add(label.getX(), label.getY(), label.getGroundElevation());
            }
        }
        for (const polyline of this.home.getPolylines()) {
            if (polyline.isVisibleIn3D() && HomeExtent.isViewable(polyline)) {
                for (const point of polyline.getPoints()) {
                    add(point[0], point[1], polyline.getGroundElevation());
                }
            }
        }
        return bounds;
    }

    /** Returns quickly computed height of the home. */
    public getHeight(): number {
        if (this.height === undefined) {
            this.height = this.computeHeight();
        }
        return this.height;
    }

    private computeHeight(): number {
        let height = 0;
        for (const piece of this.home.getFurniture()) {
            if (piece.isVisible() && HomeExtent.isViewable(piece)) {
                height = Math.max(height, piece.getGroundElevation() + piece.getHeight());
            }
        }
        for (const wall of this.home.getWalls()) {
            if (HomeExtent.isViewable(wall)) {
                const heightAtEnd = wall.getHeight() != null ? wall.getHeightAtEnd() : null;
                height = Math.max(height, HomeExtent.elevationOf(wall) + Math.max(this.heightOf(wall), heightAtEnd ?? 0));
            }
        }
        for (const room of this.home.getRooms()) {
            if (HomeExtent.isViewable(room)) {
                height = Math.max(height, HomeExtent.elevationOf(room));
            }
        }
        for (const polyline of this.home.getPolylines()) {
            if (polyline.isVisibleIn3D() && HomeExtent.isViewable(polyline)) {
                height = Math.max(height, polyline.getGroundElevation());
            }
        }
        for (const dimensionLine of this.home.getDimensionLines()) {
            if (dimensionLine.isVisibleIn3D() && HomeExtent.isViewable(dimensionLine)) {
                height = Math.max(height, HomeExtent.elevationOf(dimensionLine) + Math.max(dimensionLine.getElevationStart(), dimensionLine.getElevationEnd()));
            }
        }
        for (const label of this.home.getLabels()) {
            if (label.getPitch() != null && HomeExtent.isViewable(label)) {
                height = Math.max(height, label.getGroundElevation());
            }
        }
        return height;
    }

    /**
     * Returns the distance between the point at the given coordinates (x,y,z) and <code>box</code>, 0 inside it. The base took the closest of the distances to its six
     * sides, which is the same distance, except for a flat box, whose sides without area gave none.
     */
    public static getDistanceToBox(x: number, y: number, z: number, box: BoundingBox3D): number {
        const lower = vec3.create();
        const upper = vec3.create();
        box.getLower(lower);
        box.getUpper(upper);
        const offset = [x, y, z].map((value, axis) => Math.max(lower[axis] - value, 0, value - upper[axis]));
        return Math.sqrt(offset[0] * offset[0] + offset[1] * offset[1] + offset[2] * offset[2]);
    }

    private heightOf(wall: Wall): number {
        return wall.getHeight() ?? this.home.getWallHeight();
    }

    private static isViewable(item: { getLevel(): Level | null }): boolean {
        const level = item.getLevel();
        return level == null || level.isViewable();
    }

    private static elevationOf(item: { getLevel(): Level | null }): number {
        const level = item.getLevel();
        return level != null ? level.getElevation() : 0;
    }
}
