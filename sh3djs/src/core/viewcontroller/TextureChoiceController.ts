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

    /*private*/ textureChoiceView: TextureChoiceView;

    /*private*/ texture: HomeTexture;

    public constructor(title?: any, fitAreaText?: any, rotationSupported?: any, preferences?: any, viewFactory?: any, contentManager?: any) {
        if (((typeof title === 'string') || title === null) && ((typeof fitAreaText === 'string') || fitAreaText === null) && ((typeof rotationSupported === 'boolean') || rotationSupported === null) && ((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && ((contentManager != null && (contentManager.constructor != null && contentManager.constructor["__interfaces"] != null && contentManager.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || contentManager === null)) {
            let __args = arguments;
            if (this.title === undefined) { this.title = null; } 
            if (this.fitAreaText === undefined) { this.fitAreaText = null; } 
            if (this.rotationSupported === undefined) { this.rotationSupported = false; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.textureChoiceView === undefined) { this.textureChoiceView = null; } 
            if (this.texture === undefined) { this.texture = null; } 
            this.title = title;
            this.fitAreaText = fitAreaText;
            this.rotationSupported = rotationSupported;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.contentManager = contentManager;
            this.propertyChangeSupport = new PropertyChangeSupport(this);
        } else if (((typeof title === 'string') || title === null) && ((typeof fitAreaText === 'boolean') || fitAreaText === null) && ((rotationSupported != null && rotationSupported instanceof <any>UserPreferences) || rotationSupported === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || viewFactory === null) && contentManager === undefined) {
            let __args = arguments;
            let rotationSupported: any = __args[1];
            let preferences: any = __args[2];
            let viewFactory: any = __args[3];
            let contentManager: any = __args[4];
            {
                let __args = arguments;
                let fitAreaText: any = null;
                if (this.title === undefined) { this.title = null; } 
                if (this.fitAreaText === undefined) { this.fitAreaText = null; } 
                if (this.rotationSupported === undefined) { this.rotationSupported = false; } 
                if (this.preferences === undefined) { this.preferences = null; } 
                if (this.viewFactory === undefined) { this.viewFactory = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
                if (this.textureChoiceView === undefined) { this.textureChoiceView = null; } 
                if (this.texture === undefined) { this.texture = null; } 
                this.title = title;
                this.fitAreaText = fitAreaText;
                this.rotationSupported = rotationSupported;
                this.preferences = preferences;
                this.viewFactory = viewFactory;
                this.contentManager = contentManager;
                this.propertyChangeSupport = new PropertyChangeSupport(this);
            }
            if (this.title === undefined) { this.title = null; } 
            if (this.fitAreaText === undefined) { this.fitAreaText = null; } 
            if (this.rotationSupported === undefined) { this.rotationSupported = false; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.textureChoiceView === undefined) { this.textureChoiceView = null; } 
            if (this.texture === undefined) { this.texture = null; } 
        } else if (((typeof title === 'string') || title === null) && ((fitAreaText != null && fitAreaText instanceof <any>UserPreferences) || fitAreaText === null) && ((rotationSupported != null && (rotationSupported.constructor != null && rotationSupported.constructor["__interfaces"] != null && rotationSupported.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || rotationSupported === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || preferences === null) && viewFactory === undefined && contentManager === undefined) {
            let __args = arguments;
            let preferences: any = __args[1];
            let viewFactory: any = __args[2];
            let contentManager: any = __args[3];
            {
                let __args = arguments;
                let rotationSupported: any = true;
                {
                    let __args = arguments;
                    let fitAreaText: any = null;
                    if (this.title === undefined) { this.title = null; } 
                    if (this.fitAreaText === undefined) { this.fitAreaText = null; } 
                    if (this.rotationSupported === undefined) { this.rotationSupported = false; } 
                    if (this.preferences === undefined) { this.preferences = null; } 
                    if (this.viewFactory === undefined) { this.viewFactory = null; } 
                    if (this.contentManager === undefined) { this.contentManager = null; } 
                    if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
                    if (this.textureChoiceView === undefined) { this.textureChoiceView = null; } 
                    if (this.texture === undefined) { this.texture = null; } 
                    this.title = title;
                    this.fitAreaText = fitAreaText;
                    this.rotationSupported = rotationSupported;
                    this.preferences = preferences;
                    this.viewFactory = viewFactory;
                    this.contentManager = contentManager;
                    this.propertyChangeSupport = new PropertyChangeSupport(this);
                }
                if (this.title === undefined) { this.title = null; } 
                if (this.fitAreaText === undefined) { this.fitAreaText = null; } 
                if (this.rotationSupported === undefined) { this.rotationSupported = false; } 
                if (this.preferences === undefined) { this.preferences = null; } 
                if (this.viewFactory === undefined) { this.viewFactory = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
                if (this.textureChoiceView === undefined) { this.textureChoiceView = null; } 
                if (this.texture === undefined) { this.texture = null; } 
            }
            if (this.title === undefined) { this.title = null; } 
            if (this.fitAreaText === undefined) { this.fitAreaText = null; } 
            if (this.rotationSupported === undefined) { this.rotationSupported = false; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.textureChoiceView === undefined) { this.textureChoiceView = null; } 
            if (this.texture === undefined) { this.texture = null; } 
        } else throw new Error('invalid overload');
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

    public importTexture$() {
        new ImportedTextureWizardController(this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
    }

    public importTexture$java_lang_String(textureName: string) {
        new ImportedTextureWizardController(textureName, this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
    }

    /**
     * Controls the import of a texture with a given name.
     * @param {string} textureName
     */
    public importTexture(textureName?: any) {
        if (((typeof textureName === 'string') || textureName === null)) {
            return <any>this.importTexture$java_lang_String(textureName);
        } else if (textureName === undefined) {
            return <any>this.importTexture$();
        } else throw new Error('invalid overload');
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



