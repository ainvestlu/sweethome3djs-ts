/*
 * Converted from Sweet Home 3D JS 7.5.2's toolkit.js (JSDialog) on 2026-12-24, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * toolkit.js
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
 * A class to create dialogs. Its keys and its stacking order are decided by <code>DialogModel</code>.
 * @author Renaud Pawlak
 */
class JSDialog extends JSComponent {
    /** The dialogs built and not yet closed. */
    private static readonly opened: JSDialog[] = [];
    private static readonly nextDisplayIndex: () => number = DialogModel.createDisplayCounter();

    private readonly applier: ((dialog: JSDialog) => void) | undefined;
    private readonly disposer: ((dialog: JSDialog) => void) | undefined;
    private readonly closing: (() => void) | undefined;
    protected readonly buttonsPanel: HTMLElement;
    private displayIndex: number = -1;

    /**
     * @param preferences the current user preferences
     * @param title the dialog's title (it may hold <code>@{Class.key}</code> place holders, and is shown as text)
     * @param template the <code>&lt;template&gt;</code> of the page whose content is the dialog's body (null for an empty body)
     * @param behavior the applier (an optional dialog application function), the disposer (an optional function to release associated resources, listeners, ...)
     *     and the size (override style with "small" or "medium")
     */
    public constructor(preferences: UserPreferences, title: string | null, template: HTMLTemplateElement | null, behavior: JSDialog.Behavior) {
        super(preferences, template, false);
        this.applier = behavior.applier;
        this.disposer = behavior.disposer;
        this.closing = behavior.closing;

        const element = this.getHTMLElement();
        element.classList.add("dialog-container");
        if (behavior.size != null) {
            element.classList.add(behavior.size);
        }
        JSDialog.opened.push(this);

        document.body.appendChild(element);

        if (title != null) {
            this.setTitle(title);
        }

        this.registerEventListener(this.getCloseButton(), "click", (): void => this.cancel());
        this.registerEventListener(element, "mousedown", (ev: Event): void => ev.stopPropagation());

        const buttonsPanel = this.findElement(".dialog-buttons");
        if (buttonsPanel == null) {
            throw new IllegalStateError("A dialog has a panel of buttons");
        }
        this.buttonsPanel = buttonsPanel;
        if (OperatingSystem.isMacOSX()) {
            buttonsPanel.classList.add("mac");
        }
        this.appendButtons(buttonsPanel);
        element.classList.add("buttons-" + buttonsPanel.querySelectorAll("button").length);
    }

    /**
     * Makes the dialog's skeleton: the title bar with its close button, the body that holds <code>content</code> and the panel of buttons.
     */
    protected override createContainer(content: DocumentFragment | null): HTMLElement {
        const body = Dom.element("div", { className: "dialog-body" });
        if (content != null) {
            body.appendChild(content);
        }
        return Dom.element("div", {}, [
            Dom.element("div", { className: "dialog-content" }, [
                Dom.element("div", { className: "dialog-top" }, [
                    Dom.element("span", { className: "title" }),
                    Dom.element("span", { className: "dialog-close-button" }, ["\u00d7"])]),
                body,
                Dom.element("div", { className: "dialog-buttons" })])]);
    }

    /**
     * Appends dialog buttons to given panel.
     * Caution : this method is called from constructor.
     */
    protected appendButtons(buttonsPanel: HTMLElement): void {
        if (this.applier != null) {
            buttonsPanel.appendChild(Dom.element("button", { className: "dialog-ok-button default-capable" }, [this.getLocalizedLabelText("OptionPane", "okButton.textAndMnemonic")]));
            buttonsPanel.appendChild(Dom.element("button", { className: "dialog-cancel-button" }, [this.getLocalizedLabelText("OptionPane", "cancelButton.textAndMnemonic")]));
        } else {
            buttonsPanel.appendChild(Dom.element("button", { className: "dialog-cancel-button default-capable" },
                [this.getLocalizedLabelText("InternalFrameTitlePane", "closeButtonAccessibleName")]));
        }

        this.registerEventListener(this.findElement(".dialog-cancel-button"), "click", (): void => this.cancel());
        this.registerEventListener(this.findElement(".dialog-ok-button"), "click", (): void => this.validate());
    }

    /**
     * Closes currently displayed topmost dialog if any.
     */
    public static closeTopMostDialog(): void {
        const topMostDialog = JSDialog.getTopMostDialog();
        if (topMostDialog != null) {
            topMostDialog.close();
        }
    }

    /**
     * Returns the currently displayed topmost dialog if any: the one shown last.
     * @return currently displayed topmost dialog if any, otherwise <code>null</code>
     */
    public static getTopMostDialog(): JSDialog | null {
        const displayed = JSDialog.opened.filter((dialog: JSDialog): boolean => dialog.isDisplayed() && document.body.contains(dialog.getHTMLElement()));
        const top = DialogModel.topmost(displayed.map((dialog: JSDialog): number => dialog.displayIndex));
        return top < 0 ? null : displayed[top];
    }

    /** Returns whether the keys belong to a dialog: one is displayed, visible yet or not, and is not closing. */
    public static hasKeys(): boolean {
        return JSDialog.opened.some((dialog: JSDialog): boolean => {
            const element = dialog.getHTMLElement();
            return element.style.display === "block" && !element.classList.contains("closing") && document.body.contains(element);
        });
    }

    /**
     * Handles an Enter key pressed while a dialog is shown, as <code>DialogModel.enterAnswer</code> decides: the topmost dialog's default button is clicked.
     */
    public static pressEnter(ev: KeyboardEvent): void {
        const topMostDialog = JSDialog.getTopMostDialog();
        if (topMostDialog != null) {
            const target: DialogModel.KeyTarget = ev.target instanceof HTMLTextAreaElement ? "text-area" : ev.target instanceof HTMLButtonElement ? "button" : "other";
            const answer = DialogModel.enterAnswer(target, topMostDialog.getHTMLElement().classList.contains("closing"));
            if (answer.preventDefault) {
                ev.preventDefault();
            }
            const defaultCapableButton = topMostDialog.findElement(".default-capable");
            if (answer.clickDefaultButton && defaultCapableButton != null) {
                defaultCapableButton.click();
            }
        }
    }

    /**
     * Shows <code>label</code> in the body of this dialog as Swing shows a label: its text, its line breaks and its bold text, and no other markup
     * (<code>Dom.swingLabel</code>). For a dialog made with no template, whose body is its message.
     */
    public setMessage(label: string): void {
        const body = this.findElement(".dialog-body");
        if (body != null) {
            body.classList.add("dialog-message");
            Dom.swingLabel(body, label);
        }
    }

    /**
     * Adds a button that copies the message of this dialog, as it is when the button is pressed, whatever the browser lets the user select.
     */
    public addCopyButton(): void {
        const button = Dom.element("button", { className: "dialog-copy-button" }, [this.getLocalizedLabelText("HomePane", "COPY.Name")]);
        this.registerEventListener(button, "click", (): void => {
            const body = this.findElement(".dialog-body");
            const text = Dom.element("textarea", { className: "dialog-copied-text" });
            text.value = body == null ? "" : body.innerText;
            this.getHTMLElement().appendChild(text);
            text.select();
            document.execCommand("copy");
            text.remove();
            button.focus();
        });
        this.buttonsPanel.insertBefore(button, this.buttonsPanel.firstChild);
    }

    /**
     * Returns the input that corresponds to the given name within this dialog.
     */
    public getInput(name: string): HTMLElement | null {
        return this.getHTMLElement().querySelector<HTMLElement>("[name='" + name + "']");
    }

    /**
     * Returns the close button of this dialog.
     */
    public getCloseButton(): HTMLElement | null {
        return this.getHTMLElement().querySelector<HTMLElement>(".dialog-close-button");
    }

    /**
     * Called when the user presses the OK button.
     * Override to implement custom behavior when the dialog is validated by the user.
     */
    public validate(): void {
        if (this.applier != null) {
            this.applier(this);
        }
        this.close();
    }

    /**
     * Called when the user closes the dialog with no validation.
     */
    public cancel(): void {
        this.close();
    }

    /**
     * Closes the dialog and discard the associated DOM.
     */
    public close(): void {
        if (this.closing !== undefined) {
            this.closing();
        }
        const element = this.getHTMLElement();
        element.classList.add("closing");
        // Let 500ms before releasing the dialog so that the closing animation can apply
        setTimeout((): void => {
            element.classList.remove("visible");
            this.dispose();
            const opened = JSDialog.opened.indexOf(this);
            if (opened >= 0) {
                JSDialog.opened.splice(opened, 1);
            }
            if (document.body.contains(element)) {
                document.body.removeChild(element);
            }
        }, 500);
    }

    /**
     * Releases any resource or listener associated with this component, when it's disposed.
     * Override to perform custom clean - Don't forget to call super.dispose().
     */
    public override dispose(): void {
        super.dispose();
        if (typeof this.disposer === "function") {
            this.disposer(this);
        }
    }

    /**
     * Sets dialog title, as a text (the place holders <code>@{Class.key}</code> are replaced by the localized text).
     */
    public setTitle(title: string | null): void {
        const titleElement = this.findElement(".dialog-top .title");
        if (titleElement != null) {
            titleElement.textContent = JSComponent.substituteWithLocale(this.getUserPreferences(), title == null ? "" : title);
        }
    }

    /**
     * Returns <code>true</code> if this dialog is currently shown, <code>false</code> otherwise.
     */
    public isDisplayed(): boolean {
        return this.getHTMLElement().classList.contains("visible");
    }

    /**
     * Default implementation of the DialogView.displayView function.
     */
    public displayView(): void {
        this.getHTMLElement().style.display = "block";

        // Force browser to refresh before adding visible class to allow transition on width and height
        setTimeout((): void => {
            this.getHTMLElement().classList.add("visible");
            this.displayIndex = JSDialog.nextDisplayIndex();
            const inputs = this.findElements("input");
            for (let i = 0; i < inputs.length; i++) {
                if (!inputs[i].classList.contains("not-focusable-at-opening")) {
                    inputs[i].focus();
                    break;
                }
            }
        }, 100);
    }
}

namespace JSDialog {
    /** What a dialog does and looks like: the applier runs when the user validates, the disposer releases what the dialog holds, the size overrides the style with a class. */
    export interface Behavior {
        applier?: (dialog: JSDialog) => void;
        disposer?: (dialog: JSDialog) => void;
        /** Runs as soon as the dialog is closed, however it is; the disposer runs once it has faded. */
        closing?: () => void;
        size?: "small" | "medium" | "default";
    }
}
