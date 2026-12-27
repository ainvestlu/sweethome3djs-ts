/*
 * Converted from Sweet Home 3D JS 7.5.2's DimensionLine3D.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * DimensionLine3D.js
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
 * Root of a dimension line branch.
 * @author Emmanuel Puybaret
 */
class DimensionLine3D extends Object3DBranch {
    private dimensionLineRotations: DoubleMatrix.Matrix = DoubleMatrix.identity();

    private cameraChangeListener: ((ev: PropertyChangeEvent) => void) | null = null;

    private homeCameraListener: ((ev: PropertyChangeEvent) => void) | null = null;

    private dimensionLinesListener: CollectionListener<DimensionLine> | null = null;

    /**
     * Creates the 3D object matching the given dimension line.
     */
    public constructor(dimensionLine: DimensionLine, home: Home, preferences: UserPreferences | null, waitForLoading: boolean) {
        super(dimensionLine, home, preferences);

        this.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);

        this.update();
    }

    /**
     * Updates this branch from the dimension line.
     */
    public update(): void {
        const dimensionLine = this.getUserData() as DimensionLine;
        const level = dimensionLine.getLevel();
        const userPreferences = this.getUserPreferences();
        const home = this.getHome();
        if (dimensionLine.isVisibleIn3D() && (level == null || level.isViewableAndVisible())) {
            if (userPreferences == null || home == null) {
                throw new RangeError("A dimension line needs its home and the user preferences");
            }
            const dimensionLineLength = dimensionLine.getLength();
            const lengthText = userPreferences.getLengthUnit().getFormat().format(dimensionLineLength);
            let lengthStyle = dimensionLine.getLengthStyle();
            if (lengthStyle == null) {
                lengthStyle = userPreferences.getDefaultTextStyle(DimensionLine);
            }
            if (lengthStyle.getFontName() == null) {
                lengthStyle = lengthStyle.deriveStyle(userPreferences.getDefaultFontName());
            }
            const fontName = lengthStyle.getFontName() ?? "sans-serif";
            let fontHeight = lengthStyle.getFontSize();
            if (["Times", "Serif", "Helvetica"].indexOf(fontName) === -1) {
                fontHeight *= 1.18;
            }
            const fontDescent = 0.23 * fontHeight;
            const fontAscent = fontHeight - fontDescent;
            const offset = dimensionLine.getOffset();
            const zTranslation = offset <= 0
                ? -fontDescent - 1
                : fontAscent + 1;
            let transformGroup: TransformGroup3D;
            let linesShape: Shape3D;
            let linesAppearance: Appearance3D;
            let selectionLinesShape: Shape3D;
            let selectionAppearance: Appearance3D;
            if (this.getChildren().length === 0) {
                const group = new BranchGroup3D();

                transformGroup = new TransformGroup3D();
                transformGroup.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
                const labelTransformGroup = new TransformGroup3D();
                labelTransformGroup.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
                transformGroup.addChild(labelTransformGroup);

                const lengthLabel = new Label(lengthText, 0, zTranslation);
                lengthLabel.setColor(dimensionLine.getColor());
                lengthLabel.setStyle(lengthStyle);
                lengthLabel.setPitch(0);
                const label3D = new Label3D(lengthLabel, null, null, false);
                labelTransformGroup.addChild(label3D);

                linesShape = new Shape3D();
                linesAppearance = new Appearance3D();
                linesAppearance.setIllumination(0);
                linesShape.setAppearance(linesAppearance);
                linesShape.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
                transformGroup.addChild(linesShape);

                selectionLinesShape = new Shape3D();
                selectionAppearance = this.getSelectionAppearance();
                selectionLinesShape.setAppearance(selectionAppearance);
                selectionLinesShape.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
                selectionLinesShape.setPickable(false);
                transformGroup.addChild(selectionLinesShape);

                group.addChild(transformGroup);
                this.addChild(group);
            } else {
                transformGroup = (this.getChild(0) as Group3D).getChild(0) as TransformGroup3D;
                const label3D = (transformGroup.getChild(0) as Group3D).getChild(0);
                const lengthLabel = label3D.getUserData() as Label;
                lengthLabel.setText(lengthText);
                lengthLabel.setY(zTranslation);
                lengthLabel.setColor(dimensionLine.getColor());
                lengthLabel.setStyle(lengthStyle);
                (label3D as Label3D).update();

                linesShape = transformGroup.getChild(1) as Shape3D;
                linesAppearance = linesShape.getAppearance() as Appearance3D;

                selectionLinesShape = transformGroup.getChild(2) as Shape3D;
                selectionAppearance = selectionLinesShape.getAppearance() as Appearance3D;
            }

            const elevationStart = dimensionLine.getElevationStart();
            const startPointTransform = DoubleMatrix.translation(dimensionLine.getXStart(),
                level != null ? Math.fround(level.getElevation() + elevationStart) : elevationStart, dimensionLine.getYStart());

            // The rotations are computed in double precision as Java 3D's Transform3D does
            const elevationAngle = Math.atan2(Math.fround(dimensionLine.getElevationEnd() - elevationStart),
                Math.fround(dimensionLine.getXEnd() - dimensionLine.getXStart()));
            const endsAngle = Math.atan2(Math.fround(dimensionLine.getYStart() - dimensionLine.getYEnd()),
                Math.fround(dimensionLine.getXEnd() - dimensionLine.getXStart()));
            const dimensionLineRotations = DoubleMatrix.multiply(
                DoubleMatrix.multiply(DoubleMatrix.rotationZ(elevationAngle), DoubleMatrix.rotationY(endsAngle)),
                DoubleMatrix.rotationX(-dimensionLine.getPitch()));
            this.dimensionLineRotations = dimensionLineRotations;
            transformGroup.setTransform(DoubleMatrix.multiply(DoubleMatrix.multiply(startPointTransform, dimensionLineRotations),
                DoubleMatrix.translation(0, 0, offset)));

            // Handle dimension lines
            const endMarkSize = Math.fround(dimensionLine.getEndMarkSize() / 2);
            const linesCoordinates = [
                vec3.fromValues(0, 0, 0),
                vec3.fromValues(dimensionLineLength, 0, 0),
                vec3.fromValues(-endMarkSize, 0, endMarkSize),
                vec3.fromValues(endMarkSize, 0, -endMarkSize),
                vec3.fromValues(0, 0, endMarkSize),
                vec3.fromValues(0, 0, -endMarkSize),
                vec3.fromValues(dimensionLineLength - endMarkSize, 0, endMarkSize),
                vec3.fromValues(dimensionLineLength + endMarkSize, 0, -endMarkSize),
                vec3.fromValues(dimensionLineLength, 0, endMarkSize),
                vec3.fromValues(dimensionLineLength, 0, -endMarkSize),
                vec3.fromValues(0, 0, -offset),
                vec3.fromValues(0, 0, -endMarkSize),
                vec3.fromValues(dimensionLineLength, 0, -offset),
                vec3.fromValues(dimensionLineLength, 0, -endMarkSize)];
            const lines = new IndexedLineArray3D(linesCoordinates, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
            linesShape.setGeometry(lines, 0);
            selectionLinesShape.setGeometry(lines, 0);
            this.updateAppearanceMaterial(linesAppearance, dimensionLine.getColor() != null ? dimensionLine.getColor() : 0, 0, 0);

            const selectionVisible = userPreferences.isEditingIn3DViewEnabled()
                && home.isItemSelected(dimensionLine);
            // As there's no line thickness in WebGL just display either shapes
            selectionAppearance.setVisible(selectionVisible);
            linesAppearance.setVisible(!selectionVisible);

            this.updateLengthLabelDirection(home.getCamera());

            if (this.cameraChangeListener == null) {
                // Add camera listener to update length label direction
                const updatedHome = home;
                const cameraChangeListener = (ev: PropertyChangeEvent): void => {
                    const changedDimensionLine = this.getUserData() as DimensionLine;
                    const changedLevel = changedDimensionLine.getLevel();
                    if (this.getChildren().length > 0
                        && changedDimensionLine.isVisibleIn3D()
                        && (changedLevel == null || changedLevel.isViewableAndVisible())) {
                        const propertyName = ev.getPropertyName();
                        if ("X" === propertyName || "Y" === propertyName || "Z" === propertyName) {
                            this.updateLengthLabelDirection(updatedHome.getCamera());
                        }
                    }
                };
                const homeCameraListener = (ev: PropertyChangeEvent): void => {
                    const oldCamera = ev.getOldValue();
                    const newCamera = ev.getNewValue();
                    if (oldCamera instanceof Camera && newCamera instanceof Camera) {
                        oldCamera.removePropertyChangeListener(cameraChangeListener);
                        newCamera.addPropertyChangeListener(cameraChangeListener);
                    }
                    this.updateLengthLabelDirection(home.getCamera());
                };
                const dimensionLinesListener = (ev: CollectionEvent<DimensionLine>): void => {
                    if (ev.getType() === CollectionEvent.Type.DELETE && ev.getItem() === dimensionLine) {
                        home.getCamera().removePropertyChangeListener(cameraChangeListener);
                        home.removePropertyChangeListener("CAMERA", homeCameraListener);
                        home.removeDimensionLinesListener(dimensionLinesListener);
                    }
                };
                this.cameraChangeListener = cameraChangeListener;
                this.homeCameraListener = homeCameraListener;
                this.dimensionLinesListener = dimensionLinesListener;
                home.getCamera().addPropertyChangeListener(cameraChangeListener);
                home.addPropertyChangeListener("CAMERA", homeCameraListener);
                home.addDimensionLinesListener(dimensionLinesListener);
            }
        } else {
            this.removeAllChildren();
            if (home != null && this.cameraChangeListener != null && this.homeCameraListener != null && this.dimensionLinesListener != null) {
                home.getCamera().removePropertyChangeListener(this.cameraChangeListener);
                home.removePropertyChangeListener("CAMERA", this.homeCameraListener);
                home.removeDimensionLinesListener(this.dimensionLinesListener);
                this.cameraChangeListener = null;
                this.homeCameraListener = null;
                this.dimensionLinesListener = null;
            }
        }
    }

    /**
     * Updates length label direction to ensure it's always visible in the direction of writing.
     */
    private updateLengthLabelDirection(camera: Camera): void {
        const dimensionLine = this.getUserData() as DimensionLine;
        const rotations = this.dimensionLineRotations;
        // The normal is a float vector, as Java's Vector3f
        const normal = DoubleMatrix.transformPoint(rotations, 0, 1, 0).map(Math.fround);

        const cameraToDimensionLineDirection = [
            Math.fround(Math.fround(Math.fround(dimensionLine.getXEnd() + dimensionLine.getXStart()) / 2) - camera.getX()),
            Math.fround(Math.fround(Math.fround(dimensionLine.getElevationEnd() + dimensionLine.getElevationStart()) / 2) - camera.getZ()),
            Math.fround(Math.fround(Math.fround(dimensionLine.getYEnd() + dimensionLine.getYStart()) / 2) - camera.getY())];
        const dot = Math.fround(Math.fround(Math.fround(normal[0] * cameraToDimensionLineDirection[0])
            + Math.fround(normal[1] * cameraToDimensionLineDirection[1])) + Math.fround(normal[2] * cameraToDimensionLineDirection[2]));

        const labelTransformGroup = ((this.getChild(0) as Group3D).getChild(0) as Group3D).getChild(0) as TransformGroup3D;
        labelTransformGroup.setTransform(DoubleMatrix.multiply(DoubleMatrix.translation(Math.fround(dimensionLine.getLength() / 2), 0, 0),
            DoubleMatrix.rotationZ(dot > 0 ? Math.PI : 0)));
    }
}
