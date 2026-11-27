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
 * Creates a group from the given <code>furniture</code> list.
 * The level of each piece of furniture of the group will be reset to <code>null</code> and if they belong to levels
 * with different elevations, their elevation will be updated to be relative to the elevation of the lowest level.
 * @param {string} id
 * @param {HomePieceOfFurniture[]} furniture
 * @param {number} angle
 * @param {boolean} modelMirrored
 * @param {string} name
 * @class
 * @extends HomePieceOfFurniture
 * @author Emmanuel Puybaret
 */
class HomeFurnitureGroup extends HomePieceOfFurniture {
    /*private*/ furniture: Array<HomePieceOfFurniture>;

    /*private*/ __com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable: boolean;

    /*private*/ __com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable: boolean;

    /*private*/ __com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable: boolean;

    /*private*/ __com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow: boolean;

    /*private*/ fixedWidth: number;

    /*private*/ fixedDepth: number;

    /*private*/ fixedHeight: number;

    /*private*/ __com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation: number;

    /*private*/ __com_eteks_sweethome3d_model_HomeFurnitureGroup_currency: string;

    /*private*/ furnitureListener: PropertyChangeListener;

    public constructor(id?: any, furniture?: any, angle?: any, modelMirrored?: any, name?: any) {
        if (((typeof id === 'string') || id === null) && ((furniture != null && (furniture instanceof Array)) || furniture === null) && ((typeof angle === 'number') || angle === null) && ((typeof modelMirrored === 'boolean') || modelMirrored === null) && ((typeof name === 'string') || name === null)) {
            let __args = arguments;
            // furniture.get(0): Java's IndexOutOfBoundsException for an empty list (defect 167)
            Objects.checkIndex(0, furniture.length);
            super(id, /* get */furniture[0]);
            if (this.furniture === undefined) { this.furniture = null; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = false; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = false; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = false; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow = false; } 
            if (this.fixedWidth === undefined) { this.fixedWidth = 0; } 
            if (this.fixedDepth === undefined) { this.fixedDepth = 0; } 
            if (this.fixedHeight === undefined) { this.fixedHeight = 0; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation = 0; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency = null; } 
            if (this.furnitureListener === undefined) { this.furnitureListener = null; } 
            this.furniture = /* unmodifiableList */furniture.slice(0);
            this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = true;
            this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = true;
            this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = true;
            let movable: boolean = true;
            let visible: boolean = false;
            for(let index = 0; index < furniture.length; index++) {
                let piece = furniture[index];
                {
                    movable = piece.isMovable() && movable;
                    visible = piece.isVisible() || visible;
                }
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
        } else if (((id != null && (id instanceof Array)) || id === null) && ((typeof furniture === 'number') || furniture === null) && ((typeof angle === 'boolean') || angle === null) && ((typeof modelMirrored === 'string') || modelMirrored === null) && name === undefined) {
            let __args = arguments;
            let furniture: any = __args[0];
            let angle: any = __args[1];
            let modelMirrored: any = __args[2];
            let name: any = __args[3];
            {
                let __args = arguments;
                let id: any = HomeObject.createId("furnitureGroup");
                // furniture.get(0): Java's IndexOutOfBoundsException for an empty list (defect 167)
                Objects.checkIndex(0, furniture.length);
                super(id, /* get */furniture[0]);
                if (this.furniture === undefined) { this.furniture = null; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = false; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = false; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = false; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow = false; } 
                if (this.fixedWidth === undefined) { this.fixedWidth = 0; } 
                if (this.fixedDepth === undefined) { this.fixedDepth = 0; } 
                if (this.fixedHeight === undefined) { this.fixedHeight = 0; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation = 0; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency = null; } 
                if (this.furnitureListener === undefined) { this.furnitureListener = null; } 
                this.furniture = /* unmodifiableList */furniture.slice(0);
                this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = true;
                this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = true;
                this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = true;
                let movable: boolean = true;
                let visible: boolean = false;
                for(let index = 0; index < furniture.length; index++) {
                    let piece = furniture[index];
                    {
                        movable = piece.isMovable() && movable;
                        visible = piece.isVisible() || visible;
                    }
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
            if (this.furniture === undefined) { this.furniture = null; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = false; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = false; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = false; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow = false; } 
            if (this.fixedWidth === undefined) { this.fixedWidth = 0; } 
            if (this.fixedDepth === undefined) { this.fixedDepth = 0; } 
            if (this.fixedHeight === undefined) { this.fixedHeight = 0; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation = 0; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency = null; } 
            if (this.furnitureListener === undefined) { this.furnitureListener = null; } 
        } else if (((id != null && (id instanceof Array)) || id === null) && ((furniture != null && furniture instanceof <any>HomePieceOfFurniture) || furniture === null) && ((typeof angle === 'string') || angle === null) && modelMirrored === undefined && name === undefined) {
            let __args = arguments;
            let furniture: any = __args[0];
            let leadingPiece: any = __args[1];
            let name: any = __args[2];
            {
                let __args = arguments;
                let angle: any = leadingPiece.getAngle();
                let modelMirrored: any = false;
                {
                    let __args = arguments;
                    let id: any = HomeObject.createId("furnitureGroup");
                    // furniture.get(0): Java's IndexOutOfBoundsException for an empty list (defect 167)
                    Objects.checkIndex(0, furniture.length);
                    super(id, /* get */furniture[0]);
                    if (this.furniture === undefined) { this.furniture = null; } 
                    if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = false; } 
                    if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = false; } 
                    if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = false; } 
                    if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow = false; } 
                    if (this.fixedWidth === undefined) { this.fixedWidth = 0; } 
                    if (this.fixedDepth === undefined) { this.fixedDepth = 0; } 
                    if (this.fixedHeight === undefined) { this.fixedHeight = 0; } 
                    if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation = 0; } 
                    if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency = null; } 
                    if (this.furnitureListener === undefined) { this.furnitureListener = null; } 
                    this.furniture = /* unmodifiableList */furniture.slice(0);
                    this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = true;
                    this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = true;
                    this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = true;
                    let movable: boolean = true;
                    let visible: boolean = false;
                    for(let index = 0; index < furniture.length; index++) {
                        let piece = furniture[index];
                        {
                            movable = piece.isMovable() && movable;
                            visible = piece.isVisible() || visible;
                        }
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
                if (this.furniture === undefined) { this.furniture = null; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = false; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = false; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = false; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow = false; } 
                if (this.fixedWidth === undefined) { this.fixedWidth = 0; } 
                if (this.fixedDepth === undefined) { this.fixedDepth = 0; } 
                if (this.fixedHeight === undefined) { this.fixedHeight = 0; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation = 0; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency = null; } 
                if (this.furnitureListener === undefined) { this.furnitureListener = null; } 
            }
            if (this.furniture === undefined) { this.furniture = null; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = false; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = false; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = false; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow = false; } 
            if (this.fixedWidth === undefined) { this.fixedWidth = 0; } 
            if (this.fixedDepth === undefined) { this.fixedDepth = 0; } 
            if (this.fixedHeight === undefined) { this.fixedHeight = 0; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation = 0; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency = null; } 
            if (this.furnitureListener === undefined) { this.furnitureListener = null; } 
        } else if (((id != null && (id instanceof Array)) || id === null) && ((typeof furniture === 'string') || furniture === null) && angle === undefined && modelMirrored === undefined && name === undefined) {
            let __args = arguments;
            let furniture: any = __args[0];
            let name: any = __args[1];
            {
                let __args = arguments;
                // furniture.get(0): Java's IndexOutOfBoundsException for an empty list (defect 167)
                let leadingPiece: any = /* get */__args[0][Objects.checkIndex(0, __args[0].length)];
                {
                    let __args = arguments;
                    let angle: any = leadingPiece.getAngle();
                    let modelMirrored: any = false;
                    {
                        let __args = arguments;
                        let id: any = HomeObject.createId("furnitureGroup");
                        // furniture.get(0): Java's IndexOutOfBoundsException for an empty list (defect 167)
                        Objects.checkIndex(0, furniture.length);
                        super(id, /* get */furniture[0]);
                        if (this.furniture === undefined) { this.furniture = null; } 
                        if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = false; } 
                        if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = false; } 
                        if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = false; } 
                        if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow = false; } 
                        if (this.fixedWidth === undefined) { this.fixedWidth = 0; } 
                        if (this.fixedDepth === undefined) { this.fixedDepth = 0; } 
                        if (this.fixedHeight === undefined) { this.fixedHeight = 0; } 
                        if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation = 0; } 
                        if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency = null; } 
                        if (this.furnitureListener === undefined) { this.furnitureListener = null; } 
                        this.furniture = /* unmodifiableList */furniture.slice(0);
                        this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = true;
                        this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = true;
                        this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = true;
                        let movable: boolean = true;
                        let visible: boolean = false;
                        for(let index = 0; index < furniture.length; index++) {
                            let piece = furniture[index];
                            {
                                movable = piece.isMovable() && movable;
                                visible = piece.isVisible() || visible;
                            }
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
                    if (this.furniture === undefined) { this.furniture = null; } 
                    if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = false; } 
                    if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = false; } 
                    if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = false; } 
                    if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow = false; } 
                    if (this.fixedWidth === undefined) { this.fixedWidth = 0; } 
                    if (this.fixedDepth === undefined) { this.fixedDepth = 0; } 
                    if (this.fixedHeight === undefined) { this.fixedHeight = 0; } 
                    if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation = 0; } 
                    if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency = null; } 
                    if (this.furnitureListener === undefined) { this.furnitureListener = null; } 
                }
                if (this.furniture === undefined) { this.furniture = null; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = false; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = false; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = false; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow = false; } 
                if (this.fixedWidth === undefined) { this.fixedWidth = 0; } 
                if (this.fixedDepth === undefined) { this.fixedDepth = 0; } 
                if (this.fixedHeight === undefined) { this.fixedHeight = 0; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation = 0; } 
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency = null; } 
                if (this.furnitureListener === undefined) { this.furnitureListener = null; } 
            }
            if (this.furniture === undefined) { this.furniture = null; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = false; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = false; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = false; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow = false; } 
            if (this.fixedWidth === undefined) { this.fixedWidth = 0; } 
            if (this.fixedDepth === undefined) { this.fixedDepth = 0; } 
            if (this.fixedHeight === undefined) { this.fixedHeight = 0; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation = 0; } 
            if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency === undefined) { this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency = null; } 
            if (this.furnitureListener === undefined) { this.furnitureListener = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Updates the location and size of this group from the furniture it contains.
     * @param {HomePieceOfFurniture[]} furniture
     * @param {number} angle
     * @param {boolean} init
     * @private
     */
    updateLocationAndSize(furniture: Array<HomePieceOfFurniture>, angle: number, init: boolean) {
        this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = true;
        this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = true;
        this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = true;
        this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow = true;
        this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency = /* get */furniture[0].getCurrency();
        for(let index = 0; index < furniture.length; index++) {
            let piece = furniture[index];
            {
                this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable = piece.isResizable() && this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable;
                this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable = piece.isDeformable() && this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable;
                this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable = piece.isTexturable() && this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable;
                this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow = piece.isDoorOrWindow() && this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow;
                if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency != null){
                    if (piece.getCurrency() == null || !(piece.getCurrency() === this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency)){
                        this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency = null;
                    }
                }
            }
        }
        let elevation: number = 3.4028235E38;
        if (init){
            let minLevel: Level = null;
            for(let index = 0; index < furniture.length; index++) {
                let piece = furniture[index];
                {
                    const level: Level = piece.getLevel();
                    if (level != null && (minLevel == null || level.getElevation() < minLevel.getElevation())){
                        minLevel = level;
                    }
                }
            }
            for(let index = 0; index < furniture.length; index++) {
                let piece = furniture[index];
                {
                    if (piece.getLevel() != null){
                        elevation = Math.min(elevation, piece.getGroundElevation() - minLevel.getElevation());
                        piece.setElevation(piece.getGroundElevation() - minLevel.getElevation());
                        piece.setLevel(null);
                    } else {
                        elevation = Math.min(elevation, piece.getElevation());
                    }
                }
            }
        } else {
            for(let index = 0; index < furniture.length; index++) {
                let piece = furniture[index];
                {
                    elevation = Math.min(elevation, piece.getElevation());
                }
            }
        }
        let height: number = 0;
        let dropOnTopElevation: number = -1;
        for(let index = 0; index < furniture.length; index++) {
            let piece = furniture[index];
            {
                height = Math.max(height, piece.getElevation() + piece.getHeightInPlan());
                if (piece.getDropOnTopElevation() >= 0){
                    dropOnTopElevation = Math.max(dropOnTopElevation, piece.getElevation() + piece.getHeightInPlan() * piece.getDropOnTopElevation());
                }
            }
        }
        height -= elevation;
        dropOnTopElevation -= elevation;
        const rotation: java.awt.geom.AffineTransform = java.awt.geom.AffineTransform.getRotateInstance(-angle);
        let unrotatedBoundingRectangle: java.awt.geom.Rectangle2D = null;
        {
            let array = this.getFurnitureWithoutGroups(furniture);
            for(let index = 0; index < array.length; index++) {
                let piece = array[index];
                {
                    const pieceShape: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
                    const points: number[][] = piece.getPoints();
                    pieceShape.moveTo(points[0][0], points[0][1]);
                    for(let i: number = 1; i < points.length; i++) {{
                        pieceShape.lineTo(points[i][0], points[i][1]);
                    };}
                    pieceShape.closePath();
                    if (unrotatedBoundingRectangle == null){
                        unrotatedBoundingRectangle = pieceShape.createTransformedShape(rotation).getBounds2D();
                    } else {
                        unrotatedBoundingRectangle.add(pieceShape.createTransformedShape(rotation).getBounds2D());
                    }
                }
            }
        }
        const center: java.awt.geom.Point2D = new java.awt.geom.Point2D.Float(<number>unrotatedBoundingRectangle.getCenterX(), <number>unrotatedBoundingRectangle.getCenterY());
        rotation.setToRotation(angle);
        rotation.transform(center, center);
        if (this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable){
            const width: number = <number>unrotatedBoundingRectangle.getWidth();
            super.setWidth(width);
            super.setWidthInPlan(width);
            const depth: number = <number>unrotatedBoundingRectangle.getHeight();
            super.setDepth(depth);
            super.setDepthInPlan(depth);
            super.setHeight(height);
            super.setHeightInPlan(height);
        } else {
            this.fixedWidth = <number>unrotatedBoundingRectangle.getWidth();
            this.fixedDepth = <number>unrotatedBoundingRectangle.getHeight();
            this.fixedHeight = height;
        }
        this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation = dropOnTopElevation / height;
        super.setX(<number>center.getX());
        super.setY(<number>center.getY());
        super.setElevation(elevation);
    }

    /**
     * Adds a listener to the furniture of this group that will update the size and location
     * of the group when its furniture is moved or resized.
     * @private
     */
    addFurnitureListener() {
        this.furnitureListener = new HomeFurnitureGroup.LocationAndSizeChangeListener(this);
        for(let index = 0; index < this.furniture.length; index++) {
            let piece = this.furniture[index];
            {
                piece.addPropertyChangeListener(this.furnitureListener);
            }
        }
    }

    /**
     * Returns all the pieces of the given <code>furniture</code> list.
     * @param {HomePieceOfFurniture[]} furniture
     * @return {HomePieceOfFurniture[]}
     * @private
     */
    getFurnitureWithoutGroups(furniture: Array<HomePieceOfFurniture>): Array<HomePieceOfFurniture> {
        const pieces: Array<HomePieceOfFurniture> = <any>([]);
        for(let index = 0; index < furniture.length; index++) {
            let piece = furniture[index];
            {
                if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                    /* addAll */((l1, l2) => l1.push.apply(l1, l2))(pieces, this.getFurnitureWithoutGroups((<HomeFurnitureGroup>piece).getFurniture()));
                } else {
                    /* add */(pieces.push(piece)>0);
                }
            }
        }
        return pieces;
    }

    /**
     * Returns the furniture of this group and of all its subgroups, including the possible child furniture groups.
     * @return {HomePieceOfFurniture[]}
     */
    public getAllFurniture(): Array<HomePieceOfFurniture> {
        const pieces: Array<HomePieceOfFurniture> = <any>(this.furniture.slice(0));
        {
            let array = this.getFurniture();
            for(let index = 0; index < array.length; index++) {
                let piece = array[index];
                {
                    if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(pieces, (<HomeFurnitureGroup>piece).getAllFurniture());
                    }
                }
            }
        }
        return pieces;
    }

    /**
     * Returns a list of the furniture of this group.
     * @return {HomePieceOfFurniture[]}
     */
    public getFurniture(): Array<HomePieceOfFurniture> {
        return /* unmodifiableList */this.furniture.slice(0);
    }

    /**
     * Adds the <code>piece</code> in parameter at the given <code>index</code>.
     * @param {HomePieceOfFurniture} piece
     * @param {number} index
     * @private
     */
    addPieceOfFurniture(piece: HomePieceOfFurniture, index: number) {
        this.furniture = <any>(this.furniture.slice(0));
        piece.setLevel(this.getLevel());
        /* add */this.furniture.splice(index, 0, piece);
        piece.addPropertyChangeListener(this.furnitureListener);
        this.updateLocationAndSize(this.furniture, this.getAngle(), false);
    }

    /**
     * Deletes the <code>piece</code> in parameter from this group.
     * @throws IllegalStateException if the last piece in this group is the one in parameter
     * @param {HomePieceOfFurniture} piece
     * @private
     */
    deletePieceOfFurniture(piece: HomePieceOfFurniture) {
        const index: number = this.furniture.indexOf(piece);
        if (index !== -1){
            if (/* size */(<number>this.furniture.length) > 1){
                piece.setLevel(null);
                piece.removePropertyChangeListener(this.furnitureListener);
                this.furniture = <any>(this.furniture.slice(0));
                /* remove */this.furniture.splice(index, 1)[0];
                this.updateLocationAndSize(this.furniture, this.getAngle(), false);
            } else {
                throw new IllegalStateException("Group can\'t be empty");
            }
        }
    }

    /**
     * Returns the catalog ID of this group.
     * @return {string}
     */
    public getCatalogId(): string {
        return super.getCatalogId();
    }

    /**
     * Returns the information associated with this group.
     * @return {string}
     */
    public getInformation(): string {
        return super.getInformation();
    }

    /**
     * Returns <code>true</code> if this group is movable.
     * @return {boolean}
     */
    public isMovable(): boolean {
        return super.isMovable();
    }

    /**
     * Sets whether this group is movable or not.
     * @param {boolean} movable
     */
    public setMovable(movable: boolean) {
        super.setMovable(movable);
    }

    /**
     * Returns <code>true</code> if all furniture of this group are doors or windows.
     * @return {boolean}
     */
    public isDoorOrWindow(): boolean {
        return this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_doorOrWindow;
    }

    /**
     * Returns <code>true</code> if all furniture of this group are resizable.
     * @return {boolean}
     */
    public isResizable(): boolean {
        return this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable;
    }

    /**
     * Returns <code>true</code> if all furniture of this group are deformable.
     * @return {boolean}
     */
    public isDeformable(): boolean {
        return this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_deformable;
    }

    /**
     * Returns <code>true</code> if all furniture of this group are texturable.
     * @return {boolean}
     */
    public isTexturable(): boolean {
        return this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_texturable;
    }

    /**
     * Returns <code>false</code>.
     * @return {boolean}
     */
    public isHorizontallyRotatable(): boolean {
        return false;
    }

    /**
     * Returns the width of this group.
     * @return {number}
     */
    public getWidth(): number {
        if (!this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable){
            return this.fixedWidth;
        } else {
            return super.getWidth();
        }
    }

    /**
     * Returns the width of this group. As a group can't be rotated around an horizontal axis,
     * its width in the horizontal plan is equal to its width.
     * @return {number}
     */
    public getWidthInPlan(): number {
        return this.getWidth();
    }

    /**
     * Returns the depth of this group.
     * @return {number}
     */
    public getDepth(): number {
        if (!this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable){
            return this.fixedDepth;
        } else {
            return super.getDepth();
        }
    }

    /**
     * Returns the depth of this group. As a group can't be rotated around an horizontal axis,
     * its depth in the horizontal plan is equal to its depth.
     * @return {number}
     */
    public getDepthInPlan(): number {
        return this.getDepth();
    }

    /**
     * Returns the height of this group.
     * @return {number}
     */
    public getHeight(): number {
        if (!this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable){
            return this.fixedHeight;
        } else {
            return super.getHeight();
        }
    }

    /**
     * Returns the height of this group. As a group can't be rotated around an horizontal axis,
     * its height in the horizontal plan is equal to its height.
     * @return {number}
     */
    public getHeightInPlan(): number {
        return this.getHeight();
    }

    /**
     * Returns <code>true</code> if this piece or a child of this group is rotated around an horizontal axis.
     * @return {boolean}
     */
    public isHorizontallyRotated(): boolean {
        if (super.isHorizontallyRotated()){
            return true;
        } else {
            {
                let array = this.getFurniture();
                for(let index = 0; index < array.length; index++) {
                    let childPiece = array[index];
                    {
                        if (childPiece.isHorizontallyRotated()){
                            return true;
                        }
                    }
                }
            }
            return false;
        }
    }

    /**
     * Returns the elevation at which should be placed an object dropped on this group.
     * @return {number}
     */
    public getDropOnTopElevation(): number {
        return this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_dropOnTopElevation;
    }

    /**
     * Returns <code>null</code>.
     * @return {Object}
     */
    public getIcon(): Content {
        return null;
    }

    /**
     * @throws IllegalStateException
     * @param {Object} icon
     */
    public setIcon(icon: Content) {
        throw new IllegalStateException("Can\'t set icon of a group");
    }

    /**
     * Returns <code>null</code>.
     * @return {Object}
     */
    public getPlanIcon(): Content {
        return null;
    }

    /**
     * @throws IllegalStateException
     * @param {Object} planIcon
     */
    public setPlanIcon(planIcon: Content) {
        throw new IllegalStateException("Can\'t set plan icon of a group");
    }

    /**
     * Returns <code>null</code>.
     * @return {Object}
     */
    public getModel(): Content {
        return null;
    }

    /**
     * @throws IllegalStateException
     * @param {Object} model
     */
    public setModel(model: Content) {
        throw new IllegalStateException("Can\'t set model of a group");
    }

    /**
     * Returns <code>null</code>.
     * @return {number}
     */
    public getModelSize(): number {
        return null;
    }

    /**
     * @throws IllegalStateException
     * @param {number} modelSize
     */
    public setModelSize(modelSize: number) {
        throw new IllegalStateException("Can\'t set model size of a group");
    }

    /**
     * Returns an identity matrix.
     * @return {float[][]}
     */
    public getModelRotation(): number[][] {
        return PieceOfFurniture.IDENTITY_ROTATION;
    }

    /**
     * @throws IllegalStateException
     * @param {float[][]} modelRotation
     */
    public setModelRotation(modelRotation: number[][]) {
        throw new IllegalStateException("Can\'t set model rotation of a group");
    }

    /**
     * Returns <code>true</code>.
     * @return {boolean}
     */
    public isModelCenteredAtOrigin(): boolean {
        return true;
    }

    /**
     * Returns 0.
     * @return {number}
     */
    public getModelFlags(): number {
        return 0;
    }

    /**
     * @throws IllegalStateException
     * @param {number} modelFlags
     */
    public setModelFlags(modelFlags: number) {
        throw new IllegalStateException("Can\'t set model flags attribute of a group");
    }

    /**
     * Returns <code>false</code>.
     * @return {boolean}
     */
    public isBackFaceShown(): boolean {
        return false;
    }

    /**
     * @throws IllegalStateException
     * @deprecated
     * @param {boolean} backFaceShown
     */
    public setBackFaceShown(backFaceShown: boolean) {
        throw new IllegalStateException("Can\'t set back face shown attribute of a group");
    }

    /**
     * Returns <code>null</code>.
     * @return {com.eteks.sweethome3d.model.Transformation[]}
     */
    public getModelTransformations(): Transformation[] {
        return null;
    }

    /**
     * Sets the transformations of this group.
     * @param {com.eteks.sweethome3d.model.Transformation[]} modelTransformations
     */
    public setModelTransformations(modelTransformations: Transformation[]) {
        if (this.isDeformable()){
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    piece.setModelTransformations(modelTransformations);
                }
            }
        }
    }

    /**
     * Returns 0.
     * @return {number}
     */
    public getPitch(): number {
        return 0;
    }

    /**
     * Returns 0.
     * @return {number}
     */
    public getRoll(): number {
        return 0;
    }

    /**
     * Returns <code>null</code>.
     * @return {string}
     */
    public getStaircaseCutOutShape(): string {
        return null;
    }

    /**
     * @throws IllegalStateException
     * @param {string} staircaseCutOutShape
     */
    public setStaircaseCutOutShape(staircaseCutOutShape: string) {
        throw new IllegalStateException("Can\'t set staircase cut out shape of a group");
    }

    /**
     * Returns the creator set for this group.
     * @return {string}
     */
    public getCreator(): string {
        return super.getCreator();
    }

    /**
     * Returns the price of the furniture of this group with a price.
     * @return {Big}
     */
    public getPrice(): Big {
        let price: Big = null;
        for(let index = 0; index < this.furniture.length; index++) {
            let piece = this.furniture[index];
            {
                if (piece.getPrice() != null){
                    if (price == null){
                        price = piece.getPrice();
                    } else {
                        price = /* add */price.plus(piece.getPrice());
                    }
                }
            }
        }
        if (price == null){
            return super.getPrice();
        } else {
            return price;
        }
    }

    /**
     * Sets the price of this group.
     * @throws UnsupportedOperationException if the price of one of the pieces is set
     * @param {Big} price
     */
    public setPrice(price: Big) {
        for(let index = 0; index < this.furniture.length; index++) {
            let piece = this.furniture[index];
            {
                if (piece.getPrice() != null){
                    throw new UnsupportedOperationException("Can\'t change the price of a group containing pieces with a price");
                }
            }
        }
        super.setPrice(price);
    }

    /**
     * Returns the VAT percentage of the furniture of this group
     * or <code>null</code> if one piece has no VAT percentage
     * or has a VAT percentage different from the other furniture.
     * @return {Big}
     */
    public getValueAddedTaxPercentage(): Big {
        const valueAddedTaxPercentage: Big = /* get */this.furniture[0].getValueAddedTaxPercentage();
        if (valueAddedTaxPercentage != null){
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    const pieceValueAddedTaxPercentage: Big = piece.getValueAddedTaxPercentage();
                    if (pieceValueAddedTaxPercentage == null || !/* equals */((valueAddedTaxPercentage) != null ? pieceValueAddedTaxPercentage.eq(valueAddedTaxPercentage) : (pieceValueAddedTaxPercentage === (valueAddedTaxPercentage)))){
                        return null;
                    }
                }
            }
        }
        return valueAddedTaxPercentage;
    }

    /**
     * Returns the currency of the furniture of this group
     * or <code>null</code> if one piece has no currency
     * or has a currency different from the other furniture.
     * @return {string}
     */
    public getCurrency(): string {
        return this.__com_eteks_sweethome3d_model_HomeFurnitureGroup_currency;
    }

    /**
     * Returns the VAT of the furniture of this group.
     * @return {Big}
     */
    public getValueAddedTax(): Big {
        let valueAddedTax: Big = null;
        for(let index = 0; index < this.furniture.length; index++) {
            let piece = this.furniture[index];
            {
                const pieceValueAddedTax: Big = piece.getValueAddedTax();
                if (pieceValueAddedTax != null){
                    if (valueAddedTax == null){
                        valueAddedTax = pieceValueAddedTax;
                    } else {
                        valueAddedTax = /* add */valueAddedTax.plus(pieceValueAddedTax);
                    }
                }
            }
        }
        return valueAddedTax;
    }

    /**
     * Returns the total price of the furniture of this group.
     * @return {Big}
     */
    public getPriceValueAddedTaxIncluded(): Big {
        let priceValueAddedTaxIncluded: Big = null;
        for(let index = 0; index < this.furniture.length; index++) {
            let piece = this.furniture[index];
            {
                if (piece.getPrice() != null){
                    if (priceValueAddedTaxIncluded == null){
                        priceValueAddedTaxIncluded = piece.getPriceValueAddedTaxIncluded();
                    } else {
                        priceValueAddedTaxIncluded = /* add */priceValueAddedTaxIncluded.plus(piece.getPriceValueAddedTaxIncluded());
                    }
                }
            }
        }
        return priceValueAddedTaxIncluded;
    }

    /**
     * Returns <code>null</code>.
     * @return {number}
     */
    public getColor(): number {
        return null;
    }

    /**
     * Sets the <code>color</code> of the furniture of this group.
     * @param {number} color
     */
    public setColor(color: number) {
        if (this.isTexturable()){
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    piece.setColor(color);
                }
            }
        }
    }

    /**
     * Returns <code>null</code>.
     * @return {HomeTexture}
     */
    public getTexture(): HomeTexture {
        return null;
    }

    /**
     * Sets the <code>texture</code> of the furniture of this group.
     * @param {HomeTexture} texture
     */
    public setTexture(texture: HomeTexture) {
        if (this.isTexturable()){
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    piece.setTexture(texture);
                }
            }
        }
    }

    /**
     * Returns <code>null</code>.
     * @return {com.eteks.sweethome3d.model.HomeMaterial[]}
     */
    public getModelMaterials(): HomeMaterial[] {
        return null;
    }

    /**
     * Sets the materials of the furniture of this group.
     * @param {com.eteks.sweethome3d.model.HomeMaterial[]} modelMaterials
     */
    public setModelMaterials(modelMaterials: HomeMaterial[]) {
        if (this.isTexturable()){
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    piece.setModelMaterials(modelMaterials);
                }
            }
        }
    }

    /**
     * Returns <code>null</code>.
     * @return {number}
     */
    public getShininess(): number {
        return null;
    }

    /**
     * Sets the shininess of the furniture of this group.
     * @param {number} shininess
     */
    public setShininess(shininess: number) {
        if (this.isTexturable()){
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    piece.setShininess(shininess);
                }
            }
        }
    }

    /**
     * Sets the <code>angle</code> of the furniture of this group.
     * @param {number} angle
     */
    public setAngle(angle: number) {
        if (angle !== this.getAngle()){
            const angleDelta: number = angle - this.getAngle();
            const cosAngleDelta: number = Math.cos(angleDelta);
            const sinAngleDelta: number = Math.sin(angleDelta);
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    piece.removePropertyChangeListener(this.furnitureListener);
                    piece.setAngle(piece.getAngle() + angleDelta);
                    const newX: number = this.getX() + <number>((piece.getX() - this.getX()) * cosAngleDelta - (piece.getY() - this.getY()) * sinAngleDelta);
                    const newY: number = this.getY() + <number>((piece.getX() - this.getX()) * sinAngleDelta + (piece.getY() - this.getY()) * cosAngleDelta);
                    piece.setX(newX);
                    piece.setY(newY);
                    piece.addPropertyChangeListener(this.furnitureListener);
                }
            }
            super.setAngle(angle);
        }
    }

    /**
     * Sets the <code>abscissa</code> of this group and moves its furniture accordingly.
     * @param {number} x
     */
    public setX(x: number) {
        if (x !== this.getX()){
            const dx: number = x - this.getX();
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    piece.removePropertyChangeListener(this.furnitureListener);
                    piece.setX(piece.getX() + dx);
                    piece.addPropertyChangeListener(this.furnitureListener);
                }
            }
            super.setX(x);
        }
    }

    /**
     * Sets the <code>ordinate</code> of this group and moves its furniture accordingly.
     * @param {number} y
     */
    public setY(y: number) {
        if (y !== this.getY()){
            const dy: number = y - this.getY();
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    piece.removePropertyChangeListener(this.furnitureListener);
                    piece.setY(piece.getY() + dy);
                    piece.addPropertyChangeListener(this.furnitureListener);
                }
            }
            super.setY(y);
        }
    }

    /**
     * Sets the <code>width</code> of this group, then moves and resizes its furniture accordingly.
     * This method shouldn't be called on a group that contain furniture rotated around an horizontal axis.
     * @param {number} width
     */
    public setWidth(width: number) {
        if (width !== this.getWidth()){
            const widthFactor: number = width / this.getWidth();
            const angle: number = this.getAngle();
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    piece.removePropertyChangeListener(this.furnitureListener);
                    const angleDelta: number = piece.getAngle() - angle;
                    const pieceWidth: number = piece.getWidth();
                    const pieceDepth: number = piece.getDepth();
                    piece.setWidth(pieceWidth + pieceWidth * (widthFactor - 1) * Math.abs(<number>Math.cos(angleDelta)));
                    piece.setDepth(pieceDepth + pieceDepth * (widthFactor - 1) * Math.abs(<number>Math.sin(angleDelta)));
                    const cosAngle: number = Math.cos(angle);
                    const sinAngle: number = Math.sin(angle);
                    let newX: number = this.getX() + <number>((piece.getX() - this.getX()) * cosAngle + (piece.getY() - this.getY()) * sinAngle);
                    const newY: number = this.getY() + <number>((piece.getX() - this.getX()) * -sinAngle + (piece.getY() - this.getY()) * cosAngle);
                    newX = this.getX() + (newX - this.getX()) * widthFactor;
                    piece.setX(this.getX() + <number>((newX - this.getX()) * cosAngle - (newY - this.getY()) * sinAngle));
                    piece.setY(this.getY() + <number>((newX - this.getX()) * sinAngle + (newY - this.getY()) * cosAngle));
                    piece.addPropertyChangeListener(this.furnitureListener);
                }
            }
            super.setWidth(width);
        }
    }

    /**
     * Sets the <code>depth</code> of this group, then moves and resizes its furniture accordingly.
     * This method shouldn't be called on a group that contain furniture rotated around an horizontal axis.
     * @param {number} depth
     */
    public setDepth(depth: number) {
        if (depth !== this.getDepth()){
            const depthFactor: number = depth / this.getDepth();
            const angle: number = this.getAngle();
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    piece.removePropertyChangeListener(this.furnitureListener);
                    const angleDelta: number = piece.getAngle() - angle;
                    const pieceWidth: number = piece.getWidth();
                    const pieceDepth: number = piece.getDepth();
                    piece.setWidth(pieceWidth + pieceWidth * (depthFactor - 1) * Math.abs(<number>Math.sin(angleDelta)));
                    piece.setDepth(pieceDepth + pieceDepth * (depthFactor - 1) * Math.abs(<number>Math.cos(angleDelta)));
                    const cosAngle: number = Math.cos(angle);
                    const sinAngle: number = Math.sin(angle);
                    const newX: number = this.getX() + <number>((piece.getX() - this.getX()) * cosAngle + (piece.getY() - this.getY()) * sinAngle);
                    let newY: number = this.getY() + <number>((piece.getX() - this.getX()) * -sinAngle + (piece.getY() - this.getY()) * cosAngle);
                    newY = this.getY() + (newY - this.getY()) * depthFactor;
                    piece.setX(this.getX() + <number>((newX - this.getX()) * cosAngle - (newY - this.getY()) * sinAngle));
                    piece.setY(this.getY() + <number>((newX - this.getX()) * sinAngle + (newY - this.getY()) * cosAngle));
                    piece.addPropertyChangeListener(this.furnitureListener);
                }
            }
            super.setDepth(depth);
        }
    }

    /**
     * Sets the <code>height</code> of this group, then moves and resizes its furniture accordingly.
     * This method shouldn't be called on a group that contain furniture rotated around an horizontal axis.
     * @param {number} height
     */
    public setHeight(height: number) {
        if (height !== this.getHeight()){
            const heightFactor: number = height / this.getHeight();
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    piece.removePropertyChangeListener(this.furnitureListener);
                    piece.setHeight(piece.getHeight() * heightFactor);
                    piece.setElevation(this.getElevation() + (piece.getElevation() - this.getElevation()) * heightFactor);
                    piece.addPropertyChangeListener(this.furnitureListener);
                }
            }
            super.setHeight(height);
        }
    }

    /**
     * Scales this group and its children with the given <code>ratio</code>.
     * @param {number} scale
     */
    public scale(scale: number) {
        const angle: number = this.getAngle();
        for(let index = 0; index < this.furniture.length; index++) {
            let piece = this.furniture[index];
            {
                piece.removePropertyChangeListener(this.furnitureListener);
                piece.setWidth(piece.getWidth() * scale);
                piece.setDepth(piece.getDepth() * scale);
                piece.setHeight(piece.getHeight() * scale);
                const cosAngle: number = Math.cos(angle);
                const sinAngle: number = Math.sin(angle);
                let newX: number = this.getX() + <number>((piece.getX() - this.getX()) * cosAngle + (piece.getY() - this.getY()) * sinAngle);
                let newY: number = this.getY() + <number>((piece.getX() - this.getX()) * -sinAngle + (piece.getY() - this.getY()) * cosAngle);
                newX = this.getX() + (newX - this.getX()) * scale;
                newY = this.getY() + (newY - this.getY()) * scale;
                piece.setX(this.getX() + <number>((newX - this.getX()) * cosAngle - (newY - this.getY()) * sinAngle));
                piece.setY(this.getY() + <number>((newX - this.getX()) * sinAngle + (newY - this.getY()) * cosAngle));
                piece.setElevation(this.getElevation() + (piece.getElevation() - this.getElevation()) * scale);
                piece.addPropertyChangeListener(this.furnitureListener);
            }
        }
        super.setWidth(this.getWidth() * scale);
        super.setDepth(this.getDepth() * scale);
        super.setHeight(this.getHeight() * scale);
    }

    /**
     * Sets the <code>elevation</code> of this group, then moves its furniture accordingly.
     * @param {number} elevation
     */
    public setElevation(elevation: number) {
        if (elevation !== this.getElevation()){
            const elevationDelta: number = elevation - this.getElevation();
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    piece.removePropertyChangeListener(this.furnitureListener);
                    piece.setElevation(piece.getElevation() + elevationDelta);
                    piece.addPropertyChangeListener(this.furnitureListener);
                }
            }
            super.setElevation(elevation);
        }
    }

    /**
     * Sets whether the furniture of this group should be mirrored or not.
     * @param {boolean} modelMirrored
     */
    public setModelMirrored(modelMirrored: boolean) {
        if (modelMirrored !== this.isModelMirrored()){
            const angle: number = this.getAngle();
            for(let index = 0; index < this.furniture.length; index++) {
                let piece = this.furniture[index];
                {
                    piece.removePropertyChangeListener(this.furnitureListener);
                    piece.setModelMirrored(!piece.isModelMirrored());
                    piece.setAngle(2 * angle - piece.getAngle());
                    const cosAngle: number = Math.cos(angle);
                    const sinAngle: number = Math.sin(angle);
                    let newX: number = this.getX() + <number>((piece.getX() - this.getX()) * cosAngle + (piece.getY() - this.getY()) * sinAngle);
                    const newY: number = this.getY() + <number>((piece.getX() - this.getX()) * -sinAngle + (piece.getY() - this.getY()) * cosAngle);
                    newX = this.getX() - (newX - this.getX());
                    piece.setX(this.getX() + <number>((newX - this.getX()) * cosAngle - (newY - this.getY()) * sinAngle));
                    piece.setY(this.getY() + <number>((newX - this.getX()) * sinAngle + (newY - this.getY()) * cosAngle));
                    piece.addPropertyChangeListener(this.furnitureListener);
                }
            }
            super.setModelMirrored(modelMirrored);
        }
    }

    /**
     * Sets whether the furniture of this group should be visible or not.
     * @param {boolean} visible
     */
    public setVisible(visible: boolean) {
        for(let index = 0; index < this.furniture.length; index++) {
            let piece = this.furniture[index];
            {
                piece.setVisible(visible);
            }
        }
        super.setVisible(visible);
    }

    /**
     * Set the level of this group and the furniture it contains.
     * @param {Level} level
     */
    public setLevel(level: Level) {
        for(let index = 0; index < this.furniture.length; index++) {
            let piece = this.furniture[index];
            {
                piece.setLevel(level);
            }
        }
        super.setLevel(level);
    }

    /**
     * Returns <code>true</code> if one of the pieces of this group intersects
     * with the horizontal rectangle which opposite corners are at points
     * (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     * @param {number} x0
     * @param {number} y0
     * @param {number} x1
     * @param {number} y1
     * @return {boolean}
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        for(let index = 0; index < this.furniture.length; index++) {
            let piece = this.furniture[index];
            {
                if (piece.intersectsRectangle(x0, y0, x1, y1)){
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Returns <code>true</code> if one of the pieces of this group contains
     * the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        for(let index = 0; index < this.furniture.length; index++) {
            let piece = this.furniture[index];
            {
                if (piece.containsPoint(x, y, margin)){
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Returns a copy of this object and its children with new ids.
     * @return {HomeObject}
     */
    public duplicate(): HomeObject {
        const copy: HomeFurnitureGroup = <HomeFurnitureGroup>super.duplicate();
        const duplicatedFurniture: Array<HomePieceOfFurniture> = <any>([]);
        for(let index = 0; index < copy.furniture.length; index++) {
            let piece = copy.furniture[index];
            {
                piece.removePropertyChangeListener(copy.furnitureListener);
                const duplicatedPiece: HomePieceOfFurniture = <HomePieceOfFurniture>piece.duplicate();
                /* add */(duplicatedFurniture.push(duplicatedPiece)>0);
                duplicatedPiece.addPropertyChangeListener(copy.furnitureListener);
            }
        }
        copy.furniture = /* unmodifiableList */duplicatedFurniture.slice(0);
        return copy;
    }

    /**
     * Returns a clone of this group with cloned furniture.
     * @return {HomeFurnitureGroup}
     */
    public clone(): HomeFurnitureGroup {
        const clone: HomeFurnitureGroup = <HomeFurnitureGroup>/* clone *//* clone */((o: any) => { if (super.clone != undefined) { return super.clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(this);
        clone.furniture = <any>([]);
        for(let index = 0; index < this.furniture.length; index++) {
            let piece = this.furniture[index];
            {
                /* add */(clone.furniture.push(/* clone *//* clone */((o: any) => { if (o.clone != undefined) { return (<any>o).clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(piece))>0);
            }
        }
        clone.furniture = /* unmodifiableList */clone.furniture.slice(0);
        clone.addFurnitureListener();
        return clone;
    }
}
HomeFurnitureGroup["__class"] = "com.eteks.sweethome3d.model.HomeFurnitureGroup";
HomeFurnitureGroup["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable","com.eteks.sweethome3d.model.PieceOfFurniture","com.eteks.sweethome3d.model.Elevatable"];



namespace HomeFurnitureGroup {

    /**
     * Properties listener that updates the size and location of this group.
     * This listener is bound to this group with a weak reference to avoid a strong link
     * of this group towards the furniture it contains.
     * @param {HomeFurnitureGroup} group
     * @class
     */
    export class LocationAndSizeChangeListener {
        group: HomeFurnitureGroup;

        public constructor(group: HomeFurnitureGroup) {
            if (this.group === undefined) { this.group = null; }
            this.group = <any>(group);
        }

        public propertyChange(ev: PropertyChangeEvent) {
            const group: HomeFurnitureGroup = /* get */this.group;
            if (group == null){
                (<HomePieceOfFurniture>ev.getSource()).removePropertyChangeListener(this);
            } else if ((/* name */"X" === ev.getPropertyName()) || (/* name */"Y" === ev.getPropertyName()) || (/* name */"ELEVATION" === ev.getPropertyName()) || (/* name */"ANGLE" === ev.getPropertyName()) || (/* name */"WIDTH_IN_PLAN" === ev.getPropertyName()) || (/* name */"DEPTH_IN_PLAN" === ev.getPropertyName()) || (/* name */"HEIGHT_IN_PLAN" === ev.getPropertyName())){
                group.updateLocationAndSize(group.getFurniture(), group.getAngle(), false);
            }
        }
    }
    LocationAndSizeChangeListener["__class"] = "com.eteks.sweethome3d.model.HomeFurnitureGroup.LocationAndSizeChangeListener";

}
HomeFurnitureGroup['__transients'] = ['furnitureListener', 'shapeCache', 'propertyChangeSupport'];

