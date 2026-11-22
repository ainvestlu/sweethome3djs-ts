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
 * Creates a home texture from an existing one with customized parameters.
 * @param {Object} texture the texture from which data are copied
 * @param {number} xOffset the offset applied to the texture along X axis in percentage of its width
 * @param {number} yOffset the offset applied to the texture along Y axis in percentage of its height
 * @param {number} angle   the rotation angle applied to the texture
 * @param {number} scale   the scale applied to the texture
 * @param {boolean} fittingArea if <code>true</code> the texture will fit at its best the area to which it's applied
 * @param {boolean} leftToRightOriented orientation used on the texture when applied on objects seen from front
 * @class
 * @author Emmanuel Puybaret
 */
class HomeTexture implements TextureImage {
    /*private*/ catalogId: string;

    /*private*/ name: string;

    /*private*/ creator: string;

    /*private*/ image: Content;

    /*private*/ width: number;

    /*private*/ height: number;

    /*private*/ xOffset: number;

    /*private*/ yOffset: number;

    /*private*/ angle: number;

    /*private*/ scale: number;

    /*private*/ fittingArea: boolean;

    /*private*/ leftToRightOriented: boolean;

    public constructor(texture?: any, xOffset?: any, yOffset?: any, angle?: any, scale?: any, fittingArea?: any, leftToRightOriented?: any) {
        if (((texture != null && (texture.constructor != null && texture.constructor["__interfaces"] != null && texture.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.TextureImage") >= 0)) || texture === null) && ((typeof xOffset === 'number') || xOffset === null) && ((typeof yOffset === 'number') || yOffset === null) && ((typeof angle === 'number') || angle === null) && ((typeof scale === 'number') || scale === null) && ((typeof fittingArea === 'boolean') || fittingArea === null) && ((typeof leftToRightOriented === 'boolean') || leftToRightOriented === null)) {
            let __args = arguments;
            if (this.catalogId === undefined) { this.catalogId = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.image === undefined) { this.image = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.xOffset === undefined) { this.xOffset = 0; } 
            if (this.yOffset === undefined) { this.yOffset = 0; } 
            if (this.angle === undefined) { this.angle = 0; } 
            if (this.scale === undefined) { this.scale = 0; } 
            if (this.fittingArea === undefined) { this.fittingArea = false; } 
            if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
            this.name = texture.getName();
            this.creator = texture.getCreator();
            this.image = texture.getImage();
            this.width = texture.getWidth();
            this.height = texture.getHeight();
            this.xOffset = xOffset;
            this.yOffset = yOffset;
            this.angle = angle;
            this.scale = scale;
            this.fittingArea = fittingArea;
            this.leftToRightOriented = leftToRightOriented;
            if (texture != null && texture instanceof <any>HomeTexture){
                this.catalogId = (<HomeTexture><any>texture).getCatalogId();
            } else if (texture != null && texture instanceof <any>CatalogTexture){
                this.catalogId = (<CatalogTexture><any>texture).getId();
            } else {
                this.catalogId = null;
            }
        } else if (((texture != null && (texture.constructor != null && texture.constructor["__interfaces"] != null && texture.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.TextureImage") >= 0)) || texture === null) && ((typeof xOffset === 'number') || xOffset === null) && ((typeof yOffset === 'number') || yOffset === null) && ((typeof angle === 'number') || angle === null) && ((typeof scale === 'number') || scale === null) && ((typeof fittingArea === 'boolean') || fittingArea === null) && leftToRightOriented === undefined) {
            let __args = arguments;
            let leftToRightOriented: any = __args[5];
            {
                let __args = arguments;
                let fittingArea: any = false;
                if (this.catalogId === undefined) { this.catalogId = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.image === undefined) { this.image = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.xOffset === undefined) { this.xOffset = 0; } 
                if (this.yOffset === undefined) { this.yOffset = 0; } 
                if (this.angle === undefined) { this.angle = 0; } 
                if (this.scale === undefined) { this.scale = 0; } 
                if (this.fittingArea === undefined) { this.fittingArea = false; } 
                if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
                this.name = texture.getName();
                this.creator = texture.getCreator();
                this.image = texture.getImage();
                this.width = texture.getWidth();
                this.height = texture.getHeight();
                this.xOffset = xOffset;
                this.yOffset = yOffset;
                this.angle = angle;
                this.scale = scale;
                this.fittingArea = fittingArea;
                this.leftToRightOriented = leftToRightOriented;
                if (texture != null && texture instanceof <any>HomeTexture){
                    this.catalogId = (<HomeTexture><any>texture).getCatalogId();
                } else if (texture != null && texture instanceof <any>CatalogTexture){
                    this.catalogId = (<CatalogTexture><any>texture).getId();
                } else {
                    this.catalogId = null;
                }
            }
            if (this.catalogId === undefined) { this.catalogId = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.image === undefined) { this.image = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.xOffset === undefined) { this.xOffset = 0; } 
            if (this.yOffset === undefined) { this.yOffset = 0; } 
            if (this.angle === undefined) { this.angle = 0; } 
            if (this.scale === undefined) { this.scale = 0; } 
            if (this.fittingArea === undefined) { this.fittingArea = false; } 
            if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
        } else if (((texture != null && (texture.constructor != null && texture.constructor["__interfaces"] != null && texture.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.TextureImage") >= 0)) || texture === null) && ((typeof xOffset === 'number') || xOffset === null) && ((typeof yOffset === 'number') || yOffset === null) && ((typeof angle === 'boolean') || angle === null) && scale === undefined && fittingArea === undefined && leftToRightOriented === undefined) {
            let __args = arguments;
            let angle: any = __args[1];
            let scale: any = __args[2];
            let leftToRightOriented: any = __args[3];
            {
                let __args = arguments;
                let xOffset: any = 0;
                let yOffset: any = 0;
                {
                    let __args = arguments;
                    let fittingArea: any = false;
                    if (this.catalogId === undefined) { this.catalogId = null; } 
                    if (this.name === undefined) { this.name = null; } 
                    if (this.creator === undefined) { this.creator = null; } 
                    if (this.image === undefined) { this.image = null; } 
                    if (this.width === undefined) { this.width = 0; } 
                    if (this.height === undefined) { this.height = 0; } 
                    if (this.xOffset === undefined) { this.xOffset = 0; } 
                    if (this.yOffset === undefined) { this.yOffset = 0; } 
                    if (this.angle === undefined) { this.angle = 0; } 
                    if (this.scale === undefined) { this.scale = 0; } 
                    if (this.fittingArea === undefined) { this.fittingArea = false; } 
                    if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
                    this.name = texture.getName();
                    this.creator = texture.getCreator();
                    this.image = texture.getImage();
                    this.width = texture.getWidth();
                    this.height = texture.getHeight();
                    this.xOffset = xOffset;
                    this.yOffset = yOffset;
                    this.angle = angle;
                    this.scale = scale;
                    this.fittingArea = fittingArea;
                    this.leftToRightOriented = leftToRightOriented;
                    if (texture != null && texture instanceof <any>HomeTexture){
                        this.catalogId = (<HomeTexture><any>texture).getCatalogId();
                    } else if (texture != null && texture instanceof <any>CatalogTexture){
                        this.catalogId = (<CatalogTexture><any>texture).getId();
                    } else {
                        this.catalogId = null;
                    }
                }
                if (this.catalogId === undefined) { this.catalogId = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.image === undefined) { this.image = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.xOffset === undefined) { this.xOffset = 0; } 
                if (this.yOffset === undefined) { this.yOffset = 0; } 
                if (this.angle === undefined) { this.angle = 0; } 
                if (this.scale === undefined) { this.scale = 0; } 
                if (this.fittingArea === undefined) { this.fittingArea = false; } 
                if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
            }
            if (this.catalogId === undefined) { this.catalogId = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.image === undefined) { this.image = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.xOffset === undefined) { this.xOffset = 0; } 
            if (this.yOffset === undefined) { this.yOffset = 0; } 
            if (this.angle === undefined) { this.angle = 0; } 
            if (this.scale === undefined) { this.scale = 0; } 
            if (this.fittingArea === undefined) { this.fittingArea = false; } 
            if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
        } else if (((texture != null && (texture.constructor != null && texture.constructor["__interfaces"] != null && texture.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.TextureImage") >= 0)) || texture === null) && ((typeof xOffset === 'number') || xOffset === null) && ((typeof yOffset === 'boolean') || yOffset === null) && angle === undefined && scale === undefined && fittingArea === undefined && leftToRightOriented === undefined) {
            let __args = arguments;
            let angle: any = __args[1];
            let leftToRightOriented: any = __args[2];
            {
                let __args = arguments;
                let scale: any = 1;
                {
                    let __args = arguments;
                    let xOffset: any = 0;
                    let yOffset: any = 0;
                    {
                        let __args = arguments;
                        let fittingArea: any = false;
                        if (this.catalogId === undefined) { this.catalogId = null; } 
                        if (this.name === undefined) { this.name = null; } 
                        if (this.creator === undefined) { this.creator = null; } 
                        if (this.image === undefined) { this.image = null; } 
                        if (this.width === undefined) { this.width = 0; } 
                        if (this.height === undefined) { this.height = 0; } 
                        if (this.xOffset === undefined) { this.xOffset = 0; } 
                        if (this.yOffset === undefined) { this.yOffset = 0; } 
                        if (this.angle === undefined) { this.angle = 0; } 
                        if (this.scale === undefined) { this.scale = 0; } 
                        if (this.fittingArea === undefined) { this.fittingArea = false; } 
                        if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
                        this.name = texture.getName();
                        this.creator = texture.getCreator();
                        this.image = texture.getImage();
                        this.width = texture.getWidth();
                        this.height = texture.getHeight();
                        this.xOffset = xOffset;
                        this.yOffset = yOffset;
                        this.angle = angle;
                        this.scale = scale;
                        this.fittingArea = fittingArea;
                        this.leftToRightOriented = leftToRightOriented;
                        if (texture != null && texture instanceof <any>HomeTexture){
                            this.catalogId = (<HomeTexture><any>texture).getCatalogId();
                        } else if (texture != null && texture instanceof <any>CatalogTexture){
                            this.catalogId = (<CatalogTexture><any>texture).getId();
                        } else {
                            this.catalogId = null;
                        }
                    }
                    if (this.catalogId === undefined) { this.catalogId = null; } 
                    if (this.name === undefined) { this.name = null; } 
                    if (this.creator === undefined) { this.creator = null; } 
                    if (this.image === undefined) { this.image = null; } 
                    if (this.width === undefined) { this.width = 0; } 
                    if (this.height === undefined) { this.height = 0; } 
                    if (this.xOffset === undefined) { this.xOffset = 0; } 
                    if (this.yOffset === undefined) { this.yOffset = 0; } 
                    if (this.angle === undefined) { this.angle = 0; } 
                    if (this.scale === undefined) { this.scale = 0; } 
                    if (this.fittingArea === undefined) { this.fittingArea = false; } 
                    if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
                }
                if (this.catalogId === undefined) { this.catalogId = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.image === undefined) { this.image = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.xOffset === undefined) { this.xOffset = 0; } 
                if (this.yOffset === undefined) { this.yOffset = 0; } 
                if (this.angle === undefined) { this.angle = 0; } 
                if (this.scale === undefined) { this.scale = 0; } 
                if (this.fittingArea === undefined) { this.fittingArea = false; } 
                if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
            }
            if (this.catalogId === undefined) { this.catalogId = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.image === undefined) { this.image = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.xOffset === undefined) { this.xOffset = 0; } 
            if (this.yOffset === undefined) { this.yOffset = 0; } 
            if (this.angle === undefined) { this.angle = 0; } 
            if (this.scale === undefined) { this.scale = 0; } 
            if (this.fittingArea === undefined) { this.fittingArea = false; } 
            if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
        } else if (((texture != null && (texture.constructor != null && texture.constructor["__interfaces"] != null && texture.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.TextureImage") >= 0)) || texture === null) && ((typeof xOffset === 'number') || xOffset === null) && yOffset === undefined && angle === undefined && scale === undefined && fittingArea === undefined && leftToRightOriented === undefined) {
            let __args = arguments;
            let angle: any = __args[1];
            {
                let __args = arguments;
                let leftToRightOriented: any = true;
                {
                    let __args = arguments;
                    let scale: any = 1;
                    {
                        let __args = arguments;
                        let xOffset: any = 0;
                        let yOffset: any = 0;
                        {
                            let __args = arguments;
                            let fittingArea: any = false;
                            if (this.catalogId === undefined) { this.catalogId = null; } 
                            if (this.name === undefined) { this.name = null; } 
                            if (this.creator === undefined) { this.creator = null; } 
                            if (this.image === undefined) { this.image = null; } 
                            if (this.width === undefined) { this.width = 0; } 
                            if (this.height === undefined) { this.height = 0; } 
                            if (this.xOffset === undefined) { this.xOffset = 0; } 
                            if (this.yOffset === undefined) { this.yOffset = 0; } 
                            if (this.angle === undefined) { this.angle = 0; } 
                            if (this.scale === undefined) { this.scale = 0; } 
                            if (this.fittingArea === undefined) { this.fittingArea = false; } 
                            if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
                            this.name = texture.getName();
                            this.creator = texture.getCreator();
                            this.image = texture.getImage();
                            this.width = texture.getWidth();
                            this.height = texture.getHeight();
                            this.xOffset = xOffset;
                            this.yOffset = yOffset;
                            this.angle = angle;
                            this.scale = scale;
                            this.fittingArea = fittingArea;
                            this.leftToRightOriented = leftToRightOriented;
                            if (texture != null && texture instanceof <any>HomeTexture){
                                this.catalogId = (<HomeTexture><any>texture).getCatalogId();
                            } else if (texture != null && texture instanceof <any>CatalogTexture){
                                this.catalogId = (<CatalogTexture><any>texture).getId();
                            } else {
                                this.catalogId = null;
                            }
                        }
                        if (this.catalogId === undefined) { this.catalogId = null; } 
                        if (this.name === undefined) { this.name = null; } 
                        if (this.creator === undefined) { this.creator = null; } 
                        if (this.image === undefined) { this.image = null; } 
                        if (this.width === undefined) { this.width = 0; } 
                        if (this.height === undefined) { this.height = 0; } 
                        if (this.xOffset === undefined) { this.xOffset = 0; } 
                        if (this.yOffset === undefined) { this.yOffset = 0; } 
                        if (this.angle === undefined) { this.angle = 0; } 
                        if (this.scale === undefined) { this.scale = 0; } 
                        if (this.fittingArea === undefined) { this.fittingArea = false; } 
                        if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
                    }
                    if (this.catalogId === undefined) { this.catalogId = null; } 
                    if (this.name === undefined) { this.name = null; } 
                    if (this.creator === undefined) { this.creator = null; } 
                    if (this.image === undefined) { this.image = null; } 
                    if (this.width === undefined) { this.width = 0; } 
                    if (this.height === undefined) { this.height = 0; } 
                    if (this.xOffset === undefined) { this.xOffset = 0; } 
                    if (this.yOffset === undefined) { this.yOffset = 0; } 
                    if (this.angle === undefined) { this.angle = 0; } 
                    if (this.scale === undefined) { this.scale = 0; } 
                    if (this.fittingArea === undefined) { this.fittingArea = false; } 
                    if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
                }
                if (this.catalogId === undefined) { this.catalogId = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.image === undefined) { this.image = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.xOffset === undefined) { this.xOffset = 0; } 
                if (this.yOffset === undefined) { this.yOffset = 0; } 
                if (this.angle === undefined) { this.angle = 0; } 
                if (this.scale === undefined) { this.scale = 0; } 
                if (this.fittingArea === undefined) { this.fittingArea = false; } 
                if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
            }
            if (this.catalogId === undefined) { this.catalogId = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.image === undefined) { this.image = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.xOffset === undefined) { this.xOffset = 0; } 
            if (this.yOffset === undefined) { this.yOffset = 0; } 
            if (this.angle === undefined) { this.angle = 0; } 
            if (this.scale === undefined) { this.scale = 0; } 
            if (this.fittingArea === undefined) { this.fittingArea = false; } 
            if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
        } else if (((texture != null && (texture.constructor != null && texture.constructor["__interfaces"] != null && texture.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.TextureImage") >= 0)) || texture === null) && xOffset === undefined && yOffset === undefined && angle === undefined && scale === undefined && fittingArea === undefined && leftToRightOriented === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let angle: any = 0;
                {
                    let __args = arguments;
                    let leftToRightOriented: any = true;
                    {
                        let __args = arguments;
                        let scale: any = 1;
                        {
                            let __args = arguments;
                            let xOffset: any = 0;
                            let yOffset: any = 0;
                            {
                                let __args = arguments;
                                let fittingArea: any = false;
                                if (this.catalogId === undefined) { this.catalogId = null; } 
                                if (this.name === undefined) { this.name = null; } 
                                if (this.creator === undefined) { this.creator = null; } 
                                if (this.image === undefined) { this.image = null; } 
                                if (this.width === undefined) { this.width = 0; } 
                                if (this.height === undefined) { this.height = 0; } 
                                if (this.xOffset === undefined) { this.xOffset = 0; } 
                                if (this.yOffset === undefined) { this.yOffset = 0; } 
                                if (this.angle === undefined) { this.angle = 0; } 
                                if (this.scale === undefined) { this.scale = 0; } 
                                if (this.fittingArea === undefined) { this.fittingArea = false; } 
                                if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
                                this.name = texture.getName();
                                this.creator = texture.getCreator();
                                this.image = texture.getImage();
                                this.width = texture.getWidth();
                                this.height = texture.getHeight();
                                this.xOffset = xOffset;
                                this.yOffset = yOffset;
                                this.angle = angle;
                                this.scale = scale;
                                this.fittingArea = fittingArea;
                                this.leftToRightOriented = leftToRightOriented;
                                if (texture != null && texture instanceof <any>HomeTexture){
                                    this.catalogId = (<HomeTexture><any>texture).getCatalogId();
                                } else if (texture != null && texture instanceof <any>CatalogTexture){
                                    this.catalogId = (<CatalogTexture><any>texture).getId();
                                } else {
                                    this.catalogId = null;
                                }
                            }
                            if (this.catalogId === undefined) { this.catalogId = null; } 
                            if (this.name === undefined) { this.name = null; } 
                            if (this.creator === undefined) { this.creator = null; } 
                            if (this.image === undefined) { this.image = null; } 
                            if (this.width === undefined) { this.width = 0; } 
                            if (this.height === undefined) { this.height = 0; } 
                            if (this.xOffset === undefined) { this.xOffset = 0; } 
                            if (this.yOffset === undefined) { this.yOffset = 0; } 
                            if (this.angle === undefined) { this.angle = 0; } 
                            if (this.scale === undefined) { this.scale = 0; } 
                            if (this.fittingArea === undefined) { this.fittingArea = false; } 
                            if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
                        }
                        if (this.catalogId === undefined) { this.catalogId = null; } 
                        if (this.name === undefined) { this.name = null; } 
                        if (this.creator === undefined) { this.creator = null; } 
                        if (this.image === undefined) { this.image = null; } 
                        if (this.width === undefined) { this.width = 0; } 
                        if (this.height === undefined) { this.height = 0; } 
                        if (this.xOffset === undefined) { this.xOffset = 0; } 
                        if (this.yOffset === undefined) { this.yOffset = 0; } 
                        if (this.angle === undefined) { this.angle = 0; } 
                        if (this.scale === undefined) { this.scale = 0; } 
                        if (this.fittingArea === undefined) { this.fittingArea = false; } 
                        if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
                    }
                    if (this.catalogId === undefined) { this.catalogId = null; } 
                    if (this.name === undefined) { this.name = null; } 
                    if (this.creator === undefined) { this.creator = null; } 
                    if (this.image === undefined) { this.image = null; } 
                    if (this.width === undefined) { this.width = 0; } 
                    if (this.height === undefined) { this.height = 0; } 
                    if (this.xOffset === undefined) { this.xOffset = 0; } 
                    if (this.yOffset === undefined) { this.yOffset = 0; } 
                    if (this.angle === undefined) { this.angle = 0; } 
                    if (this.scale === undefined) { this.scale = 0; } 
                    if (this.fittingArea === undefined) { this.fittingArea = false; } 
                    if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
                }
                if (this.catalogId === undefined) { this.catalogId = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.image === undefined) { this.image = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.xOffset === undefined) { this.xOffset = 0; } 
                if (this.yOffset === undefined) { this.yOffset = 0; } 
                if (this.angle === undefined) { this.angle = 0; } 
                if (this.scale === undefined) { this.scale = 0; } 
                if (this.fittingArea === undefined) { this.fittingArea = false; } 
                if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
            }
            if (this.catalogId === undefined) { this.catalogId = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.image === undefined) { this.image = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.xOffset === undefined) { this.xOffset = 0; } 
            if (this.yOffset === undefined) { this.yOffset = 0; } 
            if (this.angle === undefined) { this.angle = 0; } 
            if (this.scale === undefined) { this.scale = 0; } 
            if (this.fittingArea === undefined) { this.fittingArea = false; } 
            if (this.leftToRightOriented === undefined) { this.leftToRightOriented = false; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the catalog ID of this texture or <code>null</code> if it doesn't exist.
     * @return {string}
     */
    public getCatalogId(): string {
        return this.catalogId;
    }

    /**
     * Returns the name of this texture.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Returns the creator of this texture.
     * @return {string}
     */
    public getCreator(): string {
        return this.creator;
    }

    /**
     * Returns the content of the image used for this texture.
     * @return {Object}
     */
    public getImage(): Content {
        return this.image;
    }

    /**
     * Returns the width of the image in centimeters.
     * @return {number}
     */
    public getWidth(): number {
        return this.width;
    }

    /**
     * Returns the height of the image in centimeters.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Returns the offset applied to the texture along X axis in percentage of its width.
     * @return {number}
     */
    public getXOffset(): number {
        return this.xOffset;
    }

    /**
     * Returns the offset applied to the texture along Y axis in percentage of its height.
     * @return {number}
     */
    public getYOffset(): number {
        return this.yOffset;
    }

    /**
     * Returns the angle of rotation in radians applied to this texture.
     * @return {number}
     */
    public getAngle(): number {
        return this.angle;
    }

    /**
     * Returns the scale applied to this texture.
     * @return {number}
     */
    public getScale(): number {
        return this.scale;
    }

    /**
     * Returns <code>true</code> the texture should fit the area to which it's applied.
     * @return {boolean}
     */
    public isFittingArea(): boolean {
        return this.fittingArea;
    }

    /**
     * Sets whether the texture should fit the area to which it's applied.
     * @param {boolean} fittingArea
     */
    public setFittingArea(fittingArea: boolean) {
        this.fittingArea = fittingArea;
    }

    /**
     * Returns <code>true</code> if the objects using this texture should take into account
     * the orientation of the texture.
     * @return {boolean}
     */
    public isLeftToRightOriented(): boolean {
        return this.leftToRightOriented;
    }

    /**
     * Returns <code>true</code> if the object in parameter is equal to this texture.
     * @param {Object} obj
     * @return {boolean}
     */
    public equals(obj: any): boolean {
        if (obj === this){
            return true;
        } else if (obj != null && obj instanceof <any>HomeTexture){
            const texture: HomeTexture = <HomeTexture>obj;
            return (texture.name === this.name || texture.name != null && (texture.name === this.name)) && (texture.image === this.image || texture.image != null && /* equals */(<any>((o1: any, o2: any) => { if (o1 && o1.equals) { return o1.equals(o2); } else { return o1 === o2; } })(texture.image,this.image))) && texture.width === this.width && texture.height === this.height && texture.xOffset === this.xOffset && texture.yOffset === this.yOffset && texture.fittingArea === this.fittingArea && texture.leftToRightOriented === this.leftToRightOriented && texture.angle === this.angle && texture.scale === this.scale;
        } else {
            return false;
        }
    }

    /**
     * Returns a hash code for this texture.
     * @return {number}
     */
    public hashCode(): number {
        return (this.name != null ? /* hashCode */(<any>((o: any) => { if (o.hashCode) { return o.hashCode(); } else { return o.toString().split('').reduce((prevHash, currVal) => (((prevHash << 5) - prevHash) + currVal.charCodeAt(0))|0, 0); }})(this.name)) : 0) + (this.image != null ? /* hashCode */(<any>((o: any) => { if (o.hashCode) { return o.hashCode(); } else { return o.toString().split('').reduce((prevHash, currVal) => (((prevHash << 5) - prevHash) + currVal.charCodeAt(0))|0, 0); }})(this.image)) : 0) + /* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.width) + /* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.height) + /* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.xOffset) + /* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.yOffset) + /* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.angle) + /* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.scale);
    }
}
HomeTexture["__class"] = "com.eteks.sweethome3d.model.HomeTexture";
HomeTexture["__interfaces"] = ["com.eteks.sweethome3d.model.TextureImage"];



