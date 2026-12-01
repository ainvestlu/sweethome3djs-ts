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
 * @author Emmanuel Puybaret
 */
class HomeLight extends HomePieceOfFurniture implements Light {
    public static readonly __class: string = "com.eteks.sweethome3d.model.HomeLight";

    /** The Java interfaces, read by JSweet-style interface tests (set below the class, where the signature audit reads it). */
    public static __interfaces: string[];

    /** The fields the page's recorder does not send (Java's transient ones and the cache). */
    public static readonly __transients: string[] = ['shapeCache', 'propertyChangeSupport'];

    // The fields, in the order the constructor sets them (the keys the page's recorder sends, tests/unit/core/recorder-keys.test.mjs)
    private lightSources: LightSource[];

    private lightSourceMaterialNames: Array<string | null>;

    private power: number;

    /**
     * Creates a home light from an existing one. No additional properties will be copied.
     * @java HomeLight(com.eteks.sweethome3d.model.Light)
     */
    public constructor(...args: HomeLight.LightArguments);
    /**
     * Creates a home light from an existing one, with the additional properties named in <code>copiedProperties</code>, or all of
     * them if it is <code>null</code>.
     * @java HomeLight(com.eteks.sweethome3d.model.Light,java.lang.String[])
     */
    public constructor(...args: HomeLight.LightPropertiesArguments);
    /**
     * Creates a home light of the given <code>id</code> from an existing one. No additional properties will be copied.
     * @java HomeLight(java.lang.String,com.eteks.sweethome3d.model.Light)
     */
    public constructor(...args: HomeLight.IdArguments);
    /**
     * Creates a home light of the given <code>id</code> from an existing one, with the additional properties named in
     * <code>copiedProperties</code>, or all of them if it is <code>null</code>.
     * @java HomeLight(java.lang.String,com.eteks.sweethome3d.model.Light,java.lang.String[])
     */
    public constructor(...args: HomeLight.IdPropertiesArguments);
    public constructor(...args: HomeLight.Arguments) {
        // super(...) in each branch (docs/AUDIT.md, form 2): every Java chain ends in the 3-argument constructor (HL:85-90), which
        // calls HomePieceOfFurniture's (HPF:409). Each branch takes the light and the names to copy from its shape, with its chain's
        // defaults; TypeScript narrows the union of the shapes by the number of arguments and the type guard (docs/AUDIT.md, "A rest
        // parameter and its type guards").
        let light: Light;
        if (args.length === 1) {
            // (light), HL:49-51: this(light, EMPTY_PROPERTY_ARRAY), then HL:61-63: this(createId("light"), ...)
            light = args[0];
            super(HomeObject.createId("light"), light, HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY);
        } else if (args.length === 2 && HomeLight.isLightPropertiesArguments(args)) {
            // (light, copiedProperties), HL:61-63: this(createId("light"), light, copiedProperties)
            light = args[0];
            super(HomeObject.createId("light"), light, args[1]);
        } else if (args.length === 2) {
            // (id, light), HL:72-74: this(id, light, EMPTY_PROPERTY_ARRAY)
            light = args[1];
            super(args[0], light, HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY);
        } else {
            // (id, light, copiedProperties), HL:85-90
            light = args[1];
            super(args[0], light, args[2]);
        }
        this.lightSources = light.getLightSources();
        this.lightSourceMaterialNames = light.getLightSourceMaterialNames();
        this.power = 0.5;
    }

    /**
     * Returns <code>true</code> for the arguments of the (light, copiedProperties) shape: an array or null second, where the (id,
     * light) shape has a light (HL:61-63, HL:72-74).
     */
    private static isLightPropertiesArguments(args: HomeLight.LightPropertiesArguments | HomeLight.IdArguments):
            args is HomeLight.LightPropertiesArguments {
        return args[1] instanceof Array || args[1] === null;
    }

    /**
     * Returns the sources managed by this light. Each light source point
     * is a percentage of the width, the depth and the height of this light.
     * with the abscissa origin at the left side of the piece,
     * the ordinate origin at the front side of the piece
     * and the elevation origin at the bottom side of the piece.
     * @return a copy of light sources array.
     */
    public getLightSources(): LightSource[] {
        if (this.lightSources.length === 0) {
            return this.lightSources;
        } else {
            return this.lightSources.slice(0);
        }
    }

    /**
     * Sets the sources managed by this light. Once this light is updated,
     * listeners added to this light will receive a change notification.
     * @param lightSources sources of the light
     */
    public setLightSources(lightSources: LightSource[]): void {
        if (!Arrays.equals(lightSources, this.lightSources)) {
            const oldLightSources = this.lightSources.length === 0 ? this.lightSources : this.lightSources.slice(0);
            this.lightSources = lightSources.length === 0 ? lightSources : lightSources.slice(0);
            this.firePropertyChange("LIGHT_SOURCES", oldLightSources, lightSources);
        }
    }

    /**
     * Returns the material names of the light sources in the 3D model managed by this light.
     * @return a copy of light source material names array.
     */
    public getLightSourceMaterialNames(): Array<string | null> {
        if (this.lightSourceMaterialNames.length === 0) {
            return this.lightSourceMaterialNames;
        } else {
            return this.lightSourceMaterialNames.slice(0);
        }
    }

    /**
     * Sets the material names of the light sources in the 3D model managed by this light.
     * Once this light is updated, listeners added to this light will receive a change notification.
     * @param lightSourceMaterialNames material names of the light sources
     */
    public setLightSourceMaterialNames(lightSourceMaterialNames: Array<string | null>): void {
        if (!Arrays.equals(lightSourceMaterialNames, this.lightSourceMaterialNames)) {
            const oldLightSourceMaterialNames = this.lightSourceMaterialNames.length === 0
                ? this.lightSourceMaterialNames
                : this.lightSourceMaterialNames.slice(0);
            this.lightSourceMaterialNames = lightSourceMaterialNames.length === 0
                ? lightSourceMaterialNames
                : lightSourceMaterialNames.slice(0);
            this.firePropertyChange("LIGHT_SOURCE_MATERIAL_NAMES", oldLightSourceMaterialNames, lightSourceMaterialNames);
        }
    }

    /**
     * Returns the power of this light.
     */
    public getPower(): number {
        return this.power;
    }

    /**
     * Sets the power of this light. Once this light is updated,
     * listeners added to this light will receive a change notification.
     * @param power power of the light
     */
    public setPower(power: number): void {
        power = Math.fround(power); // Java's float parameter (defect 290)
        if (power !== this.power) {
            const oldPower = this.power;
            this.power = power;
            this.firePropertyChange("POWER", oldPower, power);
        }
    }

    /**
     * Returns a clone of this light.
     */
    public clone(): HomeLight {
        return super.clone() as HomeLight;
    }
}
HomeLight["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable", "com.eteks.sweethome3d.model.PieceOfFurniture",
    "com.eteks.sweethome3d.model.Elevatable", "com.eteks.sweethome3d.model.Light"];

namespace HomeLight {
    // The arguments of each Java constructor, in the order of the overload signatures (each tuple is the parameter list of its
    // overload): the implementation takes their union, and TypeScript narrows it by their number and the type guard

    /** HL:49-51. */
    export type LightArguments = [light: Light];

    /** HL:61-63. */
    export type LightPropertiesArguments = [light: Light, copiedProperties: string[] | null];

    /** HL:72-74. */
    export type IdArguments = [id: string | null, light: Light];

    /** HL:85-90, the shape every other one ends in. */
    export type IdPropertiesArguments = [id: string | null, light: Light, copiedProperties: string[] | null];

    /** The arguments of any of the constructors. */
    export type Arguments = LightArguments | LightPropertiesArguments | IdArguments | IdPropertiesArguments;
}

