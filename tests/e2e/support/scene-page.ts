// What the 3D-view specs share (scene-pixels, scene-picking): the page scripts that load every model and texture of a home and build the
// built home, the camera setter and the editor opener. Moved out of scene-pixels.spec.ts unchanged.
import { expect, type Page } from '@playwright/test';

// Runs in the page: resolves when every model and texture of the home and of the catalogues has reported (loaded or failed) to the
// managers' observers, which is what the 3D view waits for before it draws the real model instead of its white box.
export const LOAD_ALL = `
  (async () => {
    const application = window.application;
    const home = application.getHomes()[0];
    const preferences = application.getUserPreferences();
    const pending = [];
    const loadModel = (piece) => pending.push(new Promise((resolve) => ModelManager.getInstance().loadModel(piece.getModel(), false, { modelUpdated: resolve, modelError: resolve })));
    const loadTexture = (texture) => pending.push(new Promise((resolve) => TextureManager.getInstance().loadTexture(texture.getImage(), false, { textureUpdated: resolve, textureError: resolve })));
    for (const category of preferences.getFurnitureCatalog().getCategories()) {
      category.getFurniture().forEach(loadModel);
    }
    for (const category of preferences.getTexturesCatalog().getCategories()) {
      category.getTextures().forEach(loadTexture);
    }
    home.getFurniture().forEach(loadModel);
    for (const room of home.getRooms()) {
      for (const texture of [room.getFloorTexture(), room.getCeilingTexture()]) {
        if (texture !== null) loadTexture(texture);
      }
    }
    for (const wall of home.getWalls()) {
      for (const texture of [wall.getLeftSideTexture(), wall.getRightSideTexture()]) {
        if (texture !== null) loadTexture(texture);
      }
    }
    await Promise.all(pending);
  })()`;

// Runs in the page, after LOAD_ALL: the built home of the second image. Every coordinate is in centimetres.
export const BUILD_HOME = `
  (() => {
    const application = window.application;
    const home = application.getHomes()[0];
    const preferences = application.getUserPreferences();
    const pieces = [];
    for (const category of preferences.getFurnitureCatalog().getCategories()) pieces.push(...category.getFurniture());
    const piece = (name) => pieces.find((p) => p.getName() === name);
    const textures = [];
    for (const category of preferences.getTexturesCatalog().getCategories()) textures.push(...category.getTextures());
    const texture = (name) => textures.find((t) => t.getName() === name);
    const walls = [new Wall(0, 0, 600, 0, 10, 250), new Wall(600, 0, 600, 400, 10, 250), new Wall(600, 400, 0, 400, 10, 250),
      new Wall(0, 400, 0, 0, 10, 250), new Wall(300, 0, 300, 400, 7.5, 250)];
    walls[0].setLeftSideColor(0xFFCC99);
    walls[1].setRightSideTexture(new HomeTexture(texture('Small bricks')));
    walls.forEach((wall) => home.addWall(wall));
    const room = new Room([[10, 10], [290, 10], [290, 390], [10, 390]]);
    room.setFloorTexture(new HomeTexture(texture('Wooden floor')));
    room.setCeilingColor(0xEEEEEE);
    home.addRoom(room);
    const door = new HomeDoorOrWindow(piece('Door'));
    door.setX(300); door.setY(200); door.setAngle(Math.PI / 2);
    home.addPieceOfFurniture(door);
    const window3D = new HomeDoorOrWindow(piece('Window'));
    window3D.setX(150); window3D.setY(0);
    home.addPieceOfFurniture(window3D);
    const sofa = new HomePieceOfFurniture(piece('Sofa'));
    sofa.setX(450); sofa.setY(300); sofa.setAngle(0.5);
    home.addPieceOfFurniture(sofa);
    const polyline = new Polyline([[320, 60], [560, 60], [560, 150]]);
    polyline.setVisibleIn3D(true); polyline.setElevation(1); polyline.setThickness(8); polyline.setColor(0xFF0000);
    home.addPolyline(polyline);
    const dimension = new DimensionLine(20, 330, 280, 330, 0);
    dimension.setElevationStart(0); dimension.setElevationEnd(0); dimension.setVisibleIn3D(true);
    home.addDimensionLine(dimension);
    const label = new Label('Salon', 150, 200);
    label.setPitch(0); label.setElevation(1); label.setStyle(new TextStyle(40)); label.setColor(0x00AA00);
    home.addLabel(label);
  })()`;

// Runs in the page: the second built home (transparency, mirrors, lines, label), centimetres. On the line of sight x = 300 stand, from the front wall
// (y = 0) to the back wall (y = 400): a window, a sofa, a mirrored window (a pane of its own) and a French window (glass door). A second window
// is beside the first one.
export const BUILD_GLASS = `
  (() => {
    const application = window.application;
    const home = application.getHomes()[0];
    const preferences = application.getUserPreferences();
    const pieces = [];
    for (const category of preferences.getFurnitureCatalog().getCategories()) pieces.push(...category.getFurniture());
    const piece = (name) => pieces.find((p) => p.getName() === name);
    const walls = [new Wall(0, 0, 600, 0, 10, 250), new Wall(600, 0, 600, 400, 10, 250), new Wall(600, 400, 0, 400, 10, 250), new Wall(0, 400, 0, 0, 10, 250)];
    walls[0].setLeftSideColor(0xCCDDFF);
    walls[2].setRightSideColor(0xFFDDCC);
    walls.forEach((wall) => home.addWall(wall));
    const room = new Room([[5, 5], [595, 5], [595, 395], [5, 395]]);
    room.setFloorColor(0xB08050);
    home.addRoom(room);
    for (const x of [300, 480]) {
      const window3D = new HomeDoorOrWindow(piece('Window'));
      window3D.setX(x); window3D.setY(0);
      home.addPieceOfFurniture(window3D);
    }
    const glassDoor = new HomeDoorOrWindow(piece('French window'));
    glassDoor.setX(300); glassDoor.setY(400); glassDoor.setAngle(Math.PI);
    home.addPieceOfFurniture(glassDoor);
    const mirrored = new HomePieceOfFurniture(piece('Fixed window'));
    mirrored.setX(300); mirrored.setY(250); mirrored.setElevation(40);
    mirrored.setModelMirrored(true);
    home.addPieceOfFurniture(mirrored);
    const sofa = new HomePieceOfFurniture(piece('Sofa'));
    sofa.setX(300); sofa.setY(130); sofa.setAngle(Math.PI);
    home.addPieceOfFurniture(sofa);
    const polyline = new Polyline([[60, 100], [200, 160], [200, 260]]);
    polyline.setVisibleIn3D(true); polyline.setElevation(1); polyline.setThickness(8); polyline.setColor(0x0000FF);
    home.addPolyline(polyline);
    const dimension = new DimensionLine(60, 350, 260, 350, 0);
    dimension.setElevationStart(0); dimension.setElevationEnd(0); dimension.setVisibleIn3D(true);
    home.addDimensionLine(dimension);
    const label = new Label('Casa', 480, 200);
    label.setPitch(0); label.setElevation(1); label.setStyle(new TextStyle(40)); label.setColor(0xAA0000);
    home.addLabel(label);
    home.setSelectedItems([dimension]);
  })()`;

export const nextFrames = (page: Page): Promise<unknown> => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

// Runs in the page: resolves when the 3D view's camera animation (75 ms of wall-clock time, started by the camera change in a timer) has ended
// and two frames were drawn after it. Two frames alone end before it on a fast machine: a pick then reads a view half way to the camera.
const CAMERA_SETTLED = `
  new Promise((resolve) => {
    const component = window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView();
    const frames = (count, then) => requestAnimationFrame(() => (count > 1 ? frames(count - 1, then) : then()));
    const wait = () => {
      const interpolator = component.cameraInterpolator;
      if (interpolator !== undefined && interpolator.alpha !== null && interpolator.alpha < 1) requestAnimationFrame(wait);
      else frames(2, resolve);
    };
    frames(2, wait);
  })`;

/** Sets the camera of the home (`top` is the aerial view, `observer` the virtual visitor) and returns when the camera has arrived and the frame is drawn. */
export async function setCamera(page: Page, kind: 'top' | 'observer', x: number, y: number, z: number, yaw: number, pitch: number): Promise<void> {
  const getter = kind === 'top' ? 'getTopCamera' : 'getObserverCamera';
  await page.evaluate(`(() => { const home = window.application.getHomes()[0]; const c = home.${getter}(); c.setX(${x}); c.setY(${y}); c.setZ(${z}); c.setYaw(${yaw}); c.setPitch(${pitch}); home.setCamera(c); })()`);
  await page.evaluate(CAMERA_SETTLED);
}

export async function openEditor(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
}

