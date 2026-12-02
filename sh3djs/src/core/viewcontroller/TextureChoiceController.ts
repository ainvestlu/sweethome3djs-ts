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
 * A MVC controller for texture choice.
 * @author Emmanuel Puybaret
 */
class TextureChoiceController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.TextureChoiceController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private static readonly MAX_RECENT_TEXTURES = 15;

    private readonly title: string | null;

    private readonly fitAreaText: string | null;

    private readonly rotationSupported: boolean;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly contentManager: ContentManager | null;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private textureChoiceView: TextureChoiceView | null = null;

    private texture: HomeTexture | null = null;

    /** @java TextureChoiceController(java.lang.String,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager) */
    public constructor(...args: TextureChoiceController.TitleArguments);
    /** @java TextureChoiceController(java.lang.String,boolean,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager) */
    public constructor(...args: TextureChoiceController.RotationArguments);
    /** @java TextureChoiceController(java.lang.String,java.lang.String,boolean,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager) */
    public constructor(...args: TextureChoiceController.FitAreaArguments);
    public constructor(...args: TextureChoiceController.Arguments) {
        // form 2 (docs/AUDIT.md): the shorter shapes are this(...) calls with true for the rotation and null for the fit area text (TCC:53-66)
        if (args.length === 4) {
            const [title, preferences, viewFactory, contentManager] = args;
            this.title = title;
            this.fitAreaText = null;
            this.rotationSupported = true;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.contentManager = contentManager;
        } else if (args.length === 5) {
            const [title, rotationSupported, preferences, viewFactory, contentManager] = args;
            this.title = title;
            this.fitAreaText = null;
            this.rotationSupported = rotationSupported;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.contentManager = contentManager;
        } else {
            const [title, fitAreaText, rotationSupported, preferences, viewFactory, contentManager] = args;
            this.title = title;
            this.fitAreaText = fitAreaText;
            this.rotationSupported = rotationSupported;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.contentManager = contentManager;
        }
        this.propertyChangeSupport = new PropertyChangeSupport(this);
    }

    /** Returns the view associated with this controller. */
    public getView(): TextureChoiceView {
        if (this.textureChoiceView == null) {
            this.textureChoiceView = this.viewFactory.createTextureChoiceView(this.preferences, this);
        }
        return this.textureChoiceView;
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: TextureChoiceController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.TextureChoiceController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: TextureChoiceController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.TextureChoiceController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /** Sets the texture displayed by view and fires a <code>PropertyChangeEvent</code>. */
    public setTexture(texture: HomeTexture | null): void {
        if (this.texture !== texture && (texture == null || !texture.equals(this.texture))) {
            const oldTexture = this.texture;
            this.texture = texture;
            this.propertyChangeSupport.firePropertyChange("TEXTURE", oldTexture, texture);
        }
    }

    /** Returns the texture displayed by view. */
    public getTexture(): HomeTexture | null {
        return this.texture;
    }

    /** Returns the text that should be displayed as texture choice dialog title. */
    public getDialogTitle(): string | null {
        return this.title;
    }

    /**
     * Returns the text that should be displayed if fit area option is supported.
     * @since 7.0
     */
    public getFitAreaText(): string | null {
        return this.fitAreaText;
    }

    /**
     * Returns <code>true</code> if the rotation of the edited texture is supported.
     * @since 4.4
     */
    public isRotationSupported(): boolean {
        return this.rotationSupported;
    }

    /**
     * Controls texture import.
     * @java importTexture()
     */
    public importTexture(): void;
    /**
     * Controls the import of a texture with a given name.
     * @java importTexture(java.lang.String)
     */
    public importTexture(textureName: string | null): void;
    public importTexture(...args: [] | [textureName: string | null]): void {
        if (args.length === 0) {
            new ImportedTextureWizardController(this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
        } else {
            const [textureName] = args;
            new ImportedTextureWizardController(textureName, this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
        }
    }

    /** Controls the modification of a texture. */
    public modifyTexture(texture: CatalogTexture): void {
        new ImportedTextureWizardController(texture, this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
    }

    /** Controls the deletion of a texture. */
    public deleteTexture(texture: CatalogTexture): void {
        if (this.getView().confirmDeleteSelectedCatalogTexture()) {
            this.preferences.getTexturesCatalog().delete(texture);
        }
    }

    /**
     * Adds the given <code>texture</code> to the recent textures set.
     * @since 4.4
     */
    public addRecentTexture(texture: TextureImage | null): void {
        const recentTextures: TextureImage[] = this.preferences.getRecentTextures().slice(0);
        for (let i = 0; i < recentTextures.length; i++) {
            // Java evaluates recentTexture.getImage(), then the argument texture.getImage(), and only then calls equals on the first
            // (defect 317: the null checks follow that order)
            const recentImage = recentTextures[i].getImage();
            if (texture == null) {
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.TextureImage.getImage()" because "texture" is null');
            }
            const image = texture.getImage();
            if (recentImage == null) {
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Content.equals(Object)" because the return value of "com.eteks.sweethome3d.model.TextureImage.getImage()" is null');
            }
            if (TextureChoiceController.sameContent(recentImage, image)) {
                if (i === 0) {
                    return;
                } else {
                    recentTextures.splice(i, 1);
                    break;
                }
            }
        }
        recentTextures.splice(0, 0, texture as TextureImage);
        // Remove trailing recent textures
        while (recentTextures.length > TextureChoiceController.MAX_RECENT_TEXTURES) {
            recentTextures.splice(recentTextures.length - 1, 1);
        }
        this.preferences.setRecentTextures(recentTextures);
    }

    /** Java's <code>content.equals(other)</code>: the content's own <code>equals</code>, else Object's (the same reference). */
    private static sameContent(content: Content, other: Content | null): boolean {
        const equatable = content as { equals?: (other: unknown) => boolean };
        return typeof equatable.equals === "function" ? equatable.equals(other) : content === other;
    }
}

namespace TextureChoiceController {
    /** The property that may be edited by the view associated to this controller. */
    export type Property = "TEXTURE";

    /** TCC:53. */
    export type TitleArguments = [title: string | null, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null];

    /** TCC:60. */
    export type RotationArguments = [title: string | null, rotationSupported: boolean, preferences: UserPreferences, viewFactory: ViewFactory,
        contentManager: ContentManager | null];

    /** TCC:68. */
    export type FitAreaArguments = [title: string | null, fitAreaText: string | null, rotationSupported: boolean, preferences: UserPreferences,
        viewFactory: ViewFactory, contentManager: ContentManager | null];

    /** The arguments of any of the constructors. */
    export type Arguments = TitleArguments | RotationArguments | FitAreaArguments;
}
