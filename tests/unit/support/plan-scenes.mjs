// The scenes of the plan view's drawings (page-code wave, plan 7, step 2): each `{ name, options?, run(plan) }` changes a plan made by plan-page.mjs, which is then drawn. PlanComponent.test.mjs
// compares the calls of each drawing with those of the base's class (tests/unit/fixtures/page/plan-component/base-output.txt.gz). The fixture was printed by this module on the JavaScript of the base:
//   git show 1abab14a:sh3djs/src/PlanComponent.js > <file>; node tests/unit/support/plan-scenes.mjs <file> | gzip -9n > tests/unit/fixtures/page/plan-component/base-output.txt.gz
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { callLines, drawing, installBaseDom, installIcons, planOf, planPage } from './plan-page.mjs';
import { setBrowser, TRACES } from './plan-traces.mjs';

/** A home with one object of each kind and of each aspect the plan draws; `items` names them. */
export function furnish(page) {
  const { Home, Wall, Room, Polyline, DimensionLine, Label, TextStyle, HomePieceOfFurniture, HomeDoorOrWindow, HomeLight, HomeFurnitureGroup, CatalogPieceOfFurniture, CatalogDoorOrWindow, CatalogLight,
    LightSource, Sash, URLContent, HomeTexture, CatalogTexture } = page;
  const home = new Home();
  const icon = new URLContent('test://icon.png');
  const model = new URLContent('test://model.obj');
  const planIcon = (piece, name = 'top') => { piece.setPlanIcon(new URLContent(`test://${name}.png`)); return piece; };
  const at = (piece, x, y, angle = 0) => { piece.setX(x); piece.setY(y); piece.setAngle(angle); return piece; };
  const wall = (...args) => { const made = new Wall(...args); home.addWall(made); return made; };
  const items = { icon, model, planIcon, at };
  items.outer = [wall(0, 0, 600, 0, 10, 250), wall(600, 0, 600, 400, 10, 250), wall(600, 400, 0, 400, 10, 250), wall(0, 400, 0, 0, 10, 250)];
  items.outer.forEach((one, index) => { const next = items.outer[(index + 1) % 4]; one.setWallAtEnd(next); next.setWallAtStart(one); });
  items.inner = wall(300, 0, 300, 400, 7.5, 250);
  items.arc = wall(600, 400, 800, 300, 12, 250);
  items.arc.setArcExtent(1.2);
  items.patterned = wall(800, 300, 800, 50, 20, 250);
  items.patterned.setPattern(page.testPatterns.getPattern('crossHatch'));
  items.room = new Room([[10, 10], [290, 10], [290, 390], [10, 390]]);
  items.room.setFloorTexture(new HomeTexture(new CatalogTexture('Floor', new URLContent('test://floor.png'), 40, 20)));
  items.kitchen = new Room([[310, 10], [590, 10], [590, 390], [310, 390]]);
  items.kitchen.setName('Casa ñ');
  items.kitchen.setNameAngle(0.3);
  items.kitchen.setAreaVisible(true);
  items.kitchen.setAreaAngle(0.1);
  items.kitchen.setFloorColor(0xDDEEFF);
  [items.room, items.kitchen].forEach((room) => home.addRoom(room));
  const catalogDoor = (name, sashes) => new CatalogDoorOrWindow(name, icon, model, 90, 20, 200, 0, true, 0.5, 0.25, sashes, null, null, false, null, null, 0.5, true);
  const catalogPiece = (name, width, depth, height) => new CatalogPieceOfFurniture(name, icon, model, width, depth, height, 0, true, null, null, null, 0, null, null, 0, 0, 1, false);
  const catalogLamp = new CatalogLight(null, 'Lamp', null, null, null, null, null, icon, null, model, 30, 30, 40, 180, 0, true, page.pageArray([new LightSource(0.5, 0.5, 0.5, 0xFFFFFF)]), null, null, false, null,
    null, true, true, true, true, null, null, null);
  items.door = at(planIcon(new HomeDoorOrWindow(catalogDoor('Door', [new Sash(0.05, 0.5, 0.9, 0, -Math.PI / 2)])), 'door'), 300, 200, Math.PI / 2);
  items.window = at(planIcon(new HomeDoorOrWindow(catalogDoor('Window', [new Sash(0, 0.5, 0.5, 0, 1), new Sash(1, 0.5, 0.5, Math.PI, 2)])), 'window'), 150, 0);
  items.sofa = at(planIcon(new HomePieceOfFurniture(catalogPiece('Sofa', 180, 90, 80)), 'sofa'), 450, 300, 0.5);
  items.sofa.setNameVisible(true);
  items.sofa.setNameAngle(0.2);
  items.light = at(planIcon(new HomeLight(catalogLamp), 'lamp'), 100, 100);
  const table = at(planIcon(new HomePieceOfFurniture(catalogPiece('Table', 100, 60, 75)), 'table'), 400, 120);
  const chair = at(planIcon(new HomePieceOfFurniture(catalogPiece('Chair', 45, 45, 90)), 'chair'), 400, 190);
  items.group = new HomeFurnitureGroup(page.pageArray([table, chair]), table, 'Comedor');
  items.group.setNameVisible(true);
  items.hidden = at(planIcon(new HomePieceOfFurniture(table), 'table'), 50, 50);
  items.hidden.setVisible(false);
  [items.door, items.window, items.sofa, items.light, items.group, items.hidden].forEach((piece) => home.addPieceOfFurniture(piece));
  items.line = new Polyline([[320, 60], [560, 60], [560, 150]]);
  items.line.setThickness(8);
  items.line.setColor(0xFF0000);
  items.line.setStartArrowStyle(Polyline.ArrowStyle.OPEN);
  items.dashed = new Polyline([[620, 60], [780, 60], [700, 180]]);
  items.dashed.setClosedPath(true);
  items.dashed.setThickness(4);
  items.dashed.setDashStyle(Polyline.DashStyle.DASH_DOT);
  items.curved = new Polyline([[620, 220], [680, 260], [720, 200], [780, 260]]);
  items.curved.setJoinStyle(Polyline.JoinStyle.CURVED);
  items.curved.setCapStyle(Polyline.CapStyle.ROUND);
  items.curved.setStartArrowStyle(Polyline.ArrowStyle.DISC);
  items.curved.setEndArrowStyle(Polyline.ArrowStyle.DELTA);
  [items.line, items.dashed, items.curved].forEach((line) => home.addPolyline(line));
  items.dimension = new DimensionLine(0, 400, 600, 400, 40);
  items.slanted = new DimensionLine(620, 100, 760, 170, -10);
  items.slanted.setColor(0xCC0000);
  items.vertical = new DimensionLine(500, 250, 0, 500, 250, 200, 20);
  [items.dimension, items.slanted, items.vertical].forEach((line) => home.addDimensionLine(line));
  items.label = new Label('Dos\nlíneas', 700, 350);
  items.label.setStyle(new TextStyle(24, true, true));
  items.label.setAngle(-0.4);
  items.label.setOutlineColor(0xFFFF00);
  items.plain = new Label('Salon', 150, 200);
  [items.label, items.plain].forEach((label) => home.addLabel(label));
  home.getCompass().setX(720);
  home.getCompass().setY(120);
  home.getCompass().setDiameter(60);
  home.getCompass().setNorthDirection(0.5);
  home.setSelectedItems([]);
  return { home, items };
}

const select = (...names) => ({ home, items }) => home.setSelectedItems(names.map((name) => items[name]));
const colored = ({ items }) => { items.room.setFloorTexture(null); items.room.setFloorColor(0xC8A878); };
const both = (...steps) => (plan) => steps.forEach((step) => step(plan));

export const SCENES = [
  { name: 'items', run: () => {} },
  { name: 'all selected', run: ({ home }) => home.setSelectedItems([...home.getSelectableViewableItems()]) },
  ...['patterned', 'arc', 'inner', 'room', 'kitchen', 'sofa', 'door', 'light', 'group', 'line', 'dashed', 'curved', 'dimension', 'slanted', 'vertical', 'label', 'plain'].map((name) => ({
    name: `${name} selected`, run: both(({ view }) => view.setResizeIndicatorVisible(true), select(name)),
  })),
  { name: 'compass selected', run: ({ home, view }) => { view.setResizeIndicatorVisible(true); home.setSelectedItems([home.getCompass()]); } },
  { name: 'observer camera selected', run: ({ home, view }) => {
    const camera = home.getObserverCamera();
    camera.setX(200); camera.setY(260); home.setCamera(camera); view.setResizeIndicatorVisible(true); home.setSelectedItems([camera]);
  } },
  { name: 'top camera', run: ({ home }) => home.setCamera(home.getTopCamera()) },
  { name: 'wall guide', run: both(colored, ({ view, page }) => { view.setAlignmentFeedback(page.Wall, null, 300, 200, true); view.setAngleFeedback(300, 200, 500, 200, 450, 80); }) },
  { name: 'wall guide of a wall', run: ({ view, page, items }) => view.setAlignmentFeedback(page.Wall, items.inner, 0, 400, false) },
  { name: 'room guide', run: ({ view, page }) => { view.setAlignmentFeedback(page.Room, null, 290, 390, true); view.setRectangleFeedback(120, 120, 500, 330); } },
  { name: 'polyline guide', run: ({ view, page }) => view.setAlignmentFeedback(page.Polyline, null, 560, 60, true) },
  { name: 'dimension guide', run: ({ view, page }) => {
    view.setAlignmentFeedback(page.DimensionLine, null, 600, 400, true);
    view.setDimensionLinesFeedback([new page.DimensionLine(50, 250, 250, 250, 20)]);
  } },
  { name: 'dragged items', run: ({ view, items, page }) => {
    const moved = [items.sofa.clone(), items.inner.clone(), items.kitchen.clone(), items.line.clone(), items.slanted.clone(), items.plain.clone(), items.group.clone()];
    view.setDraggedItemsFeedback(page.pageArray(moved));
  } },
  { name: 'zoomed', run: ({ view }) => view.setScale(1.7) },
  { name: 'furniture not from top', run: ({ preferences }) => { preferences.setFurnitureViewedFromTop(false); preferences.setGridVisible(false); preferences.setFloorColoredOrTextured(false); } },
  { name: 'another level', run: ({ home, page }) => {
    const ground = new page.Level('Ground', 0, 12, 250);
    const up = new page.Level('Up', 262, 12, 250);
    home.addLevel(ground);
    home.addLevel(up);
    for (const item of [...home.getWalls(), ...home.getRooms(), ...home.getFurniture(), ...home.getPolylines(), ...home.getDimensionLines(), ...home.getLabels()]) item.setLevel(ground);
    home.setSelectedLevel(up);
    home.setAllLevelsSelection(false);
    home.addWall(new page.Wall(100, 100, 500, 100, 10, 250));
  } },
  { name: 'inches', run: ({ preferences, page }) => preferences.setUnit(page.LengthUnit.INCH) },
  { name: 'background image', run: ({ home, page }) => home.setBackgroundImage(new page.BackgroundImage(new page.URLContent('test://plan.png'), 100, 0, 0, 50, 0, 2, 3)) },
  { name: 'a canvas without a pane', options: { element: 'canvas' }, run: () => {} },
  ...['PRINT', 'CLIPBOARD', 'EXPORT'].map((mode) => ({ name: `painted for ${mode}`, run: (plan) => {
    const { home, view, page, items, context } = plan;
    home.setSelectedItems([items.sofa, items.inner, items.room, items.kitchen, items.line, items.slanted, items.label, items.group, home.getCompass(), items.light]);
    drawing(plan);
    return linesOf(context, () => view.paintContent(new page.Graphics2D(view.canvas), null, 0.5, page.PlanComponent.PaintMode[mode]));
  } })),
  { name: 'texts at the left and at the right', run: ({ items, page, view, home }) => {
    const { TextStyle } = page;
    const { LEFT, RIGHT } = TextStyle.Alignment;
    items.kitchen.setNameStyle(new TextStyle(null, 20, true, false, LEFT));
    items.kitchen.setAreaStyle(new TextStyle('Verdana', 18, false, true, RIGHT));
    items.label.setStyle(new TextStyle(null, 24, false, false, LEFT));
    items.plain.setStyle(new TextStyle('Verdana', 24, false, false, RIGHT));
    items.plain.setPitch(0.5);
    items.label.setPitch(0.5);
    view.setResizeIndicatorVisible(true);
    home.setSelectedItems([items.plain]);
  } },
  ...['LEFT', 'CENTER', 'RIGHT'].map((alignment) => ({ name: `a label of the 3D view at the ${alignment}`, run: ({ items, page, view, home }) => {
    items.label.setStyle(new page.TextStyle(null, 24, false, false, page.TextStyle.Alignment[alignment]));
    items.label.setPitch(0.5);
    view.setResizeIndicatorVisible(true);
    home.setSelectedItems([items.label]);
  } })),
  ...[['pitch', (piece) => piece.setPitch(0.3)], ['roll', (piece) => piece.setRoll(0.3)]].map(([name, turn]) => ({ name: `a piece turned by its ${name}`, run: ({ items, view, home, page }) => {
    setWebGL(page, true);
    turn(items.sofa);
    view.setResizeIndicatorVisible(true);
    home.setSelectedItems([items.sofa]);
  } })),
  { name: 'mirrored pieces', run: ({ items, home }) => {
    for (const piece of [items.door, items.window, items.sofa]) piece.setModelMirrored(true);
    items.window.setIcon(null === items.icon ? null : items.icon);
    home.setSelectedItems([items.window]);
  } },
  { name: 'icons without a plan icon', run: ({ items, preferences }) => {
    preferences.setFurnitureViewedFromTop(false);
    items.sofa.setModelMirrored(true);
  } },
  { name: 'a cut out door', run: ({ items, page, home }) => {
    for (const [name, mirrored] of [['door', false], ['window', true]]) {
      items[name].setCutOutShape('M0,0 v1 h0.5 v-1 z');
      items[name].setModelMirrored(mirrored);
    }
    home.setSelectedItems([items.door, items.window]);
    void page;
  } },
  { name: 'a piece of a group selected', run: ({ items, home }) => home.setSelectedItems([items.group.getFurniture()[0], items.group.getFurniture()[1]]) },
  { name: 'floors', run: ({ items, page, home }) => {
    const texture = (name, width, height, fitting) => new page.HomeTexture(new page.CatalogTexture(name, new page.URLContent(`test://${name}.png`), width, height), 0, 0, 0.4, 2, fitting, true);
    items.room.setFloorTexture(texture('fitted', 40, 20, true));
    items.kitchen.setFloorColor(null);
    items.kitchen.setFloorTexture(texture('unsized', -1, -1, false));
    const { Room } = page;
    const visible = [[true, false], [false, true], [false, false], [true, true]].map(([floor, ceiling], index) => {
      const room = new Room([[900 + index * 20, 0], [990, 0], [990, 90], [900, 90]]);
      room.setFloorVisible(floor);
      room.setCeilingVisible(ceiling);
      return room;
    });
    visible.forEach((room) => home.addRoom(room));
  } },
  ...[[0.2, 'arc'], [4, 'open arc'], [null, 'straight wall'], [-4, 'arc the other way']].map(([extent, name]) => ({ name: `a short selected ${name}`, run: ({ items, view, home }) => {
    items.arc.setXEnd(620);
    items.arc.setYEnd(390);
    items.arc.setArcExtent(extent);
    view.setResizeIndicatorVisible(true);
    home.setSelectedItems([items.arc]);
  } })),
  { name: 'levels at one elevation', run: (plan) => levels(plan, [['Ground', 0], ['Ground 2', 0], ['Up', 262], ['Up 2', 262]], 0) },
  { name: 'levels above', run: (plan) => levels(plan, [['Ground', 0], ['Ground 2', 0], ['Up', 262], ['Up 2', 262]], 3) },
  { name: 'levels hidden', run: (plan) => { levels(plan, [['Ground', 0], ['Up', 262]], 1).forEach((level) => level.setViewable(false)); } },
  { name: 'the last level has none above', run: (plan) => levels(plan, [['Ground', 0]], 0) },
  { name: 'levels without walls or rooms', run: (plan) => {
    levels(plan, [['Ground', 0], ['Up', 262]], 1);
    for (const wall of [...plan.home.getWalls()]) plan.home.deleteWall(wall);
    for (const room of [...plan.home.getRooms()]) plan.home.deleteRoom(room);
  } },
  { name: 'background of a level', run: (plan) => {
    const { page } = plan;
    const [ground, up] = levels(plan, [['Ground', 0], ['Up', 262]], 0);
    for (const level of [ground, up]) level.setBackgroundImage(new page.BackgroundImage(new page.URLContent('test://plan.png'), 100, 0, 0, 50, 0, 2, 3));
    drawing(plan);
    plan.view.revalidate();
  } },
  { name: 'background with walls being moved', run: (plan) => {
    const { home, page, view, controller, items } = plan;
    home.setBackgroundImage(new page.BackgroundImage(new page.URLContent('test://plan.png'), 100, 0, 0, 50, 0, 2, 3));
    drawing(plan);
    view.revalidate();
    home.setSelectedItems([items.inner, items.door]);
    controller.isBasePlanModificationState = () => true;
    controller.getMode = () => page.PlanController.Mode.SELECTION;
    controller.propertyChangeSupport.firePropertyChange('BASE_PLAN_MODIFICATION_STATE', false, true);
  } },
  { name: 'no background', run: ({ view }) => { view.setBackgroundPainted(false); view.setBackgroundPainted(false); view.setSelectedItemsOutlinePainted(false); view.setSelectedItemsOutlinePainted(false); } },
  // the four sides a guide can be aligned from, with the mouse and with a finger, and the point of the edited object itself
  ...['Wall', 'Room', 'DimensionLine', 'Polyline'].flatMap((kind) => [false, true].flatMap((touch) => [['the four sides', null], ['itself', { Wall: 'inner', Room: 'room', DimensionLine: 'dimension', Polyline: 'line' }[kind]]].map(([name, item]) => ({
    name: `${kind} guides of ${name}${touch ? ' with a finger' : ''}`,
    run: (plan) => {
      const { page, view, items } = plan;
      if (touch) { view.pointerType = page.View.PointerType.TOUCH; if (view.input) view.input.pointerType = page.View.PointerType.TOUCH; }
      const at = item === null ? [[295, 200], [295, 700], [-300, 200], [900, 385], [620, 100], [760, 170], [500, 170], [130, 900], [1200, 1200], [500, 250], [495, 150], [90, 105], [605, 105], [10, 10]]
        : [[300, 0], [300, 400], [10, 10], [290, 390], [0, 400], [600, 400], [320, 60], [300, 10]];
      return at.flatMap(([x, y]) => { view.setAlignmentFeedback(page[kind], item === null ? null : items[item], x, y, true); return drawing(plan).slice(-60); });
    },
  })))),
  { name: 'angles', run: (plan) => [[400, 300, 200, 300], [300, 300, 300, 100], [200, 100, 400, 100], [300, 200, 500, 200], [500, 200, 300, 200]].flatMap(([x1, y1, x2, y2]) => {
    plan.view.setAlignmentFeedback(plan.page.Wall, null, 300, 200, false);
    plan.view.setAngleFeedback(300, 200, x1, y1, x2, y2);
    return drawing(plan).slice(-25);
  }) },
  { name: 'a big camera', run: ({ home, view }) => {
    const camera = home.getObserverCamera();
    camera.setPlanScale(2);
    camera.setX(200); camera.setY(260); home.setCamera(camera); view.setResizeIndicatorVisible(true); home.setSelectedItems([camera]);
  } },
  { name: 'wall patterns of black, white and grey', run: (plan) => { const { page, view } = plan; page.patternPixels = [0, 0, 0, 255, 255, 255, 255, 255, 100, 50, 200, 255, 0, 1, 0, 255]; view.patternImagesCache = {}; drawing(plan); return linesOf(plan.context, () => { view.patternImagesCache = {}; view.repaint(); page.runTimers(); page.runFrames(); }); } },
  ...['door', 'sofa', 'pattern', 'floor', 'icon', 'plan'].flatMap((kind) => ['unreadable', 'unread'].map((how) => ({ name: `${kind} pictures ${how}`, run: (plan) => {
    const { page, home, view, items, preferences } = plan;
    page[how] = kind === 'pattern' ? /^(?!test:)/ : new RegExp(`^test://${kind}`);
    if (kind === 'icon') preferences.setFurnitureViewedFromTop(false);
    if (kind === 'plan') home.setBackgroundImage(new page.BackgroundImage(new page.URLContent('test://plan.png'), 100, 0, 0, 50, 0, 2, 3));
    Object.assign(view, { patternImagesCache: {}, floorTextureImagesCache: {}, furnitureIconsCache: {} });
    for (const name of ['door', 'sofa']) items[name].setPlanIcon(new page.URLContent(`test://${name}2.png`));
    drawing(plan);
  } }))),
  { name: 'a grid that is hidden over other levels', run: (plan) => { levels(plan, [['Ground', 0], ['Up', 262]], 1); plan.preferences.setGridVisible(false); } },
  { name: 'dimensions of each side', options: {}, run: (plan) => {
    const { page, home, view } = plan;
    view.setResizeIndicatorVisible(true);
    const { DimensionLine } = page;
    const made = [[0, 40], [Math.PI / 2, 40], [Math.PI, -40], [-Math.PI / 2, -40], [Math.PI / 2, 0], [-Math.PI / 2, 40], [4, 0]].flatMap(([pitch, offset]) => [
      [new DimensionLine(200, 200, 0, 200, 200, 150, offset), pitch], [new DimensionLine(200, 200, 0, 300, 260, 0, offset), null]]);
    return made.flatMap(([line, pitch]) => {
      if (pitch !== null) line.setPitch(pitch);
      home.addDimensionLine(line);
      home.setSelectedItems([line]);
      const lines = drawing(plan);
      home.deleteDimensionLine(line);
      return lines.slice(-220);
    });
  } },
  { name: 'guides of lines that share a point', run: (plan) => {
    const { page, view, home, items } = plan;
    const { DimensionLine, Wall, HomePieceOfFurniture } = page;
    void HomePieceOfFurniture;
    home.addDimensionLine(new DimensionLine(0, 400, 0, 600, 20));
    home.addDimensionLine(new DimensionLine(600, 700, 600, 400, 20));
    home.addDimensionLine(new DimensionLine(600, 400, 900, 700, 20));
    home.addWall(new Wall(300, 0, 300, -200, 0, 250));
    home.addWall(new Wall(500, 600, 300, 400, 0, 250));
    home.addWall(new Wall(300, 400, 700, 402, 0, 250));
    items.sofa.setAngle(0);
    return [['DimensionLine', items.dimension], ['Wall', items.inner], ['DimensionLine', null], ['Polyline', items.line]].flatMap(([kind, item]) => [[0, 400], [600, 400], [1, 500], [599, 401], [300, 0], [300, 400], [301, 500], [540, 345], [540, 1000], [1000, 345], [360, 255], [900, 700], [-50, -199]].flatMap(([x, y]) => {
      view.setAlignmentFeedback(page[kind], item, x, y, true);
      return drawing(plan).slice(-40);
    }));
  } },
  { name: 'guides over the levels', run: (plan) => {
    levels(plan, [['Ground', 0], ['Up', 262]], 1);
    return ['Wall', 'Room', 'DimensionLine'].flatMap((kind) => [[295, 200], [605, 395], [900, 385]].flatMap(([x, y]) => { plan.view.setAlignmentFeedback(plan.page[kind], null, x, y, true); return drawing(plan).slice(-40); }));
  } },
  { name: 'guides of a wall without thickness', run: (plan) => {
    const thin = new plan.page.Wall(900, 100, 1000, 100, 0, 250);
    plan.home.addWall(thin);
    return [[900, 100], [1000, 100], [901, 300], [950, 101]].flatMap(([x, y]) => { plan.view.setAlignmentFeedback(plan.page.Wall, thin, x, y, true); return drawing(plan).slice(-40); });
  } },
  { name: 'arcs seen from both sides', run: (plan) => {
    const { items, view, home } = plan;
    view.setResizeIndicatorVisible(true);
    return [[620, 390, 0.4], [580, 410, 0.4], [580, 390, -0.4], [590, 400, 5]].flatMap(([x, y, extent]) => { items.arc.setXEnd(x); items.arc.setYEnd(y); items.arc.setArcExtent(extent); home.setSelectedItems([items.arc]); return drawing(plan).slice(-90); });
  } },
  { name: 'a coloured label', run: ({ items }) => { items.plain.setColor(0x336699); } },
  { name: 'icons drawn from the models', run: (plan) => icons(plan, ({ state, lines, items, draw, page, preferences, view, home }) => {
    for (const piece of [items.sofa, items.light]) piece.setPlanIcon(null);
    items.sofa.setModelMirrored(true);
    const twin = items.sofa.clone();
    home.addPieceOfFurniture(twin);
    draw('first'); draw('again');
    state.loaded = false;
    state.node = () => { const node = new page.BranchGroup3D(); new page.Group3D().addChild(node); return node; };
    items.sofa.setColor(0xFF); draw('with textures being read');
    page.now += 6000; draw('after 5 seconds');
    state.loaded = true; draw('read');
    for (const size of [256, 512, 128]) { preferences.setFurnitureModelIconSize(size); draw(`size ${size}`); }
    items.sofa.setRoll(0.3); draw('rolled');
    items.sofa.setRoll(0); items.sofa.setPitch(0.4); draw('pitched');
    state.error = true; items.light.setColor(3); draw('a model that can not be read'); state.error = false;
    for (const mode of ['PRINT', 'CLIPBOARD']) {
      items.sofa.setColor(mode.length); home.setSelectedItems([items.sofa]);
      lines.push(...linesOf(plan.context, () => view.paintContent(new page.Graphics2D(view.canvas), null, 0.5, page.PlanComponent.PaintMode[mode])).filter((line) => line.includes('icon ')));
    }
    state.error = true; items.light.setColor(9);
    view.paintContent(new page.Graphics2D(view.canvas), null, 0.5, page.PlanComponent.PaintMode.PRINT);
    state.error = false;
    lines.push(`size ${view.getPieceOfFurnitureSizeInPlan(items.sofa).join(' ')}`);
    items.sofa.setRoll(0.2);
    lines.push(`size ${view.getPieceOfFurnitureSizeInPlan(items.sofa).join(' ')}`);
    items.sofa.setPitch(0);
    lines.push(`size ${view.getPieceOfFurnitureSizeInPlan(items.sofa).join(' ')}`);
  }) },
  { name: 'icons shared by the pieces that look the same', run: (plan) => icons(plan, ({ lines, items, draw, page, home }) => {
    const { HomeTexture, CatalogTexture, URLContent, HomeMaterial, Transformation } = page;
    for (const piece of [items.sofa, items.light]) piece.setPlanIcon(null);
    const twin = items.sofa.clone();
    home.addPieceOfFurniture(twin);
    const texture = (name) => new HomeTexture(new CatalogTexture(name, new URLContent(`test://${name}.png`), 1, 1));
    const both = (change) => { change(items.sofa); draw('one'); change(twin); draw('both'); };
    for (const change of [(piece) => piece.setColor(7), (piece) => piece.setTexture(texture('a')), (piece) => piece.setWidthInPlan(170), (piece) => piece.setDepthInPlan(70), (piece) => piece.setHeightInPlan(60),
      (piece) => piece.setTexture(null), (piece) => piece.setModelRotation(page.pageArray([[0, 0, 1], [0, 1, 0], [-1, 0, 0]].map((row) => page.pageArray(row)))), (piece) => piece.setModelCenteredAtOrigin(false),
      (piece) => piece.setBackFaceShown(true), (piece) => piece.setPitch(0.2), (piece) => piece.setPitch(0), (piece) => piece.setRoll(0.2), (piece) => piece.setModelMirrored(true), (piece) => piece.setShininess(0.5),
      (piece) => piece.setModelTransformations(page.pageArray([new Transformation('t', page.pageArray([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 1]].map((row) => page.pageArray(row))))])),
      (piece) => piece.setModelMaterials(page.pageArray([new HomeMaterial('m', 1, null, 0.5), null])), (piece) => piece.setModelMaterials(page.pageArray([new HomeMaterial('m', 1, null, 0.5)])),
      (piece) => piece.setPlanIcon(new URLContent('test://sofa.png')), (piece) => piece.setPlanIcon(null), (piece) => piece.setModel(new URLContent('test://other.obj'))]) {
      lines.push(String(change).slice(11, 40));
      both(change);
    }
    home.deletePieceOfFurniture(twin); draw('one left');
    home.addPieceOfFurniture(twin); home.deletePieceOfFurniture(items.sofa); draw('the other left');
  }) },
  ...TRACES,
];

/** Sets whether the browser draws in 3D, which the plan asks once and the base asked while it loaded. */
export function setWebGL(page, available) {
  page.webGL = available;
  // the base's field, and the holder of the converted class
  if (page.PlanComponent.shared === undefined) page.PlanComponent.webGLAvailable = null;
  else page.PlanComponent.shared.webGLAvailable = null;
  page.PlanComponent.WEBGL_AVAILABLE = available;
}

/** The lines of what `step` draws. */
function linesOf(context, step) {
  const from = context.calls.length;
  step();
  return callLines(context.calls.slice(from));
}

/** Runs `steps` on a plan whose icons come from the models, with the stand-ins of installIcons: the lines are their calls and the icons each drawing puts on the canvas. */
function icons(plan, steps) {
  const lines = [];
  setWebGL(plan.page, true);
  const state = installIcons(plan, lines);
  steps({ ...plan, state, lines, draw: (label) => {
    lines.push(`-- ${label}`);
    // a drawing asks for the icons; the ones still waited for are drawn after one round of the timers
    for (let round = 0; round < 3; round++) { plan.view.repaint(); for (const [handle, timer] of [...plan.page.timers]) if (timer.delay === 0 && plan.page.timers.delete(handle)) timer.callback(); plan.page.runFrames(); }
    const from = plan.context.calls.length;
    plan.view.repaint(); plan.page.runFrames();
    lines.push(...callLines(plan.context.calls.slice(from)).filter((line) => line.startsWith('drawImage')));
  } });
  state.restore();
  return lines;
}

/** Gives the home levels of these names and elevations, the objects of the scene spread over them, and selects the level of index `selected`. */
function levels({ home, page }, list, selected) {
  const made = list.map(([name, elevation]) => new page.Level(name, elevation, 12, 250));
  made.forEach((level) => home.addLevel(level));
  [...home.getWalls(), ...home.getRooms(), ...home.getFurniture(), ...home.getPolylines(), ...home.getDimensionLines(), ...home.getLabels()].forEach((item, index) => item.setLevel(made[index % made.length]));
  home.setSelectedLevel(made[selected]);
  home.setAllLevelsSelection(false);
  return made;
}

/** The lines of a scene: its name, then those its `run` returns or the calls of the drawing after it. */
export function sceneLines(page, { name, options = {}, run }) {
  page.document.body.childNodes.splice(0);
  for (const type of ['resize', 'mousemove', 'mouseup', 'pointermove', 'pointerup']) for (const listener of page.windowListeners(type)) page.removeEventListener(type, listener);
  page.timers.clear();
  page.frames.splice(0);
  page.resetReading();
  setWebGL(page, false);
  setBrowser(page, options);
  const { home, items } = furnish(page);
  const plan = { ...planOf(page, { home, ...options }), items };
  const lines = run(plan);
  return [`# ${name}`, ...(Array.isArray(lines) && typeof lines[0] === 'string' ? lines : drawing(plan))];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const page = planPage();
  installBaseDom(page);
  vm.runInContext(fs.readFileSync(process.argv[2], 'utf8'), page, { filename: process.argv[2] });
  process.stdout.write(`${SCENES.flatMap((scene) => sceneLines(page, scene)).join('\n')}\n`);
}
