/*
 * FileDialogs.ts
 *
 * Written for sweethome3djs-ts (2026-12-27, docs/superpowers/plans/2026-12-27-page-code-wave-plan-7.md, step 6, no Java original): the dialogs of the home controllers that read
 * and write files, moved out of BackendHomeController.ts. Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com> (the texts and the dialogs it uses).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 *
 * Upstream's notice, for the Sweet Home 3D code this file comes from:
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
 * The dialogs a home controller shows while it reads or writes a file, and when that fails. What comes from the file or the browser (its name, the error) is shown as text.
 */
namespace FileDialogs {
    /** Returns a dialog whose body is a message (shown as Swing shows a label, never as markup), with the Close button of a message dialog only. */
    export function message(preferences: UserPreferences, title: string, text: string): JSDialog {
        const dialog = new JSDialog(preferences, title, null, {size: "small"});
        dialog.setMessage(text);
        dialog.addCopyButton();
        return dialog;
    }

    /** Displays a dialog that says what is being done, with a cancel button (hidden when <code>cancelled</code> is null), and returns it: <code>cancelled</code> runs as soon as it is closed, by the user or not. */
    export function progress(preferences: UserPreferences, text: string, cancelled: (() => void) | null): JSDialog {
        const dialog = new JSDialog(preferences, preferences.getLocalizedString("ThreadedTaskPanel", "threadedTask.title"), null,
            {size: "small", closing: (): void => {
                if (cancelled != null) {
                    cancelled();
                }
            }});
        dialog.setMessage(text);
        const cancel = HomeDialogs.part(dialog, ".dialog-cancel-button");
        if (cancelled == null) {
            cancel.style.display = "none";
        } else {
            cancel.textContent = ResourceAction.getLocalizedLabelText(preferences, "ThreadedTaskPanel", "cancelButton.text");
        }
        dialog.displayView();
        return dialog;
    }

    /** Tells that the file <code>fileName</code> could not be opened, and why. */
    export function showOpenError(preferences: UserPreferences, fileName: string, error: unknown): void {
        const dialog = message(preferences, preferences.getLocalizedString("HomePane", "error.title"),
            SwingHtml.format((parameters: string[]): string => preferences.getLocalizedString("HomeController", "openError", parameters[0]), [fileName]));
        const body = HomeDialogs.part(dialog, ".dialog-body");
        body.appendChild(document.createElement("br"));
        body.appendChild(document.createTextNode(String(error)));
        dialog.displayView();
    }

    /** Tells that the file <code>fileName</code> could not be written, and why. */
    export function showSaveError(preferences: UserPreferences, fileName: string, status: unknown, error: string): void {
        message(preferences, preferences.getLocalizedString("HomePane", "error.title"),
            SwingHtml.format((parameters: string[]): string => preferences.getLocalizedString("HomeController", "saveError", parameters[0],
                parameters[1] + "<br>" + parameters[2]), [fileName, String(status), error])).displayView();
    }

    /**
     * Writes <code>home</code> with <code>recorder</code> under a dialog that can cancel it, and gives the file to the browser as a download named <code>fileName</code>;
     * <code>saved</code> runs once it is downloaded, never after a failure (which is told) or a cancel.
     */
    export function download(preferences: UserPreferences, recorder: () => HomeRecorder, home: Home, fileName: string, saved: () => void): void {
        const writing = {operation: null as AbortableOperation | null, closed: false};
        const dialog = progress(preferences, preferences.getLocalizedString("HomeController", "saveMessage"), (): void => {
            writing.closed = true;
            if (writing.operation != null) {
                writing.operation.abort();
            }
        });
        // A little delay so that the dialog is displayed at once
        setTimeout((): void => {
            if (writing.closed) {
                return;
            }
            writing.operation = recorder().writeHome(home, fileName, {
                homeSaved: (_home: Home, data: HomeZipData): void => {
                    if (writing.closed) {
                        return;
                    }
                    writing.operation = null;
                    dialog.close();
                    ComputerFiles.download(blobOf(data), fileName);
                    saved();
                },
                homeError: (status: unknown, error: string): void => {
                    if (writing.closed) {
                        return;
                    }
                    writing.operation = null;
                    dialog.close();
                    console.log(String(status) + " " + error);
                    showSaveError(preferences, fileName, status, error);
                }
            });
        }, 200);
    }

    /** The file a recorder wrote, as a blob (the page's recorders write a blob; the other data types are kept for a recorder set up otherwise). */
    function blobOf(data: HomeZipData): Blob {
        if (data instanceof Blob) {
            return data;
        }
        return new Blob([typeof data === "string" || data instanceof ArrayBuffer || data instanceof Uint8Array ? data : new Uint8Array(data)]);
    }
}
