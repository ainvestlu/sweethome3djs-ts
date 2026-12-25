/*
 * ModelPreviewModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): what the page's 3D model preview decides with no DOM (the page-code wave, plan 6, Task 12, ruling P6-B): how a pointer, a wheel or the
 * animation moves the view, the view platform's matrix, the box a model is fitted in, and the arithmetic of a hinge, a rail or a ball dragged. The decisions are those of the base
 * ModelPreviewComponent.js (`git show 78d70cf7:sh3djs/src/ModelPreviewComponent.js`, cited MPC:<line>).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The logic half of <code>ModelPreviewComponent</code>.
 */
namespace ModelPreviewModel {
    /** The point of view of the preview: the angles of its two rotations and the factor of its distance (the zoom). */
    export interface State {
        yaw: number;
        pitch: number;
        distanceFactor: number;
    }

    /** What a change of the previewed piece's bounds moves in the piece (its position, elevation and size). */
    export interface BoundsChange {
        x: number;
        y: number;
        elevation: number;
        width: number;
        depth: number;
        height: number;
    }

    /** A point of the canvas, in pixels. */
    export interface Point {
        x: number;
        y: number;
    }

    /** Radians of yaw or pitch per pixel dragged (MPC:45). */
    export const ANGLE_FACTOR = 0.02;
    /** Exponent of the zoom per unit of a wheel or a vertical drag (MPC:46). */
    export const ZOOM_FACTOR = 0.02;
    /** The nearest the zoom goes (MPC:123, :394). */
    export const MIN_DISTANCE_FACTOR = 0.5;
    /** The farthest the zoom goes (MPC:123, :394). */
    export const MAX_DISTANCE_FACTOR = 1.3;
    /** The longest a snapshot waits for the textures, in milliseconds (MPC:709-722, :713; the picture of the plan waits as long). */
    export const SNAPSHOT_WAIT_MS = 5000;
    /** The pause between two looks at the loading of the textures, in milliseconds (MPC:716). */
    export const SNAPSHOT_POLL_MS = 50;
    /** The side of the box, as wide as the canvas, in which a model is fitted (MPC:564, :677). */
    export const BOX_SIDE = 1.8;

    /** The point of view a preview starts from and goes back to when it shows a model (<code>setDefaultTransform</code>, MPC:433-438). */
    export function initial(): State {
        return {yaw: Math.PI / 8, pitch: -Math.PI / 16, distanceFactor: 1};
    }

    /**
     * Returns the view turned by a drag of <code>dx</code> pixels across and <code>dy</code> pixels down (MPC:374-390): the yaw loses <code>ANGLE_FACTOR * dx</code> and the
     * pitch <code>ANGLE_FACTOR * dy</code>. A <code>boundedPitch</code> view keeps the pitch between -PI / 4 and 0, a view of a deformable model is free to go round. Nothing
     * wraps the yaw: a drag of many turns gives an angle of many turns (the yaw of the base was never reduced either; only the animation's step is, see <code>turn</code>).
     */
    export function rotate(state: State, dx: number, dy: number, boundedPitch: boolean): State {
        const pitch = state.pitch - ANGLE_FACTOR * dy;
        return {
            yaw: state.yaw - ANGLE_FACTOR * dx,
            pitch: boundedPitch ? Math.max(-Math.PI / 4, Math.min(0, pitch)) : pitch,
            distanceFactor: state.distanceFactor
        };
    }

    /** Returns the view with its distance factor multiplied by <code>factor</code>, kept between 0.5 and 1.3 (MPC:123, :394). */
    export function scaleBy(state: State, factor: number): State {
        return {
            yaw: state.yaw,
            pitch: state.pitch,
            distanceFactor: Math.max(MIN_DISTANCE_FACTOR, Math.min(MAX_DISTANCE_FACTOR, state.distanceFactor * factor))
        };
    }

    /** Returns the view zoomed by a wheel turned by <code>wheelDelta</code> (or a vertical drag of that many pixels with the alt key), kept between 0.5 and 1.3 (MPC:393-396). */
    export function zoom(state: State, wheelDelta: number): State {
        return scaleBy(state, Math.exp(wheelDelta * ZOOM_FACTOR));
    }

    /** Returns the view zoomed by two fingers that were <code>lastDistance</code> apart and are <code>newDistance</code> apart (MPC:119-124). */
    export function pinch(state: State, lastDistance: number, newDistance: number): State {
        return scaleBy(state, lastDistance / newDistance);
    }

    /**
     * Returns the view after the rotation animation ran <code>elapsedMs</code> milliseconds at <code>roundsPerMinute</code>: the yaw grows by the step of the animation, which is
     * taken modulo a turn (MPC:941-946: <code>(elapsed * angularSpeed) % (2 * Math.PI)</code>). The yaw itself is never wrapped.
     */
    export function turn(state: State, elapsedMs: number, roundsPerMinute: number): State {
        const angularSpeed = roundsPerMinute * 2 * Math.PI / 60000;
        return {yaw: state.yaw + (elapsedMs * angularSpeed) % (2 * Math.PI), pitch: state.pitch, distanceFactor: state.distanceFactor};
    }

    /** Returns the zoom a wheel event means: the browser's <code>deltaY / 2</code>, else the legacy <code>wheelDelta</code> turned round (MPC:149). */
    export function wheelAmount(deltaY: number | undefined, wheelDelta: number): number {
        return deltaY !== undefined ? deltaY / 2 : -wheelDelta / 3;
    }

    /**
     * Returns the inverse of <code>matrix</code>; a matrix that has none threw a TypeError in the base (the product with the <code>null</code> that gl-matrix gives), as this does.
     */
    export function inverse(matrix: ArrayLike<number>): Float32Array {
        const inverted = mat4.invert(mat4.create(), matrix);
        if (inverted == null) {
            throw new TypeError("The matrix has no inverse");
        }
        return inverted;
    }

    /**
     * Returns the inverse of <code>matrix</code>, or <code>null</code> when it has none, as gl-matrix gives it: the base kept the <code>null</code> and failed only where it used it
     * (the drag, for the matrix back to the origin of a node).
     */
    export function inverseOrNull(matrix: ArrayLike<number>): Float32Array | null {
        return mat4.invert(mat4.create(), matrix);
    }

    /** Returns the translation to <code>center</code> (the start of the matrix from the origin of a pivot, MPC:216-219). */
    export function translationTo(center: ArrayLike<number>): Float32Array {
        const translation = mat4.create();
        translation[12] = center[0];
        translation[13] = center[1];
        translation[14] = center[2];
        return translation;
    }

    /** What the view's angles turn: the rotation of the yaw, that of the pitch, and the inverse of the yaw then the pitch, which takes an axis of the model to the screen (MPC:221-225, :240-243). */
    export interface ViewRotations {
        yaw: Float32Array;
        pitch: Float32Array;
        atScreen: Float32Array;
    }

    export function viewRotations(state: State): ViewRotations {
        const pitch = mat4.create();
        mat4.fromXRotation(pitch, state.pitch);
        const yaw = mat4.create();
        mat4.fromYRotation(yaw, state.yaw);
        const atScreen = mat4.clone(yaw);
        mat4.mul(atScreen, atScreen, pitch);
        mat4.invert(atScreen, atScreen);
        return {yaw: yaw, pitch: pitch, atScreen: atScreen};
    }

    /**
     * Returns the matrix from the origin of a hinge or a rail (MPC:262-270): the translation to the pivot, the inverse of <code>rootToModel</code> (kept as it is when it has no inverse,
     * as gl-matrix's in place inversion did in the base) and the <code>rotation</code> to the node's largest dimension.
     */
    export function hingeFromOrigin(translation: Float32Array, rootToModel: Float32Array, rotation: Float32Array): Float32Array {
        const fromOrigin = mat4.clone(translation);
        mat4.invert(rootToModel, rootToModel);
        mat4.mul(fromOrigin, fromOrigin, rootToModel);
        mat4.mul(fromOrigin, fromOrigin, rotation);
        return fromOrigin;
    }

    /** Returns the matrix from the origin of a ball or a mannequin's part (MPC:272-277): the translation, the inverse of the transform to the model node, then the yaw and the pitch. */
    export function ballFromOrigin(translation: Float32Array, nodeToModelInverse: Float32Array, rotations: ViewRotations): Float32Array {
        const fromOrigin = mat4.clone(translation);
        mat4.mul(fromOrigin, fromOrigin, nodeToModelInverse);
        mat4.mul(fromOrigin, fromOrigin, rotations.yaw);
        mat4.mul(fromOrigin, fromOrigin, rotations.pitch);
        return fromOrigin;
    }

    /** Returns what a step changes in the node: the step taken around the pivot, that is back to the origin, the step, then from the origin (MPC:326-327). */
    export function aroundPivot(fromOrigin: Float32Array, step: Float32Array, toOrigin: Float32Array): Float32Array {
        const additionalTransform = mat4.clone(step);
        mat4.mul(additionalTransform, additionalTransform, toOrigin);
        mat4.mul(additionalTransform, fromOrigin, additionalTransform);
        return additionalTransform;
    }

    /** Returns the distance between two points (MPC:140-142). */
    export function distance(x1: number, y1: number, x2: number, y2: number): number {
        return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    }

    /**
     * Returns the matrix of the view platform for <code>state</code> (<code>updateViewPlatformTransform</code>, MPC:500-516): the scale, then the yaw, then the pitch, then the
     * translation to the distance from which a scene 2 units wide fills the field of view.
     */
    export function viewPlatformTransform(state: State): Float32Array {
        // Default distance used to view a 2 unit wide scene
        const nominalDistanceToCenter = 1.4 / Math.tan(Math.PI / 8);
        const translation = mat4.create();
        mat4.translate(translation, translation, vec3.fromValues(0, 0, nominalDistanceToCenter));
        const pitchRotation = mat4.create();
        mat4.rotateX(pitchRotation, pitchRotation, state.pitch);
        const yawRotation = mat4.create();
        mat4.rotateY(yawRotation, yawRotation, state.yaw);
        const scale = mat4.create();
        mat4.scale(scale, scale, vec3.fromValues(state.distanceFactor, state.distanceFactor, state.distanceFactor));

        mat4.mul(pitchRotation, pitchRotation, translation);
        mat4.mul(yawRotation, yawRotation, pitchRotation);
        mat4.mul(scale, scale, yawRotation);
        return scale;
    }

    /** Returns the factor that fits a model of the given sizes in the box as wide as the canvas (MPC:564, :677). */
    export function fitScale(width: number, height: number, depth: number): number {
        return BOX_SIDE / Math.max(Math.max(width, depth), height);
    }

    /** Tells whether a snapshot can be taken now: the textures are loaded, or the wait of <code>SNAPSHOT_WAIT_MS</code> is over (MPC:713). */
    export function snapshotReady(loadingCompleted: boolean, waitedMs: number): boolean {
        return loadingCompleted || waitedMs >= SNAPSHOT_WAIT_MS;
    }

    /**
     * Returns where the centre of a node, once projected to the canvas (coordinates from -1 to 1, y upwards), is in pixels of an element <code>width</code> by
     * <code>height</code>: the point a node is turned around when it is dragged (MPC:201-202).
     */
    export function pivotPixel(projectedX: number, projectedY: number, width: number, height: number): Point {
        return {x: (projectedX / 2 + 0.5) * width, y: height * (0.5 - projectedY / 2)};
    }

    /**
     * Returns the rotation that brings the largest dimension of a hinge (or the axis of a rail) of size <code>nodeSize</code> to the axis a drag turns it around, taking into
     * account the direction of the axes at the screen (<code>screenRotation</code> is the inverse of the view's yaw and pitch): the identity when the largest dimension is the depth
     * and the axis faces the screen the right way (MPC:222-265, from the absolute value of the node's size to the matrices' product).
     * A <code>rail</code> slides, a hinge turns, and the two read the direction of the axis the other way round.
     */
    export function pivotRotation(rail: boolean, nodeSize: ArrayLike<number>, screenRotation: Float32Array): Float32Array {
        const rotation = mat4.create();
        const width = Math.abs(nodeSize[0]);
        const height = Math.abs(nodeSize[1]);
        const depth = Math.abs(nodeSize[2]);
        if (height > width && height > depth) {
            const yAxisAtScreen = vec3.fromValues(0, 1, 0);
            vec3.transformMat4(yAxisAtScreen, yAxisAtScreen, screenRotation);
            if (rail ? yAxisAtScreen[1] > 0 : yAxisAtScreen[2] < 0) {
                mat4.fromXRotation(rotation, Math.PI / 2);
            } else {
                mat4.fromXRotation(rotation, -Math.PI / 2);
            }
        } else if (depth > width && depth > height) {
            const zAxisAtScreen = vec3.fromValues(0, 0, 1);
            vec3.transformMat4(zAxisAtScreen, zAxisAtScreen, screenRotation);
            if (rail ? zAxisAtScreen[0] > 0 : zAxisAtScreen[2] < 0) {
                mat4.fromXRotation(rotation, Math.PI);
            }
        } else {
            const xAxisAtScreen = vec3.fromValues(1, 0, 0);
            vec3.transformMat4(xAxisAtScreen, xAxisAtScreen, screenRotation);
            if (rail ? xAxisAtScreen[0] > 0 : xAxisAtScreen[2] < 0) {
                mat4.fromYRotation(rotation, -Math.PI / 2);
            } else {
                mat4.fromYRotation(rotation, Math.PI / 2);
            }
        }
        return rotation;
    }

    /**
     * Returns the transformation that one step of a drag adds to a node, from where the pointer was to where it is, around <code>pivot</code> in pixels (MPC:314-329): a rail slides
     * by the distance the pointer moved (towards the left when the pointer goes left), a hinge or a ball turns by the angle the pointer made around the pivot. The result is applied
     * after the transformation to the origin of the node and before the one back (MPC:326-327).
     */
    export function dragTransform(rail: boolean, pivot: Point, last: Point, now: Point): Float32Array {
        const additionalTransform = mat4.create();
        if (rail) {
            mat4.translate(additionalTransform, additionalTransform,
                vec3.fromValues(0, 0, distance(now.x, now.y, last.x, last.y) * (last.x - now.x < 0 ? -1 : (last.x - now.x === 0 ? 0 : 1))));
        } else {
            const angle = Math.atan2(pivot.y - now.y, now.x - pivot.x) - Math.atan2(pivot.y - last.y, last.x - pivot.x);
            mat4.fromZRotation(additionalTransform, angle);
        }
        return additionalTransform;
    }

    /**
     * Returns what moves in a piece whose bounds went from [<code>oldLower</code>, <code>oldUpper</code>] to [<code>newLower</code>, <code>newUpper</code>] (the bounds of its model
     * node, y upwards, MPC:340-352 and :764-782): its centre, its elevation by the lowest point and its size.
     */
    export function boundsChange(oldLower: ArrayLike<number>, oldUpper: ArrayLike<number>, newLower: ArrayLike<number>, newUpper: ArrayLike<number>): BoundsChange {
        return {
            x: (newUpper[0] + newLower[0]) / 2 - (oldUpper[0] + oldLower[0]) / 2,
            y: (newUpper[2] + newLower[2]) / 2 - (oldUpper[2] + oldLower[2]) / 2,
            elevation: newLower[1] - oldLower[1],
            width: newUpper[0] - newLower[0],
            depth: newUpper[2] - newLower[2],
            height: newUpper[1] - newLower[1]
        };
    }

    /** Returns the name of the transformation a deformable group stands for: the group's name without the suffix of the deformable groups (MPC:360, :805). */
    export function transformationName(groupName: string): string {
        return groupName.substring(0, groupName.length - ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX.length);
    }

    /** Returns the 4 x 4 matrix of a transformation made of 3 rows of 4 numbers (the matrix of a <code>Transformation</code>, MPC:811-816). */
    export function transformationMatrix(rows: number[][]): Float32Array {
        const matrix = mat4.create();
        mat4.set(matrix,
            rows[0][0], rows[1][0], rows[2][0], 0,
            rows[0][1], rows[1][1], rows[2][1], 0,
            rows[0][2], rows[1][2], rows[2][2], 0,
            rows[0][3], rows[1][3], rows[2][3], 1);
        return matrix;
    }

    /** Returns the 3 rows of 4 numbers of a transformation that holds the 4 x 4 matrix <code>transform</code> (MPC:367-370). */
    export function transformationRows(transform: ArrayLike<number>): number[][] {
        return [[transform[0], transform[4], transform[8], transform[12]],
            [transform[1], transform[5], transform[9], transform[13]],
            [transform[2], transform[6], transform[10], transform[14]]];
    }

    /**
     * Returns the transformations of a piece once the group called <code>name</code> was moved to <code>transform</code>: a copy of the list, the one of the same name
     * removed (the first), then the new one at the end (MPC:356-370).
     */
    export function replaceTransformation(transformations: Transformation[] | null, name: string, transform: ArrayLike<number>): Transformation[] {
        const list = transformations != null ? transformations.slice() : [];
        for (let i = 0; i < list.length; i++) {
            if (name === list[i].getName()) {
                list.splice(i, 1);
                break;
            }
        }
        list.push(new Transformation(name, transformationRows(transform)));
        return list;
    }
}
