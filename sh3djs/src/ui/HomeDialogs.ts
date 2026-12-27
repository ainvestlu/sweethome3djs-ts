/*
 * Converted from Sweet Home 3D JS 7.5.2's HomePane.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomePane.js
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
 * The dialogs of the home's pane. None stops the page: each one does its work when it is answered.
 */
class HomeDialogs {
    private readonly home: Home;
    private readonly preferences: UserPreferences;
    private readonly controller: HomeController;

    public constructor(home: Home, preferences: UserPreferences, controller: HomeController) {
        this.home = home;
        this.preferences = preferences;
        this.controller = controller;
    }

    private text(key: string, parameter?: string): string {
        return this.preferences.getLocalizedString("HomePane", key, parameter);
    }

    /** Returns what <code>query</code> finds in <code>dialog</code>, which its template puts there. */
    public static part(dialog: JSDialog, query: string): HTMLElement {
        const element = dialog.findElement(query);
        if (element == null) {
            throw new IllegalStateError("No " + query + " in a dialog of the page");
        }
        return element;
    }

    /** Shows <code>message</code>, an error or not, with a button to close it. */
    public showMessage(message: string, error: boolean): void {
        const dialog = new JSDialog(this.preferences, this.text(error ? "error.title" : "message.title"), null, { size: "small" });
        dialog.setMessage(message);
        if (error) {
            dialog.addCopyButton();
        }
        dialog.displayView();
    }

    /** Asks whether to save the home before it goes: <code>saveHome</code> is told, unless the user cancels. */
    public confirmSave(homeName: string | null, saveHome: (save: boolean) => void): void {
        const message = SwingHtml.format((parameters: string[]): string => this.text("confirmSave.message", parameters[0]), [homeName == null ? " " : '"' + homeName + '"']);
        const dialog = new JSDialog(this.preferences, this.text("confirmSave.title"), null, { size: "small", applier: (): void => saveHome(true) });
        dialog.setMessage(message.replace(/<br>/, " "));
        HomeDialogs.part(dialog, ".dialog-ok-button").textContent = this.text("confirmSave.save");
        const cancelButton = HomeDialogs.part(dialog, ".dialog-cancel-button");
        cancelButton.textContent = this.text("confirmSave.cancel");
        const doNotSaveButton = Dom.element("button", {}, [this.text("confirmSave.doNotSave")]);
        dialog.registerEventListener(doNotSaveButton, "click", (): void => {
            dialog.close();
            saveHome(false);
        });
        Dom.parentOf(cancelButton).insertBefore(doNotSaveButton, cancelButton);
        dialog.displayView();
    }

    public showAbout(): void {
        const dialog = new JSDialog(this.preferences, this.text("about.title"), Templates.named("about-dialog-template"), { size: "medium" });
        HomeDialogs.part(dialog, "[data-name='about-icon']").setAttribute("src", ZIPTools.getScriptFolder() + this.text("about.icon"));
        // The message is a fragment of Swing's HTML: it has no <html> of its own
        Dom.swingLabel(HomeDialogs.part(dialog, "[data-name='about-message']"), "<html>" + this.text("about.message", this.controller.getVersion()));
        dialog.getHTMLElement().classList.add("about-dialog");
        dialog.displayView();
    }

    /** Asks for the name of the point of view to store; the name of a stored one replaces it. */
    public storeCamera(cameraName: string): void {
        const input = Dom.element("input", { type: "text", name: "camera-name" });
        input.value = cameraName;
        input.setAttribute("list", "stored-camera-names");
        const names = Dom.element("datalist", { id: "stored-camera-names" },
            this.home.getStoredCameras().map((camera: Camera): HTMLOptionElement => Dom.element("option", { value: HomeDialogs.nameOf(camera) })));
        const dialog = new JSDialog(this.preferences, this.text("showStoreCameraDialog.title"), null, {
            size: "small",
            applier: (): void => {
                const name = input.value.trim();
                if (name !== "") {
                    this.controller.getHomeController3D().storeCamera(name);
                }
            }
        });
        dialog.setMessage(this.text("showStoreCameraDialog.message"));
        const body = HomeDialogs.part(dialog, ".dialog-body");
        body.appendChild(input);
        body.appendChild(names);
        dialog.displayView();
    }

    private static nameOf(camera: Camera): string {
        const name = camera.getName();
        return name == null ? "" : name;
    }

    /** Lets the user tick the stored points of view to delete, then asks once more. */
    public deleteCameras(): void {
        const cameras = this.home.getStoredCameras();
        const boxes = cameras.map((): HTMLInputElement => Dom.element("input", { type: "checkbox" }));
        const dialog = new JSDialog(this.preferences, "@{HomePane.showDeletedCamerasDialog.title}", Templates.named("delete-cameras-dialog-template"), {
            applier: (): void => {
                const ticked = cameras.filter((_camera: Camera, index: number): boolean => boxes[index].checked);
                if (ticked.length > 0) {
                    new HomeDialogs.DeletionDialog(this.preferences, (): void => this.controller.getHomeController3D().deleteCameras(ticked)).displayView();
                }
            }
        });
        const panel = HomeDialogs.part(dialog, "[data-name='cameras']");
        cameras.forEach((camera: Camera, index: number): void => {
            // A camera's name is the user's: it goes in as text
            panel.appendChild(Dom.element("div", {}, [Dom.element("label", {}, [boxes[index], HomeDialogs.nameOf(camera)])]));
        });
        dialog.displayView();
    }
}

namespace HomeDialogs {
    /** The question before stored points of view are deleted: the cancel button comes first, and the Enter key chooses none. */
    export class DeletionDialog extends JSDialog {
        public constructor(preferences: UserPreferences, applier: () => void) {
            super(preferences, "@{HomePane.showDeletedCamerasDialog.title}", Templates.named("confirm-delete-cameras-dialog-template"), { applier });
            Dom.swingLabel(HomeDialogs.part(this, "[data-name='message']"), this.getLocalizedLabelText("HomePane", "confirmDeleteCameras.message"));
        }

        protected override appendButtons(buttonsPanel: HTMLElement): void {
            const cancel = Dom.element("button", { className: "dialog-cancel-button" }, [this.getLocalizedLabelText("HomePane", "confirmDeleteCameras.cancel")]);
            const remove = Dom.element("button", { className: "dialog-ok-button" }, [this.getLocalizedLabelText("HomePane", "confirmDeleteCameras.delete")]);
            buttonsPanel.appendChild(cancel);
            buttonsPanel.appendChild(remove);
            this.registerEventListener(cancel, "click", (): void => this.cancel());
            this.registerEventListener(remove, "click", (): void => this.validate());
        }
    }
}
