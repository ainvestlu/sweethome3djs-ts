/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createImportedFurnitureWizardStepsView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * JSViewFactory.js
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
 * The buttons that turn the model of the import furniture wizard a quarter of a turn, or by degrees with the shift key, as long as they're held.
 */
class ModelTurnButtons {
    private static readonly REPEAT_DELAY = 250;
    private static readonly REPEAT_PERIOD = 40;

    private readonly component: JSComponent;
    private readonly form: FormControls;
    /** Turns the model, and returns whether there's one. */
    private readonly turn: (axis: "X" | "Y", degrees: number) => boolean;
    private readonly titles: ModelTurnButtons.Title[] = [];
    private readonly stops: (() => void)[] = [];
    private lastAxis: "X" | "Y" = "Y";
    private angle = 0;

    /** @param reset gives the model its default orientation back */
    public constructor(component: JSComponent, form: FormControls, turn: (axis: "X" | "Y", degrees: number) => boolean, reset: () => void) {
        this.component = component;
        this.form = form;
        this.turn = turn;
        this.addTurnButton("turnLeft", "TURN_LEFT", "Y", -90);
        this.addTurnButton("turnRight", "TURN_RIGHT", "Y", 90);
        this.addTurnButton("turnUp", "TURN_UP", "X", -90);
        this.addTurnButton("turnDown", "TURN_DOWN", "X", 90);
        component.registerEventListener(this.prepare("defaultOrientation", "DEFAULT_ORIENTATION"), "click", (): void => {
            reset();
            this.reset();
        });
    }

    /** Counts the angles from the orientation the model has now. */
    public reset(): void {
        this.angle = 0;
        for (const { button, text } of this.titles) {
            button.title = text;
        }
    }

    /** Stops the button being held. */
    public dispose(): void {
        for (const stop of this.stops) {
            stop();
        }
    }

    /** Gives a button its icon and its name. */
    private prepare(name: string, key: string): HTMLButtonElement {
        const button = this.form.button(name);
        const icon = this.form.text(key + ".SmallIcon");
        button.style.backgroundImage = "url('" + DialogModel.stepIconUrl(icon, ZIPTools.getScriptFolder()) + "')";
        button.title = this.form.text(key + ".ShortDescription");
        button.setAttribute("aria-label", button.title);
        return button;
    }

    private addTurnButton(name: string, key: string, axis: "X" | "Y", degrees: number): void {
        const button = this.prepare(name, key);
        const text = button.title;
        this.titles.push({ button, text });
        let delay = 0;
        let period = 0;
        let repeated = false;
        const stop = (): void => {
            clearTimeout(delay);
            clearInterval(period);
        };
        this.stops.push(stop);
        const step = (small: boolean): void => {
            const turned = small ? degrees / 90 : degrees;
            if (this.turn(axis, turned)) {
                this.angle = ((axis === this.lastAxis ? this.angle : 0) + turned) % 360;
                this.lastAxis = axis;
                button.title = text + " (" + this.form.text("angleTooltipFeedback", [this.angle]) + ")";
            }
        };
        this.component.registerEventListener(button, "pointerdown", (ev): void => {
            repeated = false;
            stop();
            if (ModelTurnButtons.isShiftDown(ev)) {
                delay = window.setTimeout((): void => {
                    repeated = true;
                    step(true);
                    period = window.setInterval((): void => step(true), ModelTurnButtons.REPEAT_PERIOD);
                }, ModelTurnButtons.REPEAT_DELAY);
            }
        });
        this.component.registerEventListener(button, "pointerup", stop);
        this.component.registerEventListener(button, "pointerleave", stop);
        this.component.registerEventListener(button, "click", (ev): void => {
            // the click that ends a repetition turns nothing more
            if (!repeated) {
                step(ModelTurnButtons.isShiftDown(ev));
            }
            repeated = false;
        });
    }

    private static isShiftDown(ev: Event): boolean {
        return ev instanceof MouseEvent && ev.shiftKey;
    }
}

namespace ModelTurnButtons {
    /** A button and its title without an angle. */
    export interface Title {
        readonly button: HTMLButtonElement;
        readonly text: string;
    }
}
