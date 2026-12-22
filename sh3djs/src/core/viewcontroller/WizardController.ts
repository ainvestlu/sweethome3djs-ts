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
 * <br>The type parameter <code>P</code> names the properties a subclass adds to <code>Property</code>: each Java subclass has its own
 * <code>Property</code> enum and its own listener methods, which upstream's adapter erases (their calls reach these ones).
 * <code>S</code> is the class of the subclass's step states, which Java's subclasses give by overriding <code>getStepState()</code>
 * with a cast.
 * @author Emmanuel Puybaret
 */
abstract class WizardController<P extends string = never,
        S extends WizardController.WizardControllerStepState = WizardController.WizardControllerStepState> implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.WizardController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    /** The preferences of this wizard, which the subclasses read too (Java gives each class its own field, of the same value). */
    protected readonly preferences: UserPreferences;

    /** The view factory of this wizard, which the subclasses read too (Java gives each class its own field, of the same value). */
    protected readonly viewFactory: ViewFactory;

    /** The support of the properties of this controller and of its subclasses (Java gives each class its own, with distinct names). */
    protected readonly propertyChangeSupport: PropertyChangeSupport;

    private readonly stepStatePropertyChangeListener: (ev: PropertyChangeEvent) => void;

    private wizardView: DialogView | null = null;

    private stepState: S | null = null;

    private backStepEnabled = false;

    private nextStepEnabled = false;

    private lastStep = false;

    private stepView: View | null = null;

    private stepIcon: string | null = null;

    private title: string | null = null;

    private resizable = false;

    /** The tasks to run once the wizard's view is closed (no Java counterpart, see {@link #afterViewClosed}). */
    private closedTasks: (() => void)[] = [];

    public constructor(preferences: UserPreferences, viewFactory: ViewFactory) {
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        // Create a listener used to track changes in current step state
        this.stepStatePropertyChangeListener = (ev: PropertyChangeEvent) => {
            switch (ev.getPropertyName()) {
                case "FIRST_STEP":
                    this.setBackStepEnabled(!this.getStepStateOrThrow("isFirstStep", "this.this$0.stepState").isFirstStep());
                    break;
                case "LAST_STEP":
                    this.setLastStep(this.getStepStateOrThrow("isLastStep", "this.this$0.stepState").isLastStep());
                    break;
                case "NEXT_STEP_ENABLED":
                    this.setNextStepEnabled(this.getStepStateOrThrow("isNextStepEnabled", "this.this$0.stepState").isNextStepEnabled());
                    break;
            }
        };
        this.propertyChangeSupport = new PropertyChangeSupport(this);
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        // Create view lazily only once it's needed
        if (this.wizardView == null) {
            this.wizardView = this.viewFactory.createWizardView(this.preferences, this);
        }
        return this.wizardView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /**
     * Queues <code>task</code> to run when the view is closed. No Java counterpart: Java's <code>displayView</code> blocks until
     * the wizard is closed, so the code after it runs then; in the browser <code>displayView</code> returns at once and the view
     * calls {@link #viewClosed()} when its dialog closes.
     */
    public afterViewClosed(task: () => void): void {
        this.closedTasks.push(task);
    }

    /**
     * Runs the queued tasks once, in order, then forgets them (called by the view when its dialog is closed). A task that throws
     * does not keep the next ones from running (the steps view's release comes after the catalogue's selection): the first error is
     * thrown once every task has run.
     */
    public viewClosed(): void {
        const tasks = this.closedTasks;
        this.closedTasks = [];
        let failed = false;
        let firstError: unknown = null;
        for (const task of tasks) {
            try {
                task();
            } catch (ex) {
                if (!failed) {
                    failed = true;
                    firstError = ex;
                }
            }
        }
        if (failed) {
            throw firstError;
        }
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: WizardController.Property | P, listener: PropertyChangeListener | ((ev: PropertyChangeEvent) => void)): void {
        // property.name(): the <code>Property</code> enum of this wizard's own class (each Java class has its own overload, defect 324)
        Objects.requireTarget(property, Objects.getClassName(this) + "$Property.name()", "property");
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: WizardController.Property | P, listener: PropertyChangeListener | ((ev: PropertyChangeEvent) => void)): void {
        // property.name(): the <code>Property</code> enum of this wizard's own class (each Java class has its own overload, defect 324)
        Objects.requireTarget(property, Objects.getClassName(this) + "$Property.name()", "property");
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /** Sets whether back step is enabled or not. */
    private setBackStepEnabled(backStepEnabled: boolean): void {
        if (backStepEnabled !== this.backStepEnabled) {
            this.backStepEnabled = backStepEnabled;
            this.propertyChangeSupport.firePropertyChange("BACK_STEP_ENABLED", !backStepEnabled, backStepEnabled);
        }
    }

    /** Returns whether back step is enabled or not. */
    public isBackStepEnabled(): boolean {
        return this.backStepEnabled;
    }

    /** Sets whether next step is enabled or not. */
    private setNextStepEnabled(nextStepEnabled: boolean): void {
        if (nextStepEnabled !== this.nextStepEnabled) {
            this.nextStepEnabled = nextStepEnabled;
            this.propertyChangeSupport.firePropertyChange("NEXT_STEP_ENABLED", !nextStepEnabled, nextStepEnabled);
        }
    }

    /** Returns whether next step is enabled or not. */
    public isNextStepEnabled(): boolean {
        return this.nextStepEnabled;
    }

    /** Sets whether this is the last step or not. */
    private setLastStep(lastStep: boolean): void {
        if (lastStep !== this.lastStep) {
            this.lastStep = lastStep;
            this.propertyChangeSupport.firePropertyChange("LAST_STEP", !lastStep, lastStep);
        }
    }

    /** Returns whether this is the last step or not. */
    public isLastStep(): boolean {
        return this.lastStep;
    }

    /** Sets the step view. */
    private setStepView(stepView: View | null): void {
        if (stepView !== this.stepView) {
            const oldStepView = this.stepView;
            this.stepView = stepView;
            this.propertyChangeSupport.firePropertyChange("STEP_VIEW", oldStepView, stepView);
        }
    }

    /** Returns the current step view. */
    public getStepView(): View | null {
        return this.stepView;
    }

    /** Sets the step icon. */
    private setStepIcon(stepIcon: string | null): void {
        if (stepIcon !== this.stepIcon) {
            const oldStepIcon = this.stepIcon;
            this.stepIcon = stepIcon;
            this.propertyChangeSupport.firePropertyChange("STEP_ICON", oldStepIcon, stepIcon);
        }
    }

    /** Returns the current step icon. */
    public getStepIcon(): string | null {
        return this.stepIcon;
    }

    /** Sets the wizard title. */
    public setTitle(title: string | null): void {
        if (title !== this.title) {
            const oldTitle = this.title;
            this.title = title;
            this.propertyChangeSupport.firePropertyChange("TITLE", oldTitle, title);
        }
    }

    /** Returns the wizard title. */
    public getTitle(): string | null {
        return this.title;
    }

    /** Sets whether the wizard is resizable or not. */
    public setResizable(resizable: boolean): void {
        if (resizable !== this.resizable) {
            this.resizable = resizable;
            this.propertyChangeSupport.firePropertyChange("RESIZABLE", !resizable, resizable);
        }
    }

    /** Returns whether the wizard is resizable or not. */
    public isResizable(): boolean {
        return this.resizable;
    }

    /**
     * Changes current state of controller. It is <code>protected</code> in Java, where the step states nested in the subclasses call
     * it.
     */
    public setStepState(stepState: S): void {
        if (this.stepState != null) {
            this.stepState.exit();
            this.stepState.removePropertyChangeListener(this.stepStatePropertyChangeListener);
        }
        this.stepState = stepState;
        this.setBackStepEnabled(!stepState.isFirstStep());
        this.setNextStepEnabled(stepState.isNextStepEnabled());
        this.setStepView(stepState.getView());
        this.setStepIcon(stepState.getIcon());
        this.setLastStep(stepState.isLastStep());
        stepState.addPropertyChangeListener(this.stepStatePropertyChangeListener);
        stepState.enter();
    }

    /** Returns the current step state, null before the first one is set (<code>protected</code> in Java). */
    public getStepState(): S | null {
        return this.stepState;
    }

    /**
     * Returns the current step state, for Java's <code>stepState.&lt;method&gt;()</code>: with none, Java's NullPointerException, whose
     * message names the method invoked and the field read (<code>this.this$0.stepState</code> from the nested listener; defect 312).
     */
    private getStepStateOrThrow(method: string, field: string): S {
        const stepState = this.stepState;
        if (stepState == null) {
            throw new TypeError(`Cannot invoke "com.eteks.sweethome3d.viewcontroller.WizardController$WizardControllerStepState.${method}()" because "${field}" is null`);
        }
        return stepState;
    }

    /** Requires to the current step to jump to next step. */
    public goToNextStep(): void {
        this.getStepStateOrThrow("goToNextStep", "this.stepState").goToNextStep();
    }

    /** Requires to the current step to go back to previous step. */
    public goBackToPreviousStep(): void {
        this.getStepStateOrThrow("goBackToPreviousStep", "this.stepState").goBackToPreviousStep();
    }

    /** Requires the wizard to finish. */
    public abstract finish(): void;
}

namespace WizardController {
    /** The properties that may be edited by the view associated to this controller (Java's <code>Property</code> enum). */
    export type Property = "BACK_STEP_ENABLED" | "NEXT_STEP_ENABLED" | "LAST_STEP" | "STEP_VIEW" | "STEP_ICON" | "TITLE" | "RESIZABLE";

    /** State of a step in wizard (<code>protected static abstract</code> in Java). */
    export abstract class WizardControllerStepState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.WizardController.WizardControllerStepState";

        private readonly propertyChangeSupport: PropertyChangeSupport;

        private firstStep = false;

        private lastStep = false;

        private nextStepEnabled = false;

        public constructor() {
            this.propertyChangeSupport = new PropertyChangeSupport(this);
        }

        /** Adds the property change <code>listener</code> in parameter to this step (private in Java: the controller's own use). */
        public addPropertyChangeListener(listener: PropertyChangeListener | ((ev: PropertyChangeEvent) => void)): void {
            this.propertyChangeSupport.addPropertyChangeListener(listener);
        }

        /** Removes the property change <code>listener</code> in parameter from this step (private in Java: the controller's own use). */
        public removePropertyChangeListener(listener: PropertyChangeListener | ((ev: PropertyChangeEvent) => void)): void {
            this.propertyChangeSupport.removePropertyChangeListener(listener);
        }

        public enter(): void {
        }

        public exit(): void {
        }

        public abstract getView(): View;

        public getIcon(): string | null {
            return null;
        }

        public goBackToPreviousStep(): void {
        }

        public goToNextStep(): void {
        }

        public isFirstStep(): boolean {
            return this.firstStep;
        }

        public setFirstStep(firstStep: boolean): void {
            if (firstStep !== this.firstStep) {
                this.firstStep = firstStep;
                this.propertyChangeSupport.firePropertyChange("FIRST_STEP", !firstStep, firstStep);
            }
        }

        public isLastStep(): boolean {
            return this.lastStep;
        }

        public setLastStep(lastStep: boolean): void {
            if (lastStep !== this.lastStep) {
                this.lastStep = lastStep;
                this.propertyChangeSupport.firePropertyChange("LAST_STEP", !lastStep, lastStep);
            }
        }

        public isNextStepEnabled(): boolean {
            return this.nextStepEnabled;
        }

        public setNextStepEnabled(nextStepEnabled: boolean): void {
            if (nextStepEnabled !== this.nextStepEnabled) {
                this.nextStepEnabled = nextStepEnabled;
                this.propertyChangeSupport.firePropertyChange("NEXT_STEP_ENABLED", !nextStepEnabled, nextStepEnabled);
            }
        }
    }
}
