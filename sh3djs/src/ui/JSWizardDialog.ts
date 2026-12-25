/*
 * Converted from Sweet Home 3D JS 7.5.2's toolkit.js (JSWizardDialog) on 2026-12-24, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * A class to create wizard dialogs: the title and the buttons of a wizard, the icon and the view of its current step, whose controller decides everything else.
 * @author Louis Grignon
 */
class JSWizardDialog extends JSDialog {
    private readonly controller: WizardController<string>;
    private closed: boolean = false;
    private readonly stepIconPanel: HTMLElement;
    private readonly stepViewPanel: HTMLElement;
    private readonly backButton: HTMLButtonElement;
    private readonly nextButton: HTMLButtonElement;

    /**
     * @param preferences the current user preferences
     * @param controller wizard's controller
     * @param title the dialog's title
     * @param behavior the applier (an optional dialog application function) and the disposer (an optional dialog function to release associated resources, listeners, ...)
     */
    public constructor(preferences: UserPreferences, controller: WizardController<string>, title: string, behavior: JSDialog.Behavior = {}) {
        super(preferences, title, Templates.named("wizard-template"), behavior);

        this.getHTMLElement().classList.add("wizard-dialog");

        this.controller = controller;
        this.stepIconPanel = this.required("[stepIcon]");
        this.stepViewPanel = this.required("[stepView]");

        const cancelButton = this.button(".wizard-cancel-button");
        this.backButton = this.button(".wizard-back-button");
        this.nextButton = this.button(".wizard-next-button");

        this.registerEventListener(cancelButton, "click", (): void => this.cancel());
        // A file dropped on the dialog outside a drop zone of its steps is not opened or downloaded by the browser (the zones cancel the event first)
        this.registerEventListener(this.getHTMLElement(), "dragover", (ev: Event): void => {
            if (!ev.defaultPrevented) {
                ev.preventDefault();
                if (ev instanceof DragEvent && ev.dataTransfer != null) {
                    ev.dataTransfer.dropEffect = "none";
                }
            }
        });
        this.registerEventListener(this.getHTMLElement(), "drop", (ev: Event): void => ev.preventDefault());

        this.backButton.disabled = !controller.isBackStepEnabled();
        this.registerPropertyChangeListener(controller, "BACK_STEP_ENABLED", (): void => {
            this.backButton.disabled = !controller.isBackStepEnabled();
        });

        this.nextButton.disabled = !controller.isNextStepEnabled();
        this.registerPropertyChangeListener(controller, "NEXT_STEP_ENABLED", (): void => {
            this.nextButton.disabled = !controller.isNextStepEnabled();
        });

        this.updateNextButtonText();
        this.registerPropertyChangeListener(controller, "LAST_STEP", (): void => this.updateNextButtonText());

        // Once the dialog is closing (it fades out for 500 ms, still clickable), its buttons do nothing: a double click or Enter on Finish finishes once
        this.registerEventListener(this.backButton, "click", (): void => {
            if (!this.closed) {
                controller.goBackToPreviousStep();
            }
        });
        this.registerEventListener(this.nextButton, "click", (): void => {
            if (this.closed) {
                return;
            }
            if (controller.isLastStep()) {
                controller.finish();
                this.validate();
            } else {
                controller.goToNextStep();
            }
        });

        this.updateStepView();
        this.registerPropertyChangeListener(controller, "STEP_VIEW", (): void => this.updateStepView());

        this.updateStepIcon();
        this.registerPropertyChangeListener(controller, "STEP_ICON", (): void => this.updateStepIcon());

        this.registerPropertyChangeListener(controller, "TITLE", (): void => this.setTitle(controller.getTitle()));
    }

    private required(query: string): HTMLElement {
        const found = this.findElement(query);
        if (found == null) {
            throw new IllegalStateError("A wizard dialog has an element " + query);
        }
        return found;
    }

    private button(query: string): HTMLButtonElement {
        const found = this.required(query);
        if (!(found instanceof HTMLButtonElement)) {
            throw new IllegalStateError("A wizard dialog's " + query + " is a button");
        }
        return found;
    }

    /**
     * Closes the dialog (Finish, Cancel, the close button and Escape), then tells the controller its view is closed.
     */
    public override close(): void {
        if (this.closed) {
            // Closed once: the controller's closing tasks ran then
            return;
        }
        this.closed = true;
        super.close();
        this.controller.viewClosed();
    }

    /**
     * Appends dialog buttons to given panel.
     */
    protected override appendButtons(buttonsPanel: HTMLElement): void {
        const cancelButton = Dom.element("button", { className: "wizard-cancel-button" }, [this.getLocalizedLabelText("WizardPane", "cancelOption")]);
        const backButton = Dom.element("button", { className: "wizard-back-button" }, [this.getLocalizedLabelText("WizardPane", "backOptionButton.text")]);
        const nextButton = Dom.element("button", { className: "wizard-next-button default-capable" });
        buttonsPanel.appendChild(Dom.element("div", { className: "dialog-buttons" },
            OperatingSystem.isMacOSX() ? [nextButton, backButton, cancelButton] : [backButton, nextButton, cancelButton]));
    }

    /**
     * Changes the text of the next button depending on whether the step is the last one.
     */
    private updateNextButtonText(): void {
        this.nextButton.textContent = this.getLocalizedLabelText("WizardPane", this.controller.isLastStep() ? "finishOptionButton.text" : "nextOptionButton.text");
    }

    /**
     * Updates the view of the current step.
     */
    private updateStepView(): void {
        const stepView = this.controller.getStepView();
        if (!(stepView instanceof JSComponent)) {
            throw new IllegalStateError("The view of a wizard step is a component");
        }
        Dom.clear(this.stepViewPanel);
        this.stepViewPanel.appendChild(stepView.getHTMLElement());
    }

    /**
     * Updates the image of the current step.
     */
    private updateStepIcon(): void {
        const iconPanel = this.stepIconPanel;
        const imageContainer = iconPanel.querySelector("div");
        if (imageContainer == null) {
            throw new IllegalStateError("A wizard dialog's icon panel holds a container");
        }
        Dom.clear(imageContainer);
        // Add new icon
        const stepIcon = this.controller.getStepIcon();
        if (stepIcon != null) {
            let colorsText: string | null = null;
            try {
                // Read the gradient colors used to paint the icon background
                colorsText = this.getLocalizedLabelText("WizardPane", "stepIconBackgroundColors");
            } catch (ex) {
                // Do not change if exception
            }
            const colors = DialogModel.stepIconColors(colorsText);
            iconPanel.style.background = "linear-gradient(180deg, " + colors[0] + " 0%, " + colors[1] + " 100%)";
            iconPanel.style.border = "solid 1px #333333";
            const icon = new Image();
            icon.crossOrigin = "anonymous";
            imageContainer.appendChild(icon);
            icon.src = DialogModel.stepIconUrl(stepIcon, ZIPTools.getScriptFolder());
        }
    }
}
