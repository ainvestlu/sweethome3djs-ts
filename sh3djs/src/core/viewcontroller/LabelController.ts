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
 * A MVC controller for label view.
 * @author Emmanuel Puybaret
 */
class LabelController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.LabelController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly x: number | null;

    private readonly y: number | null;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport | null;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private labelView: DialogView | null = null;

    private text: string | null = null;

    private alignment: TextStyle.Alignment | null = null;

    private fontName: string | null = null;

    private fontNameSet: boolean = false;

    private fontSize: number | null = null;

    private color: number | null = null;

    private pitch: number | null = null;

    private pitchEnabled: boolean | null = null;

    private elevation: number | null = null;

    /** @java LabelController(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,javax.swing.undo.UndoableEditSupport) */
    public constructor(...args: LabelController.ModificationArguments);
    /** @java LabelController(com.eteks.sweethome3d.model.Home,float,float,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,javax.swing.undo.UndoableEditSupport) */
    public constructor(...args: LabelController.CreationArguments);
    public constructor(...args: LabelController.Arguments) {
        // form 2 (docs/AUDIT.md): the shape of 4 arguments edits the selected labels, the one of 6 creates a label at a point
        if (args.length === 4) {
            // Creates the controller of label modifications with undo support (LC:70-83)
            const [home, preferences, viewFactory, undoSupport] = args;
            this.home = home;
            this.x = null;
            this.y = null;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.undoSupport = undoSupport;
            this.propertyChangeSupport = new PropertyChangeSupport(this);
            this.updateProperties();
        } else {
            // Creates the controller of label creation with undo support (LC:88-105)
            const [home, x, y, preferences, viewFactory, undoSupport] = args;
            this.home = home;
            this.x = Math.fround(x); // Java's float parameters (ruling T6-4)
            this.y = Math.fround(y);
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.undoSupport = undoSupport;
            this.propertyChangeSupport = new PropertyChangeSupport(this);
            this.alignment = TextStyle.Alignment.CENTER;
            this.fontName = preferences.getDefaultFontName();
            this.fontNameSet = true;
            this.fontSize = preferences.getDefaultTextStyle(Label).getFontSize();
            this.pitchEnabled = false;
            this.elevation = 0;
        }
    }

    /** Updates edited properties from selected labels in the home edited by this controller. */
    protected updateProperties(): void {
        const selectedLabels = Home.getLabelsSubList(this.home.getSelectedItems());
        if (selectedLabels.length === 0) {
            this.setText(null); // Nothing to edit
            this.setFontName(null);
            this.fontNameSet = false;
            this.setFontSize(null);
            this.setAlignment(null);
            this.setColor(null);
            this.setPitch(null);
            this.pitchEnabled = false;
            this.setElevation(null);
        } else {
            // Search the common properties among selected labels
            const firstLabel = selectedLabels[0];
            let text = firstLabel.getText();
            if (text != null) {
                for (let i = 1; i < selectedLabels.length; i++) {
                    if (text !== selectedLabels[i].getText()) {
                        text = null;
                        break;
                    }
                }
            }
            this.setText(text);

            const firstStyle = firstLabel.getStyle();
            let alignment: TextStyle.Alignment | null = firstStyle != null ? firstStyle.getAlignment() : TextStyle.Alignment.CENTER;
            for (let i = 1; i < selectedLabels.length; i++) {
                const style = selectedLabels[i].getStyle();
                if (alignment !== (style != null ? style.getAlignment() : TextStyle.Alignment.CENTER)) {
                    alignment = null;
                    break;
                }
            }
            this.setAlignment(alignment);

            const fontName = firstStyle != null ? firstStyle.getFontName() : null;
            let fontNameSet = true;
            for (let i = 1; i < selectedLabels.length; i++) {
                const style = selectedLabels[i].getStyle();
                if (!(fontName == null && (style == null || style.getFontName() == null)
                    || fontName != null && style != null && fontName === style.getFontName())) {
                    fontNameSet = false;
                    break;
                }
            }
            this.setFontName(fontName);
            this.fontNameSet = fontNameSet;

            const labelDefaultFontSize = this.preferences.getDefaultTextStyle(Label).getFontSize();
            let fontSize: number | null = firstStyle != null ? firstStyle.getFontSize() : labelDefaultFontSize;
            for (let i = 1; i < selectedLabels.length; i++) {
                const style = selectedLabels[i].getStyle();
                if (!Object.is(fontSize, style != null ? style.getFontSize() : labelDefaultFontSize)) { // Float.equals (defect 368)
                    fontSize = null;
                    break;
                }
            }
            this.setFontSize(fontSize);

            let color = firstLabel.getColor();
            if (color != null) {
                for (let i = 1; i < selectedLabels.length; i++) {
                    if (color !== selectedLabels[i].getColor()) {
                        color = null;
                        break;
                    }
                }
            }
            this.setColor(color);

            let pitch = firstLabel.getPitch();
            for (let i = 1; i < selectedLabels.length; i++) {
                const labelPitch = selectedLabels[i].getPitch();
                if (!(pitch == null && labelPitch == null || pitch != null && Object.is(pitch, labelPitch))) { // Float.equals (defect 368)
                    pitch = null;
                    break;
                }
            }
            this.setPitch(pitch);

            let pitchEnabled: boolean | null = firstLabel.getPitch() != null;
            for (let i = 1; i < selectedLabels.length; i++) {
                if (pitchEnabled !== (selectedLabels[i].getPitch() != null)) {
                    pitchEnabled = null;
                    break;
                }
            }
            this.pitchEnabled = pitchEnabled;

            let elevation: number | null = firstLabel.getElevation();
            for (let i = 1; i < selectedLabels.length; i++) {
                if (elevation !== selectedLabels[i].getElevation()) {
                    elevation = null;
                    break;
                }
            }
            this.setElevation(elevation);
        }
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        // Create view lazily only once it's needed
        if (this.labelView == null) {
            this.labelView = this.viewFactory.createLabelView(this.x == null, this.preferences, this);
        }
        return this.labelView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: LabelController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.LabelController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: LabelController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.LabelController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /** Sets the edited text. */
    public setText(text: string | null): void {
        if (text !== this.text) {
            const oldText = this.text;
            this.text = text;
            this.propertyChangeSupport.firePropertyChange("TEXT", oldText, text);
        }
    }

    /** Returns the edited text. */
    public getText(): string | null {
        return this.text;
    }

    /** Sets the edited text alignment. */
    public setAlignment(alignment: TextStyle.Alignment | null): void {
        if (alignment !== this.alignment) {
            const oldAlignment = this.alignment;
            this.alignment = alignment;
            this.propertyChangeSupport.firePropertyChange("ALIGNMENT", oldAlignment, alignment);
        }
    }

    /** Returns the edited text alignment. */
    public getAlignment(): TextStyle.Alignment | null {
        return this.alignment;
    }

    /** Sets the edited font name. */
    public setFontName(fontName: string | null): void {
        if (fontName !== this.fontName) {
            const oldFontName = this.fontName;
            this.fontName = fontName;
            this.propertyChangeSupport.firePropertyChange("FONT_NAME", oldFontName, fontName);
            this.fontNameSet = true;
        }
    }

    /** Returns the edited font name or <code>null</code> for default system font. */
    public getFontName(): string | null {
        return this.fontName;
    }

    /** Sets the edited font size, a Java <code>Float</code>: a float, compared as <code>Float.equals</code> does (defect 367, ruling V2-T5-1). */
    public setFontSize(fontSize: number | null): void {
        if (fontSize != null) {
            fontSize = Math.fround(fontSize);
        }
        if (!Object.is(fontSize, this.fontSize)) {
            const oldFontSize = this.fontSize;
            this.fontSize = fontSize;
            this.propertyChangeSupport.firePropertyChange("FONT_SIZE", oldFontSize, fontSize);
        }
    }

    /** Returns the edited font size. */
    public getFontSize(): number | null {
        return this.fontSize;
    }

    /** Returns <code>true</code> if all edited labels use the same font name. */
    public isFontNameSet(): boolean {
        return this.fontNameSet;
    }

    /** Sets the edited color. */
    public setColor(color: number | null): void {
        if (color !== this.color) {
            const oldColor = this.color;
            this.color = color;
            this.propertyChangeSupport.firePropertyChange("COLOR", oldColor, color);
        }
    }

    /** Returns the edited color. */
    public getColor(): number | null {
        return this.color;
    }

    /** Sets the edited pitch, a Java <code>Float</code> (defect 367). */
    public setPitch(pitch: number | null): void {
        if (pitch != null) {
            pitch = Math.fround(pitch);
        }
        if (!Object.is(pitch, this.pitch)) {
            const oldPitch = this.pitch;
            this.pitch = pitch;
            this.propertyChangeSupport.firePropertyChange("PITCH", oldPitch, pitch);
        }
        this.pitchEnabled = pitch != null;
    }

    /** Returns the edited pitch. */
    public getPitch(): number | null {
        return this.pitch;
    }

    /**
     * Returns <code>true</code> if all edited labels are viewed in 3D,
     * or <code>false</code> if no label is viewed in 3D, <code>null</code> if they differ.
     */
    public isPitchEnabled(): boolean | null {
        return this.pitchEnabled;
    }

    /** Sets the edited elevation, a Java <code>Float</code> (defect 367). */
    public setElevation(elevation: number | null): void {
        if (elevation != null) {
            elevation = Math.fround(elevation);
        }
        if (!Object.is(elevation, this.elevation)) {
            const oldElevation = this.elevation;
            this.elevation = elevation;
            this.propertyChangeSupport.firePropertyChange("ELEVATION", oldElevation, elevation);
        }
    }

    /** Returns the edited elevation. */
    public getElevation(): number | null {
        return this.elevation;
    }

    /**
     * Returns a new label instance placed at the given coordinates and added to home (Java's protected
     * <code>createLabel(String, float, float)</code>, public here: both shapes are one overloaded method), or controls the creation of a label
     * from the edited values with no argument (LC:401-457).
     * @java createLabel(java.lang.String,float,float)
     */
    public createLabel(text: string, x: number, y: number): Label;
    /** @java createLabel() */
    public createLabel(): void;
    public createLabel(...args: [text: string, x: number, y: number] | []): Label | void {
        if (args.length === 3) {
            const [text, x, y] = args;
            const label = new Label(text, x, y);
            this.home.addLabel(label);
            return label;
        } else {
            const text = this.getText();

            if (text != null && LabelController.javaTrim(text).length > 0) { // String.trim (defect 370)
                // Apply modification
                const oldSelection = this.home.getSelectedItems();
                const basePlanLocked = this.home.isBasePlanLocked();
                const allLevelsSelection = this.home.isAllLevelsSelection();
                // Java unboxes the point (defect 371)
                const label = this.createLabel(text, LabelController.unboxed(this.x, '"this.x"'), LabelController.unboxed(this.y, '"this.y"'));
                const alignment = this.getAlignment();
                const fontName = this.getFontName();
                const fontSize = this.getFontSize();
                if (fontName != null
                    || fontSize != null
                    || this.getPitch() != null) {
                    let style = this.preferences.getDefaultTextStyle(Label);
                    if (fontName != null) {
                        style = style.deriveStyle(fontName);
                    }
                    if (fontSize != null) {
                        style = style.deriveStyleWithFontSize(fontSize);
                    }
                    if (alignment != null) {
                        style = style.deriveStyleWithAlignment(alignment);
                    }
                    label.setStyle(style);
                }
                if (this.color != null) {
                    label.setColor(this.color);
                }

                label.setColor(this.getColor());
                label.setPitch(this.getPitch());
                label.setElevation(LabelController.unboxed(this.getElevation(),
                    'the return value of "com.eteks.sweethome3d.viewcontroller.LabelController.getElevation()"')); // Java unboxes it (defect 371)
                // Unlock base plan if label is a part of it
                const newBasePlanLocked = basePlanLocked && !this.isLabelPartOfBasePlan(label);
                LabelController.doAddAndSelectLabel(this.home, label, false, newBasePlanLocked);
                if (this.undoSupport != null) {
                    this.undoSupport.postEdit(new LabelController.LabelCreationUndoableEdit(
                        this.home, this.preferences, oldSelection.slice(0),
                        basePlanLocked, allLevelsSelection, label, newBasePlanLocked));
                }
                if (text.indexOf('\n') < 0) {
                    this.preferences.addAutoCompletionString("LabelText", text);
                }
            }
        }
    }

    /**
     * Returns <code>value</code> as Java unboxes a <code>Float</code>: a null one throws the <code>NullPointerException</code> OpenJDK 21 gives,
     * <code>because</code> being what its message names (the field, the local or the call).
     */
    private static unboxed(value: number | null, because: string): number {
        if (value == null) {
            throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because ' + because + ' is null');
        }
        return value;
    }

    /**
     * Returns <code>text</code> as <code>String.trim</code> trims it: the characters up to U+0020 are removed at both ends, and no other
     * (JavaScript's <code>trim</code> removes the no-break space and the other Unicode spaces and keeps the control characters, defect 370).
     */
    private static javaTrim(text: string): string {
        return text.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, "");
    }

    /** Adds label to home and selects it; public (Java's private static) because the undoable edit calls it. */
    public static doAddAndSelectLabel(home: Home, label: Label, addToHome: boolean, basePlanLocked: boolean): void {
        if (addToHome) {
            home.addLabel(label);
        }
        home.setBasePlanLocked(basePlanLocked);
        home.setSelectedItems([label]);
        home.setAllLevelsSelection(false);
    }

    /** Deletes label from home; public (Java's private static) because the undoable edit calls it. */
    public static doDeleteLabel(home: Home, label: Label, basePlanLocked: boolean): void {
        home.deleteLabel(label);
        home.setBasePlanLocked(basePlanLocked);
    }

    /** Returns <code>true</code>. */
    protected isLabelPartOfBasePlan(label: Label): boolean {
        return true;
    }

    /** Controls the modification of selected labels. */
    public modifyLabels(): void {
        const oldSelection = this.home.getSelectedItems();
        const selectedLabels = Home.getLabelsSubList(oldSelection);
        if (selectedLabels.length !== 0) {
            let text = this.getText();
            if (text != null && LabelController.javaTrim(text).length === 0) { // String.trim (defect 370)
                text = null;
            }
            const alignment = this.getAlignment();
            const fontName = this.getFontName();
            const fontNameSet = this.isFontNameSet();
            const fontSize = this.getFontSize();
            const color = this.getColor();
            const pitch = this.getPitch();
            const pitchEnabled = this.isPitchEnabled();
            const elevation = this.getElevation();

            // Create an array of modified labels with their current properties values
            const modifiedLabels = selectedLabels.map((label) => new LabelController.ModifiedLabel(label));
            // Apply modification
            const defaultStyle = this.preferences.getDefaultTextStyle(Label);
            LabelController.doModifyLabels(modifiedLabels, text, alignment, fontName, fontNameSet, fontSize, defaultStyle, color, pitch, pitchEnabled, elevation);
            if (this.undoSupport != null) {
                this.undoSupport.postEdit(new LabelController.LabelModificationUndoableEdit(this.home,
                    this.preferences, oldSelection.slice(0),
                    modifiedLabels, text, alignment, fontName, fontNameSet, fontSize, defaultStyle, color, pitch, pitchEnabled, elevation));
            }
            if (text != null && text.indexOf('\n') < 0) {
                this.preferences.addAutoCompletionString("LabelText", text);
            }
        }
    }

    /** Modifies labels properties with the values in parameter; public (Java's private static) because the undoable edit calls it. */
    public static doModifyLabels(modifiedLabels: LabelController.ModifiedLabel[],
                                 text: string | null, alignment: TextStyle.Alignment | null, fontName: string | null,
                                 fontNameSet: boolean, fontSize: number | null, defaultStyle: TextStyle,
                                 color: number | null, pitch: number | null, pitchEnabled: boolean | null,
                                 elevation: number | null): void {
        for (const modifiedLabel of modifiedLabels) {
            const label = modifiedLabel.getLabel();
            if (text != null) {
                label.setText(text);
            }
            if (alignment != null) {
                const style = label.getStyle();
                label.setStyle(style != null
                    ? style.deriveStyleWithAlignment(alignment)
                    : defaultStyle.deriveStyleWithAlignment(alignment));
            }
            if (fontNameSet) {
                const style = label.getStyle();
                label.setStyle(style != null
                    ? style.deriveStyle(fontName)
                    : defaultStyle.deriveStyle(fontName));
            }
            if (fontSize != null) {
                const style = label.getStyle();
                label.setStyle(style != null
                    ? style.deriveStyleWithFontSize(fontSize)
                    : defaultStyle.deriveStyleWithFontSize(fontSize));
            }
            if (color != null) {
                label.setColor(color);
            }
            if (pitchEnabled != null) {
                if (!pitchEnabled) {
                    label.setPitch(null);
                } else if (pitch != null) {
                    label.setPitch(pitch);
                    if (label.getStyle() == null) {
                        label.setStyle(defaultStyle);
                    }
                }
            }
            if (elevation != null) {
                label.setElevation(elevation);
            }
        }
    }

    /** Restores label properties from the values stored in <code>modifiedLabels</code>; public (Java's private static) because the undoable edit calls it. */
    public static undoModifyLabels(modifiedLabels: LabelController.ModifiedLabel[]): void {
        for (const modifiedLabel of modifiedLabels) {
            modifiedLabel.reset();
        }
    }
}

namespace LabelController {
    /** The properties that may be edited by the view associated to this controller. */
    export type Property = "TEXT" | "ALIGNMENT" | "FONT_NAME" | "FONT_SIZE" | "COLOR" | "PITCH" | "ELEVATION";

    /** LC:70. */
    export type ModificationArguments = [home: Home, preferences: UserPreferences, viewFactory: ViewFactory, undoSupport: javax.swing.undo.UndoableEditSupport | null];

    /** LC:88. */
    export type CreationArguments = [home: Home, x: number, y: number, preferences: UserPreferences, viewFactory: ViewFactory,
        undoSupport: javax.swing.undo.UndoableEditSupport | null];

    /** The arguments of any of the constructors. */
    export type Arguments = ModificationArguments | CreationArguments;

    /**
     * Undoable edit for label creation. This class isn't anonymous to avoid
     * being bound to controller and its view.
     */
    export class LabelCreationUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.LabelController.LabelCreationUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly oldBasePlanLocked: boolean;

        private readonly oldAllLevelsSelection: boolean;

        private readonly label: Label;

        private readonly newBasePlanLocked: boolean;

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], oldBasePlanLocked: boolean,
                           oldAllLevelsSelection: boolean, label: Label, newBasePlanLocked: boolean) {
            super(preferences, LabelController, "undoCreateLabelName");
            this.home = home;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.oldAllLevelsSelection = oldAllLevelsSelection;
            this.label = label;
            this.newBasePlanLocked = newBasePlanLocked;
        }

        public undo(): void {
            super.undo();
            LabelController.doDeleteLabel(this.home, this.label, this.oldBasePlanLocked);
            this.home.setSelectedItems(this.oldSelection.slice(0));
            this.home.setAllLevelsSelection(this.oldAllLevelsSelection);
        }

        public redo(): void {
            super.redo();
            LabelController.doAddAndSelectLabel(this.home, this.label, true, this.newBasePlanLocked);
        }
    }

    /**
     * Undoable edit for label modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     */
    export class LabelModificationUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.LabelController.LabelModificationUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly modifiedLabels: ModifiedLabel[];

        private readonly text: string | null;

        private readonly alignment: TextStyle.Alignment | null;

        private readonly fontName: string | null;

        private readonly fontNameSet: boolean;

        private readonly fontSize: number | null;

        private readonly defaultStyle: TextStyle;

        private readonly color: number | null;

        private readonly pitch: number | null;

        private readonly pitchEnabled: boolean | null;

        private readonly elevation: number | null;

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], modifiedLabels: ModifiedLabel[],
                           text: string | null, alignment: TextStyle.Alignment | null,
                           fontName: string | null, fontNameSet: boolean,
                           fontSize: number | null, defaultStyle: TextStyle,
                           color: number | null, pitch: number | null, pitchEnabled: boolean | null,
                           elevation: number | null) {
            super(preferences, LabelController, "undoModifyLabelsName");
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

        public undo(): void {
            super.undo();
            LabelController.undoModifyLabels(this.modifiedLabels);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            LabelController.doModifyLabels(this.modifiedLabels, this.text, this.alignment, this.fontName, this.fontNameSet, this.fontSize, this.defaultStyle,
                this.color, this.pitch, this.pitchEnabled, this.elevation);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }
    }

    /** Stores the current properties values of a modified label. */
    export class ModifiedLabel {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.LabelController.ModifiedLabel";

        private readonly label: Label;

        private readonly text: string | null;

        private readonly style: TextStyle | null;

        private readonly color: number | null;

        private readonly pitch: number | null;

        private readonly elevation: number;

        public constructor(label: Label) {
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

        public reset(): void {
            this.label.setText(this.text);
            this.label.setStyle(this.style);
            this.label.setColor(this.color);
            this.label.setPitch(this.pitch);
            this.label.setElevation(this.elevation);
        }
    }
}
