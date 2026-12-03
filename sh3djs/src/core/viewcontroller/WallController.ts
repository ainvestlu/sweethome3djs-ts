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
 * Creates the controller of wall view with undo support.
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 * @author Emmanuel Puybaret
 */
class WallController implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ leftSideTextureController: TextureChoiceController;

    /*private*/ leftSideBaseboardController: BaseboardChoiceController;

    /*private*/ rightSideTextureController: TextureChoiceController;

    /*private*/ rightSideBaseboardController: BaseboardChoiceController;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ wallView: DialogView;

    /*private*/ editablePoints: boolean;

    /*private*/ xStart: number;

    /*private*/ yStart: number;

    /*private*/ xEnd: number;

    /*private*/ yEnd: number;

    /*private*/ length: number;

    /*private*/ distanceToEndPoint: number;

    /*private*/ leftSideColor: number;

    /*private*/ leftSidePaint: WallController.WallPaint;

    /*private*/ leftSideShininess: number;

    /*private*/ rightSideColor: number;

    /*private*/ rightSidePaint: WallController.WallPaint;

    /*private*/ rightSideShininess: number;

    /*private*/ pattern: TextureImage;

    /*private*/ topColor: number;

    /*private*/ topPaint: WallController.WallPaint;

    /*private*/ shape: WallController.WallShape;

    /*private*/ rectangularWallHeight: number;

    /*private*/ slopingWallHeightAtStart: number;

    /*private*/ sloppingWallHeightAtEnd: number;

    /*private*/ thickness: number;

    /*private*/ arcExtentInDegrees: number;

    public constructor(home: Home, preferences: any, viewFactory: ViewFactory, contentManager: ContentManager, undoSupport: javax.swing.undo.UndoableEditSupport) {
        if (this.home === undefined) { this.home = null; }
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.contentManager === undefined) { this.contentManager = null; }
        if (this.undoSupport === undefined) { this.undoSupport = null; }
        if (this.leftSideTextureController === undefined) { this.leftSideTextureController = null; }
        if (this.leftSideBaseboardController === undefined) { this.leftSideBaseboardController = null; }
        if (this.rightSideTextureController === undefined) { this.rightSideTextureController = null; }
        if (this.rightSideBaseboardController === undefined) { this.rightSideBaseboardController = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.wallView === undefined) { this.wallView = null; }
        if (this.editablePoints === undefined) { this.editablePoints = false; }
        if (this.xStart === undefined) { this.xStart = null; }
        if (this.yStart === undefined) { this.yStart = null; }
        if (this.xEnd === undefined) { this.xEnd = null; }
        if (this.yEnd === undefined) { this.yEnd = null; }
        if (this.length === undefined) { this.length = null; }
        if (this.distanceToEndPoint === undefined) { this.distanceToEndPoint = null; }
        if (this.leftSideColor === undefined) { this.leftSideColor = null; }
        if (this.leftSidePaint === undefined) { this.leftSidePaint = null; }
        if (this.leftSideShininess === undefined) { this.leftSideShininess = null; }
        if (this.rightSideColor === undefined) { this.rightSideColor = null; }
        if (this.rightSidePaint === undefined) { this.rightSidePaint = null; }
        if (this.rightSideShininess === undefined) { this.rightSideShininess = null; }
        if (this.pattern === undefined) { this.pattern = null; }
        if (this.topColor === undefined) { this.topColor = null; }
        if (this.topPaint === undefined) { this.topPaint = null; }
        if (this.shape === undefined) { this.shape = null; }
        if (this.rectangularWallHeight === undefined) { this.rectangularWallHeight = null; }
        if (this.slopingWallHeightAtStart === undefined) { this.slopingWallHeightAtStart = null; }
        if (this.sloppingWallHeightAtEnd === undefined) { this.sloppingWallHeightAtEnd = null; }
        if (this.thickness === undefined) { this.thickness = null; }
        if (this.arcExtentInDegrees === undefined) { this.arcExtentInDegrees = null; }
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
    }

    /**
     * Returns the texture controller of the wall left side.
     * @return {TextureChoiceController}
     */
    public getLeftSideTextureController(): TextureChoiceController {
        if (this.leftSideTextureController == null){
            this.leftSideTextureController = new TextureChoiceController(this.preferences.getLocalizedString(WallController, "leftSideTextureTitle"), this.preferences, this.viewFactory, this.contentManager);
            this.leftSideTextureController.addPropertyChangeListener("TEXTURE", new WallController.WallController$0(this));
        }
        return this.leftSideTextureController;
    }

    /**
     * Returns the controller of the wall left side baseboard.
     * @return {BaseboardChoiceController}
     */
    public getLeftSideBaseboardController(): BaseboardChoiceController {
        if (this.leftSideBaseboardController == null){
            this.leftSideBaseboardController = new BaseboardChoiceController(this.preferences, this.viewFactory, this.contentManager);
        }
        return this.leftSideBaseboardController;
    }

    /**
     * Returns the texture controller of the wall right side.
     * @return {TextureChoiceController}
     */
    public getRightSideTextureController(): TextureChoiceController {
        if (this.rightSideTextureController == null){
            this.rightSideTextureController = new TextureChoiceController(this.preferences.getLocalizedString(WallController, "rightSideTextureTitle"), this.preferences, this.viewFactory, this.contentManager);
            this.rightSideTextureController.addPropertyChangeListener("TEXTURE", new WallController.WallController$1(this));
        }
        return this.rightSideTextureController;
    }

    /**
     * Returns the controller of the wall right side baseboard.
     * @return {BaseboardChoiceController}
     */
    public getRightSideBaseboardController(): BaseboardChoiceController {
        if (this.rightSideBaseboardController == null){
            this.rightSideBaseboardController = new BaseboardChoiceController(this.preferences, this.viewFactory, this.contentManager);
        }
        return this.rightSideBaseboardController;
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.wallView == null){
            this.wallView = this.viewFactory.createWallView(this.preferences, this);
        }
        return this.wallView;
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
        if (property == null){
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.WallController$Property.name()" because "property" is null'); // defect 383
        }
        this.propertyChangeSupport.addPropertyChangeListener(/* name */property, listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public removePropertyChangeListener(property: any, listener: PropertyChangeListener) {
        if (property == null){
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.WallController$Property.name()" because "property" is null'); // defect 383
        }
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Updates edited properties from selected walls in the home edited by this controller.
     */
    updateProperties() {
        const selectedWalls: Array<Wall> = Home.getWallsSubList(this.home.getSelectedItems());
        if (/* isEmpty */(selectedWalls.length == 0)){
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
            const firstWall: Wall = /* get */selectedWalls[0];
            const multipleSelection: boolean = /* size */(<number>selectedWalls.length) > 1;
            this.setEditablePoints(!multipleSelection);
            let xStart: number = firstWall.getXStart();
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                if (!Object.is(xStart, /* get */selectedWalls[i].getXStart())){
                    xStart = null;
                    break;
                }
            };}
            this.setXStart(xStart);
            let yStart: number = firstWall.getYStart();
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                if (!Object.is(yStart, /* get */selectedWalls[i].getYStart())){
                    yStart = null;
                    break;
                }
            };}
            this.setYStart(yStart);
            let xEnd: number = firstWall.getXEnd();
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                if (!Object.is(xEnd, /* get */selectedWalls[i].getXEnd())){
                    xEnd = null;
                    break;
                }
            };}
            this.setXEnd(xEnd);
            let yEnd: number = firstWall.getYEnd();
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                if (!Object.is(yEnd, /* get */selectedWalls[i].getYEnd())){
                    yEnd = null;
                    break;
                }
            };}
            this.setYEnd(yEnd);
            let leftSideColor: number = firstWall.getLeftSideColor();
            if (leftSideColor != null){
                for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                    if (!(leftSideColor === /* get */selectedWalls[i].getLeftSideColor())){
                        leftSideColor = null;
                        break;
                    }
                };}
            }
            this.setLeftSideColor(leftSideColor);
            let leftSideTexture: HomeTexture = firstWall.getLeftSideTexture();
            if (leftSideTexture != null){
                for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                    if (!leftSideTexture.equals(/* get */selectedWalls[i].getLeftSideTexture())){
                        leftSideTexture = null;
                        break;
                    }
                };}
            }
            this.getLeftSideTextureController().setTexture(leftSideTexture);
            let defaultColorsAndTextures: boolean = true;
            for(let i: number = 0; i < /* size */(<number>selectedWalls.length); i++) {{
                const wall: Wall = /* get */selectedWalls[i];
                if (wall.getLeftSideColor() != null || wall.getLeftSideTexture() != null){
                    defaultColorsAndTextures = false;
                    break;
                }
            };}
            if (leftSideColor != null){
                this.setLeftSidePaint(WallController.WallPaint.COLORED);
            } else if (leftSideTexture != null){
                this.setLeftSidePaint(WallController.WallPaint.TEXTURED);
            } else if (defaultColorsAndTextures){
                this.setLeftSidePaint(WallController.WallPaint.DEFAULT);
            } else {
                this.setLeftSidePaint(null);
            }
            let leftSideShininess: number = firstWall.getLeftSideShininess();
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                if (!Object.is(leftSideShininess, /* get */selectedWalls[i].getLeftSideShininess())){
                    leftSideShininess = null;
                    break;
                }
            };}
            this.setLeftSideShininess(leftSideShininess);
            let leftSideBaseboardVisible: boolean = firstWall.getLeftSideBaseboard() != null;
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                if (leftSideBaseboardVisible !== (/* get */selectedWalls[i].getLeftSideBaseboard() != null)){
                    leftSideBaseboardVisible = null;
                    break;
                }
            };}
            this.getLeftSideBaseboardController().setVisible(leftSideBaseboardVisible);
            const firstWallLeftSideBaseboard: Baseboard = firstWall.getLeftSideBaseboard();
            let leftSideBaseboardThickness: number = firstWallLeftSideBaseboard != null ? firstWallLeftSideBaseboard.getThickness() : this.preferences.getNewWallBaseboardThickness();
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                const baseboard: Baseboard = /* get */selectedWalls[i].getLeftSideBaseboard();
                if (!Object.is(leftSideBaseboardThickness, (baseboard != null ? baseboard.getThickness() : this.preferences.getNewWallBaseboardThickness()))){
                    leftSideBaseboardThickness = null;
                    break;
                }
            };}
            this.getLeftSideBaseboardController().setThickness(leftSideBaseboardThickness);
            let leftSideBaseboardHeight: number = firstWallLeftSideBaseboard != null ? firstWallLeftSideBaseboard.getHeight() : this.preferences.getNewWallBaseboardHeight();
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                const baseboard: Baseboard = /* get */selectedWalls[i].getLeftSideBaseboard();
                if (!Object.is(leftSideBaseboardHeight, (baseboard != null ? baseboard.getHeight() : this.preferences.getNewWallBaseboardHeight()))){
                    leftSideBaseboardHeight = null;
                    break;
                }
            };}
            this.getLeftSideBaseboardController().setHeight(leftSideBaseboardHeight);
            let leftSideBaseboardColor: number = firstWallLeftSideBaseboard != null ? firstWallLeftSideBaseboard.getColor() : null;
            if (leftSideBaseboardColor != null){
                for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                    const baseboard: Baseboard = /* get */selectedWalls[i].getLeftSideBaseboard();
                    if (baseboard == null || !(leftSideBaseboardColor === baseboard.getColor())){
                        leftSideBaseboardColor = null;
                        break;
                    }
                };}
            }
            this.getLeftSideBaseboardController().setColor(leftSideBaseboardColor);
            let leftSideBaseboardTexture: HomeTexture = firstWallLeftSideBaseboard != null ? firstWallLeftSideBaseboard.getTexture() : null;
            if (leftSideBaseboardTexture != null){
                for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                    const baseboard: Baseboard = /* get */selectedWalls[i].getLeftSideBaseboard();
                    if (baseboard == null || !leftSideBaseboardTexture.equals(baseboard.getTexture())){
                        leftSideBaseboardTexture = null;
                        break;
                    }
                };}
            }
            this.getLeftSideBaseboardController().getTextureController().setTexture(leftSideBaseboardTexture);
            defaultColorsAndTextures = true;
            for(let i: number = 0; i < /* size */(<number>selectedWalls.length); i++) {{
                const baseboard: Baseboard = /* get */selectedWalls[i].getLeftSideBaseboard();
                if (baseboard != null && (baseboard.getColor() != null || baseboard.getTexture() != null)){
                    defaultColorsAndTextures = false;
                    break;
                }
            };}
            if (leftSideBaseboardColor != null){
                this.getLeftSideBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.COLORED);
            } else if (leftSideBaseboardTexture != null){
                this.getLeftSideBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.TEXTURED);
            } else if (defaultColorsAndTextures){
                this.getLeftSideBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.DEFAULT);
            } else {
                this.getLeftSideBaseboardController().setPaint(null);
            }
            let rightSideColor: number = firstWall.getRightSideColor();
            if (rightSideColor != null){
                for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                    if (!(rightSideColor === /* get */selectedWalls[i].getRightSideColor())){
                        rightSideColor = null;
                        break;
                    }
                };}
            }
            this.setRightSideColor(rightSideColor);
            let rightSideTexture: HomeTexture = firstWall.getRightSideTexture();
            if (rightSideTexture != null){
                for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                    if (!rightSideTexture.equals(/* get */selectedWalls[i].getRightSideTexture())){
                        rightSideTexture = null;
                        break;
                    }
                };}
            }
            this.getRightSideTextureController().setTexture(rightSideTexture);
            defaultColorsAndTextures = true;
            for(let i: number = 0; i < /* size */(<number>selectedWalls.length); i++) {{
                const wall: Wall = /* get */selectedWalls[i];
                if (wall.getRightSideColor() != null || wall.getRightSideTexture() != null){
                    defaultColorsAndTextures = false;
                    break;
                }
            };}
            if (rightSideColor != null){
                this.setRightSidePaint(WallController.WallPaint.COLORED);
            } else if (rightSideTexture != null){
                this.setRightSidePaint(WallController.WallPaint.TEXTURED);
            } else if (defaultColorsAndTextures){
                this.setRightSidePaint(WallController.WallPaint.DEFAULT);
            } else {
                this.setRightSidePaint(null);
            }
            let rightSideShininess: number = firstWall.getRightSideShininess();
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                if (!Object.is(rightSideShininess, /* get */selectedWalls[i].getRightSideShininess())){
                    rightSideShininess = null;
                    break;
                }
            };}
            this.setRightSideShininess(rightSideShininess);
            let rightSideBaseboardVisible: boolean = firstWall.getRightSideBaseboard() != null;
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                if (rightSideBaseboardVisible !== (/* get */selectedWalls[i].getRightSideBaseboard() != null)){
                    rightSideBaseboardVisible = null;
                    break;
                }
            };}
            this.getRightSideBaseboardController().setVisible(rightSideBaseboardVisible);
            const firstWallRightSideBaseboard: Baseboard = firstWall.getRightSideBaseboard();
            let rightSideBaseboardThickness: number = firstWallRightSideBaseboard != null ? firstWallRightSideBaseboard.getThickness() : this.preferences.getNewWallBaseboardThickness();
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                const baseboard: Baseboard = /* get */selectedWalls[i].getRightSideBaseboard();
                if (!Object.is(rightSideBaseboardThickness, (baseboard != null ? baseboard.getThickness() : this.preferences.getNewWallBaseboardThickness()))){
                    rightSideBaseboardThickness = null;
                    break;
                }
            };}
            this.getRightSideBaseboardController().setThickness(rightSideBaseboardThickness);
            let rightSideBaseboardHeight: number = firstWallRightSideBaseboard != null ? firstWallRightSideBaseboard.getHeight() : this.preferences.getNewWallBaseboardHeight();
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                const baseboard: Baseboard = /* get */selectedWalls[i].getRightSideBaseboard();
                if (!Object.is(rightSideBaseboardHeight, (baseboard != null ? baseboard.getHeight() : this.preferences.getNewWallBaseboardHeight()))){
                    rightSideBaseboardHeight = null;
                    break;
                }
            };}
            this.getRightSideBaseboardController().setHeight(rightSideBaseboardHeight);
            let rightSideBaseboardColor: number = firstWallRightSideBaseboard != null ? firstWallRightSideBaseboard.getColor() : null;
            if (rightSideBaseboardColor != null){
                for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                    const baseboard: Baseboard = /* get */selectedWalls[i].getRightSideBaseboard();
                    if (baseboard == null || !(rightSideBaseboardColor === baseboard.getColor())){
                        rightSideBaseboardColor = null;
                        break;
                    }
                };}
            }
            this.getRightSideBaseboardController().setColor(rightSideBaseboardColor);
            let rightSideBaseboardTexture: HomeTexture = firstWallRightSideBaseboard != null ? firstWallRightSideBaseboard.getTexture() : null;
            if (rightSideBaseboardTexture != null){
                for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                    const baseboard: Baseboard = /* get */selectedWalls[i].getRightSideBaseboard();
                    if (baseboard == null || !rightSideBaseboardTexture.equals(baseboard.getTexture())){
                        rightSideBaseboardTexture = null;
                        break;
                    }
                };}
            }
            this.getRightSideBaseboardController().getTextureController().setTexture(rightSideBaseboardTexture);
            defaultColorsAndTextures = true;
            for(let i: number = 0; i < /* size */(<number>selectedWalls.length); i++) {{
                const baseboard: Baseboard = /* get */selectedWalls[i].getRightSideBaseboard();
                if (baseboard != null && (baseboard.getColor() != null || baseboard.getTexture() != null)){
                    defaultColorsAndTextures = false;
                    break;
                }
            };}
            if (rightSideBaseboardColor != null){
                this.getRightSideBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.COLORED);
            } else if (rightSideBaseboardTexture != null){
                this.getRightSideBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.TEXTURED);
            } else if (defaultColorsAndTextures){
                this.getRightSideBaseboardController().setPaint(BaseboardChoiceController.BaseboardPaint.DEFAULT);
            } else {
                this.getRightSideBaseboardController().setPaint(null);
            }
            let pattern: TextureImage = firstWall.getPattern();
            if (pattern == null){
                pattern = this.preferences.getWallPattern();
            }
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                let otherPattern: TextureImage = /* get */selectedWalls[i].getPattern();
                if (otherPattern == null){
                    otherPattern = this.preferences.getWallPattern();
                }
                if (pattern == null){
                    throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.TextureImage.equals(Object)" because "pattern" is null'); // defect 387
                }
                if (!/* equals */(<any>((o1: any, o2: any) => { if (o1 && o1.equals) { return o1.equals(o2); } else { return o1 === o2; } })(pattern,otherPattern))){
                    pattern = null;
                    break;
                }
            };}
            this.setPattern(pattern);
            let topColor: number = firstWall.getTopColor();
            let defaultTopColor: boolean;
            if (topColor != null){
                defaultTopColor = false;
                for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                    if (!(topColor === /* get */selectedWalls[i].getTopColor())){
                        topColor = null;
                        break;
                    }
                };}
            } else {
                defaultTopColor = true;
                for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                    if (/* get */selectedWalls[i].getTopColor() != null){
                        defaultTopColor = false;
                        break;
                    }
                };}
            }
            this.setTopColor(topColor);
            if (defaultTopColor){
                this.setTopPaint(WallController.WallPaint.DEFAULT);
            } else if (topColor != null){
                this.setTopPaint(WallController.WallPaint.COLORED);
            } else {
                this.setTopPaint(null);
            }
            let height: number = firstWall.getHeight();
            if (height == null && firstWall.getHeight() == null){
                height = this.home.getWallHeight();
            }
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                const wall: Wall = /* get */selectedWalls[i];
                const wallHeight: number = wall.getHeight() == null ? this.home.getWallHeight() : wall.getHeight();
                if (height !== wallHeight){
                    height = null;
                    break;
                }
            };}
            this.setRectangularWallHeight(height);
            this.setSlopingWallHeightAtStart(height);
            let heightAtEnd: number = firstWall.getHeightAtEnd();
            if (heightAtEnd != null){
                for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                    if (!Object.is(heightAtEnd, /* get */selectedWalls[i].getHeightAtEnd())){
                        heightAtEnd = null;
                        break;
                    }
                };}
            }
            this.setSlopingWallHeightAtEnd(heightAtEnd == null && /* size */(<number>selectedWalls.length) === 1 ? height : heightAtEnd);
            let allWallsRectangular: boolean = !firstWall.isTrapezoidal();
            let allWallsTrapezoidal: boolean = firstWall.isTrapezoidal();
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                if (!/* get */selectedWalls[i].isTrapezoidal()){
                    allWallsTrapezoidal = false;
                } else {
                    allWallsRectangular = false;
                }
            };}
            if (allWallsRectangular){
                this.setShape(WallController.WallShape.RECTANGULAR_WALL);
            } else if (allWallsTrapezoidal){
                this.setShape(WallController.WallShape.SLOPING_WALL);
            } else {
                this.setShape(null);
            }
            let thickness: number = firstWall.getThickness();
            for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                if (thickness !== /* get */selectedWalls[i].getThickness()){
                    thickness = null;
                    break;
                }
            };}
            this.setThickness(thickness);
            let arcExtent: number = firstWall.getArcExtent();
            if (arcExtent != null){
                for(let i: number = 1; i < /* size */(<number>selectedWalls.length); i++) {{
                    if (!Object.is(arcExtent, /* get */selectedWalls[i].getArcExtent())){
                        arcExtent = null;
                        break;
                    }
                };}
            }
            if (arcExtent != null){
                this.setArcExtentInDegrees(<number>/* toDegrees */(x => x * 180 / Math.PI)(arcExtent));
            } else {
                this.setArcExtentInDegrees(/* size */(<number>selectedWalls.length) === 1 ? new Number(0).valueOf() : null);
            }
        }
    }

    /**
     * Sets the edited abscissa of the start point.
     * @param {number} xStart
     */
    public setXStart(xStart: number) {
        if (xStart != null){
            xStart = Math.fround(xStart); // a Java Float holds a float (defect 381)
        }
        if (!Object.is(xStart, this.xStart)){
            const oldXStart: number = this.xStart;
            this.xStart = xStart;
            this.propertyChangeSupport.firePropertyChange(/* name */"X_START", oldXStart, xStart);
            this.updateLength();
            this.updateDistanceToEndPoint();
        }
    }

    /**
     * Returns the edited abscissa of the start point.
     * @return {number}
     */
    public getXStart(): number {
        return this.xStart;
    }

    /**
     * Sets the edited ordinate of the start point.
     * @param {number} yStart
     */
    public setYStart(yStart: number) {
        if (yStart != null){
            yStart = Math.fround(yStart); // a Java Float holds a float (defect 381)
        }
        if (!Object.is(yStart, this.yStart)){
            const oldYStart: number = this.yStart;
            this.yStart = yStart;
            this.propertyChangeSupport.firePropertyChange(/* name */"Y_START", oldYStart, yStart);
            this.updateLength();
            this.updateDistanceToEndPoint();
        }
    }

    /**
     * Returns the edited ordinate of the start point.
     * @return {number}
     */
    public getYStart(): number {
        return this.yStart;
    }

    /**
     * Sets the edited abscissa of the end point.
     * @param {number} xEnd
     */
    public setXEnd(xEnd: number, fresh: boolean = false) {
        if (xEnd != null){
            xEnd = Math.fround(xEnd); // a Java Float holds a float (defect 381)
        }
        if (fresh || !Object.is(xEnd, this.xEnd)){ // a fresh box is never the held one (defect 384)
            const oldXEnd: number = this.xEnd;
            this.xEnd = xEnd;
            this.propertyChangeSupport.firePropertyChange(/* name */"X_END", oldXEnd, xEnd);
            this.updateLength();
            this.updateDistanceToEndPoint();
        }
    }

    /**
     * Returns the edited abscissa of the end point.
     * @return {number}
     */
    public getXEnd(): number {
        return this.xEnd;
    }

    /**
     * Sets the edited ordinate of the end point.
     * @param {number} yEnd
     */
    public setYEnd(yEnd: number, fresh: boolean = false) {
        if (yEnd != null){
            yEnd = Math.fround(yEnd); // a Java Float holds a float (defect 381)
        }
        if (fresh || !Object.is(yEnd, this.yEnd)){ // a fresh box is never the held one (defect 384)
            const oldYEnd: number = this.yEnd;
            this.yEnd = yEnd;
            this.propertyChangeSupport.firePropertyChange(/* name */"Y_END", oldYEnd, yEnd);
            this.updateLength();
            this.updateDistanceToEndPoint();
        }
    }

    /**
     * Returns the edited ordinate of the end point.
     * @return {number}
     */
    public getYEnd(): number {
        return this.yEnd;
    }

    /**
     * Updates the edited length after its coordinates change.
     * @private
     */
    updateLength() {
        const xStart: number = this.getXStart();
        const yStart: number = this.getYStart();
        const xEnd: number = this.getXEnd();
        const yEnd: number = this.getYEnd();
        if (xStart != null && yStart != null && xEnd != null && yEnd != null){
            const wall: Wall = new Wall(xStart, yStart, xEnd, yEnd, 0, 0);
            const arcExtent: number = this.getArcExtentInDegrees();
            if (arcExtent != null){
                wall.setArcExtent(<number>/* toRadians */(x => x * Math.PI / 180)(arcExtent));
            }
            this.setLength(wall.getLength(), false);
        } else {
            this.setLength(null, false);
        }
    }

    /**
     * Returns the edited length.
     * @return {number}
     */
    public getLength(): number {
        return this.length;
    }

    public setLength(length: number, updateEndPoint: boolean = true) {
        if (length != null){
            length = Math.fround(length); // a Java Float holds a float (defect 381)
        }
        if (!Object.is(length, this.length)){
            const oldLength: number = this.length;
            this.length = length;
            this.propertyChangeSupport.firePropertyChange(/* name */"LENGTH", oldLength, length);
            if (updateEndPoint){
                const xStart: number = this.getXStart();
                const yStart: number = this.getYStart();
                const xEnd: number = this.getXEnd();
                const yEnd: number = this.getYEnd();
                if (xStart != null && yStart != null && xEnd != null && yEnd != null && length != null){
                    if (this.getArcExtentInDegrees() != null && /* floatValue */this.getArcExtentInDegrees() === 0){
                        const wallAngle: number = Math.atan2(Math.fround(yStart - yEnd), Math.fround(xEnd - xStart));
                        this.setXEnd(<number>(xStart + length * Math.cos(wallAngle)), true);
                        this.setYEnd(<number>(yStart - length * Math.sin(wallAngle)), true);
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

    /**
     * Updates the edited distance to end point after its coordinates change.
     * @private
     */
    updateDistanceToEndPoint() {
        const xStart: number = this.getXStart();
        const yStart: number = this.getYStart();
        const xEnd: number = this.getXEnd();
        const yEnd: number = this.getYEnd();
        if (xStart != null && yStart != null && xEnd != null && yEnd != null){
            this.setDistanceToEndPoint(<number>java.awt.geom.Point2D.distance(xStart, yStart, xEnd, yEnd), false);
        } else {
            this.setDistanceToEndPoint(null, false);
        }
    }

    public setDistanceToEndPoint(distanceToEndPoint: number, updateEndPoint: boolean = true) {
        if (distanceToEndPoint != null){
            distanceToEndPoint = Math.fround(distanceToEndPoint); // a Java Float holds a float (defect 381)
        }
        if (!Object.is(distanceToEndPoint, this.distanceToEndPoint)){
            const oldDistance: number = this.distanceToEndPoint;
            this.distanceToEndPoint = distanceToEndPoint;
            this.propertyChangeSupport.firePropertyChange(/* name */"DISTANCE_TO_END_POINT", oldDistance, distanceToEndPoint);
            if (updateEndPoint){
                const xStart: number = this.getXStart();
                const yStart: number = this.getYStart();
                const xEnd: number = this.getXEnd();
                const yEnd: number = this.getYEnd();
                if (xStart != null && yStart != null && xEnd != null && yEnd != null && distanceToEndPoint != null){
                    const wallAngle: number = Math.atan2(Math.fround(yStart - yEnd), Math.fround(xEnd - xStart));
                    this.setXEnd(<number>(xStart + distanceToEndPoint * Math.cos(wallAngle)), true);
                    this.setYEnd(<number>(yStart - distanceToEndPoint * Math.sin(wallAngle)), true);
                } else {
                    this.setXEnd(null);
                    this.setYEnd(null);
                }
            }
        }
    }

    /**
     * Returns the edited distance to end point.
     * @return {number}
     */
    public getDistanceToEndPoint(): number {
        return this.distanceToEndPoint;
    }

    /**
     * Sets whether the point coordinates can be be edited or not.
     * @param {boolean} editablePoints
     */
    public setEditablePoints(editablePoints: boolean) {
        if (editablePoints !== this.editablePoints){
            this.editablePoints = editablePoints;
            this.propertyChangeSupport.firePropertyChange(/* name */"EDITABLE_POINTS", !editablePoints, editablePoints);
        }
    }

    /**
     * Returns whether the point coordinates can be be edited or not.
     * @return {boolean}
     */
    public isEditablePoints(): boolean {
        return this.editablePoints;
    }

    /**
     * Sets the edited color of the left side.
     * @param {number} leftSideColor
     */
    public setLeftSideColor(leftSideColor: number) {
        if (leftSideColor !== this.leftSideColor){
            const oldLeftSideColor: number = this.leftSideColor;
            this.leftSideColor = leftSideColor;
            this.propertyChangeSupport.firePropertyChange(/* name */"LEFT_SIDE_COLOR", oldLeftSideColor, leftSideColor);
            this.setLeftSidePaint(WallController.WallPaint.COLORED);
        }
    }

    /**
     * Returns the edited color of the left side.
     * @return {number}
     */
    public getLeftSideColor(): number {
        return this.leftSideColor;
    }

    /**
     * Sets whether the left side is colored, textured or unknown painted.
     * @param {WallController.WallPaint} leftSidePaint
     */
    public setLeftSidePaint(leftSidePaint: WallController.WallPaint) {
        if (leftSidePaint !== this.leftSidePaint){
            const oldLeftSidePaint: WallController.WallPaint = this.leftSidePaint;
            this.leftSidePaint = leftSidePaint;
            this.propertyChangeSupport.firePropertyChange(/* name */"LEFT_SIDE_PAINT", oldLeftSidePaint, leftSidePaint);
        }
    }

    /**
     * Returns whether the left side is colored, textured or unknown painted.
     * @return {WallController.WallPaint} {@link WallPaint#COLORED}, {@link WallPaint#TEXTURED} or <code>null</code>
     */
    public getLeftSidePaint(): WallController.WallPaint {
        return this.leftSidePaint;
    }

    /**
     * Sets the edited left side shininess.
     * @param {number} leftSideShininess
     */
    public setLeftSideShininess(leftSideShininess: number) {
        if (leftSideShininess != null){
            leftSideShininess = Math.fround(leftSideShininess); // a Java Float holds a float (defect 381)
        }
        if (!Object.is(leftSideShininess, this.leftSideShininess)){
            const oldLeftSideShininess: number = this.leftSideShininess;
            this.leftSideShininess = leftSideShininess;
            this.propertyChangeSupport.firePropertyChange(/* name */"LEFT_SIDE_SHININESS", oldLeftSideShininess, leftSideShininess);
        }
    }

    /**
     * Returns the edited left side shininess.
     * @return {number}
     */
    public getLeftSideShininess(): number {
        return this.leftSideShininess;
    }

    /**
     * Sets the edited color of the right side.
     * @param {number} rightSideColor
     */
    public setRightSideColor(rightSideColor: number) {
        if (rightSideColor !== this.rightSideColor){
            const oldRightSideColor: number = this.rightSideColor;
            this.rightSideColor = rightSideColor;
            this.propertyChangeSupport.firePropertyChange(/* name */"RIGHT_SIDE_COLOR", oldRightSideColor, rightSideColor);
            this.setRightSidePaint(WallController.WallPaint.COLORED);
        }
    }

    /**
     * Returns the edited color of the right side.
     * @return {number}
     */
    public getRightSideColor(): number {
        return this.rightSideColor;
    }

    /**
     * Sets whether the right side is colored, textured or unknown painted.
     * @param {WallController.WallPaint} rightSidePaint
     */
    public setRightSidePaint(rightSidePaint: WallController.WallPaint) {
        if (rightSidePaint !== this.rightSidePaint){
            const oldRightSidePaint: WallController.WallPaint = this.rightSidePaint;
            this.rightSidePaint = rightSidePaint;
            this.propertyChangeSupport.firePropertyChange(/* name */"RIGHT_SIDE_PAINT", oldRightSidePaint, rightSidePaint);
        }
    }

    /**
     * Returns whether the right side is colored, textured or unknown painted.
     * @return {WallController.WallPaint} {@link WallPaint#COLORED}, {@link WallPaint#TEXTURED} or <code>null</code>
     */
    public getRightSidePaint(): WallController.WallPaint {
        return this.rightSidePaint;
    }

    /**
     * Sets the edited right side shininess.
     * @param {number} rightSideShininess
     */
    public setRightSideShininess(rightSideShininess: number) {
        if (rightSideShininess != null){
            rightSideShininess = Math.fround(rightSideShininess); // a Java Float holds a float (defect 381)
        }
        if (!Object.is(rightSideShininess, this.rightSideShininess)){
            const oldRightSideShininess: number = this.rightSideShininess;
            this.rightSideShininess = rightSideShininess;
            this.propertyChangeSupport.firePropertyChange(/* name */"RIGHT_SIDE_SHININESS", oldRightSideShininess, rightSideShininess);
        }
    }

    /**
     * Returns the edited right side shininess.
     * @return {number}
     */
    public getRightSideShininess(): number {
        return this.rightSideShininess;
    }

    /**
     * Sets the pattern of edited wall in plan, and notifies
     * listeners of this change.
     * @param {Object} pattern
     */
    public setPattern(pattern: TextureImage) {
        if (this.pattern !== pattern){
            const oldPattern: TextureImage = this.pattern;
            this.pattern = pattern;
            this.propertyChangeSupport.firePropertyChange(/* name */"PATTERN", oldPattern, pattern);
        }
    }

    /**
     * Returns the pattern of edited wall in plan.
     * @return {Object}
     */
    public getPattern(): TextureImage {
        return this.pattern;
    }

    /**
     * Sets the edited top color in the 3D view.
     * @param {number} topColor
     */
    public setTopColor(topColor: number) {
        if (topColor !== this.topColor){
            const oldTopColor: number = this.topColor;
            this.topColor = topColor;
            this.propertyChangeSupport.firePropertyChange(/* name */"TOP_COLOR", oldTopColor, topColor);
        }
    }

    /**
     * Returns the edited top color in the 3D view.
     * @return {number}
     */
    public getTopColor(): number {
        return this.topColor;
    }

    /**
     * Sets whether the top of the wall in the 3D view uses default rendering, is colored, or unknown painted.
     * @param {WallController.WallPaint} topPaint
     */
    public setTopPaint(topPaint: WallController.WallPaint) {
        if (topPaint !== this.topPaint){
            const oldTopPaint: WallController.WallPaint = this.topPaint;
            this.topPaint = topPaint;
            this.propertyChangeSupport.firePropertyChange(/* name */"TOP_PAINT", oldTopPaint, topPaint);
        }
    }

    /**
     * Returns whether the top of the wall in the 3D view uses default rendering, is colored, or unknown painted.
     * @return {WallController.WallPaint} {@link WallPaint#DEFAULT}, {@link WallPaint#COLORED} or <code>null</code>
     */
    public getTopPaint(): WallController.WallPaint {
        return this.topPaint;
    }

    /**
     * Sets whether the edited wall is a rectangular wall, a sloping wall or unknown.
     * @param {WallController.WallShape} shape
     */
    public setShape(shape: WallController.WallShape) {
        if (shape !== this.shape){
            const oldShape: WallController.WallShape = this.shape;
            this.shape = shape;
            this.propertyChangeSupport.firePropertyChange(/* name */"SHAPE", oldShape, shape);
            if (shape === WallController.WallShape.RECTANGULAR_WALL){
                if (this.rectangularWallHeight != null){
                    this.getLeftSideBaseboardController().setMaxHeight(this.rectangularWallHeight);
                    this.getRightSideBaseboardController().setMaxHeight(this.rectangularWallHeight);
                }
            } else if (shape === WallController.WallShape.SLOPING_WALL){
                if (this.slopingWallHeightAtStart != null && this.sloppingWallHeightAtEnd != null){
                    const baseboardMaxHeight: number = Math.max(this.sloppingWallHeightAtEnd, this.slopingWallHeightAtStart);
                    this.getLeftSideBaseboardController().setMaxHeight(baseboardMaxHeight);
                    this.getRightSideBaseboardController().setMaxHeight(baseboardMaxHeight);
                } else if (this.slopingWallHeightAtStart != null){
                    this.getLeftSideBaseboardController().setMaxHeight(this.slopingWallHeightAtStart);
                    this.getRightSideBaseboardController().setMaxHeight(this.slopingWallHeightAtStart);
                } else if (this.sloppingWallHeightAtEnd != null){
                    this.getLeftSideBaseboardController().setMaxHeight(this.sloppingWallHeightAtEnd);
                    this.getRightSideBaseboardController().setMaxHeight(this.sloppingWallHeightAtEnd);
                }
            }
        }
    }

    /**
     * Returns whether the edited wall is a rectangular wall, a sloping wall or unknown.
     * @return {WallController.WallShape}
     */
    public getShape(): WallController.WallShape {
        return this.shape;
    }

    /**
     * Sets the edited height of a rectangular wall.
     * @param {number} rectangularWallHeight
     */
    public setRectangularWallHeight(rectangularWallHeight: number) {
        if (rectangularWallHeight != null){
            rectangularWallHeight = Math.fround(rectangularWallHeight); // a Java Float holds a float (defect 381)
        }
        if (!Object.is(rectangularWallHeight, this.rectangularWallHeight)){
            const oldRectangularWallHeight: number = this.rectangularWallHeight;
            this.rectangularWallHeight = rectangularWallHeight;
            this.propertyChangeSupport.firePropertyChange(/* name */"RECTANGULAR_WALL_HEIGHT", oldRectangularWallHeight, rectangularWallHeight);
            this.setShape(WallController.WallShape.RECTANGULAR_WALL);
            if (rectangularWallHeight != null){
                this.getLeftSideBaseboardController().setMaxHeight(rectangularWallHeight);
                this.getRightSideBaseboardController().setMaxHeight(rectangularWallHeight);
            }
        }
    }

    /**
     * Returns the edited height of a rectangular wall.
     * @return {number}
     */
    public getRectangularWallHeight(): number {
        return this.rectangularWallHeight;
    }

    /**
     * Sets the edited height at start of a sloping wall.
     * @param {number} slopingWallHeightAtStart
     */
    public setSlopingWallHeightAtStart(slopingWallHeightAtStart: number) {
        if (slopingWallHeightAtStart != null){
            slopingWallHeightAtStart = Math.fround(slopingWallHeightAtStart); // a Java Float holds a float (defect 381)
        }
        if (!Object.is(slopingWallHeightAtStart, this.slopingWallHeightAtStart)){
            const oldSlopingHeightHeightAtStart: number = this.slopingWallHeightAtStart;
            this.slopingWallHeightAtStart = slopingWallHeightAtStart;
            this.propertyChangeSupport.firePropertyChange(/* name */"SLOPING_WALL_HEIGHT_AT_START", oldSlopingHeightHeightAtStart, slopingWallHeightAtStart);
            this.setShape(WallController.WallShape.SLOPING_WALL);
            if (slopingWallHeightAtStart != null){
                let baseboardMaxHeight: number = this.sloppingWallHeightAtEnd != null ? Math.max(this.sloppingWallHeightAtEnd, slopingWallHeightAtStart) : slopingWallHeightAtStart;
                baseboardMaxHeight = Math.max(baseboardMaxHeight, this.preferences.getLengthUnit().getMinimumLength());
                this.getLeftSideBaseboardController().setMaxHeight(baseboardMaxHeight);
                this.getRightSideBaseboardController().setMaxHeight(baseboardMaxHeight);
            }
        }
    }

    /**
     * Returns the edited height at start of a sloping wall.
     * @return {number}
     */
    public getSlopingWallHeightAtStart(): number {
        return this.slopingWallHeightAtStart;
    }

    /**
     * Sets the edited height at end of a sloping wall.
     * @param {number} sloppingWallHeightAtEnd
     */
    public setSlopingWallHeightAtEnd(sloppingWallHeightAtEnd: number) {
        if (sloppingWallHeightAtEnd != null){
            sloppingWallHeightAtEnd = Math.fround(sloppingWallHeightAtEnd); // a Java Float holds a float (defect 381)
        }
        if (!Object.is(sloppingWallHeightAtEnd, this.sloppingWallHeightAtEnd)){
            const oldSlopingWallHeightAtEnd: number = this.sloppingWallHeightAtEnd;
            this.sloppingWallHeightAtEnd = sloppingWallHeightAtEnd;
            this.propertyChangeSupport.firePropertyChange(/* name */"SLOPING_WALL_HEIGHT_AT_END", oldSlopingWallHeightAtEnd, sloppingWallHeightAtEnd);
            this.setShape(WallController.WallShape.SLOPING_WALL);
            if (sloppingWallHeightAtEnd != null){
                let baseboardMaxHeight: number = this.slopingWallHeightAtStart != null ? Math.max(this.slopingWallHeightAtStart, sloppingWallHeightAtEnd) : sloppingWallHeightAtEnd;
                baseboardMaxHeight = Math.max(baseboardMaxHeight, this.preferences.getLengthUnit().getMinimumLength());
                this.getLeftSideBaseboardController().setMaxHeight(baseboardMaxHeight);
                this.getRightSideBaseboardController().setMaxHeight(baseboardMaxHeight);
            }
        }
    }

    /**
     * Returns the edited height at end of a sloping wall.
     * @return {number}
     */
    public getSlopingWallHeightAtEnd(): number {
        return this.sloppingWallHeightAtEnd;
    }

    /**
     * Sets the edited thickness.
     * @param {number} thickness
     */
    public setThickness(thickness: number) {
        if (thickness != null){
            thickness = Math.fround(thickness); // a Java Float holds a float (defect 381)
        }
        if (!Object.is(thickness, this.thickness)){
            const oldThickness: number = this.thickness;
            this.thickness = thickness;
            this.propertyChangeSupport.firePropertyChange(/* name */"THICKNESS", oldThickness, thickness);
        }
    }

    /**
     * Returns the edited thickness.
     * @return {number}
     */
    public getThickness(): number {
        return this.thickness;
    }

    /**
     * Sets the edited arc extent.
     * @param {number} arcExtentInDegrees
     */
    public setArcExtentInDegrees(arcExtentInDegrees: number) {
        if (arcExtentInDegrees != null){
            arcExtentInDegrees = Math.fround(arcExtentInDegrees); // a Java Float holds a float (defect 381)
        }
        if (!Object.is(arcExtentInDegrees, this.arcExtentInDegrees)){
            const oldArcExtent: number = this.arcExtentInDegrees;
            this.arcExtentInDegrees = arcExtentInDegrees;
            this.propertyChangeSupport.firePropertyChange(/* name */"ARC_EXTENT_IN_DEGREES", oldArcExtent, arcExtentInDegrees);
        }
    }

    /**
     * Returns the edited arc extent.
     * @return {number}
     */
    public getArcExtentInDegrees(): number {
        return this.arcExtentInDegrees;
    }

    /**
     * Returns the length of wall after applying the edited arc extent.
     * @return {number} the arc length or null if data is missing to compute it
     */
    public getArcLength(): number {
        const xStart: number = this.getXStart();
        const yStart: number = this.getYStart();
        const xEnd: number = this.getXEnd();
        const yEnd: number = this.getYEnd();
        const arcExtentInDegrees: number = this.getArcExtentInDegrees();
        if (xStart != null && yStart != null && xEnd != null && yEnd != null && arcExtentInDegrees != null){
            const wall: Wall = new Wall(xStart, yStart, xEnd, yEnd, 1.0E-5, 0);
            wall.setArcExtent(<number>/* toRadians */(x => x * Math.PI / 180)(arcExtentInDegrees));
            return wall.getLength();
        } else {
            return null;
        }
    }

    /**
     * Controls the modification of selected walls in edited home.
     */
    public modifyWalls() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        const selectedWalls: Array<Wall> = Home.getWallsSubList(oldSelection);
        if (!/* isEmpty */(selectedWalls.length == 0)){
            const xStart: number = this.getXStart();
            const yStart: number = this.getYStart();
            const xEnd: number = this.getXEnd();
            const yEnd: number = this.getYEnd();
            const leftSidePaint: WallController.WallPaint = this.getLeftSidePaint();
            const leftSideColor: number = leftSidePaint === WallController.WallPaint.COLORED ? this.getLeftSideColor() : null;
            const leftSideTexture: HomeTexture = leftSidePaint === WallController.WallPaint.TEXTURED ? this.getLeftSideTextureController().getTexture() : null;
            const leftSideShininess: number = this.getLeftSideShininess();
            const leftSideBaseboardVisible: boolean = this.getLeftSideBaseboardController().getVisible();
            const leftSideBaseboardThickness: number = this.getLeftSideBaseboardController().getThickness();
            let leftSideBaseboardHeight: number = this.getLeftSideBaseboardController().getHeight();
            const leftSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint = this.getLeftSideBaseboardController().getPaint();
            const leftSideBaseboardColor: number = leftSideBaseboardPaint === BaseboardChoiceController.BaseboardPaint.COLORED ? this.getLeftSideBaseboardController().getColor() : null;
            const leftSideBaseboardTexture: HomeTexture = leftSideBaseboardPaint === BaseboardChoiceController.BaseboardPaint.TEXTURED ? this.getLeftSideBaseboardController().getTextureController().getTexture() : null;
            const rightSidePaint: WallController.WallPaint = this.getRightSidePaint();
            const rightSideColor: number = rightSidePaint === WallController.WallPaint.COLORED ? this.getRightSideColor() : null;
            const rightSideTexture: HomeTexture = rightSidePaint === WallController.WallPaint.TEXTURED ? this.getRightSideTextureController().getTexture() : null;
            const rightSideShininess: number = this.getRightSideShininess();
            const rightSideBaseboardVisible: boolean = this.getRightSideBaseboardController().getVisible();
            const rightSideBaseboardThickness: number = this.getRightSideBaseboardController().getThickness();
            let rightSideBaseboardHeight: number = this.getRightSideBaseboardController().getHeight();
            const rightSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint = this.getRightSideBaseboardController().getPaint();
            const rightSideBaseboardColor: number = rightSideBaseboardPaint === BaseboardChoiceController.BaseboardPaint.COLORED ? this.getRightSideBaseboardController().getColor() : null;
            const rightSideBaseboardTexture: HomeTexture = rightSideBaseboardPaint === BaseboardChoiceController.BaseboardPaint.TEXTURED ? this.getRightSideBaseboardController().getTextureController().getTexture() : null;
            const pattern: TextureImage = this.getPattern();
            const modifiedTopColor: boolean = this.getTopPaint() != null;
            const topColor: number = this.getTopPaint() === WallController.WallPaint.COLORED ? this.getTopColor() : null;
            const thickness: number = this.getThickness();
            let arcExtent: number = this.getArcExtentInDegrees();
            if (arcExtent != null){
                arcExtent = Math.fround(<number>/* toRadians */(x => x * Math.PI / 180)(arcExtent)); // (float)Math.toRadians (defect 386)
            }
            let height: number;
            if (this.getShape() === WallController.WallShape.SLOPING_WALL){
                height = this.getSlopingWallHeightAtStart();
            } else if (this.getShape() === WallController.WallShape.RECTANGULAR_WALL){
                height = this.getRectangularWallHeight();
            } else {
                height = null;
            }
            let heightAtEnd: number;
            if (this.getShape() === WallController.WallShape.SLOPING_WALL){
                heightAtEnd = this.getSlopingWallHeightAtEnd();
            } else if (this.getShape() === WallController.WallShape.RECTANGULAR_WALL){
                heightAtEnd = this.getRectangularWallHeight();
            } else {
                heightAtEnd = null;
            }
            if (height != null && heightAtEnd != null){
                const maxHeight: number = Math.max(height, heightAtEnd);
                if (leftSideBaseboardHeight != null){
                    leftSideBaseboardHeight = Math.min(leftSideBaseboardHeight, maxHeight);
                }
                if (rightSideBaseboardHeight != null){
                    rightSideBaseboardHeight = Math.min(rightSideBaseboardHeight, maxHeight);
                }
            }
            const modifiedWalls: WallController.ModifiedWall[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>selectedWalls.length));
            for(let i: number = 0; i < modifiedWalls.length; i++) {{
                modifiedWalls[i] = new WallController.ModifiedWall(/* get */selectedWalls[i]);
            };}
            WallController.doModifyWalls(modifiedWalls, this.preferences.getNewWallBaseboardThickness(), this.preferences.getNewWallBaseboardHeight(), xStart, yStart, xEnd, yEnd, leftSidePaint, leftSideColor, leftSideTexture, leftSideShininess, leftSideBaseboardVisible, leftSideBaseboardThickness, leftSideBaseboardHeight, leftSideBaseboardPaint, leftSideBaseboardColor, leftSideBaseboardTexture, rightSidePaint, rightSideColor, rightSideTexture, rightSideShininess, rightSideBaseboardVisible, rightSideBaseboardThickness, rightSideBaseboardHeight, rightSideBaseboardPaint, rightSideBaseboardColor, rightSideBaseboardTexture, pattern, modifiedTopColor, topColor, height, heightAtEnd, thickness, arcExtent);
            if (this.undoSupport != null){
                const undoableEdit: javax.swing.undo.UndoableEdit = new WallController.WallsModificationUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), modifiedWalls, this.preferences.getNewWallBaseboardThickness(), this.preferences.getNewWallBaseboardHeight(), xStart, yStart, xEnd, yEnd, leftSidePaint, leftSideColor, leftSideTexture, leftSideShininess, leftSideBaseboardVisible, leftSideBaseboardThickness, leftSideBaseboardHeight, leftSideBaseboardPaint, leftSideBaseboardColor, leftSideBaseboardTexture, rightSidePaint, rightSideColor, rightSideTexture, rightSideShininess, rightSideBaseboardVisible, rightSideBaseboardThickness, rightSideBaseboardHeight, rightSideBaseboardPaint, rightSideBaseboardColor, rightSideBaseboardTexture, pattern, modifiedTopColor, topColor, height, heightAtEnd, thickness, arcExtent);
                this.undoSupport.postEdit(undoableEdit);
            }
        }
    }

    /**
     * Modifies walls properties with the values in parameter.
     * @param {com.eteks.sweethome3d.viewcontroller.WallController.ModifiedWall[]} modifiedWalls
     * @param {number} newWallBaseboardThickness
     * @param {number} newWallBaseboardHeight
     * @param {number} xStart
     * @param {number} yStart
     * @param {number} xEnd
     * @param {number} yEnd
     * @param {WallController.WallPaint} leftSidePaint
     * @param {number} leftSideColor
     * @param {HomeTexture} leftSideTexture
     * @param {number} leftSideShininess
     * @param {boolean} leftSideBaseboardVisible
     * @param {number} leftSideBaseboardThickness
     * @param {number} leftSideBaseboardHeight
     * @param {BaseboardChoiceController.BaseboardPaint} leftSideBaseboardPaint
     * @param {number} leftSideBaseboardColor
     * @param {HomeTexture} leftSideBaseboardTexture
     * @param {WallController.WallPaint} rightSidePaint
     * @param {number} rightSideColor
     * @param {HomeTexture} rightSideTexture
     * @param {number} rightSideShininess
     * @param {boolean} rightSideBaseboardVisible
     * @param {number} rightSideBaseboardThickness
     * @param {number} rightSideBaseboardHeight
     * @param {BaseboardChoiceController.BaseboardPaint} rightSideBaseboardPaint
     * @param {number} rightSideBaseboardColor
     * @param {HomeTexture} rightSideBaseboardTexture
     * @param {Object} pattern
     * @param {boolean} modifiedTopColor
     * @param {number} topColor
     * @param {number} height
     * @param {number} heightAtEnd
     * @param {number} thickness
     * @param {number} arcExtent
     * @private
     */
    static doModifyWalls(modifiedWalls: WallController.ModifiedWall[], newWallBaseboardThickness: number, newWallBaseboardHeight: number, xStart: number, yStart: number, xEnd: number, yEnd: number, leftSidePaint: WallController.WallPaint, leftSideColor: number, leftSideTexture: HomeTexture, leftSideShininess: number, leftSideBaseboardVisible: boolean, leftSideBaseboardThickness: number, leftSideBaseboardHeight: number, leftSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint, leftSideBaseboardColor: number, leftSideBaseboardTexture: HomeTexture, rightSidePaint: WallController.WallPaint, rightSideColor: number, rightSideTexture: HomeTexture, rightSideShininess: number, rightSideBaseboardVisible: boolean, rightSideBaseboardThickness: number, rightSideBaseboardHeight: number, rightSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint, rightSideBaseboardColor: number, rightSideBaseboardTexture: HomeTexture, pattern: TextureImage, modifiedTopColor: boolean, topColor: number, height: number, heightAtEnd: number, thickness: number, arcExtent: number) {
        for(let index = 0; index < modifiedWalls.length; index++) {
            let modifiedWall = modifiedWalls[index];
            {
                const wall: Wall = modifiedWall.getWall();
                WallController.moveWallPoints(wall, xStart, yStart, xEnd, yEnd);
                if (leftSidePaint != null){
                    switch((leftSidePaint)) {
                    case WallController.WallPaint.DEFAULT:
                        wall.setLeftSideColor(null);
                        wall.setLeftSideTexture(null);
                        break;
                    case WallController.WallPaint.COLORED:
                        if (leftSideColor != null){
                            wall.setLeftSideColor(leftSideColor);
                        }
                        wall.setLeftSideTexture(null);
                        break;
                    case WallController.WallPaint.TEXTURED:
                        wall.setLeftSideColor(null);
                        if (leftSideTexture != null){
                            wall.setLeftSideTexture(leftSideTexture);
                        }
                        break;
                    }
                }
                if (leftSideShininess != null){
                    wall.setLeftSideShininess(leftSideShininess);
                }
                if (leftSideBaseboardVisible === false){
                    wall.setLeftSideBaseboard(null);
                } else {
                    const baseboard: Baseboard = wall.getLeftSideBaseboard();
                    if (leftSideBaseboardVisible === true || baseboard != null){
                        const baseboardThickness: number = baseboard != null ? baseboard.getThickness() : newWallBaseboardThickness;
                        const baseboardHeight: number = baseboard != null ? baseboard.getHeight() : newWallBaseboardHeight;
                        let baseboardColor: number = baseboard != null ? baseboard.getColor() : null;
                        let baseboardTexture: HomeTexture = baseboard != null ? baseboard.getTexture() : null;
                        if (leftSideBaseboardPaint != null){
                            switch((leftSideBaseboardPaint)) {
                            case BaseboardChoiceController.BaseboardPaint.DEFAULT:
                                baseboardColor = null;
                                baseboardTexture = null;
                                break;
                            case BaseboardChoiceController.BaseboardPaint.COLORED:
                                if (leftSideBaseboardColor != null){
                                    baseboardColor = leftSideBaseboardColor;
                                }
                                baseboardTexture = null;
                                break;
                            case BaseboardChoiceController.BaseboardPaint.TEXTURED:
                                baseboardColor = null;
                                if (leftSideBaseboardTexture != null){
                                    baseboardTexture = leftSideBaseboardTexture;
                                }
                                break;
                            }
                        }
                        wall.setLeftSideBaseboard(Baseboard.getInstance(leftSideBaseboardThickness != null ? leftSideBaseboardThickness : baseboardThickness, leftSideBaseboardHeight != null ? leftSideBaseboardHeight : baseboardHeight, baseboardColor, baseboardTexture));
                    }
                }
                if (rightSidePaint != null){
                    switch((rightSidePaint)) {
                    case WallController.WallPaint.DEFAULT:
                        wall.setRightSideColor(null);
                        wall.setRightSideTexture(null);
                        break;
                    case WallController.WallPaint.COLORED:
                        if (rightSideColor != null){
                            wall.setRightSideColor(rightSideColor);
                        }
                        wall.setRightSideTexture(null);
                        break;
                    case WallController.WallPaint.TEXTURED:
                        wall.setRightSideColor(null);
                        if (rightSideTexture != null){
                            wall.setRightSideTexture(rightSideTexture);
                        }
                        break;
                    }
                }
                if (rightSideShininess != null){
                    wall.setRightSideShininess(rightSideShininess);
                }
                if (rightSideBaseboardVisible === false){
                    wall.setRightSideBaseboard(null);
                } else {
                    const baseboard: Baseboard = wall.getRightSideBaseboard();
                    if (rightSideBaseboardVisible === true || baseboard != null){
                        const baseboardThickness: number = baseboard != null ? baseboard.getThickness() : newWallBaseboardThickness;
                        const baseboardHeight: number = baseboard != null ? baseboard.getHeight() : newWallBaseboardHeight;
                        let baseboardColor: number = baseboard != null ? baseboard.getColor() : null;
                        let baseboardTexture: HomeTexture = baseboard != null ? baseboard.getTexture() : null;
                        if (rightSideBaseboardPaint != null){
                            switch((rightSideBaseboardPaint)) {
                            case BaseboardChoiceController.BaseboardPaint.DEFAULT:
                                baseboardColor = null;
                                baseboardTexture = null;
                                break;
                            case BaseboardChoiceController.BaseboardPaint.COLORED:
                                if (rightSideBaseboardColor != null){
                                    baseboardColor = rightSideBaseboardColor;
                                }
                                baseboardTexture = null;
                                break;
                            case BaseboardChoiceController.BaseboardPaint.TEXTURED:
                                baseboardColor = null;
                                if (rightSideBaseboardTexture != null){
                                    baseboardTexture = rightSideBaseboardTexture;
                                }
                                break;
                            }
                        }
                        wall.setRightSideBaseboard(Baseboard.getInstance(rightSideBaseboardThickness != null ? rightSideBaseboardThickness : baseboardThickness, rightSideBaseboardHeight != null ? rightSideBaseboardHeight : baseboardHeight, baseboardColor, baseboardTexture));
                    }
                }
                if (pattern != null){
                    wall.setPattern(pattern);
                }
                if (modifiedTopColor){
                    wall.setTopColor(topColor);
                }
                if (height != null){
                    wall.setHeight(height);
                    if (heightAtEnd != null){
                        if (Object.is(heightAtEnd, height)){ // Float.equals (defect 382)
                            wall.setHeightAtEnd(null);
                        } else {
                            wall.setHeightAtEnd(heightAtEnd);
                        }
                    }
                }
                if (thickness != null){
                    wall.setThickness(/* floatValue */thickness);
                }
                if (arcExtent != null){
                    if (/* floatValue */arcExtent === 0){
                        wall.setArcExtent(null);
                    } else {
                        wall.setArcExtent(arcExtent);
                    }
                }
            }
        }
    }

    /**
     * Restores wall properties from the values stored in <code>modifiedWalls</code>.
     * @param {com.eteks.sweethome3d.viewcontroller.WallController.ModifiedWall[]} modifiedWalls
     * @private
     */
    static undoModifyWalls(modifiedWalls: WallController.ModifiedWall[]) {
        for(let index = 0; index < modifiedWalls.length; index++) {
            let modifiedWall = modifiedWalls[index];
            {
                const wall: Wall = modifiedWall.getWall();
                WallController.moveWallPoints(wall, modifiedWall.getXStart(), modifiedWall.getYStart(), modifiedWall.getXEnd(), modifiedWall.getYEnd());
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
    }

    static moveWallPoints(wall: Wall, xStart: number, yStart: number, xEnd: number, yEnd: number) {
        const wallAtStart: Wall = wall.getWallAtStart();
        if (xStart != null){
            wall.setXStart(xStart);
            if (wallAtStart != null){
                if (wallAtStart.getWallAtStart() === wall){
                    wallAtStart.setXStart(xStart);
                } else if (wallAtStart.getWallAtEnd() === wall){
                    wallAtStart.setXEnd(xStart);
                }
            }
        }
        if (yStart != null){
            wall.setYStart(yStart);
            if (wallAtStart != null){
                if (wallAtStart.getWallAtStart() === wall){
                    wallAtStart.setYStart(yStart);
                } else if (wallAtStart.getWallAtEnd() === wall){
                    wallAtStart.setYEnd(yStart);
                }
            }
        }
        const wallAtEnd: Wall = wall.getWallAtEnd();
        if (xEnd != null){
            wall.setXEnd(xEnd);
            if (wallAtEnd != null){
                if (wallAtEnd.getWallAtStart() === wall){
                    wallAtEnd.setXStart(xEnd);
                } else if (wallAtEnd.getWallAtEnd() === wall){
                    wallAtEnd.setXEnd(xEnd);
                }
            }
        }
        if (yEnd != null){
            wall.setYEnd(yEnd);
            if (wallAtEnd != null){
                if (wallAtEnd.getWallAtStart() === wall){
                    wallAtEnd.setYStart(yEnd);
                } else if (wallAtEnd.getWallAtEnd() === wall){
                    wallAtEnd.setYEnd(yEnd);
                }
            }
        }
    }
}
WallController["__class"] = "com.eteks.sweethome3d.viewcontroller.WallController";
WallController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace WallController {

    /**
     * The possible values for {@linkplain #getShape() wall shape}.
     * @enum
     * @property {WallController.WallShape} RECTANGULAR_WALL
     * @property {WallController.WallShape} SLOPING_WALL
     * @class
     */
    export enum WallShape {
        RECTANGULAR_WALL, SLOPING_WALL
    }

    /**
     * The possible values for {@linkplain #getLeftSidePaint() wall paint type}.
     * @enum
     * @property {WallController.WallPaint} DEFAULT
     * @property {WallController.WallPaint} COLORED
     * @property {WallController.WallPaint} TEXTURED
     * @class
     */
    export enum WallPaint {
        DEFAULT, COLORED, TEXTURED
    }

    /**
     * Undoable edit for walls modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class WallsModificationUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        modifiedWalls: WallController.ModifiedWall[];

        newWallBaseboardThickness: number;

        newWallBaseboardHeight: number;

        xStart: number;

        yStart: number;

        xEnd: number;

        yEnd: number;

        leftSidePaint: WallController.WallPaint;

        leftSideColor: number;

        leftSideTexture: HomeTexture;

        leftSideShininess: number;

        leftSideBaseboardVisible: boolean;

        leftSideBaseboardThickness: number;

        leftSideBaseboardHeight: number;

        leftSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint;

        leftSideBaseboardColor: number;

        leftSideBaseboardTexture: HomeTexture;

        rightSidePaint: WallController.WallPaint;

        rightSideColor: number;

        rightSideTexture: HomeTexture;

        rightSideShininess: number;

        rightSideBaseboardVisible: boolean;

        rightSideBaseboardThickness: number;

        rightSideBaseboardHeight: number;

        rightSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint;

        rightSideBaseboardColor: number;

        rightSideBaseboardTexture: HomeTexture;

        pattern: TextureImage;

        modifiedTopColor: boolean;

        topColor: number;

        height: number;

        heightAtEnd: number;

        thickness: number;

        arcExtent: number;

        constructor(home: Home, preferences: any, oldSelection: Selectable[], modifiedWalls: WallController.ModifiedWall[], newWallBaseboardThickness: number, newWallBaseboardHeight: number, xStart: number, yStart: number, xEnd: number, yEnd: number, leftSidePaint: WallController.WallPaint, leftSideColor: number, leftSideTexture: HomeTexture, leftSideShininess: number, leftSideBaseboardVisible: boolean, leftSideBaseboardThickness: number, leftSideBaseboardHeight: number, leftSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint, leftSideBaseboardColor: number, leftSideBaseboardTexture: HomeTexture, rightSidePaint: WallController.WallPaint, rightSideColor: number, rightSideTexture: HomeTexture, rightSideShininess: number, rightSideBaseboardVisible: boolean, rightSideBaseboardThickness: number, rightSideBaseboardHeight: number, rightSideBaseboardPaint: BaseboardChoiceController.BaseboardPaint, rightSideBaseboardColor: number, rightSideBaseboardTexture: HomeTexture, pattern: TextureImage, modifiedTopColor: boolean, topColor: number, height: number, heightAtEnd: number, thickness: number, arcExtent: number) {
            super(preferences, WallController, "undoModifyWallsName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.modifiedWalls === undefined) { this.modifiedWalls = null; }
            if (this.newWallBaseboardThickness === undefined) { this.newWallBaseboardThickness = 0; }
            if (this.newWallBaseboardHeight === undefined) { this.newWallBaseboardHeight = 0; }
            if (this.xStart === undefined) { this.xStart = null; }
            if (this.yStart === undefined) { this.yStart = null; }
            if (this.xEnd === undefined) { this.xEnd = null; }
            if (this.yEnd === undefined) { this.yEnd = null; }
            if (this.leftSidePaint === undefined) { this.leftSidePaint = null; }
            if (this.leftSideColor === undefined) { this.leftSideColor = null; }
            if (this.leftSideTexture === undefined) { this.leftSideTexture = null; }
            if (this.leftSideShininess === undefined) { this.leftSideShininess = null; }
            if (this.leftSideBaseboardVisible === undefined) { this.leftSideBaseboardVisible = null; }
            if (this.leftSideBaseboardThickness === undefined) { this.leftSideBaseboardThickness = null; }
            if (this.leftSideBaseboardHeight === undefined) { this.leftSideBaseboardHeight = null; }
            if (this.leftSideBaseboardPaint === undefined) { this.leftSideBaseboardPaint = null; }
            if (this.leftSideBaseboardColor === undefined) { this.leftSideBaseboardColor = null; }
            if (this.leftSideBaseboardTexture === undefined) { this.leftSideBaseboardTexture = null; }
            if (this.rightSidePaint === undefined) { this.rightSidePaint = null; }
            if (this.rightSideColor === undefined) { this.rightSideColor = null; }
            if (this.rightSideTexture === undefined) { this.rightSideTexture = null; }
            if (this.rightSideShininess === undefined) { this.rightSideShininess = null; }
            if (this.rightSideBaseboardVisible === undefined) { this.rightSideBaseboardVisible = null; }
            if (this.rightSideBaseboardThickness === undefined) { this.rightSideBaseboardThickness = null; }
            if (this.rightSideBaseboardHeight === undefined) { this.rightSideBaseboardHeight = null; }
            if (this.rightSideBaseboardPaint === undefined) { this.rightSideBaseboardPaint = null; }
            if (this.rightSideBaseboardColor === undefined) { this.rightSideBaseboardColor = null; }
            if (this.rightSideBaseboardTexture === undefined) { this.rightSideBaseboardTexture = null; }
            if (this.pattern === undefined) { this.pattern = null; }
            if (this.modifiedTopColor === undefined) { this.modifiedTopColor = false; }
            if (this.topColor === undefined) { this.topColor = null; }
            if (this.height === undefined) { this.height = null; }
            if (this.heightAtEnd === undefined) { this.heightAtEnd = null; }
            if (this.thickness === undefined) { this.thickness = null; }
            if (this.arcExtent === undefined) { this.arcExtent = null; }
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
            this.leftSideTexture = leftSideTexture;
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

        /**
         * 
         */
        public undo() {
            super.undo();
            WallController.undoModifyWalls(this.modifiedWalls);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            WallController.doModifyWalls(this.modifiedWalls, this.newWallBaseboardThickness, this.newWallBaseboardHeight, this.xStart, this.yStart, this.xEnd, this.yEnd, this.leftSidePaint, this.leftSideColor, this.leftSideTexture, this.leftSideShininess, this.leftSideBaseboardVisible, this.leftSideBaseboardThickness, this.leftSideBaseboardHeight, this.leftSideBaseboardPaint, this.leftSideBaseboardColor, this.leftSideBaseboardTexture, this.rightSidePaint, this.rightSideColor, this.rightSideTexture, this.rightSideShininess, this.rightSideBaseboardVisible, this.rightSideBaseboardThickness, this.rightSideBaseboardHeight, this.rightSideBaseboardPaint, this.rightSideBaseboardColor, this.rightSideBaseboardTexture, this.pattern, this.modifiedTopColor, this.topColor, this.height, this.heightAtEnd, this.thickness, this.arcExtent);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }
    }
    WallsModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.WallController.WallsModificationUndoableEdit";
    WallsModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Stores the current properties values of a modified wall.
     * @param {Wall} wall
     * @class
     */
    export class ModifiedWall {
        wall: Wall;

        xStart: number;

        yStart: number;

        xEnd: number;

        yEnd: number;

        leftSideColor: number;

        leftSideTexture: HomeTexture;

        leftSideShininess: number;

        leftSideBaseboard: Baseboard;

        rightSideColor: number;

        rightSideTexture: HomeTexture;

        rightSideShininess: number;

        rightSideBaseboard: Baseboard;

        pattern: TextureImage;

        topColor: number;

        height: number;

        heightAtEnd: number;

        thickness: number;

        arcExtent: number;

        public constructor(wall: Wall) {
            if (this.wall === undefined) { this.wall = null; }
            if (this.xStart === undefined) { this.xStart = 0; }
            if (this.yStart === undefined) { this.yStart = 0; }
            if (this.xEnd === undefined) { this.xEnd = 0; }
            if (this.yEnd === undefined) { this.yEnd = 0; }
            if (this.leftSideColor === undefined) { this.leftSideColor = null; }
            if (this.leftSideTexture === undefined) { this.leftSideTexture = null; }
            if (this.leftSideShininess === undefined) { this.leftSideShininess = 0; }
            if (this.leftSideBaseboard === undefined) { this.leftSideBaseboard = null; }
            if (this.rightSideColor === undefined) { this.rightSideColor = null; }
            if (this.rightSideTexture === undefined) { this.rightSideTexture = null; }
            if (this.rightSideShininess === undefined) { this.rightSideShininess = 0; }
            if (this.rightSideBaseboard === undefined) { this.rightSideBaseboard = null; }
            if (this.pattern === undefined) { this.pattern = null; }
            if (this.topColor === undefined) { this.topColor = null; }
            if (this.height === undefined) { this.height = null; }
            if (this.heightAtEnd === undefined) { this.heightAtEnd = null; }
            if (this.thickness === undefined) { this.thickness = 0; }
            if (this.arcExtent === undefined) { this.arcExtent = null; }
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

        public getHeight(): number {
            return this.height;
        }

        public getHeightAtEnd(): number {
            return this.heightAtEnd;
        }

        public getLeftSideColor(): number {
            return this.leftSideColor;
        }

        public getLeftSideTexture(): HomeTexture {
            return this.leftSideTexture;
        }

        public getLeftSideShininess(): number {
            return this.leftSideShininess;
        }

        public getLeftSideBaseboard(): Baseboard {
            return this.leftSideBaseboard;
        }

        public getRightSideColor(): number {
            return this.rightSideColor;
        }

        public getRightSideTexture(): HomeTexture {
            return this.rightSideTexture;
        }

        public getRightSideShininess(): number {
            return this.rightSideShininess;
        }

        public getRightSideBaseboard(): Baseboard {
            return this.rightSideBaseboard;
        }

        public getPattern(): TextureImage {
            return this.pattern;
        }

        public getTopColor(): number {
            return this.topColor;
        }

        public getThickness(): number {
            return this.thickness;
        }

        public getArcExtent(): number {
            return this.arcExtent;
        }
    }
    ModifiedWall["__class"] = "com.eteks.sweethome3d.viewcontroller.WallController.ModifiedWall";


    export class WallController$0 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.setLeftSidePaint(WallController.WallPaint.TEXTURED);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class WallController$1 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.setRightSidePaint(WallController.WallPaint.TEXTURED);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }

}


