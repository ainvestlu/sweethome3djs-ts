/*
 * DialogModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): what the page's dialogs decide with no DOM, their keys and their stacking order (the page-code wave, plan 6, Task 3, ruling P6-B).
 * The decisions are those of the base toolkit.js: the document's Enter handler (the toolkit's global initializations) and <code>JSDialog.getTopMostDialog</code>.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The logic half of <code>JSDialog</code>. The DOM half reads the element the key went to and the dialogs that are shown, and does what these functions answer.
 */
namespace DialogModel {
    /** The element an Enter key went to: a text area (it takes the key for a new line), a button (it activates itself on Enter) or any other. */
    export type KeyTarget = "text-area" | "button" | "other";

    /** What the document's Enter handler does while a dialog is shown. */
    export interface EnterAnswer {
        /** <code>true</code> to cancel the browser's own action: the focused button's activation would click it once more (defect 855). */
        preventDefault: boolean;
        /** <code>true</code> to click the topmost dialog's default button, if it has one. */
        clickDefaultButton: boolean;
    }

    /**
     * Returns what Enter does with the topmost dialog shown, whose key went to <code>target</code>. A text area keeps the key (Enter makes a new line,
     * as in Swing's <code>JTextArea</code>: defect 860) and the dialog does nothing; from a button the default button is clicked and the browser's own
     * activation of the button is cancelled, so the answer runs once (defect 855); a dialog that is closing (fading out for 500 ms) has been answered already, so
     * its default button is not clicked.
     */
    export function enterAnswer(target: KeyTarget, closing: boolean): EnterAnswer {
        if (target === "text-area") {
            return { preventDefault: false, clickDefaultButton: false };
        }
        return { preventDefault: target === "button", clickDefaultButton: !closing };
    }

    /**
     * Returns the position in <code>displayIndexes</code> (the order in which each shown dialog was shown, a greater number for a later one) of the topmost dialog:
     * the one shown last, or -1 when no dialog is shown. Escape closes this one only, and closing it gives the top back to the one shown before.
     */
    export function topmost(displayIndexes: number[]): number {
        let top = -1;
        for (let i = 0; i < displayIndexes.length; i++) {
            if (top < 0 || displayIndexes[top] <= displayIndexes[i]) {
                top = i;
            }
        }
        return top;
    }

    /** Returns a counter that numbers the dialogs in the order they are shown, from 0. */
    export function createDisplayCounter(): () => number {
        let next = 0;
        return (): number => next++;
    }

    /** How long, in milliseconds, a second touch of the same element after a first counts as a double touch. */
    const DOUBLE_TOUCH_MILLISECONDS = 500;

    /**
     * Returns whether a touch at <code>now</code> (<code>Date.now()</code>) is the second of a double touch whose first was at <code>previous</code> (-1 for none yet): the base's
     * test of the colour and texture pickers, which simulated a double click on a touch screen. The caller also checks that both touches were on the same element.
     */
    export function isDoubleTouch(previous: number, now: number): boolean {
        return now - previous < DOUBLE_TOUCH_MILLISECONDS;
    }

    /** The colours of the gradient that paints the icon panel of a wizard step when the localized text gives none. */
    const DEFAULT_STEP_ICON_COLORS: [string, string] = ["rgb(163, 168, 226)", "rgb(80, 86, 158)"];

    /**
     * Returns the two colours of the gradient behind a wizard step's icon from the localized text <code>WizardPane.stepIconBackgroundColors</code> (one colour, or two separated by a
     * space; <code>null</code> for a text that is missing): one colour is used twice, a text of more than two keeps the default second colour, and a missing text gives both defaults.
     */
    export function stepIconColors(text: string | null): [string, string] {
        if (text == null) {
            return DEFAULT_STEP_ICON_COLORS;
        }
        const colors = text.trim().split(" ");
        if (colors.length === 1) {
            return [colors[0], colors[0]];
        }
        return [colors[0], colors.length === 2 ? colors[1] : DEFAULT_STEP_ICON_COLORS[1]];
    }

    /** Returns the URL of a wizard step's icon: a path is read from the folder of the page's scripts, an absolute URL as it is. */
    export function stepIconUrl(icon: string, scriptFolder: string): string {
        return icon.indexOf("://") === -1 ? scriptFolder + icon : icon;
    }
}
