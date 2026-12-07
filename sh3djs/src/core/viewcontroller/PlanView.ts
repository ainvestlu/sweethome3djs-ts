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
     */
    makePointVisible(x: number, y: number): void;

    /**
     * Returns the scale used to display the plan.
     */
    getScale(): number;

    /**
     * Sets the scale used to display the plan.
     */
    setScale(scale: number): void;

    /**
     * Returns the preferred scale to ensure it can be fully printed on the given print zone.
     * @param preferredWidth  width of the zone in cm
     * @param preferredHeight height of the zone in cm
     */
    getPrintPreferredScale(preferredWidth: number, preferredHeight: number): number;

    /**
     * Moves the view from (dx, dy) unit in the scrolling zone it belongs to.
     */
    moveView(dx: number, dy: number): void;

    /**
     * Returns <code>x</code> converted in model coordinates space.
     */
    convertXPixelToModel(x: number): number;

    /**
     * Returns <code>y</code> converted in model coordinates space.
     */
    convertYPixelToModel(y: number): number;

    /**
     * Returns <code>x</code> converted in screen coordinates space.
     */
    convertXModelToScreen(x: number): number;

    /**
     * Returns <code>y</code> converted in screen coordinates space.
     */
    convertYModelToScreen(y: number): number;

    /**
     * Returns the length in centimeters of a pixel with the current scale.
     */
    getPixelLength(): number;

    /**
     * Returns the coordinates of the bounding rectangle of the <code>text</code> displayed at
     * the point (<code>x</code>,<code>y</code>).
     */
    getTextBounds(text: string | null, style: TextStyle, x: number, y: number, angle: number): number[][];

    /**
     * Sets the cursor of this component as rotation cursor.
     */
    setCursor(cursorType: PlanView.CursorType): void;

    /**
     * Sets tool tip text displayed as feedback.
     * @param toolTipFeedback the text displayed in the tool tip
     * or <code>null</code> to make tool tip disappear.
     */
    setToolTipFeedback(toolTipFeedback: string | null, x: number, y: number): void;

    /**
     * Sets properties edited in tool tip.
     */
    setToolTipEditedProperties(toolTipEditedProperties: string[], toolTipPropertyValues: unknown[], x: number, y: number): void;

    /**
     * Sets the value of a property edited in tool tip.
     */
    setToolTipEditedPropertyValue(toolTipEditedProperty: string, toolTipPropertyValue: unknown): void;

    /**
     * Deletes tool tip text from screen.
     */
    deleteToolTipFeedback(): void;

    /**
     * Sets whether the resize indicator of selected wall or piece of furniture
     * should be visible or not.
     */
    setResizeIndicatorVisible(resizeIndicatorVisible: boolean): void;

    /**
     * Sets the location point for alignment feedback.
     */
    setAlignmentFeedback(alignedObjectClass: ClassOf<Selectable>, alignedObject: Selectable | null, x: number, y: number, showPoint: boolean): void;

    /**
     * Sets the points used to draw an angle in plan view.
     */
    setAngleFeedback(xCenter: number, yCenter: number, x1: number, y1: number, x2: number, y2: number): void;

    /**
     * Sets the feedback of dragged items drawn during a drag and drop operation,
     * initiated from outside of plan view.
     */
    setDraggedItemsFeedback(draggedItems: Array<Selectable> | null): void;

    /**
     * Sets the given dimension lines to be drawn as feedback.
     */
    setDimensionLinesFeedback(dimensionLines: Array<DimensionLine> | null): void;

    /**
     * Deletes all elements shown as feedback.
     */
    deleteFeedback(): void;

    /**
     * Returns the component used as an horizontal ruler for this plan.
     */
    getHorizontalRuler(): View;

    /**
     * Returns the component used as a vertical ruler for this plan.
     */
    getVerticalRuler(): View;

    /**
     * Returns <code>true</code> if this plan accepts to import dragged items at the given coordinates.
     */
    canImportDraggedItems(items: Array<Selectable>, x: number, y: number): boolean;

    /**
     * Returns the size of the given piece of furniture in the horizontal plan.
     */
    getPieceOfFurnitureSizeInPlan(piece: HomePieceOfFurniture): number[];

    /**
     * Returns <code>true</code> if the view is able to compute the size of horizontally rotated furniture.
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


