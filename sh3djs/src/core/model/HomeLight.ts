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
 * A light in {@linkplain Home home}.
 * @class
 * @extends HomePieceOfFurniture
 * @author Emmanuel Puybaret
 */
class HomeLight extends HomePieceOfFurniture implements Light {
    /*private*/ lightSources: LightSource[];

    /*private*/ lightSourceMaterialNames: string[];

    /*private*/ power: number;

    /**
     * Creates a home light from an existing one. No additional properties will be copied.
     * @java HomeLight(com.eteks.sweethome3d.model.Light)
     */
    public constructor(light: Light);
    /**
     * Creates a home light from an existing one, with the additional properties named in <code>copiedProperties</code>, or all of
     * them if it is <code>null</code>.
     * @java HomeLight(com.eteks.sweethome3d.model.Light,java.lang.String[])
     */
    public constructor(light: Light, copiedProperties: string[] | null);
    /**
     * Creates a home light of the given <code>id</code> from an existing one. No additional properties will be copied.
     * @java HomeLight(java.lang.String,com.eteks.sweethome3d.model.Light)
     */
    public constructor(id: string | null, light: Light);
    /**
     * Creates a home light of the given <code>id</code> from an existing one, with the additional properties named in
     * <code>copiedProperties</code>, or all of them if it is <code>null</code>.
     * @java HomeLight(java.lang.String,com.eteks.sweethome3d.model.Light,java.lang.String[])
     */
    public constructor(id: string | null, light: Light, copiedProperties: string[] | null);
    public constructor(id?: any, light?: any, copiedProperties?: any) {
        // super(...) in each branch (docs/AUDIT.md, form 2): every Java chain ends in the 3-argument constructor (HL:85-90). The
        // parameters are named after it; each other branch moves its arguments to their places, with its chain's defaults.
        if (arguments.length === 1) {
            // (light), HL:49-51: this(light, EMPTY_PROPERTY_ARRAY), then HL:61-63: this(createId("light"), ...)
            [light, copiedProperties] = [id, HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY];
            super(HomeObject.createId("light"), light, copiedProperties);
        } else if (arguments.length === 2 && (light instanceof Array || light === null)) {
            // (light, copiedProperties), HL:61-63: this(createId("light"), light, copiedProperties)
            [light, copiedProperties] = [id, light];
            super(HomeObject.createId("light"), light, copiedProperties);
        } else if (arguments.length === 2) {
            // (id, light), HL:72-74: this(id, light, EMPTY_PROPERTY_ARRAY)
            copiedProperties = HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY;
            super(id, light, copiedProperties);
        } else {
            // (id, light, copiedProperties), HL:85-86
            super(id, light, copiedProperties);
        }
        this.lightSources = light.getLightSources();
        this.lightSourceMaterialNames = light.getLightSourceMaterialNames();
        this.power = 0.5;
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
        if (!Arrays.equals(lightSources, this.lightSources)){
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
        if (!Arrays.equals(lightSourceMaterialNames, this.lightSourceMaterialNames)){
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
        return <HomeLight>super.clone();
    }
}
HomeLight["__class"] = "com.eteks.sweethome3d.model.HomeLight";
HomeLight["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable","com.eteks.sweethome3d.model.PieceOfFurniture","com.eteks.sweethome3d.model.Elevatable","com.eteks.sweethome3d.model.Light"];

HomeLight['__transients'] = ['shapeCache', 'propertyChangeSupport'];

