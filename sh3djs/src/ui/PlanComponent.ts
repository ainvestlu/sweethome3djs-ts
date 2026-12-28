/*
 * Converted from Sweet Home 3D JS 7.5.2's PlanComponent.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * PlanComponent.js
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
 * A component displaying the plan of a home.
 */
class PlanComponent implements PlanView {
    private static readonly MARGIN: number = 40;
    private static readonly WALL_STROKE_WIDTH: number = 1.5;
    private static readonly BORDER_STROKE_WIDTH: number = 1.0;
    private static readonly ALIGNMENT_LINE_OFFSET: number = 25;
    // TODO Generic resolution support (see https://stackoverflow.com/questions/15661339/how-do-i-fix-blurry-text-in-my-html5-canvas)
    private static readonly HIDPI_SCALE_FACTOR: number = 2;
    /** How long a finger stays before the disc of the long touch shows. */
    public static readonly LONG_TOUCH_DELAY: number = 200; // ms
    public static readonly LONG_TOUCH_DELAY_WHEN_DRAGGING: number = 400; // ms
    public static readonly LONG_TOUCH_DURATION_AFTER_DELAY: number = 800; // ms
    public static readonly DOUBLE_TOUCH_DELAY: number = 500; // ms
    /** What the plans of the page share, once known: whether 3D icons can be drawn (HTMLCanvas3D draws with WebGL 2 only), the selection color and the colors of the first plan. */
    private static readonly shared: { webGLAvailable: boolean | null; defaultSelectionColor: string | null; initialColors: { background: string; foreground: string } | null } = {
        webGLAvailable: null, defaultSelectionColor: null, initialColors: null
    };
    private static readonly WATCHED_PREFERENCES: UserPreferences.Property[] = ["UNIT", "LANGUAGE", "GRID_VISIBLE", "DEFAULT_FONT_NAME",
        "FURNITURE_VIEWED_FROM_TOP", "FURNITURE_MODEL_ICON_SIZE", "ROOM_FLOOR_COLORED_OR_TEXTURED", "WALL_PATTERN"];

    private readonly home: Home;
    private readonly preferences: UserPreferences;
    private readonly object3dFactory: Object3DBranchFactory;
    /** The element the plan is shown in: the canvas itself, or what holds it with its scroll bars. */
    public readonly container: HTMLElement;
    public readonly canvas: HTMLCanvasElement;
    /** What gives the scroll bars, <code>null</code> for a plan made on a canvas. */
    public readonly scrollPane: HTMLElement | null = null;
    /** The element as wide and high as the whole plan. */
    private readonly view: HTMLElement;
    private readonly tooltip: HTMLElement;
    private readonly touchOverlay: TouchOverlay;
    /** The mouse and the fingers, <code>null</code> for a plan without a controller. */
    private readonly input: PlanInput | null = null;
    private readonly inputMap: PlanKeys.InputMap = PlanKeys.defaultKeys(PlanComponent.getSystem());
    private readonly actionMap: PlanComponent.ActionMap | null = null;
    private readonly preferencesListener: PropertyChangeListener;
    private readonly font: string;
    private readonly resolutionScale: number;
    private canvasNeededRepaint: boolean = false;
    private graphics: Graphics2D | null = null;
    private scale: number = 0.5;
    private selectedItemsOutlinePainted: boolean = true;
    private backgroundPainted: boolean = true;
    private foreground: string | null = null;
    private background: string | null = null;
    private gridColor: string | null = null;

    private planBoundsCache: Rectangle2D | null = null;
    private planBoundsCacheValid: boolean = false;
    private invalidPlanBounds: Rectangle2D | null = null;
    private backgroundImageCache: HTMLImageElement | null = null;
    private fonts: { [style: string]: string | undefined } = {};
    private fontsMetrics: { [style: string]: FontMetrics | undefined } = {};
    private readonly patternImagesCache: { [url: string]: HTMLImageElement | undefined } = {};
    private readonly floorTextureImagesCache: { [url: string]: HTMLImageElement | undefined } = {};
    private readonly furnitureIconsCache: { [url: string]: HTMLImageElement | undefined } = {};
    private wallsPatternBackgroundCache: string | null = null;
    private wallsPatternForegroundCache: string | null = null;
    /** The icons of the furniture seen from top, <code>null</code> when none was drawn since a preference changed them. */
    private topViewIcons: PlanTopViewIcons | null = null;
    private invalidFurnitureTopViewIcons: HomePieceOfFurniture[] | null = null;
    private otherLevelsRoomsCache: Room[] | null = null;
    private otherLevelsRoomAreaCache: Area | null = null;
    private otherLevelsWallsCache: Wall[] | null = null;
    private otherLevelsWallAreaCache: Area | null = null;
    private wallAreasCache: PlanComponent.WallArea[] | null = null;
    private doorOrWindowWallThicknessAreasCache: Map<HomePieceOfFurniture, Area> | null = null;
    private sortedLevelFurniture: HomePieceOfFurniture[] | null = null;
    private sortedLevelRooms: Room[] | null = null;

    private rectangleFeedback: Rectangle2D | null = null;
    private alignedObjectClass: ClassOf<Selectable> | null = null;
    private alignedObjectFeedback: Selectable | null = null;
    private locationFeeback: Point2D | null = null;
    private showPointFeedback: boolean = false;
    private centerAngleFeedback: Point2D | null = null;
    private point1AngleFeedback: Point2D | null = null;
    private point2AngleFeedback: Point2D | null = null;
    private draggedItemsFeedback: Selectable[] | null = null;
    private dimensionLinesFeedback: DimensionLine[] | null = null;
    private selectionScrollUpdated: boolean = false;
    private wallsDoorsOrWindowsModification: boolean = false;
    private resizeIndicatorVisible: boolean = false;

    private readonly rotationCursor: string = PlanComponent.createCustomCursor("rotation", "alias");
    private readonly elevationCursor: string = PlanComponent.createCustomCursor("elevation", "row-resize");
    private readonly heightCursor: string = PlanComponent.createCustomCursor("height", "ns-resize");
    private readonly powerCursor: string = PlanComponent.createCustomCursor("power", "cell");
    private readonly resizeCursor: string = PlanComponent.createCustomCursor("resize", "ew-resize");
    private readonly moveCursor: string = PlanComponent.createCustomCursor("move", "move");
    private readonly panningCursor: string = PlanComponent.createCustomCursor("panning", "move");
    private readonly duplicationCursor: string = "copy";

    /**
     * Creates a new plan that displays <code>home</code>.
     * @param containerOrCanvasId the ID of a HTML DIV or CANVAS
     * @param home the home to display
     * @param preferences user preferences to retrieve used unit, grid visibility...
     * @param object3dFactory a factory able to create 3D objects from <code>home</code> furniture.
     * The {@link Object3DFactory#createObject3D(Home, Selectable, boolean) createObject3D} of
     * this factory is expected to return an instance of {@link Object3DBranch} in current implementation.
     * @param controller the optional controller used to manage home items modification
     * @author Emmanuel Puybaret
     * @author Renaud Pawlak
     */
    public constructor(containerOrCanvasId: string, home: Home, preferences: UserPreferences, object3dFactory: Object3DBranchFactory, controller: PlanController | null);
    public constructor(containerOrCanvasId: string, home: Home, preferences: UserPreferences, controller: PlanController | null);
    public constructor(containerOrCanvasId: string, home: Home, preferences: UserPreferences,
                       object3dFactoryOrController: Object3DBranchFactory | PlanController | null, optionalController: PlanController | null = null) {
        this.home = home;
        this.preferences = preferences;
        let controller = optionalController;
        let object3dFactory = new Object3DBranchFactory();
        if (object3dFactoryOrController instanceof PlanController) {
            controller = object3dFactoryOrController;
        } else if (object3dFactoryOrController != null) {
            object3dFactory = object3dFactoryOrController;
        }
        this.object3dFactory = object3dFactory;

        const container = document.getElementById(containerOrCanvasId);
        if (container == null) {
            throw new TypeError("The page has no element " + containerOrCanvasId);
        }
        this.container = container;
        const computedStyle = window.getComputedStyle(container);
        this.font = [computedStyle.fontStyle, computedStyle.fontSize, computedStyle.fontFamily].join(" ");
        if (computedStyle.position !== "absolute") {
            container.style.position = "relative";
        }
        if (container instanceof HTMLCanvasElement) {
            this.canvas = container; // No scrollPane
            this.view = container;
            this.canvas.width = this.canvas.clientWidth;
            this.canvas.height = this.canvas.clientHeight;
        } else {
            this.canvas = PlanComponent.createCanvas(containerOrCanvasId, computedStyle);
            this.view = Dom.element("div", {id: containerOrCanvasId + ".view"});
            this.scrollPane = Dom.element("div", {id: containerOrCanvasId + ".scrollPane"}, [this.view]);
            this.scrollPane.style.width = "100%";
            this.scrollPane.style.height = "100%";
            this.scrollPane.style.overflow = container.style.overflow !== "" ? container.style.overflow : "scroll";
            this.scrollPane.style.position = "absolute";
            this.scrollPane.style.left = "0px";
            this.scrollPane.style.top = "0px";
            container.appendChild(this.scrollPane);
            container.appendChild(this.canvas);
            this.scrollPane.addEventListener("scroll", () => {
                this.repaint();
            });
        }
        this.resolutionScale = this.scrollPane != null ? PlanComponent.HIDPI_SCALE_FACTOR : 1;

        window.addEventListener("resize", this.windowResizeListener);
        this.tooltip = this.createTooltip();
        this.touchOverlay = new TouchOverlay(this.canvas, this.tooltip, this.getForeground());

        this.preferencesListener = {propertyChange: (ev: PropertyChangeEvent): void => this.preferenceChanged(ev.getPropertyName())};
        this.addModelListeners(home, preferences, controller);
        if (controller != null) {
            this.input = new PlanInput(this, controller, this.touchOverlay);
            this.input.install();
            this.container.addEventListener("focusout", this.focusOutListener);
            this.addControllerListener(controller);
            this.actionMap = PlanComponent.createActions(controller);
            this.container.addEventListener("keydown", this.keyDownListener, false);
            this.container.addEventListener("keyup", this.keyUpListener, false);
        }

        this.setScale(0.5);

        setTimeout(this.windowResizeListener);
    }

    /** Makes the canvas of a plan that scrolls, over the pane that holds the scroll bars. */
    private static createCanvas(containerId: string, computedStyle: CSSStyleDeclaration): HTMLCanvasElement {
        const canvas = Dom.element("canvas", {id: containerId + ".canvas"});
        canvas.style.width = "100%";
        canvas.style.height = "100%";
        if (PlanComponent.shared.initialColors == null) {
            PlanComponent.shared.initialColors = {background: computedStyle.backgroundColor, foreground: computedStyle.color};
        }
        // The colors of the style may change when a home is reset: every plan has those of the first one
        canvas.style.backgroundColor = PlanComponent.shared.initialColors.background;
        canvas.style.color = PlanComponent.shared.initialColors.foreground;
        canvas.style.font = computedStyle.font;
        canvas.style.position = "absolute";
        canvas.style.left = "0px";
        canvas.style.top = "0px";
        return canvas;
    }

    private createTooltip(): HTMLElement {
        const tooltip = Dom.element("div");
        tooltip.style.position = "absolute";
        tooltip.style.visibility = "hidden";
        tooltip.style.backgroundColor = ColorTools.toRGBAStyle(this.getBackground(), 0.7);
        tooltip.style.borderWidth = "2px";
        tooltip.style.paddingLeft = "2px";
        tooltip.style.borderStyle = "solid";
        tooltip.style.whiteSpace = "nowrap";
        tooltip.style.borderColor = ColorTools.toRGBAStyle(this.getForeground(), 0.7);
        tooltip.style.font = this.font;
        tooltip.style.color = this.canvas.style.color;
        tooltip.style.zIndex = "101";
        document.body.appendChild(tooltip);
        return tooltip;
    }

    private readonly windowResizeListener = (): void => {
        this.revalidate();
    };

    private readonly focusOutListener = (): void => {
        if (this.input != null) {
            this.input.focusLost();
        }
    };

    private readonly keyDownListener = (ev: KeyboardEvent): void => {
        if (!JSDialog.hasKeys()) {
            this.callAction(ev, "keydown");
        }
    };

    private readonly keyUpListener = (ev: KeyboardEvent): void => {
        this.callAction(ev, "keyup");
    };

    /** Runs the action bound to the key event in parameter. */
    private callAction(ev: KeyboardEvent, keyType: string): void {
        const actionKey = this.inputMap[KeyStrokes.getKeyStrokeForEvent(ev, keyType)];
        if (actionKey !== undefined && this.actionMap != null) {
            this.actionMap[actionKey]();
            ev.stopPropagation();
        }
    }

    /** Returns the operating system, as the keys tell them apart. */
    public static getSystem(): PlanKeys.System {
        if (OperatingSystem.isWindows()) {
            return "windows";
        }
        return OperatingSystem.isMacOSX() ? "mac" : "other";
    }

    /** Creates the actions of the keys, which call back <code>controller</code> methods. */
    private static createActions(controller: PlanController): PlanComponent.ActionMap {
        const move = (dx: number, dy: number): (() => void) => () => controller.moveSelection(dx / controller.getView().getScale(), dy / controller.getView().getScale());
        return {
            DELETE_SELECTION: () => controller.deleteSelection(),
            ESCAPE: () => controller.escape(),
            MOVE_SELECTION_LEFT: move(-1, 0),
            MOVE_SELECTION_FAST_LEFT: move(-10, 0),
            MOVE_SELECTION_UP: move(0, -1),
            MOVE_SELECTION_FAST_UP: move(0, -10),
            MOVE_SELECTION_DOWN: move(0, 1),
            MOVE_SELECTION_FAST_DOWN: move(0, 10),
            MOVE_SELECTION_RIGHT: move(1, 0),
            MOVE_SELECTION_FAST_RIGHT: move(10, 0),
            TOGGLE_MAGNETISM_ON: () => controller.toggleMagnetism(true),
            TOGGLE_MAGNETISM_OFF: () => controller.toggleMagnetism(false),
            ACTIVATE_ALIGNMENT: () => controller.setAlignmentActivated(true),
            DEACTIVATE_ALIGNMENT: () => controller.setAlignmentActivated(false),
            ACTIVATE_DUPLICATION: () => controller.setDuplicationActivated(true),
            DEACTIVATE_DUPLICATION: () => controller.setDuplicationActivated(false),
            ACTIVATE_EDITIION: () => controller.setEditionActivated(true),
            DEACTIVATE_EDITIION: () => controller.setEditionActivated(false)
        };
    }

    /** Draws the plan again with a changed preference. */
    private preferenceChanged(property: string | null): void {
        switch (property) {
            case "DEFAULT_FONT_NAME":
                this.fonts = {};
                this.fontsMetrics = {};
                this.revalidate();
                break;
            case "WALL_PATTERN":
                this.wallAreasCache = null;
                break;
            case "FURNITURE_VIEWED_FROM_TOP":
                if (!this.preferences.isFurnitureViewedFromTop()) {
                    this.topViewIcons = null;
                }
                break;
            case "FURNITURE_MODEL_ICON_SIZE":
                this.topViewIcons = null;
                break;
            default:
                break;
        }
        this.repaint();
    }

    /**
     * Returns the HTML element used to view this component at screen.
     */
    public getHTMLElement(): HTMLElement {
        return this.container;
    }

    /**
     * Adds home items and selection listeners on this component to receive
     * changes notifications from home.
     */
    private addModelListeners(home: Home, preferences: UserPreferences, controller: PlanController | null): void {
        const furnitureChangeListener = (ev: PropertyChangeEvent): void => {
            const piece = ev.getSource();
            if (piece instanceof HomePieceOfFurniture) {
                this.pieceOfFurnitureChanged(piece, ev.getPropertyName(), controller);
            }
        };
        if (home.getFurniture() != null) {
            home.getFurniture().forEach((piece) => {
                    piece.addPropertyChangeListener(furnitureChangeListener);
                    if (piece instanceof HomeFurnitureGroup) {
                        piece.getAllFurniture().forEach((childPiece) => {
                            childPiece.addPropertyChangeListener(furnitureChangeListener);
                        });
                    }
                });
        }
        const furnitureChangeListenerRemover = (piece: HomePieceOfFurniture): void => {
                piece.removePropertyChangeListener(furnitureChangeListener);
                this.removeTopViewIconFromCache(piece);
                this.forgetWallThicknessArea(piece);
            };
        home.addFurnitureListener((ev) => {
                const piece = ev.getItem();
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    piece.addPropertyChangeListener(furnitureChangeListener);
                    if (piece instanceof HomeFurnitureGroup) {
                        piece.getAllFurniture().forEach((childPiece) => {
                                childPiece.addPropertyChangeListener(furnitureChangeListener);
                            });
                    }
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    furnitureChangeListenerRemover(piece);
                    if (piece instanceof HomeFurnitureGroup) {
                        piece.getAllFurniture().forEach((childPiece) => {
                                furnitureChangeListenerRemover(childPiece);
                            });
                    }
                }
                this.sortedLevelFurniture = null;
                this.revalidate();
            });
        const wallChangeListener = (ev: PropertyChangeEvent): void => {
                const propertyName = ev.getPropertyName();
                if ("X_START" === propertyName
                        || "X_END" === propertyName
                        || "Y_START" === propertyName
                        || "Y_END" === propertyName
                        || "WALL_AT_START" === propertyName
                        || "WALL_AT_END" === propertyName
                        || "THICKNESS" === propertyName
                        || "ARC_EXTENT" === propertyName
                        || "PATTERN" === propertyName) {
                    if (this.home.isAllLevelsSelection()) {
                        this.otherLevelsWallAreaCache = null;
                        this.otherLevelsWallsCache = null;
                    }
                    this.wallAreasCache = null;
                    this.doorOrWindowWallThicknessAreasCache = null;
                    this.revalidate();
                } else if ("LEVEL" === propertyName
                        || "HEIGHT" === propertyName
                        || "HEIGHT_AT_END" === propertyName) {
                    this.otherLevelsWallAreaCache = null;
                    this.otherLevelsWallsCache = null;
                    this.wallAreasCache = null;
                    this.repaint();
                }
            };
        if (home.getWalls() != null) {
            home.getWalls().forEach((wall) => {
                    wall.addPropertyChangeListener(wallChangeListener);
                });
        }
        home.addWallsListener((ev) => {
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    ev.getItem().addPropertyChangeListener(wallChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    ev.getItem().removePropertyChangeListener(wallChangeListener);
                }
                this.otherLevelsWallAreaCache = null;
                this.otherLevelsWallsCache = null;
                this.wallAreasCache = null;
                this.doorOrWindowWallThicknessAreasCache = null;
                this.revalidate();
            });
        const roomChangeListener = (ev: PropertyChangeEvent): void => {
                const propertyName = ev.getPropertyName();
                if ("POINTS" === propertyName
                        || "NAME" === propertyName
                        || "NAME_X_OFFSET" === propertyName
                        || "NAME_Y_OFFSET" === propertyName
                        || "NAME_STYLE" === propertyName
                        || "NAME_ANGLE" === propertyName
                        || "AREA_VISIBLE" === propertyName
                        || "AREA_X_OFFSET" === propertyName
                        || "AREA_Y_OFFSET" === propertyName
                        || "AREA_STYLE" === propertyName
                        || "AREA_ANGLE" === propertyName
                        || "FLOOR_VISIBLE" === propertyName
                        || "CEILING_VISIBLE" === propertyName) {
                    this.sortedLevelRooms = null;
                    this.otherLevelsRoomAreaCache = null;
                    this.otherLevelsRoomsCache = null;
                    this.revalidate();
                } else if (this.preferences.isRoomFloorColoredOrTextured()
                                      && ("FLOOR_COLOR" === propertyName
                                              || "FLOOR_TEXTURE" === propertyName
                                              || "FLOOR_VISIBLE" === propertyName)) {
                    this.repaint();
                }
            };
        if (home.getRooms() != null) {
            home.getRooms().forEach((room) => room.addPropertyChangeListener(roomChangeListener));
        }
        home.addRoomsListener((ev) => {
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    ev.getItem().addPropertyChangeListener(roomChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    ev.getItem().removePropertyChangeListener(roomChangeListener);
                }
                this.sortedLevelRooms = null;
                this.otherLevelsRoomAreaCache = null;
                this.otherLevelsRoomsCache = null;
                this.revalidate();
            });
        const changeListener = (ev: PropertyChangeEvent): void => {
                const propertyName = ev.getPropertyName();
                if ("COLOR" === propertyName
                        || "DASH_STYLE" === propertyName) {
                    this.repaint();
                } else {
                    this.revalidate();
                }
            };
        if (home.getPolylines() != null) {
            home.getPolylines().forEach((polyline) => polyline.addPropertyChangeListener(changeListener));
        }
        home.addPolylinesListener((ev) => {
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    ev.getItem().addPropertyChangeListener(changeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    ev.getItem().removePropertyChangeListener(changeListener);
                }
                this.revalidate();
            });
        const dimensionLineChangeListener = (ev: PropertyChangeEvent): void => {
                const propertyName = ev.getPropertyName();
                if ("X_START" === propertyName
                        || "X_END" === propertyName
                        || "Y_START" === propertyName
                        || "Y_END" === propertyName
                        || "ELEVATION_START" === propertyName
                        || "ELEVATION_END" === propertyName
                        || "OFFSET" === propertyName
                        || "END_MARK_SIZE" === propertyName
                        || "PITCH" === propertyName
                        || "LENGTH_STYLE" === propertyName) {
                    this.revalidate();
                } else if ("COLOR" === propertyName) {
                    this.repaint();
                }
            };
        if (home.getDimensionLines() != null) {
            home.getDimensionLines().forEach((dimensionLine) => dimensionLine.addPropertyChangeListener(dimensionLineChangeListener));
        }
        home.addDimensionLinesListener((ev) => {
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    ev.getItem().addPropertyChangeListener(dimensionLineChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    ev.getItem().removePropertyChangeListener(dimensionLineChangeListener);
                }
                this.revalidate();
            });
        const labelChangeListener = (): void => {
                this.revalidate();
            };
        if (home.getLabels() != null) {
            home.getLabels().forEach((label) => label.addPropertyChangeListener(labelChangeListener));
        }
        home.addLabelsListener((ev) => {
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    ev.getItem().addPropertyChangeListener(labelChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    ev.getItem().removePropertyChangeListener(labelChangeListener);
                }
                this.revalidate();
            });
        const levelChangeListener = (ev: PropertyChangeEvent): void => {
                const propertyName = ev.getPropertyName();
                if ("BACKGROUND_IMAGE" === propertyName) {
                    this.backgroundImageCache = null;
                    this.revalidate();
                } else if ("ELEVATION" === propertyName
                            || "ELEVATION_INDEX" === propertyName
                            || "VIEWABLE" === propertyName) {
                    this.clearLevelCache();
                    this.repaint();
                }
            };
        if (home.getLevels() != null) {
            home.getLevels().forEach((level) => level.addPropertyChangeListener(levelChangeListener));
        }
        home.addLevelsListener((ev) => {
                const level = ev.getItem();
                if (ev.getType() === CollectionEvent.Type.ADD) {
                    level.addPropertyChangeListener(levelChangeListener);
                } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                    level.removePropertyChangeListener(levelChangeListener);
                }
                this.revalidate();
            });
        home.addPropertyChangeListener("CAMERA", (ev) => this.revalidate());
        home.getObserverCamera().addPropertyChangeListener((ev) => {
                const propertyName = ev.getPropertyName();
                if ("X" === propertyName
                        || "Y" === propertyName
                        || "FIELD_OF_VIEW" === propertyName
                        || "YAW" === propertyName
                        || "WIDTH" === propertyName
                        || "DEPTH" === propertyName
                        || "HEIGHT" === propertyName) {
                    this.revalidate();
                }
            });
        home.getCompass().addPropertyChangeListener((ev) => {
                const propertyName = ev.getPropertyName();
                if ("X" === propertyName
                        || "Y" === propertyName
                        || "NORTH_DIRECTION" === propertyName
                        || "DIAMETER" === propertyName
                        || "VISIBLE" === propertyName) {
                    this.revalidate();
                }
            });
        home.addSelectionListener({
                selectionChanged: (ev) => this.repaint()
            });
        home.addPropertyChangeListener("BACKGROUND_IMAGE", (ev) => {
                this.backgroundImageCache = null;
                this.repaint();
            });
        home.addPropertyChangeListener("SELECTED_LEVEL", (ev) => {
                this.clearLevelCache();
                this.repaint();
            });

        for (const property of PlanComponent.WATCHED_PREFERENCES) {
            preferences.addPropertyChangeListener(property, this.preferencesListener);
        }
    }

    /**
     * Draws the plan again with a changed piece, after dropping what was kept about it.
     */
    private pieceOfFurnitureChanged(piece: HomePieceOfFurniture, property: string | null, controller: PlanController | null): void {
        switch (property) {
            case "MODEL":
            case "MODEL_ROTATION":
            case "MODEL_FLAGS":
            case "MODEL_TRANSFORMATIONS":
            case "ROLL":
            case "PITCH":
                if (this.topViewIcons != null) {
                    this.invalidateTopViewIcon(piece, controller);
                }
                this.revalidate();
                break;
            case "WIDTH_IN_PLAN":
            case "DEPTH_IN_PLAN":
            case "HEIGHT_IN_PLAN":
                if (property === "HEIGHT_IN_PLAN") {
                    this.sortedLevelFurniture = null;
                }
                if (this.topViewIcons != null && (piece.isHorizontallyRotated() || piece.getTexture() != null)) {
                    this.invalidateTopViewIcon(piece, controller);
                    this.revalidate();
                } else if (property === "HEIGHT_IN_PLAN") {
                    this.repaint();
                } else {
                    this.revalidate();
                }
                break;
            case "MODEL_MIRRORED":
                if (this.topViewIcons != null && piece.getRoll() !== 0) {
                    this.invalidateTopViewIcon(piece, controller);
                } else {
                    this.forgetWallThicknessArea(piece);
                }
                this.revalidate();
                break;
            case "PLAN_ICON":
            case "COLOR":
            case "TEXTURE":
            case "MODEL_MATERIALS":
            case "SHININESS":
                if (this.topViewIcons != null) {
                    this.removeTopViewIconFromCache(piece);
                    this.repaint();
                } else {
                    this.revalidate();
                }
                break;
            case "ELEVATION":
            case "LEVEL":
                this.sortedLevelFurniture = null;
                this.repaint();
                break;
            case "ICON":
            case "WALL_CUT_OUT_ON_BOTH_SIDES":
                this.repaint();
                break;
            case "WIDTH":
            case "DEPTH":
            case "ANGLE":
            case "X":
            case "Y":
            case "WALL_THICKNESS":
            case "WALL_DISTANCE":
            case "WALL_WIDTH":
            case "WALL_LEFT":
            case "CUT_OUT_SHAPE":
                this.forgetWallThicknessArea(piece);
                this.revalidate();
                break;
            default:
                this.revalidate();
                break;
        }
    }

    private forgetWallThicknessArea(piece: HomePieceOfFurniture): void {
        if (this.doorOrWindowWallThicknessAreasCache != null) {
            this.doorOrWindowWallThicknessAreasCache.delete(piece);
        }
    }

    /**
     * Drops the top view icon of a piece, at the end of the modification in progress if there's one.
     */
    private invalidateTopViewIcon(piece: HomePieceOfFurniture, controller: PlanController | null): void {
        if (piece instanceof HomeFurnitureGroup) {
            return;
        }
        if (controller == null || !controller.isModificationState()) {
            this.removeTopViewIconFromCache(piece);
            return;
        }
        if (this.invalidFurnitureTopViewIcons == null) {
            const invalidPieces: HomePieceOfFurniture[] = [];
            this.invalidFurnitureTopViewIcons = invalidPieces;
            const modificationStateListener: PropertyChangeListener = {
                propertyChange: (): void => {
                    for (const invalidPiece of invalidPieces) {
                        this.removeTopViewIconFromCache(invalidPiece);
                    }
                    this.invalidFurnitureTopViewIcons = null;
                    this.repaint();
                    controller.removePropertyChangeListener("MODIFICATION_STATE", modificationStateListener);
                }
            };
            controller.addPropertyChangeListener("MODIFICATION_STATE", modificationStateListener);
        }
        if (this.invalidFurnitureTopViewIcons.indexOf(piece) < 0) {
            this.invalidFurnitureTopViewIcons.push(piece);
        }
    }

    /**
     * Removes piece from maps handling top view icons.
     */
    private removeTopViewIconFromCache(piece: HomePieceOfFurniture): void {
        if (this.topViewIcons != null) {
            this.topViewIcons.remove(piece);
        }
    }

    /**
     * Clears the cached information bound to level.
     */
    private clearLevelCache(): void {
        this.backgroundImageCache = null;
        this.otherLevelsWallAreaCache = null;
        this.otherLevelsWallsCache = null;
        this.otherLevelsRoomAreaCache = null;
        this.otherLevelsRoomsCache = null;
        this.wallAreasCache = null;
        this.doorOrWindowWallThicknessAreasCache = null;
        this.sortedLevelRooms = null;
        this.sortedLevelFurniture = null;
    }

    public isEnabled(): boolean {
        return true;
    }

    public revalidate(): void {
        this.invalidate(true);
        this.validate();
        this.repaint();
    }

    private invalidate(invalidatePlanBoundsCache: boolean): void {
        if (invalidatePlanBoundsCache) {
            const planBoundsCacheWereValid = this.planBoundsCacheValid;
            if (this.invalidPlanBounds == null) {
                this.invalidPlanBounds = this.getPlanBounds().getBounds2D();
            }
            if (planBoundsCacheWereValid) {
                this.planBoundsCacheValid = false;
            }
        }
    }

    private validate(): void {
        const invalidPlanBounds = this.invalidPlanBounds;
        const scrollPane = this.scrollPane;
        if (invalidPlanBounds != null) {
            const size = this.getPreferredSize();
            if (scrollPane != null) {
                this.view.style.width = size.width + "px";
                this.view.style.height = size.height + "px";
                if (this.canvas.width !== scrollPane.clientWidth * this.resolutionScale
                        || this.canvas.height !== scrollPane.clientHeight * this.resolutionScale) {
                    this.canvas.width = scrollPane.clientWidth * this.resolutionScale;
                    this.canvas.height = scrollPane.clientHeight * this.resolutionScale;
                    this.canvas.style.width = scrollPane.clientWidth + "px";
                    this.canvas.style.height = scrollPane.clientHeight + "px";
                }

                const planBoundsNewMinX = this.getPlanBounds().getMinX();
                const planBoundsNewMinY = this.getPlanBounds().getMinY();
                // If plan bounds upper left corner diminished
                if (planBoundsNewMinX < invalidPlanBounds.getMinX()
                        || planBoundsNewMinY < invalidPlanBounds.getMinY()) {
                    // Update view position when the horizontal scroll bar is visible (upstream never saw the vertical one: it compared with an undefined height)
                    if (scrollPane.clientWidth < this.view.clientWidth) {
                        const deltaX = this.convertLengthToPixel(invalidPlanBounds.getMinX() - planBoundsNewMinX);
                        const deltaY = this.convertLengthToPixel(invalidPlanBounds.getMinY() - planBoundsNewMinY);
                        scrollPane.scrollLeft += deltaX;
                        scrollPane.scrollTop += deltaY;
                    }
                }
            } else if (this.canvas.width !== this.canvas.clientWidth
                    || this.canvas.height !== this.canvas.clientHeight) {
                this.canvas.width = this.canvas.clientWidth;
                this.canvas.height = this.canvas.clientHeight;
            }
        }
        this.invalidPlanBounds = null;
    }

    /**
     * Adds a listener to the controller to follow changes in base plan modification state.
     */
    private addControllerListener(controller: PlanController): void {
        controller.addPropertyChangeListener("BASE_PLAN_MODIFICATION_STATE", {
                propertyChange: (): void => {
                    let wallsDoorsOrWindowsModification = controller.isBasePlanModificationState();
                    if (wallsDoorsOrWindowsModification) {
                        if (controller.getMode() !== PlanController.Mode.WALL_CREATION) {
                            const items = this.draggedItemsFeedback != null ? this.draggedItemsFeedback : this.home.getSelectedItems();
                            for (let i = 0; i < items.length; i++) {
                                const item = items[i];
                                if (!(item instanceof Wall)
                                        && !((item instanceof HomePieceOfFurniture) && item.isDoorOrWindow())) {
                                    wallsDoorsOrWindowsModification = false;
                                }
                            }
                        }
                    }
                    if (this.wallsDoorsOrWindowsModification !== wallsDoorsOrWindowsModification) {
                        this.wallsDoorsOrWindowsModification = wallsDoorsOrWindowsModification;
                        this.repaint();
                    }
                }
            });
    }

    public static createCustomCursor(name: string, defaultCursor: string): string {
          if (OperatingSystem.isInternetExplorer()) {
              return defaultCursor;
          } else {
              return 'url("' + ZIPTools.getScriptFolder() + "/resources/cursors/"
                                      + name + "16x16" + (OperatingSystem.isMacOSX() ? "-macosx" : "") + '.png") 8 8, ' + defaultCursor;
          }
    }

    /**
     * Returns the preferred size of this component in actual screen pixels size.
     */
    public getPreferredSize(): { width: number; height: number } {
        const insets = this.getInsets();
        const planBounds = this.getPlanBounds();
        return {width:  this.convertLengthToPixel(planBounds.getWidth() + PlanComponent.MARGIN * 2) + insets.left + insets.right,
                        height: this.convertLengthToPixel(planBounds.getHeight() + PlanComponent.MARGIN * 2) + insets.top + insets.bottom};
    }

    private getInsets(): { top: number; bottom: number; left: number; right: number } {
        return { top: 0, bottom: 0, left: 0, right: 0 };
    }

    private getWidth(): number {
        return this.view.clientWidth;
    }

    private getHeight(): number {
        return this.view.clientHeight;
    }

    /**
     * Returns the bounds of the plan displayed by this component.
     */
    private getPlanBounds(): Rectangle2D {
        const planBounds = this.planBoundsCache != null ? this.planBoundsCache : new Rectangle2D.Float(0, 0, 1000, 1000);
        this.planBoundsCache = planBounds;
        if (!this.planBoundsCacheValid) {
            const image = this.backgroundImageCache;
            if (image != null) {
                const backgroundImage = this.home.getBackgroundImage();
                if (backgroundImage != null) {
                    planBounds.add(-backgroundImage.getXOrigin(), -backgroundImage.getYOrigin());
                    planBounds.add(image.width * backgroundImage.getScale() - backgroundImage.getXOrigin(),
                            image.height * backgroundImage.getScale() - backgroundImage.getYOrigin());
                }
                this.home.getLevels().forEach((level) => {
                        const levelBackgroundImage = level.getBackgroundImage();
                        if (levelBackgroundImage != null) {
                            planBounds.add(-levelBackgroundImage.getXOrigin(), -levelBackgroundImage.getYOrigin());
                            planBounds.add(image.width * levelBackgroundImage.getScale() - levelBackgroundImage.getXOrigin(),
                                    image.height * levelBackgroundImage.getScale() - levelBackgroundImage.getYOrigin());
                        }
                    });
            }
            const g = this.getGraphics();
            const homeItemsBounds = this.getItemsBounds(g, this.getPaintedItems());
            if (homeItemsBounds != null) {
                planBounds.add(homeItemsBounds);
            }
            this.home.getObserverCamera().getPoints().forEach((point) => {
                    planBounds.add(point[0], point[1]);
                });
            this.planBoundsCacheValid = true;
        }
        return planBounds;
    }

    /**
     * Returns the collection of walls, furniture, rooms and dimension lines of the home
     * painted by this component wherever the level they belong to is selected or not.
     */
    public getPaintedItems(): Selectable[] {
        return this.home.getSelectableViewableItems();
    }

    /**
     * Returns <code>true</code> for a polyline of fewer than two points, which only a home file made elsewhere can hold:
     * the plan draws nothing for it, as the 3D view does (defect 871).
     */
    private static isPolylineWithoutSegment(item: Selectable): boolean {
        return item instanceof Polyline && item.getPointCount() < 2;
    }

    /**
     * Returns the bounds of the given collection of <code>items</code>.
     */
    private getItemsBounds(g: Graphics2D | null, items: Selectable[]): Rectangle2D | null {
        let itemsBounds: Rectangle2D | null = null;
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (PlanComponent.isPolylineWithoutSegment(item)) {
                continue; // Nothing is drawn for it, wherever its point is
            }
            const itemBounds = this.getItemBounds(g, item);
            if (itemsBounds == null) {
                itemsBounds = itemBounds;
            } else {
                itemsBounds.add(itemBounds);
            }
        }
        return itemsBounds;
    }

    /**
     * Returns the bounds of the given <code>item</code>.
     */
    public getItemBounds(g: Graphics2D | null, item: Selectable): Rectangle2D {
        const points = item.getPoints();
        const itemBounds = new Rectangle2D.Float(points[0][0], points[0][1], 0, 0);
        for (let i = 1; i < points.length; i++) {
            itemBounds.add(points[i][0], points[i][1]);
        }
        let componentFont;
        if (g != null) {
            componentFont = g.getFont();
        } else {
            componentFont = this.font;
        }
        if (item instanceof Room) {
            const room = item;
            const xRoomCenter = room.getXCenter();
            const yRoomCenter = room.getYCenter();
            const roomName = room.getName();
            if (roomName != null && roomName.length > 0) {
                this.addTextBounds(Room,
                        roomName, room.getNameStyle(),
                        xRoomCenter + room.getNameXOffset(),
                        yRoomCenter + room.getNameYOffset(), room.getNameAngle(), itemBounds);
            }
            if (room.isAreaVisible()) {
                const area = room.getArea();
                if (area > 0.01) {
                    const areaText = this.preferences.getLengthUnit().getAreaFormatWithUnit().format(area);
                    this.addTextBounds(Room,
                            areaText, room.getAreaStyle(),
                            xRoomCenter + room.getAreaXOffset(),
                            yRoomCenter + room.getAreaYOffset(), room.getAreaAngle(), itemBounds);
                }
            }
        } else if (item instanceof Polyline) {
            const polyline = item;
            return ShapeTools.getPolylineShape(polyline.getPoints(),
                    polyline.getJoinStyle() === Polyline.JoinStyle.CURVED, polyline.isClosedPath()).getBounds2D();
        } else if (item instanceof HomePieceOfFurniture) {
            if (item instanceof HomeDoorOrWindow) {
                item.getSashes().forEach((sash) => {
                    itemBounds.add(this.getDoorOrWindowSashShape(item, sash).getBounds2D());
                });
            } else if (item instanceof HomeFurnitureGroup) {
                const groupBounds = this.getItemsBounds(g, item.getFurniture());
                if (groupBounds != null) {
                    itemBounds.add(groupBounds);
                }
            }
            const piece = item;
            const pieceName = piece.getName();
            if (piece.isVisible()
                    && piece.isNameVisible()
                    && pieceName != null
                    && pieceName.length > 0) {
                this.addTextBounds(HomePieceOfFurniture,
                        pieceName, piece.getNameStyle(),
                        piece.getX() + piece.getNameXOffset(),
                        piece.getY() + piece.getNameYOffset(), piece.getNameAngle(), itemBounds);
            }
        } else if (item instanceof DimensionLine) {
            const dimensionLine = item;
            const dimensionLineLength = dimensionLine.getLength();
            const lengthText = this.preferences.getLengthUnit().getFormat().format(dimensionLineLength);
            let lengthStyle = dimensionLine.getLengthStyle();
            if (lengthStyle == null) {
                lengthStyle = this.preferences.getDefaultTextStyle(DimensionLine);
            }
            const transform = AffineTransform.getTranslateInstance(
                    dimensionLine.getXStart(), dimensionLine.getYStart());
            const angle = dimensionLine.isElevationDimensionLine()
                    ? (dimensionLine.getPitch() + 2 * Math.PI) % (2 * Math.PI)
                    : Math.atan2(dimensionLine.getYEnd() - dimensionLine.getYStart(), dimensionLine.getXEnd() - dimensionLine.getXStart());
            if (dimensionLine.getElevationStart() == dimensionLine.getElevationEnd()) {
                const lengthFontMetrics = this.getFontMetrics(componentFont, lengthStyle);
                const lengthTextBounds = lengthFontMetrics.getStringBounds(lengthText);
                transform.rotate(angle);
                transform.translate(0, dimensionLine.getOffset());
                transform.translate((dimensionLineLength - lengthTextBounds.getWidth()) / 2,
                        dimensionLine.getOffset() <= 0
                                ? -lengthFontMetrics.getDescent() - 1
                                : lengthFontMetrics.getAscent() + 1);
                const lengthTextBoundsPath = new GeneralPath(lengthTextBounds);
                for (const it = lengthTextBoundsPath.getPathIterator(transform); !it.isDone(); it.next()) {
                    const pathPoint = [0, 0];
                    if (it.currentSegment(pathPoint) !== PathIterator.SEG_CLOSE) {
                        itemBounds.add(pathPoint[0], pathPoint[1]);
                    }
                }
            }
            transform.setToTranslation(dimensionLine.getXStart(), dimensionLine.getYStart());
            transform.rotate(angle);
            transform.translate(0, dimensionLine.getOffset());
            for (const it = PlanShapes.DIMENSION_LINE_MARK_END.getPathIterator(transform); !it.isDone(); it.next()) {
                const pathPoint = [0, 0];
                if (it.currentSegment(pathPoint) !== PathIterator.SEG_CLOSE) {
                    itemBounds.add(pathPoint[0], pathPoint[1]);
                }
            }
            transform.translate(dimensionLineLength, 0);
            for (const it = PlanShapes.DIMENSION_LINE_MARK_END.getPathIterator(transform); !it.isDone(); it.next()) {
                const pathPoint = [0, 0];
                if (it.currentSegment(pathPoint) !== PathIterator.SEG_CLOSE) {
                    itemBounds.add(pathPoint[0], pathPoint[1]);
                }
            }
        } else if (item instanceof Label) {
            const label = item;
            this.addTextBounds(Label,
                    label.getText(), label.getStyle(), label.getX(), label.getY(), label.getAngle(), itemBounds);
        } else if (item instanceof Compass) {
            const compass = item;
            const transform = AffineTransform.getTranslateInstance(compass.getX(), compass.getY());
            transform.scale(compass.getDiameter(), compass.getDiameter());
            transform.rotate(compass.getNorthDirection());
            return PlanShapes.COMPASS.createTransformedShape(transform).getBounds2D();
        }
        return itemBounds;
    }

    /**
     * Add <code>text</code> bounds to the given rectangle <code>bounds</code>.
     */
    private addTextBounds(selectableClass: ClassOf<Selectable>, text: string | null, style: TextStyle | null, x: number, y: number, angle: number, bounds: Rectangle2D): void {
        if (style == null) {
            style = this.preferences.getDefaultTextStyle(selectableClass);
        }
        this.getTextBounds(text, style, x, y, angle).forEach((points) => {
                bounds.add(points[0], points[1]);
            });
    }

    /**
     * Returns the coordinates of the bounding rectangle of the <code>text</code> centered at
     * the point (<code>x</code>,<code>y</code>).
     */
    public getTextBounds(text: string | null, style: TextStyle, x: number, y: number, angle: number): number[][] {
        const fontMetrics = this.getFontMetrics(this.font, style);
        const lines = PlanComponent.getLines(text);
        let textBounds = fontMetrics.getStringBounds(lines[0]);
        for (let i = 1; i < lines.length; i++) {
            const lineBounds = fontMetrics.getStringBounds(lines[i]);
            if (textBounds.getWidth() < lineBounds.getWidth()) {
                textBounds = lineBounds;
            }
        }
        const textWidth = textBounds.getWidth();
        let shiftX;
        if (style.getAlignment() === TextStyle.Alignment.LEFT) {
            shiftX = 0;
        }
        else if (style.getAlignment() === TextStyle.Alignment.RIGHT) {
            shiftX = -textWidth;
        }
        else {
            shiftX = -textWidth / 2;
        }
        if (angle === 0) {
            let minY = (y + textBounds.getY());
            const maxY = (minY + textBounds.getHeight());
            minY -= (textBounds.getHeight() * (lines.length - 1));
            return [
                    [x + shiftX, minY],
                    [x + shiftX + textWidth, minY],
                    [x + shiftX + textWidth, maxY],
                    [x + shiftX, maxY]];
        } else {
            textBounds.add(textBounds.getX(), textBounds.getY() - textBounds.getHeight() * (lines.length - 1));
            const transform = new AffineTransform();
            transform.translate(x, y);
            transform.rotate(angle);
            transform.translate(shiftX, 0);
            const textBoundsPath = new GeneralPath(textBounds);
            const textPoints: number[][] = [];
            for (const it = textBoundsPath.getPathIterator(transform); !it.isDone(); it.next()) {
                const pathPoint = [0, 0];
                if (it.currentSegment(pathPoint) !== PathIterator.SEG_CLOSE) {
                    textPoints.push(pathPoint);
                }
            }
            return textPoints;
        }
    }

    /** Returns the lines of a text, without the empty ones at its end. */
    private static getLines(text: string | null): string[] {
        if (text == null) {
            throw new TypeError("No text to measure");
        }
        return text.replace(/\n*$/, "").split("\n");
    }

    /**
     * Returns the HTML font matching a given text style. The first default font a style is asked with stays its font.
     */
    private getFont(defaultFont: string, textStyle: TextStyle): string {
        const styleKey = PlanComponent.getStyleKey(textStyle);
        let font = this.fonts[styleKey];
        if (font === undefined) {
            const style = textStyle.isItalic() ? "italic" : "normal";
            const weight = textStyle.isBold() ? "bold" : "normal";
            let family = defaultFont;
            const fontName = textStyle.getFontName() ?? this.preferences.getDefaultFontName();
            if (fontName != null) {
                family = new Font({
                    style: style,
                    weight: weight,
                    size: "10px",
                    family: fontName
                }).toString();
            }
            font = new Font({
                style: style,
                weight: weight,
                size: textStyle.getFontSize() + "px",
                family: new Font(family).family
            }).toString();
            this.fonts[styleKey] = font;
        }
        return font;
    }

    /** Two styles that are equal have the same key. */
    private static getStyleKey(textStyle: TextStyle): string {
        return [textStyle.getFontSize(), textStyle.isBold(), textStyle.isItalic(), textStyle.getAlignment(), textStyle.getFontName()].join("|");
    }

    /**
     * Returns the font metrics matching a given text style.
     */
    private getFontMetrics(defaultFont: string, textStyle: TextStyle): FontMetrics {
        const styleKey = PlanComponent.getStyleKey(textStyle);
        let fontMetrics = this.fontsMetrics[styleKey];
        if (fontMetrics === undefined) {
            fontMetrics = new FontMetrics(this.getFont(defaultFont, textStyle));
            this.fontsMetrics[styleKey] = fontMetrics;
        }
        return fontMetrics;
    }

    /**
     * Sets whether plan's background should be painted or not.
     * Background may include grid and an image.
     */
    public setBackgroundPainted(backgroundPainted: boolean): void {
        if (this.backgroundPainted !== backgroundPainted) {
            this.backgroundPainted = backgroundPainted;
            this.repaint();
        }
    }

    /**
     * Returns <code>true</code> if plan's background should be painted.
     */
    public isBackgroundPainted(): boolean {
        return this.backgroundPainted;
    }

    /**
     * Sets whether the outline of home selected items should be painted or not.
     */
    public setSelectedItemsOutlinePainted(selectedItemsOutlinePainted: boolean): void {
        if (this.selectedItemsOutlinePainted !== selectedItemsOutlinePainted) {
            this.selectedItemsOutlinePainted = selectedItemsOutlinePainted;
            this.repaint();
        }
    }

    /**
     * Returns <code>true</code> if the outline of home selected items should be painted.
     */
    public isSelectedItemsOutlinePainted(): boolean {
        return this.selectedItemsOutlinePainted;
    }

    /**
     * Repaints this component elements when possible.
     */
    public repaint(): void {
        if (!this.canvasNeededRepaint) {
            this.canvasNeededRepaint = true;
            requestAnimationFrame(() => {
                    if (this.canvasNeededRepaint) {
                        this.canvasNeededRepaint = false;
                        this.paintComponent(this.getGraphics());
                    }
                });
        }
    }

    /**
     * Returns a <code>Graphics2D</code> object.
     */
    public getGraphics(): Graphics2D {
        if (this.graphics == null) {
            this.graphics = new Graphics2D(this.canvas);
        }
        return this.graphics;
    }

    /**
     * Paints this component.
     */
    public paintComponent(g2D: Graphics2D): void {
        g2D.setTransform(new AffineTransform());
        g2D.clear();
        if (this.backgroundPainted) {
            this.paintBackground(g2D, this.getBackgroundColor(PlanComponent.PaintMode.PAINT));
        }
        const insets = this.getInsets();
        // g2D.clipRect(0, 0, this.getWidth(), this.getHeight());
        const planBounds = this.getPlanBounds();
        const planScale = this.getScale() * this.resolutionScale;
        if (this.scrollPane != null) {
            g2D.translate(-this.scrollPane.scrollLeft * this.resolutionScale, -this.scrollPane.scrollTop * this.resolutionScale);
        }
        g2D.translate(insets.left * this.resolutionScale + (PlanComponent.MARGIN - planBounds.getMinX()) * planScale,
                insets.top * this.resolutionScale + (PlanComponent.MARGIN - planBounds.getMinY()) * planScale);
        g2D.scale(planScale, planScale);
        this.setRenderingHints(g2D);
        this.paintContent(g2D, this.home.getSelectedLevel(), this.getScale(), PlanComponent.PaintMode.PAINT);
        g2D.dispose();
    }

    /**
     * Returns the print preferred scale of the plan drawn in this component
     * to make it fill <code>pageFormat</code> imageable size.
     */
    public getPrintPreferredScale(preferredWidth: number, preferredHeight: number): number {
        return 1;
    }

    /**
     * Returns the stroke width used to paint an item of the given class.
     */
    private getStrokeWidth(itemClass: ClassOf<Selectable>, paintMode: PlanComponent.PaintMode): number {
        let strokeWidth;
        if (Wall === itemClass || Room === itemClass) {
            strokeWidth = PlanComponent.WALL_STROKE_WIDTH;
        } else {
            strokeWidth = PlanComponent.BORDER_STROKE_WIDTH;
        }
        if (paintMode === PlanComponent.PaintMode.PRINT) {
            strokeWidth *= 0.5;
        }
        return strokeWidth;
    }

    /**
     * Returns an image of selected items in plan for transfer purpose.
     */
    public createTransferData(dataType: TransferableView.DataType): unknown {
        if (dataType === TransferableView.DataType.PLAN_IMAGE) {
            return this.getClipboardImage();
        } else {
            return null;
        }
    }

    /**
     * Returns an image of the selected items displayed by this component
     * (camera excepted) with no outline at scale 1/1 (1 pixel = 1cm).
     */
    public getClipboardImage(): HTMLImageElement {
        throw new UnsupportedOperationError("Not implemented");
    }

    /**
     * Returns <code>true</code> if the given format is SVG.
     */
    public isFormatTypeSupported(formatType: ExportableView.FormatType): boolean {
        return false;
    }

    /**
     * Writes this plan in the given output stream at SVG (Scalable Vector Graphics) format if this is the requested format.
     */
    public exportData(out: unknown, formatType: ExportableView.FormatType, settings: unknown): void {
        throw new UnsupportedOperationError("Unsupported format " + formatType);
    }

    /**
     * Sets rendering hints used to paint plan.
     */
    private setRenderingHints(g2D: Graphics2D): void {
        // TODO
    }

    /**
     * Fills the background.
     */
    private paintBackground(g2D: Graphics2D, backgroundColor: string): void {
        g2D.setColor(backgroundColor);
        g2D.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Paints background image and returns <code>true</code> if an image is painted.
     */
    private paintBackgroundImage(g2D: Graphics2D, level: Level | null, paintMode: PlanComponent.PaintMode): boolean {
        const selectedLevel = this.home.getSelectedLevel();
        let backgroundImageLevel = null;
        if (level != null) {
            const levels = this.home.getLevels();
            for (let i = levels.length - 1; i >= 0; i--) {
                const homeLevel = levels[i];
                const levelImage = homeLevel.getBackgroundImage();
                if (homeLevel.getElevation() === level.getElevation()
                        && homeLevel.getElevationIndex() <= level.getElevationIndex()
                        && homeLevel.isViewable()
                        && levelImage != null
                        && levelImage.isVisible()) {
                    backgroundImageLevel = homeLevel;
                    break;
                }
            }
        }
        const backgroundImage = backgroundImageLevel == null
                ? this.home.getBackgroundImage()
                : backgroundImageLevel.getBackgroundImage();
        if (backgroundImage != null && backgroundImage.isVisible()) {
            const previousTransform = g2D.getTransform();
            g2D.translate(-backgroundImage.getXOrigin(), -backgroundImage.getYOrigin());
            const backgroundImageScale = backgroundImage.getScale();
            g2D.scale(backgroundImageScale, backgroundImageScale);
            const oldAlpha = this.setTransparency(g2D, 0.7);
            g2D.drawImage(this.backgroundImageCache != null
                    ? this.backgroundImageCache
                    : this.readBackgroundImage(backgroundImage.getImage()), 0, 0);
            g2D.setAlpha(oldAlpha);
            g2D.setTransform(previousTransform);
            return true;
        }
        return false;
    }

    /**
     * Returns the foreground color used to draw content.
     */
    public getForegroundColor(mode: PlanComponent.PaintMode): string {
        if (mode === PlanComponent.PaintMode.PAINT) {
            return this.getForeground();
        }
        else {
            return "#000000";
        }
    }

    private getForeground(): string {
        if (this.foreground == null) {
            this.foreground = ColorTools.styleToHexadecimalString(this.canvas.style.color);
        }
        return this.foreground;
    }

    /**
     * Returns the background color used to draw content.
     */
    public getBackgroundColor(mode: PlanComponent.PaintMode): string {
        if (mode === PlanComponent.PaintMode.PAINT) {
            return this.getBackground();
        }
        else {
            return "#FFFFFF";
        }
    }

    private getBackground(): string {
        if (this.background == null) {
            this.background = ColorTools.styleToHexadecimalString(this.canvas.style.backgroundColor);
        }
        return this.background;
    }

    /**
     * Returns the image contained in <code>imageContent</code> or an empty image if reading failed.
     */
    private readBackgroundImage(imageContent: Content | null): HTMLImageElement {
        const textures = TextureManager.getInstance();
        const waitImage = textures.getWaitImage();
        this.backgroundImageCache = waitImage;
        textures.loadTexture(PlanComponent.toURLContent(imageContent), {
            textureUpdated: (texture) => {
                this.backgroundImageCache = texture;
                this.repaint();
            },
            textureError: () => {
                this.backgroundImageCache = textures.getErrorImage();
                this.repaint();
            }
        });
        // An image read before is given at once
        return this.backgroundImageCache;
    }

    /** Returns a content the page can read: every content of a home in the browser has a URL. */
    private static toURLContent(content: Content | null): URLContent {
        if (!(content instanceof URLContent)) {
            throw new TypeError("A content without a URL can't be drawn");
        }
        return content;
    }

    /**
     * Paints walls and rooms of lower levels or upper levels to help the user draw in the given level.
     */
    private paintOtherLevels(g2D: Graphics2D, level: Level | null, planScale: number, backgroundColor: string, foregroundColor: string): void {
        const levels = this.home.getLevels();
        if (levels.length
                && level != null) {
            const level0 = levels[0].getElevation() === level.getElevation();
            if (this.otherLevelsRoomsCache == null
                    || this.otherLevelsWallsCache == null) {
                const selectedLevelIndex = levels.indexOf(level);
                const otherLevels: Level[] = [];
                if (level0) {
                    let nextElevationLevelIndex = selectedLevelIndex;
                    while (++nextElevationLevelIndex < levels.length
                            && levels[nextElevationLevelIndex].getElevation() === level.getElevation()) {
                    }
                    if (nextElevationLevelIndex < levels.length) {
                        let nextLevel = levels[nextElevationLevelIndex];
                        const nextElevation = nextLevel.getElevation();
                        do {
                            if (nextLevel.isViewable()) {
                                otherLevels.push(nextLevel);
                            }
                        } while (++nextElevationLevelIndex < levels.length
                                && (nextLevel = levels[nextElevationLevelIndex]).getElevation() === nextElevation);
                    }
                } else {
                    let previousElevationLevelIndex = selectedLevelIndex;
                    while (--previousElevationLevelIndex >= 0
                            && levels[previousElevationLevelIndex].getElevation() === level.getElevation()) {
                    }
                    if (previousElevationLevelIndex >= 0) {
                        let previousLevel = levels[previousElevationLevelIndex];
                        const previousElevation = previousLevel.getElevation();
                        do {
                            if (previousLevel.isViewable()) {
                                otherLevels.push(previousLevel);
                            }
                        } while (--previousElevationLevelIndex >= 0
                                && (previousLevel = levels[previousElevationLevelIndex]).getElevation() === previousElevation);
                    }
                }
                if (this.otherLevelsRoomsCache == null) {
                    if (otherLevels.length !== 0) {
                        const otherLevelsRooms: Room[] = [];
                        this.home.getRooms().forEach((room) => {
                                otherLevels.forEach((otherLevel) => {
                                        if (room.getLevel() === otherLevel
                                                && (level0 && room.isFloorVisible()
                                                        || !level0 && room.isCeilingVisible())) {
                                            otherLevelsRooms.push(room);
                                        }
                                    });
                            });
                        if (otherLevelsRooms.length > 0) {
                            this.otherLevelsRoomAreaCache = this.getItemsArea(otherLevelsRooms);
                            this.otherLevelsRoomsCache = otherLevelsRooms;
                        }
                    }
                    if (this.otherLevelsRoomsCache == null) {
                        this.otherLevelsRoomsCache = [];
                    }
                }
                if (this.otherLevelsWallsCache == null) {
                    if (otherLevels.length !== 0) {
                        const otherLevelswalls: Wall[] = [];
                        this.home.getWalls().forEach((wall) => {
                            if (!this.isViewableAtLevel(wall, level)) {
                                otherLevels.forEach((otherLevel) => {
                                        if (wall.getLevel() === otherLevel) {
                                            otherLevelswalls.push(wall);
                                        }
                                    });
                            }
                        });
                        if (otherLevelswalls.length > 0) {
                            this.otherLevelsWallAreaCache = this.getItemsArea(otherLevelswalls);
                            this.otherLevelsWallsCache = otherLevelswalls;
                        }
                    }
                }
                if (this.otherLevelsWallsCache == null) {
                    this.otherLevelsWallsCache = [];
                }
            }
            if (this.otherLevelsRoomsCache.length !== 0 && this.otherLevelsRoomAreaCache != null) {
                const oldComposite = this.setTransparency(g2D,
                        this.preferences.isGridVisible() ? 0.2 : 0.1);
                g2D.setPaint("#808080");
                g2D.fill(this.otherLevelsRoomAreaCache);
                g2D.setAlpha(oldComposite);
            }
            if (this.otherLevelsWallsCache.length !== 0 && this.otherLevelsWallAreaCache != null) {
                const oldComposite = this.setTransparency(g2D,
                        this.preferences.isGridVisible() ? 0.2 : 0.1);
                this.fillAndDrawWallsArea(g2D, this.otherLevelsWallAreaCache, planScale,
                        this.getWallPaint(g2D, planScale, backgroundColor, foregroundColor, this.preferences.getNewWallPattern()),
                        foregroundColor, PlanComponent.PaintMode.PAINT);
                g2D.setAlpha(oldComposite);
            }
        }
    }

    /**
     * Sets the transparency composite to the given percentage and returns the old composite.
     */
    private setTransparency(g2D: Graphics2D, alpha: number): number {
        const oldAlpha = g2D.getAlpha();
        g2D.setAlpha(alpha);
        return oldAlpha;
    }

    /**
     * Paints background grid lines.
     */
    private paintGrid(g2D: Graphics2D, gridScale: number): void {
        const gridSize = this.getGridSize(gridScale);
        const mainGridSize = this.getMainGridSize(gridScale);
        const planBounds = this.getPlanBounds();
        const xMin = planBounds.getMinX() - PlanComponent.MARGIN;
        const yMin = planBounds.getMinY() - PlanComponent.MARGIN;
        const xMax = this.convertXPixelToModel(Math.max(this.getWidth(), this.canvas.clientWidth));
        const yMax = this.convertYPixelToModel(Math.max(this.getHeight(), this.canvas.clientHeight));
        this.paintGridLines(g2D, gridScale, xMin, xMax, yMin, yMax, gridSize, mainGridSize);
    }

    /**
     * Paints background grid lines from <code>xMin</code> to <code>xMax</code>
     * and <code>yMin</code> to <code>yMax</code>.
     */
    private paintGridLines(g2D: Graphics2D, gridScale: number, xMin: number, xMax: number, yMin: number, yMax: number, gridSize: number, mainGridSize: number): void {
        g2D.setColor(this.getGridColor());
        g2D.setStroke(new BasicStroke(0.5 / gridScale));
        for (let x = ((xMin / gridSize) | 0) * gridSize; x < xMax; x += gridSize) {
            g2D.draw(new Line2D.Double(x, yMin, x, yMax));
        }
        for (let y = ((yMin / gridSize) | 0) * gridSize; y < yMax; y += gridSize) {
            g2D.draw(new Line2D.Double(xMin, y, xMax, y));
        }
        if (mainGridSize !== gridSize) {
            g2D.setStroke(new BasicStroke(1.5 / gridScale,
                    BasicStroke.CAP_BUTT, BasicStroke.JOIN_BEVEL));
            for (let x = ((xMin / mainGridSize) | 0) * mainGridSize; x < xMax; x += mainGridSize) {
                g2D.draw(new Line2D.Double(x, yMin, x, yMax));
            }
            for (let y = ((yMin / mainGridSize) | 0) * mainGridSize; y < yMax; y += mainGridSize) {
                g2D.draw(new Line2D.Double(xMin, y, xMax, y));
            }
        }
    }

    /**
     * Returns the color used to paint the grid.
     */
    private getGridColor(): string {
        if (this.gridColor == null) {
            // compute the gray color in between background and foreground colors
            const background = ColorTools.styleToInteger(this.canvas.style.backgroundColor);
            const foreground = ColorTools.styleToInteger(this.canvas.style.color);
            const gridColorComponent = ((((background & 0xFF) + (foreground & 0xFF) + (background & 0xFF00) + (foreground & 0xFF00) + (background & 0xFF0000) + (foreground & 0xFF0000)) / 6) | 0) & 0xFF;
            this.gridColor = ColorTools.integerToHexadecimalString(gridColorComponent + (gridColorComponent << 8) + (gridColorComponent << 16));
        }
        return this.gridColor;
    }

    /**
     * Returns the space between main lines grid.
     */
    private getMainGridSize(gridScale: number): number {
        let mainGridSizes;
        const lengthUnit = this.preferences.getLengthUnit();
        if (lengthUnit.isMetric()) {
            mainGridSizes = [100, 200, 500, 1000, 2000, 5000, 10000];
        } else {
            const oneFoot = 2.54 * 12;
            mainGridSizes = [oneFoot, 3 * oneFoot, 6 * oneFoot,
                                              12 * oneFoot, 24 * oneFoot, 48 * oneFoot, 96 * oneFoot, 192 * oneFoot, 384 * oneFoot];
        }
        let mainGridSize = mainGridSizes[0];
        for (let i = 1; i < mainGridSizes.length && mainGridSize * gridScale < 50; i++) {
            mainGridSize = mainGridSizes[i];
        }
        return mainGridSize;
    }

    /**
     * Returns the space between lines grid.
     */
    private getGridSize(gridScale: number): number {
        let gridSizes;
        const lengthUnit = this.preferences.getLengthUnit();
        if (lengthUnit.isMetric()) {
            gridSizes = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
        } else {
            const oneFoot = 2.54 * 12;
            gridSizes = [2.54, 5.08, 7.62, 15.24, oneFoot, 3 * oneFoot, 6 * oneFoot,
                                      12 * oneFoot, 24 * oneFoot, 48 * oneFoot, 96 * oneFoot, 192 * oneFoot, 384 * oneFoot];
        }
        let gridSize = gridSizes[0];
        for (let i = 1; i < gridSizes.length && gridSize * gridScale < 10; i++) {
            gridSize = gridSizes[i];
        }
        return gridSize;
    }

    /**
     * Paints plan items at the given <code>level</code>.
     * @throws InterruptedIOException if painting was interrupted (may happen only
     * if <code>paintMode</code> is equal to <code>PaintMode.EXPORT</code>).
     */
    private paintContent(g2D: Graphics2D, level: Level | null, planScale: number, paintMode: PlanComponent.PaintMode): void {
        const backgroundColor = this.getBackgroundColor(paintMode);
        const foregroundColor = this.getForegroundColor(paintMode);
        if (this.backgroundPainted) {
            this.paintBackgroundImage(g2D, level, paintMode);
            if (paintMode === PlanComponent.PaintMode.PAINT) {
                this.paintOtherLevels(g2D, level, planScale, backgroundColor, foregroundColor);
                if (this.preferences.isGridVisible()) {
                    this.paintGrid(g2D, planScale);
                }
            }
        }

        this.paintHomeItems(g2D, level, planScale, backgroundColor, foregroundColor, paintMode);

        if (paintMode === PlanComponent.PaintMode.PAINT) {
            const selectedItems = this.home.getSelectedItems();
            const selectionColor = this.getSelectionColor();
            const furnitureOutlineColor = this.getFurnitureOutlineColor();
            const selectionOutlinePaint = ColorTools.toRGBAStyle(selectionColor, 0.5);
            const selectionOutlineStroke = new BasicStroke(6 / planScale,
                    BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND);
            const dimensionLinesSelectionOutlineStroke = new BasicStroke(4 / planScale,
                    BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND);
            const locationFeedbackStroke = new BasicStroke(
                    1 / planScale, BasicStroke.CAP_SQUARE, BasicStroke.JOIN_BEVEL, 0,
                    [20 / planScale, 5 / planScale, 5 / planScale, 5 / planScale], 4 / planScale);

            this.paintCamera(g2D, selectedItems, selectionOutlinePaint, selectionOutlineStroke, selectionColor,
                    planScale, backgroundColor, foregroundColor);

            if (this.alignedObjectClass != null) {
                if (Wall === this.alignedObjectClass) {
                    this.paintWallAlignmentFeedback(g2D, this.alignedObjectFeedback instanceof Wall ? this.alignedObjectFeedback : null, level, this.locationFeeback, this.showPointFeedback,
                            selectionColor, locationFeedbackStroke, planScale,
                            selectionOutlinePaint, selectionOutlineStroke);
                } else if (Room === this.alignedObjectClass) {
                    this.paintRoomAlignmentFeedback(g2D, this.alignedObjectFeedback instanceof Room ? this.alignedObjectFeedback : null, level, this.locationFeeback, this.showPointFeedback,
                            selectionColor, locationFeedbackStroke, planScale,
                            selectionOutlinePaint, selectionOutlineStroke);
                } else if (Polyline === this.alignedObjectClass) {
                    if (this.showPointFeedback && this.locationFeeback != null) {
                        this.paintPointFeedback(g2D, this.locationFeeback, selectionColor, planScale, selectionOutlinePaint, selectionOutlineStroke);
                    }
                } else if (DimensionLine === this.alignedObjectClass) {
                    this.paintDimensionLineAlignmentFeedback(g2D, this.alignedObjectFeedback instanceof DimensionLine ? this.alignedObjectFeedback : null, level, this.locationFeeback, this.showPointFeedback,
                            selectionColor, locationFeedbackStroke, planScale,
                            selectionOutlinePaint, selectionOutlineStroke);
                }
            }
            if (this.centerAngleFeedback != null && this.point1AngleFeedback != null && this.point2AngleFeedback != null) {
                this.paintAngleFeedback(g2D, this.centerAngleFeedback, this.point1AngleFeedback, this.point2AngleFeedback,
                        planScale, selectionColor);
            }
            if (this.dimensionLinesFeedback != null) {
                this.paintDimensionLines(g2D, this.dimensionLinesFeedback, [], level,
                        null, locationFeedbackStroke, null, locationFeedbackStroke, planScale,
                        backgroundColor, selectionColor, paintMode, true);
            }

            if (this.draggedItemsFeedback != null) {
                this.paintDimensionLines(g2D, Home.getDimensionLinesSubList(this.draggedItemsFeedback), this.draggedItemsFeedback, level,
                        selectionOutlinePaint, dimensionLinesSelectionOutlineStroke, null,
                        locationFeedbackStroke, planScale, backgroundColor, foregroundColor, paintMode, false);
                this.paintLabels(g2D, Home.getLabelsSubList(this.draggedItemsFeedback), this.draggedItemsFeedback, level,
                        selectionOutlinePaint, dimensionLinesSelectionOutlineStroke, null,
                        planScale, foregroundColor, paintMode);
                this.paintRoomsOutline(g2D, this.draggedItemsFeedback, level, selectionOutlinePaint, selectionOutlineStroke, null,
                        planScale, foregroundColor);
                this.paintWallsOutline(g2D, this.draggedItemsFeedback, level, selectionOutlinePaint, selectionOutlineStroke, null,
                        planScale, foregroundColor);
                this.paintFurniture(g2D, Home.getFurnitureSubList(this.draggedItemsFeedback), selectedItems, level, planScale, null,
                        foregroundColor, furnitureOutlineColor, paintMode, false);
                this.paintFurnitureOutline(g2D, this.draggedItemsFeedback, level, selectionOutlinePaint, selectionOutlineStroke, null,
                        planScale, foregroundColor);
            }

            this.paintRectangleFeedback(g2D, selectionColor, planScale);
        }
    }

    /**
     * Paints home items at the given scale, and with background and foreground colors.
     * Outline around selected items will be painted only under <code>PAINT</code> mode.
     */
    public paintHomeItems(g2D: Graphics2D, level: Level | null, planScale: number, backgroundColor: string, foregroundColor: string, paintMode: PlanComponent.PaintMode): void {
        const selectedItems = this.home.getSelectedItems();
        if (this.sortedLevelFurniture == null) {
            this.sortedLevelFurniture = this.home.getFurniture().filter((piece) => this.isViewableAtLevel(piece, level));
            CoreTools.sortArray(this.sortedLevelFurniture, {
                    compare: (piece1, piece2) => piece1.getGroundElevation() - piece2.getGroundElevation()
                });
        }
        const selectionColor = this.getSelectionColor();
        const selectionOutlinePaint = ColorTools.toRGBAStyle(selectionColor, 0.5);
        const selectionOutlineStroke = new BasicStroke(6 / planScale,
                BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND);
        const dimensionLinesSelectionOutlineStroke = new BasicStroke(4 / planScale,
                BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND);
        const locationFeedbackStroke = new BasicStroke(
                1 / planScale, BasicStroke.CAP_SQUARE, BasicStroke.JOIN_BEVEL, 0,
                [20 / planScale, 5 / planScale, 5 / planScale, 5 / planScale], 4 / planScale);

        this.paintCompass(g2D, selectedItems, planScale, foregroundColor, paintMode);

        this.paintRooms(g2D, selectedItems, level, planScale, foregroundColor, paintMode);

        this.paintWalls(g2D, selectedItems, level, planScale, backgroundColor, foregroundColor, paintMode);

        this.paintFurniture(g2D, this.sortedLevelFurniture, selectedItems, level,
                planScale, backgroundColor, foregroundColor, this.getFurnitureOutlineColor(), paintMode, true);

        this.paintPolylines(g2D, this.home.getPolylines(), selectedItems, level,
                selectionOutlinePaint, selectionColor, planScale, foregroundColor, paintMode);

        this.paintDimensionLines(g2D, this.home.getDimensionLines(), selectedItems, level,
                selectionOutlinePaint, dimensionLinesSelectionOutlineStroke, selectionColor,
                locationFeedbackStroke, planScale, backgroundColor, foregroundColor, paintMode, false);

        this.paintRoomsNameAndArea(g2D, selectedItems, planScale, foregroundColor, paintMode);

        this.paintFurnitureName(g2D, this.sortedLevelFurniture, selectedItems, planScale, foregroundColor, paintMode);

        this.paintLabels(g2D, this.home.getLabels(), selectedItems, level,
                selectionOutlinePaint, dimensionLinesSelectionOutlineStroke,
                selectionColor, planScale, foregroundColor, paintMode);

        if (paintMode === PlanComponent.PaintMode.PAINT
                && this.selectedItemsOutlinePainted) {
            this.paintCompassOutline(g2D, selectedItems, selectionOutlinePaint, selectionOutlineStroke, selectionColor,
                    planScale, foregroundColor);
            this.paintRoomsOutline(g2D, selectedItems, level, selectionOutlinePaint, selectionOutlineStroke, selectionColor,
                    planScale, foregroundColor);
            this.paintWallsOutline(g2D, selectedItems, level, selectionOutlinePaint, selectionOutlineStroke, selectionColor,
                    planScale, foregroundColor);
            this.paintFurnitureOutline(g2D, selectedItems, level, selectionOutlinePaint, selectionOutlineStroke, selectionColor,
                    planScale, foregroundColor);
        }
    }

    /**
     * Returns the color used to draw selection outlines.
     */
    public getSelectionColor(): string {
        return PlanComponent.getDefaultSelectionColor(this);
    }

    /**
     * Returns the default color used to draw selection outlines.
     * Note that the default selection color may be forced using CSS by setting backgroundColor with the ::selection selector.
     */
    public static getDefaultSelectionColor(planComponent: PlanComponent): string {
        if (PlanComponent.shared.defaultSelectionColor == null) {
            let color = window.getComputedStyle(planComponent.container, "::selection").backgroundColor;
            if (color.indexOf("rgb") === -1
                    || ColorTools.isTransparent(color)
                    || color == window.getComputedStyle(planComponent.container).backgroundColor) {
                planComponent.container.style.color = "Highlight";
                color = window.getComputedStyle(planComponent.container).color;
            }
            if (color.indexOf("rgb") === -1
                    || ColorTools.isTransparent(color)
                    || color == window.getComputedStyle(planComponent.container).backgroundColor) {
                PlanComponent.shared.defaultSelectionColor = "#0042E0";
            } else {
                PlanComponent.shared.defaultSelectionColor = ColorTools.styleToHexadecimalString(color);
            }
        }
        return PlanComponent.shared.defaultSelectionColor;
    }

    /**
     * Returns the color used to draw furniture outline of
     * the shape where a user can click to select a piece of furniture.
     */
    public getFurnitureOutlineColor(): string {
        return ColorTools.toRGBAStyle(this.getForeground(), 0.33);
    }

    /**
     * Returns the image of a floor texture, the wait image while it's being read.
     * Under another mode than <code>PAINT</code> it's read at once, for the next time it's asked for.
     */
    private getFloorTextureImage(floorTexture: HomeTexture, paintMode: PlanComponent.PaintMode): HTMLImageElement {
        const content = PlanComponent.toURLContent(floorTexture.getImage());
        const knownImage = this.floorTextureImagesCache[content.getURL()];
        if (knownImage !== undefined) {
            return knownImage;
        }
        const waitImage = TextureManager.getInstance().getWaitImage();
        this.floorTextureImagesCache[content.getURL()] = waitImage;
        const waitForTexture = paintMode !== PlanComponent.PaintMode.PAINT;
        TextureManager.getInstance().loadTexture(content, waitForTexture, {
            textureUpdated: (texture) => {
                this.floorTextureImagesCache[content.getURL()] = texture;
                if (!waitForTexture) {
                    this.repaint();
                }
            },
            textureError: () => {
                this.floorTextureImagesCache[content.getURL()] = TextureManager.getInstance().getErrorImage();
            }
        });
        return waitImage;
    }

    /**
     * Paints rooms.
     */
    private paintRooms(g2D: Graphics2D, selectedItems: Selectable[], level: Level | null, planScale: number, foregroundColor: string, paintMode: PlanComponent.PaintMode): void {
        if (this.sortedLevelRooms == null) {
            this.sortedLevelRooms = this.home.getRooms().filter((room) => this.isViewableAtLevel(room, level));
            CoreTools.sortArray(this.sortedLevelRooms, {
                    compare: (room1, room2) => {
                        if (room1.isFloorVisible() === room2.isFloorVisible()
                                && room1.isCeilingVisible() === room2.isCeilingVisible()) {
                            return 0;
                        } else if (!room1.isFloorVisible() && !room1.isCeilingVisible()
                                              || room1.isFloorVisible() && room2.isCeilingVisible()) {
                            return -1;
                        } else {
                            return 1;
                        }
                    }
                });
        }
        const defaultFillPaint = paintMode === PlanComponent.PaintMode.PRINT
                ? "#000000"
                : "#808080";
        g2D.setStroke(new BasicStroke(this.getStrokeWidth(Room, paintMode) / planScale));
        for (let i = 0; i < this.sortedLevelRooms.length; i++) {
            const room = this.sortedLevelRooms[i];
            const selectedRoom = selectedItems.indexOf(room) >= 0;
            if (paintMode !== PlanComponent.PaintMode.CLIPBOARD
                    || selectedRoom) {
                g2D.setPaint(defaultFillPaint);
                let textureAngle = 0;
                let textureScaleX = 1;
                let textureScaleY = 1;
                let textureOffsetX = 0;
                let textureOffsetY = 0;
                let floorTexture = null;
                if (this.preferences.isRoomFloorColoredOrTextured() && room.isFloorVisible()) {
                    const floorColor = room.getFloorColor();
                    if (floorColor != null) {
                        g2D.setPaint(ColorTools.integerToHexadecimalString(floorColor));
                    } else {
                        floorTexture = room.getFloorTexture();
                        if (floorTexture != null) {
                            const textureImage = this.getFloorTextureImage(floorTexture, paintMode);
                            if (floorTexture.isFittingArea()) {
                                const min = room.getBoundsMinimumCoordinates();
                                const max = room.getBoundsMaximumCoordinates();
                                textureScaleX = (max[0] - min[0]) / textureImage.naturalWidth;
                                textureScaleY = (max[1] - min[1]) / textureImage.naturalHeight;
                                textureOffsetX = min[0] / textureScaleX;
                                textureOffsetY = min[1] / textureScaleY;
                            } else {
                                let textureWidth = floorTexture.getWidth();
                                let textureHeight = floorTexture.getHeight();
                                if (textureWidth === -1 || textureHeight === -1) {
                                    textureWidth = 100;
                                    textureHeight = 100;
                                }
                                const textureScale = floorTexture.getScale();
                                textureScaleX = (textureWidth * textureScale) / textureImage.naturalWidth;
                                textureScaleY = (textureHeight * textureScale) / textureImage.naturalHeight;
                                textureAngle = floorTexture.getAngle();
                                const cosAngle = Math.cos(textureAngle);
                                const sinAngle = Math.sin(textureAngle);
                                textureOffsetX = (floorTexture.getXOffset() * textureImage.naturalWidth * cosAngle - floorTexture.getYOffset() * textureImage.height * sinAngle);
                                textureOffsetY = (-floorTexture.getXOffset() * textureImage.naturalWidth * sinAngle - floorTexture.getYOffset() * textureImage.height * cosAngle);
                            }
                            g2D.setPaint(g2D.createPattern(textureImage));
                        }
                    }
                }

                const oldComposite = this.setTransparency(g2D, room.isFloorVisible() ? 0.75 : 0.5);
                let transform = null;
                if (floorTexture != null) {
                    g2D.scale(textureScaleX, textureScaleY);
                    g2D.rotate(textureAngle, 0, 0);
                    g2D.translate(textureOffsetX, textureOffsetY);
                    transform = AffineTransform.getTranslateInstance(-textureOffsetX, -textureOffsetY);
                    transform.rotate(-textureAngle, 0, 0);
                    transform.scale(1 / textureScaleX, 1 / textureScaleY);
                }
                let roomShape = ShapeTools.getShape(room.getPoints(), true, transform);
                this.fillShape(g2D, roomShape, paintMode);
                if (floorTexture != null) {
                    g2D.translate(-textureOffsetX, -textureOffsetY);
                    g2D.rotate(-textureAngle, 0, 0);
                    g2D.scale(1 / textureScaleX, 1 / textureScaleY);
                    roomShape = ShapeTools.getShape(room.getPoints(), true);
                }
                g2D.setAlpha(oldComposite);
                g2D.setPaint(foregroundColor);
                g2D.draw(roomShape);
            }
        }
    }

    /**
     * Fills the given <code>shape</code>.
     */
    private fillShape(g2D: Graphics2D, shape: Shape, paintMode: PlanComponent.PaintMode): void {
        g2D.fill(shape);
    }

    /**
     * Paints rooms name and area.
     */
    private paintRoomsNameAndArea(g2D: Graphics2D, selectedItems: Selectable[], planScale: number, foregroundColor: string, paintMode: PlanComponent.PaintMode): void {
        g2D.setPaint(foregroundColor);
        const previousFont = g2D.getFont();
        (this.sortedLevelRooms ?? []).forEach((room) => {
                const selectedRoom = (selectedItems.indexOf(room) >= 0);
                if (paintMode !== PlanComponent.PaintMode.CLIPBOARD
                        || selectedRoom) {
                    const xRoomCenter = room.getXCenter();
                    const yRoomCenter = room.getYCenter();
                    let name = room.getName();
                    if (name != null) {
                        name = name.trim();
                        if (name.length > 0) {
                            this.paintText(g2D, Room, name, room.getNameStyle(), null,
                                    xRoomCenter + room.getNameXOffset(),
                                    yRoomCenter + room.getNameYOffset(),
                                    room.getNameAngle(), previousFont);
                        }
                    }
                    if (room.isAreaVisible()) {
                        const area = room.getArea();
                        if (area > 0.01) {
                            const areaText = this.preferences.getLengthUnit().getAreaFormatWithUnit().format(area);
                            this.paintText(g2D, Room, areaText, room.getAreaStyle(), null,
                                    xRoomCenter + room.getAreaXOffset(),
                                    yRoomCenter + room.getAreaYOffset(),
                                    room.getAreaAngle(), previousFont);
                        }
                    }
                }
            });
        g2D.setFont(previousFont);
    }

    /**
     * Paints the given <code>text</code> centered at the point (<code>x</code>,<code>y</code>).
     */
    private paintText(g2D: Graphics2D, selectableClass: ClassOf<Selectable>, text: string | null, style: TextStyle | null, outlineColor: number | null, x: number, y: number, angle: number, defaultFont: string): void {
        const previousTransform = g2D.getTransform();
        g2D.translate(x, y);
        g2D.rotate(angle);
        if (style == null) {
            style = this.preferences.getDefaultTextStyle(selectableClass);
        }
        const fontMetrics = this.getFontMetrics(defaultFont, style);
        const lines = PlanComponent.getLines(text);
        const lineWidths = new Array<number>(lines.length);
        let textWidth = -3.4028235E38;
        for (let i = 0; i < lines.length; i++) {
            lineWidths[i] = fontMetrics.getStringBounds(lines[i]).getWidth();
            textWidth = Math.max(lineWidths[i], textWidth);
        }
        let outlineShift = 0;
        let font;
        if (outlineColor != null) {
            const stroke = new BasicStroke(style.getFontSize() * 0.05);
            // Call deriveStyleWithFontSize, the deriveStyle method that takes a float parameter,
            // to avoid confusion with the one that takes a TextStyle.Alignment parameter
            const outlineStyle = style.deriveStyleWithFontSize(style.getFontSize() - stroke.getLineWidth());
            font = this.getFont(defaultFont, outlineStyle);
            g2D.setStroke(stroke);
            outlineShift = stroke.getLineWidth() / 2;
        } else {
            font = this.getFont(defaultFont, style);
        }
        g2D.setFont(font);

        for (let i = lines.length - 1; i >= 0; i--) {
            const line = lines[i];
            let translationX = 0;
            if (style.getAlignment() === TextStyle.Alignment.LEFT) {
                translationX = 0;
            } else if (style.getAlignment() === TextStyle.Alignment.RIGHT) {
                translationX = -lineWidths[i];
            } else {
                translationX = -lineWidths[i] / 2;
            }
            translationX += outlineShift;
            g2D.translate(translationX, 0);
            if (outlineColor != null) {
                const defaultColor = g2D.getColor();
                g2D.setColor(ColorTools.integerToHexadecimalString(outlineColor));
                g2D.drawStringOutline(line, 0, 0);
                g2D.setColor(defaultColor);
            }
            g2D.drawString(line, 0, 0);
            g2D.translate(-translationX, -fontMetrics.getHeight());
        }
        g2D.setTransform(previousTransform);
    }

    /**
     * Paints the outline of rooms among <code>items</code> and indicators if
     * <code>items</code> contains only one room and indicator paint isn't <code>null</code>.
     */
    private paintRoomsOutline(g2D: Graphics2D, items: Selectable[], level: Level | null, selectionOutlinePaint: PlanComponent.Paint, selectionOutlineStroke: BasicStroke, indicatorPaint: PlanComponent.Paint, planScale: number, foregroundColor: string): void {
        const rooms = Home.getRoomsSubList(items);
        const previousTransform = g2D.getTransform();
        const scaleInverse = 1 / planScale;
        for (let i = 0; i < rooms.length; i++) {
            const room = rooms[i];
            if (this.isViewableAtLevel(room, level)) {
                g2D.setPaint(selectionOutlinePaint);
                g2D.setStroke(selectionOutlineStroke);
                g2D.draw(ShapeTools.getShape(room.getPoints(), true, null));

                if (indicatorPaint != null) {
                    g2D.setPaint(indicatorPaint);
                    room.getPoints().forEach((point) => {
                            g2D.translate(point[0], point[1]);
                            g2D.scale(scaleInverse, scaleInverse);
                            g2D.setStroke(PlanShapes.POINT_STROKE);
                            g2D.fill(PlanShapes.WALL_POINT);
                            g2D.setTransform(previousTransform);
                        });
                }
            }
        }

        g2D.setPaint(foregroundColor);
        g2D.setStroke(new BasicStroke(this.getStrokeWidth(Room, PlanComponent.PaintMode.PAINT) / planScale));
        for (let i = 0; i < rooms.length; i++) {
            const room = rooms[i];
            if (this.isViewableAtLevel(room, level)) {
                g2D.draw(ShapeTools.getShape(room.getPoints(), true, null));
            }
        }

        if (items.length === 1
                && rooms.length === 1
                && indicatorPaint != null) {
            const selectedRoom = rooms[0];
            if (this.isViewableAtLevel(selectedRoom, level)) {
                g2D.setPaint(indicatorPaint);
                this.paintPointsResizeIndicators(g2D, selectedRoom, indicatorPaint, planScale, true, 0, 0, true);
                this.paintRoomNameOffsetIndicator(g2D, selectedRoom, indicatorPaint, planScale);
                this.paintRoomAreaOffsetIndicator(g2D, selectedRoom, indicatorPaint, planScale);
            }
        }
    }

    private drawIndicator(g2D: Graphics2D, indicator: Shape | null): void {
        if (indicator != null) {
            g2D.draw(indicator);
        }
    }

    /**
     * Paints resize indicators on selectable <code>item</code>.
     */
    private paintPointsResizeIndicators(g2D: Graphics2D, item: Selectable, indicatorPaint: PlanComponent.Paint, planScale: number, closedPath: boolean, angleAtStart: number, angleAtEnd: number, orientateIndicatorOutsideShape: boolean): void {
        if (this.resizeIndicatorVisible) {
            g2D.setPaint(indicatorPaint);
            g2D.setStroke(PlanShapes.INDICATOR_STROKE);
            const previousTransform = g2D.getTransform();
            const scaleInverse = 1 / planScale;
            const points = item.getPoints();
            const resizeIndicator = this.getIndicator(item, PlanComponent.IndicatorType.RESIZE);
            for (let i = 0; i < points.length; i++) {
                const point = points[i];
                g2D.translate(point[0], point[1]);
                g2D.scale(scaleInverse, scaleInverse);
                const previousPoint = i === 0
                        ? points[points.length - 1]
                        : points[i - 1];
                const nextPoint = i === points.length - 1
                        ? points[0]
                        : points[i + 1];
                let angle = 0;
                if (closedPath || (i > 0 && i < points.length - 1)) {
                    const distance1 = Point2D.distance(
                            previousPoint[0], previousPoint[1], point[0], point[1]);
                    const xNormal1 = (point[1] - previousPoint[1]) / distance1;
                    const yNormal1 = (previousPoint[0] - point[0]) / distance1;
                    const distance2 = Point2D.distance(
                            nextPoint[0], nextPoint[1], point[0], point[1]);
                    const xNormal2 = (nextPoint[1] - point[1]) / distance2;
                    const yNormal2 = (point[0] - nextPoint[0]) / distance2;
                    angle = Math.atan2(yNormal1 + yNormal2, xNormal1 + xNormal2);
                    if (orientateIndicatorOutsideShape
                                && item.containsPoint(point[0] + Math.cos(angle),
                                        point[1] + Math.sin(angle), 0.001)
                            || !orientateIndicatorOutsideShape
                                    && (xNormal1 * yNormal2 - yNormal1 * xNormal2) < 0) {
                        angle += Math.PI;
                    }
                } else if (i === 0) {
                    angle = angleAtStart;
                } else {
                    angle = angleAtEnd;
                }
                g2D.rotate(angle);
                this.drawIndicator(g2D, resizeIndicator);
                g2D.setTransform(previousTransform);
            }
        }
    }

    /**
     * Returns the shape of the given indicator type.
     */
    public getIndicator(item: Selectable | null, indicatorType: PlanComponent.IndicatorType): Shape | null {
        if (PlanComponent.IndicatorType.RESIZE === indicatorType) {
            if (item instanceof HomePieceOfFurniture) {
                return PlanShapes.FURNITURE_RESIZE_INDICATOR;
            } else if (item instanceof Compass) {
                return PlanShapes.COMPASS_RESIZE_INDICATOR;
            } else {
                return PlanShapes.WALL_AND_LINE_RESIZE_INDICATOR;
            }
        } else if (PlanComponent.IndicatorType.ROTATE === indicatorType) {
            if (item instanceof HomePieceOfFurniture) {
                return PlanShapes.FURNITURE_ROTATION_INDICATOR;
            } else if (item instanceof Compass) {
                return PlanShapes.COMPASS_ROTATION_INDICATOR;
            } else if (item instanceof Camera) {
                return PlanShapes.CAMERA_YAW_ROTATION_INDICATOR;
            } else if (item instanceof DimensionLine) {
                return PlanShapes.DIMENSION_LINE_HEIGHT_ROTATION_INDICATOR;
            }
        } else if (PlanComponent.IndicatorType.ELEVATE === indicatorType) {
            if (item instanceof Camera) {
                return PlanShapes.CAMERA_ELEVATION_INDICATOR;
            } else {
                return PlanShapes.ELEVATION_INDICATOR;
            }
        } else if (PlanComponent.IndicatorType.RESIZE_HEIGHT === indicatorType) {
            if (item instanceof HomePieceOfFurniture) {
                return PlanShapes.FURNITURE_HEIGHT_INDICATOR;
            } else if (item instanceof DimensionLine) {
                return PlanShapes.DIMENSION_LINE_HEIGHT_INDICATOR;
            }
        } else if (PlanComponent.IndicatorType.CHANGE_POWER === indicatorType) {
            if (item instanceof HomeLight) {
                return PlanShapes.LIGHT_POWER_INDICATOR;
            }
        } else if (PlanComponent.IndicatorType.MOVE_TEXT === indicatorType) {
            return PlanShapes.TEXT_LOCATION_INDICATOR;
        } else if (PlanComponent.IndicatorType.ROTATE_TEXT === indicatorType) {
            return PlanShapes.TEXT_ANGLE_INDICATOR;
        } else if (PlanComponent.IndicatorType.ROTATE_PITCH === indicatorType) {
            if (item instanceof HomePieceOfFurniture) {
                return PlanShapes.FURNITURE_PITCH_ROTATION_INDICATOR;
            } else if (item instanceof Camera) {
                return PlanShapes.CAMERA_PITCH_ROTATION_INDICATOR;
            }
        } else if (PlanComponent.IndicatorType.ROTATE_ROLL === indicatorType) {
            if (item instanceof HomePieceOfFurniture) {
                return PlanShapes.FURNITURE_ROLL_ROTATION_INDICATOR;
            }
        } else if (PlanComponent.IndicatorType.ARC_EXTENT === indicatorType) {
            if (item instanceof Wall) {
                return PlanShapes.WALL_ARC_EXTENT_INDICATOR;
            }
        }
        return null;
    }

    /**
     * Paints name indicator on <code>room</code>.
     */
    private paintRoomNameOffsetIndicator(g2D: Graphics2D, room: Room, indicatorPaint: PlanComponent.Paint, planScale: number): void {
        const name = room.getName();
        if (this.resizeIndicatorVisible
                && name != null
                && name.trim().length > 0) {
            const xName = room.getXCenter() + room.getNameXOffset();
            const yName = room.getYCenter() + room.getNameYOffset();
            this.paintTextIndicators(g2D, room, this.getLineCount(name),
                    room.getNameStyle(), xName, yName, room.getNameAngle(), indicatorPaint, planScale);
        }
    }

    /**
     * Paints resize indicator on <code>room</code>.
     */
    private paintRoomAreaOffsetIndicator(g2D: Graphics2D, room: Room, indicatorPaint: PlanComponent.Paint, planScale: number): void {
        if (this.resizeIndicatorVisible
                && room.isAreaVisible()
                && room.getArea() > 0.01) {
            const xArea = room.getXCenter() + room.getAreaXOffset();
            const yArea = room.getYCenter() + room.getAreaYOffset();
            this.paintTextIndicators(g2D, room, 1, room.getAreaStyle(), xArea, yArea, room.getAreaAngle(),
                    indicatorPaint, planScale);
        }
    }

    /**
     * Paints text location and angle indicators at the given coordinates.
     */
    private paintTextIndicators(g2D: Graphics2D, selectableObject: Selectable, lineCount: number, style: TextStyle | null, x: number, y: number, angle: number, indicatorPaint: PlanComponent.Paint, planScale: number): void {
        if (this.resizeIndicatorVisible) {
            g2D.setPaint(indicatorPaint);
            g2D.setStroke(PlanShapes.INDICATOR_STROKE);
            const previousTransform = g2D.getTransform();
            const scaleInverse = 1 / planScale;
            g2D.translate(x, y);
            g2D.rotate(angle);
            g2D.scale(scaleInverse, scaleInverse);
            if (selectableObject instanceof Label) {
                g2D.draw(PlanShapes.LABEL_CENTER_INDICATOR);
            } else {
                this.drawIndicator(g2D, this.getIndicator(null, PlanComponent.IndicatorType.MOVE_TEXT));
            }
            if (style == null) {
                style = UserPreferences.DEFAULT_TEXT_STYLE;
            }
            const fontMetrics = this.getFontMetrics(g2D.getFont(), style);
            g2D.setTransform(previousTransform);
            g2D.translate(x, y);
            g2D.rotate(angle);
            g2D.translate(0, -fontMetrics.getHeight() * (lineCount - 1)
                    - fontMetrics.getAscent() * (selectableObject instanceof Label ? 1 : 0.85));
            g2D.scale(scaleInverse, scaleInverse);
            this.drawIndicator(g2D, this.getIndicator(null, PlanComponent.IndicatorType.ROTATE_TEXT));
            g2D.setTransform(previousTransform);
        }
    }

    /**
     * Returns the number of lines in the given <code>text</code> ignoring trailing line returns.
     */
    private getLineCount(text: string | null): number {
        return PlanComponent.getLines(text).length;
    }

    /**
     * Paints walls.
     */
    private paintWalls(g2D: Graphics2D, selectedItems: Selectable[], level: Level | null, planScale: number, backgroundColor: string, foregroundColor: string, paintMode: PlanComponent.PaintMode): void {
        let wallAreas: PlanComponent.WallArea[];
        if (paintMode !== PlanComponent.PaintMode.CLIPBOARD) {
            wallAreas = this.getWallAreasAtLevel(level);
        } else {
            const paintedWalls = Home.getWallsSubList(selectedItems);
            wallAreas = this.getWallAreas(this.getDrawableWallsAtLevel(paintedWalls, level));
        }
        const wallPaintScale = paintMode === PlanComponent.PaintMode.PRINT
                ? planScale / 72 * 150
                : planScale;
        let oldComposite = null;
        if (paintMode === PlanComponent.PaintMode.PAINT
                && this.backgroundPainted
                && this.backgroundImageCache != null
                && this.wallsDoorsOrWindowsModification) {
            oldComposite = this.setTransparency(g2D, 0.5);
        }

        for (const wallArea of wallAreas) {
            this.fillAndDrawWallsArea(g2D, wallArea.area, planScale,
                    this.getWallPaint(g2D, wallPaintScale, backgroundColor, foregroundColor,
                            wallArea.pattern != null ? wallArea.pattern : this.preferences.getWallPattern()), foregroundColor, paintMode);
        }
        if (oldComposite != null) {
            g2D.setAlpha(oldComposite);
        }
    }

    /**
     * Fills and paints the given area.
     */
    private fillAndDrawWallsArea(g2D: Graphics2D, area: Area, planScale: number, fillPaint: PlanComponent.Paint, drawPaint: PlanComponent.Paint, paintMode: PlanComponent.PaintMode): void {
        g2D.setPaint(fillPaint);
        const patternScale = 1 / planScale;
        g2D.scale(patternScale, patternScale);
        const filledArea = area.clone();
        filledArea.transform(AffineTransform.getScaleInstance(1 / patternScale, 1 / patternScale));
        this.fillShape(g2D, filledArea, paintMode);
        g2D.scale(1 / patternScale, 1 / patternScale);
        g2D.setPaint(drawPaint);
        g2D.setStroke(new BasicStroke(this.getStrokeWidth(Wall, paintMode) / planScale));
        g2D.draw(area);
    }

    /**
     * Paints the outline of walls among <code>items</code> and a resize indicator if
     * <code>items</code> contains only one wall and indicator paint isn't <code>null</code>.
     */
    private paintWallsOutline(g2D: Graphics2D, items: Selectable[], level: Level | null, selectionOutlinePaint: PlanComponent.Paint, selectionOutlineStroke: BasicStroke, indicatorPaint: PlanComponent.Paint, planScale: number, foregroundColor: string): void {
        const scaleInverse = 1 / planScale;
        const walls = Home.getWallsSubList(items);
        const previousTransform = g2D.getTransform();
        for (let i = 0; i < walls.length; i++) {
            const wall = walls[i];
            if (this.isViewableAtLevel(wall, level)) {
                g2D.setPaint(selectionOutlinePaint);
                g2D.setStroke(selectionOutlineStroke);
                g2D.draw(ShapeTools.getShape(wall.getPoints(), true, null));

                if (indicatorPaint != null) {
                    g2D.translate(wall.getXStart(), wall.getYStart());
                    g2D.scale(scaleInverse, scaleInverse);
                    g2D.setPaint(indicatorPaint);
                    g2D.setStroke(PlanShapes.POINT_STROKE);
                    g2D.fill(PlanShapes.WALL_POINT);

                    const arcExtent = wall.getArcExtent();
                    let indicatorAngle = 0;
                    let distanceAtScale = 0;
                    let xArcCircleCenter = 0;
                    let yArcCircleCenter = 0;
                    let arcCircleRadius = 0;
                    const startPointToEndPointDistance = wall.getStartPointToEndPointDistance();
                    const wallAngle = Math.atan2(wall.getYEnd() - wall.getYStart(),
                            wall.getXEnd() - wall.getXStart());
                    if (arcExtent != null && arcExtent !== 0) {
                        xArcCircleCenter = wall.getXArcCircleCenter();
                        yArcCircleCenter = wall.getYArcCircleCenter();
                        arcCircleRadius = Point2D.distance(wall.getXStart(), wall.getYStart(),
                                xArcCircleCenter, yArcCircleCenter);
                        distanceAtScale = arcCircleRadius * Math.abs(arcExtent) * planScale;
                        indicatorAngle = Math.atan2(yArcCircleCenter - wall.getYStart(),
                                        xArcCircleCenter - wall.getXStart())
                                + (arcExtent > 0 ? -Math.PI / 2 : Math.PI / 2);
                    } else {
                        distanceAtScale = startPointToEndPointDistance * planScale;
                        indicatorAngle = wallAngle;
                    }
                    if (distanceAtScale < 30) {
                        g2D.rotate(wallAngle);
                        if (arcExtent != null) {
                            const wallToStartPointArcCircleCenterAngle = Math.abs(arcExtent) > Math.PI
                                    ? -(Math.PI + arcExtent) / 2
                                    : (Math.PI - arcExtent) / 2;
                            const arcCircleCenterToWallDistance = (Math.tan(wallToStartPointArcCircleCenterAngle)
                                    * startPointToEndPointDistance / 2);
                            g2D.translate(startPointToEndPointDistance * planScale / 2,
                                    (arcCircleCenterToWallDistance - arcCircleRadius * (Math.abs(wallAngle) > Math.PI / 2 ? -1 : 1)) * planScale);
                        } else {
                            g2D.translate(distanceAtScale / 2, 0);
                        }
                    } else {
                        g2D.rotate(indicatorAngle);
                        g2D.translate(8, 0);
                    }
                    g2D.draw(PlanShapes.WALL_ORIENTATION_INDICATOR);
                    g2D.setTransform(previousTransform);
                    g2D.translate(wall.getXEnd(), wall.getYEnd());
                    g2D.scale(scaleInverse, scaleInverse);
                    g2D.fill(PlanShapes.WALL_POINT);
                    if (distanceAtScale >= 30) {
                        if (arcExtent != null) {
                            indicatorAngle += arcExtent;
                        }
                        g2D.rotate(indicatorAngle);
                        g2D.translate(-10, 0);
                        g2D.draw(PlanShapes.WALL_ORIENTATION_INDICATOR);
                    }
                    g2D.setTransform(previousTransform);
                }
            }
        }
        g2D.setPaint(foregroundColor);
        g2D.setStroke(new BasicStroke(this.getStrokeWidth(Wall, PlanComponent.PaintMode.PAINT) / planScale));
        for (const wallArea of this.getWallAreas(this.getDrawableWallsAtLevel(walls, level))) {
            g2D.draw(wallArea.area);
        }
        if (items.length === 1
                && walls.length === 1
                && indicatorPaint != null) {
            const wall = walls[0];
            if (this.isViewableAtLevel(wall, level)) {
                this.paintWallResizeIndicators(g2D, wall, indicatorPaint, planScale);
            }
        }
    }

    /**
     * Returns <code>true</code> if the given item can be viewed in the plan at a level.
     */
    public isViewableAtLevel(item: Elevatable, level: Level | null): boolean {
        const itemLevel = item.getLevel();
        return itemLevel == null
                || (itemLevel.isViewable()
                        && item.isAtLevel(level));
    }

    /**
     * Paints resize indicators on <code>wall</code>.
     */
    private paintWallResizeIndicators(g2D: Graphics2D, wall: Wall, indicatorPaint: PlanComponent.Paint, planScale: number): void {
        if (this.resizeIndicatorVisible) {
            g2D.setPaint(indicatorPaint);
            g2D.setStroke(PlanShapes.INDICATOR_STROKE);
            const previousTransform = g2D.getTransform();
            const scaleInverse = 1 / planScale;
            const wallPoints = wall.getPoints();
            const leftSideMiddlePointIndex = (wallPoints.length / 4 | 0);
            const wallAngle = Math.atan2(wall.getYEnd() - wall.getYStart(),
                    wall.getXEnd() - wall.getXStart());

            if (wallPoints.length % 4 === 0) {
                g2D.translate((wallPoints[leftSideMiddlePointIndex - 1][0] + wallPoints[leftSideMiddlePointIndex][0]) / 2,
                        (wallPoints[leftSideMiddlePointIndex - 1][1] + wallPoints[leftSideMiddlePointIndex][1]) / 2);
            } else {
                g2D.translate(wallPoints[leftSideMiddlePointIndex][0], wallPoints[leftSideMiddlePointIndex][1]);
            }
            g2D.scale(scaleInverse, scaleInverse);
            g2D.rotate(wallAngle + Math.PI);
            this.drawIndicator(g2D, this.getIndicator(wall, PlanComponent.IndicatorType.ARC_EXTENT));
            g2D.setTransform(previousTransform);

            const arcExtent = wall.getArcExtent();
            let indicatorAngle = 0;
            if (arcExtent != null && arcExtent !== 0) {
                indicatorAngle = Math.atan2(wall.getYArcCircleCenter() - wall.getYEnd(),
                                wall.getXArcCircleCenter() - wall.getXEnd())
                        + (arcExtent > 0 ? -Math.PI / 2 : Math.PI / 2);
            } else {
                indicatorAngle = wallAngle;
            }

            g2D.translate(wall.getXEnd(), wall.getYEnd());
            g2D.scale(scaleInverse, scaleInverse);
            g2D.rotate(indicatorAngle);
            this.drawIndicator(g2D, this.getIndicator(wall, PlanComponent.IndicatorType.RESIZE));
            g2D.setTransform(previousTransform);

            if (arcExtent != null) {
                indicatorAngle += Math.PI - arcExtent;
            } else {
                indicatorAngle += Math.PI;
            }

            g2D.translate(wall.getXStart(), wall.getYStart());
            g2D.scale(scaleInverse, scaleInverse);
            g2D.rotate(indicatorAngle);
            this.drawIndicator(g2D, this.getIndicator(wall, PlanComponent.IndicatorType.RESIZE));
            g2D.setTransform(previousTransform);
        }
    }

    /**
     * Returns areas matching the union of home wall shapes sorted by pattern.
     */
    private getWallAreasAtLevel(level: Level | null): PlanComponent.WallArea[] {
        if (this.wallAreasCache == null) {
            this.wallAreasCache = this.getWallAreas(this.getDrawableWallsAtLevel(this.home.getWalls(), level));
        }
        return this.wallAreasCache;
    }

    /**
     * Returns the walls that belong to the given <code>level</code> in home.
     */
    private getDrawableWallsAtLevel(walls: Wall[], level: Level | null): Wall[] {
        const wallsAtLevel = [];
        for (let i = 0; i < walls.length; i++) {
            const wall = walls[i];
            if (this.isViewableAtLevel(wall, level)) {
                wallsAtLevel.push(wall);
            }
        }
        return wallsAtLevel;
    }

    /**
     * Returns areas matching the union of <code>walls</code> shapes sorted by pattern.
     * @return Map<Collection<Wall>, Area>
     */
    private getWallAreas(walls: Wall[]): PlanComponent.WallArea[] {
        if (walls.length === 0) {
            return [];
        }
        const pattern = walls[0].getPattern();
        if (walls.every((wall) => wall.getPattern() === pattern)) {
            return [{pattern: pattern, area: this.getItemsArea(walls)}];
        }
        const sortedWalls: { pattern: TextureImage | null; walls: Wall[] }[] = [];
        for (const wall of walls) {
            const wallPattern = wall.getPattern() ?? this.preferences.getWallPattern();
            const samePattern = sortedWalls.filter((group) => PlanComponent.isSamePattern(group.pattern, wallPattern))[0];
            if (samePattern !== undefined) {
                samePattern.walls.push(wall);
            } else {
                sortedWalls.push({pattern: wallPattern, walls: [wall]});
            }
        }
        return sortedWalls.map((group) => ({pattern: group.walls[0].getPattern(), area: this.getItemsArea(group.walls)}));
    }

    private static isSamePattern(pattern1: TextureImage | null, pattern2: TextureImage | null): boolean {
        return pattern1 === pattern2
            || pattern1 instanceof DefaultPatternTexture && pattern1.equals(pattern2);
    }

    /**
     * Returns an area matching the union of all <code>items</code> shapes.
     */
    private getItemsArea(items: Selectable[]): Area {
        const itemsArea = new Area();
        items.forEach((item) => {
                itemsArea.add(new Area(ShapeTools.getShape(item.getPoints(), true, null)));
            });
        return itemsArea;
    }

    /**
     * Modifies the pattern image to substitute the transparent color with backgroundColor and the black color with the foregroundColor.
     * @param image the orginal pattern image (black over transparent background)
     * @param foregroundColor the foreground color
     * @param backgroundColor the background color
     * @return the final pattern image with the substituted colors
     */
    private makePatternImage(image: HTMLImageElement, foregroundColor: string, backgroundColor: string): HTMLImageElement {
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d");
        if (context == null) {
            throw new TypeError("The browser can't draw a pattern");
        }
        context.fillStyle = "#FFFFFF";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0);
        const imageData = context.getImageData(0, 0, image.naturalWidth, image.height).data;
        const bgColor = ColorTools.hexadecimalStringToInteger(backgroundColor);
        const fgColor = ColorTools.hexadecimalStringToInteger(foregroundColor);
        const updatedImageData = context.createImageData(image.naturalWidth, image.height);
        for (let i = 0; i < imageData.length; i += 4) {
            updatedImageData.data[i + 3] = 0xFF;
            if (imageData[i] === 0xFF && imageData[i + 1] === 0xFF && imageData[i + 2] === 0xFF) {
                // Change white pixels to background color
                updatedImageData.data[i] = (bgColor & 0xFF0000) >> 16;
                updatedImageData.data[i + 1] = (bgColor & 0xFF00) >> 8;
                updatedImageData.data[i + 2] = bgColor & 0xFF;
            } else if (imageData[i] === 0 && imageData[i + 1] === 0 && imageData[i + 2] === 0) {
                // Change black pixels to foreground color
                updatedImageData.data[i] = (fgColor & 0xFF0000) >> 16;
                updatedImageData.data[i + 1] = (fgColor & 0xFF00) >> 8;
                updatedImageData.data[i + 2] = fgColor & 0xFF;
            } else {
                // Change color mixing foreground and background color
                const percent = 1 - (imageData[i] + imageData[i + 1] + imageData[i + 2]) / 3. / 0xFF;
                updatedImageData.data[i] = Math.min(0xFF, ((fgColor & 0xFF0000) >> 16) * percent + ((bgColor & 0xFF0000) >> 16) * (1 - percent));
                updatedImageData.data[i + 1] = Math.min(0xFF, ((fgColor & 0xFF00) >> 8) * percent + ((bgColor & 0xFF00) >> 8) * (1 - percent));
                updatedImageData.data[i + 2] = Math.min(0xFF, (fgColor & 0xFF) * percent + (bgColor & 0xFF) * (1 - percent));
            }
        }
        context.putImageData(updatedImageData, 0, 0);
        image.src = canvas.toDataURL();
        return image;
    }

    /**
     * Returns the <code>Paint</code> object used to fill walls.
     */
    private getWallPaint(g2D: Graphics2D, planScale: number, backgroundColor: string, foregroundColor: string, wallPattern: TextureImage | null): PlanComponent.Paint {
        const content = PlanComponent.toURLContent(wallPattern == null ? null : wallPattern.getImage());
        let patternImage = this.patternImagesCache[content.getURL()];
        if (patternImage == null
                || backgroundColor != this.wallsPatternBackgroundCache
                || foregroundColor != this.wallsPatternForegroundCache) {
            patternImage = TextureManager.getInstance().getWaitImage();
            this.patternImagesCache[content.getURL()] = patternImage;
            TextureManager.getInstance().loadTexture(content, false, {
                    textureUpdated: (image) => {
                        this.patternImagesCache[content.getURL()] = this.makePatternImage(image, this.getForeground(), this.getBackground());
                        this.repaint();
                    },
                    textureError: () => {
                        this.patternImagesCache[content.getURL()] = TextureManager.getInstance().getErrorImage();
                    }
                });
            this.wallsPatternBackgroundCache = backgroundColor;
            this.wallsPatternForegroundCache = foregroundColor;
        }
        return g2D.createPattern(patternImage);
    }

    /**
     * Paints home furniture.
     */
    private paintFurniture(g2D: Graphics2D, furniture: HomePieceOfFurniture[], selectedItems: Selectable[], level: Level | null, planScale: number, backgroundColor: string | null, foregroundColor: string, furnitureOutlineColor: string, paintMode: PlanComponent.PaintMode, paintIcon: boolean): void {
        if (furniture.length !== 0) {
            const pieceBorderStroke = new BasicStroke(this.getStrokeWidth(HomePieceOfFurniture, paintMode) / planScale);
            for (let i = 0; i < furniture.length; i++) {
                const piece = furniture[i];
                if (piece.isVisible()) {
                    const selectedPiece = (selectedItems.indexOf((piece)) >= 0);
                    if (piece instanceof HomeFurnitureGroup) {
                        const groupFurniture = (piece).getFurniture();
                        this.paintFurniture(g2D, groupFurniture,
                                selectedPiece
                                        ? groupFurniture
                                        : [], level,
                                planScale, backgroundColor, foregroundColor,
                                furnitureOutlineColor, paintMode, paintIcon);
                    } else if (paintMode !== PlanComponent.PaintMode.CLIPBOARD || selectedPiece) {
                        const pieceShape = ShapeTools.getShape(piece.getPoints(), true, null);
                        let pieceShape2D: Shape;
                        if (piece instanceof HomeDoorOrWindow) {
                            const doorOrWindow = piece;
                            pieceShape2D = this.getDoorOrWindowWallPartShape(doorOrWindow);
                            if (this.draggedItemsFeedback == null
                                    || !(this.draggedItemsFeedback.indexOf((piece)) >= 0)) {
                                this.paintDoorOrWindowWallThicknessArea(g2D, doorOrWindow, planScale, backgroundColor, foregroundColor, paintMode);
                            }
                            this.paintDoorOrWindowSashes(g2D, doorOrWindow, planScale, foregroundColor, paintMode);
                        } else {
                            pieceShape2D = pieceShape;
                        }

                        let viewedFromTop = false;
                        if (this.preferences.isFurnitureViewedFromTop()) {
                            if (piece.getPlanIcon() != null
                                    || (piece instanceof HomeDoorOrWindow)) {
                                viewedFromTop = true;
                            } else {
                                viewedFromTop = PlanComponent.isWebGLAvailable();
                            }
                        }
                        const paintPiece = paintIcon && !PieceShell.isShell(piece);
                        if (paintPiece && viewedFromTop) {
                            if (piece instanceof HomeDoorOrWindow) {
                                g2D.setPaint(backgroundColor);
                                g2D.fill(pieceShape2D);
                                g2D.setPaint(foregroundColor);
                                g2D.setStroke(pieceBorderStroke);
                                g2D.draw(pieceShape2D);
                            } else {
                                this.paintPieceOfFurnitureTop(g2D, piece, pieceShape2D, pieceBorderStroke, planScale,
                                        backgroundColor, foregroundColor, paintMode);
                            }
                            if (paintMode === PlanComponent.PaintMode.PAINT) {
                                g2D.setStroke(pieceBorderStroke);
                                g2D.setPaint(furnitureOutlineColor);
                                g2D.draw(pieceShape);
                            }
                        } else {
                            if (paintPiece) {
                                this.paintPieceOfFurnitureIcon(g2D, piece, null, pieceShape2D, planScale,
                                        backgroundColor);
                            }
                            g2D.setPaint(foregroundColor);
                            g2D.setStroke(pieceBorderStroke);
                            g2D.draw(pieceShape2D);
                            if ((piece instanceof HomeDoorOrWindow)
                                    && paintMode === PlanComponent.PaintMode.PAINT) {
                                g2D.setPaint(furnitureOutlineColor);
                                g2D.draw(pieceShape);
                            }
                        }
                    }
                }
            }
        }
    }

    /**
     * Returns the shape of the wall part of a door or a window.
     */
    private getDoorOrWindowWallPartShape(doorOrWindow: HomeDoorOrWindow): Shape {
        const doorOrWindowWallPartRectangle = this.getDoorOrWindowRectangle(doorOrWindow, true);
        const rotation = AffineTransform.getRotateInstance(
                doorOrWindow.getAngle(), doorOrWindow.getX(), doorOrWindow.getY());
        const it = doorOrWindowWallPartRectangle.getPathIterator(rotation);
        const doorOrWindowWallPartShape = new GeneralPath();
        doorOrWindowWallPartShape.append(it, false);
        return doorOrWindowWallPartShape;
    }

    /**
     * Returns the rectangle of a door or a window.
     */
    private getDoorOrWindowRectangle(doorOrWindow: HomeDoorOrWindow, onlyWallPart: boolean): Rectangle2D {
        const wallThickness = doorOrWindow.getDepth() * (onlyWallPart ? doorOrWindow.getWallThickness() : 1);
        const wallDistance = doorOrWindow.getDepth() * (onlyWallPart ? doorOrWindow.getWallDistance() : 0);
        const cutOutShape = doorOrWindow.getCutOutShape();
        const width = doorOrWindow.getWidth();
        let wallWidth = doorOrWindow.getWallWidth() * width;
        let x = doorOrWindow.getX() - width / 2;
        x += doorOrWindow.isModelMirrored()
                ? (1 - doorOrWindow.getWallLeft() - doorOrWindow.getWallWidth()) * width
                : doorOrWindow.getWallLeft() * width;
        if (cutOutShape != null
                && PieceOfFurniture.DEFAULT_CUT_OUT_SHAPE != cutOutShape) {
            const shape = ShapeTools.getShape(cutOutShape);
            const bounds = shape.getBounds2D();
            if (doorOrWindow.isModelMirrored()) {
                x += (1 - bounds.getX() - bounds.getWidth()) * wallWidth;
            } else {
                x += bounds.getX() * wallWidth;
            }
            wallWidth *= bounds.getWidth();
        }
        const doorOrWindowWallPartRectangle = new Rectangle2D.Float(
                x, doorOrWindow.getY() - doorOrWindow.getDepth() / 2 + wallDistance,
                wallWidth, wallThickness);
        return doorOrWindowWallPartRectangle;
    }

    /**
     * Paints the shape of a door or a window in the thickness of the wall it intersects.
     */
    private paintDoorOrWindowWallThicknessArea(g2D: Graphics2D, doorOrWindow: HomeDoorOrWindow, planScale: number, backgroundColor: string | null, foregroundColor: string, paintMode: PlanComponent.PaintMode): void {
        if (doorOrWindow.isWallCutOutOnBothSides()) {
            if (this.doorOrWindowWallThicknessAreasCache == null) {
                this.doorOrWindowWallThicknessAreasCache = new Map<HomePieceOfFurniture, Area>();
            }
            let doorOrWindowWallArea = this.doorOrWindowWallThicknessAreasCache.get(doorOrWindow);

            if (doorOrWindowWallArea === undefined) {
                const doorOrWindowRectangle = this.getDoorOrWindowRectangle(doorOrWindow, false);
                const rotation = AffineTransform.getRotateInstance(
                        doorOrWindow.getAngle(), doorOrWindow.getX(), doorOrWindow.getY());
                let it = doorOrWindowRectangle.getPathIterator(rotation);
                const doorOrWindowWallPartShape = new GeneralPath();
                doorOrWindowWallPartShape.append(it, false);
                const doorOrWindowWallPartArea = new Area(doorOrWindowWallPartShape);

                doorOrWindowWallArea = new Area();
                const walls = this.home.getWalls();
                for (let i = 0; i < walls.length; i++) {
                    const wall = walls[i];
                    if (wall.isAtLevel(doorOrWindow.getLevel())
                            && doorOrWindow.isParallelToWall(wall)) {
                        const wallShape = ShapeTools.getShape(wall.getPoints(), true, null);
                        let wallArea = new Area(wallShape);
                        wallArea.intersect(doorOrWindowWallPartArea);
                        if (!wallArea.isEmpty()) {
                            const doorOrWindowExtendedRectangle = new Rectangle2D.Float(
                                    doorOrWindowRectangle.getX(),
                                    doorOrWindowRectangle.getY() - 2 * wall.getThickness(),
                                    doorOrWindowRectangle.getWidth(),
                                    doorOrWindowRectangle.getWidth() + 4 * wall.getThickness());
                            it = doorOrWindowExtendedRectangle.getPathIterator(rotation);
                            const path = new GeneralPath();
                            path.append(it, false);
                            wallArea = new Area(wallShape);
                            wallArea.intersect(new Area(path));
                            doorOrWindowWallArea.add(wallArea);
                        }
                    }
                }
                this.doorOrWindowWallThicknessAreasCache.set(doorOrWindow, doorOrWindowWallArea);
            }

            g2D.setPaint(backgroundColor);
            g2D.fill(doorOrWindowWallArea);
            g2D.setPaint(foregroundColor);
            g2D.setStroke(new BasicStroke(this.getStrokeWidth(HomePieceOfFurniture, paintMode) / planScale));
            g2D.draw(doorOrWindowWallArea);
        }
    }

    /**
     * Paints the sashes of a door or a window.
     */
    private paintDoorOrWindowSashes(g2D: Graphics2D, doorOrWindow: HomeDoorOrWindow, planScale: number, foregroundColor: string, paintMode: PlanComponent.PaintMode): void {
        const sashBorderStroke = new BasicStroke(this.getStrokeWidth(HomePieceOfFurniture, paintMode) / planScale);
        g2D.setPaint(foregroundColor);
        g2D.setStroke(sashBorderStroke);
        const sashes = doorOrWindow.getSashes();
        for (let i = 0; i < sashes.length; i++) {
            g2D.draw(this.getDoorOrWindowSashShape(doorOrWindow, sashes[i]));
        }
    }

    /**
     * Returns the shape of a sash of a door or a window.
     */
    private getDoorOrWindowSashShape(doorOrWindow: HomeDoorOrWindow, sash: Sash): GeneralPath {
        const modelMirroredSign = doorOrWindow.isModelMirrored() ? -1 : 1;
        const xAxis = modelMirroredSign * sash.getXAxis() * doorOrWindow.getWidth();
        const yAxis = sash.getYAxis() * doorOrWindow.getDepth();
        const sashWidth = sash.getWidth() * doorOrWindow.getWidth();
        let startAngle = sash.getStartAngle() * 180 / Math.PI;
        if (doorOrWindow.isModelMirrored()) {
            startAngle = 180 - startAngle;
        }
        const extentAngle = modelMirroredSign * ((sash.getEndAngle() - sash.getStartAngle()) * 180 / Math.PI);

        const arc = new Arc2D.Float(xAxis - sashWidth, yAxis - sashWidth,
                2 * sashWidth, 2 * sashWidth,
                startAngle, extentAngle, Arc2D.PIE);
        const transformation = AffineTransform.getTranslateInstance(doorOrWindow.getX(), doorOrWindow.getY());
        transformation.rotate(doorOrWindow.getAngle());
        transformation.translate(modelMirroredSign * -doorOrWindow.getWidth() / 2, -doorOrWindow.getDepth() / 2);
        const it = arc.getPathIterator(transformation);
        const sashShape = new GeneralPath();
        sashShape.append(it, false);
        return sashShape;
    }

    /**
     * Paints home furniture visible name.
     */
    private paintFurnitureName(g2D: Graphics2D, furniture: HomePieceOfFurniture[], selectedItems: Selectable[], planScale: number, foregroundColor: string, paintMode: PlanComponent.PaintMode): void {
        const previousFont = g2D.getFont();
        g2D.setPaint(foregroundColor);
        for (let i = 0; i < furniture.length; i++) {
            const piece = furniture[i];
            if (piece.isVisible()) {
                const selectedPiece = (selectedItems.indexOf((piece)) >= 0);
                if (piece instanceof HomeFurnitureGroup) {
                    const groupFurniture = (piece).getFurniture();
                    this.paintFurnitureName(g2D, groupFurniture,
                            selectedPiece
                                    ? groupFurniture
                                    : [],
                            planScale, foregroundColor, paintMode);
                }
                if (piece.isNameVisible()
                        && (paintMode !== PlanComponent.PaintMode.CLIPBOARD
                                || selectedPiece)) {
                    const name = (piece.getName() ?? "").trim();
                    if (name.length > 0) {
                        this.paintText(g2D, HomePieceOfFurniture, name, piece.getNameStyle(), null,
                                piece.getX() + piece.getNameXOffset(),
                                piece.getY() + piece.getNameYOffset(),
                                piece.getNameAngle(), previousFont);
                    }
                }
            }
        }
        g2D.setFont(previousFont);
    }

    /**
     * Paints the outline of furniture among <code>items</code> and indicators if
     * <code>items</code> contains only one piece and indicator paint isn't <code>null</code>.
     */
    private paintFurnitureOutline(g2D: Graphics2D, items: Selectable[], level: Level | null, selectionOutlinePaint: PlanComponent.Paint, selectionOutlineStroke: BasicStroke, indicatorPaint: PlanComponent.Paint, planScale: number, foregroundColor: string): void {
        const pieceBorderStroke = new BasicStroke(this.getStrokeWidth(HomePieceOfFurniture, PlanComponent.PaintMode.PAINT) / planScale);
        const pieceFrontBorderStroke = new BasicStroke(4 * this.getStrokeWidth(HomePieceOfFurniture, PlanComponent.PaintMode.PAINT) / planScale,
                BasicStroke.CAP_BUTT, BasicStroke.JOIN_MITER);

        const furniture = Home.getFurnitureSubList(items);
        const paintedFurniture: HomePieceOfFurniture[] = [];
        const furnitureGroupsArea = new Area();
        const furnitureGroupsStroke = new BasicStroke(15 / planScale, BasicStroke.CAP_SQUARE, BasicStroke.JOIN_ROUND);
        let lastGroup: HomePieceOfFurniture | null = null;
        const furnitureInGroupsArea = new Area();
        const homeFurniture = this.home.getFurniture();
        for (let i = 0; i < furniture.length; i++) {
            const piece = furniture[i];
            if (piece.isVisible()
                    && this.isViewableAtLevel(piece, level)) {
                const homePieceOfFurniture = this.getPieceOfFurnitureInHomeFurniture(piece, homeFurniture);
                if (homePieceOfFurniture !== piece) {
                    if (lastGroup !== homePieceOfFurniture) {
                        const groupShape = ShapeTools.getShape(homePieceOfFurniture.getPoints(), true, null);
                        furnitureGroupsArea.add(new Area(groupShape));
                        furnitureGroupsArea.add(new Area(furnitureGroupsStroke.createStrokedShape(groupShape)));
                    }
                    furnitureInGroupsArea.add(new Area(ShapeTools.getShape(piece.getPoints(), true, null)));
                    lastGroup = homePieceOfFurniture;
                }
                paintedFurniture.push(piece);
            }
        }
        if (lastGroup != null) {
            furnitureGroupsArea.subtract(furnitureInGroupsArea);
            const oldComposite = this.setTransparency(g2D, 0.6);
            g2D.setPaint(selectionOutlinePaint);
            g2D.fill(furnitureGroupsArea);
            g2D.setAlpha(oldComposite);
        }

        paintedFurniture.forEach((piece) => {
                const points = piece.getPoints();
                const pieceShape = ShapeTools.getShape(points, true, null);

                g2D.setPaint(selectionOutlinePaint);
                g2D.setStroke(selectionOutlineStroke);
                g2D.draw(pieceShape);

                g2D.setPaint(foregroundColor);
                g2D.setStroke(pieceBorderStroke);
                g2D.draw(pieceShape);

                g2D.setStroke(pieceFrontBorderStroke);
                g2D.draw(new Line2D.Float(points[2][0], points[2][1], points[3][0], points[3][1]));

                if (items.length === 1 && indicatorPaint != null) {
                    this.paintPieceOfFurnitureIndicators(g2D, piece, indicatorPaint, planScale);
                }
            });
    }

    /**
     * Returns <code>piece</code> if it belongs to home furniture or the group to which <code>piece</code> belongs.
     */
    private getPieceOfFurnitureInHomeFurniture(piece: HomePieceOfFurniture, homeFurniture: HomePieceOfFurniture[]): HomePieceOfFurniture {
        if (!(homeFurniture.indexOf((piece)) >= 0)) {
            for (let i = 0; i < homeFurniture.length; i++) {
                const homePiece = homeFurniture[i];
                if ((homePiece instanceof HomeFurnitureGroup)
                        && ((homePiece).getAllFurniture().indexOf((piece)) >= 0)) {
                    return homePiece;
                }
            }
        }
        return piece;
    }

    /**
     * Returns the image of a piece's icon, the wait image while it's being read.
     */
    private getFurnitureIconImage(piece: HomePieceOfFurniture): HTMLImageElement {
        const content = PlanComponent.toURLContent(piece.getIcon());
        const knownImage = this.furnitureIconsCache[content.getURL()];
        if (knownImage !== undefined) {
            return knownImage;
        }
        TextureManager.getInstance().loadTexture(content, {
            textureUpdated: (texture) => {
                this.furnitureIconsCache[content.getURL()] = texture;
                this.repaint();
            },
            textureError: () => {
                this.furnitureIconsCache[content.getURL()] = TextureManager.getInstance().getErrorImage();
                this.repaint();
            }
        });
        return TextureManager.getInstance().getWaitImage();
    }

    /**
     * Paints <code>icon</code> with <code>g2D</code>.
     */
    private paintPieceOfFurnitureIcon(g2D: Graphics2D, piece: HomePieceOfFurniture, pieceIcon: PlanTopViewIcon | null, pieceShape2D: Shape, planScale: number, backgroundColor: string | null): void {
        const icon = pieceIcon != null ? pieceIcon : new PlanTopViewIcon(this.getFurnitureIconImage(piece));

        // Fill piece area
        g2D.setPaint(backgroundColor);
        g2D.fill(pieceShape2D);
        const previousClip = g2D.getClip();
        // Clip icon drawing into piece shape
        g2D.clip(pieceShape2D);
        const previousTransform = g2D.getTransform();
        // Translate to piece center
        const bounds = pieceShape2D.getBounds2D();
        g2D.translate(bounds.getCenterX(), bounds.getCenterY());
        let pieceDepth = piece.getDepthInPlan();
        if (piece instanceof HomeDoorOrWindow) {
            pieceDepth *= piece.getWallThickness();
        }
        // Scale icon to fit in its area
        const minDimension = Math.min(piece.getWidthInPlan(), pieceDepth);
        const iconScale = Math.min(1 / planScale, minDimension / icon.getIconHeight());
        // If piece model is mirrored, inverse x scale
        if (piece.isModelMirrored()) {
            g2D.scale(-iconScale, iconScale);
        } else {
            g2D.scale(iconScale, iconScale);
        }
        // Paint piece icon
        icon.paintIcon(g2D, -icon.getIconWidth() / 2 | 0, -icon.getIconHeight() / 2 | 0);
        // Revert g2D transformation to previous value
        g2D.setTransform(previousTransform);
        g2D.setClip(previousClip);
    }

    /**
     * Paints <code>piece</code> top icon with <code>g2D</code>.
     */
    private paintPieceOfFurnitureTop(g2D: Graphics2D, piece: HomePieceOfFurniture, pieceShape2D: Shape, pieceBorderStroke: BasicStroke, planScale: number, backgroundColor: string | null, foregroundColor: string, paintMode: PlanComponent.PaintMode): void {
        if (this.topViewIcons == null) {
            this.topViewIcons = new PlanTopViewIcons();
        }
        const painted = paintMode === PlanComponent.PaintMode.PAINT;
        const icon = this.topViewIcons.getIcon(piece, painted, () => {
            const planIcon = piece.getPlanIcon();
            if (planIcon != null) {
                return new PlanPictureIcon(PlanComponent.toURLContent(planIcon), () => {
                    if (painted) {
                        this.repaint();
                    }
                });
            }
            return new PlanModelIcon(piece, this.object3dFactory, painted ? (): void => this.repaint() : null, this.preferences.getFurnitureModelIconSize());
        });
        if (icon.isWaitIcon() || icon.isErrorIcon()) {
            this.paintPieceOfFurnitureIcon(g2D, piece, icon, pieceShape2D, planScale, backgroundColor);
            g2D.setPaint(foregroundColor);
            g2D.setStroke(pieceBorderStroke);
            g2D.draw(pieceShape2D);
        } else {
            const previousTransform = g2D.getTransform();
            const bounds = pieceShape2D.getBounds2D();
            g2D.translate(bounds.getCenterX(), bounds.getCenterY());
            g2D.rotate(piece.getAngle());
            const pieceDepth = piece.getDepthInPlan();
            if (piece.isModelMirrored()
                    && piece.getRoll() == 0) {
                g2D.scale(-piece.getWidthInPlan() / icon.getIconWidth(), pieceDepth / icon.getIconHeight());
            } else {
                g2D.scale(piece.getWidthInPlan() / icon.getIconWidth(), pieceDepth / icon.getIconHeight());
            }
            icon.paintIcon(g2D, (-icon.getIconWidth() / 2 | 0), (-icon.getIconHeight() / 2 | 0));
            g2D.setTransform(previousTransform);
        }
    }

    /**
     * Paints rotation, elevation, height and resize indicators on <code>piece</code>.
     */
    private paintPieceOfFurnitureIndicators(g2D: Graphics2D, piece: HomePieceOfFurniture, indicatorPaint: PlanComponent.Paint, planScale: number): void {
        if (this.resizeIndicatorVisible) {
            g2D.setPaint(indicatorPaint);
            g2D.setStroke(PlanShapes.INDICATOR_STROKE);

            const previousTransform = g2D.getTransform();
            const piecePoints = piece.getPoints();
            const scaleInverse = 1 / planScale;
            const pieceAngle = piece.getAngle();
            const rotationIndicator = this.getIndicator(piece, PlanComponent.IndicatorType.ROTATE);
            if (rotationIndicator != null) {
                g2D.translate(piecePoints[0][0], piecePoints[0][1]);
                g2D.scale(scaleInverse, scaleInverse);
                g2D.rotate(pieceAngle);
                g2D.draw(rotationIndicator);
                g2D.setTransform(previousTransform);
            }

            const elevationIndicator = this.getIndicator(piece, PlanComponent.IndicatorType.ELEVATE);
            if (elevationIndicator != null) {
                g2D.translate(piecePoints[1][0], piecePoints[1][1]);
                g2D.scale(scaleInverse, scaleInverse);
                g2D.rotate(pieceAngle);
                g2D.draw(PlanShapes.ELEVATION_POINT_INDICATOR);
                g2D.translate(6.5, -6.5);
                g2D.rotate(-pieceAngle);
                g2D.draw(elevationIndicator);
                g2D.setTransform(previousTransform);
            }

            g2D.translate(piecePoints[3][0], piecePoints[3][1]);
            g2D.scale(scaleInverse, scaleInverse);
            g2D.rotate(pieceAngle);
            if (piece.getPitch() !== 0 && this.isFurnitureSizeInPlanSupported()) {
                const pitchIndicator = this.getIndicator(piece, PlanComponent.IndicatorType.ROTATE_PITCH);
                if (pitchIndicator != null) {
                    g2D.draw(pitchIndicator);
                }
            } else if (piece.getRoll() !== 0 && this.isFurnitureSizeInPlanSupported()) {
                const rollIndicator = this.getIndicator(piece, PlanComponent.IndicatorType.ROTATE_ROLL);
                if (rollIndicator != null) {
                    g2D.draw(rollIndicator);
                }
            } else if (piece instanceof HomeLight) {
                const powerIndicator = this.getIndicator(piece, PlanComponent.IndicatorType.CHANGE_POWER);
                if (powerIndicator != null) {
                    g2D.draw(PlanShapes.LIGHT_POWER_POINT_INDICATOR);
                    g2D.translate(-7.5, 7.5);
                    g2D.rotate(-pieceAngle);
                    g2D.draw(powerIndicator);
                }
            } else if (piece.isResizable() && !piece.isHorizontallyRotated()) {
                const heightIndicator = this.getIndicator(piece, PlanComponent.IndicatorType.RESIZE_HEIGHT);
                if (heightIndicator != null) {
                    g2D.draw(PlanShapes.HEIGHT_POINT_INDICATOR);
                    g2D.translate(-7.5, 7.5);
                    g2D.rotate(-pieceAngle);
                    g2D.draw(heightIndicator);
                }
            }
            g2D.setTransform(previousTransform);
            if (piece.isResizable()) {
                const resizeIndicator = this.getIndicator(piece, PlanComponent.IndicatorType.RESIZE);
                if (resizeIndicator != null) {
                    g2D.translate(piecePoints[2][0], piecePoints[2][1]);
                    g2D.scale(scaleInverse, scaleInverse);
                    g2D.rotate(pieceAngle);
                    this.drawIndicator(g2D, resizeIndicator);
                    g2D.setTransform(previousTransform);
                }
            }

            const name = piece.getName();
            if (piece.isNameVisible()
                    && name != null
                    && name.trim().length > 0) {
                const xName = piece.getX() + piece.getNameXOffset();
                const yName = piece.getY() + piece.getNameYOffset();
                this.paintTextIndicators(g2D, piece, this.getLineCount(name), piece.getNameStyle(), xName, yName, piece.getNameAngle(), indicatorPaint, planScale);
            }
        }
    }

    /**
     * Paints polylines.
     */
    private paintPolylines(g2D: Graphics2D, polylines: Polyline[], selectedItems: Selectable[], level: Level | null, selectionOutlinePaint: PlanComponent.Paint, indicatorPaint: PlanComponent.Paint, planScale: number, foregroundColor: string, paintMode: PlanComponent.PaintMode): void {
        for (let i = 0; i < polylines.length; i++) {
            const polyline = polylines[i];
            if (this.isViewableAtLevel(polyline, level)
                    && !PlanComponent.isPolylineWithoutSegment(polyline)) {
                const selected = (selectedItems.indexOf((polyline)) >= 0);
                if (paintMode !== PlanComponent.PaintMode.CLIPBOARD || selected) {
                    g2D.setPaint(ColorTools.integerToHexadecimalString(polyline.getColor()));
                    const thickness = polyline.getThickness();
                    g2D.setStroke(ShapeTools.getStroke(thickness, polyline.getCapStyle(), polyline.getJoinStyle(),
                            polyline.getDashStyle() !== Polyline.DashStyle.SOLID ? polyline.getDashPattern() : null, // null renders better closed shapes with a solid style
                            polyline.getDashOffset()));
                    const polylineShape = ShapeTools.getPolylineShape(polyline.getPoints(),
                            polyline.getJoinStyle() === Polyline.JoinStyle.CURVED, polyline.isClosedPath());
                    g2D.draw(polylineShape);

                    const pathPoints: number[][] = [];
                    for (const it = polylineShape.getPathIterator(null, 0.5); !it.isDone(); it.next()) {
                        const pathPoint = [0, 0];
                        if (it.currentSegment(pathPoint) !== PathIterator.SEG_CLOSE) {
                            pathPoints.push(pathPoint);
                        }
                    }
                    const firstPoint = pathPoints[0];
                    const secondPoint = pathPoints[1];
                    const beforeLastPoint = pathPoints[pathPoints.length - 2];
                    const lastPoint = pathPoints[pathPoints.length - 1];
                    const angleAtStart = Math.atan2(firstPoint[1] - secondPoint[1],
                            firstPoint[0] - secondPoint[0]);
                    const angleAtEnd = Math.atan2(lastPoint[1] - beforeLastPoint[1],
                            lastPoint[0] - beforeLastPoint[0]);
                    const arrowDelta = polyline.getCapStyle() !== Polyline.CapStyle.BUTT
                            ? thickness / 2
                            : 0;
                    this.paintArrow(g2D, firstPoint, angleAtStart, polyline.getStartArrowStyle(), thickness, arrowDelta);
                    this.paintArrow(g2D, lastPoint, angleAtEnd, polyline.getEndArrowStyle(), thickness, arrowDelta);

                    if (selected && paintMode === PlanComponent.PaintMode.PAINT) {
                        g2D.setPaint(selectionOutlinePaint);
                        g2D.setStroke(ShapeTools.getStroke(thickness + 4 / planScale,
                                polyline.getCapStyle(), polyline.getJoinStyle(), null, 0));
                        g2D.draw(polylineShape);

                        if (selectedItems.length === 1
                                && indicatorPaint != null) {
                            if (this.isViewableAtLevel(polyline, level)) {
                                g2D.setPaint(indicatorPaint);
                                this.paintPointsResizeIndicators(g2D, polyline, indicatorPaint, planScale,
                                        polyline.isClosedPath(), angleAtStart, angleAtEnd, false);
                            }
                        }
                    }
                }
            }
        }
    }

    /**
     * Paints polyline arrow at the given point and orientation.
     */
    private paintArrow(g2D: Graphics2D, point: number[], angle: number, arrowStyle: Polyline.ArrowStyle | null, thickness: number, arrowDelta: number): void {
        if (arrowStyle != null
                && arrowStyle !== Polyline.ArrowStyle.NONE) {
            const oldTransform = g2D.getTransform();
            g2D.translate(point[0], point[1]);
            g2D.rotate(angle);
            g2D.translate(arrowDelta, 0);
            const scale = Math.pow(thickness, 0.66) * 2;
            g2D.scale(scale, scale);
            switch ((arrowStyle)) {
                case Polyline.ArrowStyle.DISC:
                    g2D.fill(new Ellipse2D.Float(-3.5, -2, 4, 4));
                    break;
                case Polyline.ArrowStyle.OPEN:
                    g2D.scale(0.9, 0.9);
                    g2D.setStroke(new BasicStroke((thickness / scale / 0.9), BasicStroke.CAP_BUTT, BasicStroke.JOIN_MITER));
                    g2D.draw(PlanShapes.ARROW);
                    break;
                case Polyline.ArrowStyle.DELTA:
                    g2D.translate(1.65, 0);
                    g2D.fill(PlanShapes.ARROW);
                    break;
            }
            g2D.setTransform(oldTransform);
        }
    }

    /**
     * Paints dimension lines.
     */
    private paintDimensionLines(g2D: Graphics2D, dimensionLines: DimensionLine[], selectedItems: Selectable[], level: Level | null, selectionOutlinePaint: PlanComponent.Paint, selectionOutlineStroke: BasicStroke, indicatorPaint: PlanComponent.Paint, extensionLineStroke: BasicStroke, planScale: number, backgroundColor: string, foregroundColor: string, paintMode: PlanComponent.PaintMode, feedback: boolean): void {
        if (paintMode === PlanComponent.PaintMode.CLIPBOARD) {
            dimensionLines = Home.getDimensionLinesSubList(selectedItems);
        }
        const markEndWidth = PlanShapes.DIMENSION_LINE_MARK_END.getBounds2D().getWidth();
        const selectedDimensionLineWithIndicators = selectedItems.length === 1
                      && selectedItems[0] instanceof DimensionLine
                      && paintMode === PlanComponent.PaintMode.PAINT
                      && indicatorPaint != null
                ? selectedItems[0]
                : null;

        const previousFont = g2D.getFont();
        for (let i = 0; i < dimensionLines.length; i++) {
            const dimensionLine = dimensionLines[i];
            if (this.isViewableAtLevel(dimensionLine, level)) {
                const dimensionLineColor = dimensionLine.getColor();
                const markEndScale = dimensionLine.getEndMarkSize() / markEndWidth;
                const dimensionLineStroke = new BasicStroke(this.getStrokeWidth(DimensionLine, paintMode) / markEndScale / planScale);
                g2D.setPaint(dimensionLineColor != null ? ColorTools.integerToHexadecimalString(dimensionLineColor) : foregroundColor);
                const previousTransform = g2D.getTransform();
                const elevationDimensionLine = dimensionLine.isElevationDimensionLine();
                const angle = elevationDimensionLine
                        ? (dimensionLine.getPitch() + 2 * Math.PI) % (2 * Math.PI)
                        : Math.atan2(dimensionLine.getYEnd() - dimensionLine.getYStart(), dimensionLine.getXEnd() - dimensionLine.getXStart());
                const dimensionLineOffset = dimensionLine.getOffset();
                const dimensionLineLength = dimensionLine.getLength();
                g2D.translate(dimensionLine.getXStart(), dimensionLine.getYStart());
                g2D.rotate(angle);
                g2D.translate(0, dimensionLineOffset);

                const horizontalDimensionLine = dimensionLine.getElevationStart() == dimensionLine.getElevationEnd();
                if (paintMode === PlanComponent.PaintMode.PAINT
                        && this.selectedItemsOutlinePainted
                        && (selectedItems.indexOf((dimensionLine)) >= 0)) {
                    g2D.setPaint(selectionOutlinePaint);
                    g2D.setStroke(selectionOutlineStroke);
                    if (horizontalDimensionLine) {
                        g2D.draw(new Line2D.Float(0, 0, dimensionLineLength, 0));
                        g2D.scale(markEndScale, markEndScale);
                        g2D.draw(PlanShapes.DIMENSION_LINE_MARK_END);
                        g2D.translate(dimensionLineLength / markEndScale, 0);
                        g2D.draw(PlanShapes.DIMENSION_LINE_MARK_END);
                        g2D.scale(1 / markEndScale, 1 / markEndScale);
                        g2D.translate(-dimensionLineLength, 0);
                        g2D.draw(new Line2D.Float(0, -dimensionLineOffset, 0, 0));
                        g2D.draw(new Line2D.Float(dimensionLineLength, -dimensionLineOffset, dimensionLineLength, 0));
                    } else {
                        g2D.scale(markEndScale, markEndScale);
                        g2D.draw(PlanShapes.VERTICAL_DIMENSION_LINE);
                        g2D.scale(1 / markEndScale, 1 / markEndScale);
                        if (Math.abs(dimensionLineOffset) > dimensionLine.getEndMarkSize() / 2) {
                            g2D.draw(new Line2D.Float(0, -dimensionLineOffset,
                                    0, -dimensionLine.getEndMarkSize() / 2 * (dimensionLineOffset > 0 ? 1 : -1)));
                        }
                    }
                    g2D.setPaint(dimensionLineColor != null ? ColorTools.integerToHexadecimalString(dimensionLineColor) : foregroundColor);
                }

                g2D.setStroke(dimensionLineStroke);
                if (horizontalDimensionLine) {
                    g2D.draw(new Line2D.Float(0, 0, dimensionLineLength, 0));
                    g2D.scale(markEndScale, markEndScale);
                    g2D.draw(PlanShapes.DIMENSION_LINE_MARK_END);
                    g2D.translate(dimensionLineLength / markEndScale, 0);
                    g2D.draw(PlanShapes.DIMENSION_LINE_MARK_END);
                    g2D.scale(1 / markEndScale, 1 / markEndScale);
                    g2D.translate(-dimensionLineLength, 0);
                    g2D.setStroke(extensionLineStroke);
                    g2D.draw(new Line2D.Float(0, -dimensionLineOffset, 0, 0));
                    g2D.draw(new Line2D.Float(dimensionLineLength, -dimensionLineOffset, dimensionLineLength, 0));
                } else {
                    g2D.scale(markEndScale, markEndScale);
                    g2D.fill(PlanShapes.VERTICAL_DIMENSION_LINE_DISC);
                    g2D.draw(PlanShapes.VERTICAL_DIMENSION_LINE);
                    g2D.scale(1 / markEndScale, 1 / markEndScale);
                    g2D.setStroke(extensionLineStroke);
                    if (Math.abs(dimensionLineOffset) > dimensionLine.getEndMarkSize() / 2) {
                        g2D.draw(new Line2D.Float(0, -dimensionLineOffset,
                                0, -dimensionLine.getEndMarkSize() / 2 * (dimensionLineOffset > 0 ? 1 : -1)));
                    }
                }

                if (horizontalDimensionLine
                        || dimensionLine === selectedDimensionLineWithIndicators) {
                    const lengthText = this.preferences.getLengthUnit().getFormat().format(dimensionLineLength);
                    let lengthStyle = dimensionLine.getLengthStyle();
                    if (lengthStyle == null) {
                        lengthStyle = this.preferences.getDefaultTextStyle(DimensionLine);
                    }
                    if (feedback
                            || !horizontalDimensionLine
                                    && dimensionLine == selectedDimensionLineWithIndicators) {
                        // Call deriveStyleWithFontSize, the deriveStyle method that takes a float parameter,
                        // to avoid confusion with the one that takes a TextStyle.Alignment parameter
                        lengthStyle = lengthStyle.deriveStyleWithFontSize(parseInt(new Font(this.font).size) / planScale);
                    }
                    const font = this.getFont(previousFont, lengthStyle);
                    const lengthFontMetrics = this.getFontMetrics(font, lengthStyle);
                    const lengthTextBounds = lengthFontMetrics.getStringBounds(lengthText);
                    g2D.setFont(font);
                    if (!horizontalDimensionLine
                            && dimensionLine === selectedDimensionLineWithIndicators) {
                        g2D.rotate(angle > Math.PI ? Math.PI / 2 : -Math.PI / 2);
                        g2D.translate((dimensionLineOffset <= 0) !== (angle <= Math.PI)
                                    ? -lengthTextBounds.getWidth() - markEndWidth / 2 - 5 / planScale
                                    : markEndWidth / 2 + 5 / planScale,
                                lengthFontMetrics.getAscent() / 2);
                        if (elevationDimensionLine
                                && this.resizeIndicatorVisible) {
                            // Add room for pitch rotation indicator
                            g2D.translate(((dimensionLineOffset <= 0) !== (angle <= Math.PI) ? -1 : 1) * 10 / planScale, 0);
                        }
                    } else {
                        g2D.translate((dimensionLineLength - lengthTextBounds.getWidth()) / 2,
                                dimensionLineOffset <= 0
                                        ? -lengthFontMetrics.getDescent() - 1
                                        : lengthFontMetrics.getAscent() + 1);
                    }
                    if (feedback
                            || !horizontalDimensionLine
                                    && dimensionLine === selectedDimensionLineWithIndicators) {
                        g2D.setColor(backgroundColor);
                        const oldComposite = this.setTransparency(g2D, 0.7);
                        g2D.setStroke(new BasicStroke(4 / planScale, BasicStroke.CAP_SQUARE, BasicStroke.CAP_ROUND));
                        g2D.drawStringOutline(lengthText, 0, 0);
                        g2D.setAlpha(oldComposite);
                        g2D.setColor(foregroundColor);
                        if (!feedback) {
                            g2D.setPaint(indicatorPaint);
                        }
                    }
                    g2D.setFont(font);
                    g2D.drawString(lengthText, 0, 0);
                }
                g2D.setTransform(previousTransform);
            }
        }
        g2D.setFont(previousFont);
        if (selectedDimensionLineWithIndicators != null) {
            this.paintDimensionLineResizeIndicators(g2D, selectedDimensionLineWithIndicators, indicatorPaint, planScale);
        }
    }

    /**
     * Paints resize indicators on a given dimension line.
     */
    private paintDimensionLineResizeIndicators(g2D: Graphics2D, dimensionLine: DimensionLine, indicatorPaint: PlanComponent.Paint, planScale: number): void {
        if (this.resizeIndicatorVisible) {
            g2D.setPaint(indicatorPaint);
            g2D.setStroke(PlanShapes.INDICATOR_STROKE);

            const dimensionLineAngle = dimensionLine.isElevationDimensionLine()
                    ? dimensionLine.getPitch()
                    : Math.atan2(dimensionLine.getYEnd() - dimensionLine.getYStart(), dimensionLine.getXEnd() - dimensionLine.getXStart());
            const horizontalDimensionLine = dimensionLine.getElevationStart() === dimensionLine.getElevationEnd();

            const previousTransform = g2D.getTransform();
            const scaleInverse = 1 / planScale;
            const resizeIndicator = this.getIndicator(dimensionLine, PlanComponent.IndicatorType.RESIZE);
            if (horizontalDimensionLine) {
                g2D.translate(dimensionLine.getXStart(), dimensionLine.getYStart());
                g2D.rotate(dimensionLineAngle);
                g2D.translate(0, dimensionLine.getOffset());
                g2D.rotate(Math.PI);
                g2D.scale(scaleInverse, scaleInverse);
                this.drawIndicator(g2D, resizeIndicator);
                g2D.setTransform(previousTransform);

                g2D.translate(dimensionLine.getXEnd(), dimensionLine.getYEnd());
                g2D.rotate(dimensionLineAngle);
                g2D.translate(0, dimensionLine.getOffset());
                g2D.scale(scaleInverse, scaleInverse);
                this.drawIndicator(g2D, resizeIndicator);
                g2D.setTransform(previousTransform);

                g2D.translate((dimensionLine.getXStart() + dimensionLine.getXEnd()) / 2,
                        (dimensionLine.getYStart() + dimensionLine.getYEnd()) / 2);
            } else {
                g2D.translate(dimensionLine.getXStart(), dimensionLine.getYStart());
            }

            g2D.rotate(dimensionLineAngle);
            const middlePointTransform = g2D.getTransform();
            g2D.translate(0, dimensionLine.getOffset()
                    - (horizontalDimensionLine ? 0 : dimensionLine.getEndMarkSize() / 2 * (dimensionLine.getOffset() > 0 ? 1 : -1)));
            g2D.rotate(dimensionLine.getOffset() <= 0
                    ? Math.PI / 2
                    : -Math.PI / 2);
            g2D.scale(scaleInverse, scaleInverse);
            this.drawIndicator(g2D, resizeIndicator);

            if (!horizontalDimensionLine) {
                if (dimensionLine.isElevationDimensionLine()) {
                    g2D.setTransform(middlePointTransform);
                    g2D.translate(0, dimensionLine.getOffset() + dimensionLine.getEndMarkSize() / 2 * (dimensionLine.getOffset() > 0 ? 1 : -1));
                    g2D.rotate(dimensionLine.getOffset() <= 0
                            ? Math.PI / 2
                            : -Math.PI / 2);
                    g2D.scale(scaleInverse, scaleInverse);
                    this.drawIndicator(g2D, this.getIndicator(dimensionLine, PlanComponent.IndicatorType.ROTATE));
                }

                g2D.setTransform(middlePointTransform);
                g2D.translate(-dimensionLine.getEndMarkSize() / 2, dimensionLine.getOffset());
                g2D.scale(scaleInverse, scaleInverse);
                g2D.draw(PlanShapes.ELEVATION_POINT_INDICATOR);
                g2D.translate(-9, 0);
                g2D.rotate(-dimensionLineAngle);
                this.drawIndicator(g2D, this.getIndicator(dimensionLine, PlanComponent.IndicatorType.ELEVATE));

                g2D.setTransform(middlePointTransform);
                g2D.translate(5, dimensionLine.getOffset());
                g2D.scale(scaleInverse, scaleInverse);
                g2D.draw(PlanShapes.HEIGHT_POINT_INDICATOR);
                g2D.translate(10, 0);
                g2D.rotate(-dimensionLineAngle);
                this.drawIndicator(g2D, this.getIndicator(dimensionLine, PlanComponent.IndicatorType.RESIZE_HEIGHT));
            }

            g2D.setTransform(previousTransform);
        }
    }

    /**
     * Paints home labels.
     */
    private paintLabels(g2D: Graphics2D, labels: Label[], selectedItems: Selectable[], level: Level | null, selectionOutlinePaint: PlanComponent.Paint, selectionOutlineStroke: BasicStroke, indicatorPaint: PlanComponent.Paint, planScale: number, foregroundColor: string, paintMode: PlanComponent.PaintMode): void {
        const previousFont = g2D.getFont();
        for (let i = 0; i < labels.length; i++) {
            const label = labels[i];
            if (this.isViewableAtLevel(label, level)) {
                const selectedLabel = (selectedItems.indexOf((label)) >= 0);
                if (paintMode !== PlanComponent.PaintMode.CLIPBOARD || selectedLabel) {
                    const labelText = label.getText();
                    const xLabel = label.getX();
                    const yLabel = label.getY();
                    const labelAngle = label.getAngle();
                    let labelStyle = label.getStyle();
                    if (labelStyle == null) {
                        labelStyle = this.preferences.getDefaultTextStyle(Label);
                    }
                    if (labelStyle.getFontName() == null) {
                        labelStyle = labelStyle.deriveStyle(new Font(this.font).family);
                    }
                    const color = label.getColor();
                    g2D.setPaint(color != null ? ColorTools.integerToHexadecimalString(color) : foregroundColor);
                    this.paintText(g2D, Label, labelText, labelStyle, label.getOutlineColor(),
                            xLabel, yLabel, labelAngle, previousFont);

                    if (paintMode === PlanComponent.PaintMode.PAINT && this.selectedItemsOutlinePainted && selectedLabel) {
                        g2D.setPaint(selectionOutlinePaint);
                        g2D.setStroke(selectionOutlineStroke);
                        const textBounds = this.getTextBounds(labelText, labelStyle, xLabel, yLabel, labelAngle);
                        g2D.draw(ShapeTools.getShape(textBounds, true, null));
                        g2D.setPaint(foregroundColor);
                        if (indicatorPaint != null && selectedItems.length === 1 && selectedItems[0] === label) {
                            this.paintTextIndicators(g2D, label, this.getLineCount(labelText),
                                    labelStyle, xLabel, yLabel, labelAngle, indicatorPaint, planScale);

                            if (this.resizeIndicatorVisible
                                    && label.getPitch() != null) {
                                const elevationIndicator = this.getIndicator(label, PlanComponent.IndicatorType.ELEVATE);
                                if (elevationIndicator != null) {
                                    const previousTransform = g2D.getTransform();
                                    if (labelStyle.getAlignment() === TextStyle.Alignment.LEFT) {
                                        g2D.translate(textBounds[3][0], textBounds[3][1]);
                                    } else if (labelStyle.getAlignment() === TextStyle.Alignment.RIGHT) {
                                        g2D.translate(textBounds[2][0], textBounds[2][1]);
                                    } else {
                                        g2D.translate((textBounds[2][0] + textBounds[3][0]) / 2, (textBounds[2][1] + textBounds[3][1]) / 2);
                                    }
                                    const scaleInverse = 1 / planScale;
                                    g2D.scale(scaleInverse, scaleInverse);
                                    g2D.rotate(label.getAngle());
                                    g2D.draw(PlanShapes.ELEVATION_POINT_INDICATOR);
                                    g2D.translate(0, 10.0);
                                    g2D.rotate(-label.getAngle());
                                    g2D.draw(elevationIndicator);
                                    g2D.setTransform(previousTransform);
                                }
                            }
                        }
                    }
                }
            }
        }
        g2D.setFont(previousFont);
    }

    /**
     * Paints the compass.
     */
    private paintCompass(g2D: Graphics2D, selectedItems: Selectable[], planScale: number, foregroundColor: string, paintMode: PlanComponent.PaintMode): void {
        const compass = this.home.getCompass();
        if (compass.isVisible()
                && (paintMode !== PlanComponent.PaintMode.CLIPBOARD
                        || selectedItems.indexOf(compass) >= 0)) {
            const previousTransform = g2D.getTransform();
            g2D.translate(compass.getX(), compass.getY());
            g2D.rotate(compass.getNorthDirection());
            const diameter = compass.getDiameter();
            g2D.scale(diameter, diameter);
            g2D.setColor(foregroundColor);
            g2D.fill(PlanShapes.COMPASS);
            g2D.setTransform(previousTransform);
        }
    }

    /**
     * Paints the outline of the compass when it's belongs to <code>items</code>.
     */
    private paintCompassOutline(g2D: Graphics2D, items: Selectable[], selectionOutlinePaint: PlanComponent.Paint, selectionOutlineStroke: BasicStroke, indicatorPaint: PlanComponent.Paint, planScale: number, foregroundColor: string): void {
        const compass = this.home.getCompass();
        if ((items.indexOf(compass) >= 0)
                && compass.isVisible()) {
            const previousTransform = g2D.getTransform();
            g2D.translate(compass.getX(), compass.getY());
            g2D.rotate(compass.getNorthDirection());
            const diameter = compass.getDiameter();
            g2D.scale(diameter, diameter);

            g2D.setPaint(selectionOutlinePaint);
            g2D.setStroke(new BasicStroke((5.5 + planScale) / diameter / planScale));
            g2D.draw(PlanShapes.COMPASS_DISC);
            g2D.setColor(foregroundColor);
            g2D.setStroke(new BasicStroke(1.0 / diameter / planScale));
            g2D.draw(PlanShapes.COMPASS_DISC);
            g2D.setTransform(previousTransform);

            if (items.length === 1
                    && items[0] === compass) {
                g2D.setPaint(indicatorPaint);
                this.paintCompassIndicators(g2D, compass, indicatorPaint, planScale);
            }
        }
    }

    private paintCompassIndicators(g2D: Graphics2D, compass: Compass, indicatorPaint: PlanComponent.Paint, planScale: number): void {
        if (this.resizeIndicatorVisible) {
            g2D.setPaint(indicatorPaint);
            g2D.setStroke(PlanShapes.INDICATOR_STROKE);

            const previousTransform = g2D.getTransform();
            const compassPoints = compass.getPoints();
            const scaleInverse = 1 / planScale;
            g2D.translate((compassPoints[2][0] + compassPoints[3][0]) / 2,
                    (compassPoints[2][1] + compassPoints[3][1]) / 2);
            g2D.scale(scaleInverse, scaleInverse);
            g2D.rotate(compass.getNorthDirection());
            this.drawIndicator(g2D, this.getIndicator(compass, PlanComponent.IndicatorType.ROTATE));
            g2D.setTransform(previousTransform);

            g2D.translate((compassPoints[1][0] + compassPoints[2][0]) / 2,
                    (compassPoints[1][1] + compassPoints[2][1]) / 2);
            g2D.scale(scaleInverse, scaleInverse);
            g2D.rotate(compass.getNorthDirection());
            this.drawIndicator(g2D, this.getIndicator(compass, PlanComponent.IndicatorType.RESIZE));
            g2D.setTransform(previousTransform);
        }
    }

    /**
     * Paints wall location feedback.
     */
    private paintWallAlignmentFeedback(g2D: Graphics2D, alignedWall: Wall | null, level: Level | null, locationFeedback: Point2D | null, showPointFeedback: boolean, feedbackPaint: PlanComponent.Paint, feedbackStroke: BasicStroke, planScale: number, pointPaint: PlanComponent.Paint, pointStroke: BasicStroke): void {
        if (locationFeedback != null) {
            const margin = 0.5 / planScale;
            const x = locationFeedback.getX();
            const y = locationFeedback.getY();
            let deltaXToClosestWall = Infinity;
            let deltaYToClosestWall = Infinity;
            this.getViewedItems(this.home.getWalls(), level, this.otherLevelsWallsCache).forEach((wall) => {
                    if (wall !== alignedWall) {
                        if (Math.abs(x - wall.getXStart()) < margin
                                && (alignedWall == null
                                        || !this.equalsWallPoint(wall.getXStart(), wall.getYStart(), alignedWall))) {
                            if (Math.abs(deltaYToClosestWall) > Math.abs(y - wall.getYStart())) {
                                deltaYToClosestWall = y - wall.getYStart();
                            }
                        } else if (Math.abs(x - wall.getXEnd()) < margin
                                              && (alignedWall == null
                                                      || !this.equalsWallPoint(wall.getXEnd(), wall.getYEnd(), alignedWall))) {
                            if (Math.abs(deltaYToClosestWall) > Math.abs(y - wall.getYEnd())) {
                                deltaYToClosestWall = y - wall.getYEnd();
                            }
                        }

                        if (Math.abs(y - wall.getYStart()) < margin
                                && (alignedWall == null
                                        || !this.equalsWallPoint(wall.getXStart(), wall.getYStart(), alignedWall))) {
                            if (Math.abs(deltaXToClosestWall) > Math.abs(x - wall.getXStart())) {
                                deltaXToClosestWall = x - wall.getXStart();
                            }
                        } else if (Math.abs(y - wall.getYEnd()) < margin
                                              && (alignedWall == null
                                                      || !this.equalsWallPoint(wall.getXEnd(), wall.getYEnd(), alignedWall))) {
                            if (Math.abs(deltaXToClosestWall) > Math.abs(x - wall.getXEnd())) {
                                deltaXToClosestWall = x - wall.getXEnd();
                            }
                        }

                        let wallPoints = wall.getPoints();
                        wallPoints = [wallPoints[0], wallPoints[(wallPoints.length / 2 | 0) - 1],
                                                    wallPoints[(wallPoints.length / 2 | 0)], wallPoints[wallPoints.length - 1]];
                        for (let i = 0; i < wallPoints.length; i++) {
                            if (Math.abs(x - wallPoints[i][0]) < margin
                                    && (alignedWall == null
                                            || !this.equalsWallPoint(wallPoints[i][0], wallPoints[i][1], alignedWall))) {
                                if (Math.abs(deltaYToClosestWall) > Math.abs(y - wallPoints[i][1])) {
                                    deltaYToClosestWall = y - wallPoints[i][1];
                                }
                            }
                            if (Math.abs(y - wallPoints[i][1]) < margin
                                    && (alignedWall == null
                                            || !this.equalsWallPoint(wallPoints[i][0], wallPoints[i][1], alignedWall))) {
                                if (Math.abs(deltaXToClosestWall) > Math.abs(x - wallPoints[i][0])) {
                                    deltaXToClosestWall = x - wallPoints[i][0];
                                }
                            }
                        }
                    }
                });

            g2D.setPaint(feedbackPaint);
            g2D.setStroke(feedbackStroke);
            const alignmentLineOffset = this.isTouched()
                    ? PlanComponent.ALIGNMENT_LINE_OFFSET * 2
                    : PlanComponent.ALIGNMENT_LINE_OFFSET;
            if (deltaXToClosestWall !== Infinity) {
                if (deltaXToClosestWall > 0) {
                    g2D.draw(new Line2D.Float(x + alignmentLineOffset / planScale, y,
                            x - deltaXToClosestWall - alignmentLineOffset / planScale, y));
                } else {
                    g2D.draw(new Line2D.Float(x - alignmentLineOffset / planScale, y,
                            x - deltaXToClosestWall + alignmentLineOffset / planScale, y));
                }
            }

            if (deltaYToClosestWall !== Infinity) {
                if (deltaYToClosestWall > 0) {
                    g2D.draw(new Line2D.Float(x, y + alignmentLineOffset / planScale,
                            x, y - deltaYToClosestWall - alignmentLineOffset / planScale));
                } else {
                    g2D.draw(new Line2D.Float(x, y - alignmentLineOffset / planScale,
                            x, y - deltaYToClosestWall + alignmentLineOffset / planScale));
                }
            }
            if (showPointFeedback) {
                this.paintPointFeedback(g2D, locationFeedback, feedbackPaint, planScale, pointPaint, pointStroke);
            }
        }
    }

    /**
     * Returns the items viewed in the plan at the given <code>level</code>.
     */
    private getViewedItems<T extends Elevatable>(homeItems: T[], level: Level | null, otherLevelItems: T[] | null): T[] {
        return (otherLevelItems ?? []).concat(homeItems.filter((item) => this.isViewableAtLevel(item, level)));
    }

    /**
     * Paints point feedback.
     */
    private paintPointFeedback(g2D: Graphics2D, locationFeedback: Point2D, feedbackPaint: PlanComponent.Paint, planScale: number, pointPaint: PlanComponent.Paint, pointStroke: BasicStroke): void {
        g2D.setPaint(pointPaint);
        g2D.setStroke(pointStroke);
        const radius = this.isTouched() ? 20 :  10;
        const circle = new Ellipse2D.Float(locationFeedback.getX() - radius / planScale,
                locationFeedback.getY() - radius / planScale, 2 * radius / planScale, 2 * radius / planScale);
        g2D.fill(circle);
        g2D.setPaint(feedbackPaint);
        g2D.setStroke(new BasicStroke(1 / planScale));
        g2D.draw(circle);
        g2D.draw(new Line2D.Float(locationFeedback.getX(),
                locationFeedback.getY() - radius / planScale,
                locationFeedback.getX(),
                locationFeedback.getY() + radius / planScale));
        g2D.draw(new Line2D.Float(locationFeedback.getX() - radius / planScale,
                locationFeedback.getY(),
                locationFeedback.getX() + radius / planScale,
                locationFeedback.getY()));
    }

    /**
     * Returns <code>true</code> if <code>wall</code> start or end point
     * equals the point (<code>x</code>, <code>y</code>).
     */
    private equalsWallPoint(x: number, y: number, wall: Wall): boolean {
        return x === wall.getXStart() && y === wall.getYStart()
                      || x === wall.getXEnd() && y === wall.getYEnd();
    }

    /**
     * Paints room location feedback.
     */
    private paintRoomAlignmentFeedback(g2D: Graphics2D, alignedRoom: Room | null, level: Level | null, locationFeedback: Point2D | null, showPointFeedback: boolean, feedbackPaint: PlanComponent.Paint, feedbackStroke: BasicStroke, planScale: number, pointPaint: PlanComponent.Paint, pointStroke: BasicStroke): void {
        if (locationFeedback != null) {
            const margin = 0.5 / planScale;
            const x = locationFeedback.getX();
            const y = locationFeedback.getY();
            let deltaXToClosestObject = Infinity;
            let deltaYToClosestObject = Infinity;
            this.getViewedItems(this.home.getRooms(), level, this.otherLevelsRoomsCache).forEach((room) => {
                    const roomPoints = room.getPoints();
                    let editedPointIndex = -1;
                    if (room === alignedRoom) {
                        for (let i = 0; i < roomPoints.length; i++) {
                            if (roomPoints[i][0] === x && roomPoints[i][1] === y) {
                                editedPointIndex = i;
                                break;
                            }
                        }
                    }
                    for (let i = 0; i < roomPoints.length; i++) {
                        if (editedPointIndex === -1 || (i !== editedPointIndex && roomPoints.length > 2)) {
                            if (Math.abs(x - roomPoints[i][0]) < margin
                                    && Math.abs(deltaYToClosestObject) > Math.abs(y - roomPoints[i][1])) {
                                deltaYToClosestObject = y - roomPoints[i][1];
                            }
                            if (Math.abs(y - roomPoints[i][1]) < margin
                                    && Math.abs(deltaXToClosestObject) > Math.abs(x - roomPoints[i][0])) {
                                deltaXToClosestObject = x - roomPoints[i][0];
                            }
                        }
                    }
                });

            this.getViewedItems(this.home.getWalls(), level, this.otherLevelsWallsCache).forEach((wall) => {
                    let wallPoints = wall.getPoints();
                    wallPoints = [wallPoints[0], wallPoints[(wallPoints.length / 2 | 0) - 1],
                                                wallPoints[(wallPoints.length / 2 | 0)], wallPoints[wallPoints.length - 1]];
                    for (let i = 0; i < wallPoints.length; i++) {
                        if (Math.abs(x - wallPoints[i][0]) < margin
                                && Math.abs(deltaYToClosestObject) > Math.abs(y - wallPoints[i][1])) {
                            deltaYToClosestObject = y - wallPoints[i][1];
                        }
                        if (Math.abs(y - wallPoints[i][1]) < margin
                                && Math.abs(deltaXToClosestObject) > Math.abs(x - wallPoints[i][0])) {
                            deltaXToClosestObject = x - wallPoints[i][0];
                        }
                    }
                });

            g2D.setPaint(feedbackPaint);
            g2D.setStroke(feedbackStroke);
            const alignmentLineOffset = this.isTouched()
                    ? PlanComponent.ALIGNMENT_LINE_OFFSET * 2
                    : PlanComponent.ALIGNMENT_LINE_OFFSET;
            if (deltaXToClosestObject !== Infinity) {
                if (deltaXToClosestObject > 0) {
                    g2D.draw(new Line2D.Float(x + alignmentLineOffset / planScale, y,
                            x - deltaXToClosestObject - alignmentLineOffset / planScale, y));
                } else {
                    g2D.draw(new Line2D.Float(x - alignmentLineOffset / planScale, y,
                            x - deltaXToClosestObject + alignmentLineOffset / planScale, y));
                }
            }
            if (deltaYToClosestObject !== Infinity) {
                if (deltaYToClosestObject > 0) {
                    g2D.draw(new Line2D.Float(x, y + alignmentLineOffset / planScale,
                            x, y - deltaYToClosestObject - alignmentLineOffset / planScale));
                } else {
                    g2D.draw(new Line2D.Float(x, y - alignmentLineOffset / planScale,
                            x, y - deltaYToClosestObject + alignmentLineOffset / planScale));
                }
            }
            if (showPointFeedback) {
                this.paintPointFeedback(g2D, locationFeedback, feedbackPaint, planScale, pointPaint, pointStroke);
            }
        }
    }

    /**
     * Paints dimension line location feedback.
     */
    private paintDimensionLineAlignmentFeedback(g2D: Graphics2D, alignedDimensionLine: DimensionLine | null, level: Level | null, locationFeedback: Point2D | null, showPointFeedback: boolean, feedbackPaint: PlanComponent.Paint, feedbackStroke: BasicStroke, planScale: number, pointPaint: PlanComponent.Paint, pointStroke: BasicStroke): void {
        if (locationFeedback != null) {
            const margin = 0.5 / planScale;
            const x = locationFeedback.getX();
            const y = locationFeedback.getY();
            let deltaXToClosestObject = Infinity;
            let deltaYToClosestObject = Infinity;
            this.getViewedItems(this.home.getRooms(), level, this.otherLevelsRoomsCache).forEach((room) => {
                    const roomPoints = room.getPoints();
                    for (let i = 0; i < roomPoints.length; i++) {
                        if (Math.abs(x - roomPoints[i][0]) < margin
                                && Math.abs(deltaYToClosestObject) > Math.abs(y - roomPoints[i][1])) {
                            deltaYToClosestObject = y - roomPoints[i][1];
                        }
                        if (Math.abs(y - roomPoints[i][1]) < margin
                                && Math.abs(deltaXToClosestObject) > Math.abs(x - roomPoints[i][0])) {
                            deltaXToClosestObject = x - roomPoints[i][0];
                        }
                    }
                });

            this.home.getDimensionLines().forEach((dimensionLine) => {
                    if (this.isViewableAtLevel(dimensionLine, level)
                            && dimensionLine !== alignedDimensionLine) {
                        if (Math.abs(x - dimensionLine.getXStart()) < margin
                                && (alignedDimensionLine == null
                                        || !this.equalsDimensionLinePoint(dimensionLine.getXStart(), dimensionLine.getYStart(),
                                                        alignedDimensionLine))) {
                            if (Math.abs(deltaYToClosestObject) > Math.abs(y - dimensionLine.getYStart())) {
                                deltaYToClosestObject = y - dimensionLine.getYStart();
                            }
                        } else if (Math.abs(x - dimensionLine.getXEnd()) < margin
                                              && (alignedDimensionLine == null
                                                      || !this.equalsDimensionLinePoint(dimensionLine.getXEnd(), dimensionLine.getYEnd(),
                                                                      alignedDimensionLine))) {
                            if (Math.abs(deltaYToClosestObject) > Math.abs(y - dimensionLine.getYEnd())) {
                                deltaYToClosestObject = y - dimensionLine.getYEnd();
                            }
                        }
                        if (Math.abs(y - dimensionLine.getYStart()) < margin
                                && (alignedDimensionLine == null
                                        || !this.equalsDimensionLinePoint(dimensionLine.getXStart(), dimensionLine.getYStart(),
                                                        alignedDimensionLine))) {
                            if (Math.abs(deltaXToClosestObject) > Math.abs(x - dimensionLine.getXStart())) {
                                deltaXToClosestObject = x - dimensionLine.getXStart();
                            }
                        } else if (Math.abs(y - dimensionLine.getYEnd()) < margin
                                              && (alignedDimensionLine == null
                                                      || !this.equalsDimensionLinePoint(dimensionLine.getXEnd(), dimensionLine.getYEnd(),
                                                                      alignedDimensionLine))) {
                            if (Math.abs(deltaXToClosestObject) > Math.abs(x - dimensionLine.getXEnd())) {
                                deltaXToClosestObject = x - dimensionLine.getXEnd();
                            }
                        }
                    }
                });

            this.getViewedItems(this.home.getWalls(), level, this.otherLevelsWallsCache).forEach((wall) => {
                    let wallPoints = wall.getPoints();
                    wallPoints = [wallPoints[0], wallPoints[(wallPoints.length / 2 | 0) - 1],
                                                wallPoints[(wallPoints.length / 2 | 0)], wallPoints[wallPoints.length - 1]];
                    for (let i = 0; i < wallPoints.length; i++) {
                        if (Math.abs(x - wallPoints[i][0]) < margin
                                && Math.abs(deltaYToClosestObject) > Math.abs(y - wallPoints[i][1])) {
                            deltaYToClosestObject = y - wallPoints[i][1];
                        }
                        if (Math.abs(y - wallPoints[i][1]) < margin
                                && Math.abs(deltaXToClosestObject) > Math.abs(x - wallPoints[i][0])) {
                            deltaXToClosestObject = x - wallPoints[i][0];
                        }
                    }
                });

            this.home.getFurniture().forEach((piece) => {
                    if (piece.isVisible()
                            && this.isViewableAtLevel(piece, level)) {
                        const piecePoints = piece.getPoints();
                        for (let i = 0; i < piecePoints.length; i++) {
                            if (Math.abs(x - piecePoints[i][0]) < margin
                                    && Math.abs(deltaYToClosestObject) > Math.abs(y - piecePoints[i][1])) {
                                deltaYToClosestObject = y - piecePoints[i][1];
                            }
                            if (Math.abs(y - piecePoints[i][1]) < margin
                                    && Math.abs(deltaXToClosestObject) > Math.abs(x - piecePoints[i][0])) {
                                deltaXToClosestObject = x - piecePoints[i][0];
                            }
                        }
                    }
                });

            g2D.setPaint(feedbackPaint);
            g2D.setStroke(feedbackStroke);
            const alignmentLineOffset = this.isTouched()
                    ? PlanComponent.ALIGNMENT_LINE_OFFSET * 2
                    : PlanComponent.ALIGNMENT_LINE_OFFSET;
            if (deltaXToClosestObject !== Infinity) {
                if (deltaXToClosestObject > 0) {
                    g2D.draw(new Line2D.Float(x + alignmentLineOffset / planScale, y,
                            x - deltaXToClosestObject - alignmentLineOffset / planScale, y));
                } else {
                    g2D.draw(new Line2D.Float(x - alignmentLineOffset / planScale, y,
                            x - deltaXToClosestObject + alignmentLineOffset / planScale, y));
                }
            }
            if (deltaYToClosestObject !== Infinity) {
                if (deltaYToClosestObject > 0) {
                    g2D.draw(new Line2D.Float(x, y + alignmentLineOffset / planScale,
                            x, y - deltaYToClosestObject - alignmentLineOffset / planScale));
                } else {
                    g2D.draw(new Line2D.Float(x, y - alignmentLineOffset / planScale,
                            x, y - deltaYToClosestObject + alignmentLineOffset / planScale));
                }
            }
            if (showPointFeedback) {
                this.paintPointFeedback(g2D, locationFeedback, feedbackPaint, planScale, pointPaint, pointStroke);
            }
        }
    }

    /**
     * Returns <code>true</code> if <code>dimensionLine</code> start or end point
     * equals the point (<code>x</code>, <code>y</code>).
     */
    private equalsDimensionLinePoint(x: number, y: number, dimensionLine: DimensionLine): boolean {
        return x === dimensionLine.getXStart() && y === dimensionLine.getYStart()
                      || x === dimensionLine.getXEnd() && y === dimensionLine.getYEnd();
    }

    /**
     * Paints an arc centered at <code>center</code> point that goes
     */
    private paintAngleFeedback(g2D: Graphics2D, center: Point2D, point1: Point2D, point2: Point2D, planScale: number, selectionColor: string): void {
        if (!point1.equals(center) && !point2.equals(center)) {
            g2D.setColor(selectionColor);
            g2D.setStroke(new BasicStroke(1 / planScale));
            let angle1 = Math.atan2(center.getY() - point1.getY(), point1.getX() - center.getX());
            if (angle1 < 0) {
                angle1 = 2 * Math.PI + angle1;
            }
            let angle2 = Math.atan2(center.getY() - point2.getY(), point2.getX() - center.getX());
            if (angle2 < 0) {
                angle2 = 2 * Math.PI + angle2;
            }
            let extent = angle2 - angle1;
            if (angle1 > angle2) {
                extent = 2 * Math.PI + extent;
            }
            const previousTransform = g2D.getTransform();
            g2D.translate(center.getX(), center.getY());
            let radius = 20 / planScale;
            g2D.draw(new Arc2D.Double(-radius, -radius,
                    radius * 2, radius * 2, angle1 * 180 / Math.PI, extent * 180 / Math.PI, Arc2D.OPEN));
            radius += 5 / planScale;
            g2D.draw(new Line2D.Double(0, 0, radius * Math.cos(angle1), -radius * Math.sin(angle1)));
            g2D.draw(new Line2D.Double(0, 0, radius * Math.cos(angle1 + extent), -radius * Math.sin(angle1 + extent)));
            g2D.setTransform(previousTransform);
        }
    }

    /**
     * Paints the observer camera at its current location, if home camera is the observer camera.
     */
    private paintCamera(g2D: Graphics2D, selectedItems: Selectable[], selectionOutlinePaint: PlanComponent.Paint, selectionOutlineStroke: BasicStroke, indicatorPaint: PlanComponent.Paint, planScale: number, backgroundColor: string, foregroundColor: string): void {
        const camera = this.home.getObserverCamera();
        if (camera === this.home.getCamera()) {
            const previousTransform = g2D.getTransform();
            g2D.translate(camera.getX(), camera.getY());
            g2D.rotate(camera.getYaw());

            const points = camera.getPoints();
            const yScale = Point2D.distance(points[0][0], points[0][1], points[3][0], points[3][1]);
            const xScale = Point2D.distance(points[0][0], points[0][1], points[1][0], points[1][1]);
            const cameraTransform = AffineTransform.getScaleInstance(xScale, yScale);
            const cameraScale = camera.getPlanScale();
            const scaledCameraBody = new Area(cameraScale <= 1 ? PlanShapes.CAMERA_HUMAN_BODY : PlanShapes.CAMERA_BODY).createTransformedArea(cameraTransform);
            const scaledCameraHead = new Area(cameraScale <= 1 ? PlanShapes.CAMERA_HUMAN_HEAD : PlanShapes.CAMERA_BUTTON).createTransformedArea(cameraTransform);

            g2D.setPaint(backgroundColor);
            g2D.fill(scaledCameraBody);
            g2D.setPaint(foregroundColor);
            const stroke = new BasicStroke(this.getStrokeWidth(ObserverCamera, PlanComponent.PaintMode.PAINT) / planScale);
            g2D.setStroke(stroke);
            g2D.draw(scaledCameraBody);

            if (selectedItems.indexOf(camera) >= 0
                    && this.selectedItemsOutlinePainted) {
                g2D.setPaint(selectionOutlinePaint);
                g2D.setStroke(selectionOutlineStroke);
                const cameraOutline = new Area(scaledCameraBody);
                cameraOutline.add(new Area(scaledCameraHead));
                g2D.draw(cameraOutline);
            }

            g2D.setPaint(backgroundColor);
            g2D.fill(scaledCameraHead);
            g2D.setPaint(foregroundColor);
            g2D.setStroke(stroke);
            g2D.draw(scaledCameraHead);
            const sin = Math.sin(camera.getFieldOfView() / 2);
            const cos = Math.cos(camera.getFieldOfView() / 2);
            const xStartAngle = (0.9 * yScale * sin);
            const yStartAngle = (0.9 * yScale * cos);
            const xEndAngle = (2.2 * yScale * sin);
            const yEndAngle = (2.2 * yScale * cos);
            const cameraFieldOfViewAngle = new GeneralPath();
            cameraFieldOfViewAngle.moveTo(xStartAngle, yStartAngle);
            cameraFieldOfViewAngle.lineTo(xEndAngle, yEndAngle);
            cameraFieldOfViewAngle.moveTo(-xStartAngle, yStartAngle);
            cameraFieldOfViewAngle.lineTo(-xEndAngle, yEndAngle);
            g2D.draw(cameraFieldOfViewAngle);
            g2D.setTransform(previousTransform);

            if (selectedItems.length === 1
                    && selectedItems[0] === camera) {
                this.paintCameraRotationIndicators(g2D, camera, indicatorPaint, planScale);
            }
        }
    }

    private paintCameraRotationIndicators(g2D: Graphics2D, camera: ObserverCamera, indicatorPaint: PlanComponent.Paint, planScale: number): void {
        if (this.resizeIndicatorVisible) {
            g2D.setPaint(indicatorPaint);
            g2D.setStroke(PlanShapes.INDICATOR_STROKE);

            const previousTransform = g2D.getTransform();
            const cameraPoints = camera.getPoints();
            const scaleInverse = 1 / planScale;
            g2D.translate((cameraPoints[0][0] + cameraPoints[3][0]) / 2,
                    (cameraPoints[0][1] + cameraPoints[3][1]) / 2);
            g2D.scale(scaleInverse, scaleInverse);
            g2D.rotate(camera.getYaw());
            this.drawIndicator(g2D, this.getIndicator(camera, PlanComponent.IndicatorType.ROTATE));
            g2D.setTransform(previousTransform);

            g2D.translate((cameraPoints[1][0] + cameraPoints[2][0]) / 2,
                    (cameraPoints[1][1] + cameraPoints[2][1]) / 2);
            g2D.scale(scaleInverse, scaleInverse);
            g2D.rotate(camera.getYaw());
            this.drawIndicator(g2D, this.getIndicator(camera, PlanComponent.IndicatorType.ROTATE_PITCH));
            g2D.setTransform(previousTransform);

            const elevationIndicator = this.getIndicator(camera, PlanComponent.IndicatorType.ELEVATE);
            if (elevationIndicator != null) {
                g2D.translate((cameraPoints[0][0] + cameraPoints[1][0]) / 2,
                        (cameraPoints[0][1] + cameraPoints[1][1]) / 2);
                g2D.scale(scaleInverse, scaleInverse);
                g2D.draw(PlanShapes.POINT_INDICATOR);
                g2D.translate(Math.sin(camera.getYaw()) * 8, -Math.cos(camera.getYaw()) * 8);
                g2D.draw(elevationIndicator);
                g2D.setTransform(previousTransform);
            }
        }
    }

    /**
     * Paints rectangle feedback.
     */
    private paintRectangleFeedback(g2D: Graphics2D, selectionColor: string, planScale: number): void {
        if (this.rectangleFeedback != null) {
            g2D.setPaint(ColorTools.toRGBAStyle(selectionColor, 0.125));
            g2D.fill(this.rectangleFeedback);
            g2D.setPaint(selectionColor);
            g2D.setStroke(new BasicStroke(1 / planScale));
            g2D.draw(this.rectangleFeedback);
        }
    }

    /**
     * Sets rectangle selection feedback coordinates.
     */
    public setRectangleFeedback(x0: number, y0: number, x1: number, y1: number): void {
        this.rectangleFeedback = new Rectangle2D.Float(x0, y0, 0, 0);
        this.rectangleFeedback.add(x1, y1);
        this.repaint();
    }

    /**
     * Ensures selected items are visible at screen and moves
     * scroll bars if needed.
     */
    public makeSelectionVisible(): void {
        const scrollPane = this.scrollPane;
        if (scrollPane != null && !this.selectionScrollUpdated) {
            this.selectionScrollUpdated = true;
            setTimeout(() => {
                    this.selectionScrollUpdated = false;
                    const selectionBounds = this.getSelectionBounds();
                    if (selectionBounds != null) {
                        let pixelBounds = this.getShapePixelBounds(selectionBounds);
                        pixelBounds = new Rectangle2D.Float(pixelBounds.getX() - 5, pixelBounds.getY() - 5,
                                pixelBounds.getWidth() + 10, pixelBounds.getHeight() + 10);
                        const visibleRectangle = new Rectangle2D.Float(0, 0,
                                scrollPane.clientWidth, scrollPane.clientHeight);
                        if (!pixelBounds.intersects(visibleRectangle)) {
                            this.scrollRectToVisible(pixelBounds);
                        }
                    }
                });
        }
    }

    private scrollRectToVisible(rectangle: Rectangle2D): void {
        const scrollPane = this.scrollPane;
        if (scrollPane != null) {
            let dx = 0;
            let dy = 0;
            if (rectangle.getX() < 0) {
                dx = rectangle.getX();
            } else if (rectangle.getX() + rectangle.getWidth() > scrollPane.clientWidth) {
                dx = rectangle.getX() + rectangle.getWidth() - scrollPane.clientWidth;
            }
            if (rectangle.getY() < 0) {
                dy = rectangle.getY();
            } else if (rectangle.getY() + rectangle.getHeight() > scrollPane.clientHeight) {
                dy = rectangle.getY() + rectangle.getHeight() - scrollPane.clientHeight;
            }
            this.moveView(this.convertPixelToLength(dx), this.convertPixelToLength(dy));
        }
    }

    /**
     * Returns the bounds of the selected items.
     */
    private getSelectionBounds(): Rectangle2D | null {
        return this.getItemsBounds(this.getGraphics(), this.home.getSelectedItems());
    }

    /**
     * Ensures the point at (<code>x</code>, <code>y</code>) is visible,
     * moving scroll bars if needed.
     */
    public makePointVisible(x: number, y: number): void {
        this.scrollRectToVisible(this.getShapePixelBounds(
                new Rectangle2D.Float(x, y, this.getPixelLength(), this.getPixelLength())));
    }

    /**
     * Moves the view from (dx, dy) unit in the scrolling zone it belongs to.
     */
    public moveView(dx: number, dy: number): void {
        if (this.scrollPane != null
                && (dx != 0 || dy != 0)) {
            this.scrollPane.scrollLeft += this.convertLengthToPixel(dx);
            this.scrollPane.scrollTop += this.convertLengthToPixel(dy);
            this.repaint();
        }
    }

    /**
     * Returns the scale used to display the plan.
     */
    public getScale(): number {
        return this.scale;
    }

    /**
     * Sets the scale used to display the plan.
     * If this component is displayed in a scrolled panel the view position is updated
     * to ensure the center's view will remain the same after the scale change.
     */
    public setScale(scale: number): void {
        if (this.scale !== scale) {
            const scrollPane = this.scrollPane;
            let xViewCenterPosition = 0;
            let yViewCenterPosition = 0;
            if (scrollPane != null) {
                xViewCenterPosition = this.convertXPixelToModel(scrollPane.clientWidth / 2);
                yViewCenterPosition = this.convertYPixelToModel(scrollPane.clientHeight / 2);
            }

            this.scale = scale;
            this.revalidate();

            if (scrollPane != null
                    && !isNaN(xViewCenterPosition)) {
                const viewWidth = this.convertPixelToLength(scrollPane.clientWidth);
                const viewHeight = this.convertPixelToLength(scrollPane.clientHeight);
                scrollPane.scrollLeft += this.convertXModelToPixel(xViewCenterPosition - viewWidth / 2);
                scrollPane.scrollTop += this.convertYModelToPixel(yViewCenterPosition - viewHeight / 2);
            }
        }
    }

    /**
     * Returns <code>x</code> converted in model coordinates space.
     */
    public convertXPixelToModel(x: number): number {
        const insets = this.getInsets();
        const planBounds = this.getPlanBounds();
        return this.convertPixelToLength(x - insets.left + (this.scrollPane != null ? this.scrollPane.scrollLeft : 0)) - PlanComponent.MARGIN + planBounds.getMinX();
    }

    /**
     * Returns <code>y</code> converted in model coordinates space.
     */
    public convertYPixelToModel(y: number): number {
        const insets = this.getInsets();
        const planBounds = this.getPlanBounds();
        return this.convertPixelToLength(y - insets.top + (this.scrollPane != null ? this.scrollPane.scrollTop : 0)) - PlanComponent.MARGIN + planBounds.getMinY();
    }

    /**
     * Returns the length in model units (cm) of the given <code>size</code> in pixels.
     */
    public convertPixelToLength(size: number): number {
        return size * this.getPixelLength();
    }

    /**
     * Returns <code>x</code> converted in view coordinates space.
     */
    public convertXModelToPixel(x: number): number {
        const insets = this.getInsets();
        const planBounds = this.getPlanBounds();
        return this.convertLengthToPixel(x - planBounds.getMinX() + PlanComponent.MARGIN) + insets.left - (this.scrollPane != null ? this.scrollPane.scrollLeft : 0);
    }

    /**
     * Returns <code>y</code> converted in view coordinates space.
     */
    public convertYModelToPixel(y: number): number {
        const insets = this.getInsets();
        const planBounds = this.getPlanBounds();
        return this.convertLengthToPixel(y - planBounds.getMinY() + PlanComponent.MARGIN) + insets.top - (this.scrollPane != null ? this.scrollPane.scrollTop : 0);
    }

    /**
     * Returns the size in pixels of the given <code>length</code> in model units (cm).
     */
    private convertLengthToPixel(length: number): number {
        return Math.round(length / this.getPixelLength());
    }

    /**
     * Returns <code>x</code> converted in screen coordinates space.
     */
    public convertXModelToScreen(x: number): number {
        // An int within the int range, as Java's PlanComponent.convertXModelToScreen (PlanComponent.java:5843-5847): the length in pixels, an int (convertLengthToPixel,
        // :5836-5838), moved by the component's location on screen, an int in Swing (SwingUtilities.convertPointToScreen): here the canvas offset,
        // its insets and its scroll, rounded to a whole pixel (ruling V4-T5-F5), so that two screen abscissas differ by Java's pixels.
        // Beyond the int range Java's (int)Math.round saturates and its int sum wraps; here neither does
        const planBounds = this.getPlanBounds();
        return Math.round(this.canvas.getBoundingClientRect().left + this.getInsets().left - (this.scrollPane != null ? this.scrollPane.scrollLeft : 0))
                + this.convertLengthToPixel(x - planBounds.getMinX() + PlanComponent.MARGIN);
    }

    /**
     * Returns <code>y</code> converted in screen coordinates space.
     */
    public convertYModelToScreen(y: number): number {
        // An int, as Java's PlanComponent.convertYModelToScreen (PlanComponent.java:5852-5856): see convertXModelToScreen
        const planBounds = this.getPlanBounds();
        return Math.round(this.canvas.getBoundingClientRect().top + this.getInsets().top - (this.scrollPane != null ? this.scrollPane.scrollTop : 0))
                + this.convertLengthToPixel(y - planBounds.getMinY() + PlanComponent.MARGIN);
    }

    /**
     * Returns the length in centimeters of a pixel with the current scale.
     */
    public getPixelLength(): number {
        // On contrary to Java version based on resolution scale, we use the actual scale
        return 1 / this.getScale();
    }

    /**
     * Returns the bounds of <code>shape</code> in pixels coordinates space.
     */
    private getShapePixelBounds(shape: Shape): Rectangle2D.Float {
        const shapeBounds = shape.getBounds2D();
        return new Rectangle2D.Float(
                this.convertXModelToPixel(shapeBounds.getMinX()),
                this.convertYModelToPixel(shapeBounds.getMinY()),
                this.convertLengthToPixel(shapeBounds.getWidth()),
                this.convertLengthToPixel(shapeBounds.getHeight()));
    }

    /** Shows what the finger on the plan does, over it. */
    private showTouchIndicator(cursorType: PlanView.CursorType): void {
        const location = this.input != null ? this.input.getTouchLocation() : null;
        if (location != null) {
            this.touchOverlay.startIndicator(location.x, location.y, PlanView.CursorType[cursorType].toLowerCase());
        }
    }

    private isTouched(): boolean {
        return this.input != null && this.input.getPointerType() === View.PointerType.TOUCH;
    }

    /**
     * Sets the cursor of this component.
     */
    public setCursor(cursorType: PlanView.CursorType|string): void {
        if (typeof cursorType === "string") {
            this.canvas.style.cursor = cursorType;
        } else {
            switch (cursorType) {
                case PlanView.CursorType.ROTATION:
                case PlanView.CursorType.HEIGHT:
                case PlanView.CursorType.POWER:
                case PlanView.CursorType.ELEVATION:
                case PlanView.CursorType.RESIZE:
                    if (this.input != null) {
                        this.input.cancelLongTouch();
                    }
                    this.showTouchIndicator(cursorType);
                    break;
                case PlanView.CursorType.MOVE:
                    this.showTouchIndicator(cursorType);
                    break;
                default:
                    break;
            }

            switch (cursorType) {
                case PlanView.CursorType.DRAW:
                    this.setCursor("crosshair");
                    break;
                case PlanView.CursorType.ROTATION:
                    this.setCursor(this.rotationCursor);
                    break;
                case PlanView.CursorType.HEIGHT:
                    this.setCursor(this.heightCursor);
                    break;
                case PlanView.CursorType.POWER:
                    this.setCursor(this.powerCursor);
                    break;
                case PlanView.CursorType.ELEVATION:
                    this.setCursor(this.elevationCursor);
                    break;
                case PlanView.CursorType.RESIZE:
                    this.setCursor(this.resizeCursor);
                    break;
                case PlanView.CursorType.PANNING:
                    this.setCursor(this.panningCursor);
                    break;
                case PlanView.CursorType.DUPLICATION:
                    this.setCursor(this.duplicationCursor);
                    break;
                case PlanView.CursorType.MOVE:
                    this.setCursor(this.moveCursor);
                    break;
                case PlanView.CursorType.SELECTION:
                default:
                    this.setCursor("default");
                    break;
            }
        }
    }

    /**
     * Sets tool tip text displayed as feedback.
     * @param toolTipFeedback the text displayed in the tool tip
     *                    or <code>null</code> to make tool tip disappear.
     */
    public setToolTipFeedback(toolTipFeedback: string | null, x: number, y: number): void {
        if (toolTipFeedback == null) {
            this.deleteToolTipFeedback();
            return;
        }
        this.tooltip.style.width = "";
        this.tooltip.style.marginLeft = "";
        if (toolTipFeedback.indexOf("<html>") === 0) {
            this.tooltip.style.textAlign = "left";
        } else {
            this.tooltip.style.textAlign = "center";
        }
        Dom.clear(this.tooltip);
        Dom.swingLabel(this.tooltip, toolTipFeedback);
        const marginTop = -(this.tooltip.clientHeight + (this.isTouched() ? 55 : 20));
        this.tooltip.style.marginTop = (marginTop - (this.isTouched() && this.touchOverlay.isVisible() ? 15 : 0)) + "px";
        const width = this.tooltip.clientWidth + 10;
        this.tooltip.style.width = width + "px";
        this.tooltip.style.marginLeft = -width / 2 + "px";
        const containerRect = this.container.getBoundingClientRect();
        this.tooltip.style.left = Math.max(5 + width / 2,
              Math.min(window.innerWidth - width / 2 - 10, containerRect.left + this.convertXModelToPixel(x))) + "px";
        const top =  containerRect.top + this.convertYModelToPixel(y);
        this.tooltip.style.top =  (top + marginTop > 15 ? top : top - marginTop + (this.isTouched() ? 100 : 20)) + "px";
        this.tooltip.style.visibility = "visible";
    }

    /**
     * Set tool tip edition.
     */
    public setToolTipEditedProperties(toolTipEditedProperties: unknown[], toolTipPropertyValues: unknown[], x: number, y: number): void {
        // TODO
    }

    /**
     * Does nothing: the values of the tool tip can't be edited in the page.
     */
    public setToolTipEditedPropertyValue(toolTipEditedProperty: string, toolTipPropertyValue: unknown): void {
    }

    /**
     * Deletes tool tip text from screen.
     */
    public deleteToolTipFeedback(): void {
        this.tooltip.style.visibility = "hidden";
        this.tooltip.style.width = "";
        this.tooltip.style.marginLeft = "";
        this.tooltip.style.marginTop = "";
    }

    /**
     * Sets whether the resize indicator of selected wall or piece of furniture
     * should be visible or not.
     */
    public setResizeIndicatorVisible(resizeIndicatorVisible: boolean): void {
        this.resizeIndicatorVisible = resizeIndicatorVisible;
        this.repaint();
    }

    /**
     * Sets the location point for alignment feedback.
     */
    public setAlignmentFeedback(alignedObjectClass: ClassOf<Selectable>, alignedObject: Selectable | null, x: number, y: number, showPointFeedback: boolean): void {
        this.alignedObjectClass = alignedObjectClass;
        this.alignedObjectFeedback = alignedObject;
        this.locationFeeback = new Point2D.Float(x, y);
        this.showPointFeedback = showPointFeedback;
        this.repaint();
    }

    /**
     * Sets the points used to draw an angle in plan view.
     */
    public setAngleFeedback(xCenter: number, yCenter: number, x1: number, y1: number, x2: number, y2: number): void {
        this.centerAngleFeedback = new Point2D.Float(xCenter, yCenter);
        this.point1AngleFeedback = new Point2D.Float(x1, y1);
        this.point2AngleFeedback = new Point2D.Float(x2, y2);
    }

    /**
     * Sets the feedback of dragged items drawn during a drag and drop operation,
     * initiated from outside of plan view.
     */
    public setDraggedItemsFeedback(draggedItems: Selectable[] | null): void {
        this.draggedItemsFeedback = draggedItems;
        this.repaint();
    }

    /**
     * Sets the given dimension lines to be drawn as feedback.
     */
    public setDimensionLinesFeedback(dimensionLines: DimensionLine[]): void {
        this.dimensionLinesFeedback = dimensionLines;
        this.repaint();
    }

    /**
     * Deletes all elements shown as feedback.
     */
    public deleteFeedback(): void {
        this.deleteToolTipFeedback();
        this.rectangleFeedback = null;
        this.alignedObjectClass = null;
        this.alignedObjectFeedback = null;
        this.locationFeeback = null;
        this.centerAngleFeedback = null;
        this.point1AngleFeedback = null;
        this.point2AngleFeedback = null;
        this.draggedItemsFeedback = null;
        this.dimensionLinesFeedback = null;
        this.repaint();
    }

    /**
     * Returns <code>true</code>.
     */
    public canImportDraggedItems(items: Selectable[], x: number, y: number): boolean {
        return true;
    }

    /**
     * Returns the size of the given piece of furniture in the horizontal plan,
     * or <code>null</code> if the view isn't able to compute such a value.
     */
    public getPieceOfFurnitureSizeInPlan(piece: HomePieceOfFurniture): number[] | null {
        if (piece.getRoll() === 0 && piece.getPitch() === 0) {
            return [piece.getWidth(), piece.getDepth(), piece.getHeight()];
        }
        else if (!this.isFurnitureSizeInPlanSupported()) {
            return null;
        }
        else {
            return PlanModelIcon.computePieceOfFurnitureSizeInPlan(piece, this.object3dFactory);
        }
    }

    /** Tells whether the browser draws in 3D, asked once, when it's first needed. */
    private static isWebGLAvailable(): boolean {
        if (PlanComponent.shared.webGLAvailable == null) {
            PlanComponent.shared.webGLAvailable = document.createElement("canvas").getContext("webgl2") != null;
        }
        return PlanComponent.shared.webGLAvailable;
    }

    /**
     * Returns <code>true</code> if this component is able to compute the size of horizontally rotated furniture.
     */
    public isFurnitureSizeInPlanSupported(): boolean {
        return PlanComponent.isWebGLAvailable();
    }

    /**
     * Removes components added to this pane and their listeners.
     */
    public dispose(): void {
        this.container.removeEventListener("keydown", this.keyDownListener, false);
        this.container.removeEventListener("keyup", this.keyUpListener, false);
        this.container.removeEventListener("focusout", this.focusOutListener);
        if (this.input != null) {
            this.input.uninstall();
        }
        this.touchOverlay.dispose();
        document.body.removeChild(this.tooltip);
        window.removeEventListener("resize", this.windowResizeListener);
        if (this.scrollPane != null) {
            this.container.removeChild(this.canvas);
            this.container.removeChild(this.scrollPane);
        }
        for (const property of PlanComponent.WATCHED_PREFERENCES) {
            this.preferences.removePropertyChangeListener(property, this.preferencesListener);
        }
    }

    /**
     * Returns the component used as an horizontal ruler for this plan.
     */
    public getHorizontalRuler(): View {
        throw new UnsupportedOperationError("No rulers");
    }

    /**
     * Returns the component used as a vertical ruler for this plan.
     */
    public getVerticalRuler(): View {
        throw new UnsupportedOperationError("No rulers");
    }
}

namespace PlanComponent {
    /** What the plan is painted for. */
    export enum PaintMode {
        PAINT, PRINT, CLIPBOARD, EXPORT
    }

    /** Indicator types that may be displayed on selected items. */
    export enum IndicatorType {
        ROTATE, RESIZE, ELEVATE, RESIZE_HEIGHT, CHANGE_POWER, MOVE_TEXT, ROTATE_TEXT, ROTATE_PITCH, ROTATE_ROLL, ARC_EXTENT
    }

    /** The area of the walls drawn with the same pattern, the one of the preferences when it's <code>null</code>. */
    export interface WallArea {
        pattern: TextureImage | null;
        area: Area;
    }

    export type ActionMap = { [action in PlanKeys.Action]: () => void };
    export type Paint = string | CanvasPattern | null;
}
