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
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 * @extends WizardController
 */
class BackgroundImageWizardController extends WizardController implements Controller {
    /*private*/ home: Home;

    /*private*/ __com_eteks_sweethome3d_viewcontroller_BackgroundImageWizardController_preferences: any;

    /*private*/ __com_eteks_sweethome3d_viewcontroller_BackgroundImageWizardController_viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ imageChoiceStepState: BackgroundImageWizardController.BackgroundImageWizardStepState;

    /*private*/ imageScaleStepState: BackgroundImageWizardController.BackgroundImageWizardStepState;

    /*private*/ imageOriginStepState: BackgroundImageWizardController.BackgroundImageWizardStepState;

    /*private*/ stepsView: View = null;

    /*private*/ step: BackgroundImageWizardController.Step = null;

    /*private*/ referenceBackgroundImage: BackgroundImage = null;

    /*private*/ image: Content = null;

    /*private*/ scaleDistance: number = null;

    /*private*/ scaleDistanceXStart: number = 0;

    /*private*/ scaleDistanceYStart: number = 0;

    /*private*/ scaleDistanceXEnd: number = 0;

    /*private*/ scaleDistanceYEnd: number = 0;

    /*private*/ xOrigin: number = 0;

    /*private*/ yOrigin: number = 0;

    public constructor(home: Home, preferences: any, viewFactory: ViewFactory, contentManager: ContentManager, undoSupport: javax.swing.undo.UndoableEditSupport) {
        super(preferences, viewFactory);
        this.home = home;
        this.__com_eteks_sweethome3d_viewcontroller_BackgroundImageWizardController_preferences = preferences;
        this.__com_eteks_sweethome3d_viewcontroller_BackgroundImageWizardController_viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.undoSupport = undoSupport;
        /* Use propertyChangeSupport defined in super class */;
        this.setTitle(preferences.getLocalizedString(BackgroundImageWizardController, "wizard.title"));
        this.setResizable(true);
        this.imageChoiceStepState = new BackgroundImageWizardController.ImageChoiceStepState(this);
        this.imageScaleStepState = new BackgroundImageWizardController.ImageScaleStepState(this);
        this.imageOriginStepState = new BackgroundImageWizardController.ImageOriginStepState(this);
        this.setStepState(this.imageChoiceStepState);
        const selectedLevel: Level = this.home.getSelectedLevel();
        if (selectedLevel != null){
            const levels: Array<Level> = this.home.getLevels();
            const levelIndex: number = levels.indexOf(selectedLevel);
            for(let i: number = levelIndex - 1; i >= 0 && this.referenceBackgroundImage == null; i--) {{
                this.referenceBackgroundImage = /* get */levels[i].getBackgroundImage();
            };}
            for(let i: number = levelIndex + 1; i < /* size */(<number>levels.length) && this.referenceBackgroundImage == null; i++) {{
                this.referenceBackgroundImage = /* get */levels[i].getBackgroundImage();
            };}
        }
    }

    /**
     * Changes background image in model and posts an undoable operation.
     */
    public finish() {
        const selectedLevel: Level = this.home.getSelectedLevel();
        const oldImage: BackgroundImage = selectedLevel != null ? selectedLevel.getBackgroundImage() : this.home.getBackgroundImage();
        const scaleDistancePoints: number[][] = this.getScaleDistancePoints();
        const scaleDistance: number = this.getScaleDistance();
        if (scaleDistance == null) {
            throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because the return value of "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.getScaleDistance()" is null');
        }
        const image: BackgroundImage = new BackgroundImage(this.getImage(), scaleDistance, scaleDistancePoints[0][0], scaleDistancePoints[0][1], scaleDistancePoints[1][0], scaleDistancePoints[1][1], this.getXOrigin(), this.getYOrigin());
        if (selectedLevel != null){
            selectedLevel.setBackgroundImage(image);
        } else {
            this.home.setBackgroundImage(image);
        }
        const modification: boolean = oldImage == null;
        this.undoSupport.postEdit(new BackgroundImageWizardController.BackgroundImageUndoableEdit(this.home, this.__com_eteks_sweethome3d_viewcontroller_BackgroundImageWizardController_preferences, selectedLevel, oldImage, image, modification));
    }

    /**
     * Returns the content manager of this controller.
     * @return {Object}
     */
    public getContentManager(): ContentManager {
        return this.contentManager;
    }

    /**
     * Returns the current step state.
     * @return {BackgroundImageWizardController.BackgroundImageWizardStepState}
     */
    getStepState(): BackgroundImageWizardController.BackgroundImageWizardStepState {
        return <BackgroundImageWizardController.BackgroundImageWizardStepState>super.getStepState();
    }

    /**
     * Returns the image choice step state.
     * @return {BackgroundImageWizardController.BackgroundImageWizardStepState}
     */
    getImageChoiceStepState(): BackgroundImageWizardController.BackgroundImageWizardStepState {
        return this.imageChoiceStepState;
    }

    /**
     * Returns the image origin step state.
     * @return {BackgroundImageWizardController.BackgroundImageWizardStepState}
     */
    getImageOriginStepState(): BackgroundImageWizardController.BackgroundImageWizardStepState {
        return this.imageOriginStepState;
    }

    /**
     * Returns the image scale step state.
     * @return {BackgroundImageWizardController.BackgroundImageWizardStepState}
     */
    getImageScaleStepState(): BackgroundImageWizardController.BackgroundImageWizardStepState {
        return this.imageScaleStepState;
    }

    /**
     * Returns the unique wizard view used for all steps.
     * @return {Object}
     */
    getStepsView(): View {
        if (this.stepsView == null){
            const image: BackgroundImage = this.home.getSelectedLevel() != null ? this.home.getSelectedLevel().getBackgroundImage() : this.home.getBackgroundImage();
            this.stepsView = this.__com_eteks_sweethome3d_viewcontroller_BackgroundImageWizardController_viewFactory.createBackgroundImageWizardStepsView(image, this.__com_eteks_sweethome3d_viewcontroller_BackgroundImageWizardController_preferences, this);
        }
        return this.stepsView;
    }

    /**
     * Switch in the wizard view to the given <code>step</code>.
     * @param {BackgroundImageWizardController.Step} step
     */
    setStep(step: BackgroundImageWizardController.Step) {
        if (step !== this.step){
            const oldStep: BackgroundImageWizardController.Step = this.step;
            this.step = step;
            this.propertyChangeSupport.firePropertyChange(/* name */"STEP", oldStep, step);
        }
    }

    /**
     * Returns the current step in wizard view.
     * @return {BackgroundImageWizardController.Step}
     */
    public getStep(): BackgroundImageWizardController.Step {
        return this.step;
    }

    /**
     * Returns the background image of another level that can be used to initialize
     * the scale values of the edited image.
     * @return {BackgroundImage}
     */
    public getReferenceBackgroundImage(): BackgroundImage {
        return this.referenceBackgroundImage;
    }

    /**
     * Sets the image content of the background image.
     * @param {Object} image
     */
    public setImage(image: Content) {
        if (image !== this.image){
            const oldImage: Content = this.image;
            this.image = image;
            this.propertyChangeSupport.firePropertyChange(/* name */"IMAGE", oldImage, image);
        }
    }

    /**
     * Returns the image content of the background image.
     * @return {Object}
     */
    public getImage(): Content {
        return this.image;
    }

    /**
     * Sets the scale distance of the background image.
     * @param {number} scaleDistance
     */
    public setScaleDistance(scaleDistance: number) {
        if (scaleDistance != null) {
            scaleDistance = Math.fround(scaleDistance);
        }
        // Java compares two Float objects by reference: Object.is tells 0 from -0 as Float.equals does (defect 304)
        if (!Object.is(scaleDistance, this.scaleDistance)){
            const oldScaleDistance: number = this.scaleDistance;
            this.scaleDistance = scaleDistance;
            this.propertyChangeSupport.firePropertyChange(/* name */"SCALE_DISTANCE", oldScaleDistance, scaleDistance);
        }
    }

    /**
     * Returns the scale distance of the background image.
     * @return {number}
     */
    public getScaleDistance(): number {
        return this.scaleDistance;
    }

    /**
     * Sets the coordinates of the scale distance points of the background image.
     * @param {number} scaleDistanceXStart
     * @param {number} scaleDistanceYStart
     * @param {number} scaleDistanceXEnd
     * @param {number} scaleDistanceYEnd
     */
    public setScaleDistancePoints(scaleDistanceXStart: number, scaleDistanceYStart: number, scaleDistanceXEnd: number, scaleDistanceYEnd: number) {
        scaleDistanceXStart = Math.fround(scaleDistanceXStart);
        scaleDistanceYStart = Math.fround(scaleDistanceYStart);
        scaleDistanceXEnd = Math.fround(scaleDistanceXEnd);
        scaleDistanceYEnd = Math.fround(scaleDistanceYEnd);
        if (scaleDistanceXStart !== this.scaleDistanceXStart || scaleDistanceYStart !== this.scaleDistanceYStart || scaleDistanceXEnd !== this.scaleDistanceXEnd || scaleDistanceYEnd !== this.scaleDistanceYEnd){
            const oldDistancePoints: number[][] = [[this.scaleDistanceXStart, this.scaleDistanceYStart], [this.scaleDistanceXEnd, this.scaleDistanceYEnd]];
            this.scaleDistanceXStart = scaleDistanceXStart;
            this.scaleDistanceYStart = scaleDistanceYStart;
            this.scaleDistanceXEnd = scaleDistanceXEnd;
            this.scaleDistanceYEnd = scaleDistanceYEnd;
            this.propertyChangeSupport.firePropertyChange(/* name */"SCALE_DISTANCE_POINTS", oldDistancePoints, [[scaleDistanceXStart, scaleDistanceYStart], [scaleDistanceXEnd, scaleDistanceYEnd]]);
        }
    }

    /**
     * Returns the coordinates of the scale distance points of the background image.
     * @return {float[][]}
     */
    public getScaleDistancePoints(): number[][] {
        return [[this.scaleDistanceXStart, this.scaleDistanceYStart], [this.scaleDistanceXEnd, this.scaleDistanceYEnd]];
    }

    /**
     * Sets the origin of the background image.
     * @param {number} xOrigin
     * @param {number} yOrigin
     */
    public setOrigin(xOrigin: number, yOrigin: number) {
        xOrigin = Math.fround(xOrigin);
        yOrigin = Math.fround(yOrigin);
        if (xOrigin !== this.xOrigin){
            const oldXOrigin: number = this.xOrigin;
            this.xOrigin = xOrigin;
            this.propertyChangeSupport.firePropertyChange(/* name */"X_ORIGIN", oldXOrigin, xOrigin);
        }
        if (yOrigin !== this.yOrigin){
            const oldYOrigin: number = this.yOrigin;
            this.yOrigin = yOrigin;
            this.propertyChangeSupport.firePropertyChange(/* name */"Y_ORIGIN", oldYOrigin, yOrigin);
        }
    }

    /**
     * Returns the abscissa of the origin of the background image.
     * @return {number}
     */
    public getXOrigin(): number {
        return this.xOrigin;
    }

    /**
     * Returns the ordinate of the origin of the background image.
     * @return {number}
     */
    public getYOrigin(): number {
        return this.yOrigin;
    }
}
BackgroundImageWizardController["__class"] = "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController";
BackgroundImageWizardController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace BackgroundImageWizardController {

    export enum Step {
        CHOICE, SCALE, ORIGIN
    }

    /**
     * Undoable edit for background image. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class BackgroundImageUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        level: Level;

        oldImage: BackgroundImage;

        image: BackgroundImage;

        constructor(home: Home, preferences: any, level: Level, oldImage: BackgroundImage, image: BackgroundImage, modification: boolean) {
            super(preferences, BackgroundImageWizardController, modification ? "undoImportBackgroundImageName" : "undoModifyBackgroundImageName");
            this.home = home;
            this.level = level;
            this.oldImage = oldImage;
            this.image = image;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.home.setSelectedLevel(this.level);
            if (this.level != null){
                this.level.setBackgroundImage(this.oldImage);
            } else {
                this.home.setBackgroundImage(this.oldImage);
            }
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setSelectedLevel(this.level);
            if (this.level != null){
                this.level.setBackgroundImage(this.image);
            } else {
                this.home.setBackgroundImage(this.image);
            }
        }
    }
    BackgroundImageUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.BackgroundImageUndoableEdit";
    BackgroundImageUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Step state superclass. All step state share the same step view,
     * that will display a different component depending on their class name.
     * @extends WizardController.WizardControllerStepState
     * @class
     */
    export abstract class BackgroundImageWizardStepState extends WizardController.WizardControllerStepState {
        public __parent: any;
        icon: string;

        public abstract getStep(): BackgroundImageWizardController.Step;

        /**
         * 
         */
        public enter() {
            this.__parent.setStep(this.getStep());
        }

        /**
         * 
         * @return {Object}
         */
        public getView(): View {
            return this.__parent.getStepsView();
        }

        /**
         * 
         * @return {string}
         */
        public getIcon(): string {
            return this.icon;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            this.icon = /* getResource */"resources/backgroundImageWizard.png";
        }
    }
    BackgroundImageWizardStepState["__class"] = "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.BackgroundImageWizardStepState";


    /**
     * Image choice step state (first step).
     * @class
     * @extends BackgroundImageWizardController.BackgroundImageWizardStepState
     */
    export class ImageChoiceStepState extends BackgroundImageWizardController.BackgroundImageWizardStepState {
        public __parent: any;
        public constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            __parent.addPropertyChangeListener("IMAGE", (evt: PropertyChangeEvent) => {
                this.setNextStepEnabled(this.__parent.getImage() != null);
            });
        }

        /**
         * 
         */
        public enter() {
            super.enter();
            this.setFirstStep(true);
            this.setNextStepEnabled(this.__parent.getImage() != null);
        }

        /**
         * 
         * @return {BackgroundImageWizardController.Step}
         */
        public getStep(): BackgroundImageWizardController.Step {
            return BackgroundImageWizardController.Step.CHOICE;
        }

        /**
         * 
         */
        public goToNextStep() {
            this.__parent.setStepState(this.__parent.getImageScaleStepState());
        }
    }
    ImageChoiceStepState["__class"] = "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.ImageChoiceStepState";


    /**
     * Image scale step state (second step).
     * @class
     * @extends BackgroundImageWizardController.BackgroundImageWizardStepState
     */
    export class ImageScaleStepState extends BackgroundImageWizardController.BackgroundImageWizardStepState {
        public __parent: any;
        public constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            __parent.addPropertyChangeListener("SCALE_DISTANCE", (evt: PropertyChangeEvent) => {
                this.setNextStepEnabled(this.__parent.getScaleDistance() != null);
            });
        }

        /**
         * 
         */
        public enter() {
            super.enter();
            this.setNextStepEnabled(this.__parent.getScaleDistance() != null);
        }

        /**
         * 
         * @return {BackgroundImageWizardController.Step}
         */
        public getStep(): BackgroundImageWizardController.Step {
            return BackgroundImageWizardController.Step.SCALE;
        }

        /**
         * 
         */
        public goBackToPreviousStep() {
            this.__parent.setStepState(this.__parent.getImageChoiceStepState());
        }

        /**
         * 
         */
        public goToNextStep() {
            this.__parent.setStepState(this.__parent.getImageOriginStepState());
        }
    }
    ImageScaleStepState["__class"] = "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.ImageScaleStepState";


    /**
     * Image origin step state (last step).
     * @extends BackgroundImageWizardController.BackgroundImageWizardStepState
     * @class
     */
    export class ImageOriginStepState extends BackgroundImageWizardController.BackgroundImageWizardStepState {
        public __parent: any;
        /**
         * 
         */
        public enter() {
            super.enter();
            this.setLastStep(true);
            this.setNextStepEnabled(true);
        }

        /**
         * 
         * @return {BackgroundImageWizardController.Step}
         */
        public getStep(): BackgroundImageWizardController.Step {
            return BackgroundImageWizardController.Step.ORIGIN;
        }

        /**
         * 
         */
        public goBackToPreviousStep() {
            this.__parent.setStepState(this.__parent.getImageScaleStepState());
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
        }
    }
    ImageOriginStepState["__class"] = "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.ImageOriginStepState";

}


