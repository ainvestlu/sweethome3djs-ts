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
 * Creates the controller of label creation with undo support.
 * @param {Home} home
 * @param {number} x
 * @param {number} y
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 * @author Emmanuel Puybaret
 */
class LabelController implements Controller {
    /*private*/ home: Home;

    /*private*/ x: number;

    /*private*/ y: number;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ labelView: DialogView;

    /*private*/ text: string;

    /*private*/ alignment: TextStyle.Alignment;

    /*private*/ fontName: string;

    /*private*/ fontNameSet: boolean;

    /*private*/ fontSize: number;

    /*private*/ color: number;

    /*private*/ pitch: number;

    /*private*/ pitchEnabled: boolean;

    /*private*/ elevation: number;

    public constructor(home?: any, x?: any, y?: any, preferences?: any, viewFactory?: any, undoSupport?: any) {
        if (((home != null && home instanceof <any>Home) || home === null) && ((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && ((undoSupport != null && undoSupport instanceof <any>javax.swing.undo.UndoableEditSupport) || undoSupport === null)) {
            let __args = arguments;
            if (this.home === undefined) { this.home = null; } 
            if (this.x === undefined) { this.x = null; } 
            if (this.y === undefined) { this.y = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.labelView === undefined) { this.labelView = null; } 
            if (this.text === undefined) { this.text = null; } 
            if (this.alignment === undefined) { this.alignment = null; } 
            if (this.fontName === undefined) { this.fontName = null; } 
            if (this.fontNameSet === undefined) { this.fontNameSet = false; } 
            if (this.fontSize === undefined) { this.fontSize = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.pitch === undefined) { this.pitch = null; } 
            if (this.pitchEnabled === undefined) { this.pitchEnabled = null; } 
            if (this.elevation === undefined) { this.elevation = null; } 
            this.home = home;
            this.x = x;
            this.y = y;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.undoSupport = undoSupport;
            this.propertyChangeSupport = new PropertyChangeSupport(this);
            this.alignment = TextStyle.Alignment.CENTER;
            this.fontName = preferences.getDefaultFontName();
            this.fontNameSet = true;
            this.fontSize = preferences.getDefaultTextStyle(Label).getFontSize();
            this.pitchEnabled = false;
            this.elevation = 0.0;
        } else if (((home != null && home instanceof <any>Home) || home === null) && ((x != null && x instanceof <any>UserPreferences) || x === null) && ((y != null && (y.constructor != null && y.constructor["__interfaces"] != null && y.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || y === null) && ((preferences != null && preferences instanceof <any>javax.swing.undo.UndoableEditSupport) || preferences === null) && viewFactory === undefined && undoSupport === undefined) {
            let __args = arguments;
            let preferences: any = __args[1];
            let viewFactory: any = __args[2];
            let undoSupport: any = __args[3];
            if (this.home === undefined) { this.home = null; } 
            if (this.x === undefined) { this.x = null; } 
            if (this.y === undefined) { this.y = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.labelView === undefined) { this.labelView = null; } 
            if (this.text === undefined) { this.text = null; } 
            if (this.alignment === undefined) { this.alignment = null; } 
            if (this.fontName === undefined) { this.fontName = null; } 
            if (this.fontNameSet === undefined) { this.fontNameSet = false; } 
            if (this.fontSize === undefined) { this.fontSize = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.pitch === undefined) { this.pitch = null; } 
            if (this.pitchEnabled === undefined) { this.pitchEnabled = null; } 
            if (this.elevation === undefined) { this.elevation = null; } 
            this.home = home;
            this.x = null;
            this.y = null;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.undoSupport = undoSupport;
            this.propertyChangeSupport = new PropertyChangeSupport(this);
            this.updateProperties();
        } else throw new Error('invalid overload');
    }

    /**
     * Updates edited properties from selected labels in the home edited by this controller.
     */
    updateProperties() {
        const selectedLabels: Array<Label> = Home.getLabelsSubList(this.home.getSelectedItems());
        if (/* isEmpty */(selectedLabels.length == 0)){
            this.setText(null);
            this.setFontName(null);
            this.fontNameSet = false;
            this.setFontSize(null);
            this.setAlignment(null);
            this.setColor(null);
            this.setPitch(null);
            this.pitchEnabled = false;
            this.setElevation(null);
        } else {
            const firstLabel: Label = /* get */selectedLabels[0];
            let text: string = firstLabel.getText();
            if (text != null){
                for(let i: number = 1; i < /* size */(<number>selectedLabels.length); i++) {{
                    if (!(text === /* get */selectedLabels[i].getText())){
                        text = null;
                        break;
                    }
                };}
            }
            this.setText(text);
            let alignment: TextStyle.Alignment = firstLabel.getStyle() != null ? firstLabel.getStyle().getAlignment() : TextStyle.Alignment.CENTER;
            for(let i: number = 1; i < /* size */(<number>selectedLabels.length); i++) {{
                const label: Label = /* get */selectedLabels[i];
                if (!/* Enum.equals */(<any>(alignment) === <any>(label.getStyle() != null ? label.getStyle().getAlignment() : TextStyle.Alignment.CENTER))){
                    alignment = null;
                    break;
                }
            };}
            this.setAlignment(alignment);
            const fontName: string = firstLabel.getStyle() != null ? firstLabel.getStyle().getFontName() : null;
            let fontNameSet: boolean = true;
            for(let i: number = 1; i < /* size */(<number>selectedLabels.length); i++) {{
                const label: Label = /* get */selectedLabels[i];
                if (!(fontName == null && (label.getStyle() == null || label.getStyle().getFontName() == null) || fontName != null && label.getStyle() != null && (fontName === label.getStyle().getFontName()))){
                    fontNameSet = false;
                    break;
                }
            };}
            this.setFontName(fontName);
            this.fontNameSet = fontNameSet;
            const labelDefaultFontSize: number = this.preferences.getDefaultTextStyle(Label).getFontSize();
            let fontSize: number = firstLabel.getStyle() != null ? firstLabel.getStyle().getFontSize() : labelDefaultFontSize;
            for(let i: number = 1; i < /* size */(<number>selectedLabels.length); i++) {{
                const label: Label = /* get */selectedLabels[i];
                if (!Object.is(fontSize, label.getStyle() != null ? label.getStyle().getFontSize() : labelDefaultFontSize)){ // Float.equals (defect 368)
                    fontSize = null;
                    break;
                }
            };}
            this.setFontSize(fontSize);
            let color: number = firstLabel.getColor();
            if (color != null){
                for(let i: number = 1; i < /* size */(<number>selectedLabels.length); i++) {{
                    if (!(color === /* get */selectedLabels[i].getColor())){
                        color = null;
                        break;
                    }
                };}
            }
            this.setColor(color);
            let pitch: number = firstLabel.getPitch();
            for(let i: number = 1; i < /* size */(<number>selectedLabels.length); i++) {{
                const label: Label = /* get */selectedLabels[i];
                if (!(pitch == null && label.getPitch() == null || pitch != null && Object.is(pitch, label.getPitch()))){ // Float.equals (defect 368)
                    pitch = null;
                    break;
                }
            };}
            this.setPitch(pitch);
            let pitchEnabled: boolean = firstLabel.getPitch() != null;
            for(let i: number = 1; i < /* size */(<number>selectedLabels.length); i++) {{
                if (!(pitchEnabled === (/* get */selectedLabels[i].getPitch() != null))){
                    pitchEnabled = null;
                    break;
                }
            };}
            this.pitchEnabled = pitchEnabled;
            let elevation: number = firstLabel.getElevation();
            for(let i: number = 1; i < /* size */(<number>selectedLabels.length); i++) {{
                if (/* floatValue */elevation !== /* get */selectedLabels[i].getElevation()){
                    elevation = null;
                    break;
                }
            };}
            this.setElevation(elevation);
        }
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.labelView == null){
            this.labelView = this.viewFactory.createLabelView(this.x == null, this.preferences, this);
        }
        return this.labelView;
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
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.LabelController$Property.name()" because "property" is null'); // Java's property.name() (defect 369)
        }
        this.propertyChangeSupport.addPropertyChangeListener(/* name */property, listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public removePropertyChangeListener(property: any, listener: PropertyChangeListener) {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.LabelController$Property.name()" because "property" is null'); // Java's property.name() (defect 369)
        }
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Sets the edited text.
     * @param {string} text
     */
    public setText(text: string) {
        if (text !== this.text){
            const oldText: string = this.text;
            this.text = text;
            this.propertyChangeSupport.firePropertyChange(/* name */"TEXT", oldText, text);
        }
    }

    /**
     * Returns the edited text.
     * @return {string}
     */
    public getText(): string {
        return this.text;
    }

    /**
     * Sets the edited text alignment.
     * @param {TextStyle.Alignment} alignment
     */
    public setAlignment(alignment: TextStyle.Alignment) {
        if (alignment !== this.alignment){
            const oldAlignment: TextStyle.Alignment = this.alignment;
            this.alignment = alignment;
            this.propertyChangeSupport.firePropertyChange(/* name */"ALIGNMENT", oldAlignment, alignment);
        }
    }

    /**
     * Returns the edited text alignment.
     * @return {TextStyle.Alignment}
     */
    public getAlignment(): TextStyle.Alignment {
        return this.alignment;
    }

    /**
     * Sets the edited font name.
     * @param {string} fontName
     */
    public setFontName(fontName: string) {
        if (fontName !== this.fontName){
            const oldFontName: string = this.fontName;
            this.fontName = fontName;
            this.propertyChangeSupport.firePropertyChange(/* name */"FONT_NAME", oldFontName, fontName);
            this.fontNameSet = true;
        }
    }

    /**
     * Returns the edited font name or <code>null</code> for default system font.
     * @return {string}
     */
    public getFontName(): string {
        return this.fontName;
    }

    /**
     * Sets the edited font size.
     * @param {number} fontSize
     */
    public setFontSize(fontSize: number) {
        if (fontSize != null) {
            fontSize = Math.fround(fontSize); // Java's Float holds a float (defect 367)
        }
        if (!Object.is(fontSize, this.fontSize)){
            const oldFontSize: number = this.fontSize;
            this.fontSize = fontSize;
            this.propertyChangeSupport.firePropertyChange(/* name */"FONT_SIZE", oldFontSize, fontSize);
        }
    }

    /**
     * Returns the edited font size.
     * @return {number}
     */
    public getFontSize(): number {
        return this.fontSize;
    }

    /**
     * Returns <code>true</code> if all edited labels use the same font name.
     * @return {boolean}
     */
    public isFontNameSet(): boolean {
        return this.fontNameSet;
    }

    /**
     * Sets the edited color.
     * @param {number} color
     */
    public setColor(color: number) {
        if (color !== this.color){
            const oldColor: number = this.color;
            this.color = color;
            this.propertyChangeSupport.firePropertyChange(/* name */"COLOR", oldColor, color);
        }
    }

    /**
     * Returns the edited color.
     * @return {number}
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Sets the edited pitch.
     * @param {number} pitch
     */
    public setPitch(pitch: number) {
        if (pitch != null) {
            pitch = Math.fround(pitch); // Java's Float holds a float (defect 367)
        }
        if (!Object.is(pitch, this.pitch)){
            const oldPitch: number = this.pitch;
            this.pitch = pitch;
            this.propertyChangeSupport.firePropertyChange(/* name */"PITCH", oldPitch, pitch);
        }
        this.pitchEnabled = pitch != null;
    }

    /**
     * Returns the edited pitch.
     * @return {number}
     */
    public getPitch(): number {
        return this.pitch;
    }

    /**
     * Returns <code>Boolean.TRUE</code> if all edited labels are viewed in 3D,
     * or <code>Boolean.FALSE</code> if no label is viewed in 3D.
     * @return {boolean}
     */
    public isPitchEnabled(): boolean {
        return this.pitchEnabled;
    }

    /**
     * Sets the edited elevation.
     * @param {number} elevation
     */
    public setElevation(elevation: number) {
        if (elevation != null) {
            elevation = Math.fround(elevation); // Java's Float holds a float (defect 367)
        }
        if (!Object.is(elevation, this.elevation)){
            const oldElevation: number = this.elevation;
            this.elevation = elevation;
            this.propertyChangeSupport.firePropertyChange(/* name */"ELEVATION", oldElevation, elevation);
        }
    }

    /**
     * Returns the edited elevation.
     * @return {number}
     */
    public getElevation(): number {
        return this.elevation;
    }

    public createLabel$java_lang_String$float$float(text: string, x: number, y: number): Label {
        const label: Label = new Label(text, x, y);
        this.home.addLabel(label);
        return label;
    }

    /**
     * Returns a new label instance placed at the given coordinates and added to home.
     * @param {string} text
     * @param {number} x
     * @param {number} y
     * @return {Label}
     */
    public createLabel(text?: any, x?: any, y?: any): any {
        if (((typeof text === 'string') || text === null) && ((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null)) {
            return <any>this.createLabel$java_lang_String$float$float(text, x, y);
        } else if (text === undefined && x === undefined && y === undefined) {
            return <any>this.createLabel$();
        } else throw new Error('invalid overload');
    }

    public createLabel$() {
        const text: string = this.getText();
        if (text != null && LabelController.javaTrim(text).length > 0){ // String.trim (defect 370)
            const oldSelection: Array<Selectable> = this.home.getSelectedItems();
            const basePlanLocked: boolean = this.home.isBasePlanLocked();
            const allLevelsSelection: boolean = this.home.isAllLevelsSelection();
            if (this.x == null) {
                throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because "this.x" is null'); // Java unboxes the field (defect 371)
            }
            const label: Label = this.createLabel$java_lang_String$float$float(text, this.x, this.y);
            const alignment: TextStyle.Alignment = this.getAlignment();
            const fontName: string = this.getFontName();
            const fontSize: number = this.getFontSize();
            if (fontName != null || fontSize != null || this.getPitch() != null){
                let style: TextStyle = this.preferences.getDefaultTextStyle(Label);
                if (fontName != null){
                    style = style.deriveStyle(fontName);
                }
                if (fontSize != null){
                    style = style.deriveStyleWithFontSize(fontSize);
                }
                if (alignment != null){
                    style = style.deriveStyleWithAlignment(alignment);
                }
                label.setStyle(style);
            }
            if (this.color != null){
                label.setColor(this.color);
            }
            label.setColor(this.getColor());
            label.setPitch(this.getPitch());
            label.setElevation(LabelController.unboxed(this.getElevation(), 'the return value of "com.eteks.sweethome3d.viewcontroller.LabelController.getElevation()"')); // Java unboxes it (defect 371)
            const newBasePlanLocked: boolean = basePlanLocked && !this.isLabelPartOfBasePlan(label);
            LabelController.doAddAndSelectLabel(this.home, label, false, newBasePlanLocked);
            if (this.undoSupport != null){
                const undoableEdit: javax.swing.undo.UndoableEdit = new LabelController.LabelCreationUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), basePlanLocked, allLevelsSelection, label, newBasePlanLocked);
                this.undoSupport.postEdit(undoableEdit);
            }
            if (text.indexOf('\n') < 0){
                this.preferences.addAutoCompletionString("LabelText", text);
            }
        }
    }

    /**
     * Adds label to home and selects it.
     * @param {Home} home
     * @param {Label} label
     * @param {boolean} addToHome
     * @param {boolean} basePlanLocked
     * @private
     */
    static doAddAndSelectLabel(home: Home, label: Label, addToHome: boolean, basePlanLocked: boolean) {
        if (addToHome){
            home.addLabel(label);
        }
        home.setBasePlanLocked(basePlanLocked);
        home.setSelectedItems(/* asList */[label].slice(0));
        home.setAllLevelsSelection(false);
    }

    /**
     * Deletes label from home.
     * @param {Home} home
     * @param {Label} label
     * @param {boolean} basePlanLocked
     * @private
     */
    static doDeleteLabel(home: Home, label: Label, basePlanLocked: boolean) {
        home.deleteLabel(label);
        home.setBasePlanLocked(basePlanLocked);
    }

    /**
     * Returns <code>text</code> as <code>String.trim</code> trims it: the characters up to U+0020 are removed at both ends, and no other
     * (JavaScript's <code>trim</code> removes the no-break space and the other Unicode spaces and keeps the control characters).
     */
    private static javaTrim(text: string): string {
        return text.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, "");
    }

    /**
     * Returns <code>value</code> as Java unboxes a <code>Float</code>: a null one throws the <code>NullPointerException</code> OpenJDK 21 gives,
     * <code>because</code> being what its message names (the field, the local or the call).
     */
    static unboxed(value: number, because: string): number {
        if (value == null) {
            throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because ' + because + ' is null');
        }
        return value;
    }

    /**
     * Returns <code>true</code>.
     * @param {Label} label
     * @return {boolean}
     */
    isLabelPartOfBasePlan(label: Label): boolean {
        return true;
    }

    /**
     * Controls the modification of selected labels.
     */
    public modifyLabels() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        const selectedLabels: Array<Label> = Home.getLabelsSubList(oldSelection);
        if (!/* isEmpty */(selectedLabels.length == 0)){
            let text: string = this.getText();
            if (text != null && LabelController.javaTrim(text).length === 0){ // String.trim (defect 370)
                text = null;
            }
            const alignment: TextStyle.Alignment = this.getAlignment();
            const fontName: string = this.getFontName();
            const fontNameSet: boolean = this.isFontNameSet();
            const fontSize: number = this.getFontSize();
            const color: number = this.getColor();
            const pitch: number = this.getPitch();
            const pitchEnabled: boolean = this.isPitchEnabled();
            const elevation: number = this.getElevation();
            const modifiedLabels: LabelController.ModifiedLabel[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>selectedLabels.length));
            for(let i: number = 0; i < modifiedLabels.length; i++) {{
                modifiedLabels[i] = new LabelController.ModifiedLabel(/* get */selectedLabels[i]);
            };}
            const defaultStyle: TextStyle = this.preferences.getDefaultTextStyle(Label);
            LabelController.doModifyLabels(modifiedLabels, text, alignment, fontName, fontNameSet, fontSize, defaultStyle, color, pitch, pitchEnabled, elevation);
            if (this.undoSupport != null){
                const undoableEdit: javax.swing.undo.UndoableEdit = new LabelController.LabelModificationUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), modifiedLabels, text, alignment, fontName, fontNameSet, fontSize, defaultStyle, color, pitch, pitchEnabled, elevation);
                this.undoSupport.postEdit(undoableEdit);
            }
            if (text != null && text.indexOf('\n') < 0){
                this.preferences.addAutoCompletionString("LabelText", text);
            }
        }
    }

    /**
     * Modifies labels properties with the values in parameter.
     * @param {com.eteks.sweethome3d.viewcontroller.LabelController.ModifiedLabel[]} modifiedLabels
     * @param {string} text
     * @param {TextStyle.Alignment} alignment
     * @param {string} fontName
     * @param {boolean} fontNameSet
     * @param {number} fontSize
     * @param {TextStyle} defaultStyle
     * @param {number} color
     * @param {number} pitch
     * @param {boolean} pitchEnabled
     * @param {number} elevation
     * @private
     */
    static doModifyLabels(modifiedLabels: LabelController.ModifiedLabel[], text: string, alignment: TextStyle.Alignment, fontName: string, fontNameSet: boolean, fontSize: number, defaultStyle: TextStyle, color: number, pitch: number, pitchEnabled: boolean, elevation: number) {
        for(let index = 0; index < modifiedLabels.length; index++) {
            let modifiedLabel = modifiedLabels[index];
            {
                const label: Label = modifiedLabel.getLabel();
                if (text != null){
                    label.setText(text);
                }
                if (alignment != null){
                    label.setStyle(label.getStyle() != null ? label.getStyle().deriveStyleWithAlignment(alignment) : defaultStyle.deriveStyleWithAlignment(alignment));
                }
                if (fontNameSet){
                    label.setStyle(label.getStyle() != null ? label.getStyle().deriveStyle(fontName) : defaultStyle.deriveStyle(fontName));
                }
                if (fontSize != null){
                    label.setStyle(label.getStyle() != null ? label.getStyle().deriveStyleWithFontSize(fontSize) : defaultStyle.deriveStyleWithFontSize(fontSize));
                }
                if (color != null){
                    label.setColor(color);
                }
                if (pitchEnabled != null){
                    if (false === pitchEnabled){
                        label.setPitch(null);
                    } else if (pitch != null){
                        label.setPitch(pitch);
                        if (label.getStyle() == null){
                            label.setStyle(defaultStyle);
                        }
                    }
                }
                if (elevation != null){
                    label.setElevation(elevation);
                }
            }
        }
    }

    /**
     * Restores label properties from the values stored in <code>modifiedLabels</code>.
     * @param {com.eteks.sweethome3d.viewcontroller.LabelController.ModifiedLabel[]} modifiedLabels
     * @private
     */
    static undoModifyLabels(modifiedLabels: LabelController.ModifiedLabel[]) {
        for(let index = 0; index < modifiedLabels.length; index++) {
            let modifiedPiece = modifiedLabels[index];
            {
                modifiedPiece.reset();
            }
        }
    }
}
LabelController["__class"] = "com.eteks.sweethome3d.viewcontroller.LabelController";
LabelController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace LabelController {

    /**
     * Undoable edit for label creation. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class LabelCreationUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        oldBasePlanLocked: boolean;

        oldAllLevelsSelection: boolean;

        label: Label;

        newBasePlanLocked: boolean;

        constructor(home: Home, preferences: any, oldSelection: Selectable[], oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean, label: Label, newBasePlanLocked: boolean) {
            super(preferences, LabelController, "undoCreateLabelName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldAllLevelsSelection === undefined) { this.oldAllLevelsSelection = false; }
            if (this.label === undefined) { this.label = null; }
            if (this.newBasePlanLocked === undefined) { this.newBasePlanLocked = false; }
            this.home = home;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.oldAllLevelsSelection = oldAllLevelsSelection;
            this.label = label;
            this.newBasePlanLocked = newBasePlanLocked;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            LabelController.doDeleteLabel(this.home, this.label, this.oldBasePlanLocked);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
            this.home.setAllLevelsSelection(this.oldAllLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            LabelController.doAddAndSelectLabel(this.home, this.label, true, this.newBasePlanLocked);
        }
    }
    LabelCreationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.LabelController.LabelCreationUndoableEdit";
    LabelCreationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for label modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class LabelModificationUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        modifiedLabels: LabelController.ModifiedLabel[];

        text: string;

        alignment: TextStyle.Alignment;

        fontName: string;

        fontNameSet: boolean;

        fontSize: number;

        defaultStyle: TextStyle;

        color: number;

        pitch: number;

        pitchEnabled: boolean;

        elevation: number;

        constructor(home: Home, preferences: any, oldSelection: Selectable[], modifiedLabels: LabelController.ModifiedLabel[], text: string, alignment: TextStyle.Alignment, fontName: string, fontNameSet: boolean, fontSize: number, defaultStyle: TextStyle, color: number, pitch: number, pitchEnabled: boolean, elevation: number) {
            super(preferences, LabelController, "undoModifyLabelsName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.modifiedLabels === undefined) { this.modifiedLabels = null; }
            if (this.text === undefined) { this.text = null; }
            if (this.alignment === undefined) { this.alignment = null; }
            if (this.fontName === undefined) { this.fontName = null; }
            if (this.fontNameSet === undefined) { this.fontNameSet = false; }
            if (this.fontSize === undefined) { this.fontSize = null; }
            if (this.defaultStyle === undefined) { this.defaultStyle = null; }
            if (this.color === undefined) { this.color = null; }
            if (this.pitch === undefined) { this.pitch = null; }
            if (this.pitchEnabled === undefined) { this.pitchEnabled = null; }
            if (this.elevation === undefined) { this.elevation = null; }
            this.home = home;
            this.oldSelection = oldSelection;
            this.modifiedLabels = modifiedLabels;
            this.text = text;
            this.alignment = alignment;
            this.fontName = fontName;
            this.fontNameSet = fontNameSet;
            this.fontSize = fontSize;
            this.defaultStyle = defaultStyle;
            this.color = color;
            this.pitch = pitch;
            this.pitchEnabled = pitchEnabled;
            this.elevation = elevation;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            LabelController.undoModifyLabels(this.modifiedLabels);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            LabelController.doModifyLabels(this.modifiedLabels, this.text, this.alignment, this.fontName, this.fontNameSet, this.fontSize, this.defaultStyle, this.color, this.pitch, this.pitchEnabled, this.elevation);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }
    }
    LabelModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.LabelController.LabelModificationUndoableEdit";
    LabelModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Stores the current properties values of a modified label.
     * @param {Label} label
     * @class
     */
    export class ModifiedLabel {
        label: Label;

        text: string;

        style: TextStyle;

        color: number;

        pitch: number;

        elevation: number;

        public constructor(label: Label) {
            if (this.label === undefined) { this.label = null; }
            if (this.text === undefined) { this.text = null; }
            if (this.style === undefined) { this.style = null; }
            if (this.color === undefined) { this.color = null; }
            if (this.pitch === undefined) { this.pitch = null; }
            if (this.elevation === undefined) { this.elevation = 0; }
            this.label = label;
            this.text = label.getText();
            this.style = label.getStyle();
            this.color = label.getColor();
            this.pitch = label.getPitch();
            this.elevation = label.getElevation();
        }

        public getLabel(): Label {
            return this.label;
        }

        public reset() {
            this.label.setText(this.text);
            this.label.setStyle(this.style);
            this.label.setColor(this.color);
            this.label.setPitch(this.pitch);
            this.label.setElevation(this.elevation);
        }
    }
    ModifiedLabel["__class"] = "com.eteks.sweethome3d.viewcontroller.LabelController.ModifiedLabel";

}


