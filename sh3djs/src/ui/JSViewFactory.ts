/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * JSViewFactory.js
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
 * The factory of the views of the page.
 * @author Emmanuel Puybaret
 * @author Renaud Pawlak
 * @author Louis Grignon
 */
class JSViewFactory implements ViewFactory {
    /** What the page doesn't do: the photos, the videos and the printing of the desktop application, whose menus the page doesn't have (docs/REFACTOR.md). */
    private static readonly NO_DIALOG: DialogView = {
        displayView: (): void => {
            // nothing to show
        },
    };

    private readonly catalogTabs: readonly CatalogListModel.Tab[];

    /** @param catalogTabs the tabs of the furniture catalogue, none by default */
    public constructor(catalogTabs: readonly CatalogListModel.Tab[] = []) {
        this.catalogTabs = catalogTabs;
    }

    public createFurnitureCatalogView(catalog: FurnitureCatalog, preferences: UserPreferences, controller: FurnitureCatalogController): View {
        return new FurnitureCatalogListPanel("furniture-catalog", catalog, preferences, controller, this.catalogTabs);
    }

    /** Returns the list of the furniture of the home, or a view that shows nothing in a page without a place for it. */
    public createFurnitureView(home: Home, preferences: UserPreferences, controller: FurnitureController): View {
        return document.getElementById("furniture-view") == null ? {} : new FurnitureTablePanel("furniture-view", home, preferences, controller);
    }

    public createPlanView(home: Home, preferences: UserPreferences, controller: PlanController): PlanView {
        return new PlanComponent("home-plan", home, preferences, controller);
    }

    public createView3D(home: Home, preferences: UserPreferences, controller: HomeController3D): View {
        return new HomeComponent3D("home-3D-view", home, preferences, null, controller);
    }

    public createHomeView(home: Home, preferences: UserPreferences, controller: HomeController): HomeView {
        const homePane = new HomePane("home-pane", home, preferences, controller);
        const view3D = controller.getHomeController3D().getView();
        if (view3D instanceof HomeComponent3D) {
            // the location panel of the 3D view's bar edits the compass as its dialog does: a new controller for each change, which the home can undo
            view3D.lightingBar.setCompassControllers((): CompassController => new CompassController(home, preferences, this, controller.getUndoableEditSupport()));
        }
        return homePane;
    }

    public createWizardView(preferences: UserPreferences, controller: WizardController): DialogView {
        const title = controller.getTitle();
        return new JSWizardDialog(preferences, controller, title == null || title.length === 0 ? "@{WizardPane.wizard.title}" : title);
    }

    public createBackgroundImageWizardStepsView(backgroundImage: BackgroundImage | null, preferences: UserPreferences, controller: BackgroundImageWizardController): View {
        return new BackgroundImageWizardPanel(backgroundImage, preferences, controller);
    }

    /** The page never gives the wizard the name of a model: the user chooses its file in the wizard. */
    public createImportedFurnitureWizardStepsView(piece: CatalogPieceOfFurniture | null, _modelName: string | null, importHomePiece: boolean, preferences: UserPreferences,
                                                  controller: ImportedFurnitureWizardController): ImportedFurnitureWizardStepsView {
        return new ImportedFurniturePanel(piece, importHomePiece, preferences, controller);
    }

    /** The page never gives the wizard the name of an image: the user chooses its file in the wizard. */
    public createImportedTextureWizardStepsView(texture: CatalogTexture | null, _textureName: string | null, preferences: UserPreferences,
                                                controller: ImportedTextureWizardController): View {
        return new ImportedTextureWizardPanel(texture, preferences, controller);
    }

    /** Nothing in the page runs a task in a thread. */
    public createThreadedTaskView(): ThreadedTaskView {
        throw new UnsupportedOperationError("The page has no view of a threaded task");
    }

    public createUserPreferencesView(preferences: UserPreferences, controller: UserPreferencesController): DialogView {
        return new UserPreferencesDialog(preferences, controller);
    }

    public createLevelView(preferences: UserPreferences, controller: LevelController): DialogView {
        return new LevelDialog(preferences, controller);
    }

    public createHomeFurnitureView(preferences: UserPreferences, controller: HomeFurnitureController): DialogView {
        return new HomeFurnitureDialog(preferences, controller);
    }

    public createWallView(preferences: UserPreferences, controller: WallController): DialogView {
        return new WallDialog(preferences, controller);
    }

    public createRoomView(preferences: UserPreferences, controller: RoomController): DialogView {
        return new RoomDialog(preferences, controller);
    }

    public createPolylineView(preferences: UserPreferences, controller: PolylineController): DialogView {
        return new PolylineDialog(preferences, controller);
    }

    public createDimensionLineView(modification: boolean, preferences: UserPreferences, controller: DimensionLineController): DialogView {
        return new DimensionLineDialog(modification, preferences, controller);
    }

    public createLabelView(modification: boolean, preferences: UserPreferences, controller: LabelController): DialogView {
        return new LabelDialog(modification, preferences, controller);
    }

    public createCompassView(preferences: UserPreferences, controller: CompassController): DialogView {
        return new CompassDialog(preferences, controller);
    }

    public createObserverCameraView(preferences: UserPreferences, controller: ObserverCameraController): DialogView {
        return new ObserverCameraDialog(preferences, controller);
    }

    public createHome3DAttributesView(preferences: UserPreferences, controller: Home3DAttributesController): DialogView {
        return new Home3DAttributesDialog(preferences, controller);
    }

    public createTextureChoiceView(preferences: UserPreferences, controller: TextureChoiceController): TextureChoiceView {
        return new TextureChoiceComponent(preferences, controller);
    }

    public createBaseboardChoiceView(preferences: UserPreferences, controller: BaseboardChoiceController): View {
        return new BaseboardChoiceComponent(preferences, controller);
    }

    public createModelMaterialsView(preferences: UserPreferences, controller: ModelMaterialsController): View {
        return new ModelMaterialsComponent(preferences, controller);
    }

    public createPageSetupView(): DialogView {
        return JSViewFactory.NO_DIALOG;
    }

    public createPrintPreviewView(): DialogView {
        return JSViewFactory.NO_DIALOG;
    }

    public createPhotoView(): DialogView {
        return JSViewFactory.NO_DIALOG;
    }

    public createPhotosView(): DialogView {
        return JSViewFactory.NO_DIALOG;
    }

    public createVideoView(): DialogView {
        return JSViewFactory.NO_DIALOG;
    }
}
