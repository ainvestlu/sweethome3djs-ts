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
 * Creates a wall from (<code>xStart</code>,<code>yStart</code>)
 * to (<code>xEnd</code>, <code>yEnd</code>),
 * with given thickness, height and pattern.
 * Colors are <code>null</code>.
 * @param {string} id
 * @param {number} xStart
 * @param {number} yStart
 * @param {number} xEnd
 * @param {number} yEnd
 * @param {number} thickness
 * @param {number} height
 * @param {Object} pattern
 * @class
 * @extends HomeObject
 * @author Emmanuel Puybaret
 */
class Wall extends HomeObject implements Selectable, Elevatable {
    /*private*/ xStart: number;

    /*private*/ yStart: number;

    /*private*/ xEnd: number;

    /*private*/ yEnd: number;

    /*private*/ arcExtent: number;

    /*private*/ wallAtStart: Wall;

    /*private*/ wallAtEnd: Wall;

    /*private*/ thickness: number;

    /*private*/ height: number;

    /*private*/ heightAtEnd: number;

    /*private*/ leftSideColor: number;

    /*private*/ leftSideTexture: HomeTexture;

    /*private*/ leftSideShininess: number;

    /*private*/ leftSideBaseboard: Baseboard;

    /*private*/ rightSideColor: number;

    /*private*/ rightSideTexture: HomeTexture;

    /*private*/ rightSideShininess: number;

    /*private*/ rightSideBaseboard: Baseboard;

    /*private*/ symmetric: boolean;

    /*private*/ pattern: TextureImage;

    /*private*/ topColor: number;

    /*private*/ level: Level;

    /*private*/ shapeCache: java.awt.Shape;

    /*private*/ arcCircleCenterCache: number[];

    /*private*/ pointsCache: number[][];

    /*private*/ pointsIncludingBaseboardsCache: number[][];

    public constructor(id?: any, xStart?: any, yStart?: any, xEnd?: any, yEnd?: any, thickness?: any, height?: any, pattern?: any) {
        if (((typeof id === 'string') || id === null) && ((typeof xStart === 'number') || xStart === null) && ((typeof yStart === 'number') || yStart === null) && ((typeof xEnd === 'number') || xEnd === null) && ((typeof yEnd === 'number') || yEnd === null) && ((typeof thickness === 'number') || thickness === null) && ((typeof height === 'number') || height === null) && ((pattern != null && (pattern.constructor != null && pattern.constructor["__interfaces"] != null && pattern.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.TextureImage") >= 0)) || pattern === null)) {
            let __args = arguments;
            super(id);
            if (this.xStart === undefined) { this.xStart = 0; } 
            if (this.yStart === undefined) { this.yStart = 0; } 
            if (this.xEnd === undefined) { this.xEnd = 0; } 
            if (this.yEnd === undefined) { this.yEnd = 0; } 
            if (this.arcExtent === undefined) { this.arcExtent = null; } 
            if (this.wallAtStart === undefined) { this.wallAtStart = null; } 
            if (this.wallAtEnd === undefined) { this.wallAtEnd = null; } 
            if (this.thickness === undefined) { this.thickness = 0; } 
            if (this.height === undefined) { this.height = null; } 
            if (this.heightAtEnd === undefined) { this.heightAtEnd = null; } 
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
            if (this.level === undefined) { this.level = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
            if (this.arcCircleCenterCache === undefined) { this.arcCircleCenterCache = null; } 
            if (this.pointsCache === undefined) { this.pointsCache = null; } 
            if (this.pointsIncludingBaseboardsCache === undefined) { this.pointsIncludingBaseboardsCache = null; } 
            this.symmetric = true;
            this.xStart = xStart;
            this.yStart = yStart;
            this.xEnd = xEnd;
            this.yEnd = yEnd;
            this.thickness = thickness;
            this.height = height;
            this.pattern = pattern;
        } else if (((typeof id === 'string') || id === null) && ((typeof xStart === 'number') || xStart === null) && ((typeof yStart === 'number') || yStart === null) && ((typeof xEnd === 'number') || xEnd === null) && ((typeof yEnd === 'number') || yEnd === null) && ((typeof thickness === 'number') || thickness === null) && ((typeof height === 'number') || height === null) && pattern === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let pattern: any = null;
                super(id);
                if (this.xStart === undefined) { this.xStart = 0; } 
                if (this.yStart === undefined) { this.yStart = 0; } 
                if (this.xEnd === undefined) { this.xEnd = 0; } 
                if (this.yEnd === undefined) { this.yEnd = 0; } 
                if (this.arcExtent === undefined) { this.arcExtent = null; } 
                if (this.wallAtStart === undefined) { this.wallAtStart = null; } 
                if (this.wallAtEnd === undefined) { this.wallAtEnd = null; } 
                if (this.thickness === undefined) { this.thickness = 0; } 
                if (this.height === undefined) { this.height = null; } 
                if (this.heightAtEnd === undefined) { this.heightAtEnd = null; } 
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
                if (this.level === undefined) { this.level = null; } 
                if (this.shapeCache === undefined) { this.shapeCache = null; } 
                if (this.arcCircleCenterCache === undefined) { this.arcCircleCenterCache = null; } 
                if (this.pointsCache === undefined) { this.pointsCache = null; } 
                if (this.pointsIncludingBaseboardsCache === undefined) { this.pointsIncludingBaseboardsCache = null; } 
                this.symmetric = true;
                this.xStart = xStart;
                this.yStart = yStart;
                this.xEnd = xEnd;
                this.yEnd = yEnd;
                this.thickness = thickness;
                this.height = height;
                this.pattern = pattern;
            }
            if (this.xStart === undefined) { this.xStart = 0; } 
            if (this.yStart === undefined) { this.yStart = 0; } 
            if (this.xEnd === undefined) { this.xEnd = 0; } 
            if (this.yEnd === undefined) { this.yEnd = 0; } 
            if (this.arcExtent === undefined) { this.arcExtent = null; } 
            if (this.wallAtStart === undefined) { this.wallAtStart = null; } 
            if (this.wallAtEnd === undefined) { this.wallAtEnd = null; } 
            if (this.thickness === undefined) { this.thickness = 0; } 
            if (this.height === undefined) { this.height = null; } 
            if (this.heightAtEnd === undefined) { this.heightAtEnd = null; } 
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
            if (this.level === undefined) { this.level = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
            if (this.arcCircleCenterCache === undefined) { this.arcCircleCenterCache = null; } 
            if (this.pointsCache === undefined) { this.pointsCache = null; } 
            if (this.pointsIncludingBaseboardsCache === undefined) { this.pointsIncludingBaseboardsCache = null; } 
            this.symmetric = true;
        } else if (((typeof id === 'number') || id === null) && ((typeof xStart === 'number') || xStart === null) && ((typeof yStart === 'number') || yStart === null) && ((typeof xEnd === 'number') || xEnd === null) && ((typeof yEnd === 'number') || yEnd === null) && ((typeof thickness === 'number') || thickness === null) && ((height != null && (height.constructor != null && height.constructor["__interfaces"] != null && height.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.TextureImage") >= 0)) || height === null) && pattern === undefined) {
            let __args = arguments;
            let xStart: any = __args[0];
            let yStart: any = __args[1];
            let xEnd: any = __args[2];
            let yEnd: any = __args[3];
            let thickness: any = __args[4];
            let height: any = __args[5];
            let pattern: any = __args[6];
            {
                let __args = arguments;
                let id: any = HomeObject.createId("wall");
                super(id);
                if (this.xStart === undefined) { this.xStart = 0; } 
                if (this.yStart === undefined) { this.yStart = 0; } 
                if (this.xEnd === undefined) { this.xEnd = 0; } 
                if (this.yEnd === undefined) { this.yEnd = 0; } 
                if (this.arcExtent === undefined) { this.arcExtent = null; } 
                if (this.wallAtStart === undefined) { this.wallAtStart = null; } 
                if (this.wallAtEnd === undefined) { this.wallAtEnd = null; } 
                if (this.thickness === undefined) { this.thickness = 0; } 
                if (this.height === undefined) { this.height = null; } 
                if (this.heightAtEnd === undefined) { this.heightAtEnd = null; } 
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
                if (this.level === undefined) { this.level = null; } 
                if (this.shapeCache === undefined) { this.shapeCache = null; } 
                if (this.arcCircleCenterCache === undefined) { this.arcCircleCenterCache = null; } 
                if (this.pointsCache === undefined) { this.pointsCache = null; } 
                if (this.pointsIncludingBaseboardsCache === undefined) { this.pointsIncludingBaseboardsCache = null; } 
                this.symmetric = true;
                this.xStart = xStart;
                this.yStart = yStart;
                this.xEnd = xEnd;
                this.yEnd = yEnd;
                this.thickness = thickness;
                this.height = height;
                this.pattern = pattern;
            }
            if (this.xStart === undefined) { this.xStart = 0; } 
            if (this.yStart === undefined) { this.yStart = 0; } 
            if (this.xEnd === undefined) { this.xEnd = 0; } 
            if (this.yEnd === undefined) { this.yEnd = 0; } 
            if (this.arcExtent === undefined) { this.arcExtent = null; } 
            if (this.wallAtStart === undefined) { this.wallAtStart = null; } 
            if (this.wallAtEnd === undefined) { this.wallAtEnd = null; } 
            if (this.thickness === undefined) { this.thickness = 0; } 
            if (this.height === undefined) { this.height = null; } 
            if (this.heightAtEnd === undefined) { this.heightAtEnd = null; } 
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
            if (this.level === undefined) { this.level = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
            if (this.arcCircleCenterCache === undefined) { this.arcCircleCenterCache = null; } 
            if (this.pointsCache === undefined) { this.pointsCache = null; } 
            if (this.pointsIncludingBaseboardsCache === undefined) { this.pointsIncludingBaseboardsCache = null; } 
            this.symmetric = true;
        } else if (((typeof id === 'number') || id === null) && ((typeof xStart === 'number') || xStart === null) && ((typeof yStart === 'number') || yStart === null) && ((typeof xEnd === 'number') || xEnd === null) && ((typeof yEnd === 'number') || yEnd === null) && ((typeof thickness === 'number') || thickness === null) && height === undefined && pattern === undefined) {
            let __args = arguments;
            let xStart: any = __args[0];
            let yStart: any = __args[1];
            let xEnd: any = __args[2];
            let yEnd: any = __args[3];
            let thickness: any = __args[4];
            let height: any = __args[5];
            {
                let __args = arguments;
                let pattern: any = null;
                {
                    let __args = arguments;
                    let id: any = HomeObject.createId("wall");
                    super(id);
                    if (this.xStart === undefined) { this.xStart = 0; } 
                    if (this.yStart === undefined) { this.yStart = 0; } 
                    if (this.xEnd === undefined) { this.xEnd = 0; } 
                    if (this.yEnd === undefined) { this.yEnd = 0; } 
                    if (this.arcExtent === undefined) { this.arcExtent = null; } 
                    if (this.wallAtStart === undefined) { this.wallAtStart = null; } 
                    if (this.wallAtEnd === undefined) { this.wallAtEnd = null; } 
                    if (this.thickness === undefined) { this.thickness = 0; } 
                    if (this.height === undefined) { this.height = null; } 
                    if (this.heightAtEnd === undefined) { this.heightAtEnd = null; } 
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
                    if (this.level === undefined) { this.level = null; } 
                    if (this.shapeCache === undefined) { this.shapeCache = null; } 
                    if (this.arcCircleCenterCache === undefined) { this.arcCircleCenterCache = null; } 
                    if (this.pointsCache === undefined) { this.pointsCache = null; } 
                    if (this.pointsIncludingBaseboardsCache === undefined) { this.pointsIncludingBaseboardsCache = null; } 
                    this.symmetric = true;
                    this.xStart = xStart;
                    this.yStart = yStart;
                    this.xEnd = xEnd;
                    this.yEnd = yEnd;
                    this.thickness = thickness;
                    this.height = height;
                    this.pattern = pattern;
                }
                if (this.xStart === undefined) { this.xStart = 0; } 
                if (this.yStart === undefined) { this.yStart = 0; } 
                if (this.xEnd === undefined) { this.xEnd = 0; } 
                if (this.yEnd === undefined) { this.yEnd = 0; } 
                if (this.arcExtent === undefined) { this.arcExtent = null; } 
                if (this.wallAtStart === undefined) { this.wallAtStart = null; } 
                if (this.wallAtEnd === undefined) { this.wallAtEnd = null; } 
                if (this.thickness === undefined) { this.thickness = 0; } 
                if (this.height === undefined) { this.height = null; } 
                if (this.heightAtEnd === undefined) { this.heightAtEnd = null; } 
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
                if (this.level === undefined) { this.level = null; } 
                if (this.shapeCache === undefined) { this.shapeCache = null; } 
                if (this.arcCircleCenterCache === undefined) { this.arcCircleCenterCache = null; } 
                if (this.pointsCache === undefined) { this.pointsCache = null; } 
                if (this.pointsIncludingBaseboardsCache === undefined) { this.pointsIncludingBaseboardsCache = null; } 
                this.symmetric = true;
            }
            if (this.xStart === undefined) { this.xStart = 0; } 
            if (this.yStart === undefined) { this.yStart = 0; } 
            if (this.xEnd === undefined) { this.xEnd = 0; } 
            if (this.yEnd === undefined) { this.yEnd = 0; } 
            if (this.arcExtent === undefined) { this.arcExtent = null; } 
            if (this.wallAtStart === undefined) { this.wallAtStart = null; } 
            if (this.wallAtEnd === undefined) { this.wallAtEnd = null; } 
            if (this.thickness === undefined) { this.thickness = 0; } 
            if (this.height === undefined) { this.height = null; } 
            if (this.heightAtEnd === undefined) { this.heightAtEnd = null; } 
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
            if (this.level === undefined) { this.level = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
            if (this.arcCircleCenterCache === undefined) { this.arcCircleCenterCache = null; } 
            if (this.pointsCache === undefined) { this.pointsCache = null; } 
            if (this.pointsIncludingBaseboardsCache === undefined) { this.pointsIncludingBaseboardsCache = null; } 
            this.symmetric = true;
        } else if (((typeof id === 'number') || id === null) && ((typeof xStart === 'number') || xStart === null) && ((typeof yStart === 'number') || yStart === null) && ((typeof xEnd === 'number') || xEnd === null) && ((typeof yEnd === 'number') || yEnd === null) && thickness === undefined && height === undefined && pattern === undefined) {
            let __args = arguments;
            let xStart: any = __args[0];
            let yStart: any = __args[1];
            let xEnd: any = __args[2];
            let yEnd: any = __args[3];
            let thickness: any = __args[4];
            {
                let __args = arguments;
                let height: any = 0;
                {
                    let __args = arguments;
                    let pattern: any = null;
                    {
                        let __args = arguments;
                        let id: any = HomeObject.createId("wall");
                        super(id);
                        if (this.xStart === undefined) { this.xStart = 0; } 
                        if (this.yStart === undefined) { this.yStart = 0; } 
                        if (this.xEnd === undefined) { this.xEnd = 0; } 
                        if (this.yEnd === undefined) { this.yEnd = 0; } 
                        if (this.arcExtent === undefined) { this.arcExtent = null; } 
                        if (this.wallAtStart === undefined) { this.wallAtStart = null; } 
                        if (this.wallAtEnd === undefined) { this.wallAtEnd = null; } 
                        if (this.thickness === undefined) { this.thickness = 0; } 
                        if (this.height === undefined) { this.height = null; } 
                        if (this.heightAtEnd === undefined) { this.heightAtEnd = null; } 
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
                        if (this.level === undefined) { this.level = null; } 
                        if (this.shapeCache === undefined) { this.shapeCache = null; } 
                        if (this.arcCircleCenterCache === undefined) { this.arcCircleCenterCache = null; } 
                        if (this.pointsCache === undefined) { this.pointsCache = null; } 
                        if (this.pointsIncludingBaseboardsCache === undefined) { this.pointsIncludingBaseboardsCache = null; } 
                        this.symmetric = true;
                        this.xStart = xStart;
                        this.yStart = yStart;
                        this.xEnd = xEnd;
                        this.yEnd = yEnd;
                        this.thickness = thickness;
                        this.height = height;
                        this.pattern = pattern;
                    }
                    if (this.xStart === undefined) { this.xStart = 0; } 
                    if (this.yStart === undefined) { this.yStart = 0; } 
                    if (this.xEnd === undefined) { this.xEnd = 0; } 
                    if (this.yEnd === undefined) { this.yEnd = 0; } 
                    if (this.arcExtent === undefined) { this.arcExtent = null; } 
                    if (this.wallAtStart === undefined) { this.wallAtStart = null; } 
                    if (this.wallAtEnd === undefined) { this.wallAtEnd = null; } 
                    if (this.thickness === undefined) { this.thickness = 0; } 
                    if (this.height === undefined) { this.height = null; } 
                    if (this.heightAtEnd === undefined) { this.heightAtEnd = null; } 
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
                    if (this.level === undefined) { this.level = null; } 
                    if (this.shapeCache === undefined) { this.shapeCache = null; } 
                    if (this.arcCircleCenterCache === undefined) { this.arcCircleCenterCache = null; } 
                    if (this.pointsCache === undefined) { this.pointsCache = null; } 
                    if (this.pointsIncludingBaseboardsCache === undefined) { this.pointsIncludingBaseboardsCache = null; } 
                    this.symmetric = true;
                }
                if (this.xStart === undefined) { this.xStart = 0; } 
                if (this.yStart === undefined) { this.yStart = 0; } 
                if (this.xEnd === undefined) { this.xEnd = 0; } 
                if (this.yEnd === undefined) { this.yEnd = 0; } 
                if (this.arcExtent === undefined) { this.arcExtent = null; } 
                if (this.wallAtStart === undefined) { this.wallAtStart = null; } 
                if (this.wallAtEnd === undefined) { this.wallAtEnd = null; } 
                if (this.thickness === undefined) { this.thickness = 0; } 
                if (this.height === undefined) { this.height = null; } 
                if (this.heightAtEnd === undefined) { this.heightAtEnd = null; } 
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
                if (this.level === undefined) { this.level = null; } 
                if (this.shapeCache === undefined) { this.shapeCache = null; } 
                if (this.arcCircleCenterCache === undefined) { this.arcCircleCenterCache = null; } 
                if (this.pointsCache === undefined) { this.pointsCache = null; } 
                if (this.pointsIncludingBaseboardsCache === undefined) { this.pointsIncludingBaseboardsCache = null; } 
                this.symmetric = true;
            }
            if (this.xStart === undefined) { this.xStart = 0; } 
            if (this.yStart === undefined) { this.yStart = 0; } 
            if (this.xEnd === undefined) { this.xEnd = 0; } 
            if (this.yEnd === undefined) { this.yEnd = 0; } 
            if (this.arcExtent === undefined) { this.arcExtent = null; } 
            if (this.wallAtStart === undefined) { this.wallAtStart = null; } 
            if (this.wallAtEnd === undefined) { this.wallAtEnd = null; } 
            if (this.thickness === undefined) { this.thickness = 0; } 
            if (this.height === undefined) { this.height = null; } 
            if (this.heightAtEnd === undefined) { this.heightAtEnd = null; } 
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
            if (this.level === undefined) { this.level = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
            if (this.arcCircleCenterCache === undefined) { this.arcCircleCenterCache = null; } 
            if (this.pointsCache === undefined) { this.pointsCache = null; } 
            if (this.pointsIncludingBaseboardsCache === undefined) { this.pointsIncludingBaseboardsCache = null; } 
            this.symmetric = true;
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the start point abscissa of this wall.
     * @return {number}
     */
    public getXStart(): number {
        return this.xStart;
    }

    /**
     * Sets the start point abscissa of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {number} xStart
     */
    public setXStart(xStart: number) {
        if (xStart !== this.xStart){
            const oldXStart: number = this.xStart;
            this.xStart = xStart;
            this.clearPointsCache();
            this.arcCircleCenterCache = null;
            this.firePropertyChange(/* name */"X_START", oldXStart, xStart);
        }
    }

    /**
     * Returns the start point ordinate of this wall.
     * @return {number}
     */
    public getYStart(): number {
        return this.yStart;
    }

    /**
     * Sets the start point ordinate of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {number} yStart
     */
    public setYStart(yStart: number) {
        if (yStart !== this.yStart){
            const oldYStart: number = this.yStart;
            this.yStart = yStart;
            this.clearPointsCache();
            this.arcCircleCenterCache = null;
            this.firePropertyChange(/* name */"Y_START", oldYStart, yStart);
        }
    }

    /**
     * Returns the end point abscissa of this wall.
     * @return {number}
     */
    public getXEnd(): number {
        return this.xEnd;
    }

    /**
     * Sets the end point abscissa of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {number} xEnd
     */
    public setXEnd(xEnd: number) {
        if (xEnd !== this.xEnd){
            const oldXEnd: number = this.xEnd;
            this.xEnd = xEnd;
            this.clearPointsCache();
            this.arcCircleCenterCache = null;
            this.firePropertyChange(/* name */"X_END", oldXEnd, xEnd);
        }
    }

    /**
     * Returns the end point ordinate of this wall.
     * @return {number}
     */
    public getYEnd(): number {
        return this.yEnd;
    }

    /**
     * Sets the end point ordinate of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {number} yEnd
     */
    public setYEnd(yEnd: number) {
        if (yEnd !== this.yEnd){
            const oldYEnd: number = this.yEnd;
            this.yEnd = yEnd;
            this.clearPointsCache();
            this.arcCircleCenterCache = null;
            this.firePropertyChange(/* name */"Y_END", oldYEnd, yEnd);
        }
    }

    /**
     * Returns the length of this wall.
     * @return {number}
     */
    public getLength(): number {
        if (this.arcExtent == null || /* floatValue */this.arcExtent === 0){
            return <number>java.awt.geom.Point2D.distance(this.xStart, this.yStart, this.xEnd, this.yEnd);
        } else {
            const arcCircleCenter: number[] = this.getArcCircleCenter();
            const arcCircleRadius: number = <number>java.awt.geom.Point2D.distance(this.xStart, this.yStart, arcCircleCenter[0], arcCircleCenter[1]);
            return Math.abs(this.arcExtent) * arcCircleRadius;
        }
    }

    /**
     * Returns the distance from the start point of this wall to its end point.
     * @return {number}
     */
    public getStartPointToEndPointDistance(): number {
        return <number>java.awt.geom.Point2D.distance(this.xStart, this.yStart, this.xEnd, this.yEnd);
    }

    /**
     * Sets the arc extent of a round wall.
     * @param {number} arcExtent
     */
    public setArcExtent(arcExtent: number) {
        // Wall.java:247-248 compares Float objects: Float.equals takes NaN as equal to NaN and -0 as unlike 0 (docs/FORK.md, defect 87)
        if (arcExtent == null ? this.arcExtent != null : !Object.is(arcExtent, this.arcExtent)){
            const oldArcExtent: number = this.arcExtent;
            this.arcExtent = arcExtent;
            this.clearPointsCache();
            this.arcCircleCenterCache = null;
            this.firePropertyChange(/* name */"ARC_EXTENT", oldArcExtent, arcExtent);
        }
    }

    /**
     * Returns the arc extent of a round wall or <code>null</code> if this wall isn't round.
     * @return {number}
     */
    public getArcExtent(): number {
        return this.arcExtent;
    }

    /**
     * Returns the abscissa of the arc circle center of this wall.
     * If the wall isn't round, the return abscissa is at the middle of the wall.
     * @return {number}
     */
    public getXArcCircleCenter(): number {
        if (this.arcExtent == null){
            return (this.xStart + this.xEnd) / 2;
        } else {
            return this.getArcCircleCenter()[0];
        }
    }

    /**
     * Returns the ordinate of the arc circle center of this wall.
     * If the wall isn't round, the return ordinate is at the middle of the wall.
     * @return {number}
     */
    public getYArcCircleCenter(): number {
        if (this.arcExtent == null){
            return (this.yStart + this.yEnd) / 2;
        } else {
            return this.getArcCircleCenter()[1];
        }
    }

    /**
     * Returns the coordinates of the arc circle center of this wall.
     * @return {float[]}
     * @private
     */
    getArcCircleCenter(): number[] {
        if (this.arcCircleCenterCache == null){
            const startToEndPointsDistance: number = java.awt.geom.Point2D.distance(this.xStart, this.yStart, this.xEnd, this.yEnd);
            const wallToStartPointArcCircleCenterAngle: number = Math.abs(this.arcExtent) > Math.PI ? -(Math.PI + this.arcExtent) / 2 : (Math.PI - this.arcExtent) / 2;
            // Wall.java:300-307 computes in floats where it says so: each float operation is rounded as Java's (docs/FORK.md, defect 92)
            const arcCircleCenterToWallDistance: number = -Math.fround(Math.tan(wallToStartPointArcCircleCenterAngle) * startToEndPointsDistance / 2);
            const xMiddlePoint: number = Math.fround(Math.fround(this.xStart + this.xEnd) / 2);
            const yMiddlePoint: number = Math.fround(Math.fround(this.yStart + this.yEnd) / 2);
            const angle: number = Math.atan2(Math.fround(this.xStart - this.xEnd), Math.fround(this.yEnd - this.yStart));
            this.arcCircleCenterCache = [Math.fround(xMiddlePoint + arcCircleCenterToWallDistance * Math.cos(angle)), Math.fround(yMiddlePoint + arcCircleCenterToWallDistance * Math.sin(angle))];
        }
        return this.arcCircleCenterCache;
    }

    /**
     * Returns the wall joined to this wall at start point.
     * @return {Wall}
     */
    public getWallAtStart(): Wall {
        return this.wallAtStart;
    }

    public setWallAtStart(wallAtStart: Wall, detachJoinedWallAtStart: boolean = true) {
        if (wallAtStart !== this.wallAtStart){
            const oldWallAtStart: Wall = this.wallAtStart;
            this.wallAtStart = wallAtStart;
            this.clearPointsCache();
            this.firePropertyChange(/* name */"WALL_AT_START", oldWallAtStart, wallAtStart);
            if (detachJoinedWallAtStart){
                this.detachJoinedWall(oldWallAtStart);
            }
        }
    }

    /**
     * Returns the wall joined to this wall at end point.
     * @return {Wall}
     */
    public getWallAtEnd(): Wall {
        return this.wallAtEnd;
    }

    public setWallAtEnd(wallAtEnd: Wall, detachJoinedWallAtEnd: boolean = true) {
        if (wallAtEnd !== this.wallAtEnd){
            const oldWallAtEnd: Wall = this.wallAtEnd;
            this.wallAtEnd = wallAtEnd;
            this.clearPointsCache();
            this.firePropertyChange(/* name */"WALL_AT_END", oldWallAtEnd, wallAtEnd);
            if (detachJoinedWallAtEnd){
                this.detachJoinedWall(oldWallAtEnd);
            }
        }
    }

    /**
     * Detaches <code>joinedWall</code> from this wall.
     * @param {Wall} joinedWall
     * @private
     */
    detachJoinedWall(joinedWall: Wall) {
        if (joinedWall != null){
            if (joinedWall.getWallAtStart() === this){
                joinedWall.setWallAtStart(null, false);
            } else if (joinedWall.getWallAtEnd() === this){
                joinedWall.setWallAtEnd(null, false);
            }
        }
    }

    /**
     * Returns the thickness of this wall.
     * @return {number}
     */
    public getThickness(): number {
        return this.thickness;
    }

    /**
     * Sets wall thickness. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {number} thickness
     */
    public setThickness(thickness: number) {
        if (thickness !== this.thickness){
            const oldThickness: number = this.thickness;
            this.thickness = thickness;
            this.clearPointsCache();
            this.firePropertyChange(/* name */"THICKNESS", oldThickness, thickness);
        }
    }

    /**
     * Returns the height of this wall. If {@link #getHeightAtEnd() getHeightAtEnd}
     * returns a value not <code>null</code>, the returned height should be
     * considered as the height of this wall at its start point.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Sets the height of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {number} height
     */
    public setHeight(height: number) {
        // Wall.java:433-434, Float.equals (docs/FORK.md, defect 88)
        if (height == null ? this.height != null : !Object.is(height, this.height)){
            const oldHeight: number = this.height;
            this.height = height;
            this.firePropertyChange(/* name */"HEIGHT", oldHeight, height);
        }
    }

    /**
     * Returns the height of this wall at its end point.
     * @return {number}
     */
    public getHeightAtEnd(): number {
        return this.heightAtEnd;
    }

    /**
     * Sets the height of this wall at its end point. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {number} heightAtEnd
     */
    public setHeightAtEnd(heightAtEnd: number) {
        // Wall.java:453-454, Float.equals (docs/FORK.md, defect 89)
        if (heightAtEnd == null ? this.heightAtEnd != null : !Object.is(heightAtEnd, this.heightAtEnd)){
            const oldHeightAtEnd: number = this.heightAtEnd;
            this.heightAtEnd = heightAtEnd;
            this.firePropertyChange(/* name */"HEIGHT_AT_END", oldHeightAtEnd, heightAtEnd);
        }
    }

    /**
     * Returns <code>true</code> if the height of this wall is different
     * at its start and end points.
     * @return {boolean}
     */
    public isTrapezoidal(): boolean {
        // Wall.java:468, Float.equals (docs/FORK.md, defect 90)
        return this.height != null && this.heightAtEnd != null && !Object.is(this.height, this.heightAtEnd);
    }

    /**
     * Returns left side color of this wall. This is the color of the left side
     * of this wall when you go through wall from start point to end point.
     * @return {number}
     */
    public getLeftSideColor(): number {
        return this.leftSideColor;
    }

    /**
     * Sets left side color of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {number} leftSideColor
     */
    public setLeftSideColor(leftSideColor: number) {
        if (leftSideColor !== this.leftSideColor && (leftSideColor == null || !(leftSideColor === this.leftSideColor))){
            const oldLeftSideColor: number = this.leftSideColor;
            this.leftSideColor = leftSideColor;
            this.firePropertyChange(/* name */"LEFT_SIDE_COLOR", oldLeftSideColor, leftSideColor);
        }
    }

    /**
     * Returns right side color of this wall. This is the color of the right side
     * of this wall when you go through wall from start point to end point.
     * @return {number}
     */
    public getRightSideColor(): number {
        return this.rightSideColor;
    }

    /**
     * Sets right side color of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {number} rightSideColor
     */
    public setRightSideColor(rightSideColor: number) {
        if (rightSideColor !== this.rightSideColor && (rightSideColor == null || !(rightSideColor === this.rightSideColor))){
            const oldLeftSideColor: number = this.rightSideColor;
            this.rightSideColor = rightSideColor;
            this.firePropertyChange(/* name */"RIGHT_SIDE_COLOR", oldLeftSideColor, rightSideColor);
        }
    }

    /**
     * Returns the left side texture of this wall.
     * @return {HomeTexture}
     */
    public getLeftSideTexture(): HomeTexture {
        return this.leftSideTexture;
    }

    /**
     * Sets the left side texture of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {HomeTexture} leftSideTexture
     */
    public setLeftSideTexture(leftSideTexture: HomeTexture) {
        if (leftSideTexture !== this.leftSideTexture && (leftSideTexture == null || !leftSideTexture.equals(this.leftSideTexture))){
            const oldLeftSideTexture: HomeTexture = this.leftSideTexture;
            this.leftSideTexture = leftSideTexture;
            this.firePropertyChange(/* name */"LEFT_SIDE_TEXTURE", oldLeftSideTexture, leftSideTexture);
        }
    }

    /**
     * Returns the right side texture of this wall.
     * @return {HomeTexture}
     */
    public getRightSideTexture(): HomeTexture {
        return this.rightSideTexture;
    }

    /**
     * Sets the right side texture of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {HomeTexture} rightSideTexture
     */
    public setRightSideTexture(rightSideTexture: HomeTexture) {
        if (rightSideTexture !== this.rightSideTexture && (rightSideTexture == null || !rightSideTexture.equals(this.rightSideTexture))){
            const oldLeftSideTexture: HomeTexture = this.rightSideTexture;
            this.rightSideTexture = rightSideTexture;
            this.firePropertyChange(/* name */"RIGHT_SIDE_TEXTURE", oldLeftSideTexture, rightSideTexture);
        }
    }

    /**
     * Returns the left side shininess of this wall.
     * @return {number} a value between 0 (matt) and 1 (very shiny)
     */
    public getLeftSideShininess(): number {
        return this.leftSideShininess;
    }

    /**
     * Sets the left side shininess of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {number} leftSideShininess
     */
    public setLeftSideShininess(leftSideShininess: number) {
        if (leftSideShininess !== this.leftSideShininess){
            const oldLeftSideShininess: number = this.leftSideShininess;
            this.leftSideShininess = leftSideShininess;
            this.firePropertyChange(/* name */"LEFT_SIDE_SHININESS", oldLeftSideShininess, leftSideShininess);
        }
    }

    /**
     * Returns the right side shininess of this wall.
     * @return {number} a value between 0 (matt) and 1 (very shiny)
     */
    public getRightSideShininess(): number {
        return this.rightSideShininess;
    }

    /**
     * Sets the right side shininess of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {number} rightSideShininess
     */
    public setRightSideShininess(rightSideShininess: number) {
        if (rightSideShininess !== this.rightSideShininess){
            const oldRightSideShininess: number = this.rightSideShininess;
            this.rightSideShininess = rightSideShininess;
            this.firePropertyChange(/* name */"RIGHT_SIDE_SHININESS", oldRightSideShininess, rightSideShininess);
        }
    }

    /**
     * Returns the left side baseboard of this wall.
     * @return {Baseboard}
     */
    public getLeftSideBaseboard(): Baseboard {
        return this.leftSideBaseboard;
    }

    /**
     * Sets the left side baseboard of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {Baseboard} leftSideBaseboard
     */
    public setLeftSideBaseboard(leftSideBaseboard: Baseboard) {
        if (leftSideBaseboard !== this.leftSideBaseboard && (leftSideBaseboard == null || !leftSideBaseboard.equals(this.leftSideBaseboard))){
            const oldLeftSideBaseboard: Baseboard = this.leftSideBaseboard;
            this.leftSideBaseboard = leftSideBaseboard;
            this.clearPointsCache();
            this.firePropertyChange(/* name */"LEFT_SIDE_BASEBOARD", oldLeftSideBaseboard, leftSideBaseboard);
        }
    }

    /**
     * Returns the right side baseboard of this wall.
     * @return {Baseboard}
     */
    public getRightSideBaseboard(): Baseboard {
        return this.rightSideBaseboard;
    }

    /**
     * Sets the right side baseboard of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {Baseboard} rightSideBaseboard
     */
    public setRightSideBaseboard(rightSideBaseboard: Baseboard) {
        if (rightSideBaseboard !== this.rightSideBaseboard && (rightSideBaseboard == null || !rightSideBaseboard.equals(this.rightSideBaseboard))){
            const oldRightSideBaseboard: Baseboard = this.rightSideBaseboard;
            this.rightSideBaseboard = rightSideBaseboard;
            this.clearPointsCache();
            this.firePropertyChange(/* name */"RIGHT_SIDE_BASEBOARD", oldRightSideBaseboard, rightSideBaseboard);
        }
    }

    /**
     * Returns the pattern of this wall in the plan.
     * @return {Object}
     */
    public getPattern(): TextureImage {
        return this.pattern;
    }

    /**
     * Sets the pattern of this wall in the plan, and notifies
     * listeners of this change.
     * @param {Object} pattern
     */
    public setPattern(pattern: TextureImage) {
        if (this.pattern !== pattern){
            const oldPattern: TextureImage = this.pattern;
            this.pattern = pattern;
            this.firePropertyChange(/* name */"PATTERN", oldPattern, pattern);
        }
    }

    /**
     * Returns the color of the top of this wall in the 3D view.
     * @return {number}
     */
    public getTopColor(): number {
        return this.topColor;
    }

    /**
     * Sets the color of the top of this wall in the 3D view, and notifies
     * listeners of this change.
     * @param {number} topColor
     */
    public setTopColor(topColor: number) {
        if (this.topColor !== topColor && (topColor == null || !(topColor === this.topColor))){
            const oldTopColor: number = this.topColor;
            this.topColor = topColor;
            this.firePropertyChange(/* name */"TOP_COLOR", oldTopColor, topColor);
        }
    }

    /**
     * Returns the level which this wall belongs to.
     * @return {Level}
     */
    public getLevel(): Level {
        return this.level;
    }

    /**
     * Sets the level of this wall. Once this wall is updated,
     * listeners added to this wall will receive a change notification.
     * @param {Level} level
     */
    public setLevel(level: Level) {
        if (level !== this.level){
            const oldLevel: Level = this.level;
            this.level = level;
            this.firePropertyChange(/* name */"LEVEL", oldLevel, level);
        }
    }

    /**
     * Returns <code>true</code> if this wall is at the given <code>level</code>
     * or at a level with the same elevation and a smaller elevation index
     * or if the elevation of its highest point is higher than <code>level</code> elevation.
     * @param {Level} level
     * @return {boolean}
     */
    public isAtLevel(level: Level): boolean {
        if (this.level === level){
            return true;
        } else if (this.level != null && level != null){
            const wallLevelElevation: number = this.level.getElevation();
            const levelElevation: number = level.getElevation();
            // Wall.java:723 adds two floats: their float sum (docs/FORK.md, defect 91)
            return wallLevelElevation === levelElevation && this.level.getElevationIndex() < level.getElevationIndex() || wallLevelElevation < levelElevation && Math.fround(wallLevelElevation + this.getWallMaximumHeight()) > levelElevation;
        } else {
            return false;
        }
    }

    /**
     * Returns the maximum height of the given wall.
     * @return {number}
     * @private
     */
    getWallMaximumHeight(): number {
        if (this.height == null){
            return 0;
        } else if (this.isTrapezoidal()){
            return Math.max(this.height, this.heightAtEnd);
        } else {
            return this.height;
        }
    }

    /**
     * Clears the points cache of this wall and of the walls attached to it.
     * @private
     */
    clearPointsCache() {
        this.shapeCache = null;
        this.pointsCache = null;
        this.pointsIncludingBaseboardsCache = null;
        if (this.wallAtStart != null){
            this.wallAtStart.pointsCache = null;
            this.wallAtStart.pointsIncludingBaseboardsCache = null;
        }
        if (this.wallAtEnd != null){
            this.wallAtEnd.pointsCache = null;
            this.wallAtEnd.pointsIncludingBaseboardsCache = null;
        }
    }

    public getPoints$(): number[][] {
        return this.getPoints$boolean(false);
    }

    public getPoints$boolean(includeBaseboards: boolean): number[][] {
        if (includeBaseboards && (this.leftSideBaseboard != null || this.rightSideBaseboard != null)){
            if (this.pointsIncludingBaseboardsCache == null){
                this.pointsIncludingBaseboardsCache = this.getShapePoints(true);
            }
            return this.clonePoints(this.pointsIncludingBaseboardsCache);
        } else {
            if (this.pointsCache == null){
                this.pointsCache = this.getShapePoints(false);
            }
            return this.clonePoints(this.pointsCache);
        }
    }

    /**
     * Returns the points of each corner of a wall possibly including its baseboards.
     * @param {boolean} includeBaseboards
     * @return {float[][]}
     */
    public getPoints(includeBaseboards?: any): number[][] {
        if (((typeof includeBaseboards === 'boolean') || includeBaseboards === null)) {
            return <any>this.getPoints$boolean(includeBaseboards);
        } else if (includeBaseboards === undefined) {
            return <any>this.getPoints$();
        } else throw new Error('invalid overload');
    }

    /**
     * Return a clone of the given <code>points</code> array.
     * @param {float[][]} points
     * @return {float[][]}
     * @private
     */
    clonePoints(points: number[][]): number[][] {
        const clonedPoints: number[][] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(points.length);
        for(let i: number = 0; i < points.length; i++) {{
            clonedPoints[i] = /* clone */points[i].slice(0);
        };}
        return clonedPoints;
    }

    /**
     * Returns the points of the wall possibly including baseboards thickness.
     * @param {boolean} includeBaseboards
     * @return {float[][]}
     * @private
     */
    getShapePoints(includeBaseboards: boolean): number[][] {
        const epsilon: number = 0.01;
        const wallPoints: number[][] = this.getUnjoinedShapePoints(includeBaseboards);
        const leftSideStartPointIndex: number = 0;
        const rightSideStartPointIndex: number = wallPoints.length - 1;
        const leftSideEndPointIndex: number = (wallPoints.length / 2|0) - 1;
        const rightSideEndPointIndex: number = (wallPoints.length / 2|0);
        if (this.wallAtStart != null){
            const wallAtStartPoints: number[][] = this.wallAtStart.getUnjoinedShapePoints(includeBaseboards);
            const wallAtStartLeftSideStartPointIndex: number = 0;
            const wallAtStartRightSideStartPointIndex: number = wallAtStartPoints.length - 1;
            const wallAtStartLeftSideEndPointIndex: number = (wallAtStartPoints.length / 2|0) - 1;
            const wallAtStartRightSideEndPointIndex: number = (wallAtStartPoints.length / 2|0);
            const wallAtStartJoinedAtEnd: boolean = this.wallAtStart.getWallAtEnd() === this && (this.wallAtStart.getWallAtStart() !== this || (this.wallAtStart.xEnd === this.xStart && this.wallAtStart.yEnd === this.yStart));
            const wallAtStartJoinedAtStart: boolean = this.wallAtStart.getWallAtStart() === this && (this.wallAtStart.getWallAtEnd() !== this || (this.wallAtStart.xStart === this.xStart && this.wallAtStart.yStart === this.yStart));
            const wallAtStartPointsCache: number[][] = includeBaseboards ? this.wallAtStart.pointsIncludingBaseboardsCache : this.wallAtStart.pointsCache;
            const limit: number = 2 * Math.max(this.thickness, this.wallAtStart.getThickness());
            if (wallAtStartJoinedAtEnd){
                this.computeIntersection(wallPoints[leftSideStartPointIndex], wallPoints[leftSideStartPointIndex + 1], wallAtStartPoints[wallAtStartLeftSideEndPointIndex], wallAtStartPoints[wallAtStartLeftSideEndPointIndex - 1], limit);
                this.computeIntersection(wallPoints[rightSideStartPointIndex], wallPoints[rightSideStartPointIndex - 1], wallAtStartPoints[wallAtStartRightSideEndPointIndex], wallAtStartPoints[wallAtStartRightSideEndPointIndex + 1], limit);
                if (wallAtStartPointsCache != null){
                    if (Math.abs(wallPoints[leftSideStartPointIndex][0] - wallAtStartPointsCache[wallAtStartLeftSideEndPointIndex][0]) < epsilon && Math.abs(wallPoints[leftSideStartPointIndex][1] - wallAtStartPointsCache[wallAtStartLeftSideEndPointIndex][1]) < epsilon){
                        wallPoints[leftSideStartPointIndex] = wallAtStartPointsCache[wallAtStartLeftSideEndPointIndex];
                    }
                    if (Math.abs(wallPoints[rightSideStartPointIndex][0] - wallAtStartPointsCache[wallAtStartRightSideEndPointIndex][0]) < epsilon && Math.abs(wallPoints[rightSideStartPointIndex][1] - wallAtStartPointsCache[wallAtStartRightSideEndPointIndex][1]) < epsilon){
                        wallPoints[rightSideStartPointIndex] = wallAtStartPointsCache[wallAtStartRightSideEndPointIndex];
                    }
                }
            } else if (wallAtStartJoinedAtStart){
                this.computeIntersection(wallPoints[leftSideStartPointIndex], wallPoints[leftSideStartPointIndex + 1], wallAtStartPoints[wallAtStartRightSideStartPointIndex], wallAtStartPoints[wallAtStartRightSideStartPointIndex - 1], limit);
                this.computeIntersection(wallPoints[rightSideStartPointIndex], wallPoints[rightSideStartPointIndex - 1], wallAtStartPoints[wallAtStartLeftSideStartPointIndex], wallAtStartPoints[wallAtStartLeftSideStartPointIndex + 1], limit);
                if (wallAtStartPointsCache != null){
                    if (Math.abs(wallPoints[leftSideStartPointIndex][0] - wallAtStartPointsCache[wallAtStartRightSideStartPointIndex][0]) < epsilon && Math.abs(wallPoints[leftSideStartPointIndex][1] - wallAtStartPointsCache[wallAtStartRightSideStartPointIndex][1]) < epsilon){
                        wallPoints[leftSideStartPointIndex] = wallAtStartPointsCache[wallAtStartRightSideStartPointIndex];
                    }
                    if (wallAtStartPointsCache != null && Math.abs(wallPoints[rightSideStartPointIndex][0] - wallAtStartPointsCache[wallAtStartLeftSideStartPointIndex][0]) < epsilon && Math.abs(wallPoints[rightSideStartPointIndex][1] - wallAtStartPointsCache[wallAtStartLeftSideStartPointIndex][1]) < epsilon){
                        wallPoints[rightSideStartPointIndex] = wallAtStartPointsCache[wallAtStartLeftSideStartPointIndex];
                    }
                }
            }
        }
        if (this.wallAtEnd != null){
            const wallAtEndPoints: number[][] = this.wallAtEnd.getUnjoinedShapePoints(includeBaseboards);
            const wallAtEndLeftSideStartPointIndex: number = 0;
            const wallAtEndRightSideStartPointIndex: number = wallAtEndPoints.length - 1;
            const wallAtEndLeftSideEndPointIndex: number = (wallAtEndPoints.length / 2|0) - 1;
            const wallAtEndRightSideEndPointIndex: number = (wallAtEndPoints.length / 2|0);
            const wallAtEndJoinedAtStart: boolean = this.wallAtEnd.getWallAtStart() === this && (this.wallAtEnd.getWallAtEnd() !== this || (this.wallAtEnd.xStart === this.xEnd && this.wallAtEnd.yStart === this.yEnd));
            const wallAtEndJoinedAtEnd: boolean = this.wallAtEnd.getWallAtEnd() === this && (this.wallAtEnd.getWallAtStart() !== this || (this.wallAtEnd.xEnd === this.xEnd && this.wallAtEnd.yEnd === this.yEnd));
            const wallAtEndPointsCache: number[][] = includeBaseboards ? this.wallAtEnd.pointsIncludingBaseboardsCache : this.wallAtEnd.pointsCache;
            const limit: number = 2 * Math.max(this.thickness, this.wallAtEnd.getThickness());
            if (wallAtEndJoinedAtStart){
                this.computeIntersection(wallPoints[leftSideEndPointIndex], wallPoints[leftSideEndPointIndex - 1], wallAtEndPoints[wallAtEndLeftSideStartPointIndex], wallAtEndPoints[wallAtEndLeftSideStartPointIndex + 1], limit);
                this.computeIntersection(wallPoints[rightSideEndPointIndex], wallPoints[rightSideEndPointIndex + 1], wallAtEndPoints[wallAtEndRightSideStartPointIndex], wallAtEndPoints[wallAtEndRightSideStartPointIndex - 1], limit);
                if (wallAtEndPointsCache != null){
                    if (Math.abs(wallPoints[leftSideEndPointIndex][0] - wallAtEndPointsCache[wallAtEndLeftSideStartPointIndex][0]) < epsilon && Math.abs(wallPoints[leftSideEndPointIndex][1] - wallAtEndPointsCache[wallAtEndLeftSideStartPointIndex][1]) < epsilon){
                        wallPoints[leftSideEndPointIndex] = wallAtEndPointsCache[wallAtEndLeftSideStartPointIndex];
                    }
                    if (Math.abs(wallPoints[rightSideEndPointIndex][0] - wallAtEndPointsCache[wallAtEndRightSideStartPointIndex][0]) < epsilon && Math.abs(wallPoints[rightSideEndPointIndex][1] - wallAtEndPointsCache[wallAtEndRightSideStartPointIndex][1]) < epsilon){
                        wallPoints[rightSideEndPointIndex] = wallAtEndPointsCache[wallAtEndRightSideStartPointIndex];
                    }
                }
            } else if (wallAtEndJoinedAtEnd){
                this.computeIntersection(wallPoints[leftSideEndPointIndex], wallPoints[leftSideEndPointIndex - 1], wallAtEndPoints[wallAtEndRightSideEndPointIndex], wallAtEndPoints[wallAtEndRightSideEndPointIndex + 1], limit);
                this.computeIntersection(wallPoints[rightSideEndPointIndex], wallPoints[rightSideEndPointIndex + 1], wallAtEndPoints[wallAtEndLeftSideEndPointIndex], wallAtEndPoints[wallAtEndLeftSideEndPointIndex - 1], limit);
                if (wallAtEndPointsCache != null){
                    if (Math.abs(wallPoints[leftSideEndPointIndex][0] - wallAtEndPointsCache[wallAtEndRightSideEndPointIndex][0]) < epsilon && Math.abs(wallPoints[leftSideEndPointIndex][1] - wallAtEndPointsCache[wallAtEndRightSideEndPointIndex][1]) < epsilon){
                        wallPoints[leftSideEndPointIndex] = wallAtEndPointsCache[wallAtEndRightSideEndPointIndex];
                    }
                    if (Math.abs(wallPoints[rightSideEndPointIndex][0] - wallAtEndPointsCache[wallAtEndLeftSideEndPointIndex][0]) < epsilon && Math.abs(wallPoints[rightSideEndPointIndex][1] - wallAtEndPointsCache[wallAtEndLeftSideEndPointIndex][1]) < epsilon){
                        wallPoints[rightSideEndPointIndex] = wallAtEndPointsCache[wallAtEndLeftSideEndPointIndex];
                    }
                }
            }
        }
        return wallPoints;
    }

    /**
     * Computes the rectangle or the circle arc of a wall according to its thickness
     * and possibly the thickness of its baseboards.
     * @param {boolean} includeBaseboards
     * @return {float[][]}
     * @private
     */
    getUnjoinedShapePoints(includeBaseboards: boolean): number[][] {
        if (this.arcExtent != null && /* floatValue */this.arcExtent !== 0 && java.awt.geom.Point2D.distanceSq(this.xStart, this.yStart, this.xEnd, this.yEnd) > 1.0E-10){
            // Wall.java:944-989 computes in floats: each float operation is rounded as Java's, so that the steps of the arc are
            // Java's (docs/FORK.md, defect 93)
            const arcCircleCenter: number[] = this.getArcCircleCenter();
            let startAngle: number = Math.fround(Math.atan2(Math.fround(arcCircleCenter[1] - this.yStart), Math.fround(arcCircleCenter[0] - this.xStart)));
            startAngle = Math.fround(startAngle + Math.fround(2 * Math.fround(Math.atan2(Math.fround(this.yStart - this.yEnd), Math.fround(this.xEnd - this.xStart)))));
            const arcCircleRadius: number = Math.fround(java.awt.geom.Point2D.distance(arcCircleCenter[0], arcCircleCenter[1], this.xStart, this.yStart));
            let exteriorArcRadius: number = Math.fround(arcCircleRadius + Math.fround(this.thickness / 2));
            let interiorArcRadius: number = Math.max(0, Math.fround(arcCircleRadius - Math.fround(this.thickness / 2)));
            const exteriorArcLength: number = Math.fround(exteriorArcRadius * Math.abs(this.arcExtent));
            let angleDelta: number = Math.fround(this.arcExtent / Math.fround(Math.sqrt(exteriorArcLength)));
            let angleStepCount: number = (Math.fround(this.arcExtent / angleDelta)|0);
            if (includeBaseboards){
                if (angleDelta > 0){
                    if (this.leftSideBaseboard != null){
                        exteriorArcRadius = Math.fround(exteriorArcRadius + this.leftSideBaseboard.getThickness());
                    }
                    if (this.rightSideBaseboard != null){
                        interiorArcRadius = Math.fround(interiorArcRadius - this.rightSideBaseboard.getThickness());
                    }
                } else {
                    if (this.leftSideBaseboard != null){
                        interiorArcRadius = Math.fround(interiorArcRadius - this.leftSideBaseboard.getThickness());
                    }
                    if (this.rightSideBaseboard != null){
                        exteriorArcRadius = Math.fround(exteriorArcRadius + this.rightSideBaseboard.getThickness());
                    }
                }
            }
            const wallPoints: Array<number[]> = <any>([]);
            if (this.symmetric){
                if (Math.abs(Math.fround(this.arcExtent - Math.fround(angleStepCount * angleDelta))) > 1.0E-6){
                    angleDelta = Math.fround(this.arcExtent / ++angleStepCount);
                }
                for(let i: number = 0; i <= angleStepCount; i++) {{
                    this.computeRoundWallShapePoint(wallPoints, Math.fround(Math.fround(startAngle + this.arcExtent) - Math.fround(i * angleDelta)), i, angleDelta, arcCircleCenter, exteriorArcRadius, interiorArcRadius);
                };}
            } else {
                let i: number = 0;
                for(let angle: number = this.arcExtent; angleDelta > 0 ? angle >= Math.fround(angleDelta * Math.fround(0.1)) : angle <= Math.fround(-angleDelta * Math.fround(0.1)); angle = Math.fround(angle - angleDelta), i++) {{
                    this.computeRoundWallShapePoint(wallPoints, Math.fround(startAngle + angle), i, angleDelta, arcCircleCenter, exteriorArcRadius, interiorArcRadius);
                };}
                this.computeRoundWallShapePoint(wallPoints, startAngle, i, angleDelta, arcCircleCenter, exteriorArcRadius, interiorArcRadius);
            }
            return /* toArray */wallPoints.slice(0);
        } else {
            // Wall.java:992-1012, in floats as Java (docs/FORK.md, defect 93)
            const angle: number = Math.atan2(Math.fround(this.yEnd - this.yStart), Math.fround(this.xEnd - this.xStart));
            const sin: number = Math.fround(Math.sin(angle));
            const cos: number = Math.fround(Math.cos(angle));
            let leftSideTickness: number = Math.fround(this.thickness / 2);
            if (includeBaseboards && this.leftSideBaseboard != null){
                leftSideTickness = Math.fround(leftSideTickness + this.leftSideBaseboard.getThickness());
            }
            const leftSideDx: number = Math.fround(sin * leftSideTickness);
            const leftSideDy: number = Math.fround(cos * leftSideTickness);
            let rightSideTickness: number = Math.fround(this.thickness / 2);
            if (includeBaseboards && this.rightSideBaseboard != null){
                rightSideTickness = Math.fround(rightSideTickness + this.rightSideBaseboard.getThickness());
            }
            const rightSideDx: number = Math.fround(sin * rightSideTickness);
            const rightSideDy: number = Math.fround(cos * rightSideTickness);
            return [[Math.fround(this.xStart + leftSideDx), Math.fround(this.yStart - leftSideDy)], [Math.fround(this.xEnd + leftSideDx), Math.fround(this.yEnd - leftSideDy)], [Math.fround(this.xEnd - rightSideDx), Math.fround(this.yEnd + rightSideDy)], [Math.fround(this.xStart - rightSideDx), Math.fround(this.yStart + rightSideDy)]];
        }
    }

    /**
     * Computes the exterior and interior arc points of a round wall at the given <code>index</code>.
     * @param {float[][]} wallPoints
     * @param {number} angle
     * @param {number} index
     * @param {number} angleDelta
     * @param {float[]} arcCircleCenter
     * @param {number} exteriorArcRadius
     * @param {number} interiorArcRadius
     * @private
     */
    computeRoundWallShapePoint(wallPoints: Array<number[]>, angle: number, index: number, angleDelta: number, arcCircleCenter: number[], exteriorArcRadius: number, interiorArcRadius: number) {
        const cos: number = Math.cos(angle);
        const sin: number = Math.sin(angle);
        // Wall.java:1023-1026 casts each coordinate to a float (docs/FORK.md, defect 94)
        const interiorArcPoint: number[] = [Math.fround(arcCircleCenter[0] + interiorArcRadius * cos), Math.fround(arcCircleCenter[1] - interiorArcRadius * sin)];
        const exteriorArcPoint: number[] = [Math.fround(arcCircleCenter[0] + exteriorArcRadius * cos), Math.fround(arcCircleCenter[1] - exteriorArcRadius * sin)];
        if (angleDelta > 0){
            /* add */wallPoints.splice(index, 0, interiorArcPoint);
            /* add */wallPoints.splice(/* size */(<number>wallPoints.length) - 1 - index, 0, exteriorArcPoint);
        } else {
            /* add */wallPoints.splice(index, 0, exteriorArcPoint);
            /* add */wallPoints.splice(/* size */(<number>wallPoints.length) - 1 - index, 0, interiorArcPoint);
        }
    }

    /**
     * Compute the intersection between the line that joins <code>point1</code> to <code>point2</code>
     * and the line that joins <code>point3</code> and <code>point4</code>, and stores the result
     * in <code>point1</code>.
     * @param {float[]} point1
     * @param {float[]} point2
     * @param {float[]} point3
     * @param {float[]} point4
     * @param {number} limit
     * @private
     */
    computeIntersection(point1: number[], point2: number[], point3: number[], point4: number[], limit: number) {
        // Wall.java:1043-1075 computes in floats: each float operation is rounded as Java's (docs/FORK.md, defect 95)
        const alpha1: number = Math.fround(Math.fround(point2[1] - point1[1]) / Math.fround(point2[0] - point1[0]));
        const alpha2: number = Math.fround(Math.fround(point4[1] - point3[1]) / Math.fround(point4[0] - point3[0]));
        if (alpha1 !== alpha2){
            let x: number = point1[0];
            let y: number = point1[1];
            if (Math.abs(alpha1) > 4000){
                if (Math.abs(alpha2) < 4000){
                    x = point1[0];
                    const beta2: number = Math.fround(point4[1] - Math.fround(alpha2 * point4[0]));
                    y = Math.fround(Math.fround(alpha2 * x) + beta2);
                }
            } else if (Math.abs(alpha2) > 4000){
                if (Math.abs(alpha1) < 4000){
                    x = point3[0];
                    const beta1: number = Math.fround(point2[1] - Math.fround(alpha1 * point2[0]));
                    y = Math.fround(Math.fround(alpha1 * x) + beta1);
                }
            } else {
                const sameSignum: boolean = /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(alpha1) === /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })(alpha2);
                if (Math.abs(Math.fround(alpha1 - alpha2)) > 1.0E-5 && (!sameSignum || (Math.abs(alpha1) > Math.abs(alpha2) ? Math.fround(alpha1 / alpha2) : Math.fround(alpha2 / alpha1)) > 1.004)){
                    const beta1: number = Math.fround(point2[1] - Math.fround(alpha1 * point2[0]));
                    const beta2: number = Math.fround(point4[1] - Math.fround(alpha2 * point4[0]));
                    x = Math.fround(Math.fround(beta2 - beta1) / Math.fround(alpha1 - alpha2));
                    y = Math.fround(Math.fround(alpha1 * x) + beta1);
                }
            }
            if (java.awt.geom.Point2D.distanceSq(x, y, point1[0], point1[1]) < Math.fround(limit * limit)){
                point1[0] = x;
                point1[1] = y;
            }
        }
    }

    /**
     * Returns <code>true</code> if this wall intersects
     * with the horizontal rectangle which opposite corners are at points
     * (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     * @param {number} x0
     * @param {number} y0
     * @param {number} x1
     * @param {number} y1
     * @return {boolean}
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        const rectangle: java.awt.geom.Rectangle2D = new java.awt.geom.Rectangle2D.Float(x0, y0, 0, 0);
        rectangle.add(x1, y1);
        return this.getShape(false).intersects(rectangle);
    }

    public containsPoint$float$float$float(x: number, y: number, margin: number): boolean {
        return this.containsPoint$float$float$boolean$float(x, y, false, margin);
    }

    public containsPoint$float$float$boolean$float(x: number, y: number, includeBaseboards: boolean, margin: number): boolean {
        return this.containsShapeAtWithMargin(this.getShape(includeBaseboards), x, y, margin);
    }

    /**
     * Returns <code>true</code> if this wall contains the point at (<code>x</code>, <code>y</code>)
     * possibly including its baseboards, with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {boolean} includeBaseboards
     * @param {number} margin
     * @return {boolean}
     */
    public containsPoint(x?: any, y?: any, includeBaseboards?: any, margin?: any): boolean {
        if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof includeBaseboards === 'boolean') || includeBaseboards === null) && ((typeof margin === 'number') || margin === null)) {
            return <any>this.containsPoint$float$float$boolean$float(x, y, includeBaseboards, margin);
        } else if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof includeBaseboards === 'number') || includeBaseboards === null) && margin === undefined) {
            return <any>this.containsPoint$float$float$float(x, y, includeBaseboards);
        } else throw new Error('invalid overload');
    }

    /**
     * Returns <code>true</code> if the middle point of this wall is the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isMiddlePointAt(x: number, y: number, margin: number): boolean {
        const wallPoints: number[][] = this.getPoints$();
        const leftSideMiddlePointIndex: number = (wallPoints.length / 4|0);
        const rightSideMiddlePointIndex: number = wallPoints.length - 1 - leftSideMiddlePointIndex;
        const middleLine: java.awt.geom.Line2D = wallPoints.length % 4 === 0 ? new java.awt.geom.Line2D.Float((wallPoints[leftSideMiddlePointIndex - 1][0] + wallPoints[leftSideMiddlePointIndex][0]) / 2, (wallPoints[leftSideMiddlePointIndex - 1][1] + wallPoints[leftSideMiddlePointIndex][1]) / 2, (wallPoints[rightSideMiddlePointIndex][0] + wallPoints[rightSideMiddlePointIndex + 1][0]) / 2, (wallPoints[rightSideMiddlePointIndex][1] + wallPoints[rightSideMiddlePointIndex + 1][1]) / 2) : new java.awt.geom.Line2D.Float(wallPoints[leftSideMiddlePointIndex][0], wallPoints[leftSideMiddlePointIndex][1], wallPoints[rightSideMiddlePointIndex][0], wallPoints[rightSideMiddlePointIndex][1]);
        return this.containsShapeAtWithMargin(middleLine, x, y, margin);
    }

    /**
     * Returns <code>true</code> if this wall start line contains
     * the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code> around the wall start line.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public containsWallStartAt(x: number, y: number, margin: number): boolean {
        const wallPoints: number[][] = this.getPoints$();
        const startLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(wallPoints[0][0], wallPoints[0][1], wallPoints[wallPoints.length - 1][0], wallPoints[wallPoints.length - 1][1]);
        return this.containsShapeAtWithMargin(startLine, x, y, margin);
    }

    /**
     * Returns <code>true</code> if this wall end line contains
     * the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code> around the wall end line.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public containsWallEndAt(x: number, y: number, margin: number): boolean {
        const wallPoints: number[][] = this.getPoints$();
        const endLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(wallPoints[(wallPoints.length / 2|0) - 1][0], wallPoints[(wallPoints.length / 2|0) - 1][1], wallPoints[(wallPoints.length / 2|0)][0], wallPoints[(wallPoints.length / 2|0)][1]);
        return this.containsShapeAtWithMargin(endLine, x, y, margin);
    }

    /**
     * Returns <code>true</code> if <code>shape</code> contains
     * the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     * @param {Object} shape
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     * @private
     */
    containsShapeAtWithMargin(shape: java.awt.Shape, x: number, y: number, margin: number): boolean {
        if (margin === 0){
            return shape.contains(x, y);
        } else {
            return shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin);
        }
    }

    /**
     * Returns the shape matching this wall.
     * @param {boolean} includeBaseboards
     * @return {Object}
     * @private
     */
    getShape(includeBaseboards: boolean): java.awt.Shape {
        if (this.shapeCache == null){
            const wallPoints: number[][] = this.getPoints$boolean(includeBaseboards);
            const wallPath: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
            wallPath.moveTo(wallPoints[0][0], wallPoints[0][1]);
            for(let i: number = 1; i < wallPoints.length; i++) {{
                wallPath.lineTo(wallPoints[i][0], wallPoints[i][1]);
            };}
            wallPath.closePath();
            this.shapeCache = wallPath;
        }
        return this.shapeCache;
    }

    /**
     * Moves this wall of (<code>dx</code>, <code>dy</code>) units.
     * @param {number} dx
     * @param {number} dy
     */
    public move(dx: number, dy: number) {
        this.setXStart(this.getXStart() + dx);
        this.setYStart(this.getYStart() + dy);
        this.setXEnd(this.getXEnd() + dx);
        this.setYEnd(this.getYEnd() + dy);
    }

    /**
     * Returns a duplicate of the <code>walls</code> list. All existing walls
     * are copied and their wall at start and end point are set with copied
     * walls only if they belong to the returned list.
     * The id of duplicated walls are regenerated.
     * @param {Wall[]} walls
     * @return {Wall[]}
     */
    public static duplicate(walls: Array<Wall>): Array<Wall> {
        const wallsCopy: Array<Wall> = <any>([]);
        for(let index = 0; index < walls.length; index++) {
            let wall = walls[index];
            {
                /* add */(wallsCopy.push(<Wall>wall.duplicate())>0);
            }
        }
        Wall.updateBoundWalls(wallsCopy, walls);
        return wallsCopy;
    }

    /**
     * Returns a clone of the <code>walls</code> list. All existing walls
     * are copied and their wall at start and end point are set with copied
     * walls only if they belong to the returned list.
     * @param {Wall[]} walls
     * @return {Wall[]}
     */
    public static clone(walls: Array<Wall>): Array<Wall> {
        const wallsCopy: Array<Wall> = <any>([]);
        for(let index = 0; index < walls.length; index++) {
            let wall = walls[index];
            {
                /* add */(wallsCopy.push(/* clone *//* clone */((o: any) => { if (o.clone != undefined) { return (<any>o).clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(wall))>0);
            }
        }
        Wall.updateBoundWalls(wallsCopy, walls);
        return wallsCopy;
    }

    static updateBoundWalls(wallsCopy: Array<Wall>, walls: Array<Wall>) {
        for(let i: number = 0; i < /* size */(<number>walls.length); i++) {{
            const wall: Wall = /* get */walls[i];
            const wallAtStartIndex: number = walls.indexOf(wall.getWallAtStart());
            if (wallAtStartIndex !== -1){
                /* get */wallsCopy[i].setWallAtStart(/* get */wallsCopy[wallAtStartIndex]);
            }
            const wallAtEndIndex: number = walls.indexOf(wall.getWallAtEnd());
            if (wallAtEndIndex !== -1){
                /* get */wallsCopy[i].setWallAtEnd(/* get */wallsCopy[wallAtEndIndex]);
            }
        };}
    }

    /**
     * Returns a clone of this wall expected
     * its wall at start and wall at end aren't copied.
     * @return {Wall}
     */
    public clone(): Wall {
        const clone: Wall = <Wall>/* clone *//* clone */((o: any) => { if (super.clone != undefined) { return super.clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(this);
        clone.wallAtStart = null;
        clone.wallAtEnd = null;
        clone.level = null;
        clone.shapeCache = null;
        clone.pointsCache = null;
        clone.pointsIncludingBaseboardsCache = null;
        return clone;
    }
}
Wall["__class"] = "com.eteks.sweethome3d.model.Wall";
Wall["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable","com.eteks.sweethome3d.model.Elevatable"];

Wall['__transients'] = ['shapeCache', 'arcCircleCenterCache', 'pointsCache', 'pointsIncludingBaseboardsCache', 'propertyChangeSupport'];

