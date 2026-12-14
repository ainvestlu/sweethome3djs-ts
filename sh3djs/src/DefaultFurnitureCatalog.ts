/*
 * Converted from Sweet Home 3D JS 7.5.2's DefaultFurnitureCatalog.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * Default furniture catalog read through resources referenced by <code>preferences</code> or
 * from <code>furnitureCatalogUrls</code> if created with two parameters.
 * Adapted from DefaultFurnitureCatalog.java
 * @author Emmanuel Puybaret
 */
class DefaultFurnitureCatalog extends FurnitureCatalog {
    /** The additional properties of each bundle read (Java's weak map), by piece index and key. */
    private static readonly furnitureAdditionalProperties = new WeakMap<ResourceBundleTools.Bundles, Map<number, Map<string, ObjectProperty>>>();

    /** The separator of the values of a key: spaces. */
    private static readonly SPACES = / +/g;

    /** The separator of tags: a comma with the spaces around it, Java's <code>\s</code> being the ASCII ones. */
    private static readonly TAG_SEPARATOR = /[ \t\n\x0B\f\r]*,[ \t\n\x0B\f\r]*/g;

    /**
     * Creates a default furniture catalog read through the resources referenced by <code>preferences</code>.
     */
    public constructor(preferences: UserPreferences);
    /**
     * Creates a default furniture catalog read from the resources in <code>furnitureCatalogUrls</code>, the URLs of their JSON files.
     * Model and icon URLs will be built from <code>furnitureResourcesUrlBase</code>.
     */
    public constructor(furnitureCatalogUrls: string[] | null, furnitureResourcesUrlBase: string | null);
    public constructor(preferencesOrUrls: UserPreferences | string[] | null, furnitureResourcesUrlBase: string | null = null) {
        super();
        const identifiedFurniture: string[] = [];
        if (DefaultFurnitureCatalog.isUrls(preferencesOrUrls)) {
            // Two parameters: furnitureCatalogUrls, furnitureResourcesUrlBase
            const furnitureCatalogUrls = preferencesOrUrls ?? [];
            for (let i = 0; i < furnitureCatalogUrls.length; i++) {
                const catalogUrl = furnitureCatalogUrls[i];
                const resourceBundles = CoreTools.loadResourceBundles(
                    catalogUrl.substring(0, catalogUrl.lastIndexOf(".json")), Locales.getDefault());
                this.readFurniture(resourceBundles, furnitureResourcesUrlBase, identifiedFurniture);
            }
        } else {
            // One parameter: preferences
            this.readFurniture(preferencesOrUrls.getResourceBundles("DefaultFurnitureCatalog"), null, identifiedFurniture);
        }
    }

    /**
     * Returns <code>true</code> if the first argument of the constructor is the list of catalogue URLs (or none), not the preferences.
     */
    private static isUrls(preferencesOrUrls: UserPreferences | string[] | null): preferencesOrUrls is string[] | null {
        return preferencesOrUrls == null || Array.isArray(preferencesOrUrls);
    }

    /**
     * Returns the furniture libraries at initialization: none, the page loads no plug-in library.
     */
    public getLibraries(): Library[] {
        return [];
    }

    /**
     * Reads each piece of furniture described in <code>resource</code> bundle.
     * Resources described in piece properties will be loaded relative to <code>furnitureResourcesUrlBase</code>
     * if it isn't <code>null</code>.
     */
    private readFurniture(resource: ResourceBundleTools.Bundles, furnitureResourcesUrlBase: string | null, identifiedFurniture: string[]): void {
        let index = 0;
        while (true) {
            // Ignore furniture with a key ignored# set at true
            const ignored = ResourceBundleTools.getOptionalString(resource, ResourceBundleTools.getKey("ignored", ++index));
            if (ignored == null || !ResourceBundleTools.parseBoolean(ignored)) {
                const piece = ignored == null ? this.readPieceOfFurniture(resource, index, furnitureResourcesUrlBase) : null;
                if (piece == null) {
                    // Read furniture until no data is found at current index
                    break;
                } else {
                    const id = piece.getId();
                    if (id != null) {
                        // Take into account only furniture that have an ID
                        if (identifiedFurniture.indexOf(id) !== -1) {
                            continue;
                        }
                        identifiedFurniture.push(id);
                    }
                    this.add(this.readFurnitureCategory(resource, index), piece);
                }
            } else {
                // Read model contents to store its digests if they exist
                const PropertyKey = DefaultFurnitureCatalog.PropertyKey;
                this.getContent(resource, ResourceBundleTools.getKey(PropertyKey.ICON, index),
                    ResourceBundleTools.getKey(PropertyKey.ICON_DIGEST, index), furnitureResourcesUrlBase, true);
                this.getContent(resource, ResourceBundleTools.getKey(PropertyKey.PLAN_ICON, index),
                    ResourceBundleTools.getKey(PropertyKey.PLAN_ICON_DIGEST, index), furnitureResourcesUrlBase, true);
                this.getContent(resource, ResourceBundleTools.getKey(PropertyKey.MODEL, index),
                    ResourceBundleTools.getKey(PropertyKey.MODEL_DIGEST, index), furnitureResourcesUrlBase, true);
            }
        }
    }

    /**
     * Returns the properties of the piece at the given <code>index</code>
     * different from default properties.
     */
    protected getAdditionalProperties(resource: ResourceBundleTools.Bundles, index: number): { [name: string]: string } {
        // Get all property keys of furniture different from default properties
        const additionalProperties = DefaultFurnitureCatalog.newMap<string>();
        const catalogAdditionalProperties = this.getCatalogAdditionalProperties(resource).get(index);
        if (catalogAdditionalProperties != null) {
            catalogAdditionalProperties.forEach((property: ObjectProperty, key: string): void => {
                if (property.getType() !== ObjectProperty.Type.CONTENT) {
                    additionalProperties[property.getName() as string] = CoreTools.getStringFromKey(resource, key);
                }
            });
        }
        return additionalProperties;
    }

    /**
     * Returns the contents of the piece at the given <code>index</code>
     * different from default properties.
     */
    protected getAdditionalContents(resource: ResourceBundleTools.Bundles, index: number,
                                    furnitureResourcesUrlBase: string | null): { [name: string]: Content } {
        // Get all property keys of furniture different from default properties
        const additionalContents = DefaultFurnitureCatalog.newMap<Content>();
        const catalogAdditionalProperties = this.getCatalogAdditionalProperties(resource).get(index);
        if (catalogAdditionalProperties != null) {
            catalogAdditionalProperties.forEach((property: ObjectProperty, key: string): void => {
                if (property.getType() === ObjectProperty.Type.CONTENT) {
                    additionalContents[property.getName() as string] = this.getContent(resource, key, null, furnitureResourcesUrlBase, false);
                }
            });
        }
        return additionalContents;
    }

    /**
     * Returns an object with no prototype, a map whose keys may be any text, <code>__proto__</code> included.
     */
    private static newMap<T>(): { [name: string]: T } {
        return Object.create(null) as { [name: string]: T };
    }

    /**
     * Returns the additional properties defined in resource bundle.
     */
    private getCatalogAdditionalProperties(resource: ResourceBundleTools.Bundles): Map<number, Map<string, ObjectProperty>> {
        let catalogAdditionalProperties = DefaultFurnitureCatalog.furnitureAdditionalProperties.get(resource);
        if (catalogAdditionalProperties == null) {
            catalogAdditionalProperties = new Map<number, Map<string, ObjectProperty>>();
            DefaultFurnitureCatalog.furnitureAdditionalProperties.set(resource, catalogAdditionalProperties);
            const keys = CoreTools.getKeys(resource);
            for (let i = 0; i < keys.length; i++) {
                const key = keys[i];
                const sharpIndex = key.lastIndexOf("#");
                if (sharpIndex !== -1 && sharpIndex + 1 < key.length) {
                    const colonIndex = key.indexOf(":", sharpIndex + 1);
                    let pieceIndex: number;
                    try {
                        pieceIndex = Ints.parseInt(Strings.trim(key.substring(sharpIndex + 1, colonIndex !== -1 ? colonIndex : key.length)));
                    } catch (ex) {
                        if (ex instanceof NumberFormatError) {
                            // Not a key that matches a piece of furniture
                            continue;
                        }
                        throw ex;
                    }
                    const propertyName = key.substring(0, sharpIndex);
                    if (!this.isDefaultProperty(propertyName)) {
                        let additionalKeys = catalogAdditionalProperties.get(pieceIndex);
                        if (additionalKeys == null) {
                            additionalKeys = new Map<string, ObjectProperty>();
                            catalogAdditionalProperties.set(pieceIndex, additionalKeys);
                        }
                        let type: ObjectProperty.Type | null = null;
                        if (colonIndex > 0) {
                            try {
                                // ObjectProperty.Type.valueOf: the name of a constant only (docs/FORK.md, defect 57)
                                type = Enums.valueOf(ObjectProperty.Type, "com.eteks.sweethome3d.model.ObjectProperty.Type", key.substring(colonIndex + 1));
                            } catch (ex) {
                                if (!(ex instanceof IllegalArgumentError)) {
                                    throw ex;
                                }
                                // Ignore type
                            }
                        }
                        additionalKeys.set(key, new ObjectProperty(propertyName, type));
                    }
                }
            }
        }
        return catalogAdditionalProperties;
    }

    /**
     * Returns <code>true</code> if the given parameter is the prefix of a default property
     * used as an attribute of a piece of furniture.
     */
    protected isDefaultProperty(keyPrefix: string): boolean {
        if (keyPrefix === "ignored") {
            return true;
        }
        const keys = Object.keys(DefaultFurnitureCatalog.PropertyKey) as (keyof typeof DefaultFurnitureCatalog.PropertyKey)[];
        return keys.some((key: keyof typeof DefaultFurnitureCatalog.PropertyKey): boolean => DefaultFurnitureCatalog.PropertyKey[key] === keyPrefix);
    }

    /**
     * Returns the piece of furniture at the given <code>index</code> of a
     * localized <code>resource</code> bundle.
     * @param resource a resource bundle
     * @param index the index of the read piece
     * @param furnitureResourcesUrlBase the URL used as a base to build the URL to piece resources
     * @return the read piece of furniture or <code>null</code> if the piece at the given index doesn't exist.
     * @throws IllegalArgumentError if mandatory keys are not defined.
     */
    protected readPieceOfFurniture(resource: ResourceBundleTools.Bundles, index: number,
                                   furnitureResourcesUrlBase: string | null): CatalogPieceOfFurniture | null {
        const PropertyKey = DefaultFurnitureCatalog.PropertyKey;
        const key = (propertyKey: DefaultFurnitureCatalog.PropertyKey): string => ResourceBundleTools.getKey(propertyKey, index);
        const optionalString = (propertyKey: DefaultFurnitureCatalog.PropertyKey): string | null =>
            ResourceBundleTools.getOptionalString(resource, key(propertyKey));
        const optionalBoolean = (propertyKey: DefaultFurnitureCatalog.PropertyKey, defaultValue: boolean): boolean =>
            ResourceBundleTools.getOptionalBoolean(resource, key(propertyKey), defaultValue);
        const requiredFloat = (propertyKey: DefaultFurnitureCatalog.PropertyKey): number =>
            Floats.parseFloat(CoreTools.getStringFromKey(resource, key(propertyKey)));
        const requiredBoolean = (propertyKey: DefaultFurnitureCatalog.PropertyKey): boolean =>
            ResourceBundleTools.parseBoolean(CoreTools.getStringFromKey(resource, key(propertyKey)));
        const name = optionalString(PropertyKey.NAME);
        if (name == null) {
            // Return null if key name# doesn't exist
            return null;
        }
        const id = optionalString(PropertyKey.ID);
        const description = optionalString(PropertyKey.DESCRIPTION);
        const information = optionalString(PropertyKey.INFORMATION);
        const license = optionalString(PropertyKey.LICENSE);
        const tagsString = optionalString(PropertyKey.TAGS);
        const tags = tagsString != null ? ResourceBundleTools.split(tagsString, DefaultFurnitureCatalog.TAG_SEPARATOR) : [];
        const creationDateString = optionalString(PropertyKey.CREATION_DATE);
        const creationDate = creationDateString != null ? DefaultFurnitureCatalog.parseDate(creationDateString) : null;
        const gradeString = optionalString(PropertyKey.GRADE);
        const grade = gradeString != null ? Floats.parseFloat(gradeString) : null;
        const icon = this.getContent(resource, ResourceBundleTools.getKey(PropertyKey.ICON, index),
            ResourceBundleTools.getKey(PropertyKey.ICON_DIGEST, index), furnitureResourcesUrlBase, false);
        const planIcon = this.getContent(resource, ResourceBundleTools.getKey(PropertyKey.PLAN_ICON, index),
                    ResourceBundleTools.getKey(PropertyKey.PLAN_ICON_DIGEST, index), furnitureResourcesUrlBase, true);
        const model = this.getContent(resource, ResourceBundleTools.getKey(PropertyKey.MODEL, index),
            ResourceBundleTools.getKey(PropertyKey.MODEL_DIGEST, index), furnitureResourcesUrlBase, false);
        const width = requiredFloat(PropertyKey.WIDTH);
        const depth = requiredFloat(PropertyKey.DEPTH);
        const height = requiredFloat(PropertyKey.HEIGHT);
        const elevation = ResourceBundleTools.getOptionalFloat(resource, key(PropertyKey.ELEVATION), 0);
        const dropOnTopElevation = Math.fround(
            ResourceBundleTools.getOptionalFloat(resource, key(PropertyKey.DROP_ON_TOP_ELEVATION), height) / height);
        const movable = requiredBoolean(PropertyKey.MOVABLE);
        const doorOrWindow = requiredBoolean(PropertyKey.DOOR_OR_WINDOW);
        const staircaseCutOutShape = optionalString(PropertyKey.STAIRCASE_CUT_OUT_SHAPE);
        const modelRotation = this.getModelRotation(resource, key(PropertyKey.MODEL_ROTATION));
        const modelFlagsString = optionalString(PropertyKey.MODEL_FLAGS);
        const modelFlags = modelFlagsString != null ? Ints.parseInt(modelFlagsString) : 0;
        // Java asks the content for its size when the key is missing: a request the page does not make
        const modelSizeString = optionalString(PropertyKey.MODEL_SIZE);
        const modelSize = modelSizeString != null ? Longs.parseLong(modelSizeString) : null;
        const creator = optionalString(PropertyKey.CREATOR);
        const resizable = optionalBoolean(PropertyKey.RESIZABLE, true);
        const deformable = optionalBoolean(PropertyKey.DEFORMABLE, true);
        const texturable = optionalBoolean(PropertyKey.TEXTURABLE, true);
        const horizontallyRotatable = optionalBoolean(PropertyKey.HORIZONTALLY_ROTATABLE, true);
        const priceString = optionalString(PropertyKey.PRICE);
        // By default price is null
        const price = priceString != null ? new BigDecimal(priceString) : null;
        const valueAddedTaxPercentageString = optionalString(PropertyKey.VALUE_ADDED_TAX_PERCENTAGE);
        const valueAddedTaxPercentage = valueAddedTaxPercentageString != null ? new BigDecimal(valueAddedTaxPercentageString) : null;
        const currency = optionalString(PropertyKey.CURRENCY);
        const additionalProperties = this.getAdditionalProperties(resource, index);
        const additionalContents = this.getAdditionalContents(resource, index, furnitureResourcesUrlBase);

        if (doorOrWindow) {
            const doorOrWindowCutOutShape = optionalString(PropertyKey.DOOR_OR_WINDOW_CUT_OUT_SHAPE);
            const wallThicknessPercentage = Math.fround(
                ResourceBundleTools.getOptionalFloat(resource, key(PropertyKey.DOOR_OR_WINDOW_WALL_THICKNESS), depth) / depth);
            const wallDistancePercentage = Math.fround(
                ResourceBundleTools.getOptionalFloat(resource, key(PropertyKey.DOOR_OR_WINDOW_WALL_DISTANCE), 0) / depth);
            const wallCutOutOnBothSides = optionalBoolean(PropertyKey.DOOR_OR_WINDOW_WALL_CUT_OUT_ON_BOTH_SIDES, true);
            const widthDepthDeformable = optionalBoolean(PropertyKey.DOOR_OR_WINDOW_WIDTH_DEPTH_DEFORMABLE, true);
            const sashes = this.getDoorOrWindowSashes(resource, index, width, depth);
            return new CatalogDoorOrWindow(id, name, description, information, license, tags, creationDate, grade,
                icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable,
                doorOrWindowCutOutShape, wallThicknessPercentage, wallDistancePercentage, wallCutOutOnBothSides, widthDepthDeformable, sashes,
                modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, price, valueAddedTaxPercentage, currency,
                additionalProperties, additionalContents);
        } else {
            const lightSources = this.getLightSources(resource, index, width, depth, height);
            const lightSourceMaterialNamesString = optionalString(PropertyKey.LIGHT_SOURCE_MATERIAL_NAME);
            const lightSourceMaterialNames = lightSourceMaterialNamesString != null
                ? ResourceBundleTools.split(lightSourceMaterialNamesString, DefaultFurnitureCatalog.SPACES) : null;
            if (lightSources != null || lightSourceMaterialNames != null) {
                return new CatalogLight(id, name, description, information, license, tags, creationDate, grade,
                    icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable,
                    lightSources, lightSourceMaterialNames, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator,
                    resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency,
                    additionalProperties, additionalContents);
            } else {
                const shelfElevations = this.getShelfElevations(resource, index, height);
                const shelfBoxes = this.getShelfBoxes(resource, index, width, depth, height);
                if (shelfElevations != null || shelfBoxes != null) {
                    return new CatalogShelfUnit(id, name, description, information, license, tags, creationDate, grade,
                        icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, shelfElevations, shelfBoxes,
                        movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator,
                        resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency,
                        additionalProperties, additionalContents);
                } else {
                    return new CatalogPieceOfFurniture(id, name, description, information, license, tags, creationDate, grade,
                        icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable,
                        staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator,
                        resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency,
                        additionalProperties, additionalContents);
                }
            }
        }
    }

    /**
     * Returns the furniture category of a piece at the given <code>index</code> of a
     * localized <code>resource</code> bundle.
     * @throws IllegalArgumentError if mandatory keys are not defined.
     */
    protected readFurnitureCategory(resource: ResourceBundleTools.Bundles, index: number): FurnitureCategory {
        const category = CoreTools.getStringFromKey(resource, ResourceBundleTools.getKey(DefaultFurnitureCatalog.PropertyKey.CATEGORY, index));
        return new FurnitureCategory(category);
    }

    /**
     * Returns the milliseconds of the date at the beginning of <code>text</code> (after any white space), written <code>yyyy-MM-dd</code>: the digits of the year,
     * of the month (from 1) and of the day, separated by hyphens, in the local zone; anything after them is ignored, and a month or a
     * day out of its range moves the date, as <code>SimpleDateFormat</code> does when it is lenient.
     * @throws IllegalArgumentError if the text isn't a date.
     */
    private static parseDate(text: string): number {
        const parts = /^[ \t\n\x0B\f\r]*(\d+)-(\d+)-(\d+)/.exec(text);
        const date = new Date(2000, 0, 1);
        if (parts != null) {
            // setFullYear takes a year below 100 as it is, where the Date constructor adds 1900 to it
            date.setFullYear(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
        }
        if (parts == null || isNaN(date.getTime())) {
            throw new IllegalArgumentError("Can't parse date " + text);
        }
        return date.getTime();
    }

    /**
     * Returns a content from the resource file or URL value of <code>contentKey</code>, and stores its digest if
     * the property <code>contentDigest</code> gives one.
     * @param resourceUrlBase the URL used as a base to build the URL to the content file
     * @param optional if <code>true</code> a missing key gives <code>null</code>
     */
    private getContent(resource: ResourceBundleTools.Bundles, contentKey: string, contentDigestKey: string | null, resourceUrlBase: string | null,
                       optional: false): URLContent;
    private getContent(resource: ResourceBundleTools.Bundles, contentKey: string, contentDigestKey: string | null, resourceUrlBase: string | null,
                       optional: boolean): URLContent | null;
    private getContent(resource: ResourceBundleTools.Bundles, contentKey: string, contentDigestKey: string | null,
                       resourceUrlBase: string | null, optional: boolean): URLContent | null {
        const contentFile = optional ? ResourceBundleTools.getOptionalString(resource, contentKey) : CoreTools.getStringFromKey(resource, contentKey);
        if (contentFile == null) {
            return null;
        }
        let url = resourceUrlBase != null ? resourceUrlBase + contentFile : contentFile;
        // In JavaScript, consider that any URL containing "!/" is accessed through jar protocol
        if (contentFile.indexOf("!/") >= 0 && contentFile.indexOf("jar:") !== 0) {
            url = "jar:" + url;
        }
        const content = URLContent.fromURL(url);
        const contentDigest = contentDigestKey != null ? ResourceBundleTools.getOptionalString(resource, contentDigestKey) : null;
        if (contentDigest != null && contentDigest.length > 0) {
            ContentDigestManager.getInstance().setContentDigest(content, contentDigest);
        }
        return content;
    }

    /**
     * Returns model rotation parsed from key value, or <code>null</code> if the key is missing or doesn't hold 9 numbers.
     */
    private getModelRotation(resource: ResourceBundleTools.Bundles, key: string): number[][] | null {
        const modelRotationString = ResourceBundleTools.getOptionalString(resource, key);
        if (modelRotationString == null) {
            return null;
        }
        const values = ResourceBundleTools.split(modelRotationString, DefaultFurnitureCatalog.SPACES, 9);
        if (values.length !== 9) {
            return null;
        }
        try {
            return [
                [Floats.parseFloat(values[0]), Floats.parseFloat(values[1]), Floats.parseFloat(values[2])],
                [Floats.parseFloat(values[3]), Floats.parseFloat(values[4]), Floats.parseFloat(values[5])],
                [Floats.parseFloat(values[6]), Floats.parseFloat(values[7]), Floats.parseFloat(values[8])]];
        } catch (ex) {
            if (ex instanceof NumberFormatError) {
                return null;
            }
            throw ex;
        }
    }

    /**
     * Returns the values of the key <code>propertyKey</code> of the piece at <code>index</code>, which must be <code>count</code>.
     * @throws IllegalArgumentError if the key is missing or holds another count of values.
     */
    private getValues(resource: ResourceBundleTools.Bundles, propertyKey: DefaultFurnitureCatalog.PropertyKey, index: number,
                      count: number): string[] {
        const key = ResourceBundleTools.getKey(propertyKey, index);
        const values = ResourceBundleTools.split(CoreTools.getStringFromKey(resource, key), DefaultFurnitureCatalog.SPACES);
        if (values.length !== count) {
            throw new IllegalArgumentError("Expected " + count + " values in " + key + " key");
        }
        return values;
    }

    /**
     * Returns a float value divided by <code>divisor</code>, rounded as Java's float division is.
     */
    private static ratio(value: string, divisor: number): number {
        return Math.fround(Floats.parseFloat(value) / divisor);
    }

    /**
     * Returns optional door or windows sashes.
     */
    private getDoorOrWindowSashes(resource: ResourceBundleTools.Bundles, index: number, doorOrWindowWidth: number,
                                  doorOrWindowDepth: number): Sash[] {
        const PropertyKey = DefaultFurnitureCatalog.PropertyKey;
        const sashXAxisString = ResourceBundleTools.getOptionalString(resource, ResourceBundleTools.getKey(PropertyKey.DOOR_OR_WINDOW_SASH_X_AXIS, index));
        if (sashXAxisString == null) {
            return [];
        }
        const sashXAxisValues = ResourceBundleTools.split(sashXAxisString, DefaultFurnitureCatalog.SPACES);
        const count = sashXAxisValues.length;
        // If the x axis key exists the 4 other keys with the same count of numbers must exist too
        const sashYAxisValues = this.getValues(resource, PropertyKey.DOOR_OR_WINDOW_SASH_Y_AXIS, index, count);
        const sashWidths = this.getValues(resource, PropertyKey.DOOR_OR_WINDOW_SASH_WIDTH, index, count);
        const sashStartAngles = this.getValues(resource, PropertyKey.DOOR_OR_WINDOW_SASH_START_ANGLE, index, count);
        const sashEndAngles = this.getValues(resource, PropertyKey.DOOR_OR_WINDOW_SASH_END_ANGLE, index, count);
        const sashes: Sash[] = [];
        for (let i = 0; i < count; i++) {
            // Create the matching sash, converting cm to percentage of width or depth, and degrees to radians
            sashes.push(new Sash(DefaultFurnitureCatalog.ratio(sashXAxisValues[i], doorOrWindowWidth),
                DefaultFurnitureCatalog.ratio(sashYAxisValues[i], doorOrWindowDepth),
                DefaultFurnitureCatalog.ratio(sashWidths[i], doorOrWindowWidth),
                Math.fround(Angles.toRadians(Floats.parseFloat(sashStartAngles[i]))),
                Math.fround(Angles.toRadians(Floats.parseFloat(sashEndAngles[i])))));
        }
        return sashes;
    }

    /**
     * Returns optional light sources.
     */
    private getLightSources(resource: ResourceBundleTools.Bundles, index: number, lightWidth: number, lightDepth: number,
                            lightHeight: number): LightSource[] | null {
        const PropertyKey = DefaultFurnitureCatalog.PropertyKey;
        const lightSourceXString = ResourceBundleTools.getOptionalString(resource, ResourceBundleTools.getKey(PropertyKey.LIGHT_SOURCE_X, index));
        if (lightSourceXString == null) {
            return null;
        }
        const lightSourceX = ResourceBundleTools.split(lightSourceXString, DefaultFurnitureCatalog.SPACES);
        const count = lightSourceX.length;
        // If the x key exists the 3 other keys with the same count of numbers must exist too
        const lightSourceY = this.getValues(resource, PropertyKey.LIGHT_SOURCE_Y, index, count);
        const lightSourceZ = this.getValues(resource, PropertyKey.LIGHT_SOURCE_Z, index, count);
        const lightSourceColors = this.getValues(resource, PropertyKey.LIGHT_SOURCE_COLOR, index, count);
        const lightSourceDiametersString = ResourceBundleTools.getOptionalString(resource, ResourceBundleTools.getKey(PropertyKey.LIGHT_SOURCE_DIAMETER, index));
        const lightSourceDiameters = lightSourceDiametersString != null
            ? this.getValues(resource, PropertyKey.LIGHT_SOURCE_DIAMETER, index, count) : null;
        const lightSources: LightSource[] = [];
        for (let i = 0; i < count; i++) {
            const color = lightSourceColors[i].indexOf("#") === 0
                ? Ints.parseInt(lightSourceColors[i].substring(1), 16)
                : Ints.parseInt(lightSourceColors[i]);
            // Create the matching light source, converting cm to percentage of width, depth and height
            lightSources.push(new LightSource(DefaultFurnitureCatalog.ratio(lightSourceX[i], lightWidth),
                DefaultFurnitureCatalog.ratio(lightSourceY[i], lightDepth),
                DefaultFurnitureCatalog.ratio(lightSourceZ[i], lightHeight),
                color,
                lightSourceDiameters != null ? DefaultFurnitureCatalog.ratio(lightSourceDiameters[i], lightWidth) : null));
        }
        return lightSources;
    }

    /**
     * Returns optional shelf elevations.
     */
    private getShelfElevations(resource: ResourceBundleTools.Bundles, index: number, height: number): number[] | null {
        const shelfElevationsString = ResourceBundleTools.getOptionalString(
            resource, ResourceBundleTools.getKey(DefaultFurnitureCatalog.PropertyKey.SHELF_ELEVATIONS, index));
        if (shelfElevationsString == null) {
            return null;
        }
        return ResourceBundleTools.split(shelfElevationsString, DefaultFurnitureCatalog.SPACES)
            .map((value: string): number => DefaultFurnitureCatalog.ratio(value, height));
    }

    /**
     * Returns optional shelf boxes.
     */
    private getShelfBoxes(resource: ResourceBundleTools.Bundles, index: number, width: number, depth: number,
                          height: number): BoxBounds[] | null {
        const key = ResourceBundleTools.getKey(DefaultFurnitureCatalog.PropertyKey.SHELF_BOXES, index);
        const shelfBoxesString = ResourceBundleTools.getOptionalString(resource, key);
        if (shelfBoxesString == null) {
            return null;
        }
        const values = ResourceBundleTools.split(shelfBoxesString, DefaultFurnitureCatalog.SPACES);
        if (values.length % 6 !== 0) {
            throw new IllegalArgumentError("Expected a multiple of 6 values in " + key + " key");
        }
        const shelfBoxes: BoxBounds[] = [];
        for (let i = 0; i < values.length / 6; i++) {
            shelfBoxes.push(new BoxBounds(
                DefaultFurnitureCatalog.ratio(values[i * 6], width),
                DefaultFurnitureCatalog.ratio(values[i * 6 + 1], depth),
                DefaultFurnitureCatalog.ratio(values[i * 6 + 2], height),
                DefaultFurnitureCatalog.ratio(values[i * 6 + 3], width),
                DefaultFurnitureCatalog.ratio(values[i * 6 + 4], depth),
                DefaultFurnitureCatalog.ratio(values[i * 6 + 5], height)));
        }
        return shelfBoxes;
    }
}

namespace DefaultFurnitureCatalog {
    /**
     * The keys of the properties values read in bundles.
     */
    export enum PropertyKey {
        /**
         * The key for the ID of a piece of furniture (optional).
         * Two pieces of furniture read in a furniture catalog can't have the same ID
         * and the second one will be ignored.
         */
        ID = "id",
        /**
         * The key for the name of a piece of furniture (mandatory).
         */
        NAME = "name",
        /**
         * The key for the description of a piece of furniture (optional).
         * This may give detailed information about a piece of furniture.
         */
        DESCRIPTION = "description",
        /**
         * The key for some additional information associated to a piece of furniture (optional).
         * This information may contain some HTML code or a link to an external web site.
         */
        INFORMATION = "information",
        /**
         * The key for the license associated to a piece of furniture (optional).
         */
        LICENSE = "license",
        /**
         * The key for the tags or keywords associated to a piece of furniture (optional).
         * Tags are separated by commas with possible heading or trailing spaces.
         */
        TAGS = "tags",
        /**
         * The key for the creation or publication date of a piece of furniture at
         * <code>yyyy-MM-dd</code> format (optional).
         */
        CREATION_DATE = "creationDate",
        /**
         * The key for the grade of a piece of furniture (optional).
         */
        GRADE = "grade",
        /**
         * The key for the category's name of a piece of furniture (mandatory).
         * A new category with this name will be created if it doesn't exist.
         */
        CATEGORY = "category",
        /**
         * The key for the icon file of a piece of furniture (mandatory).
         * This icon file can be either the path to an image relative to classpath
         * or an absolute URL. It should be encoded in application/x-www-form-urlencoded
         * format if needed.
         */
        ICON = "icon",
        /**
         * The key for the SHA-1 digest of the icon file of a piece of furniture (optional).
         * This property is used to compare faster catalog resources with the ones of a read home,
         * and should be encoded in Base64.
         */
        ICON_DIGEST = "iconDigest",
        /**
         * The key for the plan icon file of a piece of furniture (optional).
         * This icon file can be either the path to an image relative to classpath
         * or an absolute URL. It should be encoded in application/x-www-form-urlencoded
         * format if needed.
         */
        PLAN_ICON = "planIcon",
        /**
         * The key for the SHA-1 digest of the plan icon file of a piece of furniture (optional).
         * This property is used to compare faster catalog resources with the ones of a read home,
         * and should be encoded in Base64.
         */
        PLAN_ICON_DIGEST = "planIconDigest",
        /**
         * The key for the 3D model file of a piece of furniture (mandatory).
         * The 3D model file can be either a path relative to classpath
         * or an absolute URL.  It should be encoded in application/x-www-form-urlencoded
         * format if needed.
         */
        MODEL = "model",
        /**
         * The key for the size of the 3D model of a piece of furniture (optional).
         * If model content is a file this should contain the file size.
         */
        MODEL_SIZE = "modelSize",
        /**
         * The key for the SHA-1 digest of the 3D model file of a piece of furniture (optional).
         * This property is used to compare faster catalog resources with the ones of a read home,
         * and should be encoded in Base64.
         */
        MODEL_DIGEST = "modelDigest",
        /**
         * The key for a piece of furniture with multiple parts (optional).
         * If the value of this key is <code>true</code>, all the files
         * stored in the same folder as the 3D model file (MTL, texture files...)
         * will be considered as being necessary to view correctly the 3D model.
         */
        MULTI_PART_MODEL = "multiPartModel",
        /**
         * The key for the width in centimeters of a piece of furniture (mandatory).
         */
        WIDTH = "width",
        /**
         * The key for the depth in centimeters of a piece of furniture (mandatory).
         */
        DEPTH = "depth",
        /**
         * The key for the height in centimeters of a piece of furniture (mandatory).
         */
        HEIGHT = "height",
        /**
         * The key for the movability of a piece of furniture (mandatory).
         * If the value of this key is <code>true</code>, the piece of furniture
         * will be considered as a movable piece.
         */
        MOVABLE = "movable",
        /**
         * The key for the door or window type of a piece of furniture (mandatory).
         * If the value of this key is <code>true</code>, the piece of furniture
         * will be considered as a door or a window.
         */
        DOOR_OR_WINDOW = "doorOrWindow",
        /**
         * The key for the shape of a door or window used to cut out walls when they intersect it (optional).
         * This shape should be defined with the syntax of the d attribute of a
         * <a href="http://www.w3.org/TR/SVG/paths.html">SVG path element</a>
         * and should fit in a square spreading from (0, 0) to (1, 1) which will be
         * scaled afterwards to the real size of the piece.
         * If not specified, then this shape will be automatically computed from the actual shape of the model.
         */
        DOOR_OR_WINDOW_CUT_OUT_SHAPE = "doorOrWindowCutOutShape",
        /**
         * The key for the wall thickness in centimeters of a door or a window (optional).
         * By default, a door or a window has the same depth as the wall it belongs to.
         */
        DOOR_OR_WINDOW_WALL_THICKNESS = "doorOrWindowWallThickness",
        /**
         * The key for the distance in centimeters of a door or a window to its wall (optional).
         * By default, this distance is zero.
         */
        DOOR_OR_WINDOW_WALL_DISTANCE = "doorOrWindowWallDistance",
        /**
         * The key for the wall cut out rule of a door or a window (optional, <code>true</code> by default).
         * By default, a door or a window placed on a wall and parallel to it will cut out the both sides of that wall
         * even if its depth is smaller than the wall thickness or if it intersects only one side of the wall.
         * If the value of this key is <code>false</code>, a door or a window will only dig the wall
         * at its intersection, and will cut the both sides of a wall only if it intersects both of them.
         */
        DOOR_OR_WINDOW_WALL_CUT_OUT_ON_BOTH_SIDES = "doorOrWindowWallCutOutOnBothSides",
        /**
         * The key for the width/depth deformability of a door or a window (optional, <code>true</code> by default).
         * By default, the depth of a door or a window can be changed and adapted to
         * the wall thickness where it's placed regardless of its width. To avoid this deformation
         * in the case of open doors, the value of this key can be set to <code>false</code>.
         * Doors and windows with their width/depth deformability set to <code>false</code>
         * and their {@link HomeDoorOrWindow#isBoundToWall() bouldToWall} flag set to <code>true</code>
         * will also make a hole in the wall when they are placed whatever their depth.
         */
        DOOR_OR_WINDOW_WIDTH_DEPTH_DEFORMABLE = "doorOrWindowWidthDepthDeformable",
        /**
         * The key for the sash axis distance(s) of a door or a window along X axis (optional).
         * If a door or a window has more than one sash, the values of each sash should be
         * separated by spaces.
         */
        DOOR_OR_WINDOW_SASH_X_AXIS = "doorOrWindowSashXAxis",
        /**
         * The key for the sash axis distance(s) of a door or a window along Y axis
         * (mandatory if sash axis distance along X axis is defined).
         */
        DOOR_OR_WINDOW_SASH_Y_AXIS = "doorOrWindowSashYAxis",
        /**
         * The key for the sash width(s) of a door or a window
         * (mandatory if sash axis distance along X axis is defined).
         */
        DOOR_OR_WINDOW_SASH_WIDTH = "doorOrWindowSashWidth",
        /**
         * The key for the sash start angle(s) of a door or a window
         * (mandatory if sash axis distance along X axis is defined).
         */
        DOOR_OR_WINDOW_SASH_START_ANGLE = "doorOrWindowSashStartAngle",
        /**
         * The key for the sash end angle(s) of a door or a window
         * (mandatory if sash axis distance along X axis is defined).
         */
        DOOR_OR_WINDOW_SASH_END_ANGLE = "doorOrWindowSashEndAngle",
        /**
         * The key for the abscissa(s) of light sources in a light (optional).
         * If a light has more than one light source, the values of each light source should
         * be separated by spaces.
         */
        LIGHT_SOURCE_X = "lightSourceX",
        /**
         * The key for the ordinate(s) of light sources in a light (mandatory if light source abscissa is defined).
         */
        LIGHT_SOURCE_Y = "lightSourceY",
        /**
         * The key for the elevation(s) of light sources in a light (mandatory if light source abscissa is defined).
         */
        LIGHT_SOURCE_Z = "lightSourceZ",
        /**
         * The key for the color(s) of light sources in a light (mandatory if light source abscissa is defined).
         */
        LIGHT_SOURCE_COLOR = "lightSourceColor",
        /**
         * The key for the diameter(s) of light sources in a light (optional).
         */
        LIGHT_SOURCE_DIAMETER = "lightSourceDiameter",
        /**
         * The key for the material name(s) of light source shapes in the 3D model of a light (optional).
         */
        LIGHT_SOURCE_MATERIAL_NAME = "lightSourceMaterialName",
        /**
         * The key for the shape used to cut out upper levels when they intersect with a piece
         * like a staircase (optional). This shape should be defined with the syntax of
         * the d attribute of a <a href="http://www.w3.org/TR/SVG/paths.html">SVG path element</a>
         * and should fit in a square spreading from (0, 0) to (1, 1) which will be scaled afterwards
         * to the real size of the piece.
         */
        STAIRCASE_CUT_OUT_SHAPE = "staircaseCutOutShape",
        /**
         * The key for the elevation in centimeters of a piece of furniture (optional).
         */
        ELEVATION = "elevation",
        /**
         * The key for the preferred elevation (from the bottom of a piece) at which should be placed
         * an object dropped on a piece (optional). A negative value means that the piece should be ignored
         * when an object is dropped on it. By default, this elevation is equal to its height.
         */
        DROP_ON_TOP_ELEVATION = "dropOnTopElevation",
        /**
         * The key for the shelf elevation(s) at which other objects can be placed on a piece of furniture
         * from its bottom (optional).
         */
        SHELF_ELEVATIONS = "shelfElevations",
        /**
         * The key for the shelf box(es) in which other objects can be placed in a piece of furniture (optional).
         * Each box is defined by the 6 values of the x, y, z coordinates of its left front bottom corner and
         * its right back top corner.
         */
        SHELF_BOXES = "shelfBoxes",
        /**
         * The key for the transformation matrix values applied to a piece of furniture (optional).
         * If the 3D model of a piece of furniture isn't correctly oriented,
         * the value of this key should give the 9 values of the transformation matrix
         * that will orient it correctly.
         */
        MODEL_ROTATION = "modelRotation",
        /**
         * The key for the model flags applied to a piece of furniture (optional).
         * May be a combination of {@link PieceOfFurniture#SHOW_BACK_FACE} and {@link PieceOfFurniture#HIDE_EDGE_COLOR_MATERIAL} flags.
         */
        MODEL_FLAGS = "modelFlags",
        /**
         * The key for the creator of a piece of furniture (optional).
         */
        CREATOR = "creator",
        /**
         * The key for the resizability of a piece of furniture (optional, <code>true</code> by default).
         * If the value of this key is <code>false</code>, the piece of furniture
         * will be considered as a piece with a fixed size.
         */
        RESIZABLE = "resizable",
        /**
         * The key for the deformability of a piece of furniture (optional, <code>true</code> by default).
         * If the value of this key is <code>false</code>, the piece of furniture
         * will be considered as a piece that should always keep its proportions when resized.
         */
        DEFORMABLE = "deformable",
        /**
         * The key for the texturable capability of a piece of furniture (optional, <code>true</code> by default).
         * If the value of this key is <code>false</code>, the piece of furniture
         * will be considered as a piece that will always keep the same color or texture.
         */
        TEXTURABLE = "texturable",
        /**
         * The key for the ability of a piece of furniture to rotate around a horizontal axis (optional, <code>true</code> by default).
         * If the value of this key is <code>false</code>, the piece of furniture
         * will be considered as a piece that can't be horizontally rotated.
         */
        HORIZONTALLY_ROTATABLE = "horizontallyRotatable",
        /**
         * The key for the price of a piece of furniture (optional).
         */
        PRICE = "price",
        /**
         * The key for the VAT percentage of a piece of furniture (optional).
         */
        VALUE_ADDED_TAX_PERCENTAGE = "valueAddedTaxPercentage",
        /**
         * The key for the currency ISO 4217 code of the price of a piece of furniture (optional).
         */
        CURRENCY = "currency"
    }
}
