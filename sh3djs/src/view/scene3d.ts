/*
 * Converted from Sweet Home 3D JS 7.5.2's scene3d.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * scene3d.js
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

// Classes used to manage a scene tree of 3D objects displayed by a HTMLCanvas3D instance
// inspired from Java 3D API

/**
 * Creates an abstract 3D node.
 * @author Emmanuel Puybaret
 */
class Node3D {
    /**
     * @deprecated Replaced by ModelLoader.READING_MODEL
     */
    public static readonly READING_MODEL: string = "Reading model";
    /**
     * @deprecated Replaced by ModelLoader.PARSING_MODEL
     */
    public static readonly PARSING_MODEL: string = "Parsing model";
    /**
     * @deprecated Replaced by ModelLoader.BUILDING_MODEL
     */
    public static readonly BUILDING_MODEL: string = "Building model";
    /**
     * @deprecated Replaced by ModelLoader.BINDING_MODEL
     */
    public static readonly BINDING_MODEL: string = "Binding model";

    private capabilities?: number;
    private userData?: unknown;
    private name?: string;
    private propertyChangeSupport?: PropertyChangeSupport;
    private pickable?: boolean;
    /** The group this node is a child of (the background of a {@link Background3D} for its geometry), set by the group: read by <code>HTMLCanvas3D</code> through {@link #getParent()}. */
    public parent?: Group3D | Background3D;

    public setCapability(capability: number): void {
        if (this.capabilities === undefined) {
            this.capabilities = 0;
        }
        this.capabilities |= capability;
    }

    public getCapability(capability: number): boolean {
        if (this.capabilities === undefined) {
            return false;
        } else {
            return (this.capabilities & capability) !== 0;
        }
    }

    public getParent(): Group3D | Background3D | null {
        if (this.parent === undefined) {
            return null;
        } else {
            return this.parent;
        }
    }

    /**
     * Returns the user data associated with this object.
     */
    public getUserData(): unknown {
        if (this.userData === undefined) {
            return null;
        } else {
            return this.userData;
        }
    }

    /**
     * Sets the user data associated with this object.
     */
    public setUserData(userData: unknown): void {
        this.userData = userData;
    }

    /**
     * Returns the string of this object.
     */
    public getName(): string | null {
        if (this.name === undefined) {
            return null;
        } else {
            return this.name;
        }
    }

    /**
     * Sets the name of this object.
     */
    public setName(name: string): void {
        this.name = name;
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this node.
     * @param propertyName the name of the property to listen
     * @param listener  a callback that will be called with a {@link PropertyChangeEvent} instance
     */
    public addPropertyChangeListener(propertyName: string, listener: PropertyChangeSupport.Listener): void {
        if (this.propertyChangeSupport === undefined) {
            this.propertyChangeSupport = new PropertyChangeSupport(this);
        }
        this.propertyChangeSupport.addPropertyChangeListener(propertyName, listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this node.
     * @param listener the listener to remove. If it doesn't exist, it's simply ignored.
     */
    public removePropertyChangeListener(listener: PropertyChangeSupport.Listener): void;
    public removePropertyChangeListener(propertyName: string, listener: PropertyChangeSupport.Listener): void;
    public removePropertyChangeListener(propertyNameOrListener: string | PropertyChangeSupport.Listener, listener?: PropertyChangeSupport.Listener): void {
        if (this.propertyChangeSupport !== undefined) {
            if (listener === undefined) {
                this.propertyChangeSupport.removePropertyChangeListener(propertyNameOrListener as PropertyChangeSupport.Listener);
            } else {
                this.propertyChangeSupport.removePropertyChangeListener(propertyNameOrListener as string, listener);
            }
        }
    }

    /**
     * Returns the property change listeners of this group.
     */
    public getPropertyChangeListeners(): PropertyChangeSupport.Listener[] {
        if (this.propertyChangeSupport !== undefined) {
            return this.propertyChangeSupport.getPropertyChangeListeners();
        } else {
            return [];
        }
    }

    /**
     * Tells the listeners of the property <code>propertyName</code> that it changed.
     */
    protected firePropertyChange(propertyName: string, oldValue: unknown, newValue: unknown): void {
        if (this.propertyChangeSupport !== undefined) {
            this.propertyChangeSupport.firePropertyChange(propertyName, oldValue, newValue);
        }
    }

    public setPickable(pickable: boolean): void {
        this.pickable = pickable;
    }

    public isPickable(): boolean {
        if (this.pickable !== undefined) {
            return this.pickable;
        } else {
            return true;
        }
    }

    public clone(): Node3D {
        const clone = new Node3D();
        this.cloneNodeAttributes(clone);
        return clone;
    }

    /**
     * Copies the attributes of this node (not its parent nor its listeners) to <code>clone</code>.
     */
    protected cloneNodeAttributes(clone: Node3D): void {
        if (this.capabilities !== undefined) {
            clone.capabilities = this.capabilities;
        }
        if (this.userData !== undefined) {
            clone.userData = this.userData;
        }
        if (this.name !== undefined) {
            clone.name = this.name;
        }
        if (this.pickable !== undefined) {
            clone.pickable = this.pickable;
        }
    }
}

/**
 * Creates a 3D shape.
 * @author Emmanuel Puybaret
 */
class Shape3D extends Node3D {
    public static readonly ALLOW_GEOMETRY_WRITE: number = 2;

    private appearance: Appearance3D | null;
    protected bounds: BoundingBox3D | null;
    /** The geometries of this shape, read by the model manager and the loaders. */
    public geometries: IndexedGeometryArray3D[];

    public constructor(geometry?: IndexedGeometryArray3D | null, appearance?: Appearance3D | null) {
        super();
        if (geometry === undefined) {
            geometry = null;
            appearance = null;
        } else if (appearance === undefined) {
            appearance = null;
        }
        this.appearance = appearance;
        this.bounds = null;
        this.geometries = [];
        if (geometry != null) {
            this.geometries.push(geometry);
        }
    }

    public addGeometry(geometry3D: IndexedGeometryArray3D): void {
        this.geometries.push(geometry3D);
        // Update bounds
        const lower = vec3.fromValues(Infinity, Infinity, Infinity);
        const upper = vec3.fromValues(-Infinity, -Infinity, -Infinity);
        if (this.bounds != null) {
            this.bounds.getLower(lower);
            this.bounds.getUpper(upper);
        }
        for (let index = 0; index < geometry3D.vertexIndices.length; index++) {
            const vertex = geometry3D.vertices[geometry3D.vertexIndices[index]];
            vec3.min(lower, lower, vertex);
            vec3.max(upper, upper, vertex);
        }
        this.bounds = new BoundingBox3D(lower, upper);
        this.firePropertyChange("GEOMETRY", null, geometry3D);
    }

    public setGeometry(geometry3D: IndexedGeometryArray3D, index: number): void {
        const oldGeometry3D = this.geometries[index];
        this.geometries[index] = geometry3D;
        // Clear bounds cache
        this.bounds = null;
        this.firePropertyChange("GEOMETRY", oldGeometry3D, geometry3D);
    }

    public removeGeometry(index: number): void {
        const removedGeometry3D = this.geometries[index];
        this.geometries.splice(index, 1);
        // Clear bounds cache
        this.bounds = null;
        this.firePropertyChange("GEOMETRY", removedGeometry3D, null);
    }

    public getBounds(): BoundingBox3D {
        if (this.geometries.length === 0) {
            return new BoundingBox3D(
                vec3.fromValues(Infinity, Infinity, Infinity),
                vec3.fromValues(-Infinity, -Infinity, -Infinity));
        } else if (this.bounds == null) {
            // Recompute bounds
            const lower = vec3.fromValues(Infinity, Infinity, Infinity);
            const upper = vec3.fromValues(-Infinity, -Infinity, -Infinity);
            for (let i = 0; i < this.geometries.length; i++) {
                const geometry3D = this.geometries[i];
                if (geometry3D.vertexIndices) {
                    for (let index = 0; index < geometry3D.vertexIndices.length; index++) {
                        const vertex = geometry3D.vertices[geometry3D.vertexIndices[index]];
                        vec3.min(lower, lower, vertex);
                        vec3.max(upper, upper, vertex);
                    }
                }
            }
            this.bounds = new BoundingBox3D(lower, upper);
        }

        return this.bounds.clone();
    }

    public getGeometries(): IndexedGeometryArray3D[] {
        return this.geometries;
    }

    public getAppearance(): Appearance3D | null {
        return this.appearance;
    }

    public setAppearance(appearance: Appearance3D | null): void {
        this.appearance = appearance;
    }

    public clone(): Shape3D {
        const clone = new Shape3D(null, this.appearance);
        this.cloneNodeAttributes(clone);
        clone.geometries = this.geometries;
        clone.bounds = this.bounds;
        return clone;
    }
}

/**
 * Creates a 3D background.
 * @author Emmanuel Puybaret
 */
class Background3D extends Node3D {
    private readonly geometry: Group3D;

    public constructor(group: Group3D) {
        super();
        this.geometry = group;
        group.parent = this;
    }

    public getGeometry(): Group3D {
        return this.geometry;
    }

    public clone(): Background3D {
        const clone = new Background3D(this.geometry);
        this.cloneNodeAttributes(clone);
        return clone;
    }
}

/**
 * Creates a 3D light.
 * @author Emmanuel Puybaret
 */
class Light3D extends Node3D {
    protected color: ArrayLike<number>;

    public constructor(color: ArrayLike<number>) {
        super();
        this.color = color;
    }

    public getColor(): ArrayLike<number> {
        return this.color;
    }

    public setColor(color: ArrayLike<number>): void {
        const oldColor = this.color;
        this.color = color;
        this.firePropertyChange("COLOR", oldColor, color);
    }
}

/**
 * Creates an ambient light.
 * @author Emmanuel Puybaret
 */
class AmbientLight3D extends Light3D {
    public constructor(color: ArrayLike<number>) {
        super(color);
    }

    public clone(): AmbientLight3D {
        const clone = new AmbientLight3D(this.color);
        this.cloneNodeAttributes(clone);
        return clone;
    }
}

/**
 * Creates a directional light.
 * @author Emmanuel Puybaret
 */
class DirectionalLight3D extends Light3D {
    private readonly direction: ArrayLike<number>;

    public constructor(color: ArrayLike<number>, direction: ArrayLike<number>) {
        super(color);
        this.direction = direction;
    }

    public getDirection(): ArrayLike<number> {
        return this.direction;
    }

    public clone(): DirectionalLight3D {
        const clone = new DirectionalLight3D(this.color, this.direction);
        this.cloneNodeAttributes(clone);
        return clone;
    }
}

/**
 * Creates a group, parent of 3D shapes and other groups.
 * @author Emmanuel Puybaret
 */
class Group3D extends Node3D {
    public static readonly ALLOW_CHILDREN_EXTEND: number = 1;

    /** The children of this group, read by the model manager and the loaders. */
    public children: Node3D[] = [];
    private childrenListeners?: Group3D.ChildrenListener[];

    public addChild(child: Node3D): void {
        this.insertChild(child, this.children.length);
    }

    public insertChild(child: Node3D, index: number): void {
        this.children.splice(index, 0, child);
        child.parent = this;
        if (this.childrenListeners !== undefined) {
            const event: Group3D.ChildrenEvent = {source: this, child: child, index: index};
            const listeners = this.childrenListeners.slice(0);
            for (let i = 0; i < listeners.length; i++) {
                listeners[i].childAdded(event);
            }
        }
    }

    public getChild(index: number): Node3D {
        return this.children[index];
    }

    public getChildren(): Node3D[] {
        return this.children;
    }

    public removeChild(child: Node3D): void;
    public removeChild(index: number): void;
    public removeChild(childOrIndex: Node3D | number): void {
        let child: Node3D;
        let index: number;
        if (childOrIndex instanceof Node3D) {
            child = childOrIndex;
            index = this.children.indexOf(child);
            if (index < 0) {
                // Java3D: if the specified object is not in the list, the list is not modified
                return;
            }
        } else {
            index = childOrIndex;
            child = this.children[index];
        }
        this.children.splice(index, 1);
        delete child.parent;
        if (this.childrenListeners !== undefined) {
            const event: Group3D.ChildrenEvent = {source: this, child: child, index: index};
            const listeners = this.childrenListeners.slice(0);
            for (let i = 0; i < listeners.length; i++) {
                listeners[i].childRemoved(event);
            }
        }
    }

    public removeAllChildren(): void {
        for (let i = this.children.length - 1; i >= 0; i--) {
            this.removeChild(i);
        }
    }

    /**
     * Adds the children <code>listener</code> in parameter to this group.
     */
    public addChildrenListener(listener: Group3D.ChildrenListener): void {
        if (this.childrenListeners === undefined) {
            this.childrenListeners = [];
        }
        this.childrenListeners.push(listener);
    }

    /**
     * Removes the children <code>listener</code> in parameter from this group.
     */
    public removeChildrenListener(listener: Group3D.ChildrenListener): void {
        if (this.childrenListeners !== undefined) {
            const index = this.childrenListeners.indexOf(listener);
            if (index !== -1) {
                this.childrenListeners.splice(index, 1);
            }
        }
    }

    /**
     * Returns the children listeners of this group.
     */
    public getChildrenListeners(): Group3D.ChildrenListener[] {
        if (this.childrenListeners !== undefined) {
            return this.childrenListeners.slice(0);
        } else {
            return [];
        }
    }

    public setPickable(pickable: boolean): void {
        super.setPickable(pickable);
        for (let i = 0; i < this.children.length; i++) {
            this.children[i].setPickable(pickable);
        }
    }

    public clone(): Group3D {
        const clone = new Group3D();
        this.cloneNodeAttributes(clone);
        return clone;
    }
}

namespace Group3D {
    /** What a group tells its children listeners: the group, the child added or removed and its index. */
    export interface ChildrenEvent {
        source: Group3D;
        child: Node3D;
        index: number;
    }

    /** A listener of the children of a group. */
    export interface ChildrenListener {
        childAdded(event: ChildrenEvent): void;
        childRemoved(event: ChildrenEvent): void;
    }
}

/**
 * Creates a branch group with a children list that may change once a 3D scene is already live.
 * @author Emmanuel Puybaret
 */
class BranchGroup3D extends Group3D {
    public detach(): void {
        if (this.parent instanceof Group3D) {
            this.parent.removeChild(this);
        }
    }

    public clone(): BranchGroup3D {
        const clone = new BranchGroup3D();
        this.cloneNodeAttributes(clone);
        return clone;
    }
}

/**
 * Creates a shared group that may have multiple links parents.
 * @author Emmanuel Puybaret
 */
class SharedGroup3D extends Group3D {
    public clone(): SharedGroup3D {
        const clone = new SharedGroup3D();
        this.cloneNodeAttributes(clone);
        return clone;
    }
}

/**
 * Creates a link that allows to use more than once a shared group in the graph.
 * @author Emmanuel Puybaret
 */
class Link3D extends Node3D {
    private sharedGroup: SharedGroup3D | null;

    public constructor(sharedGroup: SharedGroup3D | null) {
        super();
        this.sharedGroup = sharedGroup;
    }

    public getSharedGroup(): SharedGroup3D | null {
        return this.sharedGroup;
    }

    public setSharedGroup(sharedGroup: SharedGroup3D | null): void {
        this.sharedGroup = sharedGroup;
    }

    public setPickable(pickable: boolean): void {
        super.setPickable(pickable);
        if (this.sharedGroup == null) {
            throw new TypeError("The link has no shared group");
        }
        this.sharedGroup.setPickable(pickable);
    }

    public clone(): Link3D {
        const clone = new Link3D(this.sharedGroup);
        this.cloneNodeAttributes(clone);
        return clone;
    }
}

/**
 * Creates a transform group.
 * @author Emmanuel Puybaret
 */
class TransformGroup3D extends Group3D {
    public static readonly ALLOW_TRANSFORM_WRITE: number = 4;

    private static readonly IDENTITY: Float32Array = mat4.create();

    private readonly transform: Float32Array;

    public constructor(transform?: ArrayLike<number>) {
        super();
        if (transform !== undefined) {
            this.transform = mat4.clone(transform);
        } else {
            this.transform = mat4.create();
        }
    }

    public getTransform(transform: Float32Array): void {
        mat4.copy(transform, this.transform);
    }

    public setTransform(transform: ArrayLike<number>): void {
        // A matrix composed in doubles is rounded to floats once, here, before it is compared with the stored one
        const rounded = mat4.clone(transform);
        if (!TransformGroup3D.areTransformationsEqual(this.transform, rounded)) {
            const oldTransform = mat4.clone(this.transform);
            mat4.copy(this.transform, rounded);
            this.firePropertyChange("TRANSFORM", oldTransform, rounded);
        }
    }

    /**
     * Returns <code>true</code> if transformations in parameter are equal.
     */
    public static areTransformationsEqual(transform1: ArrayLike<number> | undefined, transform2: ArrayLike<number> | undefined): boolean {
        if (transform1 != null
                && transform2 != null
                && transform1.length === transform2.length) {
            for (let i = 0; i < transform1.length; i++) {
                if (transform1[i] !== transform2[i]) {
                    return false;
                }
            }
            return true;
        } else {
            return transform1 === transform2;
        }
    }

    /**
     * Return <code>true</code> if the given <code>transform</code> is identity.
     */
    public static isIdentity(transform: ArrayLike<number>): boolean {
        return mat4.exactEquals(transform, TransformGroup3D.IDENTITY);
    }

    public clone(): TransformGroup3D {
        const clone = new TransformGroup3D(this.transform);
        this.cloneNodeAttributes(clone);
        return clone;
    }
}

/**
 * Creates an appearance to store material attributes, transparency and texture.
 * @author Emmanuel Puybaret
 */
class Appearance3D {
    public static readonly CULL_NONE: number = 0;
    public static readonly CULL_BACK: number = 1;
    public static readonly CULL_FRONT: number = 2;

    private name?: string;
    private propertyChangeSupport?: PropertyChangeSupport;
    private ambientColor?: ArrayLike<number>;
    private emissiveColor?: ArrayLike<number>;
    private diffuseColor?: ArrayLike<number>;
    private specularColor?: ArrayLike<number>;
    private shininess?: number;
    private transparency?: number;
    private illumination?: number;
    private textureImage?: Appearance3D.TextureImage | null;
    private textureCoordinatesGeneration?: Appearance3D.TextureCoordinatesGeneration;
    private textureTransform?: ArrayLike<number>;
    private visible?: boolean;
    private cullFace?: number;
    private backFaceNormalFlip?: boolean;
    /** The name of the entry of the model's archive that holds the texture image, which the loaders set and <code>ModelLoader</code> reads. */
    public imageEntryName?: string;
    /** The appearance this one had before a modification of the piece, which <code>HomePieceOfFurniture3D</code> sets and reads. */
    public defaultAppearance?: Appearance3D;
    /** The cull face this appearance had before the piece was mirrored, which <code>HomePieceOfFurniture3D</code> sets and reads. */
    public defaultCullFace?: number;

    public constructor(name?: string) {
        if (name !== undefined) {
            this.name = name;
        }
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this object.
     */
    public addPropertyChangeListener(listener: PropertyChangeSupport.Listener): void {
        if (this.propertyChangeSupport === undefined) {
            this.propertyChangeSupport = new PropertyChangeSupport(this);
        }
        this.propertyChangeSupport.addPropertyChangeListener(listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this object.
     */
    public removePropertyChangeListener(listener: PropertyChangeSupport.Listener): void {
        if (this.propertyChangeSupport !== undefined) {
            this.propertyChangeSupport.removePropertyChangeListener(listener);
        }
    }

    private firePropertyChange(propertyName: string, oldValue: unknown, newValue: unknown): void {
        if (this.propertyChangeSupport !== undefined) {
            this.propertyChangeSupport.firePropertyChange(propertyName, oldValue, newValue);
        }
    }

    /**
     * Sets the name of this object.
     */
    public setName(name: string | null): void {
        this.name = name == null ? undefined : name;
    }

    /**
     * Returns the name of this appearance.
     */
    public getName(): string | undefined {
        return this.name;
    }

    /**
     * Sets the ambient color of this appearance.
     */
    public setAmbientColor(ambientColor: ArrayLike<number> | undefined): void {
        const oldAmbientColor = this.ambientColor;
        this.ambientColor = ambientColor;
        this.firePropertyChange("AMBIENT_COLOR", oldAmbientColor, ambientColor);
    }

    public getAmbientColor(): ArrayLike<number> | undefined {
        return this.ambientColor;
    }

    /**
     * Sets the emissive color of this appearance.
     */
    public setEmissiveColor(emissiveColor: ArrayLike<number> | undefined): void {
        const oldEmissiveColor = this.emissiveColor;
        this.emissiveColor = emissiveColor;
        this.firePropertyChange("EMISSIVE_COLOR", oldEmissiveColor, emissiveColor);
    }

    public getEmissiveColor(): ArrayLike<number> | undefined {
        return this.emissiveColor;
    }

    /**
     * Sets the diffuse color of this appearance.
     */
    public setDiffuseColor(diffuseColor: ArrayLike<number> | undefined): void {
        const oldDiffuseColor = this.diffuseColor;
        this.diffuseColor = diffuseColor;
        this.firePropertyChange("DIFFUSE_COLOR", oldDiffuseColor, diffuseColor);
    }

    public getDiffuseColor(): ArrayLike<number> | undefined {
        return this.diffuseColor;
    }

    /**
     * Sets the specular color of this appearance.
     */
    public setSpecularColor(specularColor: ArrayLike<number> | undefined): void {
        const oldSpecularColor = this.specularColor;
        this.specularColor = specularColor;
        this.firePropertyChange("SPECULAR_COLOR", oldSpecularColor, specularColor);
    }

    public getSpecularColor(): ArrayLike<number> | undefined {
        return this.specularColor;
    }

    /**
     * Sets the shininess of this appearance.
     */
    public setShininess(shininess: number | undefined): void {
        const newShininess = shininess === undefined ? undefined : Math.max(shininess, 1);
        const oldShininess = this.shininess;
        this.shininess = newShininess;
        this.firePropertyChange("SHININESS", oldShininess, newShininess);
    }

    public getShininess(): number | undefined {
        return this.shininess;
    }

    /**
     * Sets the transparency of this appearance.
     */
    public setTransparency(transparency: number | undefined): void {
        const oldTransparency = this.transparency;
        this.transparency = transparency;
        this.firePropertyChange("TRANSPARENCY", oldTransparency, transparency);
    }

    public getTransparency(): number | undefined {
        return this.transparency;
    }

    public setIllumination(illumination: number | undefined): void {
        const oldIllumination = this.illumination;
        this.illumination = illumination;
        this.firePropertyChange("ILLUMINATION", oldIllumination, illumination);
    }

    public getIllumination(): number | undefined {
        return this.illumination;
    }

    /**
     * Sets the texture image of this appearance.
     */
    public setTextureImage(textureImage: Appearance3D.TextureImage | null | undefined): void {
        if (this.textureImage !== textureImage) {
            const oldTextureImage = this.textureImage;
            this.textureImage = textureImage;
            this.firePropertyChange("TEXTURE_IMAGE", oldTextureImage, textureImage);
        }
    }

    /**
     * Returns the texture image of this appearance.
     */
    public getTextureImage(): Appearance3D.TextureImage | null | undefined {
        return this.textureImage;
    }

    /**
     * Returns true if x is a power of 2.
     */
    public static isPowerOfTwo(x: number): boolean {
        return (x & (x - 1)) === 0;
    }

    /**
     * Returns the closest higher number that is a power of 2.
     */
    public static getNextHighestPowerOfTwo(x: number): number {
        --x;
        for (let i = 1; i < 32; i <<= 1) {
            x = x | x >> i;
        }
        return (x + 1);
    }

    public setTextureCoordinatesGeneration(textureCoordinatesGeneration: Appearance3D.TextureCoordinatesGeneration | undefined): void {
        if (!Appearance3D.areTextureCoordinatesGenerationsEqual(this.textureCoordinatesGeneration, textureCoordinatesGeneration)) {
            const oldTextureCoordinatesGeneration = this.textureCoordinatesGeneration;
            this.textureCoordinatesGeneration = textureCoordinatesGeneration;
            this.firePropertyChange("TEXTURE_COORDINATES_GENERATION", oldTextureCoordinatesGeneration, textureCoordinatesGeneration);
        }
    }

    private static areTextureCoordinatesGenerationsEqual(textureCoordinatesGeneration1: Appearance3D.TextureCoordinatesGeneration | undefined,
                                                         textureCoordinatesGeneration2: Appearance3D.TextureCoordinatesGeneration | undefined): boolean {
        if (textureCoordinatesGeneration1 != null
                && textureCoordinatesGeneration2 != null) {
            const planeS1 = textureCoordinatesGeneration1.planeS;
            const planeS2 = textureCoordinatesGeneration2.planeS;
            if (planeS1 && planeS2
                    && vec4.equals(planeS1, planeS2)) {
                const planeT1 = textureCoordinatesGeneration1.planeT;
                const planeT2 = textureCoordinatesGeneration2.planeT;
                return !!planeT1 && !!planeT2
                    && vec4.equals(planeT1, planeT2);
            }
            return false;
        } else {
            return textureCoordinatesGeneration1 === textureCoordinatesGeneration2;
        }
    }

    public getTextureCoordinatesGeneration(): Appearance3D.TextureCoordinatesGeneration | undefined {
        return this.textureCoordinatesGeneration;
    }

    public setTextureTransform(textureTransform: ArrayLike<number> | undefined): void {
        if (!TransformGroup3D.areTransformationsEqual(this.textureTransform, textureTransform)) {
            const oldTextureTransform = this.textureTransform;
            this.textureTransform = textureTransform;
            this.firePropertyChange("TEXTURE_TRANSFORM", oldTextureTransform, textureTransform);
        }
    }

    public getTextureTransform(): ArrayLike<number> | undefined {
        return this.textureTransform;
    }

    public setVisible(visible: boolean): void {
        const oldVisible = this.visible;
        this.visible = visible;
        this.firePropertyChange("VISIBLE", oldVisible, visible);
    }

    public isVisible(): boolean {
        return this.visible !== false;
    }

    public setCullFace(cullFace: number | undefined): void {
        const oldCullFace = this.cullFace;
        this.cullFace = cullFace;
        this.firePropertyChange("CULL_FACE", oldCullFace, cullFace);
    }

    public getCullFace(): number | undefined {
        return this.cullFace;
    }

    public setBackFaceNormalFlip(backFaceNormalFlip: boolean): void {
        const oldBackFaceNormalFlip = this.backFaceNormalFlip;
        this.backFaceNormalFlip = backFaceNormalFlip;
        this.firePropertyChange("BACK_FACE_NORMAL_FLIP", oldBackFaceNormalFlip, backFaceNormalFlip);
    }

    public getBackFaceNormalFlip(): boolean | undefined {
        return this.backFaceNormalFlip;
    }

    public isBackFaceNormalFlip(): boolean {
        return this.backFaceNormalFlip === true;
    }

    /**
     * Returns a copy of this appearance with the same attributes, and no listener: the listeners of an appearance are those of the shape that displays it.
     */
    public clone(): Appearance3D {
        const clone = new Appearance3D(this.name);
        clone.ambientColor = this.ambientColor;
        clone.emissiveColor = this.emissiveColor;
        clone.diffuseColor = this.diffuseColor;
        clone.specularColor = this.specularColor;
        clone.shininess = this.shininess;
        clone.transparency = this.transparency;
        clone.illumination = this.illumination;
        clone.textureImage = this.textureImage;
        clone.textureCoordinatesGeneration = this.textureCoordinatesGeneration;
        clone.textureTransform = this.textureTransform;
        clone.visible = this.visible;
        clone.cullFace = this.cullFace;
        clone.backFaceNormalFlip = this.backFaceNormalFlip;
        clone.imageEntryName = this.imageEntryName;
        clone.defaultAppearance = this.defaultAppearance;
        clone.defaultCullFace = this.defaultCullFace;
        return clone;
    }
}

namespace Appearance3D {
    /** A texture image: an image with the <code>url</code> it was read from and whether it has a transparent pixel, which the texture manager adds. */
    export type TextureImage = TextureManager.TextureImage | HTMLCanvasElement;

    /** The planes that give the texture coordinates of a vertex from its position. */
    export interface TextureCoordinatesGeneration {
        planeS: Float32Array;
        planeT: Float32Array;
    }
}

/**
 * Creates an indexed 3D geometry array.
 * @author Emmanuel Puybaret
 */
class IndexedGeometryArray3D {
    public vertices: ArrayLike<number>[];
    public vertexIndices: number[];
    public textureCoordinates?: ArrayLike<number>[];
    public textureCoordinateIndices?: number[];
    private readonly textureCoordinatesDefined: boolean;

    public constructor(vertices: ArrayLike<number>[], vertexIndices: number[],
                       textureCoordinates?: ArrayLike<number>[], textureCoordinateIndices?: number[]) {
        this.vertices = vertices;
        this.vertexIndices = vertexIndices;
        this.textureCoordinates = textureCoordinates;
        this.textureCoordinateIndices = textureCoordinateIndices;
        this.textureCoordinatesDefined = this.textureCoordinateIndices != null && this.textureCoordinateIndices.length > 0;
    }

    public hasTextureCoordinates(): boolean {
        return this.textureCoordinatesDefined;
    }

    /**
     * Disposes the vertices and texture coordinates used by this geometry.
     */
    public disposeCoordinates(): void {
        // Keep this.vertices and this.vertexIndices to possibly compute bounds with transformation
        delete this.textureCoordinates;
        delete this.textureCoordinateIndices;
    }
}

/**
 * Creates the 3D geometry of an indexed line array.
 * @author Emmanuel Puybaret
 */
class IndexedLineArray3D extends IndexedGeometryArray3D {
    public constructor(vertices: ArrayLike<number>[], vertexIndices: number[],
                       textureCoordinates?: ArrayLike<number>[], textureCoordinateIndices?: number[]) {
        super(vertices, vertexIndices, textureCoordinates, textureCoordinateIndices);
    }
}

/**
 * Creates the 3D geometry of an indexed triangle array.
 * @author Emmanuel Puybaret
 */
class IndexedTriangleArray3D extends IndexedGeometryArray3D {
    public normals?: ArrayLike<number>[];
    public normalIndices?: number[];

    public constructor(vertices: ArrayLike<number>[], vertexIndices: number[],
                       textureCoordinates?: ArrayLike<number>[], textureCoordinateIndices?: number[],
                       normals?: ArrayLike<number>[], normalIndices?: number[]) {
        super(vertices, vertexIndices, textureCoordinates, textureCoordinateIndices);
        this.normals = normals;
        this.normalIndices = normalIndices;
    }

    /**
     * Disposes the vertices, texture coordinates and normals used by this geometry.
     */
    public disposeCoordinates(): void {
        super.disposeCoordinates();
        delete this.normals;
        delete this.normalIndices;
    }
}

/**
 * Creates a 3D bounding box.
 * @author Emmanuel Puybaret
 */
class BoundingBox3D {
    private readonly lower: Float32Array;
    private readonly upper: Float32Array;

    public constructor(lower?: ArrayLike<number>, upper?: ArrayLike<number>) {
        this.lower = lower !== undefined
            ? vec3.clone(lower)
            : vec3.fromValues(-1.0, -1.0, -1.0);
        this.upper = upper !== undefined
            ? vec3.clone(upper)
            : vec3.fromValues(1.0, 1.0, 1.0);
    }

    /**
     * Returns a copy of the lower point of this bounding box.
     */
    public getLower(p: Float32Array): void {
        vec3.copy(p, this.lower);
    }

    /**
     * Returns a copy of the upper point of this bounding box.
     */
    public getUpper(p: Float32Array): void {
        vec3.copy(p, this.upper);
    }

    /**
     * Returns <code>true</code> if this bounding box is undefined.
     */
    public isEmpty(): boolean {
        return this.lower[0] === Infinity
            && this.lower[1] === Infinity
            && this.lower[2] === Infinity
            && this.upper[0] === -Infinity
            && this.upper[1] === -Infinity
            && this.upper[2] === -Infinity;
    }

    /**
     * Combines this bounding box by the bounds or point given in parameter.
     */
    public combine(bounds: BoundingBox3D | ArrayLike<number>): void {
        if (bounds instanceof BoundingBox3D) {
            for (let i = 0; i < 3; i++) {
                if (this.lower[i] > bounds.lower[i]) {
                    this.lower[i] = bounds.lower[i];
                }
                if (this.upper[i] < bounds.upper[i]) {
                    this.upper[i] = bounds.upper[i];
                }
            }
        } else {
            this.combinePoint(bounds);
        }
    }

    private combinePoint(point: ArrayLike<number>): void {
        for (let i = 0; i < 3; i++) {
            if (this.lower[i] > point[i]) {
                this.lower[i] = point[i];
            }
            if (this.upper[i] < point[i]) {
                this.upper[i] = point[i];
            }
        }
    }

    /**
     * Returns <code>true</code> if the point given in parameter intersects this bounding box.
     */
    public intersect(point: ArrayLike<number>): boolean {
        return !this.isEmpty()
            && point[0] >= this.lower[0]
            && point[0] <= this.upper[0]
            && point[1] >= this.lower[1]
            && point[1] <= this.upper[1]
            && point[2] >= this.lower[2]
            && point[2] <= this.upper[2];
    }

    /**
     * Transforms this bounding box by the given matrix.
     */
    public transform(transform: ArrayLike<number>): void {
        if (!this.isEmpty()) {
            const xUpper = this.upper[0];
            const yUpper = this.upper[1];
            const zUpper = this.upper[2];
            const xLower = this.lower[0];
            const yLower = this.lower[1];
            const zLower = this.lower[2];

            const vector = vec3.fromValues(xUpper, yUpper, zUpper);
            vec3.transformMat4(vector, vector, transform);
            this.upper[0] = vector[0];
            this.upper[1] = vector[1];
            this.upper[2] = vector[2];
            this.lower[0] = vector[0];
            this.lower[1] = vector[1];
            this.lower[2] = vector[2];

            // The other 7 corners, in the order of Java3D's BoundingBox
            const corners = [
                [xLower, yUpper, zUpper], [xLower, yLower, zUpper], [xUpper, yLower, zUpper],
                [xLower, yUpper, zLower], [xUpper, yUpper, zLower], [xLower, yLower, zLower], [xUpper, yLower, zLower]];
            for (let i = 0; i < corners.length; i++) {
                vec3.set(vector, corners[i][0], corners[i][1], corners[i][2]);
                vec3.transformMat4(vector, vector, transform);
                this.combinePoint(vector);
            }
        }
    }

    public clone(): BoundingBox3D {
        return new BoundingBox3D(this.lower, this.upper);
    }
}

/**
 * Creates a 3D box shape.
 * @author Emmanuel Puybaret
 */
class Box3D extends Shape3D {
    public constructor(xdim: number, ydim: number, zdim: number, appearance: Appearance3D) {
        super(
            new IndexedTriangleArray3D([vec3.fromValues(-xdim, -ydim, -zdim),
                                        vec3.fromValues(xdim, -ydim, -zdim),
                                        vec3.fromValues(xdim, -ydim, zdim),
                                        vec3.fromValues(-xdim, -ydim, zdim),
                                        vec3.fromValues(-xdim, ydim, -zdim),
                                        vec3.fromValues(-xdim, ydim, zdim),
                                        vec3.fromValues(xdim, ydim, zdim),
                                        vec3.fromValues(xdim, ydim, -zdim)],
                                       [0, 1, 2, 0, 2, 3,
                                        4, 5, 6, 4, 6, 7,
                                        0, 3, 5, 0, 5, 4,
                                        1, 7, 6, 1, 6, 2,
                                        0, 4, 7, 0, 7, 1,
                                        2, 6, 5, 2, 5, 3],
                                       [vec2.fromValues(0., 0.),
                                        vec2.fromValues(1., 0.),
                                        vec2.fromValues(1., 1.),
                                        vec2.fromValues(0., 1.)],
                                       [0, 1, 2, 0, 2, 3,
                                        3, 0, 1, 3, 1, 2,
                                        0, 1, 2, 0, 2, 3,
                                        1, 2, 3, 1, 3, 0,
                                        1, 2, 3, 1, 3, 0,
                                        1, 2, 3, 1, 3, 0],
                                       [vec3.fromValues(0., -1., 0.),
                                        vec3.fromValues(0., 1., 0.),
                                        vec3.fromValues(-1., 0., 0.),
                                        vec3.fromValues(1., 0., 0.),
                                        vec3.fromValues(0., 0., -1.),
                                        vec3.fromValues(0., 0., 1.)],
                                       [0, 0, 0, 0, 0, 0,
                                        1, 1, 1, 1, 1, 1,
                                        2, 2, 2, 2, 2, 2,
                                        3, 3, 3, 3, 3, 3,
                                        4, 4, 4, 4, 4, 4,
                                        5, 5, 5, 5, 5, 5]),
            appearance);
        this.bounds = new BoundingBox3D(vec3.fromValues(-xdim, -ydim, -zdim), vec3.fromValues(xdim, ydim, zdim));
    }
}

/**
 * Creates data used to build the geometry of a shape.
 * @author Emmanuel Puybaret
 */
class GeometryInfo3D {
    public static readonly TRIANGLE_ARRAY: number = 0;
    public static readonly TRIANGLE_STRIP_ARRAY: number = 1;
    public static readonly TRIANGLE_FAN_ARRAY: number = 2;
    public static readonly QUAD_ARRAY: number = 10;
    public static readonly POLYGON_ARRAY: number = 20;

    private readonly type: number;
    private vertices?: ArrayLike<number>[];
    private coordinatesIndices?: number[];
    private normals?: ArrayLike<number>[];
    private normalIndices?: number[];
    private textureCoordinates?: ArrayLike<number>[];
    private textureCoordinateIndices?: number[];
    private stripCounts?: number[];
    private creaseAngle?: number;
    private generatedNormals: boolean = false;

    /**
     * @param type geometry type
     */
    public constructor(type: number) {
        this.type = type;
    }

    /**
     * Sets the coordinates of the vertices of the geometry.
     */
    public setCoordinates(vertices: ArrayLike<number>[]): void {
        this.vertices = vertices;
    }

    /**
     * Sets the indices of each vertex of the geometry.
     */
    public setCoordinateIndices(coordinatesIndices: number[]): void {
        this.coordinatesIndices = coordinatesIndices;
    }

    /**
     * Sets the coordinates of the normals of the geometry.
     */
    public setNormals(normals: ArrayLike<number>[]): void {
        this.normals = normals;
    }

    /**
     * Sets the indices of each normal of the geometry.
     */
    public setNormalIndices(normalIndices: number[]): void {
        this.normalIndices = normalIndices;
    }

    /**
     * Sets the texture coordinates of the vertices of the geometry.
     */
    public setTextureCoordinates(textureCoordinates: ArrayLike<number>[]): void {
        this.textureCoordinates = textureCoordinates;
    }

    /**
     * Sets the indices of texture coordinates of the geometry.
     */
    public setTextureCoordinateIndices(textureCoordinateIndices: number[]): void {
        this.textureCoordinateIndices = textureCoordinateIndices;
    }

    /**
     * Sets the strip counts of a polygon geometry.
     */
    public setStripCounts(stripCounts: number[]): void {
        this.stripCounts = stripCounts;
    }

    /**
     * Sets the crease angle used to generate the normals of a geometry.
     */
    public setCreaseAngle(creaseAngle: number): void {
        this.creaseAngle = creaseAngle;
    }

    /**
     * Sets whether the normals of the geometry should be generated or not.
     */
    public setGeneratedNormals(generatedNormals: boolean): void {
        this.generatedNormals = generatedNormals;
    }

    /**
     * Generates the normals and their indices for the shape defined by the given vertices and their indices.
     */
    private computeNormals(vertices: ArrayLike<number>[], coordinatesIndices: number[], normals: Float32Array[], normalIndices: number[]): void {
        let creaseAngle: number;
        if (this.creaseAngle === undefined) {
            creaseAngle = 44. * Math.PI / 180.;
        } else {
            creaseAngle = this.creaseAngle;
        }
        // Generate normals
        if (creaseAngle > 0) {
            const faceCount = Math.ceil(coordinatesIndices.length / 3);
            const faceNormals = GeometryInfo3D.getFaceCrossProducts(vertices, coordinatesIndices, faceCount);
            // The corners of each vertex, in the order of their index (a counting sort: those of a vertex start at firstCorner [vertex]), each with the face it belongs to
            // and the normal of that face, in the order they are read in
            const firstCorner = new Int32Array(vertices.length + 1);
            for (let i = 0; i < coordinatesIndices.length; i++) {
                firstCorner[coordinatesIndices[i] + 1]++;
            }
            for (let vertex = 0; vertex < vertices.length; vertex++) {
                firstCorner[vertex + 1] += firstCorner[vertex];
            }
            const cornerFaces = new Int32Array(coordinatesIndices.length);
            const cornerNormals = new Float32Array(3 * coordinatesIndices.length);
            const positions = new Int32Array(coordinatesIndices.length);
            const nextPosition = new Int32Array(firstCorner.subarray(0, vertices.length));
            for (let i = 0; i < coordinatesIndices.length; i++) {
                const face = Math.floor(i / 3);
                const position = nextPosition[coordinatesIndices[i]]++;
                positions[i] = position;
                cornerFaces[position] = face;
                cornerNormals[3 * position] = faceNormals[3 * face];
                cornerNormals[3 * position + 1] = faceNormals[3 * face + 1];
                cornerNormals[3 * position + 2] = faceNormals[3 * face + 2];
            }

            // Adjust the normals of shared vertices belonging to the smoothing group
            const maximumAngle = creaseAngle - 1E-3;
            const limits = GeometryInfo3D.getAngleLimits(maximumAngle);
            const smoothedNormals = new Float32Array(3 * coordinatesIndices.length);
            const pairTable = new Uint8Array(GeometryInfo3D.PAIR_TABLE_CORNERS * GeometryInfo3D.PAIR_TABLE_CORNERS);
            for (let vertex = 0; vertex < vertices.length; vertex++) {
                const count = firstCorner[vertex + 1] - firstCorner[vertex];
                GeometryInfo3D.smoothCornerNormals(cornerFaces, cornerNormals, firstCorner[vertex], count, creaseAngle, maximumAngle, limits, pairTable, smoothedNormals);
            }
            for (let i = 0; i < coordinatesIndices.length; i++) {
                const position = positions[i];
                const normal = vec3.fromValues(smoothedNormals[3 * position], smoothedNormals[3 * position + 1], smoothedNormals[3 * position + 2]);
                if (vec3.squaredLength(normal) !== 0) {
                    vec3.normalize(normal, normal);
                } else {
                    // If smoothing leads to a null normal, use default normal
                    const face = cornerFaces[position];
                    vec3.set(normal, faceNormals[3 * face], faceNormals[3 * face + 1], faceNormals[3 * face + 2]);
                    vec3.normalize(normal, normal);
                }
                // Store the updated normal
                normals.push(normal);
                normalIndices.push(normals.length - 1);
            }
        } else {
            for (let i = 0; i < coordinatesIndices.length; i += 3) {
                const normal = GeometryInfo3D.getFaceNormal(vertices[coordinatesIndices[i]], vertices[coordinatesIndices[i + 1]], vertices[coordinatesIndices[i + 2]]);
                let normalIndex = normals.length - 1;
                if (normals.length === 0
                        || !vec3.exactEquals(normals[normalIndex], normal)) {
                    // Add normal to normals set
                    normals.push(normal);
                    normalIndex++;
                }
                for (let j = 0; j < 3; j++) {
                    normalIndices.push(normalIndex);
                }
            }
        }
    }

    /**
     * Writes into <code>smoothedNormals</code>, for each of the <code>count</code> corners of a vertex that start at <code>first</code> in
     * <code>cornerFaces</code> and <code>cornerNormals</code>, the sum of the normals of the corners of the vertex that belong to its smoothing group: the corner's own
     * face, and the faces whose normal makes with it an angle smaller than the crease angle less 1E-3 (<code>maximumAngle</code>). The corners are added last
     * first, each sum rounded to a float at each addition. The test of two corners is the same both ways (the dot product, the cross product and so its length only
     * change sign): a vertex of up to <code>GeometryInfo3D.PAIR_TABLE_CORNERS</code> corners keeps the answer of each pair in <code>pairTable</code> (0 not made yet,
     * 1 no, 2 yes; that many squared bytes) and makes each test once; a vertex of more corners makes it for each of the two, so that no memory grows with the square of
     * the corners of a vertex.
     */
    private static smoothCornerNormals(cornerFaces: Int32Array, cornerNormals: Float32Array, first: number, count: number, creaseAngle: number, maximumAngle: number,
                                       limits: GeometryInfo3D.AngleLimits | null, pairTable: Uint8Array, smoothedNormals: Float32Array): void {
        const fround = Math.fround;
        const tabled = count <= GeometryInfo3D.PAIR_TABLE_CORNERS;
        if (tabled) {
            pairTable.fill(0, 0, count * count);
        }
        for (let corner = 0; corner < count; corner++) {
            const cornerFace = cornerFaces[first + corner];
            const cornerX = cornerNormals[3 * (first + corner)];
            const cornerY = cornerNormals[3 * (first + corner) + 1];
            const cornerZ = cornerNormals[3 * (first + corner) + 2];
            let x = 0;
            let y = 0;
            let z = 0;
            for (let other = count - 1; other >= 0; other--) {
                const otherX = cornerNormals[3 * (first + other)];
                const otherY = cornerNormals[3 * (first + other) + 1];
                const otherZ = cornerNormals[3 * (first + other) + 2];
                let isSmoothed = cornerFaces[first + other] === cornerFace;
                const known = tabled ? pairTable[corner * count + other] : 0;
                if (known !== 0) {
                    isSmoothed = known === 2;
                } else if (!isSmoothed) {
                    // Take into account only normals of shared vertex with a crease angle
                    // smaller than the given one
                    const dotProduct = otherX * cornerX + otherY * cornerY + otherZ * cornerZ;
                    // Eliminate angles > PI/2 quickly if dotProduct is negative
                    if (dotProduct > 0 || creaseAngle > Math.PI / 2) {
                        const crossX = fround(otherY * cornerZ - otherZ * cornerY);
                        const crossY = fround(otherZ * cornerX - otherX * cornerZ);
                        const crossZ = fround(otherX * cornerY - otherY * cornerX);
                        const crossLength = Math.sqrt(crossX * crossX + crossY * crossY + crossZ * crossZ);
                        isSmoothed = GeometryInfo3D.isAngleBelow(crossLength, dotProduct, maximumAngle, limits);
                    }
                    if (tabled) {
                        pairTable[corner * count + other] = isSmoothed ? 2 : 1;
                        pairTable[other * count + corner] = isSmoothed ? 2 : 1;
                    }
                }
                if (isSmoothed) {
                    x = fround(x + otherX);
                    y = fround(y + otherY);
                    z = fround(z + otherZ);
                }
            }
            smoothedNormals[3 * (first + corner)] = x;
            smoothedNormals[3 * (first + corner) + 1] = y;
            smoothedNormals[3 * (first + corner) + 2] = z;
        }
    }

    /**
     * Returns the cross products of the sides of the faces of the triangles of <code>coordinatesIndices</code> (three indices a face), three floats each,
     * the first side from the second vertex to the third and the second side from the second vertex to the first, each rounded to a float.
     */
    private static getFaceCrossProducts(vertices: ArrayLike<number>[], coordinatesIndices: number[], faceCount: number): Float32Array {
        const faceNormals = new Float32Array(3 * faceCount);
        const vector1 = vec3.create();
        const vector2 = vec3.create();
        const normal = vec3.create();
        for (let face = 0, i = 0; face < faceCount; face++, i += 3) {
            const vertex = vertices[coordinatesIndices[i + 1]];
            vec3.sub(vector1, vertices[coordinatesIndices[i + 2]], vertex);
            vec3.sub(vector2, vertices[coordinatesIndices[i]], vertex);
            vec3.cross(normal, vector1, vector2);
            faceNormals.set(normal, 3 * face);
        }
        return faceNormals;
    }

    /**
     * Returns the two slopes between which the angle of two normals is not told by <code>isAngleBelow</code> without <code>atan2</code>: the tangent of
     * <code>maximumAngle</code> less and more a relative 1E-9, or null when the tangent is not known to that precision (an angle outside [1E-5, PI / 2 - 1E-5]).
     * The slope of an angle moves by a relative 1E-9 when the angle moves by 1E-9 * sin * cos, 1E-14 or more inside that range, about 45 times or more the
     * error of <code>Math.atan2</code> and <code>Math.tan</code> (a few units of 2E-16 a unit of an angle under 4).
     */
    private static getAngleLimits(maximumAngle: number): GeometryInfo3D.AngleLimits | null {
        if (maximumAngle > 1E-5 && maximumAngle < Math.PI / 2 - 1E-5) {
            const slope = Math.tan(maximumAngle);
            return {below: slope * (1 - 1E-9), above: slope * (1 + 1E-9)};
        }
        return null;
    }

    /**
     * Returns whether <code>Math.abs(Math.atan2(crossLength, dotProduct)) < maximumAngle</code>, the angle between two normals of the length of their cross
     * product and their dot product, without calling <code>atan2</code> when the slope <code>crossLength / dotProduct</code> of a positive dot product lies
     * outside <code>limits</code> (<code>getAngleLimits (maximumAngle)</code>): a slope under the lower limit is an angle below, one over the upper limit an angle above.
     */
    private static isAngleBelow(crossLength: number, dotProduct: number, maximumAngle: number, limits: GeometryInfo3D.AngleLimits | null): boolean {
        if (limits != null && dotProduct > 0) {
            if (crossLength < dotProduct * limits.below) {
                return true;
            } else if (crossLength > dotProduct * limits.above) {
                return false;
            }
        }
        return Math.abs(Math.atan2(crossLength, dotProduct)) < maximumAngle;
    }

    /**
     * Returns the unit normal of the face of the vertices <code>p0</code>, <code>p1</code> and <code>p2</code>, computed in <code>float</code> as Java3D's
     * <code>NormalGenerator</code> does with <code>Vector3f</code>: each difference, product, sum and the inverse of the length is rounded to a float.
     * It is the zero vector for a face with no area.
     */
    private static getFaceNormal(p0: ArrayLike<number>, p1: ArrayLike<number>, p2: ArrayLike<number>): Float32Array {
        const fround = Math.fround;
        // (p2 - p1) x (p0 - p1)
        const x1 = fround(p2[0] - p1[0]);
        const y1 = fround(p2[1] - p1[1]);
        const z1 = fround(p2[2] - p1[2]);
        const x2 = fround(p0[0] - p1[0]);
        const y2 = fround(p0[1] - p1[1]);
        const z2 = fround(p0[2] - p1[2]);
        const x = fround(fround(y1 * z2) - fround(z1 * y2));
        const y = fround(fround(x2 * z1) - fround(z2 * x1));
        const z = fround(fround(x1 * y2) - fround(y1 * x2));
        const squaredLength = fround(fround(fround(x * x) + fround(y * y)) + fround(z * z));
        if (squaredLength > 0) {
            const norm = fround(1 / Math.sqrt(squaredLength));
            return vec3.fromValues(fround(x * norm), fround(y * norm), fround(z * norm));
        } else {
            return vec3.create();
        }
    }

    /**
     * Returns an instance of {@link IndexedTriangleArray3D} configured from
     * the geometry data.
     */
    public getIndexedGeometryArray(): IndexedTriangleArray3D {
        if (this.vertices != null && this.coordinatesIndices == null) {
            const coordinatesIndices: number[] = new Array(this.vertices.length);
            this.coordinatesIndices = coordinatesIndices;
            if (this.generatedNormals
                    && (this.creaseAngle === undefined
                        || this.creaseAngle > 0)) {
                // Ensure each coordinate indices are unique otherwise normals might not be computed correctly
                for (let i = 0; i < coordinatesIndices.length; i++) {
                    for (let j = 0; j < this.vertices.length; j++) {
                        if (vec3.exactEquals(this.vertices[i], this.vertices[j])) {
                            coordinatesIndices[i] = j;
                            break;
                        }
                    }
                }
            } else {
                for (let i = 0; i < coordinatesIndices.length; i++) {
                    coordinatesIndices[i] = i;
                }
            }
        }
        const vertices = this.vertices ?? [];
        // The indices of the texture coordinates and normals the triangles are cut with (none when there are no such coordinates); generated normals replace the given ones
        const textureCoordinateIndices = this.textureCoordinates != null
            ? this.textureCoordinateIndices ??= GeometryInfo3D.sequence(this.textureCoordinates.length)
            : [];
        const normalIndices = this.normals != null && !this.generatedNormals
            ? this.normalIndices ??= GeometryInfo3D.sequence(this.normals.length)
            : [];
        let triangleCoordinatesIndices: number[];
        let triangleTextureCoordinateIndices: number[];
        let triangleNormalIndices: number[];
        if (this.type === GeometryInfo3D.POLYGON_ARRAY) {
            triangleCoordinatesIndices = [];
            triangleTextureCoordinateIndices = [];
            triangleNormalIndices = [];
            new Triangulator().triangulate(this.getVertices(), this.getCoordinatesIndices(),
                textureCoordinateIndices, normalIndices, this.stripCounts ?? null,
                triangleCoordinatesIndices, triangleTextureCoordinateIndices, triangleNormalIndices);
        } else if (this.type === GeometryInfo3D.QUAD_ARRAY) {
            const coordinatesIndices = this.getCoordinatesIndices();
            triangleCoordinatesIndices = [];
            triangleTextureCoordinateIndices = [];
            triangleNormalIndices = [];
            for (let i = 0; i < coordinatesIndices.length; i += 4) {
                triangleCoordinatesIndices.push(coordinatesIndices[i]);
                triangleCoordinatesIndices.push(coordinatesIndices[i + 1]);
                triangleCoordinatesIndices.push(coordinatesIndices[i + 2]);
                triangleCoordinatesIndices.push(coordinatesIndices[i + 2]);
                triangleCoordinatesIndices.push(coordinatesIndices[i + 3]);
                triangleCoordinatesIndices.push(coordinatesIndices[i]);
                if (this.textureCoordinateIndices != null) {
                    triangleTextureCoordinateIndices.push(this.textureCoordinateIndices[i]);
                    triangleTextureCoordinateIndices.push(this.textureCoordinateIndices[i + 1]);
                    triangleTextureCoordinateIndices.push(this.textureCoordinateIndices[i + 2]);
                    triangleTextureCoordinateIndices.push(this.textureCoordinateIndices[i + 2]);
                    triangleTextureCoordinateIndices.push(this.textureCoordinateIndices[i + 3]);
                    triangleTextureCoordinateIndices.push(this.textureCoordinateIndices[i]);
                }
                if (this.normalIndices != null) {
                    triangleNormalIndices.push(this.normalIndices[i]);
                    triangleNormalIndices.push(this.normalIndices[i + 1]);
                    triangleNormalIndices.push(this.normalIndices[i + 2]);
                    triangleNormalIndices.push(this.normalIndices[i + 2]);
                    triangleNormalIndices.push(this.normalIndices[i + 3]);
                    triangleNormalIndices.push(this.normalIndices[i]);
                }
            }
        } else if (this.type === GeometryInfo3D.TRIANGLE_STRIP_ARRAY) {
            const coordinatesIndices = this.getCoordinatesIndices();
            const stripCounts = this.getStripCounts();
            triangleCoordinatesIndices = [];
            triangleTextureCoordinateIndices = [];
            triangleNormalIndices = [];
            for (let i = 0, index = 0; i < stripCounts.length; i++) {
                const stripCount = stripCounts[i];
                for (let k = 0; k < stripCount - 2; k++) {
                    const nextVertexIndex = index + (k % 2 === 0 ? k + 1 : k + 2);
                    const nextNextVertexIndex = index + (k % 2 === 0 ? k + 2 : k + 1);
                    triangleCoordinatesIndices.push(coordinatesIndices[index + k]);
                    triangleCoordinatesIndices.push(coordinatesIndices[nextVertexIndex]);
                    triangleCoordinatesIndices.push(coordinatesIndices[nextNextVertexIndex]);
                    if (this.textureCoordinateIndices != null) {
                        triangleTextureCoordinateIndices.push(this.textureCoordinateIndices[index + k]);
                        triangleTextureCoordinateIndices.push(this.textureCoordinateIndices[nextVertexIndex]);
                        triangleTextureCoordinateIndices.push(this.textureCoordinateIndices[nextNextVertexIndex]);
                    }
                    if (this.normalIndices != null) {
                        triangleNormalIndices.push(this.normalIndices[index + k]);
                        triangleNormalIndices.push(this.normalIndices[nextVertexIndex]);
                        triangleNormalIndices.push(this.normalIndices[nextNextVertexIndex]);
                    }
                }
                index += stripCount;
            }
        } else if (this.type === GeometryInfo3D.TRIANGLE_FAN_ARRAY) {
            const coordinatesIndices = this.getCoordinatesIndices();
            const stripCounts = this.getStripCounts();
            triangleCoordinatesIndices = [];
            triangleTextureCoordinateIndices = [];
            triangleNormalIndices = [];
            for (let i = 0, index = 0; i < stripCounts.length; i++) {
                const stripCount = stripCounts[i];
                for (let k = 0; k < stripCount - 2; k++) {
                    triangleCoordinatesIndices.push(coordinatesIndices[index]);
                    triangleCoordinatesIndices.push(coordinatesIndices[index + k + 1]);
                    triangleCoordinatesIndices.push(coordinatesIndices[index + k + 2]);
                    if (this.textureCoordinateIndices != null) {
                        triangleTextureCoordinateIndices.push(this.textureCoordinateIndices[index]);
                        triangleTextureCoordinateIndices.push(this.textureCoordinateIndices[index + k + 1]);
                        triangleTextureCoordinateIndices.push(this.textureCoordinateIndices[index + k + 2]);
                    }
                    if (this.normalIndices != null) {
                        triangleNormalIndices.push(this.normalIndices[index]);
                        triangleNormalIndices.push(this.normalIndices[index + k + 1]);
                        triangleNormalIndices.push(this.normalIndices[index + k + 2]);
                    }
                }
                index += stripCount;
            }
        } else {
            triangleCoordinatesIndices = this.vertices != null ? this.getCoordinatesIndices() : [];
            triangleTextureCoordinateIndices = textureCoordinateIndices;
            triangleNormalIndices = normalIndices;
        }

        let normals: ArrayLike<number>[] | undefined;
        if (this.generatedNormals) {
            const generatedNormals: Float32Array[] = [];
            triangleNormalIndices = [];
            this.computeNormals(vertices, triangleCoordinatesIndices, generatedNormals, triangleNormalIndices);
            normals = generatedNormals;
        } else {
            normals = this.normals;
        }

        return new IndexedTriangleArray3D(vertices, triangleCoordinatesIndices,
            this.textureCoordinates, triangleTextureCoordinateIndices,
            normals, triangleNormalIndices);
    }

    private static sequence(length: number): number[] {
        const indices: number[] = new Array(length);
        for (let i = 0; i < length; i++) {
            indices[i] = i;
        }
        return indices;
    }

    private getVertices(): ArrayLike<number>[] {
        if (this.vertices === undefined) {
            throw new IllegalStateError("The coordinates of the geometry are not set");
        }
        return this.vertices;
    }

    private getCoordinatesIndices(): number[] {
        if (this.coordinatesIndices === undefined) {
            throw new IllegalStateError("The coordinates of the geometry are not set");
        }
        return this.coordinatesIndices;
    }

    private getStripCounts(): number[] {
        if (this.stripCounts === undefined) {
            throw new IllegalStateError("The strip counts of the geometry are not set");
        }
        return this.stripCounts;
    }
}

namespace GeometryInfo3D {
    /** The most corners of a vertex whose pairs are decided once and kept (a table of 64 KB); a vertex of more corners decides each pair twice. */
    export const PAIR_TABLE_CORNERS = 256;

    /** The two slopes between which the angle of two normals is told only by <code>atan2</code>. */
    export interface AngleLimits {
        below: number;
        above: number;
    }
}

/**
 * Creates an IncorrectFormat3DException instance.
 */
class IncorrectFormat3DException {
    public message: string;

    public constructor(message: string) {
        this.message = message;
    }
}
