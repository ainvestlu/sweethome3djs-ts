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
 * Creates a polyline from the given coordinates.
 * @param {string} id
 * @param {float[][]} points
 * @param {number} thickness
 * @param {Polyline.CapStyle} capStyle
 * @param {Polyline.JoinStyle} joinStyle
 * @param {Polyline.DashStyle} dashStyle
 * @param {number} dashOffset
 * @param {Polyline.ArrowStyle} startArrowStyle
 * @param {Polyline.ArrowStyle} endArrowStyle
 * @param {boolean} closedPath
 * @param {number} color
 * @class
 * @extends HomeObject
 * @author Emmanuel Puybaret
 */
class Polyline extends HomeObject implements Selectable, Elevatable {
    /*private*/ points: number[][];

    /*private*/ thickness: number;

    /*private*/ capStyle: Polyline.CapStyle;

    /*private*/ capStyleName: string;

    /*private*/ joinStyle: Polyline.JoinStyle;

    /*private*/ joinStyleName: string;

    /*private*/ dashStyle: Polyline.DashStyle;

    /*private*/ dashStyleName: string;

    /*private*/ dashPattern: number[];

    /*private*/ dashOffset: number;

    /*private*/ startArrowStyle: Polyline.ArrowStyle;

    /*private*/ startArrowStyleName: string;

    /*private*/ endArrowStyle: Polyline.ArrowStyle;

    /*private*/ endArrowStyleName: string;

    /*private*/ closedPath: boolean;

    /*private*/ color: number;

    /*private*/ elevation: number;

    /*private*/ level: Level;

    /*private*/ polylinePathCache: java.awt.Shape;

    /*private*/ shapeCache: java.awt.Shape;

    public constructor(id?: any, points?: any, thickness?: any, capStyle?: any, joinStyle?: any, dashStyle?: any, dashOffset?: any, startArrowStyle?: any, endArrowStyle?: any, closedPath?: any, color?: any) {
        if (((typeof id === 'string') || id === null) && ((points != null && points instanceof <any>Array && (points.length == 0 || points[0] == null ||points[0] instanceof Array)) || points === null) && ((typeof thickness === 'number') || thickness === null) && ((typeof capStyle === 'number') || capStyle === null) && ((typeof joinStyle === 'number') || joinStyle === null) && ((typeof dashStyle === 'number') || dashStyle === null) && ((typeof dashOffset === 'number') || dashOffset === null) && ((typeof startArrowStyle === 'number') || startArrowStyle === null) && ((typeof endArrowStyle === 'number') || endArrowStyle === null) && ((typeof closedPath === 'boolean') || closedPath === null) && ((typeof color === 'number') || color === null)) {
            let __args = arguments;
            super(id);
            if (this.points === undefined) { this.points = null; } 
            if (this.thickness === undefined) { this.thickness = 0; } 
            if (this.capStyle === undefined) { this.capStyle = null; } 
            if (this.capStyleName === undefined) { this.capStyleName = null; } 
            if (this.joinStyle === undefined) { this.joinStyle = null; } 
            if (this.joinStyleName === undefined) { this.joinStyleName = null; } 
            if (this.dashStyle === undefined) { this.dashStyle = null; } 
            if (this.dashStyleName === undefined) { this.dashStyleName = null; } 
            if (this.dashPattern === undefined) { this.dashPattern = null; } 
            if (this.dashOffset === undefined) { this.dashOffset = 0; } 
            if (this.startArrowStyle === undefined) { this.startArrowStyle = null; } 
            if (this.startArrowStyleName === undefined) { this.startArrowStyleName = null; } 
            if (this.endArrowStyle === undefined) { this.endArrowStyle = null; } 
            if (this.endArrowStyleName === undefined) { this.endArrowStyleName = null; } 
            if (this.closedPath === undefined) { this.closedPath = false; } 
            if (this.color === undefined) { this.color = 0; } 
            if (this.elevation === undefined) { this.elevation = null; } 
            if (this.level === undefined) { this.level = null; } 
            if (this.polylinePathCache === undefined) { this.polylinePathCache = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
            this.points = this.deepCopy(points);
            this.thickness = thickness;
            this.capStyle = capStyle;
            this.joinStyle = joinStyle;
            this.dashStyle = dashStyle;
            this.dashOffset = dashOffset;
            this.startArrowStyle = startArrowStyle;
            this.endArrowStyle = endArrowStyle;
            this.closedPath = closedPath;
            this.color = color;
        } else if (((id != null && id instanceof <any>Array && (id.length == 0 || id[0] == null ||id[0] instanceof Array)) || id === null) && ((typeof points === 'number') || points === null) && ((typeof thickness === 'number') || thickness === null) && ((typeof capStyle === 'number') || capStyle === null) && ((typeof joinStyle === 'number') || joinStyle === null) && ((typeof dashStyle === 'number') || dashStyle === null) && ((typeof dashOffset === 'number') || dashOffset === null) && ((typeof startArrowStyle === 'number') || startArrowStyle === null) && ((typeof endArrowStyle === 'boolean') || endArrowStyle === null) && ((typeof closedPath === 'number') || closedPath === null) && color === undefined) {
            let __args = arguments;
            let points: any = __args[0];
            let thickness: any = __args[1];
            let capStyle: any = __args[2];
            let joinStyle: any = __args[3];
            let dashStyle: any = __args[4];
            let dashOffset: any = __args[5];
            let startArrowStyle: any = __args[6];
            let endArrowStyle: any = __args[7];
            let closedPath: any = __args[8];
            let color: any = __args[9];
            {
                let __args = arguments;
                let id: any = HomeObject.createId("polyline");
                super(id);
                if (this.points === undefined) { this.points = null; } 
                if (this.thickness === undefined) { this.thickness = 0; } 
                if (this.capStyle === undefined) { this.capStyle = null; } 
                if (this.capStyleName === undefined) { this.capStyleName = null; } 
                if (this.joinStyle === undefined) { this.joinStyle = null; } 
                if (this.joinStyleName === undefined) { this.joinStyleName = null; } 
                if (this.dashStyle === undefined) { this.dashStyle = null; } 
                if (this.dashStyleName === undefined) { this.dashStyleName = null; } 
                if (this.dashPattern === undefined) { this.dashPattern = null; } 
                if (this.dashOffset === undefined) { this.dashOffset = 0; } 
                if (this.startArrowStyle === undefined) { this.startArrowStyle = null; } 
                if (this.startArrowStyleName === undefined) { this.startArrowStyleName = null; } 
                if (this.endArrowStyle === undefined) { this.endArrowStyle = null; } 
                if (this.endArrowStyleName === undefined) { this.endArrowStyleName = null; } 
                if (this.closedPath === undefined) { this.closedPath = false; } 
                if (this.color === undefined) { this.color = 0; } 
                if (this.elevation === undefined) { this.elevation = null; } 
                if (this.level === undefined) { this.level = null; } 
                if (this.polylinePathCache === undefined) { this.polylinePathCache = null; } 
                if (this.shapeCache === undefined) { this.shapeCache = null; } 
                this.points = this.deepCopy(points);
                this.thickness = thickness;
                this.capStyle = capStyle;
                this.joinStyle = joinStyle;
                this.dashStyle = dashStyle;
                this.dashOffset = dashOffset;
                this.startArrowStyle = startArrowStyle;
                this.endArrowStyle = endArrowStyle;
                this.closedPath = closedPath;
                this.color = color;
            }
            if (this.points === undefined) { this.points = null; } 
            if (this.thickness === undefined) { this.thickness = 0; } 
            if (this.capStyle === undefined) { this.capStyle = null; } 
            if (this.capStyleName === undefined) { this.capStyleName = null; } 
            if (this.joinStyle === undefined) { this.joinStyle = null; } 
            if (this.joinStyleName === undefined) { this.joinStyleName = null; } 
            if (this.dashStyle === undefined) { this.dashStyle = null; } 
            if (this.dashStyleName === undefined) { this.dashStyleName = null; } 
            if (this.dashPattern === undefined) { this.dashPattern = null; } 
            if (this.dashOffset === undefined) { this.dashOffset = 0; } 
            if (this.startArrowStyle === undefined) { this.startArrowStyle = null; } 
            if (this.startArrowStyleName === undefined) { this.startArrowStyleName = null; } 
            if (this.endArrowStyle === undefined) { this.endArrowStyle = null; } 
            if (this.endArrowStyleName === undefined) { this.endArrowStyleName = null; } 
            if (this.closedPath === undefined) { this.closedPath = false; } 
            if (this.color === undefined) { this.color = 0; } 
            if (this.elevation === undefined) { this.elevation = null; } 
            if (this.level === undefined) { this.level = null; } 
            if (this.polylinePathCache === undefined) { this.polylinePathCache = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
        } else if (((id != null && id instanceof <any>Array && (id.length == 0 || id[0] == null ||id[0] instanceof Array)) || id === null) && ((typeof points === 'number') || points === null) && ((typeof thickness === 'number') || thickness === null) && ((typeof capStyle === 'number') || capStyle === null) && ((typeof joinStyle === 'number') || joinStyle === null) && ((typeof dashStyle === 'number') || dashStyle === null) && ((typeof dashOffset === 'number') || dashOffset === null) && ((typeof startArrowStyle === 'boolean') || startArrowStyle === null) && ((typeof endArrowStyle === 'number') || endArrowStyle === null) && closedPath === undefined && color === undefined) {
            let __args = arguments;
            let points: any = __args[0];
            let thickness: any = __args[1];
            let capStyle: any = __args[2];
            let joinStyle: any = __args[3];
            let dashStyle: any = __args[4];
            let startArrowStyle: any = __args[5];
            let endArrowStyle: any = __args[6];
            let closedPath: any = __args[7];
            let color: any = __args[8];
            {
                let __args = arguments;
                let dashOffset: any = 0.0;
                {
                    let __args = arguments;
                    let id: any = HomeObject.createId("polyline");
                    super(id);
                    if (this.points === undefined) { this.points = null; } 
                    if (this.thickness === undefined) { this.thickness = 0; } 
                    if (this.capStyle === undefined) { this.capStyle = null; } 
                    if (this.capStyleName === undefined) { this.capStyleName = null; } 
                    if (this.joinStyle === undefined) { this.joinStyle = null; } 
                    if (this.joinStyleName === undefined) { this.joinStyleName = null; } 
                    if (this.dashStyle === undefined) { this.dashStyle = null; } 
                    if (this.dashStyleName === undefined) { this.dashStyleName = null; } 
                    if (this.dashPattern === undefined) { this.dashPattern = null; } 
                    if (this.dashOffset === undefined) { this.dashOffset = 0; } 
                    if (this.startArrowStyle === undefined) { this.startArrowStyle = null; } 
                    if (this.startArrowStyleName === undefined) { this.startArrowStyleName = null; } 
                    if (this.endArrowStyle === undefined) { this.endArrowStyle = null; } 
                    if (this.endArrowStyleName === undefined) { this.endArrowStyleName = null; } 
                    if (this.closedPath === undefined) { this.closedPath = false; } 
                    if (this.color === undefined) { this.color = 0; } 
                    if (this.elevation === undefined) { this.elevation = null; } 
                    if (this.level === undefined) { this.level = null; } 
                    if (this.polylinePathCache === undefined) { this.polylinePathCache = null; } 
                    if (this.shapeCache === undefined) { this.shapeCache = null; } 
                    this.points = this.deepCopy(points);
                    this.thickness = thickness;
                    this.capStyle = capStyle;
                    this.joinStyle = joinStyle;
                    this.dashStyle = dashStyle;
                    this.dashOffset = dashOffset;
                    this.startArrowStyle = startArrowStyle;
                    this.endArrowStyle = endArrowStyle;
                    this.closedPath = closedPath;
                    this.color = color;
                }
                if (this.points === undefined) { this.points = null; } 
                if (this.thickness === undefined) { this.thickness = 0; } 
                if (this.capStyle === undefined) { this.capStyle = null; } 
                if (this.capStyleName === undefined) { this.capStyleName = null; } 
                if (this.joinStyle === undefined) { this.joinStyle = null; } 
                if (this.joinStyleName === undefined) { this.joinStyleName = null; } 
                if (this.dashStyle === undefined) { this.dashStyle = null; } 
                if (this.dashStyleName === undefined) { this.dashStyleName = null; } 
                if (this.dashPattern === undefined) { this.dashPattern = null; } 
                if (this.dashOffset === undefined) { this.dashOffset = 0; } 
                if (this.startArrowStyle === undefined) { this.startArrowStyle = null; } 
                if (this.startArrowStyleName === undefined) { this.startArrowStyleName = null; } 
                if (this.endArrowStyle === undefined) { this.endArrowStyle = null; } 
                if (this.endArrowStyleName === undefined) { this.endArrowStyleName = null; } 
                if (this.closedPath === undefined) { this.closedPath = false; } 
                if (this.color === undefined) { this.color = 0; } 
                if (this.elevation === undefined) { this.elevation = null; } 
                if (this.level === undefined) { this.level = null; } 
                if (this.polylinePathCache === undefined) { this.polylinePathCache = null; } 
                if (this.shapeCache === undefined) { this.shapeCache = null; } 
            }
            if (this.points === undefined) { this.points = null; } 
            if (this.thickness === undefined) { this.thickness = 0; } 
            if (this.capStyle === undefined) { this.capStyle = null; } 
            if (this.capStyleName === undefined) { this.capStyleName = null; } 
            if (this.joinStyle === undefined) { this.joinStyle = null; } 
            if (this.joinStyleName === undefined) { this.joinStyleName = null; } 
            if (this.dashStyle === undefined) { this.dashStyle = null; } 
            if (this.dashStyleName === undefined) { this.dashStyleName = null; } 
            if (this.dashPattern === undefined) { this.dashPattern = null; } 
            if (this.dashOffset === undefined) { this.dashOffset = 0; } 
            if (this.startArrowStyle === undefined) { this.startArrowStyle = null; } 
            if (this.startArrowStyleName === undefined) { this.startArrowStyleName = null; } 
            if (this.endArrowStyle === undefined) { this.endArrowStyle = null; } 
            if (this.endArrowStyleName === undefined) { this.endArrowStyleName = null; } 
            if (this.closedPath === undefined) { this.closedPath = false; } 
            if (this.color === undefined) { this.color = 0; } 
            if (this.elevation === undefined) { this.elevation = null; } 
            if (this.level === undefined) { this.level = null; } 
            if (this.polylinePathCache === undefined) { this.polylinePathCache = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
        } else if (((typeof id === 'string') || id === null) && ((points != null && points instanceof <any>Array && (points.length == 0 || points[0] == null ||points[0] instanceof Array)) || points === null) && thickness === undefined && capStyle === undefined && joinStyle === undefined && dashStyle === undefined && dashOffset === undefined && startArrowStyle === undefined && endArrowStyle === undefined && closedPath === undefined && color === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let thickness: any = 1;
                let capStyle: any = Polyline.CapStyle.BUTT;
                let joinStyle: any = Polyline.JoinStyle.MITER;
                let dashStyle: any = Polyline.DashStyle.SOLID;
                let dashOffset: any = 0.0;
                let startArrowStyle: any = Polyline.ArrowStyle.NONE;
                let endArrowStyle: any = Polyline.ArrowStyle.NONE;
                let closedPath: any = false;
                let color: any = -16777216;
                super(id);
                if (this.points === undefined) { this.points = null; } 
                if (this.thickness === undefined) { this.thickness = 0; } 
                if (this.capStyle === undefined) { this.capStyle = null; } 
                if (this.capStyleName === undefined) { this.capStyleName = null; } 
                if (this.joinStyle === undefined) { this.joinStyle = null; } 
                if (this.joinStyleName === undefined) { this.joinStyleName = null; } 
                if (this.dashStyle === undefined) { this.dashStyle = null; } 
                if (this.dashStyleName === undefined) { this.dashStyleName = null; } 
                if (this.dashPattern === undefined) { this.dashPattern = null; } 
                if (this.dashOffset === undefined) { this.dashOffset = 0; } 
                if (this.startArrowStyle === undefined) { this.startArrowStyle = null; } 
                if (this.startArrowStyleName === undefined) { this.startArrowStyleName = null; } 
                if (this.endArrowStyle === undefined) { this.endArrowStyle = null; } 
                if (this.endArrowStyleName === undefined) { this.endArrowStyleName = null; } 
                if (this.closedPath === undefined) { this.closedPath = false; } 
                if (this.color === undefined) { this.color = 0; } 
                if (this.elevation === undefined) { this.elevation = null; } 
                if (this.level === undefined) { this.level = null; } 
                if (this.polylinePathCache === undefined) { this.polylinePathCache = null; } 
                if (this.shapeCache === undefined) { this.shapeCache = null; } 
                this.points = this.deepCopy(points);
                this.thickness = thickness;
                this.capStyle = capStyle;
                this.joinStyle = joinStyle;
                this.dashStyle = dashStyle;
                this.dashOffset = dashOffset;
                this.startArrowStyle = startArrowStyle;
                this.endArrowStyle = endArrowStyle;
                this.closedPath = closedPath;
                this.color = color;
            }
            if (this.points === undefined) { this.points = null; } 
            if (this.thickness === undefined) { this.thickness = 0; } 
            if (this.capStyle === undefined) { this.capStyle = null; } 
            if (this.capStyleName === undefined) { this.capStyleName = null; } 
            if (this.joinStyle === undefined) { this.joinStyle = null; } 
            if (this.joinStyleName === undefined) { this.joinStyleName = null; } 
            if (this.dashStyle === undefined) { this.dashStyle = null; } 
            if (this.dashStyleName === undefined) { this.dashStyleName = null; } 
            if (this.dashPattern === undefined) { this.dashPattern = null; } 
            if (this.dashOffset === undefined) { this.dashOffset = 0; } 
            if (this.startArrowStyle === undefined) { this.startArrowStyle = null; } 
            if (this.startArrowStyleName === undefined) { this.startArrowStyleName = null; } 
            if (this.endArrowStyle === undefined) { this.endArrowStyle = null; } 
            if (this.endArrowStyleName === undefined) { this.endArrowStyleName = null; } 
            if (this.closedPath === undefined) { this.closedPath = false; } 
            if (this.color === undefined) { this.color = 0; } 
            if (this.elevation === undefined) { this.elevation = null; } 
            if (this.level === undefined) { this.level = null; } 
            if (this.polylinePathCache === undefined) { this.polylinePathCache = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
        } else if (((id != null && id instanceof <any>Array && (id.length == 0 || id[0] == null ||id[0] instanceof Array)) || id === null) && points === undefined && thickness === undefined && capStyle === undefined && joinStyle === undefined && dashStyle === undefined && dashOffset === undefined && startArrowStyle === undefined && endArrowStyle === undefined && closedPath === undefined && color === undefined) {
            let __args = arguments;
            let points: any = __args[0];
            {
                let __args = arguments;
                let thickness: any = 1;
                let capStyle: any = Polyline.CapStyle.BUTT;
                let joinStyle: any = Polyline.JoinStyle.MITER;
                let dashStyle: any = Polyline.DashStyle.SOLID;
                let startArrowStyle: any = Polyline.ArrowStyle.NONE;
                let endArrowStyle: any = Polyline.ArrowStyle.NONE;
                let closedPath: any = false;
                let color: any = -16777216;
                {
                    let __args = arguments;
                    let dashOffset: any = 0.0;
                    {
                        let __args = arguments;
                        let id: any = HomeObject.createId("polyline");
                        super(id);
                        if (this.points === undefined) { this.points = null; } 
                        if (this.thickness === undefined) { this.thickness = 0; } 
                        if (this.capStyle === undefined) { this.capStyle = null; } 
                        if (this.capStyleName === undefined) { this.capStyleName = null; } 
                        if (this.joinStyle === undefined) { this.joinStyle = null; } 
                        if (this.joinStyleName === undefined) { this.joinStyleName = null; } 
                        if (this.dashStyle === undefined) { this.dashStyle = null; } 
                        if (this.dashStyleName === undefined) { this.dashStyleName = null; } 
                        if (this.dashPattern === undefined) { this.dashPattern = null; } 
                        if (this.dashOffset === undefined) { this.dashOffset = 0; } 
                        if (this.startArrowStyle === undefined) { this.startArrowStyle = null; } 
                        if (this.startArrowStyleName === undefined) { this.startArrowStyleName = null; } 
                        if (this.endArrowStyle === undefined) { this.endArrowStyle = null; } 
                        if (this.endArrowStyleName === undefined) { this.endArrowStyleName = null; } 
                        if (this.closedPath === undefined) { this.closedPath = false; } 
                        if (this.color === undefined) { this.color = 0; } 
                        if (this.elevation === undefined) { this.elevation = null; } 
                        if (this.level === undefined) { this.level = null; } 
                        if (this.polylinePathCache === undefined) { this.polylinePathCache = null; } 
                        if (this.shapeCache === undefined) { this.shapeCache = null; } 
                        this.points = this.deepCopy(points);
                        this.thickness = thickness;
                        this.capStyle = capStyle;
                        this.joinStyle = joinStyle;
                        this.dashStyle = dashStyle;
                        this.dashOffset = dashOffset;
                        this.startArrowStyle = startArrowStyle;
                        this.endArrowStyle = endArrowStyle;
                        this.closedPath = closedPath;
                        this.color = color;
                    }
                    if (this.points === undefined) { this.points = null; } 
                    if (this.thickness === undefined) { this.thickness = 0; } 
                    if (this.capStyle === undefined) { this.capStyle = null; } 
                    if (this.capStyleName === undefined) { this.capStyleName = null; } 
                    if (this.joinStyle === undefined) { this.joinStyle = null; } 
                    if (this.joinStyleName === undefined) { this.joinStyleName = null; } 
                    if (this.dashStyle === undefined) { this.dashStyle = null; } 
                    if (this.dashStyleName === undefined) { this.dashStyleName = null; } 
                    if (this.dashPattern === undefined) { this.dashPattern = null; } 
                    if (this.dashOffset === undefined) { this.dashOffset = 0; } 
                    if (this.startArrowStyle === undefined) { this.startArrowStyle = null; } 
                    if (this.startArrowStyleName === undefined) { this.startArrowStyleName = null; } 
                    if (this.endArrowStyle === undefined) { this.endArrowStyle = null; } 
                    if (this.endArrowStyleName === undefined) { this.endArrowStyleName = null; } 
                    if (this.closedPath === undefined) { this.closedPath = false; } 
                    if (this.color === undefined) { this.color = 0; } 
                    if (this.elevation === undefined) { this.elevation = null; } 
                    if (this.level === undefined) { this.level = null; } 
                    if (this.polylinePathCache === undefined) { this.polylinePathCache = null; } 
                    if (this.shapeCache === undefined) { this.shapeCache = null; } 
                }
                if (this.points === undefined) { this.points = null; } 
                if (this.thickness === undefined) { this.thickness = 0; } 
                if (this.capStyle === undefined) { this.capStyle = null; } 
                if (this.capStyleName === undefined) { this.capStyleName = null; } 
                if (this.joinStyle === undefined) { this.joinStyle = null; } 
                if (this.joinStyleName === undefined) { this.joinStyleName = null; } 
                if (this.dashStyle === undefined) { this.dashStyle = null; } 
                if (this.dashStyleName === undefined) { this.dashStyleName = null; } 
                if (this.dashPattern === undefined) { this.dashPattern = null; } 
                if (this.dashOffset === undefined) { this.dashOffset = 0; } 
                if (this.startArrowStyle === undefined) { this.startArrowStyle = null; } 
                if (this.startArrowStyleName === undefined) { this.startArrowStyleName = null; } 
                if (this.endArrowStyle === undefined) { this.endArrowStyle = null; } 
                if (this.endArrowStyleName === undefined) { this.endArrowStyleName = null; } 
                if (this.closedPath === undefined) { this.closedPath = false; } 
                if (this.color === undefined) { this.color = 0; } 
                if (this.elevation === undefined) { this.elevation = null; } 
                if (this.level === undefined) { this.level = null; } 
                if (this.polylinePathCache === undefined) { this.polylinePathCache = null; } 
                if (this.shapeCache === undefined) { this.shapeCache = null; } 
            }
            if (this.points === undefined) { this.points = null; } 
            if (this.thickness === undefined) { this.thickness = 0; } 
            if (this.capStyle === undefined) { this.capStyle = null; } 
            if (this.capStyleName === undefined) { this.capStyleName = null; } 
            if (this.joinStyle === undefined) { this.joinStyle = null; } 
            if (this.joinStyleName === undefined) { this.joinStyleName = null; } 
            if (this.dashStyle === undefined) { this.dashStyle = null; } 
            if (this.dashStyleName === undefined) { this.dashStyleName = null; } 
            if (this.dashPattern === undefined) { this.dashPattern = null; } 
            if (this.dashOffset === undefined) { this.dashOffset = 0; } 
            if (this.startArrowStyle === undefined) { this.startArrowStyle = null; } 
            if (this.startArrowStyleName === undefined) { this.startArrowStyleName = null; } 
            if (this.endArrowStyle === undefined) { this.endArrowStyle = null; } 
            if (this.endArrowStyleName === undefined) { this.endArrowStyleName = null; } 
            if (this.closedPath === undefined) { this.closedPath = false; } 
            if (this.color === undefined) { this.color = 0; } 
            if (this.elevation === undefined) { this.elevation = null; } 
            if (this.level === undefined) { this.level = null; } 
            if (this.polylinePathCache === undefined) { this.polylinePathCache = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the points of the polygon matching this polyline.
     * @return {float[][]} an array of the (x,y) coordinates of the polyline points.
     */
    public getPoints(): number[][] {
        return this.deepCopy(this.points);
    }

    /**
     * Returns the number of points of the polygon matching this polyline.
     * @return {number}
     */
    public getPointCount(): number {
        return this.points.length;
    }

    deepCopy(points: number[][]): number[][] {
        const pointsCopy: number[][] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(points.length);
        for(let i: number = 0; i < points.length; i++) {{
            pointsCopy[i] = /* clone */points[i].slice(0);
        };}
        return pointsCopy;
    }

    /**
     * Sets the points of the polygon matching this polyline. Once this polyline
     * is updated, listeners added to this polyline will receive a change notification.
     * @param {float[][]} points
     */
    public setPoints(points: number[][]) {
        if (!Arrays.deepEquals(this.points, points)){
            this.updatePoints(points);
        }
    }

    /**
     * Update the points of the polygon matching this polyline.
     * @param {float[][]} points
     * @private
     */
    updatePoints(points: number[][]) {
        const oldPoints: number[][] = this.points;
        this.points = this.deepCopy(points);
        this.polylinePathCache = null;
        this.shapeCache = null;
        this.firePropertyChange(/* name */"POINTS", oldPoints, points);
    }

    public addPoint$float$float(x: number, y: number) {
        this.addPoint$float$float$int(x, y, this.points.length);
    }

    public addPoint$float$float$int(x: number, y: number, index: number) {
        if (index < 0 || index > this.points.length){
            throw Object.defineProperty(new Error("Invalid index " + index), '__classes', { configurable: true, value: ['java.lang.Throwable','java.lang.IndexOutOfBoundsException','java.lang.Object','java.lang.RuntimeException','java.lang.Exception'] });
        }
        const newPoints: number[][] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(this.points.length + 1);
        /* arraycopy */((srcPts, srcOff, dstPts, dstOff, size) => { if(srcPts !== dstPts || dstOff >= srcOff + size) { while (--size >= 0) dstPts[dstOff++] = srcPts[srcOff++];} else { let tmp = srcPts.slice(srcOff, srcOff + size); for (let i = 0; i < size; i++) dstPts[dstOff++] = tmp[i]; }})(this.points, 0, newPoints, 0, index);
        newPoints[index] = [x, y];
        /* arraycopy */((srcPts, srcOff, dstPts, dstOff, size) => { if(srcPts !== dstPts || dstOff >= srcOff + size) { while (--size >= 0) dstPts[dstOff++] = srcPts[srcOff++];} else { let tmp = srcPts.slice(srcOff, srcOff + size); for (let i = 0; i < size; i++) dstPts[dstOff++] = tmp[i]; }})(this.points, index, newPoints, index + 1, this.points.length - index);
        const oldPoints: number[][] = this.points;
        this.points = newPoints;
        this.polylinePathCache = null;
        this.shapeCache = null;
        this.firePropertyChange(/* name */"POINTS", oldPoints, this.deepCopy(this.points));
    }

    /**
     * Adds a point at the given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or > <code>getPointCount()</code>
     * @param {number} x
     * @param {number} y
     * @param {number} index
     */
    public addPoint(x?: any, y?: any, index?: any) {
        if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof index === 'number') || index === null)) {
            return <any>this.addPoint$float$float$int(x, y, index);
        } else if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && index === undefined) {
            return <any>this.addPoint$float$float(x, y);
        } else throw new Error('invalid overload');
    }

    /**
     * Sets the point at the given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or >= <code>getPointCount()</code>
     * @param {number} x
     * @param {number} y
     * @param {number} index
     */
    public setPoint(x: number, y: number, index: number) {
        if (index < 0 || index >= this.points.length){
            throw Object.defineProperty(new Error("Invalid index " + index), '__classes', { configurable: true, value: ['java.lang.Throwable','java.lang.IndexOutOfBoundsException','java.lang.Object','java.lang.RuntimeException','java.lang.Exception'] });
        }
        if (this.points[index][0] !== x || this.points[index][1] !== y){
            const oldPoints: number[][] = this.points;
            this.points = this.deepCopy(this.points);
            this.points[index][0] = x;
            this.points[index][1] = y;
            this.polylinePathCache = null;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"POINTS", oldPoints, this.deepCopy(this.points));
        }
    }

    /**
     * Removes the point at the given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or >= <code>getPointCount()</code>
     * @param {number} index
     */
    public removePoint(index: number) {
        if (index < 0 || index >= this.points.length){
            throw Object.defineProperty(new Error("Invalid index " + index), '__classes', { configurable: true, value: ['java.lang.Throwable','java.lang.IndexOutOfBoundsException','java.lang.Object','java.lang.RuntimeException','java.lang.Exception'] });
        }
        const newPoints: number[][] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(this.points.length - 1);
        /* arraycopy */((srcPts, srcOff, dstPts, dstOff, size) => { if(srcPts !== dstPts || dstOff >= srcOff + size) { while (--size >= 0) dstPts[dstOff++] = srcPts[srcOff++];} else { let tmp = srcPts.slice(srcOff, srcOff + size); for (let i = 0; i < size; i++) dstPts[dstOff++] = tmp[i]; }})(this.points, 0, newPoints, 0, index);
        /* arraycopy */((srcPts, srcOff, dstPts, dstOff, size) => { if(srcPts !== dstPts || dstOff >= srcOff + size) { while (--size >= 0) dstPts[dstOff++] = srcPts[srcOff++];} else { let tmp = srcPts.slice(srcOff, srcOff + size); for (let i = 0; i < size; i++) dstPts[dstOff++] = tmp[i]; }})(this.points, index + 1, newPoints, index, this.points.length - index - 1);
        const oldPoints: number[][] = this.points;
        this.points = newPoints;
        this.polylinePathCache = null;
        this.shapeCache = null;
        this.firePropertyChange(/* name */"POINTS", oldPoints, this.deepCopy(this.points));
    }

    /**
     * Returns the thickness of this polyline.
     * @return {number}
     */
    public getThickness(): number {
        return this.thickness;
    }

    /**
     * Sets the thickness of this polyline.
     * Once this polyline is updated, listeners added to this polyline will receive a change notification.
     * @param {number} thickness
     */
    public setThickness(thickness: number) {
        if (thickness !== this.thickness){
            const oldThickness: number = this.thickness;
            this.thickness = thickness;
            this.firePropertyChange(/* name */"THICKNESS", oldThickness, thickness);
        }
    }

    /**
     * Returns the cap style of this polyline.
     * @return {Polyline.CapStyle}
     */
    public getCapStyle(): Polyline.CapStyle {
        return this.capStyle;
    }

    /**
     * Sets the cap style of this polyline.
     * Once this polyline is updated, listeners added to this polyline will receive a change notification.
     * @param {Polyline.CapStyle} capStyle
     */
    public setCapStyle(capStyle: Polyline.CapStyle) {
        if (capStyle !== this.capStyle){
            const oldStyle: Polyline.CapStyle = this.capStyle;
            this.capStyle = capStyle;
            if (capStyle == null) {
                // Java's this.capStyle.name() (defect 67)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Polyline$CapStyle.name()" because "this.capStyle" is null');
            }
            this.capStyleName = /* Enum.name */Polyline.CapStyle[this.capStyle];
            this.firePropertyChange(/* name */"CAP_STYLE", oldStyle, capStyle);
        }
    }

    /**
     * Returns the join style of this polyline.
     * @return {Polyline.JoinStyle}
     */
    public getJoinStyle(): Polyline.JoinStyle {
        return this.joinStyle;
    }

    /**
     * Sets the join style of this polyline.
     * Once this polyline is updated, listeners added to this polyline will receive a change notification.
     * @param {Polyline.JoinStyle} joinStyle
     */
    public setJoinStyle(joinStyle: Polyline.JoinStyle) {
        if (joinStyle !== this.joinStyle){
            const oldJoinStyle: Polyline.JoinStyle = this.joinStyle;
            this.joinStyle = joinStyle;
            if (joinStyle == null) {
                // Java's this.joinStyle.name() (defect 68)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Polyline$JoinStyle.name()" because "this.joinStyle" is null');
            }
            this.joinStyleName = /* Enum.name */Polyline.JoinStyle[this.joinStyle];
            this.polylinePathCache = null;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"JOIN_STYLE", oldJoinStyle, joinStyle);
        }
    }

    /**
     * Returns the dash style of this polyline. If <code>DashStyle.CUSTOMIZED</code> is returned,
     * the actual dash pattern will be returned by {@link #getDashPattern()}.
     * @return {Polyline.DashStyle}
     */
    public getDashStyle(): Polyline.DashStyle {
        return this.dashStyle;
    }

    /**
     * Sets the dash style of this polyline.
     * Once this polyline is updated, listeners added to this polyline will receive a change notification.
     * @param {Polyline.DashStyle} dashStyle
     */
    public setDashStyle(dashStyle: Polyline.DashStyle) {
        if (dashStyle !== this.dashStyle){
            const oldDashPattern: number[] = this.getDashPattern();
            const oldDashStyle: Polyline.DashStyle = this.dashStyle;
            this.dashStyle = dashStyle;
            if (dashStyle == null) {
                // Java's this.dashStyle.name() (defect 69)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Polyline$DashStyle.name()" because "this.dashStyle" is null');
            }
            this.dashStyleName = /* Enum.name */Polyline.DashStyle[this.dashStyle];
            if (dashStyle !== Polyline.DashStyle.CUSTOMIZED){
                this.dashPattern = null;
            }
            this.firePropertyChange(/* name */"DASH_PATTERN", oldDashPattern, this.getDashPattern());
            this.firePropertyChange(/* name */"DASH_STYLE", oldDashStyle, dashStyle);
        }
    }

    /**
     * Returns the dash pattern of this polyline in percentage of its thickness.
     * @return {float[]}
     */
    public getDashPattern(): number[] {
        let dashPattern: number[] = null;
        if (this.dashStyle !== Polyline.DashStyle.CUSTOMIZED){
            return Polyline.DashStyle["_$wrappers"][this.dashStyle].getDashPattern();
        } else if (this.dashPattern != null){
            dashPattern = /* clone */this.dashPattern.slice(0);
        }
        return dashPattern;
    }

    /**
     * Sets the dash pattern of this polyline in percentage of its thickness.
     * Once this polyline is updated, listeners added to this polyline will receive a change notification.
     * @param {float[]} dashPattern
     */
    public setDashPattern(dashPattern: number[]) {
        {
            let array = /* Enum.values */function() { let result: Polyline.DashStyle[] = []; for(let val in Polyline.DashStyle) { if (!isNaN(<any>val)) { result.push(parseInt(val,10)); } } return result; }();
            for(let index = 0; index < array.length; index++) {
                let dashStyle = array[index];
                {
                    if (this.dashStyle !== Polyline.DashStyle.CUSTOMIZED){
                        if (Arrays.equals(dashPattern, Polyline.DashStyle["_$wrappers"][dashStyle].getDashPattern())){
                            this.setDashStyle(dashStyle);
                            return;
                        }
                    }
                }
            }
        }
        if (!Arrays.equals(dashPattern, this.dashPattern)){
            const oldDashPattern: number[] = this.getDashPattern();
            this.dashPattern = /* clone */dashPattern.slice(0);
            this.firePropertyChange(/* name */"DASH_PATTERN", oldDashPattern, dashPattern);
            const oldDashStyle: Polyline.DashStyle = this.dashStyle;
            this.dashStyle = Polyline.DashStyle.CUSTOMIZED;
            this.dashStyleName = /* Enum.name */Polyline.DashStyle[this.dashStyle];
            this.firePropertyChange(/* name */"DASH_STYLE", oldDashStyle, Polyline.DashStyle.CUSTOMIZED);
        }
    }

    /**
     * Returns the offset from which the dash of this polyline should start.
     * @return {number} the offset in percentage of the dash pattern
     */
    public getDashOffset(): number {
        return this.dashOffset;
    }

    /**
     * Sets the offset from which the dash of this polyline should start.
     * Once this polyline is updated, listeners added to this polyline will receive a change notification.
     * @param {number} dashOffset the offset in percentage of the dash pattern
     */
    public setDashOffset(dashOffset: number) {
        if (dashOffset !== this.dashOffset){
            const oldDashOffset: number = this.dashOffset;
            this.dashOffset = dashOffset;
            this.firePropertyChange(/* name */"DASH_OFFSET", oldDashOffset, dashOffset);
        }
    }

    /**
     * Returns the arrow style at the start of this polyline.
     * @return {Polyline.ArrowStyle}
     */
    public getStartArrowStyle(): Polyline.ArrowStyle {
        return this.startArrowStyle;
    }

    /**
     * Sets the arrow style at the start of this polyline.
     * Once this polyline is updated, listeners added to this polyline will receive a change notification.
     * @param {Polyline.ArrowStyle} startArrowStyle
     */
    public setStartArrowStyle(startArrowStyle: Polyline.ArrowStyle) {
        if (startArrowStyle !== this.startArrowStyle){
            const oldStartArrowStyle: Polyline.ArrowStyle = this.startArrowStyle;
            this.startArrowStyle = startArrowStyle;
            if (startArrowStyle == null) {
                // Java's this.startArrowStyle.name() (defect 70)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Polyline$ArrowStyle.name()" because "this.startArrowStyle" is null');
            }
            this.startArrowStyleName = /* Enum.name */Polyline.ArrowStyle[this.startArrowStyle];
            this.firePropertyChange(/* name */"START_ARROW_STYLE", oldStartArrowStyle, startArrowStyle);
        }
    }

    /**
     * Returns the arrow style at the end of this polyline.
     * @return {Polyline.ArrowStyle}
     */
    public getEndArrowStyle(): Polyline.ArrowStyle {
        return this.endArrowStyle;
    }

    /**
     * Sets the arrow style at the end of this polyline.
     * Once this polyline is updated, listeners added to this polyline will receive a change notification.
     * @param {Polyline.ArrowStyle} endArrowStyle
     */
    public setEndArrowStyle(endArrowStyle: Polyline.ArrowStyle) {
        if (endArrowStyle !== this.endArrowStyle){
            const oldEndArrowStyle: Polyline.ArrowStyle = this.endArrowStyle;
            this.endArrowStyle = endArrowStyle;
            if (endArrowStyle == null) {
                // Java's this.endArrowStyle.name() (defect 71)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Polyline$ArrowStyle.name()" because "this.endArrowStyle" is null');
            }
            this.endArrowStyleName = /* Enum.name */Polyline.ArrowStyle[this.endArrowStyle];
            this.firePropertyChange(/* name */"END_ARROW_STYLE", oldEndArrowStyle, endArrowStyle);
        }
    }

    /**
     * Returns <code>true</code> if the first and last points of this polyline should be joined to form a polygon.
     * @return {boolean}
     */
    public isClosedPath(): boolean {
        return this.closedPath;
    }

    /**
     * Sets whether the first and last points of this polyline should be joined.
     * Once this polyline is updated, listeners added to this polyline will receive a change notification.
     * @param {boolean} closedPath
     */
    public setClosedPath(closedPath: boolean) {
        if (closedPath !== this.closedPath){
            this.closedPath = closedPath;
            this.firePropertyChange(/* name */"CLOSED_PATH", !closedPath, closedPath);
        }
    }

    /**
     * Returns the color of this polyline.
     * @return {number}
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Sets the color of this polyline. Once this polyline is updated,
     * listeners added to this polyline will receive a change notification.
     * @param {number} color
     */
    public setColor(color: number) {
        if (color !== this.color){
            const oldColor: number = this.color;
            this.color = color;
            this.firePropertyChange(/* name */"COLOR", oldColor, color);
        }
    }

    /**
     * Returns the elevation of this polyline
     * from the ground according to the elevation of its level.
     * @return {number}
     */
    public getGroundElevation(): number {
        const elevation: number = this.getElevation();
        if (this.level != null){
            return elevation + this.level.getElevation();
        } else {
            return elevation;
        }
    }

    /**
     * Returns the elevation of this polyline in 3D.
     * @return {number}
     */
    public getElevation(): number {
        return this.elevation != null ? this.elevation : 0;
    }

    /**
     * Sets the elevation of this polyline in 3D. Once this polyline is updated,
     * listeners added to this polyline will receive a change notification.
     * @param {number} elevation
     */
    public setElevation(elevation: number) {
        if (this.elevation != null && elevation !== this.elevation){
            const oldElevation: number = this.elevation;
            this.elevation = elevation;
            this.firePropertyChange(/* name */"ELEVATION", oldElevation, elevation);
        }
    }

    /**
     * Returns <code>true</code> if this polyline should be displayed in 3D.
     * @return {boolean}
     */
    public isVisibleIn3D(): boolean {
        return this.elevation != null;
    }

    /**
     * Sets whether this polyline should be displayed in 3D and fires a <code>PropertyChangeEvent</code>.
     * @param {boolean} visibleIn3D
     */
    public setVisibleIn3D(visibleIn3D: boolean) {
        if ((visibleIn3D) !== ((this.elevation != null))){
            this.elevation = visibleIn3D ? 0 : null;
            this.firePropertyChange(/* name */"VISIBLE_IN_3D", !visibleIn3D, visibleIn3D);
        }
    }

    /**
     * Returns the level which this polyline belongs to.
     * @return {Level}
     */
    public getLevel(): Level {
        return this.level;
    }

    /**
     * Sets the level of this polyline. Once this polyline is updated,
     * listeners added to this polyline will receive a change notification.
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
     * Returns <code>true</code> if this polyline is at the given <code>level</code>
     * or at a level with the same elevation and a smaller elevation index.
     * @param {Level} level
     * @return {boolean}
     */
    public isAtLevel(level: Level): boolean {
        return this.level === level || this.level != null && level != null && this.level.getElevation() === level.getElevation() && this.level.getElevationIndex() < level.getElevationIndex();
    }

    /**
     * Returns an approximate length of this polyline.
     * @return {number}
     */
    public getLength(): number {
        const firstPoint: number[] = [0, 0];
        const previousPoint: number[] = [0, 0];
        const point: number[] = [0, 0];
        let length: number = 0;
        for(const it: java.awt.geom.PathIterator = this.getPolylinePath().getPathIterator(null, 0.1); !it.isDone(); it.next()) {{
            switch((it.currentSegment(point))) {
            case java.awt.geom.PathIterator.SEG_CLOSE:
                length += java.awt.geom.Point2D.distance(firstPoint[0], firstPoint[1], previousPoint[0], previousPoint[1]);
                break;
            case java.awt.geom.PathIterator.SEG_MOVETO:
                /* arraycopy */((srcPts, srcOff, dstPts, dstOff, size) => { if(srcPts !== dstPts || dstOff >= srcOff + size) { while (--size >= 0) dstPts[dstOff++] = srcPts[srcOff++];} else { let tmp = srcPts.slice(srcOff, srcOff + size); for (let i = 0; i < size; i++) dstPts[dstOff++] = tmp[i]; }})(point, 0, firstPoint, 0, 2);
                /* arraycopy */((srcPts, srcOff, dstPts, dstOff, size) => { if(srcPts !== dstPts || dstOff >= srcOff + size) { while (--size >= 0) dstPts[dstOff++] = srcPts[srcOff++];} else { let tmp = srcPts.slice(srcOff, srcOff + size); for (let i = 0; i < size; i++) dstPts[dstOff++] = tmp[i]; }})(point, 0, previousPoint, 0, 2);
                break;
            case java.awt.geom.PathIterator.SEG_LINETO:
                length += java.awt.geom.Point2D.distance(previousPoint[0], previousPoint[1], point[0], point[1]);
                /* arraycopy */((srcPts, srcOff, dstPts, dstOff, size) => { if(srcPts !== dstPts || dstOff >= srcOff + size) { while (--size >= 0) dstPts[dstOff++] = srcPts[srcOff++];} else { let tmp = srcPts.slice(srcOff, srcOff + size); for (let i = 0; i < size; i++) dstPts[dstOff++] = tmp[i]; }})(point, 0, previousPoint, 0, 2);
                break;
            }
        };}
        return length;
    }

    /**
     * Returns <code>true</code> if this polyline intersects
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
        return this.getShape().intersects(rectangle);
    }

    /**
     * Returns <code>true</code> if this polyline contains
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        return this.containsShapeAtWithMargin(this.getShape(), x, y, margin);
    }

    /**
     * Returns the index of the point of this polyline equal to
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>.
     * @return {number} the index of the first found point or -1.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     */
    public getPointIndexAt(x: number, y: number, margin: number): number {
        for(let i: number = 0; i < this.points.length; i++) {{
            if (Math.abs(x - this.points[i][0]) <= margin && Math.abs(y - this.points[i][1]) <= margin){
                return i;
            }
        };}
        return -1;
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
     * Returns the path matching this polyline.
     * @return {Object}
     * @private
     */
    getPolylinePath(): java.awt.Shape {
        if (this.polylinePathCache == null){
            const polylinePath: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
            if (this.joinStyle === Polyline.JoinStyle.CURVED){
                for(let i: number = 0, n: number = this.closedPath ? this.points.length : this.points.length - 1; i < n; i++) {{
                    const curve2D: java.awt.geom.CubicCurve2D.Float = new java.awt.geom.CubicCurve2D.Float();
                    const previousPoint: number[] = this.points[i === 0 ? this.points.length - 1 : i - 1];
                    const point: number[] = this.points[i];
                    const nextPoint: number[] = this.points[i === this.points.length - 1 ? 0 : i + 1];
                    const vectorToBisectorPoint: number[] = [nextPoint[0] - previousPoint[0], nextPoint[1] - previousPoint[1]];
                    const nextNextPoint: number[] = this.points[(i + 2) % this.points.length];
                    const vectorToBisectorNextPoint: number[] = [point[0] - nextNextPoint[0], point[1] - nextNextPoint[1]];
                    curve2D.setCurve(point[0], point[1], point[0] + (i !== 0 || this.closedPath ? vectorToBisectorPoint[0] / 3.625 : 0), point[1] + (i !== 0 || this.closedPath ? vectorToBisectorPoint[1] / 3.625 : 0), nextPoint[0] + (i !== this.points.length - 2 || this.closedPath ? vectorToBisectorNextPoint[0] / 3.625 : 0), nextPoint[1] + (i !== this.points.length - 2 || this.closedPath ? vectorToBisectorNextPoint[1] / 3.625 : 0), nextPoint[0], nextPoint[1]);
                    polylinePath.append(curve2D, true);
                };}
            } else {
                // Java's this.points [0] throws an ArrayIndexOutOfBoundsException without points (defect 72)
                const firstPoint: number[] = this.points[Objects.checkArrayIndex(0, this.points.length)];
                polylinePath.moveTo(firstPoint[0], firstPoint[1]);
                for(let i: number = 1; i < this.points.length; i++) {{
                    polylinePath.lineTo(this.points[i][0], this.points[i][1]);
                };}
                if (this.closedPath){
                    polylinePath.closePath();
                }
            }
            this.polylinePathCache = polylinePath;
        }
        return this.polylinePathCache;
    }

    /**
     * Returns the shape matching this polyline.
     * @return {Object}
     * @private
     */
    getShape(): java.awt.Shape {
        if (this.shapeCache == null){
            this.shapeCache = new java['awt']['BasicStroke'](this.thickness).createStrokedShape(this.getPolylinePath());
        }
        return this.shapeCache;
    }

    /**
     * Moves this polyline of (<code>dx</code>, <code>dy</code>) units.
     * @param {number} dx
     * @param {number} dy
     */
    public move(dx: number, dy: number) {
        if (dx !== 0 || dy !== 0){
            const points: number[][] = this.getPoints();
            for(let i: number = 0; i < points.length; i++) {{
                points[i][0] += dx;
                points[i][1] += dy;
            };}
            this.updatePoints(points);
        }
    }

    /**
     * Returns a clone of this polyline.
     * @return {Polyline}
     */
    public clone(): Polyline {
        const clone: Polyline = <Polyline>/* clone *//* clone */((o: any) => { if (super.clone != undefined) { return super.clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(this);
        clone.level = null;
        return clone;
    }
}
Polyline["__class"] = "com.eteks.sweethome3d.model.Polyline";
Polyline["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable","com.eteks.sweethome3d.model.Elevatable"];



namespace Polyline {

    export enum CapStyle {
        BUTT, SQUARE, ROUND
    }

    export enum JoinStyle {
        BEVEL, MITER, ROUND, CURVED
    }

    export enum ArrowStyle {
        NONE, DELTA, OPEN, DISC
    }

    export enum DashStyle {
        SOLID, DOT, DASH, DASH_DOT, DASH_DOT_DOT, CUSTOMIZED
    }

    /** @ignore */
    export class DashStyle_$WRAPPER {
        constructor(protected _$ordinal: number, protected _$name: string) {
        }

        /**
         * Returns an array describing the length of dashes and spaces between them
         * for a 1 cm thick polyline.
         * @return {float[]}
         */
        public getDashPattern(): number[] {
            switch((this._$ordinal)) {
            case Polyline.DashStyle.SOLID:
                return [1.0, 0.0];
            case Polyline.DashStyle.DOT:
                return [1.0, 1.0];
            case Polyline.DashStyle.DASH:
                return [4.0, 2.0];
            case Polyline.DashStyle.DASH_DOT:
                return [8.0, 2.0, 2.0, 2.0];
            case Polyline.DashStyle.DASH_DOT_DOT:
                return [8.0, 2.0, 2.0, 2.0, 2.0, 2.0];
            default:
                return null;
            }
        }
        public name(): string { return this._$name; }
        public ordinal(): number { return this._$ordinal; }
        public compareTo(other: any): number { return this._$ordinal - (typeof other === 'number' ? other : other._$ordinal); }
    }
    DashStyle["__class"] = "com.eteks.sweethome3d.model.Polyline.DashStyle";
    DashStyle["_$wrappers"] = {0: new DashStyle_$WRAPPER(0, "SOLID"), 1: new DashStyle_$WRAPPER(1, "DOT"), 2: new DashStyle_$WRAPPER(2, "DASH"), 3: new DashStyle_$WRAPPER(3, "DASH_DOT"), 4: new DashStyle_$WRAPPER(4, "DASH_DOT_DOT"), 5: new DashStyle_$WRAPPER(5, "CUSTOMIZED")};

}
Polyline['__transients'] = ['capStyle', 'joinStyle', 'dashStyle', 'startArrowStyle', 'endArrowStyle', 'polylinePathCache', 'shapeCache', 'propertyChangeSupport'];

