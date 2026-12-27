/*
 * BackendDialogs.ts
 *
 * Written for sweethome3djs-ts (2026-12-25, docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, Task 8, no Java original): the dialogs of the backend contract, in the page
 * (ruling P6-D): a save refused with a 409 (a lock another user took, a newer stored file) and a login that ended (a 401 or a 419), each with the ways out that keep the unsaved work
 * (ruling P6-K), and the question of work found in this browser. A name, a time or a message from the backend goes in as text through a page template, never as markup.
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com> (the code it extends).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 *
 * Upstream's notice, for the Sweet Home 3D code this file extends:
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
 * The backend's dialogs. Each is a <code>JSDialog</code> whose body is the page template <code>backend-notice-template</code> (a message and a note under it); the words are
 * those of <code>BackendTexts</code> in the language of the preferences. Closing a dialog with its close button or Escape is always the way that changes nothing: keep editing.
 * The e2e suite runs them (tests/e2e/backend-session.spec.ts, backend-recovery.spec.ts).
 */
class BackendDialogs implements AutoRecoveryManager.Dialogs {
    private readonly preferences: UserPreferences;
    private readonly template: HTMLTemplateElement;
    private readonly navigator: BackendHomeController.Navigator;
    private readonly changesTemplate: HTMLTemplateElement;
    /** Whether a log-in dialog is open: a second report of the ended login (a save answered 401, then a renewal) does not stack another one. */
    private sessionEndedOpen: boolean = false;

    /**
     * @param template the page's <code>backend-notice-template</code>
     * @param navigator leaves the page for the login URL
     * @param changesTemplate the page's <code>backend-changes-template</code>
     */
    public constructor(preferences: UserPreferences, template: HTMLTemplateElement, navigator: BackendHomeController.Navigator, changesTemplate: HTMLTemplateElement) {
        this.preferences = preferences;
        this.template = template;
        this.navigator = navigator;
        this.changesTemplate = changesTemplate;
    }

    /**
     * Tells that a save found the design taken or changed, and offers what the person may do with the unsaved work: save it as a new design (when <code>choices.saveAsNew</code>
     * is not null), save it to the computer, or keep editing (the close button; nothing changes).
     */
    public showConflict(outcome: BackendHomeRecorder.Conflict, choices: BackendDialogs.ConflictChoices): void {
        const texts = this.texts();
        const words = BackendTexts.conflictText(texts, outcome.error, outcome.holder, outcome.since);
        const dialog = this.notice(words.title, words.message, "");
        this.relabelClose(dialog, texts.keepEditing);
        if (choices.compare != null) {
            this.addButton(dialog, texts.compare, choices.compare);
        }
        if (choices.saveAsNew != null) {
            this.addButton(dialog, texts.saveAsNew, choices.saveAsNew);
        }
        this.addButton(dialog, texts.saveToComputer, choices.saveToComputer);
        dialog.displayView();
    }

    /**
     * Tells that the login ended. The unsaved work is kept at once (<code>keep</code> writes it to the recovery store and tells whether it did); "Log in" goes to
     * <code>loginUrl</code> once it is kept, never before, as the page's work would be lost. When it could not be kept the dialog says so and "Save to computer"
     * (<code>saveToComputer</code>) stays: the work is never lost by leaving.
     */
    public showSessionEnded(loginUrl: string, keep: (done: (kept: boolean) => void) => void, saveToComputer: () => void): void {
        if (this.sessionEndedOpen) {
            return;
        }
        this.sessionEndedOpen = true;
        const texts = this.texts();
        const dialog = this.notice(texts.sessionEndedTitle, texts.sessionEndedMessage, "", {disposer: (): void => {
            this.sessionEndedOpen = false;
        }});
        this.relabelClose(dialog, texts.keepEditing);
        const login = this.addButton(dialog, texts.loginButton, (): void => this.navigator.go(loginUrl));
        login.disabled = true;
        const cancel = dialog.findElement(".dialog-cancel-button");
        if (cancel != null) {
            cancel.classList.remove("default-capable");
        }
        login.classList.add("default-capable");
        this.addButton(dialog, texts.saveToComputer, saveToComputer);
        dialog.displayView();
        keep((kept: boolean): void => {
            if (kept) {
                login.disabled = false;
            } else {
                this.setNote(dialog, texts.keepFailed);
            }
        });
    }

    /**
     * Asks a question with two buttons; <code>answer</code> is told true for <code>yes</code> and false for <code>no</code> or when the dialog is closed any other way.
     */
    public ask(title: string, message: string, note: string, yes: string, no: string, answer: (yes: boolean) => void): void {
        const state = {answered: false};
        const reply = (value: boolean): void => {
            if (!state.answered) {
                state.answered = true;
                answer(value);
            }
        };
        const dialog = this.notice(title, message, note, {
            applier: (): void => reply(true),
            disposer: (): void => reply(false)
        });
        this.relabel(dialog, ".dialog-ok-button", yes);
        this.relabel(dialog, ".dialog-cancel-button", no);
        dialog.displayView();
    }

    /** Shows the changes of <code>comparison</code>, ticked as it says; <code>save</code> is told the ticked ones, and nothing happens when the dialog is closed any other way. */
    public showChanges(comparison: HomeComparison, save: (ticks: string[]) => void): void {
        new HomeChangesDialog(this.preferences, this.changesTemplate, comparison, save).displayView();
    }

    /** Tells <code>message</code> in a dialog with a Close button. */
    public tell(title: string, message: string): void {
        this.notice(title, message, "").displayView();
    }

    private texts(): BackendTexts.Texts {
        return BackendTexts.get(this.preferences.getLanguage());
    }

    /** Makes the dialog: its title, and the message and the note put in the template's places as text. */
    private notice(title: string, message: string, note: string, behavior: JSDialog.Behavior = {}): JSDialog {
        const dialog = new JSDialog(this.preferences, title, this.template, {size: "small", applier: behavior.applier, disposer: behavior.disposer});
        const messageElement = dialog.getElement("message");
        if (messageElement != null) {
            messageElement.textContent = message;
        }
        this.setNote(dialog, note);
        return dialog;
    }

    private setNote(dialog: JSDialog, note: string): void {
        const noteElement = dialog.getElement("note");
        if (noteElement != null) {
            noteElement.textContent = note;
        }
    }

    private relabel(dialog: JSDialog, selector: string, text: string): void {
        const button = dialog.findElement(selector);
        if (button != null) {
            button.textContent = text;
        }
    }

    private relabelClose(dialog: JSDialog, text: string): void {
        this.relabel(dialog, ".dialog-cancel-button", text);
    }

    /** Adds a button before the close button; a click runs <code>chosen</code> and closes the dialog. */
    private addButton(dialog: JSDialog, text: string, chosen: () => void): HTMLButtonElement {
        const button = Dom.element("button", {}, [text]);
        dialog.registerEventListener(button, "click", (): void => {
            dialog.close();
            chosen();
        });
        const panel = dialog.findElement(".dialog-buttons");
        if (panel != null) {
            panel.insertBefore(button, dialog.findElement(".dialog-cancel-button"));
            // the narrow layout of the stylesheet is chosen by the number of buttons
            const element = dialog.getHTMLElement();
            element.className = element.className.replace(/\bbuttons-\d+\b/, "buttons-" + panel.querySelectorAll("button").length);
        }
        return button;
    }
}

namespace BackendDialogs {
    /** The ways out of a conflict that keep the unsaved work: <code>compare</code> is null unless a newer file was stored, <code>saveAsNew</code> when the user may not make designs. */
    export interface ConflictChoices {
        compare: (() => void) | null;
        saveAsNew: (() => void) | null;
        saveToComputer: () => void;
    }
}
