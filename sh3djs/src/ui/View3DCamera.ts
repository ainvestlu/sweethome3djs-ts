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
 * Where the 3D canvas looks from and how far: it follows a camera of the home, at once or with a short move.
 */
class View3DCamera {
    /** How long a move lasts. */
    private static readonly MOVE_DURATION: number = 75; // ms

    private readonly canvas3D: HTMLCanvas3D;
    private readonly extent: HomeExtent;
    /** Where the canvas looks from now. */
    private shown: View3DCamera.Position;
    private move: View3DCamera.Move | null = null;

    public constructor(canvas3D: HTMLCanvas3D, extent: HomeExtent, camera: Camera) {
        this.canvas3D = canvas3D;
        this.extent = extent;
        this.shown = View3DCamera.positionOf(camera);
        this.jumpTo(camera);
    }

    /** Shows what <code>camera</code> sees, and stops the move under way, if any. */
    public jumpTo(camera: Camera): void {
        this.updateFieldOfView(camera);
        this.stop();
        this.show(View3DCamera.positionOf(camera));
    }

    /** Goes to where <code>camera</code> is with a move, from where the move under way is, if any. */
    public moveTo(camera: Camera): void {
        this.updateFieldOfView(camera);
        const end = View3DCamera.positionOf(camera);
        const current = this.move;
        if (current != null && View3DCamera.areEqual(current.end, end)) {
            return;
        }
        const moving = current != null && current.alpha < 1;
        if (current != null && current.alpha < 0.3) {
            // Jump directly to final location
            this.show(current.end);
        }
        this.move = {start: this.shown, end: end, alpha: 0, startTime: Date.now()};
        if (!moving) {
            requestAnimationFrame(this.nextFrame);
        }
    }

    /** Stops the move under way where it is. */
    public stop(): void {
        this.move = null;
    }

    private readonly nextFrame = (): void => {
        const move = this.move;
        if (move != null) {
            const alpha = Math.min(1, (Date.now() - move.startTime) / View3DCamera.MOVE_DURATION);
            if (move.alpha !== alpha) {
                this.show(View3DCamera.interpolate(move, alpha));
                move.alpha = alpha;
            }
            if (alpha < 1) {
                requestAnimationFrame(this.nextFrame);
            }
        }
    };

    private show(position: View3DCamera.Position): void {
        const rotation = mat4.create();
        mat4.fromYRotation(rotation, -position.yaw + Math.PI);
        const pitchRotation = mat4.create();
        mat4.fromXRotation(pitchRotation, -position.pitch);
        mat4.mul(rotation, rotation, pitchRotation);

        const transform = mat4.create();
        mat4.translate(transform, transform, vec3.fromValues(position.x, position.z, position.y));
        mat4.mul(transform, transform, rotation);
        this.canvas3D.setViewPlatformTransform(transform);
        this.shown = position;
    }

    /** Updates the angle of the canvas from the field of view of <code>camera</code>, and its clip distances from what it sees. */
    private updateFieldOfView(camera: Camera): void {
        const fieldOfView = camera.getFieldOfView() !== 0 ? camera.getFieldOfView() : Math.PI * 63 / 180;
        this.canvas3D.setFieldOfView(fieldOfView);
        // It's recommended to keep ratio between back and front clip distances under 3000 with a depth buffer of 16 bits
        const lowDepth = this.canvas3D.getDepthBits() <= 16;
        const frontBackDistanceRatio = lowDepth ? 3000 : 500000;
        let frontClipDistance = Math.max(2.5, 0.1 * (lowDepth ? this.distanceToHome(camera) : camera.getZ() - this.extent.getHeight()));
        const canvasBounds = this.canvas3D.getHTMLElement().getBoundingClientRect();
        if (camera.getZ() > 0 && canvasBounds.width !== 0 && canvasBounds.height !== 0) {
            const halfVerticalFieldOfView = Math.atan(Math.tan(fieldOfView / 2) * canvasBounds.height / canvasBounds.width);
            const fieldOfViewBottomAngle = camera.getPitch() + halfVerticalFieldOfView;
            // If the horizon is above the frustrum bottom, take into account the distance to the ground
            if (fieldOfViewBottomAngle > 0) {
                const distanceToGround = camera.getZ() / Math.sin(fieldOfViewBottomAngle);
                // Ensure the ground is always visible at the back clip distance
                frontClipDistance = Math.max(Math.min(frontClipDistance, 0.35 * distanceToGround), distanceToGround / frontBackDistanceRatio);
            }
        }
        this.canvas3D.setFrontClipDistance(frontClipDistance);
        this.canvas3D.setBackClipDistance(frontClipDistance * frontBackDistanceRatio);
    }

    private distanceToHome(camera: Camera): number {
        const bounds = this.extent.getBounds();
        return bounds != null ? HomeExtent.getDistanceToBox(camera.getX(), camera.getY(), camera.getZ(), bounds) : 0;
    }

    private static positionOf(camera: Camera): View3DCamera.Position {
        return {x: camera.getX(), y: camera.getY(), z: camera.getZ(), yaw: camera.getYaw(), pitch: camera.getPitch()};
    }

    private static areEqual(position1: View3DCamera.Position, position2: View3DCamera.Position): boolean {
        return position1.x === position2.x
            && position1.y === position2.y
            && position1.z === position2.z
            && position1.yaw === position2.yaw
            && position1.pitch === position2.pitch;
    }

    /** Returns the position between the start (<code>alpha</code> 0) and the end (1) of a move. */
    private static interpolate(move: View3DCamera.Move, alpha: number): View3DCamera.Position {
        const between = (start: number, end: number): number => start + (end - start) * alpha;
        const start = move.start;
        const end = move.end;
        return {x: between(start.x, end.x), y: between(start.y, end.y), z: between(start.z, end.z), yaw: between(start.yaw, end.yaw), pitch: between(start.pitch, end.pitch)};
    }
}

namespace View3DCamera {
    export interface Position {
        x: number;
        y: number;
        z: number;
        yaw: number;
        pitch: number;
    }

    /** A move of the point of view: <code>alpha</code> is the part of it already done. */
    export interface Move {
        start: Position;
        end: Position;
        startTime: number;
        alpha: number;
    }
}
