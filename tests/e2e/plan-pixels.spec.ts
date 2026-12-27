// The plan view's pixels (page-code wave, plan 7, the pre-flight): homes drawn by the editor's own plan, its canvas compared byte for byte with the PNGs drawn at the base (edcffadb,
// before PlanComponent.js was converted) and committed under fixtures/plan-pixels/. A part of the conversion keeps every picture; where a numbered defect changes one, the new picture is
// committed with the defect (`RENDER_UPDATE_PLAN_PIXELS=1 npm run e2e -- tests/e2e/plan-pixels.spec.ts` rewrites them).
//
// The canvas is read itself (toDataURL), not a screenshot: the rulers, the scroll bars and the level list over it are other elements. It is read once the models, icons and textures are loaded
// and two more frames were drawn.
import { test, type Page } from '@playwright/test';
import path from 'node:path';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { expectPng } from './support/pixels';
import { BUILD_HOME, LOAD_ALL, nextFrames, openEditor } from './support/scene-page';

const PIXELS_DIR = path.join(__dirname, 'fixtures', 'plan-pixels');

/** In the page: `view` (the plan), `home` and `preferences` for a script, which is then run. */
const inPlan = (script: string): string => `
  (() => {
    const application = window.application;
    const home = application.getHomes()[0];
    const preferences = application.getUserPreferences();
    const view = application.getHomeController(home).getPlanController().getView();
    ${script}
  })()`;

/** What BUILD_HOME lacks: an arc wall, a wall with a pattern, names and areas, a dashed closed polyline and a curved one with arrows, dimension lines of the other kinds, a turned label with an outline, a group, a compass moved in. */
const MORE = inPlan(`
    const arc = new Wall(600, 400, 800, 300, 12, 250); arc.setArcExtent(1.2); home.addWall(arc);
    const patterns = preferences.getPatternsCatalog().getPatterns();
    const patterned = new Wall(800, 300, 800, 50, 20, 250); patterned.setPattern(patterns[patterns.length - 1]); home.addWall(patterned);
    const room = new Room([[310, 10], [590, 10], [590, 390], [310, 390]]);
    room.setName('Casa ñ'); room.setAreaVisible(true); room.setFloorColor(0xDDEEFF); room.setNameAngle(0.3); home.addRoom(room);
    const dashed = new Polyline([[620, 60], [780, 60], [700, 180]]);
    dashed.setClosedPath(true); dashed.setThickness(4); dashed.setDashStyle(Polyline.DashStyle.DASH_DOT); dashed.setColor(0x3355AA); home.addPolyline(dashed);
    const curved = new Polyline([[620, 220], [680, 260], [720, 200], [780, 260]]);
    curved.setJoinStyle(Polyline.JoinStyle.CURVED); curved.setThickness(3); curved.setStartArrowStyle(Polyline.ArrowStyle.DISC); curved.setEndArrowStyle(Polyline.ArrowStyle.DELTA); home.addPolyline(curved);
    home.addDimensionLine(new DimensionLine(0, 400, 600, 400, 40));
    const slanted = new DimensionLine(620, 100, 760, 170, 10); slanted.setColor(0xCC0000); home.addDimensionLine(slanted);
    const label = new Label('Dos\\nlíneas', 700, 350); label.setStyle(new TextStyle(24, true, true)); label.setAngle(-0.4); label.setOutlineColor(0xFFFF00); home.addLabel(label);
    const pieces = []; for (const category of preferences.getFurnitureCatalog().getCategories()) pieces.push(...category.getFurniture());
    const named = (name, x, y) => { const made = new HomePieceOfFurniture(pieces.find((p) => p.getName() === name)); made.setX(x); made.setY(y); return made; };
    const table = named('Table', 400, 120), chair = named('Chair', 400, 190);
    table.setName('Mesa'); table.setNameVisible(true);
    const group = new HomeFurnitureGroup([table, chair], 'Comedor'); group.setNameVisible(true); home.addPieceOfFurniture(group);
    home.getCompass().setX(720); home.getCompass().setY(120); home.getCompass().setDiameter(60); home.getCompass().setNorthDirection(0.5);
    home.setSelectedItems([]);`);

// the wooden floor makes a picture three times larger: only `items` keeps it
const PLAIN_FLOOR = 'home.getRooms()[0].setFloorTexture(null); home.getRooms()[0].setFloorColor(0xC8A878); ';

async function openHome(page: Page): Promise<void> {
  // wide enough for the whole plan at this scale
  await page.setViewportSize({ width: 900, height: 680 });
  await openEditor(page);
  await page.evaluate(BUILD_HOME);
  await page.evaluate(MORE);
  await page.evaluate(LOAD_ALL);
  await page.evaluate(inPlan('view.setScale(0.55); view.scrollPane.scrollLeft = 0; view.scrollPane.scrollTop = 0;'));
}

/** The plan drawn after `script`, as its picture `name`. */
async function expectPlan(page: Page, name: string, script = ''): Promise<void> {
  await page.evaluate(inPlan(script));
  await page.evaluate(LOAD_ALL);
  await page.evaluate(inPlan('view.repaint();'));
  await nextFrames(page);
  const data = await page.evaluate<string>(inPlan("return view.canvas.toDataURL('image/png').slice('data:image/png;base64,'.length);"));
  await expectPng(page, Buffer.from(data, 'base64'), PIXELS_DIR, name, 'RENDER_UPDATE_PLAN_PIXELS');
}

test('the plan draws every kind of object, its selection and its handles, as at the base', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openHome(page);
  await expectPlan(page, 'items');
  await expectPlan(page, 'all-selected', PLAIN_FLOOR + 'home.setSelectedItems([...home.getSelectableViewableItems()]);');
  // the handles are drawn for one selected object only
  await expectPlan(page, 'wall-selected', 'view.setResizeIndicatorVisible(true); home.setSelectedItems([home.getWalls()[5]]);');
  await expectPlan(page, 'room-selected', 'home.setSelectedItems([home.getRooms()[1]]);');
  await expectPlan(page, 'piece-selected', "home.setSelectedItems([home.getFurniture().find((p) => p.getName() === 'Sofa')]);");
  await expectPlan(page, 'polyline-selected', 'home.setSelectedItems([home.getPolylines()[2]]);');
  await expectPlan(page, 'dimension-selected', 'home.setSelectedItems([home.getDimensionLines()[2]]);');
  await expectPlan(page, 'label-selected', 'home.setSelectedItems([home.getLabels()[1]]);');
  await expectPlan(page, 'compass-selected', 'home.setSelectedItems([home.getCompass()]);');
  await expectPlan(page, 'camera-selected', 'home.getObserverCamera().setX(200); home.getObserverCamera().setY(260); home.setCamera(home.getObserverCamera()); home.setSelectedItems([home.getObserverCamera()]);');
  await guards.expectClean();
});

test('the plan draws its guides, another level, another scale and its preferences, as at the base', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openHome(page);
  await expectPlan(page, 'wall-guide', PLAIN_FLOOR + 'view.setAlignmentFeedback(Wall, null, 300, 200, true); view.setAngleFeedback(300, 200, 500, 200, 450, 80);');
  await expectPlan(page, 'room-guide', 'view.deleteFeedback(); view.setAlignmentFeedback(Room, null, 290, 390, true); view.setRectangleFeedback(120, 120, 500, 330);');
  await expectPlan(page, 'dimension-guide', 'view.deleteFeedback(); view.setAlignmentFeedback(DimensionLine, null, 600, 400, true); view.setDimensionLinesFeedback([new DimensionLine(50, 250, 250, 250, 20)]);');
  await expectPlan(page, 'zoomed', 'view.deleteFeedback(); view.setScale(1.7);');
  await expectPlan(page, 'top-view', 'view.setScale(0.55); preferences.setFurnitureViewedFromTop(false); preferences.setGridVisible(false); preferences.setFloorColoredOrTextured(false);');
  await expectPlan(page, 'other-level', "const ground = new Level('Ground', 0, 12, 250), up = new Level('Up', 262, 12, 250); home.addLevel(ground); home.addLevel(up); for (const item of [...home.getWalls(), ...home.getRooms(), ...home.getFurniture(), ...home.getPolylines(), ...home.getDimensionLines(), ...home.getLabels()]) item.setLevel(ground); home.setSelectedLevel(up); home.setAllLevelsSelection(false); home.addWall(new Wall(100, 100, 500, 100, 10, 250));");
  await guards.expectClean();
});
