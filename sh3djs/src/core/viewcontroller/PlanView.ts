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
 * The view that displays the plan of a home.
 * @author Emmanuel Puybaret
 * @class
 */
interface PlanView extends TransferableView, ExportableView {
    /**
     * Sets rectangle selection feedback coordinates.
     * @param {number} x0
     * @param {number} y0
     * @param {number} x1
     * @param {number} y1
     */
    setRectangleFeedback(x0: number, y0: number, x1: number, y1: number): void;

    /**
     * Ensures selected items are visible at screen and moves
     * scroll bars if needed.
     */
    makeSelectionVisible(): void;

    /**
     * Ensures the point at (<code>x</code>, <code>y</code>) is visible,
     * moving scroll bars if needed.
     * @param {number} x
     * @param {number} y
     */
    makePointVisible(x: number, y: number): void;

    /**
     * Returns the scale used to display the plan.
     * @return {number}
     */
    getScale(): number;

    /**
     * Sets the scale used to display the plan.
     * @param {number} scale
     */
    setScale(scale: number): void;

    /**
     * Returns the preferred scale to ensure it can be fully printed on the given print zone.
     * @param {number} preferredWidth  width of the zone in cm
     * @param {number} preferredHeight height of the zone in cm
     * @return {number}
     */
    getPrintPreferredScale(preferredWidth: number, preferredHeight: number): number;

    /**
     * Moves the view from (dx, dy) unit in the scrolling zone it belongs to.
     * @param {number} dx
     * @param {number} dy
     */
    moveView(dx: number, dy: number): void;

    /**
     * Returns <code>x</code> converted in model coordinates space.
     * @param {number} x
     * @return {number}
     */
    convertXPixelToModel(x: number): number;

    /**
     * Returns <code>y</code> converted in model coordinates space.
     * @param {number} y
     * @return {number}
     */
    convertYPixelToModel(y: number): number;

    /**
     * Returns <code>x</code> converted in screen coordinates space.
     * @param {number} x
     * @return {number}
     */
    convertXModelToScreen(x: number): number;

    /**
     * Returns <code>y</code> converted in screen coordinates space.
     * @param {number} y
     * @return {number}
     */
    convertYModelToScreen(y: number): number;

    /**
     * Returns the length in centimeters of a pixel with the current scale.
     * @return {number}
     */
    getPixelLength(): number;

    /**
     * Returns the coordinates of the bounding rectangle of the <code>text</code> displayed at
     * the point (<code>x</code>,<code>y</code>).
     * @param {string} text
     * @param {TextStyle} style
     * @param {number} x
     * @param {number} y
     * @param {number} angle
     * @return {float[][]}
     */
    getTextBounds(text: string, style: TextStyle, x: number, y: number, angle: number): number[][];

    /**
     * Sets the cursor of this component as rotation cursor.
     * @param {PlanView.CursorType} cursorType
     */
    setCursor(cursorType: PlanView.CursorType): void;

    /**
     * Sets tool tip text displayed as feedback.
     * @param {string} toolTipFeedback the text displayed in the tool tip
     * or <code>null</code> to make tool tip disappear.
     * @param {number} x
     * @param {number} y
     */
    setToolTipFeedback(toolTipFeedback: string | null, x: number, y: number): void;

    /**
     * Sets properties edited in tool tip.
     * @param {com.eteks.sweethome3d.viewcontroller.PlanController.EditableProperty[]} toolTipEditedProperties
     * @param {java.lang.Object[]} toolTipPropertyValues
     * @param {number} x
     * @param {number} y
     */
    setToolTipEditedProperties(toolTipEditedProperties: string[], toolTipPropertyValues: unknown[], x: number, y: number): void;

    /**
     * Sets the value of a property edited in tool tip.
     * @param {string} toolTipEditedProperty
     * @param {Object} toolTipPropertyValue
     */
    setToolTipEditedPropertyValue(toolTipEditedProperty: string, toolTipPropertyValue: unknown): void;

    /**
     * Deletes tool tip text from screen.
     */
    deleteToolTipFeedback(): void;

    /**
     * Sets whether the resize indicator of selected wall or piece of furniture
     * should be visible or not.
     * @param {boolean} resizeIndicatorVisible
     */
    setResizeIndicatorVisible(resizeIndicatorVisible: boolean): void;

    /**
     * Sets the location point for alignment feedback.
     * @param {Object} alignedObjectClass
     * @param {Object} alignedObject
     * @param {number} x
     * @param {number} y
     * @param {boolean} showPoint
     */
    setAlignmentFeedback(alignedObjectClass: ClassOf<Selectable>, alignedObject: Selectable | null, x: number, y: number, showPoint: boolean): void;

    /**
     * Sets the points used to draw an angle in plan view.
     * @param {number} xCenter
     * @param {number} yCenter
     * @param {number} x1
     * @param {number} y1
     * @param {number} x2
     * @param {number} y2
     */
    setAngleFeedback(xCenter: number, yCenter: number, x1: number, y1: number, x2: number, y2: number): void;

    /**
     * Sets the feedback of dragged items drawn during a drag and drop operation,
     * initiated from outside of plan view.
     * @param {*[]} draggedItems
     */
    setDraggedItemsFeedback(draggedItems: Array<Selectable>): void;

    /**
     * Sets the given dimension lines to be drawn as feedback.
     * @param {DimensionLine[]} dimensionLines
     */
    setDimensionLinesFeedback(dimensionLines: Array<DimensionLine>): void;

    /**
     * Deletes all elements shown as feedback.
     */
    deleteFeedback(): void;

    /**
     * Returns the component used as an horizontal ruler for this plan.
     * @return {Object}
     */
    getHorizontalRuler(): View;

    /**
     * Returns the component used as a vertical ruler for this plan.
     * @return {Object}
     */
    getVerticalRuler(): View;

    /**
     * Returns <code>true</code> if this plan accepts to import dragged items at the given coordinates.
     * @param {*[]} items
     * @param {number} x
     * @param {number} y
     * @return {boolean}
     */
    canImportDraggedItems(items: Array<Selectable>, x: number, y: number): boolean;

    /**
     * Returns the size of the given piece of furniture in the horizontal plan.
     * @param {HomePieceOfFurniture} piece
     * @return {float[]}
     */
    getPieceOfFurnitureSizeInPlan(piece: HomePieceOfFurniture): number[];

    /**
     * Returns <code>true</code> if the view is able to compute the size of horizontally rotated furniture.
     * @return {boolean}
     */
    isFurnitureSizeInPlanSupported(): boolean;
}

namespace PlanView {

    /**
     * The cursor types available in plan view.
     * @enum
     * @property {PlanView.CursorType} SELECTION
     * @property {PlanView.CursorType} PANNING
     * @property {PlanView.CursorType} DRAW
     * @property {PlanView.CursorType} ROTATION
     * @property {PlanView.CursorType} ELEVATION
     * @property {PlanView.CursorType} HEIGHT
     * @property {PlanView.CursorType} POWER
     * @property {PlanView.CursorType} RESIZE
     * @property {PlanView.CursorType} DUPLICATION
     * @property {PlanView.CursorType} MOVE
     * @class
     */
    export enum CursorType {
        SELECTION, PANNING, DRAW, ROTATION, ELEVATION, HEIGHT, POWER, RESIZE, DUPLICATION, MOVE
    }
}


