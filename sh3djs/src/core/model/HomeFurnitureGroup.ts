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
 * A group of furniture of furniture.
 * @author Emmanuel Puybaret
 */
class HomeFurnitureGroup extends HomePieceOfFurniture {
    public static readonly __class: string = "com.eteks.sweethome3d.model.HomeFurnitureGroup";

    /** The Java interfaces, read by JSweet-style interface tests (set below the class, where the signature audit reads it). */
    public static __interfaces: string[];

    /** The fields the page's recorder does not send (Java's transient ones and the cache). */
    public static readonly __transients: string[] = ['furnitureListener', 'shapeCache', 'propertyChangeSupport'];

    // The fields of HG:44-58, in the order of their declarations: the order of the keys the page's recorder sends
    // (tests/unit/core/recorder-keys.test.mjs). Java's resizable, deformable, texturable, doorOrWindow, dropOnTopElevation and
    // currency are named group... here: they are the group's own, apart from the piece's fields of the same Java names, which
    // HomePieceOfFurniture's methods read (docs/FORK.md, "Recorder keys renamed for Step 2")
    private furniture: HomePieceOfFurniture[];

    private groupResizable: boolean;

    private groupDeformable: boolean;

    private groupTexturable: boolean;

    private groupDoorOrWindow: boolean;

    private fixedWidth: number;

    private fixedDepth: number;

    private fixedHeight: number;

    private groupDropOnTopElevation: number;

    private groupCurrency: string | null;

    private furnitureListener: PropertyChangeListener | null;

    /**
     * Creates a group from the given <code>furniture</code> list, at the angle of its first piece.
     * The level of each piece of furniture of the group will be reset to <code>null</code> and if they belong to levels
     * with different elevations, their elevation will be updated to be relative to the elevation of the lowest level.
     * @java HomeFurnitureGroup(java.util.List,java.lang.String)
     */
    public constructor(...args: HomeFurnitureGroup.NameArguments);
    /**
     * Creates a group from the given <code>furniture</code> list, at the angle of the leading piece.
     * @java HomeFurnitureGroup(java.util.List,com.eteks.sweethome3d.model.HomePieceOfFurniture,java.lang.String)
     */
    public constructor(...args: HomeFurnitureGroup.LeadingPieceArguments);
    /**
     * Creates a group from the given <code>furniture</code> list, at the given <code>angle</code>.
     * @java HomeFurnitureGroup(java.util.List,float,boolean,java.lang.String)
     */
    public constructor(...args: HomeFurnitureGroup.AngleArguments);
    /**
     * Creates a group of the given <code>id</code> from the given <code>furniture</code> list, at the given <code>angle</code>.
     * @java HomeFurnitureGroup(java.lang.String,java.util.List,float,boolean,java.lang.String)
     */
    public constructor(...args: HomeFurnitureGroup.IdArguments);
    public constructor(...args: HomeFurnitureGroup.Arguments) {
        // super(...) in each branch (docs/AUDIT.md, form 2): every Java chain ends in the 5-argument constructor (HG:101-139). Each
        // branch takes the values of its shape, with its chain's, in Java's order of evaluation; TypeScript narrows the union of the
        // shapes by the number of arguments. Each super call reads furniture.get(0) after its own check (Java's
        // IndexOutOfBoundsException for an empty list, defect 167).
        let furniture: HomePieceOfFurniture[];
        let angle: number;
        let modelMirrored: boolean;
        let name: string | null;
        if (args.length === 2) {
            // (furniture, name), HG:65-68: this(furniture, furniture.get(0), name), then HG:80: leadingPiece.getAngle()
            [furniture, name] = args;
            Objects.checkIndex(0, furniture.length);
            [angle, modelMirrored] = [furniture[0].getAngle(), false];
            const id = HomeObject.createId("furnitureGroup");
            Objects.checkIndex(0, furniture.length);
            super(id, furniture[0]);
        } else if (args.length === 3) {
            // (furniture, leadingPiece, name), HG:77-81: this(furniture, leadingPiece.getAngle(), false, name)
            const leadingPiece = args[1];
            [furniture, name] = [args[0], args[2]];
            [angle, modelMirrored] = [leadingPiece.getAngle(), false];
            const id = HomeObject.createId("furnitureGroup");
            Objects.checkIndex(0, furniture.length);
            super(id, furniture[0]);
        } else if (args.length === 4) {
            // (furniture, angle, modelMirrored, name), HG:89-93: this(createId("furnitureGroup"), furniture, angle, modelMirrored, name)
            [furniture, angle, modelMirrored, name] = args;
            const id = HomeObject.createId("furnitureGroup");
            Objects.checkIndex(0, furniture.length);
            super(id, furniture[0]);
        } else {
            // (id, furniture, angle, modelMirrored, name), HG:101-105
            const id = args[0];
            [furniture, angle, modelMirrored, name] = [args[1], args[2], args[3], args[4]];
            Objects.checkIndex(0, furniture.length);
            super(id, furniture[0]);
        }
        // HG:106-109, each field first set in the order of the declarations: Java's default value for those it sets later (HG:44-58)
        this.furniture = furniture.slice(0);
        this.groupResizable = true;
        this.groupDeformable = true;
        this.groupTexturable = true;
        this.groupDoorOrWindow = false;
        this.fixedWidth = 0;
        this.fixedDepth = 0;
        this.fixedHeight = 0;
        this.groupDropOnTopElevation = 0;
        this.groupCurrency = null;
        this.furnitureListener = null;
        // HG:111-138
        let movable = true;
        let visible = false;
        for (let index = 0; index < furniture.length; index++) {
            const piece = furniture[index];
            movable = piece.isMovable() && movable;
            visible = piece.isVisible() || visible;
        }
        this.setName(name);
        this.setCatalogId(null);
        this.setDescription(null);
        this.setInformation(null);
        this.setCreator(null);
        this.setNameVisible(false);
        this.setNameXOffset(0);
        this.setNameYOffset(0);
        this.setNameAngle(0);
        this.setNameStyle(null);
        super.setIcon(null);
        super.setPlanIcon(null);
        super.setModel(null);
        super.setMovable(movable);
        super.setAngle(angle);
        super.setModelMirrored(modelMirrored);
        this.setVisible(visible);
        this.updateLocationAndSize(furniture, angle, true);
        this.addFurnitureListener();
    }

    /**
     * Updates the location and size of this group from the furniture it contains (HG:156-261). Private in Java; not private here,
     * as the nested <code>LocationAndSizeChangeListener</code> calls it from outside the class body.
     */
    updateLocationAndSize(furniture: HomePieceOfFurniture[], angle: number, init: boolean): void {
        this.groupResizable = true;
        this.groupDeformable = true;
        this.groupTexturable = true;
        this.groupDoorOrWindow = true;
        // List.get(0): the list of a subclass's getFurniture may be empty (defect 178)
        this.groupCurrency = furniture[Objects.checkIndex(0, furniture.length)].getCurrency();
        for (let index = 0; index < furniture.length; index++) {
            const piece = furniture[index];
            this.groupResizable = piece.isResizable() && this.groupResizable;
            this.groupDeformable = piece.isDeformable() && this.groupDeformable;
            this.groupTexturable = piece.isTexturable() && this.groupTexturable;
            this.groupDoorOrWindow = piece.isDoorOrWindow() && this.groupDoorOrWindow;
            if (this.groupCurrency != null) {
                const pieceCurrency = piece.getCurrency();
                if (pieceCurrency == null || !(pieceCurrency === this.groupCurrency)) {
                    this.groupCurrency = null;
                }
            }
        }
        let elevation = 3.4028235E38; // Float.MAX_VALUE
        if (init) {
            let minLevel: Level | null = null;
            for (let index = 0; index < furniture.length; index++) {
                const level = furniture[index].getLevel();
                if (level != null && (minLevel == null || level.getElevation() < minLevel.getElevation())) {
                    minLevel = level;
                }
            }
            for (let index = 0; index < furniture.length; index++) {
                const piece = furniture[index];
                if (piece.getLevel() != null) {
                    if (minLevel == null) {
                        // Java's NullPointerException at HG:189 (message printed by OpenJDK 21, compiled with -g): a piece
                        // without a level in the first loop has one here (a subclass's getLevel)
                        throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Level.getElevation()" because "minLevel" is null');
                    }
                    elevation = Math.min(elevation, piece.getGroundElevation() - minLevel.getElevation());
                    piece.setElevation(piece.getGroundElevation() - minLevel.getElevation());
                    piece.setLevel(null);
                } else {
                    elevation = Math.min(elevation, piece.getElevation());
                }
            }
        } else {
            for (let index = 0; index < furniture.length; index++) {
                elevation = Math.min(elevation, furniture[index].getElevation());
            }
        }
        let height = 0;
        let dropOnTopElevation = -1;
        for (let index = 0; index < furniture.length; index++) {
            const piece = furniture[index];
            height = Math.max(height, piece.getElevation() + piece.getHeightInPlan());
            if (piece.getDropOnTopElevation() >= 0) {
                dropOnTopElevation = Math.max(dropOnTopElevation,
                    piece.getElevation() + piece.getHeightInPlan() * piece.getDropOnTopElevation());
            }
        }
        height -= elevation;
        dropOnTopElevation -= elevation;
        const rotation = java.awt.geom.AffineTransform.getRotateInstance(-angle);
        let unrotatedBoundingRectangle: java.awt.geom.Rectangle2D | null = null;
        const pieces = this.getFurnitureWithoutGroups(furniture);
        for (let index = 0; index < pieces.length; index++) {
            const pieceShape = new java.awt.geom.GeneralPath();
            const points = pieces[index].getPoints();
            pieceShape.moveTo(points[0][0], points[0][1]);
            for (let i = 1; i < points.length; i++) {
                pieceShape.lineTo(points[i][0], points[i][1]);
            }
            pieceShape.closePath();
            if (unrotatedBoundingRectangle == null) {
                unrotatedBoundingRectangle = pieceShape.createTransformedShape(rotation).getBounds2D();
            } else {
                unrotatedBoundingRectangle.add(pieceShape.createTransformedShape(rotation).getBounds2D());
            }
        }
        if (unrotatedBoundingRectangle == null) {
            // Java's NullPointerException at HG:232 (message printed by OpenJDK 21, compiled with -g): no piece once the groups are
            // opened (a subclass's getFurniture)
            throw new TypeError('Cannot invoke "java.awt.geom.Rectangle2D.getCenterX()" because "unrotatedBoundingRectangle" is null');
        }
        const center = new java.awt.geom.Point2D.Float(unrotatedBoundingRectangle.getCenterX(), unrotatedBoundingRectangle.getCenterY());
        rotation.setToRotation(angle);
        rotation.transform(center, center);
        if (this.groupResizable) {
            const width = unrotatedBoundingRectangle.getWidth();
            super.setWidth(width);
            super.setWidthInPlan(width);
            const depth = unrotatedBoundingRectangle.getHeight();
            super.setDepth(depth);
            super.setDepthInPlan(depth);
            super.setHeight(height);
            super.setHeightInPlan(height);
        } else {
            this.fixedWidth = unrotatedBoundingRectangle.getWidth();
            this.fixedDepth = unrotatedBoundingRectangle.getHeight();
            this.fixedHeight = height;
        }
        this.groupDropOnTopElevation = dropOnTopElevation / height;
        super.setX(center.getX());
        super.setY(center.getY());
        super.setElevation(elevation);
    }

    /**
     * Adds a listener to the furniture of this group that will update the size and location
     * of the group when its furniture is moved or resized.
     */
    private addFurnitureListener(): void {
        const furnitureListener = new HomeFurnitureGroup.LocationAndSizeChangeListener(this);
        this.furnitureListener = furnitureListener;
        for (let index = 0; index < this.furniture.length; index++) {
            this.furniture[index].addPropertyChangeListener(furnitureListener);
        }
    }

    /**
     * Returns all the pieces of the given <code>furniture</code> list.
     */
    private getFurnitureWithoutGroups(furniture: HomePieceOfFurniture[]): HomePieceOfFurniture[] {
        let pieces: HomePieceOfFurniture[] = [];
        for (let index = 0; index < furniture.length; index++) {
            const piece = furniture[index];
            if (piece instanceof HomeFurnitureGroup) {
                pieces = pieces.concat(this.getFurnitureWithoutGroups(piece.getFurniture()));
            } else {
                pieces.push(piece);
            }
        }
        return pieces;
    }

    /**
     * Returns the furniture of this group and of all its subgroups, including the possible child furniture groups.
     */
    public getAllFurniture(): HomePieceOfFurniture[] {
        let pieces = this.furniture.slice(0);
        const furniture = this.getFurniture();
        for (let index = 0; index < furniture.length; index++) {
            const piece = furniture[index];
            if (piece instanceof HomeFurnitureGroup) {
                pieces = pieces.concat(piece.getAllFurniture());
            }
        }
        return pieces;
    }

    /**
     * Returns a list of the furniture of this group.
     */
    public getFurniture(): HomePieceOfFurniture[] {
        return this.furniture.slice(0);
    }

    /**
     * Adds the <code>piece</code> in parameter at the given <code>index</code>. Package-private in Java: <code>Home</code> calls it.
     */
    addPieceOfFurniture(piece: HomePieceOfFurniture, index: number): void {
        this.furniture = this.furniture.slice(0);
        piece.setLevel(this.getLevel());
        // ArrayList.add(int, E): an index out of [0, size] throws (defect 177; message printed by OpenJDK 21)
        if (index < 0 || index > this.furniture.length) {
            throw new IndexOutOfBoundsException("Index: " + index + ", Size: " + this.furniture.length);
        }
        this.furniture.splice(index, 0, piece);
        piece.addPropertyChangeListener(this.furnitureListener);
        this.updateLocationAndSize(this.furniture, this.getAngle(), false);
    }

    /**
     * Deletes the <code>piece</code> in parameter from this group. Package-private in Java: <code>Home</code> calls it.
     * @throws IllegalStateException if the last piece in this group is the one in parameter
     */
    deletePieceOfFurniture(piece: HomePieceOfFurniture): void {
        const index = this.furniture.indexOf(piece);
        if (index !== -1) {
            if (this.furniture.length > 1) {
                piece.setLevel(null);
                piece.removePropertyChangeListener(this.furnitureListener);
                this.furniture = this.furniture.slice(0);
                this.furniture.splice(index, 1);
                this.updateLocationAndSize(this.furniture, this.getAngle(), false);
            } else {
                throw new IllegalStateException("Group can't be empty");
            }
        }
    }

    /**
     * Returns the catalog ID of this group.
     */
    public getCatalogId(): string | null {
        return super.getCatalogId();
    }

    /**
     * Returns the information associated with this group.
     */
    public getInformation(): string | null {
        return super.getInformation();
    }

    /**
     * Returns <code>true</code> if this group is movable.
     */
    public isMovable(): boolean {
        return super.isMovable();
    }

    /**
     * Sets whether this group is movable or not.
     */
    public setMovable(movable: boolean): void {
        super.setMovable(movable);
    }

    /**
     * Returns <code>true</code> if all furniture of this group are doors or windows.
     */
    public isDoorOrWindow(): boolean {
        return this.groupDoorOrWindow;
    }

    /**
     * Returns <code>true</code> if all furniture of this group are resizable.
     */
    public isResizable(): boolean {
        return this.groupResizable;
    }

    /**
     * Returns <code>true</code> if all furniture of this group are deformable.
     */
    public isDeformable(): boolean {
        return this.groupDeformable;
    }

    /**
     * Returns <code>true</code> if all furniture of this group are texturable.
     */
    public isTexturable(): boolean {
        return this.groupTexturable;
    }

    /**
     * Returns <code>false</code>.
     */
    public isHorizontallyRotatable(): boolean {
        return false;
    }

    /**
     * Returns the width of this group.
     */
    public getWidth(): number {
        if (!this.groupResizable) {
            return this.fixedWidth;
        } else {
            return super.getWidth();
        }
    }

    /**
     * Returns the width of this group. As a group can't be rotated around an horizontal axis,
     * its width in the horizontal plan is equal to its width.
     */
    public getWidthInPlan(): number {
        return this.getWidth();
    }

    /**
     * Returns the depth of this group.
     */
    public getDepth(): number {
        if (!this.groupResizable) {
            return this.fixedDepth;
        } else {
            return super.getDepth();
        }
    }

    /**
     * Returns the depth of this group. As a group can't be rotated around an horizontal axis,
     * its depth in the horizontal plan is equal to its depth.
     */
    public getDepthInPlan(): number {
        return this.getDepth();
    }

    /**
     * Returns the height of this group.
     */
    public getHeight(): number {
        if (!this.groupResizable) {
            return this.fixedHeight;
        } else {
            return super.getHeight();
        }
    }

    /**
     * Returns the height of this group. As a group can't be rotated around an horizontal axis,
     * its height in the horizontal plan is equal to its height.
     */
    public getHeightInPlan(): number {
        return this.getHeight();
    }

    /**
     * Returns <code>true</code> if this piece or a child of this group is rotated around an horizontal axis.
     */
    public isHorizontallyRotated(): boolean {
        if (super.isHorizontallyRotated()) {
            return true;
        } else {
            const furniture = this.getFurniture();
            for (let index = 0; index < furniture.length; index++) {
                if (furniture[index].isHorizontallyRotated()) {
                    return true;
                }
            }
            return false;
        }
    }

    /**
     * Returns the elevation at which should be placed an object dropped on this group.
     */
    public getDropOnTopElevation(): number {
        return this.groupDropOnTopElevation;
    }

    /**
     * Returns <code>null</code>.
     */
    public getIcon(): Content | null {
        return null;
    }

    /**
     * @throws IllegalStateException
     */
    public setIcon(icon: Content | null): void {
        throw new IllegalStateException("Can't set icon of a group");
    }

    /**
     * Returns <code>null</code>.
     */
    public getPlanIcon(): Content | null {
        return null;
    }

    /**
     * @throws IllegalStateException
     */
    public setPlanIcon(planIcon: Content | null): void {
        throw new IllegalStateException("Can't set plan icon of a group");
    }

    /**
     * Returns <code>null</code>.
     */
    public getModel(): Content | null {
        return null;
    }

    /**
     * @throws IllegalStateException
     */
    public setModel(model: Content | null): void {
        throw new IllegalStateException("Can't set model of a group");
    }

    /**
     * Returns <code>null</code>.
     */
    public getModelSize(): number | null {
        return null;
    }

    /**
     * @throws IllegalStateException
     */
    public setModelSize(modelSize: number | null): void {
        throw new IllegalStateException("Can't set model size of a group");
    }

    /**
     * Returns an identity matrix.
     */
    public getModelRotation(): number[][] {
        return PieceOfFurniture.IDENTITY_ROTATION;
    }

    /**
     * @throws IllegalStateException
     */
    public setModelRotation(modelRotation: number[][]): void {
        throw new IllegalStateException("Can't set model rotation of a group");
    }

    /**
     * Returns <code>true</code>.
     */
    public isModelCenteredAtOrigin(): boolean {
        return true;
    }

    /**
     * Returns 0.
     */
    public getModelFlags(): number {
        return 0;
    }

    /**
     * @throws IllegalStateException
     */
    public setModelFlags(modelFlags: number): void {
        throw new IllegalStateException("Can't set model flags attribute of a group");
    }

    /**
     * Returns <code>false</code>.
     */
    public isBackFaceShown(): boolean {
        return false;
    }

    /**
     * @throws IllegalStateException
     * @deprecated
     */
    public setBackFaceShown(backFaceShown: boolean): void {
        throw new IllegalStateException("Can't set back face shown attribute of a group");
    }

    /**
     * Returns <code>null</code>.
     */
    public getModelTransformations(): Transformation[] | null {
        return null;
    }

    /**
     * Sets the transformations of this group.
     */
    public setModelTransformations(modelTransformations: Transformation[] | null): void {
        if (this.isDeformable()) {
            for (let index = 0; index < this.furniture.length; index++) {
                const piece = this.furniture[index];
                piece.setModelTransformations(modelTransformations);
            }
        }
    }

    /**
     * Returns 0.
     */
    public getPitch(): number {
        return 0;
    }

    /**
     * Returns 0.
     */
    public getRoll(): number {
        return 0;
    }

    /**
     * Returns <code>null</code>.
     */
    public getStaircaseCutOutShape(): string | null {
        return null;
    }

    /**
     * @throws IllegalStateException
     */
    public setStaircaseCutOutShape(staircaseCutOutShape: string | null): void {
        throw new IllegalStateException("Can't set staircase cut out shape of a group");
    }

    /**
     * Returns the creator set for this group.
     */
    public getCreator(): string | null {
        return super.getCreator();
    }

    /**
     * Returns the price of the furniture of this group with a price.
     */
    public getPrice(): Big | null {
        let price: Big | null = null;
        for (let index = 0; index < this.furniture.length; index++) {
            const piece = this.furniture[index];
            // the getter read for the test, then again for the value, as Java does (HG:739-745)
            if (piece.getPrice() != null) {
                if (price == null) {
                    price = piece.getPrice();
                } else {
                    const piecePrice = piece.getPrice();
                    if (piecePrice == null) {
                        // BigDecimal.add(null): a subclass's getPrice that gave a price to the test (defect 207; message printed by
                        // OpenJDK 21)
                        throw new TypeError('Cannot read field "intCompact" because "augend" is null');
                    }
                    price = price.plus(piecePrice);
                }
            }
        }
        if (price == null) {
            return super.getPrice();
        } else {
            return price;
        }
    }

    /**
     * Sets the price of this group.
     * @throws UnsupportedOperationException if the price of one of the pieces is set
     */
    public setPrice(price: Big | null): void {
        for (let index = 0; index < this.furniture.length; index++) {
            const piece = this.furniture[index];
            if (piece.getPrice() != null) {
                throw new UnsupportedOperationException("Can't change the price of a group containing pieces with a price");
            }
        }
        super.setPrice(price);
    }

    /**
     * Returns the VAT percentage of the furniture of this group
     * or <code>null</code> if one piece has no VAT percentage
     * or has a VAT percentage different from the other furniture.
     */
    public getValueAddedTaxPercentage(): Big | null {
        const valueAddedTaxPercentage = this.furniture[0].getValueAddedTaxPercentage();
        if (valueAddedTaxPercentage != null) {
            for (let index = 0; index < this.furniture.length; index++) {
                const pieceValueAddedTaxPercentage = this.furniture[index].getValueAddedTaxPercentage();
                if (pieceValueAddedTaxPercentage == null || !pieceValueAddedTaxPercentage.eq(valueAddedTaxPercentage)) {
                    return null;
                }
            }
        }
        return valueAddedTaxPercentage;
    }

    /**
     * Returns the currency of the furniture of this group
     * or <code>null</code> if one piece has no currency
     * or has a currency different from the other furniture.
     */
    public getCurrency(): string | null {
        return this.groupCurrency;
    }

    /**
     * Returns the VAT of the furniture of this group.
     */
    public getValueAddedTax(): Big | null {
        let valueAddedTax: Big | null = null;
        for (let index = 0; index < this.furniture.length; index++) {
            const pieceValueAddedTax = this.furniture[index].getValueAddedTax();
            if (pieceValueAddedTax != null) {
                if (valueAddedTax == null) {
                    valueAddedTax = pieceValueAddedTax;
                } else {
                    valueAddedTax = valueAddedTax.plus(pieceValueAddedTax);
                }
            }
        }
        return valueAddedTax;
    }

    /**
     * Returns the total price of the furniture of this group.
     */
    public getPriceValueAddedTaxIncluded(): Big | null {
        let priceValueAddedTaxIncluded: Big | null = null;
        for (let index = 0; index < this.furniture.length; index++) {
            const piece = this.furniture[index];
            if (piece.getPrice() != null) {
                if (priceValueAddedTaxIncluded == null) {
                    priceValueAddedTaxIncluded = piece.getPriceValueAddedTaxIncluded();
                } else {
                    const piecePriceValueAddedTaxIncluded = piece.getPriceValueAddedTaxIncluded();
                    if (piecePriceValueAddedTaxIncluded == null) {
                        // BigDecimal.add(null): a child group priced by its own price, without priced pieces (defect 176; message
                        // printed by OpenJDK 21)
                        throw new TypeError('Cannot read field "intCompact" because "augend" is null');
                    }
                    priceValueAddedTaxIncluded = priceValueAddedTaxIncluded.plus(piecePriceValueAddedTaxIncluded);
                }
            }
        }
        return priceValueAddedTaxIncluded;
    }

    /**
     * Returns <code>null</code>.
     */
    public getColor(): number | null {
        return null;
    }

    /**
     * Sets the <code>color</code> of the furniture of this group.
     */
    public setColor(color: number | null): void {
        if (this.isTexturable()) {
            for (let index = 0; index < this.furniture.length; index++) {
                const piece = this.furniture[index];
                piece.setColor(color);
            }
        }
    }

    /**
     * Returns <code>null</code>.
     */
    public getTexture(): HomeTexture | null {
        return null;
    }

    /**
     * Sets the <code>texture</code> of the furniture of this group.
     */
    public setTexture(texture: HomeTexture | null): void {
        if (this.isTexturable()) {
            for (let index = 0; index < this.furniture.length; index++) {
                const piece = this.furniture[index];
                piece.setTexture(texture);
            }
        }
    }

    /**
     * Returns <code>null</code>.
     */
    public getModelMaterials(): HomeMaterial[] | null {
        return null;
    }

    /**
     * Sets the materials of the furniture of this group.
     */
    public setModelMaterials(modelMaterials: HomeMaterial[] | null): void {
        if (this.isTexturable()) {
            for (let index = 0; index < this.furniture.length; index++) {
                const piece = this.furniture[index];
                piece.setModelMaterials(modelMaterials);
            }
        }
    }

    /**
     * Returns <code>null</code>.
     */
    public getShininess(): number | null {
        return null;
    }

    /**
     * Sets the shininess of the furniture of this group.
     */
    public setShininess(shininess: number | null): void {
        if (this.isTexturable()) {
            for (let index = 0; index < this.furniture.length; index++) {
                const piece = this.furniture[index];
                piece.setShininess(shininess);
            }
        }
    }

    /**
     * Sets the <code>angle</code> of the furniture of this group.
     */
    public setAngle(angle: number): void {
        if (angle !== this.getAngle()) {
            const angleDelta = angle - this.getAngle();
            const cosAngleDelta = Math.cos(angleDelta);
            const sinAngleDelta = Math.sin(angleDelta);
            for (let index = 0; index < this.furniture.length; index++) {
                const piece = this.furniture[index];
                piece.removePropertyChangeListener(this.furnitureListener);
                piece.setAngle(piece.getAngle() + angleDelta);
                const newX = this.getX() + ((piece.getX() - this.getX()) * cosAngleDelta - (piece.getY() - this.getY()) * sinAngleDelta);
                const newY = this.getY() + ((piece.getX() - this.getX()) * sinAngleDelta + (piece.getY() - this.getY()) * cosAngleDelta);
                piece.setX(newX);
                piece.setY(newY);
                piece.addPropertyChangeListener(this.furnitureListener);
            }
            super.setAngle(angle);
        }
    }

    /**
     * Sets the <code>abscissa</code> of this group and moves its furniture accordingly.
     */
    public setX(x: number): void {
        if (x !== this.getX()) {
            const dx = x - this.getX();
            for (let index = 0; index < this.furniture.length; index++) {
                const piece = this.furniture[index];
                piece.removePropertyChangeListener(this.furnitureListener);
                piece.setX(piece.getX() + dx);
                piece.addPropertyChangeListener(this.furnitureListener);
            }
            super.setX(x);
        }
    }

    /**
     * Sets the <code>ordinate</code> of this group and moves its furniture accordingly.
     */
    public setY(y: number): void {
        if (y !== this.getY()) {
            const dy = y - this.getY();
            for (let index = 0; index < this.furniture.length; index++) {
                const piece = this.furniture[index];
                piece.removePropertyChangeListener(this.furnitureListener);
                piece.setY(piece.getY() + dy);
                piece.addPropertyChangeListener(this.furnitureListener);
            }
            super.setY(y);
        }
    }

    /**
     * Sets the <code>width</code> of this group, then moves and resizes its furniture accordingly.
     * This method shouldn't be called on a group that contain furniture rotated around an horizontal axis.
     */
    public setWidth(width: number): void {
        if (width !== this.getWidth()) {
            const widthFactor = width / this.getWidth();
            const angle = this.getAngle();
            for (let index = 0; index < this.furniture.length; index++) {
                const piece = this.furniture[index];
                piece.removePropertyChangeListener(this.furnitureListener);
                const angleDelta = piece.getAngle() - angle;
                const pieceWidth = piece.getWidth();
                const pieceDepth = piece.getDepth();
                piece.setWidth(pieceWidth + pieceWidth * (widthFactor - 1) * Math.abs(Math.cos(angleDelta)));
                piece.setDepth(pieceDepth + pieceDepth * (widthFactor - 1) * Math.abs(Math.sin(angleDelta)));
                const cosAngle = Math.cos(angle);
                const sinAngle = Math.sin(angle);
                let newX = this.getX() + ((piece.getX() - this.getX()) * cosAngle + (piece.getY() - this.getY()) * sinAngle);
                const newY = this.getY() + ((piece.getX() - this.getX()) * -sinAngle + (piece.getY() - this.getY()) * cosAngle);
                newX = this.getX() + (newX - this.getX()) * widthFactor;
                piece.setX(this.getX() + ((newX - this.getX()) * cosAngle - (newY - this.getY()) * sinAngle));
                piece.setY(this.getY() + ((newX - this.getX()) * sinAngle + (newY - this.getY()) * cosAngle));
                piece.addPropertyChangeListener(this.furnitureListener);
            }
            super.setWidth(width);
        }
    }

    /**
     * Sets the <code>depth</code> of this group, then moves and resizes its furniture accordingly.
     * This method shouldn't be called on a group that contain furniture rotated around an horizontal axis.
     */
    public setDepth(depth: number): void {
        if (depth !== this.getDepth()) {
            const depthFactor = depth / this.getDepth();
            const angle = this.getAngle();
            for (let index = 0; index < this.furniture.length; index++) {
                const piece = this.furniture[index];
                piece.removePropertyChangeListener(this.furnitureListener);
                const angleDelta = piece.getAngle() - angle;
                const pieceWidth = piece.getWidth();
                const pieceDepth = piece.getDepth();
                piece.setWidth(pieceWidth + pieceWidth * (depthFactor - 1) * Math.abs(Math.sin(angleDelta)));
                piece.setDepth(pieceDepth + pieceDepth * (depthFactor - 1) * Math.abs(Math.cos(angleDelta)));
                const cosAngle = Math.cos(angle);
                const sinAngle = Math.sin(angle);
                const newX = this.getX() + ((piece.getX() - this.getX()) * cosAngle + (piece.getY() - this.getY()) * sinAngle);
                let newY = this.getY() + ((piece.getX() - this.getX()) * -sinAngle + (piece.getY() - this.getY()) * cosAngle);
                newY = this.getY() + (newY - this.getY()) * depthFactor;
                piece.setX(this.getX() + ((newX - this.getX()) * cosAngle - (newY - this.getY()) * sinAngle));
                piece.setY(this.getY() + ((newX - this.getX()) * sinAngle + (newY - this.getY()) * cosAngle));
                piece.addPropertyChangeListener(this.furnitureListener);
            }
            super.setDepth(depth);
        }
    }

    /**
     * Sets the <code>height</code> of this group, then moves and resizes its furniture accordingly.
     * This method shouldn't be called on a group that contain furniture rotated around an horizontal axis.
     */
    public setHeight(height: number): void {
        if (height !== this.getHeight()) {
            const heightFactor = height / this.getHeight();
            for (let index = 0; index < this.furniture.length; index++) {
                const piece = this.furniture[index];
                piece.removePropertyChangeListener(this.furnitureListener);
                piece.setHeight(piece.getHeight() * heightFactor);
                piece.setElevation(this.getElevation() + (piece.getElevation() - this.getElevation()) * heightFactor);
                piece.addPropertyChangeListener(this.furnitureListener);
            }
            super.setHeight(height);
        }
    }

    /**
     * Scales this group and its children with the given <code>ratio</code>.
     */
    public scale(scale: number): void {
        const angle = this.getAngle();
        for (let index = 0; index < this.furniture.length; index++) {
            const piece = this.furniture[index];
            piece.removePropertyChangeListener(this.furnitureListener);
            piece.setWidth(piece.getWidth() * scale);
            piece.setDepth(piece.getDepth() * scale);
            piece.setHeight(piece.getHeight() * scale);
            const cosAngle = Math.cos(angle);
            const sinAngle = Math.sin(angle);
            let newX = this.getX() + ((piece.getX() - this.getX()) * cosAngle + (piece.getY() - this.getY()) * sinAngle);
            let newY = this.getY() + ((piece.getX() - this.getX()) * -sinAngle + (piece.getY() - this.getY()) * cosAngle);
            newX = this.getX() + (newX - this.getX()) * scale;
            newY = this.getY() + (newY - this.getY()) * scale;
            piece.setX(this.getX() + ((newX - this.getX()) * cosAngle - (newY - this.getY()) * sinAngle));
            piece.setY(this.getY() + ((newX - this.getX()) * sinAngle + (newY - this.getY()) * cosAngle));
            piece.setElevation(this.getElevation() + (piece.getElevation() - this.getElevation()) * scale);
            piece.addPropertyChangeListener(this.furnitureListener);
        }
        super.setWidth(this.getWidth() * scale);
        super.setDepth(this.getDepth() * scale);
        super.setHeight(this.getHeight() * scale);
    }

    /**
     * Sets the <code>elevation</code> of this group, then moves its furniture accordingly.
     */
    public setElevation(elevation: number): void {
        if (elevation !== this.getElevation()) {
            const elevationDelta = elevation - this.getElevation();
            for (let index = 0; index < this.furniture.length; index++) {
                const piece = this.furniture[index];
                piece.removePropertyChangeListener(this.furnitureListener);
                piece.setElevation(piece.getElevation() + elevationDelta);
                piece.addPropertyChangeListener(this.furnitureListener);
            }
            super.setElevation(elevation);
        }
    }

    /**
     * Sets whether the furniture of this group should be mirrored or not.
     */
    public setModelMirrored(modelMirrored: boolean): void {
        if (modelMirrored !== this.isModelMirrored()) {
            const angle = this.getAngle();
            for (let index = 0; index < this.furniture.length; index++) {
                const piece = this.furniture[index];
                piece.removePropertyChangeListener(this.furnitureListener);
                piece.setModelMirrored(!piece.isModelMirrored());
                piece.setAngle(2 * angle - piece.getAngle());
                const cosAngle = Math.cos(angle);
                const sinAngle = Math.sin(angle);
                let newX = this.getX() + ((piece.getX() - this.getX()) * cosAngle + (piece.getY() - this.getY()) * sinAngle);
                const newY = this.getY() + ((piece.getX() - this.getX()) * -sinAngle + (piece.getY() - this.getY()) * cosAngle);
                newX = this.getX() - (newX - this.getX());
                piece.setX(this.getX() + ((newX - this.getX()) * cosAngle - (newY - this.getY()) * sinAngle));
                piece.setY(this.getY() + ((newX - this.getX()) * sinAngle + (newY - this.getY()) * cosAngle));
                piece.addPropertyChangeListener(this.furnitureListener);
            }
            super.setModelMirrored(modelMirrored);
        }
    }

    /**
     * Sets whether the furniture of this group should be visible or not.
     */
    public setVisible(visible: boolean): void {
        for (let index = 0; index < this.furniture.length; index++) {
            const piece = this.furniture[index];
            piece.setVisible(visible);
        }
        super.setVisible(visible);
    }

    /**
     * Set the level of this group and the furniture it contains.
     */
    public setLevel(level: Level | null): void {
        for (let index = 0; index < this.furniture.length; index++) {
            const piece = this.furniture[index];
            piece.setLevel(level);
        }
        super.setLevel(level);
    }

    /**
     * Returns <code>true</code> if one of the pieces of this group intersects
     * with the horizontal rectangle which opposite corners are at points
     * (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        for (let index = 0; index < this.furniture.length; index++) {
            const piece = this.furniture[index];
            if (piece.intersectsRectangle(x0, y0, x1, y1)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Returns <code>true</code> if one of the pieces of this group contains
     * the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        for (let index = 0; index < this.furniture.length; index++) {
            const piece = this.furniture[index];
            if (piece.containsPoint(x, y, margin)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Returns a copy of this object and its children with new ids.
     */
    public duplicate(): HomeObject {
        const copy = super.duplicate() as HomeFurnitureGroup;
        const duplicatedFurniture: HomePieceOfFurniture[] = [];
        for (let index = 0; index < copy.furniture.length; index++) {
            const piece = copy.furniture[index];
            piece.removePropertyChangeListener(copy.furnitureListener);
            const duplicatedPiece = piece.duplicate() as HomePieceOfFurniture;
            duplicatedFurniture.push(duplicatedPiece);
            duplicatedPiece.addPropertyChangeListener(copy.furnitureListener);
        }
        copy.furniture = duplicatedFurniture;
        return copy;
    }

    /**
     * Returns a clone of this group with cloned furniture.
     */
    public clone(): HomeFurnitureGroup {
        const clone = super.clone() as HomeFurnitureGroup;
        const clonedFurniture: HomePieceOfFurniture[] = [];
        for (let index = 0; index < this.furniture.length; index++) {
            clonedFurniture.push(this.furniture[index].clone());
        }
        clone.furniture = clonedFurniture;
        clone.addFurnitureListener();
        return clone;
    }
}
HomeFurnitureGroup["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable", "com.eteks.sweethome3d.model.PieceOfFurniture",
    "com.eteks.sweethome3d.model.Elevatable"];

namespace HomeFurnitureGroup {
    /**
     * Properties listener that updates the size and location of this group (HG:276-298).
     * This listener is bound to this group with a weak reference to avoid a strong link
     * of this group towards the furniture it contains: a plain reference here, which a test sets to null for the garbage collected
     * group of Java's weak reference.
     */
    export class LocationAndSizeChangeListener implements PropertyChangeListener {
        public static readonly __class: string = "com.eteks.sweethome3d.model.HomeFurnitureGroup.LocationAndSizeChangeListener";

        private readonly group: HomeFurnitureGroup | null;

        public constructor(group: HomeFurnitureGroup | null) {
            this.group = group;
        }

        public propertyChange(ev: PropertyChangeEvent): void {
            const group = this.group;
            if (group == null) {
                // Java casts the source to HomePieceOfFurniture, a ClassCastException for another one; this listener is only added
                // to the group's pieces (addFurnitureListener, addPieceOfFurniture, duplicate), so the source is always a piece.
                // getSource() is typed any by the PropertyChangeEvent bridge, and the annotation states the piece's type unchecked.
                const source: HomePieceOfFurniture = ev.getSource();
                source.removePropertyChangeListener(this);
            } else {
                const propertyName = ev.getPropertyName();
                if ("X" === propertyName || "Y" === propertyName || "ELEVATION" === propertyName || "ANGLE" === propertyName
                    || "WIDTH_IN_PLAN" === propertyName || "DEPTH_IN_PLAN" === propertyName || "HEIGHT_IN_PLAN" === propertyName) {
                    group.updateLocationAndSize(group.getFurniture(), group.getAngle(), false);
                }
            }
        }
    }

    // The arguments of each Java constructor, in the order of the overload signatures (each tuple is the parameter list of its
    // overload): the implementation takes their union, and TypeScript narrows it by their number

    /** HG:65. */
    export type NameArguments = [furniture: HomePieceOfFurniture[], name: string | null];

    /** HG:77. */
    export type LeadingPieceArguments = [furniture: HomePieceOfFurniture[], leadingPiece: HomePieceOfFurniture, name: string | null];

    /** HG:89. */
    export type AngleArguments = [furniture: HomePieceOfFurniture[], angle: number, modelMirrored: boolean, name: string | null];

    /** HG:101, the shape every other one ends in. */
    export type IdArguments = [id: string | null, furniture: HomePieceOfFurniture[], angle: number, modelMirrored: boolean,
        name: string | null];

    /** The arguments of any of the constructors. */
    export type Arguments = NameArguments | LeadingPieceArguments | AngleArguments | IdArguments;
}
