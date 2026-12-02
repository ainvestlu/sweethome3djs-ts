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
 * A factory that specifies how to create the views displayed in Sweet Home 3D.
 * @author Emmanuel Puybaret
 * @class
 */
interface ViewFactory {
    /**
     * Returns a new view that displays furniture <code>catalog</code>.
     * @param {FurnitureCatalog} catalog
     * @param {UserPreferences} preferences
     * @param {FurnitureCatalogController} furnitureCatalogController
     * @return {Object}
     */
    createFurnitureCatalogView(catalog: FurnitureCatalog, preferences: UserPreferences | null, furnitureCatalogController: FurnitureCatalogController): View;

    /**
     * Returns a new view that displays <code>home</code> furniture list.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {FurnitureController} furnitureController
     * @return {Object}
     */
    createFurnitureView(home: Home, preferences: UserPreferences, furnitureController: FurnitureController): View;

    /**
     * Returns a new view that displays <code>home</code> on a plan.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {PlanController} planController
     * @return {Object}
     */
    createPlanView(home: Home, preferences: UserPreferences, planController: PlanController): PlanView;

    /**
     * Returns a new view that displays <code>home</code> in 3D.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {HomeController3D} homeController3D
     * @return {Object}
     */
    createView3D(home: Home, preferences: UserPreferences, homeController3D: HomeController3D): View;

    /**
     * Returns a new view that displays <code>home</code> and its sub views.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {HomeController} homeController
     * @return {Object}
     */
    createHomeView(home: Home, preferences: UserPreferences, homeController: HomeController): HomeView;

    /**
     * Returns a new view that displays a wizard.
     * @param {UserPreferences} preferences
     * @param {WizardController} wizardController
     * @return {Object}
     */
    createWizardView(preferences: UserPreferences, wizardController: WizardController): DialogView;

    /**
     * Returns a new view that displays the different steps that helps the user to choose a background image.
     * @param {BackgroundImage} backgroundImage
     * @param {UserPreferences} preferences
     * @param {BackgroundImageWizardController} backgroundImageWizardController
     * @return {Object}
     */
    createBackgroundImageWizardStepsView(backgroundImage: BackgroundImage | null, preferences: UserPreferences, backgroundImageWizardController: BackgroundImageWizardController): View;

    /**
     * Returns a new view that displays the different steps that helps the user to import furniture.
     * @param {CatalogPieceOfFurniture} piece
     * @param {string} modelName
     * @param {boolean} importHomePiece
     * @param {UserPreferences} preferences
     * @param {ImportedFurnitureWizardController} importedFurnitureWizardController
     * @return {Object}
     */
    createImportedFurnitureWizardStepsView(piece: CatalogPieceOfFurniture | null, modelName: string | null, importHomePiece: boolean, preferences: UserPreferences, importedFurnitureWizardController: ImportedFurnitureWizardController): ImportedFurnitureWizardStepsView;

    /**
     * Returns a new view that displays the different steps that helps the user to import a texture.
     * @param {CatalogTexture} texture
     * @param {string} textureName
     * @param {UserPreferences} preferences
     * @param {ImportedTextureWizardController} importedTextureWizardController
     * @return {Object}
     */
    createImportedTextureWizardStepsView(texture: CatalogTexture | null, textureName: string | null, preferences: UserPreferences, importedTextureWizardController: ImportedTextureWizardController): View;

    /**
     * Returns a new view that displays message for a threaded task.
     * @param {string} taskMessage
     * @param {UserPreferences} userPreferences
     * @param {ThreadedTaskController} threadedTaskController
     * @return {Object}
     */
    createThreadedTaskView(taskMessage: string, userPreferences: UserPreferences, threadedTaskController: ThreadedTaskController): ThreadedTaskView;

    /**
     * Returns a new view that edits user preferences.
     * @param {UserPreferences} preferences
     * @param {UserPreferencesController} userPreferencesController
     * @return {Object}
     */
    createUserPreferencesView(preferences: UserPreferences, userPreferencesController: UserPreferencesController): DialogView;

    /**
     * Returns a new view that edits level values.
     * @param {UserPreferences} preferences
     * @param {LevelController} levelController
     * @return {Object}
     */
    createLevelView(preferences: UserPreferences, levelController: LevelController): DialogView;

    /**
     * Returns a new view that edits furniture values.
     * @param {UserPreferences} preferences
     * @param {HomeFurnitureController} homeFurnitureController
     * @return {Object}
     */
    createHomeFurnitureView(preferences: UserPreferences, homeFurnitureController: HomeFurnitureController): DialogView;

    /**
     * Returns a new view that edits wall values.
     * @param {UserPreferences} preferences
     * @param {WallController} wallController
     * @return {Object}
     */
    createWallView(preferences: UserPreferences, wallController: WallController): DialogView;

    /**
     * Returns a new view that edits room values.
     * @param {UserPreferences} preferences
     * @param {RoomController} roomController
     * @return {Object}
     */
    createRoomView(preferences: UserPreferences, roomController: RoomController): DialogView;

    /**
     * Returns a new view that edits polyline values.
     * @param {UserPreferences} preferences
     * @param {PolylineController} polylineController
     * @return {Object}
     */
    createPolylineView(preferences: UserPreferences, polylineController: PolylineController): DialogView;

    /**
     * Returns a new view that edits dimension line values.
     * @param {boolean} modification
     * @param {UserPreferences} preferences
     * @param {DimensionLineController} dimensionLineController
     * @return {Object}
     */
    createDimensionLineView(modification: boolean, preferences: UserPreferences, dimensionLineController: DimensionLineController): DialogView;

    /**
     * Returns a new view that edits label values.
     * @param {boolean} modification
     * @param {UserPreferences} preferences
     * @param {LabelController} labelController
     * @return {Object}
     */
    createLabelView(modification: boolean, preferences: UserPreferences, labelController: LabelController): DialogView;

    /**
     * Returns a new view that edits compass values.
     * @param {UserPreferences} preferences
     * @param {CompassController} compassController
     * @return {Object}
     */
    createCompassView(preferences: UserPreferences, compassController: CompassController): DialogView;

    /**
     * Returns a new view that edits observer camera values.
     * @param {UserPreferences} preferences
     * @param {ObserverCameraController} home3DAttributesController
     * @return {Object}
     */
    createObserverCameraView(preferences: UserPreferences, home3DAttributesController: ObserverCameraController): DialogView;

    /**
     * Returns a new view that edits 3D attributes.
     * @param {UserPreferences} preferences
     * @param {Home3DAttributesController} home3DAttributesController
     * @return {Object}
     */
    createHome3DAttributesView(preferences: UserPreferences, home3DAttributesController: Home3DAttributesController): DialogView;

    /**
     * Returns a new view that edits the texture of its controller.
     * @param {UserPreferences} preferences
     * @param {TextureChoiceController} textureChoiceController
     * @return {Object}
     */
    createTextureChoiceView(preferences: UserPreferences, textureChoiceController: TextureChoiceController): TextureChoiceView;

    /**
     * Returns a new view that edits the baseboard of its controller.
     * @param {UserPreferences} preferences
     * @param {BaseboardChoiceController} baseboardChoiceController
     * @return {Object}
     */
    createBaseboardChoiceView(preferences: UserPreferences, baseboardChoiceController: BaseboardChoiceController): View;

    /**
     * Returns a new view that edits the materials of its controller.
     * @param {UserPreferences} preferences
     * @param {ModelMaterialsController} modelMaterialsController
     * @return {Object}
     */
    createModelMaterialsView(preferences: UserPreferences, modelMaterialsController: ModelMaterialsController): View;

    /**
     * Creates a new view that edits page setup.
     * @param {UserPreferences} preferences
     * @param {PageSetupController} pageSetupController
     * @return {Object}
     */
    createPageSetupView(preferences: UserPreferences, pageSetupController: PageSetupController): DialogView;

    /**
     * Returns a new view that displays home print preview.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {HomeController} homeController
     * @param {PrintPreviewController} printPreviewController
     * @return {Object}
     */
    createPrintPreviewView(home: Home, preferences: UserPreferences, homeController: HomeController, printPreviewController: PrintPreviewController): DialogView;

    /**
     * Returns a new view able to compute a photo realistic image of a home.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {PhotoController} photoController
     * @return {Object}
     */
    createPhotoView(home: Home, preferences: UserPreferences, photoController: PhotoController): DialogView;

    /**
     * Returns a new view able to compute a photos of a home from its stored points of view.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {PhotosController} photosController
     * @return {Object}
     */
    createPhotosView(home: Home, preferences: UserPreferences, photosController: PhotosController): DialogView;

    /**
     * Returns a new view able to compute a 3D video of a home.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {VideoController} videoController
     * @return {Object}
     */
    createVideoView(home: Home, preferences: UserPreferences, videoController: VideoController): DialogView;
}

