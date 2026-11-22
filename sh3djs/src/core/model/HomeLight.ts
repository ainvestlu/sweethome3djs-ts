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
 * Creates a home light from an existing one.
 * No additional properties will be copied.
 * @param {string} id    the ID of the light
 * @param {Object} light the light from which data are copied
 * @param {java.lang.String[]} copiedProperties the names of the additional properties which should be copied from the existing piece
 * or <code>null</code> if all properties should be copied.
 * @class
 * @extends HomePieceOfFurniture
 * @author Emmanuel Puybaret
 */
class HomeLight extends HomePieceOfFurniture implements Light {
    /*private*/ lightSources: LightSource[];

    /*private*/ lightSourceMaterialNames: string[];

    /*private*/ power: number;

    public constructor(id?: any, light?: any, copiedProperties?: any) {
        if (((typeof id === 'string') || id === null) && ((light != null && (light.constructor != null && light.constructor["__interfaces"] != null && light.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Light") >= 0)) || light === null) && ((copiedProperties != null && copiedProperties instanceof <any>Array && (copiedProperties.length == 0 || copiedProperties[0] == null ||(typeof copiedProperties[0] === 'string'))) || copiedProperties === null)) {
            let __args = arguments;
            super(id, light, copiedProperties);
            if (this.lightSources === undefined) { this.lightSources = null; } 
            if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
            if (this.power === undefined) { this.power = 0; } 
            this.lightSources = light.getLightSources();
            this.lightSourceMaterialNames = light.getLightSourceMaterialNames();
            this.power = 0.5;
        } else if (((id != null && (id.constructor != null && id.constructor["__interfaces"] != null && id.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Light") >= 0)) || id === null) && ((light != null && light instanceof <any>Array && (light.length == 0 || light[0] == null ||(typeof light[0] === 'string'))) || light === null) && copiedProperties === undefined) {
            let __args = arguments;
            let light: any = __args[0];
            let copiedProperties: any = __args[1];
            {
                let __args = arguments;
                let id: any = HomeObject.createId("light");
                super(id, light, copiedProperties);
                if (this.lightSources === undefined) { this.lightSources = null; } 
                if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
                if (this.power === undefined) { this.power = 0; } 
                this.lightSources = light.getLightSources();
                this.lightSourceMaterialNames = light.getLightSourceMaterialNames();
                this.power = 0.5;
            }
            if (this.lightSources === undefined) { this.lightSources = null; } 
            if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
            if (this.power === undefined) { this.power = 0; } 
        } else if (((typeof id === 'string') || id === null) && ((light != null && (light.constructor != null && light.constructor["__interfaces"] != null && light.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Light") >= 0)) || light === null) && copiedProperties === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let copiedProperties: any = HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY_$LI$();
                super(id, light, copiedProperties);
                if (this.lightSources === undefined) { this.lightSources = null; } 
                if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
                if (this.power === undefined) { this.power = 0; } 
                this.lightSources = light.getLightSources();
                this.lightSourceMaterialNames = light.getLightSourceMaterialNames();
                this.power = 0.5;
            }
            if (this.lightSources === undefined) { this.lightSources = null; } 
            if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
            if (this.power === undefined) { this.power = 0; } 
        } else if (((id != null && (id.constructor != null && id.constructor["__interfaces"] != null && id.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Light") >= 0)) || id === null) && light === undefined && copiedProperties === undefined) {
            let __args = arguments;
            let light: any = __args[0];
            {
                let __args = arguments;
                let copiedProperties: any = HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY_$LI$();
                {
                    let __args = arguments;
                    let id: any = HomeObject.createId("light");
                    super(id, light, copiedProperties);
                    if (this.lightSources === undefined) { this.lightSources = null; } 
                    if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
                    if (this.power === undefined) { this.power = 0; } 
                    this.lightSources = light.getLightSources();
                    this.lightSourceMaterialNames = light.getLightSourceMaterialNames();
                    this.power = 0.5;
                }
                if (this.lightSources === undefined) { this.lightSources = null; } 
                if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
                if (this.power === undefined) { this.power = 0; } 
            }
            if (this.lightSources === undefined) { this.lightSources = null; } 
            if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
            if (this.power === undefined) { this.power = 0; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the sources managed by this light. Each light source point
     * is a percentage of the width, the depth and the height of this light.
     * with the abscissa origin at the left side of the piece,
     * the ordinate origin at the front side of the piece
     * and the elevation origin at the bottom side of the piece.
     * @return {com.eteks.sweethome3d.model.LightSource[]} a copy of light sources array.
     */
    public getLightSources(): LightSource[] {
        if (this.lightSources.length === 0){
            return this.lightSources;
        } else {
            return /* clone */this.lightSources.slice(0);
        }
    }

    /**
     * Sets the sources managed by this light. Once this light is updated,
     * listeners added to this light will receive a change notification.
     * @param {com.eteks.sweethome3d.model.LightSource[]} lightSources sources of the light
     */
    public setLightSources(lightSources: LightSource[]) {
        if (!/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(<any>a1[i] != <any>a2[i]) return false; } return true; })(lightSources, this.lightSources)){
            const oldLightSources: LightSource[] = this.lightSources.length === 0 ? this.lightSources : /* clone */this.lightSources.slice(0);
            this.lightSources = lightSources.length === 0 ? lightSources : /* clone */lightSources.slice(0);
            this.firePropertyChange(/* name */"LIGHT_SOURCES", oldLightSources, lightSources);
        }
    }

    /**
     * Returns the material names of the light sources in the 3D model managed by this light.
     * @return {java.lang.String[]} a copy of light source material names array.
     */
    public getLightSourceMaterialNames(): string[] {
        if (this.lightSourceMaterialNames.length === 0){
            return this.lightSourceMaterialNames;
        } else {
            return /* clone */this.lightSourceMaterialNames.slice(0);
        }
    }

    /**
     * Sets the material names of the light sources in the 3D model managed by this light.
     * Once this light is updated, listeners added to this light will receive a change notification.
     * @param {java.lang.String[]} lightSourceMaterialNames material names of the light sources
     */
    public setLightSourceMaterialNames(lightSourceMaterialNames: string[]) {
        if (!/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(<any>a1[i] != <any>a2[i]) return false; } return true; })(lightSourceMaterialNames, this.lightSourceMaterialNames)){
            const oldLightSourceMaterialNames: string[] = this.lightSourceMaterialNames.length === 0 ? this.lightSourceMaterialNames : /* clone */this.lightSourceMaterialNames.slice(0);
            this.lightSourceMaterialNames = lightSourceMaterialNames.length === 0 ? lightSourceMaterialNames : /* clone */lightSourceMaterialNames.slice(0);
            this.firePropertyChange(/* name */"LIGHT_SOURCE_MATERIAL_NAMES", oldLightSourceMaterialNames, lightSourceMaterialNames);
        }
    }

    /**
     * Returns the power of this light.
     * @return {number}
     */
    public getPower(): number {
        return this.power;
    }

    /**
     * Sets the power of this light. Once this light is updated,
     * listeners added to this light will receive a change notification.
     * @param {number} power power of the light
     */
    public setPower(power: number) {
        if (power !== this.power){
            const oldPower: number = this.power;
            this.power = power;
            this.firePropertyChange(/* name */"POWER", oldPower, power);
        }
    }

    /**
     * Returns a clone of this light.
     * @return {HomeLight}
     */
    public clone(): HomeLight {
        return <HomeLight>/* clone *//* clone */((o: any) => { if (super.clone != undefined) { return super.clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(this);
    }
}
HomeLight["__class"] = "com.eteks.sweethome3d.model.HomeLight";
HomeLight["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable","com.eteks.sweethome3d.model.PieceOfFurniture","com.eteks.sweethome3d.model.Elevatable","com.eteks.sweethome3d.model.Light"];

HomeLight['__transients'] = ['shapeCache', 'propertyChangeSupport'];

