/*
 * Converted from the Sweet Home 3D 7.5 Java sources with JSweet 3.2.0 on 2026-11-22, modified for sweethome3djs-ts (docs/FORK.md).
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
 * An abstract MVC for a wizard view. Subclasses should create a set of wizard steps
 * with subclasses of <code>WizardControllerStepState</code> and
 * and choose the first step with a call to <code>setStepState</code>.
 * The {@link #finish() finish} method will be called if user completes the wizard
 * steps correctly.
 * @author Emmanuel Puybaret
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @class
 */
abstract class WizardController implements Controller {
    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ stepStatePropertyChangeListener: PropertyChangeListener;

    /*private*/ wizardView: DialogView;

    /*private*/ stepState: WizardController.WizardControllerStepState;

    /*private*/ backStepEnabled: boolean;

    /*private*/ nextStepEnabled: boolean;

    /*private*/ lastStep: boolean;

    /*private*/ stepView: View;

    /*private*/ stepIcon: string;

    /*private*/ title: string;

    /*private*/ resizable: boolean;

    public constructor(preferences: any, viewFactory: ViewFactory) {
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.stepStatePropertyChangeListener === undefined) { this.stepStatePropertyChangeListener = null; }
        if (this.wizardView === undefined) { this.wizardView = null; }
        if (this.stepState === undefined) { this.stepState = null; }
        if (this.backStepEnabled === undefined) { this.backStepEnabled = false; }
        if (this.nextStepEnabled === undefined) { this.nextStepEnabled = false; }
        if (this.lastStep === undefined) { this.lastStep = false; }
        if (this.stepView === undefined) { this.stepView = null; }
        if (this.stepIcon === undefined) { this.stepIcon = null; }
        if (this.title === undefined) { this.title = null; }
        if (this.resizable === undefined) { this.resizable = false; }
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.stepStatePropertyChangeListener = new WizardController.WizardController$0(this);
        this.propertyChangeSupport = new PropertyChangeSupport(this);
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.wizardView == null){
            this.wizardView = this.viewFactory.createWizardView(this.preferences, this);
        }
        return this.wizardView;
    }

    /**
     * Displays the view controlled by this controller.
     * @param {Object} parentView
     */
    public displayView(parentView: View) {
        this.getView().displayView(parentView);
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public addPropertyChangeListener(property: any, listener: PropertyChangeListener) {
        this.propertyChangeSupport.addPropertyChangeListener(/* name */property, listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public removePropertyChangeListener(property: any, listener: PropertyChangeListener) {
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Sets whether back step is enabled or not.
     * @param {boolean} backStepEnabled
     * @private
     */
    setBackStepEnabled(backStepEnabled: boolean) {
        if (backStepEnabled !== this.backStepEnabled){
            this.backStepEnabled = backStepEnabled;
            this.propertyChangeSupport.firePropertyChange(/* name */"BACK_STEP_ENABLED", !backStepEnabled, backStepEnabled);
        }
    }

    /**
     * Returns whether back step is enabled or not.
     * @return {boolean}
     */
    public isBackStepEnabled(): boolean {
        return this.backStepEnabled;
    }

    /**
     * Sets whether next step is enabled or not.
     * @param {boolean} nextStepEnabled
     * @private
     */
    setNextStepEnabled(nextStepEnabled: boolean) {
        if (nextStepEnabled !== this.nextStepEnabled){
            this.nextStepEnabled = nextStepEnabled;
            this.propertyChangeSupport.firePropertyChange(/* name */"NEXT_STEP_ENABLED", !nextStepEnabled, nextStepEnabled);
        }
    }

    /**
     * Returns whether next step is enabled or not.
     * @return {boolean}
     */
    public isNextStepEnabled(): boolean {
        return this.nextStepEnabled;
    }

    /**
     * Sets whether this is the last step or not.
     * @param {boolean} lastStep
     * @private
     */
    setLastStep(lastStep: boolean) {
        if (lastStep !== this.lastStep){
            this.lastStep = lastStep;
            this.propertyChangeSupport.firePropertyChange(/* name */"LAST_STEP", !lastStep, lastStep);
        }
    }

    /**
     * Returns whether this is the last step or not.
     * @return {boolean}
     */
    public isLastStep(): boolean {
        return this.lastStep;
    }

    /**
     * Sets the step view.
     * @param {Object} stepView
     * @private
     */
    setStepView(stepView: View) {
        if (stepView !== this.stepView){
            const oldStepView: View = this.stepView;
            this.stepView = stepView;
            this.propertyChangeSupport.firePropertyChange(/* name */"STEP_VIEW", oldStepView, stepView);
        }
    }

    /**
     * Returns the current step view.
     * @return {Object}
     */
    public getStepView(): View {
        return this.stepView;
    }

    /**
     * Sets the step icon.
     * @param {string} stepIcon
     * @private
     */
    setStepIcon(stepIcon: string) {
        if (stepIcon !== this.stepIcon){
            const oldStepIcon: string = this.stepIcon;
            this.stepIcon = stepIcon;
            this.propertyChangeSupport.firePropertyChange(/* name */"STEP_ICON", oldStepIcon, stepIcon);
        }
    }

    /**
     * Returns the current step icon.
     * @return {string}
     */
    public getStepIcon(): string {
        return this.stepIcon;
    }

    /**
     * Sets the wizard title.
     * @param {string} title
     */
    public setTitle(title: string) {
        if (title !== this.title){
            const oldTitle: string = this.title;
            this.title = title;
            this.propertyChangeSupport.firePropertyChange(/* name */"TITLE", oldTitle, title);
        }
    }

    /**
     * Returns the wizard title.
     * @return {string}
     */
    public getTitle(): string {
        return this.title;
    }

    /**
     * Sets whether the wizard is resizable or not.
     * @param {boolean} resizable
     */
    public setResizable(resizable: boolean) {
        if (resizable !== this.resizable){
            this.resizable = resizable;
            this.propertyChangeSupport.firePropertyChange(/* name */"RESIZABLE", !resizable, resizable);
        }
    }

    /**
     * Returns whether the wizard is resizable or not.
     * @return {boolean}
     */
    public isResizable(): boolean {
        return this.resizable;
    }

    /**
     * Changes current state of controller.
     * @param {WizardController.WizardControllerStepState} stepState
     */
    setStepState(stepState: WizardController.WizardControllerStepState) {
        if (this.stepState != null){
            this.stepState.exit();
            this.stepState.removePropertyChangeListener(this.stepStatePropertyChangeListener);
        }
        this.stepState = stepState;
        this.setBackStepEnabled(!stepState.isFirstStep());
        this.setNextStepEnabled(stepState.isNextStepEnabled());
        this.setStepView(stepState.getView());
        this.setStepIcon(stepState.getIcon());
        this.setLastStep(stepState.isLastStep());
        this.stepState.addPropertyChangeListener(this.stepStatePropertyChangeListener);
        this.stepState.enter();
    }

    getStepState(): WizardController.WizardControllerStepState {
        return this.stepState;
    }

    /**
     * Requires to the current step to jump to next step.
     */
    public goToNextStep() {
        this.stepState.goToNextStep();
    }

    /**
     * Requires to the current step to go back to previous step.
     */
    public goBackToPreviousStep() {
        this.stepState.goBackToPreviousStep();
    }

    /**
     * Requires the wizard to finish.
     */
    public abstract finish();
}
WizardController["__class"] = "com.eteks.sweethome3d.viewcontroller.WizardController";
WizardController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace WizardController {

    /**
     * State of a step in wizard.
     * @class
     */
    export abstract class WizardControllerStepState {
        propertyChangeSupport: PropertyChangeSupport;

        firstStep: boolean;

        lastStep: boolean;

        nextStepEnabled: boolean;

        public constructor() {
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
            if (this.firstStep === undefined) { this.firstStep = false; }
            if (this.lastStep === undefined) { this.lastStep = false; }
            if (this.nextStepEnabled === undefined) { this.nextStepEnabled = false; }
            this.propertyChangeSupport = new PropertyChangeSupport(this);
        }

        /**
         * Adds the property change <code>listener</code> in parameter to this home.
         * @param {PropertyChangeListener} listener
         * @private
         */
        addPropertyChangeListener(listener: PropertyChangeListener) {
            this.propertyChangeSupport.addPropertyChangeListener(listener);
        }

        /**
         * Removes the property change <code>listener</code> in parameter from this home.
         * @param {PropertyChangeListener} listener
         * @private
         */
        removePropertyChangeListener(listener: PropertyChangeListener) {
            this.propertyChangeSupport.removePropertyChangeListener(listener);
        }

        public enter() {
        }

        public exit() {
        }

        public abstract getView(): View;

        public getIcon(): string {
            return null;
        }

        public goBackToPreviousStep() {
        }

        public goToNextStep() {
        }

        public isFirstStep(): boolean {
            return this.firstStep;
        }

        public setFirstStep(firstStep: boolean) {
            if (firstStep !== this.firstStep){
                this.firstStep = firstStep;
                this.propertyChangeSupport.firePropertyChange(/* name */"FIRST_STEP", !firstStep, firstStep);
            }
        }

        public isLastStep(): boolean {
            return this.lastStep;
        }

        public setLastStep(lastStep: boolean) {
            if (lastStep !== this.lastStep){
                this.lastStep = lastStep;
                this.propertyChangeSupport.firePropertyChange(/* name */"LAST_STEP", !lastStep, lastStep);
            }
        }

        public isNextStepEnabled(): boolean {
            return this.nextStepEnabled;
        }

        public setNextStepEnabled(nextStepEnabled: boolean) {
            if (nextStepEnabled !== this.nextStepEnabled){
                this.nextStepEnabled = nextStepEnabled;
                this.propertyChangeSupport.firePropertyChange(/* name */"NEXT_STEP_ENABLED", !nextStepEnabled, nextStepEnabled);
            }
        }
    }
    WizardControllerStepState["__class"] = "com.eteks.sweethome3d.viewcontroller.WizardController.WizardControllerStepState";


    export class WizardController$0 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            switch((/* valueOf */ev.getPropertyName())) {
            case "FIRST_STEP":
                this.__parent.setBackStepEnabled(!this.__parent.stepState.isFirstStep());
                break;
            case "LAST_STEP":
                this.__parent.setLastStep(this.__parent.stepState.isLastStep());
                break;
            case "NEXT_STEP_ENABLED":
                this.__parent.setNextStepEnabled(this.__parent.stepState.isNextStepEnabled());
                break;
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }

}


