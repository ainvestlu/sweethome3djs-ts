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
 * What the mouse, the fingers and the wheel do in the 3D view: each gesture becomes a call of the controller, a move of the camera or a change of the item under it.
 */
class View3DInput {
    private readonly view: HomeComponent3D;
    private readonly canvas: HTMLCanvasElement;
    private readonly home: Home;
    private readonly preferences: UserPreferences;
    private readonly controller: HomeController3D;
    private readonly tracker: Gestures.Tracker;
    /** Made at the first long touch. */
    private overlay: TouchOverlay | null = null;
    private initialPointerLocation: Gestures.Point | null = null;
    private lastPointerLocation: Gestures.Point | null = null;
    private touchEventType: boolean = false;
    private contextMenuEventType: boolean = false;
    private actionStartedInView: boolean = false;
    private distanceLastPinch: number | null = null;
    private firstTouchStartedTimeStamp: number = 0;
    private longTouch: number | null = null;
    private longTouchStartTime: number = 0;
    private longTouchActivated: boolean = false;
    private doubleLongTouchActivated: boolean = false;

    public constructor(view: HomeComponent3D, home: Home, preferences: UserPreferences, controller: HomeController3D) {
        this.view = view;
        this.canvas = view.getHTMLElement();
        this.home = home;
        this.preferences = preferences;
        this.controller = controller;
        this.tracker = new Gestures.Tracker(this.canvas);
        this.addListeners();
    }

    public dispose(): void {
        this.cancelLongTouch();
        this.removeListeners();
        if (this.overlay != null) {
            this.overlay.dispose();
        }
    }

    private addListeners(): void {
        const canvas = this.canvas;
        if (Gestures.usesPointerEvents()) {
            // Multi touch support for IE and Edge
            canvas.addEventListener("pointerdown", this.pointerPressed);
            canvas.addEventListener("mousedown", this.pointerMousePressed);
            // Pointer events out of the canvas are captured by the window
            window.addEventListener("pointermove", this.windowPointerMoved);
            window.addEventListener("pointerup", this.windowPointerReleased);
        } else {
            canvas.addEventListener("touchstart", this.touchStartedByTouches);
            canvas.addEventListener("touchmove", this.touchMovedByTouches);
            canvas.addEventListener("touchend", this.touchEndedByTouches);
            canvas.addEventListener("mousedown", this.mousePressed);
            window.addEventListener("mousemove", this.windowMouseMoved);
            window.addEventListener("mouseup", this.windowMouseReleased);
        }
        canvas.addEventListener("dblclick", this.mouseDoubleClicked);
        canvas.addEventListener("contextmenu", this.contextMenuDisplayed);
        canvas.addEventListener("DOMMouseScroll", this.mouseScrolled);
        canvas.addEventListener("mousewheel", this.mouseWheelMoved);
    }

    private removeListeners(): void {
        const canvas = this.canvas;
        if (Gestures.usesPointerEvents()) {
            canvas.removeEventListener("pointerdown", this.pointerPressed);
            canvas.removeEventListener("mousedown", this.pointerMousePressed);
            window.removeEventListener("pointermove", this.windowPointerMoved);
            window.removeEventListener("pointerup", this.windowPointerReleased);
        } else {
            canvas.removeEventListener("touchstart", this.touchStartedByTouches);
            canvas.removeEventListener("touchmove", this.touchMovedByTouches);
            canvas.removeEventListener("touchend", this.touchEndedByTouches);
            canvas.removeEventListener("mousedown", this.mousePressed);
            window.removeEventListener("mousemove", this.windowMouseMoved);
            window.removeEventListener("mouseup", this.windowMouseReleased);
        }
        canvas.removeEventListener("dblclick", this.mouseDoubleClicked);
        canvas.removeEventListener("contextmenu", this.contextMenuDisplayed);
        canvas.removeEventListener("DOMMouseScroll", this.mouseScrolled);
        canvas.removeEventListener("mousewheel", this.mouseWheelMoved);
    }

    public readonly mousePressed = (ev: MouseEvent): void => {
        this.pressMouse(ev, 1);
    };

    private readonly mouseDoubleClicked = (ev: MouseEvent): void => {
        this.pressMouse(ev, 2);
        this.actionStartedInView = false;
    };

    private pressMouse(ev: MouseEvent, clickCount: number): void {
        if (!this.touchEventType
                && !this.contextMenuEventType
                && ev.button === 0) {
            const location = this.tracker.locate(ev);
            this.initialPointerLocation = location;
            this.lastPointerLocation = location;
            this.actionStartedInView = true;
            this.press(ev, location, clickCount, View.PointerType.MOUSE);
        }
        ev.stopPropagation();
    }

    private press(ev: Gestures.Modifiers, location: Gestures.Point, clickCount: number, pointerType: View.PointerType): void {
        this.controller.pressMouse(location.x, location.y, clickCount, Gestures.isShiftDown(ev), Gestures.isAlignmentActivated(ev),
            Gestures.isDuplicationActivated(ev), Gestures.isMagnetismToggled(ev), pointerType);
    }

    private readonly windowMouseMoved = (ev: MouseEvent): void => {
        if (!this.touchEventType
                && !this.contextMenuEventType) {
            const location = this.tracker.locate(ev);
            if (this.initialPointerLocation != null
                    && !(this.initialPointerLocation.x === location.x
                        && this.initialPointerLocation.y === location.y)) {
                this.initialPointerLocation = null;
            }
            if (this.initialPointerLocation == null
                    && (ev.buttons === 0 && this.tracker.isInCanvas(location)
                        || this.actionStartedInView)) {
                if (this.controller.isEditingState()) {
                    this.controller.moveMouse(location.x, location.y);
                } else if (this.actionStartedInView
                        && this.lastPointerLocation != null
                        && document.activeElement === this.canvas) {
                    this.moveCamera(location.x - this.lastPointerLocation.x, location.y - this.lastPointerLocation.y, ev);
                }
            }
            this.lastPointerLocation = location;
        }
    };

    /** The end of a press; an arrow of the navigation panel gives its own, which may be the end of a touch. */
    public readonly windowMouseReleased = (ev: MouseEvent | TouchEvent): void => {
        if (!this.touchEventType
                && this.lastPointerLocation != null) {
            if (this.actionStartedInView
                    && document.activeElement === this.canvas
                    && "button" in ev && ev.button === 0) {
                // With the context menu shown, the button is released where it was pressed
                const pressed = this.contextMenuEventType ? this.initialPointerLocation : null;
                const location = pressed != null ? pressed : this.tracker.locate(ev);
                this.controller.releaseMouse(location.x, location.y);
            }
            this.initialPointerLocation = null;
            this.lastPointerLocation = null;
            this.actionStartedInView = false;
        }
        this.contextMenuEventType = false;
    };

    private readonly contextMenuDisplayed = (): void => {
        this.contextMenuEventType = true;
    };

    private readonly pointerPressed = (ev: PointerEvent): void => {
        if (ev.pointerType === "mouse") {
            this.mousePressed(ev);
        } else {
            // Multi touch support for IE and Edge
            this.touchStarted(this.tracker.ofPointer(ev, false), false);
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
            this.touchMoved(this.tracker.ofPointer(ev, false));
        }
    };

    private readonly windowPointerReleased = (ev: PointerEvent): void => {
        if (ev.pointerType === "mouse") {
            this.windowMouseReleased(ev);
        } else {
            ev.preventDefault();
            // Multi touch support for IE and legacy Edge
            this.touchEnded(this.tracker.ofPointer(ev, true));
        }
    };

    private readonly touchStartedByTouches = (ev: TouchEvent): void => {
        this.touchStarted(Gestures.ofTouches(ev), true);
    };

    private readonly touchMovedByTouches = (ev: TouchEvent): void => {
        this.touchMoved(Gestures.ofTouches(ev));
    };

    private readonly touchEndedByTouches = (ev: TouchEvent): void => {
        this.touchEnded(Gestures.ofTouches(ev));
    };

    private touchStarted(gesture: Gestures.Gesture, touchEventType: boolean): void {
        const ev = gesture.ev;
        // Do not prevent default behavior to ensure focus events will be fired if focus changed after a touch event
        // but track touch event types to avoid them to be managed also for mousedown and dblclick events
        this.touchEventType = touchEventType;
        // Prevent default behavior to ensure a second touchstart event will be received
        // for double taps under iOS >= 15
        ev.preventDefault();
        if (document.activeElement !== this.canvas) {
            // Request focus explicitly since default behavior is disabled
            this.canvas.focus();
        }
        const location = this.tracker.locateTouch(gesture, "started").location;
        this.cancelLongTouch();

        if (location != null) {
            let clickCount = 1;
            if (this.initialPointerLocation != null
                    && Gestures.distance(location, this.initialPointerLocation) < 5
                    && ev.timeStamp - this.firstTouchStartedTimeStamp <= HomeComponent3D.DOUBLE_TOUCH_DELAY) {
                clickCount = 2;
                this.firstTouchStartedTimeStamp = 0;
                this.initialPointerLocation = null;
            } else {
                this.firstTouchStartedTimeStamp = ev.timeStamp;
                this.initialPointerLocation = location;
            }

            this.longTouchActivated = false;
            this.doubleLongTouchActivated = false;
            this.distanceLastPinch = null;
            this.lastPointerLocation = location;
            this.actionStartedInView = true;
            if (this.preferences.isEditingIn3DViewEnabled()
                    && clickCount === 1
                    && this.view.getClosestSelectableItemAt(location.x, location.y) != null) {
                this.awaitLongTouch(location);
            }
            this.press(ev, location, clickCount, View.PointerType.TOUCH);
        } else {
            const pinched = gesture.targetTouches.length === 2;
            if (this.longTouchActivated && pinched) {
                // Simulate alt + shift key press
                this.doubleLongTouchActivated = true;
                this.controller.setDuplicationActivated(true);
            } else {
                // Additional touch allows to escape current modification
                this.controller.escape();
            }
            if (pinched) {
                this.actionStartedInView = true;
                this.initialPointerLocation = null;
                this.distanceLastPinch = Gestures.pinchDistance(gesture);
            }
        }
    }

    private awaitLongTouch(location: Gestures.Point): void {
        this.longTouch = window.setTimeout(() => {
            if (this.overlay == null) {
                this.overlay = new TouchOverlay(this.canvas, null, "#000000");
            }
            this.overlay.startLongTouch(location.x, location.y, TouchOverlay.SHIFT_KEY, () => {
                // Simulate shift key press
                this.longTouchActivated = true;
                this.controller.setAlignmentActivated(true);
            });
        }, HomeComponent3D.LONG_TOUCH_DELAY);
        this.longTouchStartTime = Date.now();
    }

    private cancelLongTouch(): void {
        if (this.longTouch != null) {
            window.clearTimeout(this.longTouch);
            this.longTouch = null;
            if (this.overlay != null) {
                this.overlay.stopLongTouch();
            }
        }
    }

    private touchMoved(gesture: Gestures.Gesture): void {
        if (this.actionStartedInView) {
            gesture.ev.preventDefault();
            gesture.ev.stopPropagation();
            const located = this.tracker.locateTouch(gesture, "moved");
            if (located.updated) {
                this.initialPointerLocation = null;
                if (located.location != null) {
                    this.touchDragged(located.location);
                } else if (gesture.targetTouches.length === 2
                        && this.distanceLastPinch != null) {
                    this.pinched(gesture, this.distanceLastPinch);
                }
            }
        }
    }

    private touchDragged(location: Gestures.Point): void {
        // Cancel long touch animation only when pointer moved during the past 200 ms
        this.cancelLongTouch();
        if (this.controller.isEditingState()) {
            if (!this.doubleLongTouchActivated) {
                this.controller.moveMouse(location.x, location.y);
            }
        } else if (this.lastPointerLocation != null) {
            // The finger drags what the visitor sees, and turns around the home the camera that is above it
            const direction = this.home.getCamera() === this.home.getObserverCamera() ? -1 : 1;
            this.moveCamera(direction * (location.x - this.lastPointerLocation.x), direction * (location.y - this.lastPointerLocation.y), {altKey: false, shiftKey: false});
        }
        this.lastPointerLocation = location;
    }

    private pinched(gesture: Gestures.Gesture, lastDistance: number): void {
        if (this.controller.isEditingState()) {
            const second = gesture.targetTouches[1];
            this.controller.moveMouse(second.clientX, second.clientY);
        } else {
            this.distanceLastPinch = Gestures.pinchDistance(gesture);
            this.zoomCamera((1 - this.distanceLastPinch / lastDistance) * 50, false);
        }
    }

    private touchEnded(gesture: Gestures.Gesture): void {
        if (this.actionStartedInView) {
            const location = this.tracker.locateTouch(gesture, "ended").location;
            if (gesture.targetTouches.length === 0) {
                this.cancelLongTouch();
                // Two fingers that touch the view together, before any other touch, leave no last location (as in the plan, defect 872)
                if (this.lastPointerLocation != null) {
                    this.controller.releaseMouse(this.lastPointerLocation.x, this.lastPointerLocation.y);
                }
                if (Date.now() - this.longTouchStartTime > HomeComponent3D.LONG_TOUCH_DELAY + PlanComponent.LONG_TOUCH_DURATION_AFTER_DELAY) {
                    // Avoid firing contextmenu event
                    gesture.ev.preventDefault();
                }
                this.actionStartedInView = false;
            } else if (location != null) {
                this.lastPointerLocation = location;
            } else if (gesture.targetTouches.length === 2
                    && this.distanceLastPinch != null) {
                // If the user keeps 2 finger on screen after releasing other fingers
                this.distanceLastPinch = Gestures.pinchDistance(gesture);
            }
        }
    }

    /** The wheel in Firefox, which has no mousewheel event. */
    private readonly mouseScrolled = (ev: Event): void => {
        if (ev instanceof MouseEvent) {
            this.zoomCamera(ev.detail, ev.shiftKey);
        }
    };

    private readonly mouseWheelMoved = (ev: Event): void => {
        if (ev instanceof WheelEvent) {
            ev.preventDefault();
            if (!this.controller.isEditingState()) {
                this.zoomCamera(ev.deltaY / 4, ev.shiftKey);
            }
        }
    };

    /** Mouse wheel changes camera location, 5 times faster if shift is down. */
    private zoomCamera(delta: number, shiftKey: boolean): void {
        this.controller.moveCamera(-2.5 * delta * (shiftKey ? 5 : 1));
    }

    /** Moves the camera (alt down) or turns it, 5 times faster if shift is down. */
    private moveCamera(deltaX: number, deltaY: number, modifiers: { altKey: boolean; shiftKey: boolean }): void {
        if (deltaX !== 0 || deltaY !== 0) {
            const speed = modifiers.shiftKey ? 5 : 1;
            if (modifiers.altKey) {
                this.controller.moveCamera(-1.25 * deltaY * speed);
            } else {
                const ANGLE_FACTOR = 0.005;
                this.controller.rotateCameraYaw(ANGLE_FACTOR * deltaX * speed);
                this.controller.rotateCameraPitch(ANGLE_FACTOR * deltaY);
            }
        }
    }
}
