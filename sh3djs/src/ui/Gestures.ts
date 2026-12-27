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
 * What the plan and the 3D view read of the mouse and the fingers.
 */
namespace Gestures {
    export interface Point {
        readonly x: number;
        readonly y: number;
    }

    export interface Touch {
        readonly clientX: number;
        readonly clientY: number;
    }

    /** The fingers of an event, whether the browser tells them together or pointer by pointer. */
    export interface Gesture {
        readonly ev: TouchEvent | PointerEvent;
        readonly targetTouches: Touch[];
        readonly changedTouches: Touch[];
    }

    export interface Modifiers {
        readonly shiftKey: boolean;
        readonly altKey: boolean;
        readonly ctrlKey: boolean;
        readonly metaKey: boolean;
    }

    /** Returns whether the browser is one that tells the fingers with pointer events only: IE and the first Edge. */
    export function usesPointerEvents(): boolean {
        return OperatingSystem.isInternetExplorerOrLegacyEdge() && window.PointerEvent !== undefined;
    }

    export function isShiftDown(ev: Modifiers): boolean {
        return ev.shiftKey && !ev.altKey && !ev.ctrlKey && !ev.metaKey;
    }

    export function isAlignmentActivated(ev: Modifiers): boolean {
        return OperatingSystem.isWindows() || OperatingSystem.isMacOSX()
            ? ev.shiftKey
            : ev.shiftKey && !ev.altKey;
    }

    export function isDuplicationActivated(ev: Modifiers): boolean {
        return OperatingSystem.isMacOSX() ? ev.altKey : ev.ctrlKey;
    }

    export function isMagnetismToggled(ev: Modifiers): boolean {
        if (OperatingSystem.isWindows()) {
            return ev.altKey;
        }
        return OperatingSystem.isMacOSX() ? ev.metaKey : ev.shiftKey && ev.altKey;
    }

    export function distance(point1: Point, point2: Point): number {
        return Math.sqrt(Math.pow(point2.x - point1.x, 2) + Math.pow(point2.y - point1.y, 2));
    }

    function touchDistance(touch1: Touch, touch2: Touch): number {
        return distance({x: touch1.clientX, y: touch1.clientY}, {x: touch2.clientX, y: touch2.clientY});
    }

    /** Returns the distance between the first two fingers of a gesture. */
    export function pinchDistance(gesture: Gesture): number {
        return touchDistance(gesture.targetTouches[0], gesture.targetTouches[1]);
    }

    function copy(touches: ArrayLike<Touch>): Touch[] {
        const copied: Touch[] = [];
        for (let i = 0; i < touches.length; i++) {
            copied.push({clientX: touches[i].clientX, clientY: touches[i].clientY});
        }
        return copied;
    }

    /** Returns the touches of an event, copied because old iOS reuse the same list between events. */
    export function ofTouches(ev: TouchEvent): Gesture {
        return {ev: ev, targetTouches: copy(ev.targetTouches), changedTouches: copy(ev.changedTouches)};
    }

    /** Follows the fingers on a canvas from one event to the next. */
    export class Tracker {
        private readonly canvas: HTMLCanvasElement;
        private readonly pointerTouches: { [pointerId: string]: Touch } = {};
        private lastTargetTouches: Touch[] = [];
        private lastTouchStarted: boolean = false;

        public constructor(canvas: HTMLCanvasElement) {
            this.canvas = canvas;
        }

        /** Returns the touches that the pointers of IE and Edge make together. */
        public ofPointer(ev: PointerEvent, touchEnded: boolean): Gesture {
            const changedTouches: Touch[] = [];
            if (touchEnded) {
                changedTouches.push(this.pointerTouches[ev.pointerId]);
                delete this.pointerTouches[ev.pointerId];
            } else {
                this.pointerTouches[ev.pointerId] = {clientX: ev.clientX, clientY: ev.clientY};
            }
            return {ev: ev, targetTouches: Object.keys(this.pointerTouches).map((id) => this.pointerTouches[id]), changedTouches: changedTouches};
        }

        /** Returns where a mouse or a finger is on the canvas. */
        public locate(place: Touch): Point {
            const rect = this.canvas.getBoundingClientRect();
            return {x: place.clientX - rect.left, y: place.clientY - rect.top};
        }

        /** Returns where the only finger of a gesture is, <code>null</code> with several, and whether it moved: a finger that shakes stays where it was. */
        public locateTouch(gesture: Gesture, step: "started" | "moved" | "ended"): { location: Point | null; updated: boolean } {
            const targets = gesture.targetTouches;
            const compared = step === "moved" && targets.length === 1
                ? targets[0]
                : (step === "ended" && targets.length === 0 ? gesture.changedTouches[0] : null);
            const updated = compared == null
                || touchDistance(this.lastTargetTouches[0], compared) >= (this.lastTouchStarted ? 5 : 1.5);
            let touches = this.lastTargetTouches;
            if (updated) {
                touches = targets.length === 0 ? gesture.changedTouches : targets;
                this.lastTouchStarted = step === "started";
                this.lastTargetTouches = touches;
            }
            return {location: touches.length === 1 ? this.locate(touches[0]) : null, updated: updated};
        }

        public isInCanvas(point: Point): boolean {
            return point.x >= 0 && point.x < this.canvas.clientWidth
                && point.y >= 0 && point.y < this.canvas.clientHeight;
        }
    }
}
