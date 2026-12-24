/*
 * DialogModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): what the page's dialogs decide with no DOM, their keys and their stacking order (the page-code wave, plan 6, Task 3, ruling P6-B).
 * The decisions are those of the base toolkit.js: the document's Enter handler (the toolkit's global initializations) and <code>JSDialog.getTopMostDialog</code>.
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
}
