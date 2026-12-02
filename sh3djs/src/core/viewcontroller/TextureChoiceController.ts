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
 * @param {string} title
 * @param {string} fitAreaText
 * @param {boolean} rotationSupported
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @class
 */
class TextureChoiceController implements Controller {
    static MAX_RECENT_TEXTURES: number = 15;

    /*private*/ title: string;

    /*private*/ fitAreaText: string;

    /*private*/ rotationSupported: boolean;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ textureChoiceView: TextureChoiceView = null;

    /*private*/ texture: HomeTexture = null;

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

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): TextureChoiceView {
        if (this.textureChoiceView == null){
            this.textureChoiceView = this.viewFactory.createTextureChoiceView(this.preferences, this);
        }
        return this.textureChoiceView;
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public addPropertyChangeListener(property: any, listener: Home.Listener) {
        this.propertyChangeSupport.addPropertyChangeListener(/* name */property, listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public removePropertyChangeListener(property: any, listener: PropertyChangeListener) {
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Sets the texture displayed by view and fires a <code>PropertyChangeEvent</code>.
     * @param {HomeTexture} texture
     */
    public setTexture(texture: HomeTexture | null) {
        if (this.texture !== texture && (texture == null || !texture.equals(this.texture))){
            const oldTexture: HomeTexture = this.texture;
            this.texture = texture;
            this.propertyChangeSupport.firePropertyChange(/* name */"TEXTURE", oldTexture, texture);
        }
    }

    /**
     * Returns the texture displayed by view.
     * @return {HomeTexture}
     */
    public getTexture(): HomeTexture {
        return this.texture;
    }

    /**
     * Returns the text that should be displayed as texture choice dialog title.
     * @return {string}
     */
    public getDialogTitle(): string {
        return this.title;
    }

    /**
     * Returns the text that should be displayed if fit area option is supported.
     * @return {string}
     */
    public getFitAreaText(): string {
        return this.fitAreaText;
    }

    /**
     * Returns <code>true</code> if the rotation of the edited texture is supported.
     * @return {boolean}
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

    /**
     * Controls the modification of a texture.
     * @param {CatalogTexture} texture
     */
    public modifyTexture(texture: CatalogTexture) {
        new ImportedTextureWizardController(texture, this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
    }

    /**
     * Controls the deletion of a texture.
     * @param {CatalogTexture} texture
     */
    public deleteTexture(texture: CatalogTexture) {
        if (this.getView().confirmDeleteSelectedCatalogTexture()){
            this.preferences.getTexturesCatalog().delete(texture);
        }
    }

    /**
     * Adds the given <code>texture</code> to the recent textures set.
     * @param {Object} texture
     */
    public addRecentTexture(texture: TextureImage) {
        const recentTextures: Array<TextureImage> = <any>(this.preferences.getRecentTextures().slice(0));
        for(let i: number = 0; i < /* size */(<number>recentTextures.length); i++) {{
            const recentTexture: TextureImage = /* get */recentTextures[i];
            const recentImage: Content = recentTexture.getImage();
            if (recentImage == null) {
                // Java calls recentTexture.getImage().equals(...) (defect 317)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Content.equals(Object)" because the return value of "com.eteks.sweethome3d.model.TextureImage.getImage()" is null');
            }
            if ((<any>recentImage).equals(texture.getImage())){
                if (i === 0){
                    return;
                } else {
                    /* remove */recentTextures.splice(i, 1)[0];
                    break;
                }
            }
        };}
        /* add */recentTextures.splice(0, 0, texture);
        while((/* size */(<number>recentTextures.length) > TextureChoiceController.MAX_RECENT_TEXTURES)) {{
            /* remove */recentTextures.splice(/* size */(<number>recentTextures.length) - 1, 1)[0];
        }};
        this.preferences.setRecentTextures(recentTextures);
    }
}
TextureChoiceController["__class"] = "com.eteks.sweethome3d.viewcontroller.TextureChoiceController";
TextureChoiceController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace TextureChoiceController {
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




