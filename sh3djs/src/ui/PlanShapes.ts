/*
 * Converted from Sweet Home 3D JS 7.5.2's PlanComponent.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * PlanComponent.js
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
 * The shapes the plan draws over the objects it shows: the handles of a selected object, the marks of the dimension lines, the compass and the camera.
 * They are drawn at the scale of the screen around (0, 0), except the camera's and the compass's, which are one unit wide.
 */
namespace PlanShapes {
    /** A line through <code>points</code>. */
    function open(...points: [number, number][]): Shape {
        const line = new GeneralPath();
        line.moveTo(points[0][0], points[0][1]);
        for (const point of points.slice(1)) {
            line.lineTo(point[0], point[1]);
        }
        return line;
    }

    /** The closed line through <code>points</code>. */
    function closed(...points: [number, number][]): Shape {
        const line = new GeneralPath(open(...points));
        line.closePath();
        return line;
    }

    /** The path made of <code>parts</code>, in their order. */
    function path(...parts: Shape[]): GeneralPath {
        const whole = new GeneralPath();
        for (const part of parts) {
            whole.append(part, false);
        }
        return whole;
    }

    function rollTransform(): AffineTransform {
        const transform = AffineTransform.getRotateInstance(-Math.PI / 2);
        transform.concatenate(AffineTransform.getScaleInstance(1, -1));
        return transform;
    }

    export const INDICATOR_STROKE = new BasicStroke(1.5);
    export const POINT_STROKE = new BasicStroke(2.0);
    export const POINT_INDICATOR: Ellipse2D = new Ellipse2D.Float(-1.5, -1.5, 3, 3);
    export const FURNITURE_ROTATION_INDICATOR = path(
        POINT_INDICATOR,
        new Arc2D.Float(-8, -8, 16, 16, 45, 180, Arc2D.OPEN),
        open([2.66, -5.66], [5.66, -5.66], [4.0, -8.3]));
    export const FURNITURE_PITCH_ROTATION_INDICATOR = path(
        POINT_INDICATOR,
        open([-4.5, 0], [-5.2, 0]),
        open([-9.0, 0], [-10, 0]),
        new Arc2D.Float(-12, -8, 5, 16, 200, 320, Arc2D.OPEN),
        open([-10.0, -4.5], [-12.3, -2.0], [-12.8, -5.8]));
    export const FURNITURE_ROLL_ROTATION_INDICATOR = FURNITURE_PITCH_ROTATION_INDICATOR.createTransformedShape(rollTransform());
    export const ELEVATION_POINT_INDICATOR: Rectangle2D = new Rectangle2D.Float(-1.5, -1.5, 3.0, 3.0);
    export const ELEVATION_INDICATOR = path(open([0, -5], [0, 5]), open([-2.5, 5], [2.5, 5]), open([-1.2, 1.5], [0, 4.5], [1.2, 1.5]));
    export const HEIGHT_POINT_INDICATOR: Rectangle2D = new Rectangle2D.Float(-1.5, -1.5, 3.0, 3.0);
    export const FURNITURE_HEIGHT_INDICATOR = path(
        open([0, -6], [0, 6]),
        open([-2.5, -6], [2.5, -6]),
        open([-2.5, 6], [2.5, 6]),
        open([-1.2, -2.5], [0.0, -5.5], [1.2, -2.5]),
        open([-1.2, 2.5], [0.0, 5.5], [1.2, 2.5]));
    export const LIGHT_POWER_POINT_INDICATOR: Rectangle2D = new Rectangle2D.Float(-1.5, -1.5, 3.0, 3.0);
    export const LIGHT_POWER_INDICATOR = path(
        closed([-8, 0], [-6.0, 0], [-6.0, -1]),
        closed([-3, 0], [-1.0, 0], [-1.0, -2.5], [-3.0, -1.8]),
        closed([2, 0], [4, 0], [4.0, -3.5], [2.0, -2.8]));
    export const FURNITURE_RESIZE_INDICATOR = path(
        new Rectangle2D.Float(-1.5, -1.5, 3.0, 3.0),
        open([5, -4], [7, -4], [7, 7], [-4, 7], [-4, 5]),
        open([3.5, 3.5], [9, 9]),
        open([7, 9.5], [10, 10], [9.5, 7]));
    export const WALL_ORIENTATION_INDICATOR = path(open([-4, -4], [4, 0], [-4, 4]));
    export const WALL_POINT: Ellipse2D = new Ellipse2D.Float(-3, -3, 6, 6);
    export const WALL_ARC_EXTENT_INDICATOR = path(
        new Arc2D.Float(-4, 1, 8, 5, 210, 120, Arc2D.OPEN),
        open([0, 6], [0, 11]),
        open([-1.8, 8.7], [0, 12], [1.8, 8.7]));
    export const WALL_AND_LINE_RESIZE_INDICATOR = path(open([5, -2], [5, 2]), open([6, 0], [11, 0]), open([8.7, -1.8], [12, 0], [8.7, 1.8]));
    export const CAMERA_YAW_ROTATION_INDICATOR = FURNITURE_ROTATION_INDICATOR.createTransformedShape(AffineTransform.getRotateInstance(-Math.PI / 4));
    export const CAMERA_PITCH_ROTATION_INDICATOR = FURNITURE_PITCH_ROTATION_INDICATOR.createTransformedShape(AffineTransform.getRotateInstance(Math.PI));
    export const CAMERA_ELEVATION_INDICATOR = path(open([0, -4], [0, 4]), open([-2.5, 4], [2.5, 4]), open([-1.2, 0.5], [0, 3.5], [1.2, 0.5]));
    export const CAMERA_HUMAN_BODY = new Area(path(
        new Ellipse2D.Float(-0.5, -0.425, 1.0, 0.85),
        new Ellipse2D.Float(-0.5, -0.3, 0.24, 0.6),
        new Ellipse2D.Float(0.26, -0.3, 0.24, 0.6)));
    export const CAMERA_HUMAN_HEAD = new Area(path(new Ellipse2D.Float(-0.18, -0.45, 0.36, 1.0), closed([-0.04, 0.55], [0, 0.65], [0.04, 0.55])));
    export const CAMERA_BODY = new Area(path(
        closed([0.5, 0.3], [0.45, 0.35], [0.2, 0.35], [0.2, 0.5], [-0.2, 0.5], [-0.2, 0.35], [-0.3, 0.35], [-0.35, 0.5], [-0.5, 0.3], [-0.5, -0.45], [-0.45, -0.5], [0.45, -0.5], [0.5, -0.45])));
    export const CAMERA_BUTTON: Ellipse2D = new Ellipse2D.Float(-0.37, -0.2, 0.15, 0.32);
    export const DIMENSION_LINE_MARK_END = path(open([-5, 5], [5, -5]), open([0, 5], [0, -5]));
    export const VERTICAL_DIMENSION_LINE_DISC: Ellipse2D = new Ellipse2D.Float(-1.5, -1.5, 3, 3);
    export const VERTICAL_DIMENSION_LINE = path(new Ellipse2D.Float(-5, -5, 10, 10));
    export const DIMENSION_LINE_HEIGHT_INDICATOR: Shape = FURNITURE_HEIGHT_INDICATOR;
    export const TEXT_LOCATION_INDICATOR = path(
        new Arc2D.Float(-2, 0, 4, 4, 190, 160, Arc2D.CHORD),
        open([0, 4], [0, 12]),
        open([-1.2, 8.5], [0.0, 11.5], [1.2, 8.5]),
        open([2.0, 3.0], [9, 6]),
        open([6, 6.5], [10, 7], [7.5, 3.5]),
        open([-2.0, 3.0], [-9, 6]),
        open([-6, 6.5], [-10, 7], [-7.5, 3.5]));
    export const TEXT_ANGLE_INDICATOR = path(
        new Arc2D.Float(-1.25, -1.25, 2.5, 2.5, 10, 160, Arc2D.CHORD),
        new Arc2D.Float(-8, -8, 16, 16, 30, 120, Arc2D.OPEN),
        open([4.0, -5.2], [6.9, -4.0], [5.8, -7.0]));
    export const LABEL_CENTER_INDICATOR: Ellipse2D = new Ellipse2D.Float(-1.0, -1.0, 2, 2);
    export const COMPASS_DISC: Ellipse2D = new Ellipse2D.Float(-0.5, -0.5, 1, 1);
    const COMPASS_NEEDLE = path(closed([0, -0.47], [0.15, 0.46], [0, 0.32], [-0.15, 0.46]));
    const COMPASS_NORTH_DIRECTION = path(open([-0.07, -0.55], [-0.07, -0.69], [0.07, -0.56], [0.07, -0.7]));
    const THIN_STROKE = new BasicStroke(0.01);
    const NEEDLE_STROKE = new BasicStroke(0.03);
    export const COMPASS = path(
        THIN_STROKE.createStrokedShape(COMPASS_DISC),
        THIN_STROKE.createStrokedShape(new Line2D.Float(-0.6, 0, -0.5, 0)),
        THIN_STROKE.createStrokedShape(new Line2D.Float(0.6, 0, 0.5, 0)),
        THIN_STROKE.createStrokedShape(new Line2D.Float(0, 0.6, 0, 0.5)),
        new BasicStroke(0.04, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND).createStrokedShape(new Line2D.Float(0, 0, 0, 0)),
        NEEDLE_STROKE.createStrokedShape(COMPASS_NEEDLE),
        NEEDLE_STROKE.createStrokedShape(COMPASS_NORTH_DIRECTION));
    export const COMPASS_ROTATION_INDICATOR = path(
        POINT_INDICATOR,
        new Arc2D.Float(-8, -7, 16, 16, 210, 120, Arc2D.OPEN),
        open([4.0, 5.66], [7.0, 5.66], [5.6, 8.3]));
    export const DIMENSION_LINE_HEIGHT_ROTATION_INDICATOR = COMPASS_ROTATION_INDICATOR.createTransformedShape(AffineTransform.getRotateInstance(Math.PI / 2));
    export const COMPASS_RESIZE_INDICATOR = path(
        new Rectangle2D.Float(-1.5, -1.5, 3.0, 3.0),
        open([4, -6], [6, -6], [6, 6], [4, 6]),
        open([5, 0], [9, 0]),
        open([9, -1.5], [12, 0], [9, 1.5]));
    export const ARROW = path(open([-5, -2], [0, 0], [-5, 2]));
}
