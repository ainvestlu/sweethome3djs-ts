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
 * A MVC controller for wall view.
 * @author Emmanuel Puybaret
 */
class WallController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.WallController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly contentManager: ContentManager | null;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport | null;

    private leftSideTextureController: TextureChoiceController | null = null;

    private leftSideBaseboardController: BaseboardChoiceController | null = null;

    private rightSideTextureController: TextureChoiceController | null = null;

    private rightSideBaseboardController: BaseboardChoiceController | null = null;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private wallView: DialogView | null = null;

    private editablePoints: boolean = false;

    private xStart: number | null = null;

    private yStart: number | null = null;

    private xEnd: number | null = null;

    private yEnd: number | null = null;

    private length: number | null = null;

    private distanceToEndPoint: number | null = null;

    private leftSideColor: number | null = null;

    private leftSidePaint: WallController.WallPaint | null = null;

    private leftSideShininess: number | null = null;

    private rightSideColor: number | null = null;

    private rightSidePaint: WallController.WallPaint | null = null;

    private rightSideShininess: number | null = null;

    private pattern: TextureImage | null = null;

    private topColor: number | null = null;

    private topPaint: WallController.WallPaint | null = null;

    private shape: WallController.WallShape | null = null;

    private rectangularWallHeight: number | null = null;

    private slopingWallHeightAtStart: number | null = null;

    private sloppingWallHeightAtEnd: number | null = null;

    private thickness: number | null = null;

    private arcExtentInDegrees: number | null = null;

    /** Creates the controller of wall view with undo support. */
    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null,
                       undoSupport: javax.swing.undo.UndoableEditSupport | null) {
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);

        this.updateProperties();
    }

    /** Returns the texture controller of the wall left side. */
    public getLeftSideTextureController(): TextureChoiceController {
        // Create sub controller lazily only once it's needed
        if (this.leftSideTextureController == null) {
            this.leftSideTextureController = new TextureChoiceController(this.preferences.getLocalizedString(WallController, "leftSideTextureTitle"),
                this.preferences, this.viewFactory, this.contentManager);
            this.leftSideTextureController.addPropertyChangeListener("TEXTURE", () => this.setLeftSidePaint(WallController.WallPaint.TEXTURED));
        }
        return this.leftSideTextureController;
    }

    /** Returns the controller of the wall left side baseboard. */
    public getLeftSideBaseboardController(): BaseboardChoiceController {
        // Create sub controller lazily only once it's needed
        if (this.leftSideBaseboardController == null) {
            this.leftSideBaseboardController = new BaseboardChoiceController(this.preferences, this.viewFactory, this.contentManager);
        }
        return this.leftSideBaseboardController;
    }

    /** Returns the texture controller of the wall right side. */
    public getRightSideTextureController(): TextureChoiceController {
        // Create sub controller lazily only once it's needed
        if (this.rightSideTextureController == null) {
            this.rightSideTextureController = new TextureChoiceController(this.preferences.getLocalizedString(WallController, "rightSideTextureTitle"),
                this.preferences, this.viewFactory, this.contentManager);
            this.rightSideTextureController.addPropertyChangeListener("TEXTURE", () => this.setRightSidePaint(WallController.WallPaint.TEXTURED));
        }
        return this.rightSideTextureController;
    }

    /** Returns the controller of the wall right side baseboard. */
    public getRightSideBaseboardController(): BaseboardChoiceController {
        // Create sub controller lazily only once it's needed
        if (this.rightSideBaseboardController == null) {
            this.rightSideBaseboardController = new BaseboardChoiceController(this.preferences, this.viewFactory, this.contentManager);
        }
        return this.rightSideBaseboardController;
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        // Create view lazily only once it's needed
        if (this.wallView == null) {
            this.wallView = this.viewFactory.createWallView(this.preferences, this);
        }
        return this.wallView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: WallController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.WallController$Property.name()" because "property" is null'); // defect 383
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: WallController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.WallController$Property.name()" because "property" is null'); // defect 383
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /**
     * Returns <code>pattern.equals(other)</code>: the pattern's own <code>equals</code> (<code>HomeTexture</code>, <code>CatalogTexture</code>,
     * <code>DefaultPatternTexture</code>), else <code>Object.equals</code>, the identity, for a <code>TextureImage</code> that has none; the caller has checked that
     * <code>pattern</code> is not null.
     */
    private static patternEquals(pattern: TextureImage, other: TextureImage | null): boolean {
        const javaObject = pattern as { equals?(other: TextureImage | null): boolean };
        return javaObject.equals ? javaObject.equals(other) : pattern === other;
    }

    /** Updates edited properties from selected walls in the home edited by this controller. */
    protected updateProperties(): void {
        const selectedWalls: Wall[] = Home.getWallsSubList(this.home.getSelectedItems());
        if (selectedWalls.length === 0) {
            this.setXStart(null);
            this.setYStart(null);
            this.setXEnd(null);
            this.setYEnd(null);
            this.setEditablePoints(false);
            this.setLeftSideColor(null);
            this.getLeftSideTextureController().setTexture(null);
            this.setLeftSidePaint(null);
            this.setLeftSideShininess(null);
            this.getLeftSideBaseboardController().setVisible(null);
            this.getLeftSideBaseboardController().setThickness(null);
            this.getLeftSideBaseboardController().setHeight(null);
            this.getLeftSideBaseboardController().setColor(null);
            this.getLeftSideBaseboardController().getTextureController().setTexture(null);
            this.getLeftSideBaseboardController().setPaint(null);
            this.setRightSideColor(null);
            this.getRightSideTextureController().setTexture(null);
            this.setRightSidePaint(null);
            this.setRightSideShininess(null);
            this.getRightSideBaseboardController().setVisible(null);
            this.getRightSideBaseboardController().setThickness(null);
            this.getRightSideBaseboardController().setHeight(null);
            this.getRightSideBaseboardController().setColor(null);
            this.getRightSideBaseboardController().getTextureController().setTexture(null);
            this.getRightSideBaseboardController().setPaint(null);
            this.setPattern(null);
            this.setTopColor(null);
            this.setTopPaint(null);
            this.setRectangularWallHeight(null);
            this.setSlopingWallHeightAtStart(null);
            this.setSlopingWallHeightAtEnd(null);
            this.setShape(null);
            this.setThickness(null);
            this.setArcExtentInDegrees(null);
        } else {
            const firstWall: Wall = selectedWalls[0];
            const multipleSelection: boolean = selectedWalls.length > 1;
            this.setEditablePoints(!multipleSelection);
            let xStart: number | null = firstWall.getXStart();
            for (let i = 1; i < selectedWalls.length; i++) {
                if (!Object.is(xStart, selectedWalls[i].getXStart())) {
                    xStart = null;
                    break;
                }
            }
            this.setXStart(xStart);
            let yStart: number | null = firstWall.getYStart();
            for (let i = 1; i < selectedWalls.length; i++) {
                if (!Object.is(yStart, selectedWalls[i].getYStart())) {
                    yStart = null;
                    break;
                }
            }
            this.setYStart(yStart);
            let xEnd: number | null = firstWall.getXEnd();
            for (let i = 1; i < selectedWalls.length; i++) {
                if (!Object.is(xEnd, selectedWalls[i].getXEnd())) {
                    xEnd = null;
                    break;
                }
            }
            this.setXEnd(xEnd);
            let yEnd: number | null = firstWall.getYEnd();
            for (let i = 1; i < selectedWalls.length; i++) {
                if (!Object.is(yEnd, selectedWalls[i].getYEnd())) {
                    yEnd = null;
                    break;
                }
            }
            this.setYEnd(yEnd);
            let leftSideColor: number | null = firstWall.getLeftSideColor();
            if (leftSideColor != null) {
                for (let i = 1; i < selectedWalls.length; i++) {
                    if (leftSideColor !== selectedWalls[i].getLeftSideColor()) {
                        leftSideColor = null;
                        break;
                    }
                }
            }
            this.setLeftSideColor(leftSideColor);
            let leftSideTexture: HomeTexture | null = firstWall.getLeftSideTexture();
            if (leftSideTexture != null) {
                for (let i = 1; i < selectedWalls.length; i++) {
                    if (!leftSideTexture.equals(selectedWalls[i].getLeftSideTexture())) {
                        leftSideTexture = null;
                        break;
                    }
                }
            }
            this.getLeftSideTextureController().setTexture(leftSideTexture);
            let defaultColorsAndTextures: boolean = true;
            for (let i = 0; i < selectedWalls.length; i++) {
                const wall: Wall = selectedWalls[i];
                if (wall.getLeftSideColor() != null || wall.getLeftSideTexture() != null) {
                    defaultColorsAndTextures = false;
                    break;
                }
            }
            if (leftSideColor != null) {
                this.setLeftSidePaint(WallController.WallPaint.COLORED);
            } else if (leftSideTexture != null) {
                this.setLeftSidePaint(WallController.WallPaint.TEXTURED);
            } else if (defaultColorsAndTextures) {
                this.setLeftSidePaint(WallController.WallPaint.DEFAULT);
            } else {
                this.setLeftSidePaint(null);
            }
            let leftSideShininess: number | null = firstWall.getLeftSideShininess();
            for (let i = 1; i < selectedWalls.length; i++) {
                if (!Object.is(leftSideShininess, selectedWalls[i].getLeftSideShininess())) {
                    leftSideShininess = null;
                    break;
                }
            }
            this.setLeftSideShininess(leftSideShininess);
            let leftSideBaseboardVisible: boolean | null = firstWall.getLeftSideBaseboard() != null;
            for (let i = 1; i < selectedWalls.length; i++) {
                if (leftSideBaseboardVisible !== (selectedWalls[i].getLeftSideBaseboard() != null)) {
                    leftSideBaseboardVisible = null;
                    break;
                }
            }
            this.getLeftSideBaseboardController().setVisible(leftSideBaseboardVisible);
            const firstWallLeftSideBaseboard: Baseboard | null = firstWall.getLeftSideBaseboard();
            let leftSideBaseboardThickness: number | null = firstWallLeftSideBaseboard != null ? firstWallLeftSideBaseboard.getThickness() : this.preferences.getNewWallBaseboardThickness();
            for (let i = 1; i < selectedWalls.length; i++) {
                const baseboard: Baseboard | null = selectedWalls[i].getLeftSideBaseboard();
                if (!Object.is(leftSideBaseboardThickness, (baseboard != null ? baseboard.getThickness() : this.preferences.getNewWallBaseboardThickness()))) {
                    leftSideBaseboardThickness = null;
                    break;
                }
            }
            this.getLeftSideBaseboardController().setThickness(leftSideBaseboardThickness);
            let leftSideBaseboardHeight: number | null = firstWallLeftSideBaseboard != null ? firstWallLeftSideBaseboard.getHeight() : this.preferences.getNewWallBaseboardHeight();
            for (let i = 1; i < selectedWalls.length; i++) {
                const baseboard: Baseboard | null = selectedWalls[i].getLeftSideBaseboard();
                if (!Object.is(leftSideBaseboardHeight, (baseboard != null ? baseboard.getHeight() : this.preferences.getNewWallBaseboardHeight()))) {
                    leftSideBaseboardHeight = null;
                    break;
                }
            }
            this.getLeftSideBaseboardController().setHeight(leftSideBaseboardHeight);
            let leftSideBaseboardColor: number | null = firstWallLeftSideBaseboard != null ? firstWallLeftSideBaseboard.getColor() : null;
            if (leftSideBaseboardColor != null) {
                for (let i = 1; i < selectedWalls.length; i++) {
                    const baseboard: Baseboard | null = selectedWalls[i].getLeftSideBaseboard();
                    if (baseboard == null || leftSideBaseboardColor !== baseboard.getColor()) {
                        leftSideBaseboardColor = null;
                        break;
                    }
                }
            }
            this.getLeftSideBaseboardController().setColor(leftSideBaseboardColor);
            let leftSideBaseboardTexture: HomeTexture | null = firstWallLeftSideBaseboard != null ? firstWallLeftSideBaseboard.getTexture() : null;
            if (leftSideBaseboardTexture != null) {
                for (let i = 1; i < selectedWalls.length; i++) {
                    const baseboard: Baseboard | null = selectedWalls[i].getLeftSideBaseboard();
                    if (baseboard == null || !leftSideBaseboardTexture.equals(baseboard.getTexture())) {
                        leftSideBaseboardTexture = null;
                        break;
                    }
                }
            }
            this.getLeftSideBaseboardController().getTextureController().setTexture(leftSideBaseboardTexture);
            defaultColorsAndTextures = true;
            for (let i = 0; i < selectedWalls.length; i++) {
                const baseboard: Baseboard | null = selectedWalls[i].getLeftSideBaseboard();
                if (baseboard != null && (baseboard.getColor() != null || baseboard.getTexture() != null)) {
                    defaultColorsAndTextures = false;
                    break;
                }
            }
            if (leftSideBaseboardColor != null) {
                this.getLeftSideBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.COLORED);
            } else if (leftSideBaseboardTexture != null) {
                this.getLeftSideBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.TEXTURED);
            } else if (defaultColorsAndTextures) {
                this.getLeftSideBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.DEFAULT);
            } else {
                this.getLeftSideBaseboardController().setPaint(null);
            }
            let rightSideColor: number | null = firstWall.getRightSideColor();
            if (rightSideColor != null) {
                for (let i = 1; i < selectedWalls.length; i++) {
                    if (rightSideColor !== selectedWalls[i].getRightSideColor()) {
                        rightSideColor = null;
                        break;
                    }
                }
            }
            this.setRightSideColor(rightSideColor);
            let rightSideTexture: HomeTexture | null = firstWall.getRightSideTexture();
            if (rightSideTexture != null) {
                for (let i = 1; i < selectedWalls.length; i++) {
                    if (!rightSideTexture.equals(selectedWalls[i].getRightSideTexture())) {
                        rightSideTexture = null;
                        break;
                    }
                }
            }
            this.getRightSideTextureController().setTexture(rightSideTexture);
            defaultColorsAndTextures = true;
            for (let i = 0; i < selectedWalls.length; i++) {
                const wall: Wall = selectedWalls[i];
                if (wall.getRightSideColor() != null || wall.getRightSideTexture() != null) {
                    defaultColorsAndTextures = false;
                    break;
                }
            }
            if (rightSideColor != null) {
                this.setRightSidePaint(WallController.WallPaint.COLORED);
            } else if (rightSideTexture != null) {
                this.setRightSidePaint(WallController.WallPaint.TEXTURED);
            } else if (defaultColorsAndTextures) {
                this.setRightSidePaint(WallController.WallPaint.DEFAULT);
            } else {
                this.setRightSidePaint(null);
            }
            let rightSideShininess: number | null = firstWall.getRightSideShininess();
            for (let i = 1; i < selectedWalls.length; i++) {
                if (!Object.is(rightSideShininess, selectedWalls[i].getRightSideShininess())) {
                    rightSideShininess = null;
                    break;
                }
            }
            this.setRightSideShininess(rightSideShininess);
            let rightSideBaseboardVisible: boolean | null = firstWall.getRightSideBaseboard() != null;
            for (let i = 1; i < selectedWalls.length; i++) {
                if (rightSideBaseboardVisible !== (selectedWalls[i].getRightSideBaseboard() != null)) {
                    rightSideBaseboardVisible = null;
                    break;
                }
            }
            this.getRightSideBaseboardController().setVisible(rightSideBaseboardVisible);
            const firstWallRightSideBaseboard: Baseboard | null = firstWall.getRightSideBaseboard();
            let rightSideBaseboardThickness: number | null = firstWallRightSideBaseboard != null ? firstWallRightSideBaseboard.getThickness() : this.preferences.getNewWallBaseboardThickness();
            for (let i = 1; i < selectedWalls.length; i++) {
                const baseboard: Baseboard | null = selectedWalls[i].getRightSideBaseboard();
                if (!Object.is(rightSideBaseboardThickness, (baseboard != null ? baseboard.getThickness() : this.preferences.getNewWallBaseboardThickness()))) {
                    rightSideBaseboardThickness = null;
                    break;
                }
            }
            this.getRightSideBaseboardController().setThickness(rightSideBaseboardThickness);
            let rightSideBaseboardHeight: number | null = firstWallRightSideBaseboard != null ? firstWallRightSideBaseboard.getHeight() : this.preferences.getNewWallBaseboardHeight();
            for (let i = 1; i < selectedWalls.length; i++) {
                const baseboard: Baseboard | null = selectedWalls[i].getRightSideBaseboard();
                if (!Object.is(rightSideBaseboardHeight, (baseboard != null ? baseboard.getHeight() : this.preferences.getNewWallBaseboardHeight()))) {
                    rightSideBaseboardHeight = null;
                    break;
                }
            }
            this.getRightSideBaseboardController().setHeight(rightSideBaseboardHeight);
            let rightSideBaseboardColor: number | null = firstWallRightSideBaseboard != null ? firstWallRightSideBaseboard.getColor() : null;
            if (rightSideBaseboardColor != null) {
                for (let i = 1; i < selectedWalls.length; i++) {
                    const baseboard: Baseboard | null = selectedWalls[i].getRightSideBaseboard();
                    if (baseboard == null || rightSideBaseboardColor !== baseboard.getColor()) {
                        rightSideBaseboardColor = null;
                        break;
                    }
                }
            }
            this.getRightSideBaseboardController().setColor(rightSideBaseboardColor);
            let rightSideBaseboardTexture: HomeTexture | null = firstWallRightSideBaseboard != null ? firstWallRightSideBaseboard.getTexture() : null;
            if (rightSideBaseboardTexture != null) {
                for (let i = 1; i < selectedWalls.length; i++) {
                    const baseboard: Baseboard | null = selectedWalls[i].getRightSideBaseboard();
                    if (baseboard == null || !rightSideBaseboardTexture.equals(baseboard.getTexture())) {
                        rightSideBaseboardTexture = null;
                        break;
                    }
                }
            }
            this.getRightSideBaseboardController().getTextureController().setTexture(rightSideBaseboardTexture);
            defaultColorsAndTextures = true;
            for (let i = 0; i < selectedWalls.length; i++) {
                const baseboard: Baseboard | null = selectedWalls[i].getRightSideBaseboard();
                if (baseboard != null && (baseboard.getColor() != null || baseboard.getTexture() != null)) {
                    defaultColorsAndTextures = false;
                    break;
                }
            }
            if (rightSideBaseboardColor != null) {
                this.getRightSideBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.COLORED);
            } else if (rightSideBaseboardTexture != null) {
                this.getRightSideBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.TEXTURED);
            } else if (defaultColorsAndTextures) {
                this.getRightSideBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.DEFAULT);
            } else {
                this.getRightSideBaseboardController().setPaint(null);
            }
            let pattern: TextureImage | null = firstWall.getPattern();
            if (pattern == null) {
                pattern = this.preferences.getWallPattern();
            }
            for (let i = 1; i < selectedWalls.length; i++) {
                let otherPattern: TextureImage | null = selectedWalls[i].getPattern();
                if (otherPattern == null) {
                    otherPattern = this.preferences.getWallPattern();
                }
                if (pattern == null) {
                    throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.TextureImage.equals(Object)" because "pattern" is null'); // defect 387
                }
                if (!WallController.patternEquals(pattern, otherPattern)) {
                    pattern = null;
                    break;
                }
            }
            this.setPattern(pattern);
            let topColor: number | null = firstWall.getTopColor();
            let defaultTopColor: boolean;
            if (topColor != null) {
                defaultTopColor = false;
                for (let i = 1; i < selectedWalls.length; i++) {
                    if (topColor !== selectedWalls[i].getTopColor()) {
                        topColor = null;
                        break;
                    }
                }
            } else {
                defaultTopColor = true;
                for (let i = 1; i < selectedWalls.length; i++) {
                    if (selectedWalls[i].getTopColor() != null) {
                        defaultTopColor = false;
                        break;
                    }
                }
            }
            this.setTopColor(topColor);
            if (defaultTopColor) {
                this.setTopPaint(WallController.WallPaint.DEFAULT);
            } else if (topColor != null) {
                this.setTopPaint(WallController.WallPaint.COLORED);
            } else {
                this.setTopPaint(null);
            }
            let height: number | null = firstWall.getHeight();
            if (height == null && firstWall.getHeight() == null) {
                height = this.home.getWallHeight();
            }
            for (let i = 1; i < selectedWalls.length; i++) {
                const wall: Wall = selectedWalls[i];
                const wallHeight: number | null = wall.getHeight() == null ? this.home.getWallHeight() : wall.getHeight();
                if (height !== wallHeight) {
                    height = null;
                    break;
                }
            }
            this.setRectangularWallHeight(height);
            this.setSlopingWallHeightAtStart(height);
            let heightAtEnd: number | null = firstWall.getHeightAtEnd();
            if (heightAtEnd != null) {
                for (let i = 1; i < selectedWalls.length; i++) {
                    if (!Object.is(heightAtEnd, selectedWalls[i].getHeightAtEnd())) {
                        heightAtEnd = null;
                        break;
                    }
                }
            }
            this.setSlopingWallHeightAtEnd(heightAtEnd == null && selectedWalls.length === 1 ? height : heightAtEnd);
            let allWallsRectangular: boolean = !firstWall.isTrapezoidal();
            let allWallsTrapezoidal: boolean = firstWall.isTrapezoidal();
            for (let i = 1; i < selectedWalls.length; i++) {
                if (!selectedWalls[i].isTrapezoidal()) {
                    allWallsTrapezoidal = false;
                } else {
                    allWallsRectangular = false;
                }
            }
            if (allWallsRectangular) {
                this.setShape(WallController.WallShape.RECTANGULAR_WALL);
            } else if (allWallsTrapezoidal) {
                this.setShape(WallController.WallShape.SLOPING_WALL);
            } else {
                this.setShape(null);
            }
            let thickness: number | null = firstWall.getThickness();
            for (let i = 1; i < selectedWalls.length; i++) {
                if (thickness !== selectedWalls[i].getThickness()) {
                    thickness = null;
                    break;
                }
            }
            this.setThickness(thickness);
            let arcExtent: number | null = firstWall.getArcExtent();
            if (arcExtent != null) {
                for (let i = 1; i < selectedWalls.length; i++) {
                    if (!Object.is(arcExtent, selectedWalls[i].getArcExtent())) {
                        arcExtent = null;
                        break;
                    }
                }
            }
            if (arcExtent != null) {
                this.setArcExtentInDegrees(Math.fround(Math.toDegrees(arcExtent))); // (float)Math.toDegrees, the bridge of Java's constant (item 6, V2-T6-1)
            } else {
                this.setArcExtentInDegrees(selectedWalls.length === 1 ? 0 : null);
            }
        }
    }

    /** Sets the edited abscissa of the start point, a Java <code>Float</code> (defect 381). */
    public setXStart(xStart: number | null): void {
        if (xStart != null) {
            xStart = Math.fround(xStart);
        }
        if (!Object.is(xStart, this.xStart)) {
            const oldXStart = this.xStart;
            this.xStart = xStart;
            this.propertyChangeSupport.firePropertyChange("X_START", oldXStart, xStart);
            this.updateLength();
            this.updateDistanceToEndPoint();
        }
    }

    /** Returns the edited abscissa of the start point. */
    public getXStart(): number | null {
        return this.xStart;
    }

    /** Sets the edited ordinate of the start point. */
    public setYStart(yStart: number | null): void {
        if (yStart != null) {
            yStart = Math.fround(yStart);
        }
        if (!Object.is(yStart, this.yStart)) {
            const oldYStart = this.yStart;
            this.yStart = yStart;
            this.propertyChangeSupport.firePropertyChange("Y_START", oldYStart, yStart);
            this.updateLength();
            this.updateDistanceToEndPoint();
        }
    }

    /** Returns the edited ordinate of the start point. */
    public getYStart(): number | null {
        return this.yStart;
    }

    /**
     * Sets the edited abscissa of the end point. <code>fresh</code> is true for the values Java hands as new <code>Float</code> boxes (the
     * <code>(float)(...)</code> of <code>setLength</code> and <code>setDistanceToEndPoint</code>): the body runs even for a value that
     * the end point already has (defect 384).
     */
    public setXEnd(xEnd: number | null, fresh: boolean = false): void {
        if (xEnd != null) {
            xEnd = Math.fround(xEnd);
        }
        if (fresh || !Object.is(xEnd, this.xEnd)) {
            const oldXEnd = this.xEnd;
            this.xEnd = xEnd;
            this.propertyChangeSupport.firePropertyChange("X_END", oldXEnd, xEnd);
            this.updateLength();
            this.updateDistanceToEndPoint();
        }
    }

    /** Returns the edited abscissa of the end point. */
    public getXEnd(): number | null {
        return this.xEnd;
    }

    /** Sets the edited ordinate of the end point (<code>fresh</code> as for <code>setXEnd</code>). */
    public setYEnd(yEnd: number | null, fresh: boolean = false): void {
        if (yEnd != null) {
            yEnd = Math.fround(yEnd);
        }
        if (fresh || !Object.is(yEnd, this.yEnd)) {
            const oldYEnd = this.yEnd;
            this.yEnd = yEnd;
            this.propertyChangeSupport.firePropertyChange("Y_END", oldYEnd, yEnd);
            this.updateLength();
            this.updateDistanceToEndPoint();
        }
    }

    /** Returns the edited ordinate of the end point. */
    public getYEnd(): number | null {
        return this.yEnd;
    }

    /** Updates the edited length after its coordinates change. */
    private updateLength(): void {
        const xStart = this.getXStart();
        const yStart = this.getYStart();
        const xEnd = this.getXEnd();
        const yEnd = this.getYEnd();
        if (xStart != null && yStart != null && xEnd != null && yEnd != null) {
            const wall = new Wall(xStart, yStart, xEnd, yEnd, 0, 0);
            const arcExtent = this.getArcExtentInDegrees();
            if (arcExtent != null) {
                wall.setArcExtent(Math.fround(Math.toRadians(arcExtent)));
            }
            this.setLength(wall.getLength(), false);
        } else {
            this.setLength(null, false);
        }
    }

    /**
     * Sets the edited length, a Java <code>Float</code> (defect 381), and updates the coordinates of the end point if
     * <code>updateEndPoint</code> is <code>true</code> (Java's public <code>setLength(Float)</code> is the private <code>setLength(Float, true)</code>).
     */
    public setLength(length: number | null, updateEndPoint: boolean = true): void {
        if (length != null) {
            length = Math.fround(length);
        }
        if (!Object.is(length, this.length)) {
            const oldLength = this.length;
            this.length = length;
            this.propertyChangeSupport.firePropertyChange("LENGTH", oldLength, length);

            if (updateEndPoint) {
                const xStart = this.getXStart();
                const yStart = this.getYStart();
                const xEnd = this.getXEnd();
                const yEnd = this.getYEnd();
                if (xStart != null && yStart != null && xEnd != null && yEnd != null && length != null) {
                    if (this.getArcExtentInDegrees() === 0) {
                        // float differences before atan2 (defect 385), the end point a fresh box (defect 384)
                        const wallAngle = Math.atan2(Math.fround(yStart - yEnd), Math.fround(xEnd - xStart));
                        this.setXEnd(xStart + length * Math.cos(wallAngle), true);
                        this.setYEnd(yStart - length * Math.sin(wallAngle), true);
                    } else {
                        throw new UnsupportedOperationException("Computing end point of a round wall from its length not supported");
                    }
                } else {
                    this.setXEnd(null);
                    this.setYEnd(null);
                }
            }
        }
    }

    /** Returns the edited length. */
    public getLength(): number | null {
        return this.length;
    }

    /** Updates the edited distance to end point after its coordinates change. */
    private updateDistanceToEndPoint(): void {
        const xStart = this.getXStart();
        const yStart = this.getYStart();
        const xEnd = this.getXEnd();
        const yEnd = this.getYEnd();
        if (xStart != null && yStart != null && xEnd != null && yEnd != null) {
            this.setDistanceToEndPoint(java.awt.geom.Point2D.distance(xStart, yStart, xEnd, yEnd), false);
        } else {
            this.setDistanceToEndPoint(null, false);
        }
    }

    /**
     * Sets the edited distance to end point, a Java <code>Float</code> (defect 381), and updates the coordinates of the end point if
     * <code>updateEndPoint</code> is <code>true</code> (Java's public <code>setDistanceToEndPoint(Float)</code> is the private
     * <code>setDistanceToEndPoint(Float, true)</code>).
     */
    public setDistanceToEndPoint(distanceToEndPoint: number | null, updateEndPoint: boolean = true): void {
        if (distanceToEndPoint != null) {
            distanceToEndPoint = Math.fround(distanceToEndPoint);
        }
        if (!Object.is(distanceToEndPoint, this.distanceToEndPoint)) {
            const oldDistance = this.distanceToEndPoint;
            this.distanceToEndPoint = distanceToEndPoint;
            this.propertyChangeSupport.firePropertyChange("DISTANCE_TO_END_POINT", oldDistance, distanceToEndPoint);

            if (updateEndPoint) {
                const xStart = this.getXStart();
                const yStart = this.getYStart();
                const xEnd = this.getXEnd();
                const yEnd = this.getYEnd();
                if (xStart != null && yStart != null && xEnd != null && yEnd != null && distanceToEndPoint != null) {
                    const wallAngle = Math.atan2(Math.fround(yStart - yEnd), Math.fround(xEnd - xStart));
                    this.setXEnd(xStart + distanceToEndPoint * Math.cos(wallAngle), true);
                    this.setYEnd(yStart - distanceToEndPoint * Math.sin(wallAngle), true);
                } else {
                    this.setXEnd(null);
                    this.setYEnd(null);
                }
            }
        }
    }

    /** Returns the edited distance to end point. */
    public getDistanceToEndPoint(): number | null {
        return this.distanceToEndPoint;
    }

    /** Sets whether the point coordinates can be be edited or not. */
    public setEditablePoints(editablePoints: boolean): void {
        if (editablePoints !== this.editablePoints) {
            this.editablePoints = editablePoints;
            this.propertyChangeSupport.firePropertyChange("EDITABLE_POINTS", !editablePoints, editablePoints);
        }
    }

    /** Returns whether the point coordinates can be be edited or not. */
    public isEditablePoints(): boolean {
        return this.editablePoints;
    }

    /** Sets the edited color of the left side. */
    public setLeftSideColor(leftSideColor: number | null): void {
        if (leftSideColor !== this.leftSideColor) {
            const oldLeftSideColor = this.leftSideColor;
            this.leftSideColor = leftSideColor;
            this.propertyChangeSupport.firePropertyChange("LEFT_SIDE_COLOR", oldLeftSideColor, leftSideColor);

            this.setLeftSidePaint(WallController.WallPaint.COLORED);
        }
    }

    /** Returns the edited color of the left side. */
    public getLeftSideColor(): number | null {
        return this.leftSideColor;
    }

    /** Sets whether the left side is colored, textured or unknown painted. */
    public setLeftSidePaint(leftSidePaint: WallController.WallPaint | null): void {
        if (leftSidePaint !== this.leftSidePaint) {
            const oldLeftSidePaint = this.leftSidePaint;
            this.leftSidePaint = leftSidePaint;
            this.propertyChangeSupport.firePropertyChange("LEFT_SIDE_PAINT", oldLeftSidePaint, leftSidePaint);
        }
    }

    /** Returns whether the left side is colored, textured or unknown painted. */
    public getLeftSidePaint(): WallController.WallPaint | null {
        return this.leftSidePaint;
    }

    /** Sets the edited left side shininess, a Java <code>Float</code> (defect 381). */
    public setLeftSideShininess(leftSideShininess: number | null): void {
        if (leftSideShininess != null) {
            leftSideShininess = Math.fround(leftSideShininess);
        }
        if (!Object.is(leftSideShininess, this.leftSideShininess)) {
            const oldLeftSideShininess = this.leftSideShininess;
            this.leftSideShininess = leftSideShininess;
            this.propertyChangeSupport.firePropertyChange("LEFT_SIDE_SHININESS", oldLeftSideShininess, leftSideShininess);
        }
    }

    /** Returns the edited left side shininess. */
    public getLeftSideShininess(): number | null {
        return this.leftSideShininess;
    }

    /** Sets the edited color of the right side. */
    public setRightSideColor(rightSideColor: number | null): void {
        if (rightSideColor !== this.rightSideColor) {
            const oldRightSideColor = this.rightSideColor;
            this.rightSideColor = rightSideColor;
            this.propertyChangeSupport.firePropertyChange("RIGHT_SIDE_COLOR", oldRightSideColor, rightSideColor);

            this.setRightSidePaint(WallController.WallPaint.COLORED);
        }
    }

    /** Returns the edited color of the right side. */
    public getRightSideColor(): number | null {
        return this.rightSideColor;
    }

    /** Sets whether the right side is colored, textured or unknown painted. */
    public setRightSidePaint(rightSidePaint: WallController.WallPaint | null): void {
        if (rightSidePaint !== this.rightSidePaint) {
            const oldRightSidePaint = this.rightSidePaint;
            this.rightSidePaint = rightSidePaint;
            this.propertyChangeSupport.firePropertyChange("RIGHT_SIDE_PAINT", oldRightSidePaint, rightSidePaint);
        }
    }

    /** Returns whether the right side is colored, textured or unknown painted. */
    public getRightSidePaint(): WallController.WallPaint | null {
        return this.rightSidePaint;
    }

    /** Sets the edited right side shininess, a Java <code>Float</code> (defect 381). */
    public setRightSideShininess(rightSideShininess: number | null): void {
        if (rightSideShininess != null) {
            rightSideShininess = Math.fround(rightSideShininess);
        }
        if (!Object.is(rightSideShininess, this.rightSideShininess)) {
            const oldRightSideShininess = this.rightSideShininess;
            this.rightSideShininess = rightSideShininess;
            this.propertyChangeSupport.firePropertyChange("RIGHT_SIDE_SHININESS", oldRightSideShininess, rightSideShininess);
        }
    }

    /** Returns the edited right side shininess. */
    public getRightSideShininess(): number | null {
        return this.rightSideShininess;
    }

    /** Sets the pattern of edited wall in plan, and notifies listeners of this change. */
    public setPattern(pattern: TextureImage | null): void {
        if (this.pattern !== pattern) {
            const oldPattern = this.pattern;
            this.pattern = pattern;
            this.propertyChangeSupport.firePropertyChange("PATTERN", oldPattern, pattern);
        }
    }

    /** Returns the pattern of edited wall in plan. */
    public getPattern(): TextureImage | null {
        return this.pattern;
    }

    /** Sets the edited top color in the 3D view. */
    public setTopColor(topColor: number | null): void {
        if (topColor !== this.topColor) {
            const oldTopColor = this.topColor;
            this.topColor = topColor;
            this.propertyChangeSupport.firePropertyChange("TOP_COLOR", oldTopColor, topColor);
        }
    }

    /** Returns the edited top color in the 3D view. */
    public getTopColor(): number | null {
        return this.topColor;
    }

    /** Sets whether the top of the wall in the 3D view uses default rendering, is colored, or unknown painted. */
    public setTopPaint(topPaint: WallController.WallPaint | null): void {
        if (topPaint !== this.topPaint) {
            const oldTopPaint = this.topPaint;
            this.topPaint = topPaint;
            this.propertyChangeSupport.firePropertyChange("TOP_PAINT", oldTopPaint, topPaint);
        }
    }

    /** Returns whether the top of the wall in the 3D view uses default rendering, is colored, or unknown painted. */
    public getTopPaint(): WallController.WallPaint | null {
        return this.topPaint;
    }

    /** Sets whether the edited wall is a rectangular wall, a sloping wall or unknown. */
    public setShape(shape: WallController.WallShape | null): void {
        if (shape !== this.shape) {
            const oldShape = this.shape;
            this.shape = shape;
            this.propertyChangeSupport.firePropertyChange("SHAPE", oldShape, shape);

            if (shape === WallController.WallShape.RECTANGULAR_WALL) {
                if (this.rectangularWallHeight != null) {
                    this.getLeftSideBaseboardController().setMaxHeight(this.rectangularWallHeight);
                    this.getRightSideBaseboardController().setMaxHeight(this.rectangularWallHeight);
                }
            } else if (shape === WallController.WallShape.SLOPING_WALL) {
                if (this.slopingWallHeightAtStart != null
                    && this.sloppingWallHeightAtEnd != null) {
                    const baseboardMaxHeight = Math.max(this.sloppingWallHeightAtEnd, this.slopingWallHeightAtStart);
                    this.getLeftSideBaseboardController().setMaxHeight(baseboardMaxHeight);
                    this.getRightSideBaseboardController().setMaxHeight(baseboardMaxHeight);
                } else if (this.slopingWallHeightAtStart != null) {
                    this.getLeftSideBaseboardController().setMaxHeight(this.slopingWallHeightAtStart);
                    this.getRightSideBaseboardController().setMaxHeight(this.slopingWallHeightAtStart);
                } else if (this.sloppingWallHeightAtEnd != null) {
                    this.getLeftSideBaseboardController().setMaxHeight(this.sloppingWallHeightAtEnd);
                    this.getRightSideBaseboardController().setMaxHeight(this.sloppingWallHeightAtEnd);
                }
            }
        }
    }

    /** Returns whether the edited wall is a rectangular wall, a sloping wall or unknown. */
    public getShape(): WallController.WallShape | null {
        return this.shape;
    }

    /** Sets the edited height of a rectangular wall, a Java <code>Float</code> (defect 381). */
    public setRectangularWallHeight(rectangularWallHeight: number | null): void {
        if (rectangularWallHeight != null) {
            rectangularWallHeight = Math.fround(rectangularWallHeight);
        }
        if (!Object.is(rectangularWallHeight, this.rectangularWallHeight)) {
            const oldRectangularWallHeight = this.rectangularWallHeight;
            this.rectangularWallHeight = rectangularWallHeight;
            this.propertyChangeSupport.firePropertyChange("RECTANGULAR_WALL_HEIGHT", oldRectangularWallHeight, rectangularWallHeight);

            this.setShape(WallController.WallShape.RECTANGULAR_WALL);
            if (rectangularWallHeight != null) {
                this.getLeftSideBaseboardController().setMaxHeight(rectangularWallHeight);
                this.getRightSideBaseboardController().setMaxHeight(rectangularWallHeight);
            }
        }
    }

    /** Returns the edited height of a rectangular wall. */
    public getRectangularWallHeight(): number | null {
        return this.rectangularWallHeight;
    }

    /** Sets the edited height at start of a sloping wall, a Java <code>Float</code> (defect 381). */
    public setSlopingWallHeightAtStart(slopingWallHeightAtStart: number | null): void {
        if (slopingWallHeightAtStart != null) {
            slopingWallHeightAtStart = Math.fround(slopingWallHeightAtStart);
        }
        if (!Object.is(slopingWallHeightAtStart, this.slopingWallHeightAtStart)) {
            const oldSlopingHeightHeightAtStart = this.slopingWallHeightAtStart;
            this.slopingWallHeightAtStart = slopingWallHeightAtStart;
            this.propertyChangeSupport.firePropertyChange("SLOPING_WALL_HEIGHT_AT_START", oldSlopingHeightHeightAtStart, slopingWallHeightAtStart);

            this.setShape(WallController.WallShape.SLOPING_WALL);
            if (slopingWallHeightAtStart != null) {
                let baseboardMaxHeight = this.sloppingWallHeightAtEnd != null
                    ? Math.max(this.sloppingWallHeightAtEnd, slopingWallHeightAtStart)
                    : slopingWallHeightAtStart;
                baseboardMaxHeight = Math.max(baseboardMaxHeight, this.preferences.getLengthUnit().getMinimumLength());
                this.getLeftSideBaseboardController().setMaxHeight(baseboardMaxHeight);
                this.getRightSideBaseboardController().setMaxHeight(baseboardMaxHeight);
            }
        }
    }

    /** Returns the edited height at start of a sloping wall. */
    public getSlopingWallHeightAtStart(): number | null {
        return this.slopingWallHeightAtStart;
    }

    /** Sets the edited height at end of a sloping wall, a Java <code>Float</code> (defect 381). */
    public setSlopingWallHeightAtEnd(sloppingWallHeightAtEnd: number | null): void {
        if (sloppingWallHeightAtEnd != null) {
            sloppingWallHeightAtEnd = Math.fround(sloppingWallHeightAtEnd);
        }
        if (!Object.is(sloppingWallHeightAtEnd, this.sloppingWallHeightAtEnd)) {
            const oldSlopingWallHeightAtEnd = this.sloppingWallHeightAtEnd;
            this.sloppingWallHeightAtEnd = sloppingWallHeightAtEnd;
            this.propertyChangeSupport.firePropertyChange("SLOPING_WALL_HEIGHT_AT_END", oldSlopingWallHeightAtEnd, sloppingWallHeightAtEnd);

            this.setShape(WallController.WallShape.SLOPING_WALL);
            if (sloppingWallHeightAtEnd != null) {
                let baseboardMaxHeight = this.slopingWallHeightAtStart != null
                    ? Math.max(this.slopingWallHeightAtStart, sloppingWallHeightAtEnd)
                    : sloppingWallHeightAtEnd;
                baseboardMaxHeight = Math.max(baseboardMaxHeight, this.preferences.getLengthUnit().getMinimumLength());
                this.getLeftSideBaseboardController().setMaxHeight(baseboardMaxHeight);
                this.getRightSideBaseboardController().setMaxHeight(baseboardMaxHeight);
            }
        }
    }

    /** Returns the edited height at end of a sloping wall. */
    public getSlopingWallHeightAtEnd(): number | null {
        return this.sloppingWallHeightAtEnd;
    }

    /** Sets the edited thickness, a Java <code>Float</code> (defect 381). */
    public setThickness(thickness: number | null): void {
        if (thickness != null) {
            thickness = Math.fround(thickness);
        }
        if (!Object.is(thickness, this.thickness)) {
            const oldThickness = this.thickness;
            this.thickness = thickness;
            this.propertyChangeSupport.firePropertyChange("THICKNESS", oldThickness, thickness);
        }
    }

    /** Returns the edited thickness. */
    public getThickness(): number | null {
        return this.thickness;
    }

    /** Sets the edited arc extent, a Java <code>Float</code> (defect 381). */
    public setArcExtentInDegrees(arcExtentInDegrees: number | null): void {
        if (arcExtentInDegrees != null) {
            arcExtentInDegrees = Math.fround(arcExtentInDegrees);
        }
        if (!Object.is(arcExtentInDegrees, this.arcExtentInDegrees)) {
            const oldArcExtent = this.arcExtentInDegrees;
            this.arcExtentInDegrees = arcExtentInDegrees;
            this.propertyChangeSupport.firePropertyChange("ARC_EXTENT_IN_DEGREES", oldArcExtent, arcExtentInDegrees);
        }
    }

    /** Returns the edited arc extent. */
    public getArcExtentInDegrees(): number | null {
        return this.arcExtentInDegrees;
    }

    /** Returns the length of wall after applying the edited arc extent. */
    public getArcLength(): number | null {
        const xStart = this.getXStart();
        const yStart = this.getYStart();
        const xEnd = this.getXEnd();
        const yEnd = this.getYEnd();
        const arcExtentInDegrees = this.getArcExtentInDegrees();
        if (xStart != null && yStart != null && xEnd != null && yEnd != null && arcExtentInDegrees != null) {
            const wall = new Wall(xStart, yStart, xEnd, yEnd, 0.00001, 0);
            wall.setArcExtent(Math.fround(Math.toRadians(arcExtentInDegrees)));
            return wall.getLength();
        } else {
            return null;
        }
    }

    /** Controls the modification of selected walls in edited home. */
    public modifyWalls(): void {
        const oldSelection: Selectable[] = this.home.getSelectedItems();
        const selectedWalls: Wall[] = Home.getWallsSubList(oldSelection);
        if (selectedWalls.length !== 0) {
            const xStart: number | null = this.getXStart();
            const yStart: number | null = this.getYStart();
            const xEnd: number | null = this.getXEnd();
            const yEnd: number | null = this.getYEnd();
            const leftSidePaint: WallController.WallPaint | null = this.getLeftSidePaint();
            const leftSideColor: number | null = leftSidePaint === WallController.WallPaint.COLORED ? this.getLeftSideColor() : null;
            const leftSideTexture: HomeTexture | null = leftSidePaint === WallController.WallPaint.TEXTURED ? this.getLeftSideTextureController().getTexture() : null;
            const leftSideShininess: number | null = this.getLeftSideShininess();
            const leftSideBaseboardVisible: boolean | null = this.getLeftSideBaseboardController().getVisible();
            const leftSideBaseboardThickness: number | null = this.getLeftSideBaseboardController().getThickness();
            let leftSideBaseboardHeight: number | null = this.getLeftSideBaseboardController().getHeight();
            const leftSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint | null = this.getLeftSideBaseboardController().getPaint();
            const leftSideBaseboardColor: number | null = leftSideBaseboardPaint === BaseboardChoiceController.BaseboardPaint.COLORED ? this.getLeftSideBaseboardController().getColor() : null;
            const leftSideBaseboardTexture: HomeTexture | null = leftSideBaseboardPaint === BaseboardChoiceController.BaseboardPaint.TEXTURED ? this.getLeftSideBaseboardController().getTextureController().getTexture() : null;
            const rightSidePaint: WallController.WallPaint | null = this.getRightSidePaint();
            const rightSideColor: number | null = rightSidePaint === WallController.WallPaint.COLORED ? this.getRightSideColor() : null;
            const rightSideTexture: HomeTexture | null = rightSidePaint === WallController.WallPaint.TEXTURED ? this.getRightSideTextureController().getTexture() : null;
            const rightSideShininess: number | null = this.getRightSideShininess();
            const rightSideBaseboardVisible: boolean | null = this.getRightSideBaseboardController().getVisible();
            const rightSideBaseboardThickness: number | null = this.getRightSideBaseboardController().getThickness();
            let rightSideBaseboardHeight: number | null = this.getRightSideBaseboardController().getHeight();
            const rightSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint | null = this.getRightSideBaseboardController().getPaint();
            const rightSideBaseboardColor: number | null = rightSideBaseboardPaint === BaseboardChoiceController.BaseboardPaint.COLORED ? this.getRightSideBaseboardController().getColor() : null;
            const rightSideBaseboardTexture: HomeTexture | null = rightSideBaseboardPaint === BaseboardChoiceController.BaseboardPaint.TEXTURED ? this.getRightSideBaseboardController().getTextureController().getTexture() : null;
            const pattern: TextureImage | null = this.getPattern();
            const modifiedTopColor: boolean = this.getTopPaint() != null;
            const topColor: number | null = this.getTopPaint() === WallController.WallPaint.COLORED ? this.getTopColor() : null;
            const thickness: number | null = this.getThickness();
            let arcExtent: number | null = this.getArcExtentInDegrees();
            if (arcExtent != null) {
                arcExtent = Math.fround(Math.toRadians(arcExtent)); // (float)Math.toRadians (defect 386)
            }
            let height: number | null;
            if (this.getShape() === WallController.WallShape.SLOPING_WALL) {
                height = this.getSlopingWallHeightAtStart();
            } else if (this.getShape() === WallController.WallShape.RECTANGULAR_WALL) {
                height = this.getRectangularWallHeight();
            } else {
                height = null;
            }
            let heightAtEnd: number | null;
            if (this.getShape() === WallController.WallShape.SLOPING_WALL) {
                heightAtEnd = this.getSlopingWallHeightAtEnd();
            } else if (this.getShape() === WallController.WallShape.RECTANGULAR_WALL) {
                heightAtEnd = this.getRectangularWallHeight();
            } else {
                heightAtEnd = null;
            }
            if (height != null && heightAtEnd != null) {
                const maxHeight: number = Math.max(height, heightAtEnd);
                if (leftSideBaseboardHeight != null) {
                    leftSideBaseboardHeight = Math.min(leftSideBaseboardHeight, maxHeight);
                }
                if (rightSideBaseboardHeight != null) {
                    rightSideBaseboardHeight = Math.min(rightSideBaseboardHeight, maxHeight);
                }
            }
            const modifiedWalls: WallController.ModifiedWall[] = [];
            for (let i = 0; i < selectedWalls.length; i++) {
                modifiedWalls.push(new WallController.ModifiedWall(selectedWalls[i]));
            }
            WallController.doModifyWalls(
                modifiedWalls, this.preferences.getNewWallBaseboardThickness(), this.preferences.getNewWallBaseboardHeight(), xStart, yStart, xEnd,
                yEnd, leftSidePaint, leftSideColor, leftSideTexture, leftSideShininess, leftSideBaseboardVisible, leftSideBaseboardThickness,
                leftSideBaseboardHeight, leftSideBaseboardPaint, leftSideBaseboardColor, leftSideBaseboardTexture, rightSidePaint, rightSideColor,
                rightSideTexture, rightSideShininess, rightSideBaseboardVisible, rightSideBaseboardThickness, rightSideBaseboardHeight,
                rightSideBaseboardPaint, rightSideBaseboardColor, rightSideBaseboardTexture, pattern, modifiedTopColor, topColor, height,
                heightAtEnd, thickness, arcExtent);
            if (this.undoSupport != null) {
                const undoableEdit = new WallController.WallsModificationUndoableEdit(
                    this.home, this.preferences, oldSelection.slice(0), modifiedWalls, this.preferences.getNewWallBaseboardThickness(),
                    this.preferences.getNewWallBaseboardHeight(), xStart, yStart, xEnd, yEnd, leftSidePaint, leftSideColor, leftSideTexture,
                    leftSideShininess, leftSideBaseboardVisible, leftSideBaseboardThickness, leftSideBaseboardHeight, leftSideBaseboardPaint,
                    leftSideBaseboardColor, leftSideBaseboardTexture, rightSidePaint, rightSideColor, rightSideTexture, rightSideShininess,
                    rightSideBaseboardVisible, rightSideBaseboardThickness, rightSideBaseboardHeight, rightSideBaseboardPaint, rightSideBaseboardColor,
                    rightSideBaseboardTexture, pattern, modifiedTopColor, topColor, height, heightAtEnd, thickness, arcExtent);
                this.undoSupport.postEdit(undoableEdit);
            }
        }
    }

    /** Modifies walls properties with the values in parameter; public (Java's private static) because the undoable edit calls it. */
    public static doModifyWalls(modifiedWalls: WallController.ModifiedWall[],
        newWallBaseboardThickness: number, newWallBaseboardHeight: number, xStart: number | null, yStart: number | null, xEnd: number | null,
        yEnd: number | null, leftSidePaint: WallController.WallPaint | null, leftSideColor: number | null, leftSideTexture: HomeTexture | null,
        leftSideShininess: number | null, leftSideBaseboardVisible: boolean | null, leftSideBaseboardThickness: number | null,
        leftSideBaseboardHeight: number | null, leftSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint | null,
        leftSideBaseboardColor: number | null, leftSideBaseboardTexture: HomeTexture | null, rightSidePaint: WallController.WallPaint | null,
        rightSideColor: number | null, rightSideTexture: HomeTexture | null, rightSideShininess: number | null,
        rightSideBaseboardVisible: boolean | null, rightSideBaseboardThickness: number | null, rightSideBaseboardHeight: number | null,
        rightSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint | null, rightSideBaseboardColor: number | null,
        rightSideBaseboardTexture: HomeTexture | null, pattern: TextureImage | null, modifiedTopColor: boolean, topColor: number | null,
        height: number | null, heightAtEnd: number | null, thickness: number | null, arcExtent: number | null): void {
        for (const modifiedWall of modifiedWalls) {
            const wall: Wall = modifiedWall.getWall();
            WallController.moveWallPoints(wall, xStart, yStart, xEnd, yEnd);
            if (leftSidePaint != null) {
                switch (leftSidePaint) {
                case WallController.WallPaint.DEFAULT:
                    wall.setLeftSideColor(null);
                    wall.setLeftSideTexture(null);
                    break;
                case WallController.WallPaint.COLORED:
                    if (leftSideColor != null) {
                        wall.setLeftSideColor(leftSideColor);
                    }
                    wall.setLeftSideTexture(null);
                    break;
                case WallController.WallPaint.TEXTURED:
                    wall.setLeftSideColor(null);
                    if (leftSideTexture != null) {
                        wall.setLeftSideTexture(leftSideTexture);
                    }
                    break;
                }
            }
            if (leftSideShininess != null) {
                wall.setLeftSideShininess(leftSideShininess);
            }
            if (leftSideBaseboardVisible === false) {
                wall.setLeftSideBaseboard(null);
            } else {
                const baseboard: Baseboard | null = wall.getLeftSideBaseboard();
                if (leftSideBaseboardVisible === true || baseboard != null) {
                    const baseboardThickness: number | null = baseboard != null ? baseboard.getThickness() : newWallBaseboardThickness;
                    const baseboardHeight: number | null = baseboard != null ? baseboard.getHeight() : newWallBaseboardHeight;
                    let baseboardColor: number | null = baseboard != null ? baseboard.getColor() : null;
                    let baseboardTexture: HomeTexture | null = baseboard != null ? baseboard.getTexture() : null;
                    if (leftSideBaseboardPaint != null) {
                        switch (leftSideBaseboardPaint) {
                        case BaseboardChoiceController.BaseboardPaint.DEFAULT:
                            baseboardColor = null;
                            baseboardTexture = null;
                            break;
                        case BaseboardChoiceController.BaseboardPaint.COLORED:
                            if (leftSideBaseboardColor != null) {
                                baseboardColor = leftSideBaseboardColor;
                            }
                            baseboardTexture = null;
                            break;
                        case BaseboardChoiceController.BaseboardPaint.TEXTURED:
                            baseboardColor = null;
                            if (leftSideBaseboardTexture != null) {
                                baseboardTexture = leftSideBaseboardTexture;
                            }
                            break;
                        }
                    }
                    wall.setLeftSideBaseboard(Baseboard.getInstance(leftSideBaseboardThickness != null ? leftSideBaseboardThickness : baseboardThickness, leftSideBaseboardHeight != null ? leftSideBaseboardHeight : baseboardHeight, baseboardColor, baseboardTexture));
                }
            }
            if (rightSidePaint != null) {
                switch (rightSidePaint) {
                case WallController.WallPaint.DEFAULT:
                    wall.setRightSideColor(null);
                    wall.setRightSideTexture(null);
                    break;
                case WallController.WallPaint.COLORED:
                    if (rightSideColor != null) {
                        wall.setRightSideColor(rightSideColor);
                    }
                    wall.setRightSideTexture(null);
                    break;
                case WallController.WallPaint.TEXTURED:
                    wall.setRightSideColor(null);
                    if (rightSideTexture != null) {
                        wall.setRightSideTexture(rightSideTexture);
                    }
                    break;
                }
            }
            if (rightSideShininess != null) {
                wall.setRightSideShininess(rightSideShininess);
            }
            if (rightSideBaseboardVisible === false) {
                wall.setRightSideBaseboard(null);
            } else {
                const baseboard: Baseboard | null = wall.getRightSideBaseboard();
                if (rightSideBaseboardVisible === true || baseboard != null) {
                    const baseboardThickness: number | null = baseboard != null ? baseboard.getThickness() : newWallBaseboardThickness;
                    const baseboardHeight: number | null = baseboard != null ? baseboard.getHeight() : newWallBaseboardHeight;
                    let baseboardColor: number | null = baseboard != null ? baseboard.getColor() : null;
                    let baseboardTexture: HomeTexture | null = baseboard != null ? baseboard.getTexture() : null;
                    if (rightSideBaseboardPaint != null) {
                        switch (rightSideBaseboardPaint) {
                        case BaseboardChoiceController.BaseboardPaint.DEFAULT:
                            baseboardColor = null;
                            baseboardTexture = null;
                            break;
                        case BaseboardChoiceController.BaseboardPaint.COLORED:
                            if (rightSideBaseboardColor != null) {
                                baseboardColor = rightSideBaseboardColor;
                            }
                            baseboardTexture = null;
                            break;
                        case BaseboardChoiceController.BaseboardPaint.TEXTURED:
                            baseboardColor = null;
                            if (rightSideBaseboardTexture != null) {
                                baseboardTexture = rightSideBaseboardTexture;
                            }
                            break;
                        }
                    }
                    wall.setRightSideBaseboard(Baseboard.getInstance(rightSideBaseboardThickness != null ? rightSideBaseboardThickness : baseboardThickness, rightSideBaseboardHeight != null ? rightSideBaseboardHeight : baseboardHeight, baseboardColor, baseboardTexture));
                }
            }
            if (pattern != null) {
                wall.setPattern(pattern);
            }
            if (modifiedTopColor) {
                wall.setTopColor(topColor);
            }
            if (height != null) {
                wall.setHeight(height);
                if (heightAtEnd != null) {
                    if (Object.is(heightAtEnd, height)) { // Float.equals (defect 382)
                        wall.setHeightAtEnd(null);
                    } else {
                        wall.setHeightAtEnd(heightAtEnd);
                    }
                }
            }
            if (thickness != null) {
                wall.setThickness(thickness);
            }
            if (arcExtent != null) {
                if (arcExtent === 0) {
                    wall.setArcExtent(null);
                } else {
                    wall.setArcExtent(arcExtent);
                }
            }
        }
    }

    /** Restores wall properties from the values stored in <code>modifiedWalls</code>; public (Java's private static) because the undoable edit calls it. */
    public static undoModifyWalls(modifiedWalls: WallController.ModifiedWall[]): void {
        for (const modifiedWall of modifiedWalls) {
            const wall = modifiedWall.getWall();
            WallController.moveWallPoints(wall, modifiedWall.getXStart(), modifiedWall.getYStart(),
                modifiedWall.getXEnd(), modifiedWall.getYEnd());
            wall.setLeftSideColor(modifiedWall.getLeftSideColor());
            wall.setLeftSideTexture(modifiedWall.getLeftSideTexture());
            wall.setLeftSideShininess(modifiedWall.getLeftSideShininess());
            wall.setLeftSideBaseboard(modifiedWall.getLeftSideBaseboard());
            wall.setRightSideColor(modifiedWall.getRightSideColor());
            wall.setRightSideTexture(modifiedWall.getRightSideTexture());
            wall.setRightSideShininess(modifiedWall.getRightSideShininess());
            wall.setRightSideBaseboard(modifiedWall.getRightSideBaseboard());
            wall.setPattern(modifiedWall.getPattern());
            wall.setTopColor(modifiedWall.getTopColor());
            wall.setHeight(modifiedWall.getHeight());
            wall.setHeightAtEnd(modifiedWall.getHeightAtEnd());
            wall.setThickness(modifiedWall.getThickness());
            wall.setArcExtent(modifiedWall.getArcExtent());
        }
    }

    /** Moves the points of <code>wall</code> and of the walls joined to it; public (Java's private static) because <code>undoModifyWalls</code> calls it. */
    public static moveWallPoints(wall: Wall, xStart: number | null, yStart: number | null, xEnd: number | null, yEnd: number | null): void {
        const wallAtStart: Wall | null = wall.getWallAtStart();
        if (xStart != null) {
            wall.setXStart(xStart);
            if (wallAtStart != null) {
                if (wallAtStart.getWallAtStart() === wall) {
                    wallAtStart.setXStart(xStart);
                } else if (wallAtStart.getWallAtEnd() === wall) {
                    wallAtStart.setXEnd(xStart);
                }
            }
        }
        if (yStart != null) {
            wall.setYStart(yStart);
            if (wallAtStart != null) {
                if (wallAtStart.getWallAtStart() === wall) {
                    wallAtStart.setYStart(yStart);
                } else if (wallAtStart.getWallAtEnd() === wall) {
                    wallAtStart.setYEnd(yStart);
                }
            }
        }
        const wallAtEnd: Wall | null = wall.getWallAtEnd();
        if (xEnd != null) {
            wall.setXEnd(xEnd);
            if (wallAtEnd != null) {
                if (wallAtEnd.getWallAtStart() === wall) {
                    wallAtEnd.setXStart(xEnd);
                } else if (wallAtEnd.getWallAtEnd() === wall) {
                    wallAtEnd.setXEnd(xEnd);
                }
            }
        }
        if (yEnd != null) {
            wall.setYEnd(yEnd);
            if (wallAtEnd != null) {
                if (wallAtEnd.getWallAtStart() === wall) {
                    wallAtEnd.setYStart(yEnd);
                } else if (wallAtEnd.getWallAtEnd() === wall) {
                    wallAtEnd.setYEnd(yEnd);
                }
            }
        }
    }
}

namespace WallController {
    /** The properties that may be edited by the view associated to this controller. */
    export type Property = "X_START" | "Y_START" | "X_END" | "Y_END" | "LENGTH" | "DISTANCE_TO_END_POINT" | "EDITABLE_POINTS"
        | "LEFT_SIDE_COLOR" | "LEFT_SIDE_PAINT" | "LEFT_SIDE_SHININESS"
        | "RIGHT_SIDE_COLOR" | "RIGHT_SIDE_PAINT" | "RIGHT_SIDE_SHININESS"
        | "PATTERN" | "TOP_COLOR" | "TOP_PAINT"
        | "SHAPE" | "RECTANGULAR_WALL_HEIGHT" | "SLOPING_WALL_HEIGHT_AT_START" | "SLOPING_WALL_HEIGHT_AT_END"
        | "THICKNESS" | "ARC_EXTENT_IN_DEGREES";

    /** The possible values for {@linkplain WallController#getShape() wall shape}. */
    export enum WallShape {
        RECTANGULAR_WALL, SLOPING_WALL
    }

    /** The possible values for {@linkplain WallController#getLeftSidePaint() wall paint type}. */
    export enum WallPaint {
        DEFAULT, COLORED, TEXTURED
    }

    /**
     * Undoable edit for walls modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     */
    export class WallsModificationUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.WallController.WallsModificationUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly modifiedWalls: ModifiedWall[];

        private readonly newWallBaseboardThickness: number;

        private readonly newWallBaseboardHeight: number;

        private readonly xStart: number | null;

        private readonly yStart: number | null;

        private readonly xEnd: number | null;

        private readonly yEnd: number | null;

        private readonly leftSidePaint: WallController.WallPaint | null;

        private readonly leftSideColor: number | null;

        private readonly leftSideTexture: HomeTexture | null;

        private readonly leftSideShininess: number | null;

        private readonly leftSideBaseboardVisible: boolean | null;

        private readonly leftSideBaseboardThickness: number | null;

        private readonly leftSideBaseboardHeight: number | null;

        private readonly leftSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint | null;

        private readonly leftSideBaseboardColor: number | null;

        private readonly leftSideBaseboardTexture: HomeTexture | null;

        private readonly rightSidePaint: WallController.WallPaint | null;

        private readonly rightSideColor: number | null;

        private readonly rightSideTexture: HomeTexture | null;

        private readonly rightSideShininess: number | null;

        private readonly rightSideBaseboardVisible: boolean | null;

        private readonly rightSideBaseboardThickness: number | null;

        private readonly rightSideBaseboardHeight: number | null;

        private readonly rightSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint | null;

        private readonly rightSideBaseboardColor: number | null;

        private readonly rightSideBaseboardTexture: HomeTexture | null;

        private readonly pattern: TextureImage | null;

        private readonly modifiedTopColor: boolean;

        private readonly topColor: number | null;

        private readonly height: number | null;

        private readonly heightAtEnd: number | null;

        private readonly thickness: number | null;

        private readonly arcExtent: number | null;

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], modifiedWalls: ModifiedWall[],
            newWallBaseboardThickness: number, newWallBaseboardHeight: number, xStart: number | null, yStart: number | null, xEnd: number | null,
            yEnd: number | null, leftSidePaint: WallController.WallPaint | null, leftSideColor: number | null, leftSideTexture: HomeTexture | null,
            leftSideShininess: number | null, leftSideBaseboardVisible: boolean | null, leftSideBaseboardThickness: number | null,
            leftSideBaseboardHeight: number | null, leftSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint | null,
            leftSideBaseboardColor: number | null, leftSideBaseboardTexture: HomeTexture | null, rightSidePaint: WallController.WallPaint | null,
            rightSideColor: number | null, rightSideTexture: HomeTexture | null, rightSideShininess: number | null,
            rightSideBaseboardVisible: boolean | null, rightSideBaseboardThickness: number | null, rightSideBaseboardHeight: number | null,
            rightSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint | null, rightSideBaseboardColor: number | null,
            rightSideBaseboardTexture: HomeTexture | null, pattern: TextureImage | null, modifiedTopColor: boolean, topColor: number | null,
            height: number | null, heightAtEnd: number | null, thickness: number | null, arcExtent: number | null) {
            super(preferences, WallController, "undoModifyWallsName");
            this.home = home;
            this.oldSelection = oldSelection;
            this.modifiedWalls = modifiedWalls;
            this.newWallBaseboardThickness = newWallBaseboardThickness;
            this.newWallBaseboardHeight = newWallBaseboardHeight;
            this.xStart = xStart;
            this.yStart = yStart;
            this.xEnd = xEnd;
            this.yEnd = yEnd;
            this.leftSidePaint = leftSidePaint;
            this.leftSideColor = leftSideColor;
            this.leftSideTexture = leftSideTexture;
            this.leftSideShininess = leftSideShininess;
            this.leftSideBaseboardVisible = leftSideBaseboardVisible;
            this.leftSideBaseboardThickness = leftSideBaseboardThickness;
            this.leftSideBaseboardHeight = leftSideBaseboardHeight;
            this.leftSideBaseboardPaint = leftSideBaseboardPaint;
            this.leftSideBaseboardColor = leftSideBaseboardColor;
            this.leftSideBaseboardTexture = leftSideBaseboardTexture;
            this.rightSidePaint = rightSidePaint;
            this.rightSideColor = rightSideColor;
            this.rightSideTexture = rightSideTexture;
            this.rightSideShininess = rightSideShininess;
            this.rightSideBaseboardVisible = rightSideBaseboardVisible;
            this.rightSideBaseboardThickness = rightSideBaseboardThickness;
            this.rightSideBaseboardHeight = rightSideBaseboardHeight;
            this.rightSideBaseboardPaint = rightSideBaseboardPaint;
            this.rightSideBaseboardColor = rightSideBaseboardColor;
            this.rightSideBaseboardTexture = rightSideBaseboardTexture;
            this.pattern = pattern;
            this.modifiedTopColor = modifiedTopColor;
            this.topColor = topColor;
            this.height = height;
            this.heightAtEnd = heightAtEnd;
            this.thickness = thickness;
            this.arcExtent = arcExtent;
        }

        public undo(): void {
            super.undo();
            WallController.undoModifyWalls(this.modifiedWalls);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            WallController.doModifyWalls(this.modifiedWalls,
                this.newWallBaseboardThickness, this.newWallBaseboardHeight, this.xStart, this.yStart, this.xEnd, this.yEnd, this.leftSidePaint,
                this.leftSideColor, this.leftSideTexture, this.leftSideShininess, this.leftSideBaseboardVisible, this.leftSideBaseboardThickness,
                this.leftSideBaseboardHeight, this.leftSideBaseboardPaint, this.leftSideBaseboardColor, this.leftSideBaseboardTexture,
                this.rightSidePaint, this.rightSideColor, this.rightSideTexture, this.rightSideShininess, this.rightSideBaseboardVisible,
                this.rightSideBaseboardThickness, this.rightSideBaseboardHeight, this.rightSideBaseboardPaint, this.rightSideBaseboardColor,
                this.rightSideBaseboardTexture, this.pattern, this.modifiedTopColor, this.topColor, this.height, this.heightAtEnd, this.thickness,
                this.arcExtent);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }
    }

    /** Stores the current properties values of a modified wall. */
    export class ModifiedWall {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.WallController.ModifiedWall";

        public static readonly __interfaces: string[] = [];

        private readonly wall: Wall;

        private readonly xStart: number;

        private readonly yStart: number;

        private readonly xEnd: number;

        private readonly yEnd: number;

        private readonly leftSideColor: number | null;

        private readonly leftSideTexture: HomeTexture | null;

        private readonly leftSideShininess: number;

        private readonly leftSideBaseboard: Baseboard | null;

        private readonly rightSideColor: number | null;

        private readonly rightSideTexture: HomeTexture | null;

        private readonly rightSideShininess: number;

        private readonly rightSideBaseboard: Baseboard | null;

        private readonly pattern: TextureImage | null;

        private readonly topColor: number | null;

        private readonly height: number | null;

        private readonly heightAtEnd: number | null;

        private readonly thickness: number;

        private readonly arcExtent: number | null;

        public constructor(wall: Wall) {
            this.wall = wall;
            this.xStart = wall.getXStart();
            this.yStart = wall.getYStart();
            this.xEnd = wall.getXEnd();
            this.yEnd = wall.getYEnd();
            this.leftSideColor = wall.getLeftSideColor();
            this.leftSideTexture = wall.getLeftSideTexture();
            this.leftSideShininess = wall.getLeftSideShininess();
            this.leftSideBaseboard = wall.getLeftSideBaseboard();
            this.rightSideColor = wall.getRightSideColor();
            this.rightSideTexture = wall.getRightSideTexture();
            this.rightSideShininess = wall.getRightSideShininess();
            this.rightSideBaseboard = wall.getRightSideBaseboard();
            this.pattern = wall.getPattern();
            this.topColor = wall.getTopColor();
            this.height = wall.getHeight();
            this.heightAtEnd = wall.getHeightAtEnd();
            this.thickness = wall.getThickness();
            this.arcExtent = wall.getArcExtent();
        }

        public getWall(): Wall {
            return this.wall;
        }

        public getXStart(): number {
            return this.xStart;
        }

        public getXEnd(): number {
            return this.xEnd;
        }

        public getYStart(): number {
            return this.yStart;
        }

        public getYEnd(): number {
            return this.yEnd;
        }

        public getHeight(): number | null {
            return this.height;
        }

        public getHeightAtEnd(): number | null {
            return this.heightAtEnd;
        }

        public getLeftSideColor(): number | null {
            return this.leftSideColor;
        }

        public getLeftSideTexture(): HomeTexture | null {
            return this.leftSideTexture;
        }

        public getLeftSideShininess(): number {
            return this.leftSideShininess;
        }

        public getLeftSideBaseboard(): Baseboard | null {
            return this.leftSideBaseboard;
        }

        public getRightSideColor(): number | null {
            return this.rightSideColor;
        }

        public getRightSideTexture(): HomeTexture | null {
            return this.rightSideTexture;
        }

        public getRightSideShininess(): number {
            return this.rightSideShininess;
        }

        public getRightSideBaseboard(): Baseboard | null {
            return this.rightSideBaseboard;
        }

        public getPattern(): TextureImage | null {
            return this.pattern;
        }

        public getTopColor(): number | null {
            return this.topColor;
        }

        public getThickness(): number {
            return this.thickness;
        }

        public getArcExtent(): number | null {
            return this.arcExtent;
        }
    }
}
