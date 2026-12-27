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
 * What the mouse, the fingers and the wheel do in the plan: each gesture becomes a call of the controller, in the coordinates of the home.
 */
class PlanInput {
    private readonly plan: PlanComponent;
    private readonly controller: PlanController;
    private readonly overlay: PlanTouchOverlay;
    private initialPointerLocation: PlanInput.Point | null = null;
    private lastPointerLocation: PlanInput.Point | null = null;
    private touchEventType: boolean = false;
    private readonly pointerTouches: { [pointerId: string]: PlanInput.Touch } = {};
    private lastTouchStarted: boolean = false;
    private lastTargetTouches: PlanInput.Touch[] = [];
    private distanceLastPinch: number | null = null;
    private panningAfterPinch: boolean = false;
    private firstTouchStartedTimeStamp: number = 0;
    private longTouchStartTime: number = 0;
    private autoScroll: number | null = null;
    private longTouch: number | null = null;
    private longTouchWhenDragged: boolean = false;
    private actionStartedInPlanComponent: boolean = false;
    private contextMenuEventType: boolean = false;
    private pointerType: View.PointerType = View.PointerType.MOUSE;
    /** Where the finger is on the canvas, <code>null</code> with no finger or several. */
    private lastTouch: PlanInput.Point | null = null;
    /** Where the last finger left the canvas. */
    private lastTouchEnd: PlanInput.Point | null = null;

    public constructor(plan: PlanComponent, controller: PlanController, overlay: PlanTouchOverlay) {
        this.plan = plan;
        this.controller = controller;
        this.overlay = overlay;
    }

    /** Adds the listeners to the canvas and the window. */
    public install(): void {
        const canvas = this.plan.canvas;
        if (PlanInput.pointerEvents()) {
            // Multi touch support for IE and Edge
            canvas.addEventListener("pointerdown", this.pointerPressed);
            canvas.addEventListener("mousedown", this.pointerMousePressed);
            canvas.addEventListener("dblclick", this.mouseDoubleClicked);
            // Add pointermove and pointerup event listeners to window to capture pointer events out of the canvas
            window.addEventListener("pointermove", this.windowPointerMoved);
            window.addEventListener("pointerup", this.windowPointerReleased);
        } else {
            canvas.addEventListener("touchstart", this.touchStartedByTouches);
            canvas.addEventListener("touchmove", this.touchMovedByTouches);
            canvas.addEventListener("touchend", this.touchEndedByTouches);
            canvas.addEventListener("mousedown", this.mousePressed);
            canvas.addEventListener("dblclick", this.mouseDoubleClicked);
            window.addEventListener("mousemove", this.windowMouseMoved);
            window.addEventListener("mouseup", this.windowMouseReleased);
        }
        canvas.addEventListener("contextmenu", this.contextMenuDisplayed);
        canvas.addEventListener("mousewheel", this.mouseWheelMoved);
    }

    /** Removes the listeners of the window (those of the canvas go with it). */
    public uninstall(): void {
        if (PlanInput.pointerEvents()) {
            window.removeEventListener("pointermove", this.windowPointerMoved);
            window.removeEventListener("pointerup", this.windowPointerReleased);
        } else {
            window.removeEventListener("mousemove", this.windowMouseMoved);
            window.removeEventListener("mouseup", this.windowMouseReleased);
        }
    }

    private static pointerEvents(): boolean {
        return OperatingSystem.isInternetExplorerOrLegacyEdge() && window.PointerEvent !== undefined;
    }

    /** Returns whether the last event came from the mouse or a finger. */
    public getPointerType(): View.PointerType {
        return this.pointerType;
    }

    /** Returns where the finger is on the canvas, <code>null</code> with no finger, with several, or on the first column or row. */
    public getTouchLocation(): PlanInput.Point | null {
        return PlanInput.offEdges(this.lastTouch);
    }

    /** The base tested each coordinate as a condition, which 0 fails. */
    private static offEdges(point: PlanInput.Point | null): PlanInput.Point | null {
        return point != null && point.x !== 0 && point.y !== 0 ? point : null;
    }

    /** Stops waiting for a long touch, when one is awaited. */
    public cancelLongTouch(): void {
        if (this.longTouch != null) {
            window.clearTimeout(this.longTouch);
            this.longTouch = null;
            this.overlay.stopLongTouch();
        }
    }

    /** Ends what is under way when the plan loses the focus: a wall, room, polyline or dimension line drawn with a finger gets its last point. */
    public focusLost(): void {
        const touchEnd = PlanInput.offEdges(this.lastTouchEnd);
        if (this.pointerType === View.PointerType.TOUCH
                && touchEnd != null
                && this.controller.isModificationState()
                && this.isDrawing()) {
            // Emulate a mouse click at last touch location to validate last entered point
            const point = this.toModel(touchEnd);
            this.pressTouch(point, 1);
            this.controller.releaseMouse(point.x, point.y);
        }
        this.lastPointerLocation = null;
        this.actionStartedInPlanComponent = false;
        this.controller.escape();
    }

    private isDrawing(): boolean {
        const mode = this.controller.getMode();
        return mode === PlanController.Mode.WALL_CREATION
            || mode === PlanController.Mode.ROOM_CREATION
            || mode === PlanController.Mode.POLYLINE_CREATION
            || mode === PlanController.Mode.DIMENSION_LINE_CREATION;
    }

    private toModel(point: PlanInput.Point): PlanInput.Point {
        return {x: this.plan.convertXPixelToModel(point.x), y: this.plan.convertYPixelToModel(point.y)};
    }

    private pressTouch(point: PlanInput.Point, clickCount: number): void {
        this.controller.pressMouse(point.x, point.y, clickCount, false, false, false, false, View.PointerType.TOUCH);
    }

    private readonly mousePressed = (ev: MouseEvent): void => {
        this.pressMouse(ev, 1);
    };

    private readonly mouseDoubleClicked = (ev: MouseEvent): void => {
        this.locateMouse(ev);
        this.pressMouse(ev, 2);
    };

    private pressMouse(ev: MouseEvent, clickCount: number): void {
        if (!this.touchEventType
                && !this.contextMenuEventType
                && this.plan.isEnabled() && ev.button === 0) {
            const location = this.locateMouse(ev);
            this.autoScroll = null;
            this.initialPointerLocation = location;
            this.lastPointerLocation = location;
            this.actionStartedInPlanComponent = true;
            const point = this.toModel(location);
            this.controller.pressMouse(point.x, point.y, clickCount, PlanInput.isShiftDown(ev), PlanInput.isAlignmentActivated(ev),
                PlanInput.isDuplicationActivated(ev), PlanInput.isMagnetismToggled(ev));
        }
        ev.stopPropagation();
    }

    private static isShiftDown(ev: PlanInput.Modifiers): boolean {
        return ev.shiftKey && !ev.altKey && !ev.ctrlKey && !ev.metaKey;
    }

    private static isAlignmentActivated(ev: PlanInput.Modifiers): boolean {
        return OperatingSystem.isWindows() || OperatingSystem.isMacOSX()
            ? ev.shiftKey
            : ev.shiftKey && !ev.altKey;
    }

    private static isDuplicationActivated(ev: PlanInput.Modifiers): boolean {
        return OperatingSystem.isMacOSX() ? ev.altKey : ev.ctrlKey;
    }

    private static isMagnetismToggled(ev: PlanInput.Modifiers): boolean {
        if (OperatingSystem.isWindows()) {
            return ev.altKey;
        }
        return OperatingSystem.isMacOSX() ? ev.metaKey : ev.shiftKey && ev.altKey;
    }

    private readonly windowMouseMoved = (ev: MouseEvent): void => {
        if (!this.touchEventType
                && !this.contextMenuEventType) {
            const location = this.locateMouse(ev);
            if (this.lastPointerLocation != null) {
                if (this.autoScroll == null
                        && !this.isInCanvas(location)) {
                    this.autoScroll = window.setInterval(() => {
                        if (this.actionStartedInPlanComponent) {
                            window.dispatchEvent(new MouseEvent("mousemove", {bubbles: true, cancelable: true, clientX: ev.clientX, clientY: ev.clientY}));
                        } else {
                            this.stopAutoScroll();
                        }
                    }, 10);
                }
                if (this.isInCanvas(location)) {
                    this.stopAutoScroll();
                }
                this.lastPointerLocation = location;
            }

            if (this.initialPointerLocation != null
                    && !(this.initialPointerLocation.x === location.x
                        && this.initialPointerLocation.y === location.y)) {
                this.initialPointerLocation = null;
            }
            if (this.initialPointerLocation == null
                    && (ev.buttons === 0 && this.isInCanvas(location)
                        || this.actionStartedInPlanComponent)
                    && this.plan.isEnabled()) {
                const point = this.toModel(location);
                this.controller.moveMouse(point.x, point.y);
            }
        }
    };

    private readonly windowMouseReleased = (ev: MouseEvent): void => {
        if (!this.touchEventType
                && this.lastPointerLocation != null) {
            this.stopAutoScroll();
            if (this.actionStartedInPlanComponent
                    && this.plan.isEnabled() && ev.button === 0) {
                // With the context menu shown, the button is released where it was pressed
                const pressed = this.contextMenuEventType ? this.initialPointerLocation : null;
                const point = this.toModel(pressed != null ? pressed : this.locateMouse(ev));
                this.controller.releaseMouse(point.x, point.y);
            }
            this.initialPointerLocation = null;
            this.lastPointerLocation = null;
            this.actionStartedInPlanComponent = false;
        }
        this.contextMenuEventType = false;
    };

    private stopAutoScroll(): void {
        if (this.autoScroll != null) {
            window.clearInterval(this.autoScroll);
            this.autoScroll = null;
        }
    }

    private readonly pointerPressed = (ev: PointerEvent): void => {
        if (ev.pointerType === "mouse") {
            this.mousePressed(ev);
        } else {
            // Multi touch support for IE and Edge
            this.touchStarted(this.gestureOfPointer(ev, false), false);
        }
    };

    private readonly pointerMousePressed = (ev: MouseEvent): void => {
        // Required to avoid click simulation
        ev.stopPropagation();
    };

    private readonly windowPointerMoved = (ev: PointerEvent): void => {
        if (ev.pointerType === "mouse") {
            this.windowMouseMoved(ev);
        } else {
            // Multi touch support for IE and Edge
            this.touchMoved(this.gestureOfPointer(ev, false));
        }
    };

    private readonly windowPointerReleased = (ev: PointerEvent): void => {
        if (ev.pointerType === "mouse") {
            this.windowMouseReleased(ev);
        } else {
            ev.preventDefault();
            // Multi touch support for IE and legacy Edge
            this.touchEnded(this.gestureOfPointer(ev, true));
        }
    };

    private readonly contextMenuDisplayed = (): void => {
        this.contextMenuEventType = true;
    };

    private readonly touchStartedByTouches = (ev: TouchEvent): void => {
        this.touchStarted(PlanInput.gestureOfTouches(ev), true);
    };

    private readonly touchMovedByTouches = (ev: TouchEvent): void => {
        this.touchMoved(PlanInput.gestureOfTouches(ev));
    };

    private readonly touchEndedByTouches = (ev: TouchEvent): void => {
        this.touchEnded(PlanInput.gestureOfTouches(ev));
    };

    /** Returns the touches of an event, copied because old iOS reuse the same list between events. */
    private static gestureOfTouches(ev: TouchEvent): PlanInput.Gesture {
        return {ev: ev, targetTouches: PlanInput.copy(ev.targetTouches), changedTouches: PlanInput.copy(ev.changedTouches)};
    }

    private static copy(touches: ArrayLike<PlanInput.Touch>): PlanInput.Touch[] {
        const copied: PlanInput.Touch[] = [];
        for (let i = 0; i < touches.length; i++) {
            copied.push({clientX: touches[i].clientX, clientY: touches[i].clientY});
        }
        return copied;
    }

    /** Returns the touches that the pointers of IE and Edge make together. */
    private gestureOfPointer(ev: PointerEvent, touchEnded: boolean): PlanInput.Gesture {
        const changedTouches: PlanInput.Touch[] = [];
        if (touchEnded) {
            changedTouches.push(this.pointerTouches[ev.pointerId]);
            delete this.pointerTouches[ev.pointerId];
        } else {
            this.pointerTouches[ev.pointerId] = {clientX: ev.clientX, clientY: ev.clientY};
        }
        return {ev: ev, targetTouches: Object.keys(this.pointerTouches).map((id) => this.pointerTouches[id]), changedTouches: changedTouches};
    }

    private touchStarted(gesture: PlanInput.Gesture, touchEventType: boolean): void {
        const controller = this.controller;
        const ev = gesture.ev;
        // Track touch event types to avoid them to be managed also for mousedown and dblclick events
        this.touchEventType = touchEventType;
        this.lastTouchEnd = null;
        if (this.plan.isEnabled()) {
            // Prevent default behavior to ensure a second touchstart event will be received
            // for double taps under iOS >= 15
            ev.preventDefault();
            if (document.activeElement !== this.plan.container) {
                // Request focus explicitly since default behavior is disabled
                this.plan.container.focus();
            }
            const location = this.locateTouch(gesture, "started").location;
            this.autoScroll = null;
            this.cancelLongTouch();

            if (location != null) {
                let clickCount = 1;
                if (this.initialPointerLocation != null
                        && PlanInput.distance(location, this.initialPointerLocation) < 5
                        && ev.timeStamp - this.firstTouchStartedTimeStamp <= PlanComponent.DOUBLE_TOUCH_DELAY) {
                    clickCount = 2;
                    this.firstTouchStartedTimeStamp = 0;
                    this.initialPointerLocation = null;
                } else {
                    this.firstTouchStartedTimeStamp = ev.timeStamp;
                    this.initialPointerLocation = location;
                }

                this.distanceLastPinch = null;
                this.lastPointerLocation = location;
                this.actionStartedInPlanComponent = true;
                this.longTouchWhenDragged = false;
                if (controller.getMode() !== PlanController.Mode.PANNING
                        && clickCount === 1) {
                    this.awaitLongTouch(location);
                }

                const point = this.toModel(location);
                controller.pressMouse(point.x, point.y, clickCount, PlanInput.isShiftDown(ev), PlanInput.isAlignmentActivated(ev),
                    PlanInput.isDuplicationActivated(ev), PlanInput.isMagnetismToggled(ev), View.PointerType.TOUCH);
            } else {
                // Additional touch allows to escape current modification
                controller.escape();

                if (gesture.targetTouches.length === 2) {
                    this.actionStartedInPlanComponent = true;
                    this.initialPointerLocation = null;
                    this.distanceLastPinch = PlanInput.pinchDistance(gesture);
                }
            }
        }
    }

    private awaitLongTouch(location: PlanInput.Point): void {
        const controller = this.controller;
        let character = "2";
        if (controller.getMode() === PlanController.Mode.SELECTION) {
            character = PlanTouchOverlay.SHIFT_KEY;
        } else if (controller.getMode() === PlanController.Mode.POLYLINE_CREATION
                && !controller.isModificationState()) {
            character = "S";
        }
        this.longTouch = window.setTimeout(() => {
            this.overlay.startLongTouch(location.x, location.y, character, () => {
                if (controller.getMode() === PlanController.Mode.SELECTION) {
                    // Simulate shift key press
                    controller.setAlignmentActivated(true);
                } else if (controller.getMode() === PlanController.Mode.POLYLINE_CREATION) {
                    // Enable curved or elevation dimension creation
                    controller.setDuplicationActivated(true);
                }
            });
        }, PlanComponent.LONG_TOUCH_DELAY);
        this.longTouchStartTime = Date.now();
    }

    private touchMoved(gesture: PlanInput.Gesture): void {
        const controller = this.controller;
        if (this.actionStartedInPlanComponent
                && this.plan.isEnabled()) {
            gesture.ev.preventDefault();
            gesture.ev.stopPropagation();
            const located = this.locateTouch(gesture, "moved");
            if (located.updated) {
                this.overlay.stopIndicator();
                this.initialPointerLocation = null;

                const location = located.location;
                if (location != null) {
                    if (this.lastPointerLocation != null) {
                        if (this.isInCanvas(location)) {
                            this.stopAutoScroll();
                        } else if (this.autoScroll == null
                                && controller.getMode() !== PlanController.Mode.PANNING) {
                            this.autoScroll = window.setInterval(() => {
                                if (this.actionStartedInPlanComponent) {
                                    this.touchMoved(gesture);
                                } else {
                                    this.stopAutoScroll();
                                }
                            }, 10);
                        }
                    }

                    // Cancel long touch animation only when pointer moved during the past 200 ms
                    this.cancelLongTouch();

                    this.lastPointerLocation = location;
                    const point = this.toModel(location);
                    controller.moveMouse(point.x, point.y);

                    if (this.autoScroll == null
                            && controller.getMode() !== PlanController.Mode.PANNING
                            && controller.getMode() !== PlanController.Mode.SELECTION) {
                        this.longTouch = window.setTimeout(() => {
                            this.longTouchWhenDragged = true;
                            this.overlay.startLongTouch(location.x, location.y, "2");
                        }, PlanComponent.LONG_TOUCH_DELAY_WHEN_DRAGGING);
                        this.longTouchStartTime = Date.now();
                    }
                } else if (gesture.targetTouches.length === 2
                        && this.distanceLastPinch != null) {
                    const newDistance = PlanInput.pinchDistance(gesture);
                    const rect = this.plan.canvas.getBoundingClientRect();
                    const [touch1, touch2] = gesture.targetTouches;
                    this.zoom(newDistance / this.distanceLastPinch,
                        {x: (touch1.clientX + touch2.clientX) / 2 - rect.left, y: (touch1.clientY + touch2.clientY) / 2 - rect.top});
                    this.distanceLastPinch = newDistance;
                }
            }
        }
    }

    private touchEnded(gesture: PlanInput.Gesture): void {
        const controller = this.controller;
        if (this.actionStartedInPlanComponent
                && this.plan.isEnabled()) {
            const location = this.locateTouch(gesture, "ended").location;

            if (this.panningAfterPinch) {
                controller.setMode(PlanController.Mode.SELECTION);
                this.panningAfterPinch = false;
            }

            if (gesture.targetTouches.length === 0) {
                this.stopAutoScroll();
                this.cancelLongTouch();

                // Two fingers that touch the plan together, before any other touch, leave no last location (defect 872: the base stopped here with a TypeError)
                if (this.lastPointerLocation != null) {
                    this.releaseTouch(this.toModel(this.lastPointerLocation));
                }

                if (this.isLongTouch(false)) {
                    // Avoid firing contextmenu event
                    gesture.ev.preventDefault();
                }
                this.overlay.stopIndicator();
                this.actionStartedInPlanComponent = false;
            } else if (gesture.targetTouches.length === 1 && location != null) {
                if (controller.getMode() === PlanController.Mode.SELECTION) {
                    controller.setMode(PlanController.Mode.PANNING);
                    this.pressTouch(this.toModel(location), 1);
                    this.panningAfterPinch = true;
                }
            } else if (gesture.targetTouches.length === 2
                    && this.distanceLastPinch != null) {
                // If the user keeps 2 finger on screen after releasing other fingers
                this.distanceLastPinch = PlanInput.pinchDistance(gesture);
            }

            this.lastTouchEnd = this.lastTouch;
            this.lastTouch = null;
        }
    }

    private releaseTouch(point: PlanInput.Point): void {
        const controller = this.controller;
        controller.releaseMouse(point.x, point.y);
        if (controller.getMode() !== PlanController.Mode.SELECTION) {
            if (this.isLongTouch(true)
                    && this.longTouchWhenDragged) {
                // Emulate double click
                this.pressTouch(point, 1);
                controller.releaseMouse(point.x, point.y);
                this.pressTouch(point, 2);
                controller.releaseMouse(point.x, point.y);
            } else if (this.isLongTouch(false)
                    && this.initialPointerLocation != null) {
                // Emulate double click
                this.pressTouch(point, 2);
                controller.releaseMouse(point.x, point.y);
            }
        }
    }

    private locateMouse(ev: MouseEvent): PlanInput.Point {
        this.lastTouch = null;
        this.pointerType = View.PointerType.MOUSE;
        const rect = this.plan.canvas.getBoundingClientRect();
        return {x: ev.clientX - rect.left, y: ev.clientY - rect.top};
    }

    /**
     * Returns where the only finger of a gesture is, <code>null</code> with several, and whether it moved: a finger that shakes stays where it was.
     */
    private locateTouch(gesture: PlanInput.Gesture, step: "started" | "moved" | "ended"): { location: PlanInput.Point | null; updated: boolean } {
        this.lastTouch = null;
        this.pointerType = View.PointerType.TOUCH;
        const targets = gesture.targetTouches;
        const compared = step === "moved" && targets.length === 1
            ? targets[0]
            : (step === "ended" && targets.length === 0 ? gesture.changedTouches[0] : null);
        const updated = compared == null
            || PlanInput.touchDistance(this.lastTargetTouches[0], compared) >= (this.lastTouchStarted ? 5 : 1.5);
        let touches = this.lastTargetTouches;
        if (updated) {
            touches = targets.length === 0 ? gesture.changedTouches : targets;
            this.lastTouchStarted = step === "started";
            this.lastTargetTouches = touches;
        }
        if (touches.length === 1) {
            const rect = this.plan.canvas.getBoundingClientRect();
            this.lastTouch = {x: touches[0].clientX - rect.left, y: touches[0].clientY - rect.top};
        }
        return {location: this.lastTouch, updated: updated};
    }

    private isLongTouch(dragging: boolean): boolean {
        return Date.now() - this.longTouchStartTime
            > (dragging ? PlanComponent.LONG_TOUCH_DELAY_WHEN_DRAGGING : PlanComponent.LONG_TOUCH_DELAY) + PlanComponent.LONG_TOUCH_DURATION_AFTER_DELAY;
    }

    private static distance(point1: PlanInput.Point, point2: PlanInput.Point): number {
        return Math.sqrt(Math.pow(point2.x - point1.x, 2) + Math.pow(point2.y - point1.y, 2));
    }

    private static touchDistance(touch1: PlanInput.Touch, touch2: PlanInput.Touch): number {
        return PlanInput.distance({x: touch1.clientX, y: touch1.clientY}, {x: touch2.clientX, y: touch2.clientY});
    }

    private static pinchDistance(gesture: PlanInput.Gesture): number {
        return PlanInput.touchDistance(gesture.targetTouches[0], gesture.targetTouches[1]);
    }

    private isInCanvas(point: PlanInput.Point): boolean {
        return point.x >= 0 && point.x < this.plan.canvas.clientWidth
            && point.y >= 0 && point.y < this.plan.canvas.clientHeight;
    }

    private readonly mouseWheelMoved = (ev: Event): void => {
        if (!(ev instanceof WheelEvent)) {
            return;
        }
        ev.preventDefault();
        const location = this.locateMouse(ev);
        const wheelRotation = (ev.deltaX + ev.deltaY) / 4;
        if (OperatingSystem.isMacOSX() ? ev.metaKey : ev.ctrlKey) {
            this.zoom(wheelRotation < 0 ? Math.pow(1.05, -wheelRotation) : Math.pow(0.95, wheelRotation), location);
        } else {
            const length = this.plan.convertPixelToLength(wheelRotation);
            this.plan.moveView(ev.shiftKey ? length : 0, ev.shiftKey ? 0 : length);
        }
    };

    /** Zooms the plan and keeps what is at <code>location</code> of the canvas where it is. */
    private zoom(factor: number, location: PlanInput.Point): void {
        const plan = this.plan;
        const point = this.toModel(location);
        const oldScale = plan.getScale();
        this.controller.zoom(factor);
        if (plan.scrollPane != null
                && plan.getScale() !== oldScale) {
            // If scale changed, update viewport position to keep the same coordinates under mouse cursor
            plan.scrollPane.scrollLeft = 0;
            plan.scrollPane.scrollTop = 0;
            const mouseDeltaX = location.x - plan.convertXModelToPixel(point.x);
            const mouseDeltaY = location.y - plan.convertYModelToPixel(point.y);
            plan.moveView(-plan.convertPixelToLength(mouseDeltaX), -plan.convertPixelToLength(mouseDeltaY));
        }
    }
}

namespace PlanInput {
    export interface Point {
        readonly x: number;
        readonly y: number;
    }

    export interface Touch {
        readonly clientX: number;
        readonly clientY: number;
    }

    /** The fingers on the canvas, and those an event moved or took away. */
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
}
