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
 * Wizard controller for background image in plan.
 * @author Emmanuel Puybaret
 */
class BackgroundImageWizardController extends WizardController<BackgroundImageWizardController.Property,
        BackgroundImageWizardController.BackgroundImageWizardStepState> {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly contentManager: ContentManager | null;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport;

    private readonly imageChoiceStepState: BackgroundImageWizardController.BackgroundImageWizardStepState;

    private readonly imageScaleStepState: BackgroundImageWizardController.BackgroundImageWizardStepState;

    private readonly imageOriginStepState: BackgroundImageWizardController.BackgroundImageWizardStepState;

    private stepsView: View | null = null;

    private step: BackgroundImageWizardController.Step | null = null;

    private referenceBackgroundImage: BackgroundImage | null = null;

    private image: Content | null = null;

    private scaleDistance: number | null = null;

    private scaleDistanceXStart = 0;

    private scaleDistanceYStart = 0;

    private scaleDistanceXEnd = 0;

    private scaleDistanceYEnd = 0;

    private xOrigin = 0;

    private yOrigin = 0;

    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null,
                       undoSupport: javax.swing.undo.UndoableEditSupport) {
        super(preferences, viewFactory);
        this.home = home;
        this.contentManager = contentManager;
        this.undoSupport = undoSupport;
        this.setTitle(preferences.getLocalizedString(BackgroundImageWizardController, "wizard.title"));
        this.setResizable(true);
        // Initialize states
        this.imageChoiceStepState = new BackgroundImageWizardController.ImageChoiceStepState(this);
        this.imageScaleStepState = new BackgroundImageWizardController.ImageScaleStepState(this);
        this.imageOriginStepState = new BackgroundImageWizardController.ImageOriginStepState(this);
        this.setStepState(this.imageChoiceStepState);
        // Search the background image used as a reference to initialize the edited one
        const selectedLevel = this.home.getSelectedLevel();
        if (selectedLevel != null) {
            const levels = this.home.getLevels();
            const levelIndex = levels.indexOf(selectedLevel);
            for (let i = levelIndex - 1; i >= 0 && this.referenceBackgroundImage == null; i--) {
                this.referenceBackgroundImage = levels[i].getBackgroundImage();
            }
            // If no background image exists on previous level, search in upper levels
            for (let i = levelIndex + 1; i < levels.length && this.referenceBackgroundImage == null; i++) {
                this.referenceBackgroundImage = levels[i].getBackgroundImage();
            }
        }
    }

    /** Changes background image in model and posts an undoable operation. */
    public finish(): void {
        const selectedLevel = this.home.getSelectedLevel();
        const oldImage = selectedLevel != null ? selectedLevel.getBackgroundImage() : this.home.getBackgroundImage();
        const scaleDistancePoints = this.getScaleDistancePoints();
        // Java unboxes the Float scale distance (defect 305)
        const scaleDistance = this.getScaleDistance();
        if (scaleDistance == null) {
            throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because the return value of "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.getScaleDistance()" is null');
        }
        const image = new BackgroundImage(this.getImage(), scaleDistance, scaleDistancePoints[0][0], scaleDistancePoints[0][1],
            scaleDistancePoints[1][0], scaleDistancePoints[1][1], this.getXOrigin(), this.getYOrigin());
        if (selectedLevel != null) {
            selectedLevel.setBackgroundImage(image);
        } else {
            this.home.setBackgroundImage(image);
        }
        const modification = oldImage == null;
        this.undoSupport.postEdit(new BackgroundImageWizardController.BackgroundImageUndoableEdit(this.home, this.preferences,
            selectedLevel, oldImage, image, modification));
    }

    /** Returns the content manager of this controller. */
    public getContentManager(): ContentManager | null {
        return this.contentManager;
    }

    /** Returns the image choice step state (<code>protected</code> in Java, as the two getters below). */
    public getImageChoiceStepState(): BackgroundImageWizardController.BackgroundImageWizardStepState {
        return this.imageChoiceStepState;
    }

    /** Returns the image origin step state. */
    public getImageOriginStepState(): BackgroundImageWizardController.BackgroundImageWizardStepState {
        return this.imageOriginStepState;
    }

    /** Returns the image scale step state. */
    public getImageScaleStepState(): BackgroundImageWizardController.BackgroundImageWizardStepState {
        return this.imageScaleStepState;
    }

    /** Returns the unique wizard view used for all steps (<code>protected</code> in Java: the step states call it). */
    public getStepsView(): View {
        // Create view lazily only once it's needed
        if (this.stepsView == null) {
            const selectedLevel = this.home.getSelectedLevel();
            const image = selectedLevel != null ? selectedLevel.getBackgroundImage() : this.home.getBackgroundImage();
            this.stepsView = this.viewFactory.createBackgroundImageWizardStepsView(image, this.preferences, this);
        }
        return this.stepsView;
    }

    /** Switch in the wizard view to the given <code>step</code> (<code>protected</code> in Java: the step states call it). */
    public setStep(step: BackgroundImageWizardController.Step): void {
        if (step !== this.step) {
            const oldStep = this.step;
            this.step = step;
            this.propertyChangeSupport.firePropertyChange("STEP", oldStep, step);
        }
    }

    /** Returns the current step in wizard view. */
    public getStep(): BackgroundImageWizardController.Step | null {
        return this.step;
    }

    /** Returns the background image of another level that can be used to initialize the scale values of the edited image. */
    public getReferenceBackgroundImage(): BackgroundImage | null {
        return this.referenceBackgroundImage;
    }

    /** Sets the image content of the background image. */
    public setImage(image: Content | null): void {
        if (image !== this.image) {
            const oldImage = this.image;
            this.image = image;
            this.propertyChangeSupport.firePropertyChange("IMAGE", oldImage, image);
        }
    }

    /** Returns the image content of the background image. */
    public getImage(): Content | null {
        return this.image;
    }

    /** Sets the scale distance of the background image; a Java <code>Float</code> (defect 303). */
    public setScaleDistance(scaleDistance: number | null): void {
        if (scaleDistance != null) {
            scaleDistance = Math.fround(scaleDistance);
        }
        // Java compares two Float objects by reference: Object.is tells 0 from -0 as Float.equals does (defect 304)
        if (!Object.is(scaleDistance, this.scaleDistance)) {
            const oldScaleDistance = this.scaleDistance;
            this.scaleDistance = scaleDistance;
            this.propertyChangeSupport.firePropertyChange("SCALE_DISTANCE", oldScaleDistance, scaleDistance);
        }
    }

    /** Returns the scale distance of the background image. */
    public getScaleDistance(): number | null {
        return this.scaleDistance;
    }

    /** Sets the coordinates of the scale distance points of the background image; Java <code>float</code>s (defect 303). */
    public setScaleDistancePoints(scaleDistanceXStart: number, scaleDistanceYStart: number, scaleDistanceXEnd: number,
                                  scaleDistanceYEnd: number): void {
        scaleDistanceXStart = Math.fround(scaleDistanceXStart);
        scaleDistanceYStart = Math.fround(scaleDistanceYStart);
        scaleDistanceXEnd = Math.fround(scaleDistanceXEnd);
        scaleDistanceYEnd = Math.fround(scaleDistanceYEnd);
        if (scaleDistanceXStart !== this.scaleDistanceXStart || scaleDistanceYStart !== this.scaleDistanceYStart
            || scaleDistanceXEnd !== this.scaleDistanceXEnd || scaleDistanceYEnd !== this.scaleDistanceYEnd) {
            const oldDistancePoints = [[this.scaleDistanceXStart, this.scaleDistanceYStart], [this.scaleDistanceXEnd, this.scaleDistanceYEnd]];
            this.scaleDistanceXStart = scaleDistanceXStart;
            this.scaleDistanceYStart = scaleDistanceYStart;
            this.scaleDistanceXEnd = scaleDistanceXEnd;
            this.scaleDistanceYEnd = scaleDistanceYEnd;
            this.propertyChangeSupport.firePropertyChange("SCALE_DISTANCE_POINTS", oldDistancePoints,
                [[scaleDistanceXStart, scaleDistanceYStart], [scaleDistanceXEnd, scaleDistanceYEnd]]);
        }
    }

    /** Returns the coordinates of the scale distance points of the background image. */
    public getScaleDistancePoints(): number[][] {
        return [[this.scaleDistanceXStart, this.scaleDistanceYStart], [this.scaleDistanceXEnd, this.scaleDistanceYEnd]];
    }

    /** Sets the origin of the background image; Java <code>float</code>s (defect 303). */
    public setOrigin(xOrigin: number, yOrigin: number): void {
        xOrigin = Math.fround(xOrigin);
        yOrigin = Math.fround(yOrigin);
        if (xOrigin !== this.xOrigin) {
            const oldXOrigin = this.xOrigin;
            this.xOrigin = xOrigin;
            this.propertyChangeSupport.firePropertyChange("X_ORIGIN", oldXOrigin, xOrigin);
        }
        if (yOrigin !== this.yOrigin) {
            const oldYOrigin = this.yOrigin;
            this.yOrigin = yOrigin;
            this.propertyChangeSupport.firePropertyChange("Y_ORIGIN", oldYOrigin, yOrigin);
        }
    }

    /** Returns the abscissa of the origin of the background image. */
    public getXOrigin(): number {
        return this.xOrigin;
    }

    /** Returns the ordinate of the origin of the background image. */
    public getYOrigin(): number {
        return this.yOrigin;
    }
}

namespace BackgroundImageWizardController {
    /** The properties that may be edited by the view associated to this controller (Java's <code>Property</code> enum). */
    export type Property = "STEP" | "IMAGE" | "SCALE_DISTANCE" | "SCALE_DISTANCE_POINTS" | "X_ORIGIN" | "Y_ORIGIN";

    export enum Step {
        CHOICE, SCALE, ORIGIN
    }

    /** Undoable edit for background image. This class isn't anonymous to avoid being bound to controller and its view. */
    export class BackgroundImageUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.BackgroundImageUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly level: Level | null;

        private readonly oldImage: BackgroundImage | null;

        private readonly image: BackgroundImage;

        public constructor(home: Home, preferences: UserPreferences, level: Level | null, oldImage: BackgroundImage | null,
                           image: BackgroundImage, modification: boolean) {
            super(preferences, BackgroundImageWizardController, modification ? "undoImportBackgroundImageName" : "undoModifyBackgroundImageName");
            this.home = home;
            this.level = level;
            this.oldImage = oldImage;
            this.image = image;
        }

        public undo(): void {
            super.undo();
            this.home.setSelectedLevel(this.level);
            if (this.level != null) {
                this.level.setBackgroundImage(this.oldImage);
            } else {
                this.home.setBackgroundImage(this.oldImage);
            }
        }

        public redo(): void {
            super.redo();
            this.home.setSelectedLevel(this.level);
            if (this.level != null) {
                this.level.setBackgroundImage(this.image);
            } else {
                this.home.setBackgroundImage(this.image);
            }
        }
    }

    /**
     * Step state superclass. All step state share the same step view, that will display a different component depending on their
     * class name. <code>__parent</code> is the enclosing controller, Java's <code>BackgroundImageWizardController.this</code>.
     */
    export abstract class BackgroundImageWizardStepState extends WizardController.WizardControllerStepState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.BackgroundImageWizardStepState";

        protected readonly __parent: BackgroundImageWizardController;

        private readonly icon: string = "resources/backgroundImageWizard.png";

        public constructor(__parent: BackgroundImageWizardController) {
            super();
            this.__parent = __parent;
        }

        public abstract getStep(): BackgroundImageWizardController.Step;

        public enter(): void {
            this.__parent.setStep(this.getStep());
        }

        public getView(): View {
            return this.__parent.getStepsView();
        }

        public getIcon(): string {
            return this.icon;
        }
    }

    /** Image choice step state (first step). */
    export class ImageChoiceStepState extends BackgroundImageWizardController.BackgroundImageWizardStepState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.ImageChoiceStepState";

        public constructor(__parent: BackgroundImageWizardController) {
            super(__parent);
            __parent.addPropertyChangeListener("IMAGE", (ev: PropertyChangeEvent) => {
                this.setNextStepEnabled(this.__parent.getImage() != null);
            });
        }

        public enter(): void {
            super.enter();
            this.setFirstStep(true);
            this.setNextStepEnabled(this.__parent.getImage() != null);
        }

        public getStep(): BackgroundImageWizardController.Step {
            return BackgroundImageWizardController.Step.CHOICE;
        }

        public goToNextStep(): void {
            this.__parent.setStepState(this.__parent.getImageScaleStepState());
        }
    }

    /** Image scale step state (second step). */
    export class ImageScaleStepState extends BackgroundImageWizardController.BackgroundImageWizardStepState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.ImageScaleStepState";

        public constructor(__parent: BackgroundImageWizardController) {
            super(__parent);
            __parent.addPropertyChangeListener("SCALE_DISTANCE", (ev: PropertyChangeEvent) => {
                this.setNextStepEnabled(this.__parent.getScaleDistance() != null);
            });
        }

        public enter(): void {
            super.enter();
            this.setNextStepEnabled(this.__parent.getScaleDistance() != null);
        }

        public getStep(): BackgroundImageWizardController.Step {
            return BackgroundImageWizardController.Step.SCALE;
        }

        public goBackToPreviousStep(): void {
            this.__parent.setStepState(this.__parent.getImageChoiceStepState());
        }

        public goToNextStep(): void {
            this.__parent.setStepState(this.__parent.getImageOriginStepState());
        }
    }

    /** Image origin step state (last step). */
    export class ImageOriginStepState extends BackgroundImageWizardController.BackgroundImageWizardStepState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.ImageOriginStepState";

        public enter(): void {
            super.enter();
            this.setLastStep(true);
            this.setNextStepEnabled(true);
        }

        public getStep(): BackgroundImageWizardController.Step {
            return BackgroundImageWizardController.Step.ORIGIN;
        }

        public goBackToPreviousStep(): void {
            this.__parent.setStepState(this.__parent.getImageScaleStepState());
        }
    }
}
