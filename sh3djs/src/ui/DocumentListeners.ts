/*
 * DocumentListeners.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the page's listeners on the window and the document that close what is open and answer Enter in a dialog (the page-code wave, plan 6,
 * Task 10). They were the "global initializations" of the base toolkit.js (`git show 78d70cf7:sh3djs/src/toolkit.js`, :1420-1460): code run when the script loaded. A converted class
 * runs no code at load (the unit harness has no <code>window</code>), so the application installs them when it is made.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The listeners of the document for the popup menus, the combo boxes and the dialogs.
 */
namespace DocumentListeners {
    /** Whether <code>install</code> was called: a holder, as no static field is reassigned. */
    const installation = { done: false };

    /**
     * Installs the listeners, once:
     * - a click or a touch outside the open popup menu closes it (and the click goes no further);
     * - Escape closes the open selection panel of a combo box, else the top most dialog and the open popup menu;
     * - Enter is answered by the top most dialog (<code>JSDialog.pressEnter</code>).
     */
    export function install(): void {
        if (installation.done) {
            return;
        }
        installation.done = true;
        const closeMenu = (ev: Event): void => {
            const menu = JSPopupMenu.current;
            if (menu != null && !JSComponent.isElementContained(ev.target instanceof Element ? ev.target : null, menu.getHTMLElement())) {
                // Clicked outside menu
                if (JSPopupMenu.closeOpenedMenu()) {
                    ev.stopPropagation();
                    ev.preventDefault();
                }
            }
        };
        window.addEventListener("click", closeMenu);
        window.addEventListener("touchstart", closeMenu);

        document.addEventListener("keydown", (ev: KeyboardEvent): void => {
            if (ev.key == "Escape" || ev.keyCode == 27) {
                if (!JSComboBox.closeOpenedSelectionPanel()) {
                    JSDialog.closeTopMostDialog();
                    JSPopupMenu.closeOpenedMenu();
                }
            } else if (ev.keyCode == 13) {
                JSDialog.pressEnter(ev);
            }
        });
    }
}
