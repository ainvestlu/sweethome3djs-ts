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
     */
    createFurnitureCatalogView(catalog: FurnitureCatalog, preferences: UserPreferences | null, furnitureCatalogController: FurnitureCatalogController): View;

    /**
     * Returns a new view that displays <code>home</code> furniture list.
     */
    createFurnitureView(home: Home, preferences: UserPreferences, furnitureController: FurnitureController): View;

    /**
     * Returns a new view that displays <code>home</code> on a plan.
     */
    createPlanView(home: Home, preferences: UserPreferences, planController: PlanController): PlanView;

    /**
     * Returns a new view that displays <code>home</code> in 3D.
     */
    createView3D(home: Home, preferences: UserPreferences, homeController3D: HomeController3D): View;

    /**
     * Returns a new view that displays <code>home</code> and its sub views.
     */
    createHomeView(home: Home, preferences: UserPreferences, homeController: HomeController): HomeView;

    /**
     * Returns a new view that displays a wizard.
     */
    createWizardView(preferences: UserPreferences, wizardController: WizardController): DialogView;

    /**
     * Returns a new view that displays the different steps that helps the user to choose a background image.
     */
    createBackgroundImageWizardStepsView(backgroundImage: BackgroundImage | null, preferences: UserPreferences, backgroundImageWizardController: BackgroundImageWizardController): View;

    /**
     * Returns a new view that displays the different steps that helps the user to import furniture.
     */
    createImportedFurnitureWizardStepsView(piece: CatalogPieceOfFurniture | null, modelName: string | null, importHomePiece: boolean, preferences: UserPreferences, importedFurnitureWizardController: ImportedFurnitureWizardController): ImportedFurnitureWizardStepsView;

    /**
     * Returns a new view that displays the different steps that helps the user to import a texture.
     */
    createImportedTextureWizardStepsView(texture: CatalogTexture | null, textureName: string | null, preferences: UserPreferences, importedTextureWizardController: ImportedTextureWizardController): View;

    /**
     * Returns a new view that displays message for a threaded task.
     */
    createThreadedTaskView(taskMessage: string, userPreferences: UserPreferences, threadedTaskController: ThreadedTaskController): ThreadedTaskView;

    /**
     * Returns a new view that edits user preferences.
     */
    createUserPreferencesView(preferences: UserPreferences, userPreferencesController: UserPreferencesController): DialogView;

    /**
     * Returns a new view that edits level values.
     */
    createLevelView(preferences: UserPreferences, levelController: LevelController): DialogView;

    /**
     * Returns a new view that edits furniture values.
     */
    createHomeFurnitureView(preferences: UserPreferences, homeFurnitureController: HomeFurnitureController): DialogView;

    /**
     * Returns a new view that edits wall values.
     */
    createWallView(preferences: UserPreferences, wallController: WallController): DialogView;

    /**
     * Returns a new view that edits room values.
     */
    createRoomView(preferences: UserPreferences, roomController: RoomController): DialogView;

    /**
     * Returns a new view that edits polyline values.
     */
    createPolylineView(preferences: UserPreferences, polylineController: PolylineController): DialogView;

    /**
     * Returns a new view that edits dimension line values.
     */
    createDimensionLineView(modification: boolean, preferences: UserPreferences, dimensionLineController: DimensionLineController): DialogView;

    /**
     * Returns a new view that edits label values.
     */
    createLabelView(modification: boolean, preferences: UserPreferences, labelController: LabelController): DialogView;

    /**
     * Returns a new view that edits compass values.
     */
    createCompassView(preferences: UserPreferences, compassController: CompassController): DialogView;

    /**
     * Returns a new view that edits observer camera values.
     */
    createObserverCameraView(preferences: UserPreferences, home3DAttributesController: ObserverCameraController): DialogView;

    /**
     * Returns a new view that edits 3D attributes.
     */
    createHome3DAttributesView(preferences: UserPreferences, home3DAttributesController: Home3DAttributesController): DialogView;

    /**
     * Returns a new view that edits the texture of its controller.
     */
    createTextureChoiceView(preferences: UserPreferences, textureChoiceController: TextureChoiceController): TextureChoiceView;

    /**
     * Returns a new view that edits the baseboard of its controller.
     */
    createBaseboardChoiceView(preferences: UserPreferences, baseboardChoiceController: BaseboardChoiceController): View;

    /**
     * Returns a new view that edits the materials of its controller.
     */
    createModelMaterialsView(preferences: UserPreferences, modelMaterialsController: ModelMaterialsController): View;

    /**
     * Creates a new view that edits page setup.
     */
    createPageSetupView(preferences: UserPreferences, pageSetupController: PageSetupController): DialogView;

    /**
     * Returns a new view that displays home print preview.
     */
    createPrintPreviewView(home: Home, preferences: UserPreferences, homeController: HomeController, printPreviewController: PrintPreviewController): DialogView;

    /**
     * Returns a new view able to compute a photo realistic image of a home.
     */
    createPhotoView(home: Home, preferences: UserPreferences, photoController: PhotoController): DialogView;

    /**
     * Returns a new view able to compute a photos of a home from its stored points of view.
     */
    createPhotosView(home: Home, preferences: UserPreferences, photosController: PhotosController): DialogView;

    /**
     * Returns a new view able to compute a 3D video of a home.
     */
    createVideoView(home: Home, preferences: UserPreferences, videoController: VideoController): DialogView;
}

