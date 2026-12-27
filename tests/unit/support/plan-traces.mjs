// The behaviours of the plan view that are not one drawing (page-code wave, plan 7, step 2): what a change of the home or of the preferences makes it do, the answers of its methods, and the calls the
// mouse, the fingers, the wheel and the keys make to the controller. Each trace is a scene of plan-scenes.mjs whose `run` returns its lines, compared with the base's as the drawings are.

const round = (value) => (typeof value === 'number' ? String(Math.round(value * 1e4) / 1e4 + 0) : value === null || typeof value !== 'object' ? String(value) : Array.isArray(value) ? `[${value.map(round).join(',')}]` : `<${value.constructor.name}>`);

/** Records the calls of these methods of `target` in `lines`; `through` false replaces them. */
function record(target, names, lines, through = true) {
  for (const name of names) {
    const original = target[name];
    target[name] = (...args) => { lines.push(`${name}(${args.map(round).join(', ')})`); return through ? original.apply(target, args) : undefined; };
  }
}

/** The changes of `list` ([label, change] pairs), each with whether the plan measured itself again or only drew. */
function changes({ page, view }, list) {
  const lines = [];
  let done = [];
  const note = (name) => { const original = view[name]; view[name] = (...args) => { done.push(name); return original.apply(view, args); }; };
  note('revalidate');
  note('repaint');
  for (const [label, change] of list) {
    done = [];
    change();
    // a new measure draws too
    lines.push(`${label}: ${done.includes('revalidate') ? 'revalidate' : done.includes('repaint') ? 'repaint' : 'nothing'}`);
    page.runFrames();
  }
  return lines;
}

const CONTROLLER = ['pressMouse', 'moveMouse', 'releaseMouse', 'escape', 'zoom', 'setMode', 'setAlignmentActivated', 'setDuplicationActivated', 'setEditionActivated', 'toggleMagnetism', 'moveSelection',
  'deleteSelection'];
const NO_KEYS = { shiftKey: false, altKey: false, ctrlKey: false, metaKey: false };
const PLATFORMS = { linux: 'Linux x86_64', windows: 'Win32', mac: 'MacIntel' };

/** Runs `gestures(tools)` on a plan whose controller's calls are recorded; the controller itself is not run when `through` is false. */
function input(plan, gestures, { through = false, mode = 'SELECTION' } = {}) {
  const { page, view, controller } = plan;
  const lines = [];
  record(controller, CONTROLLER.filter((name) => name !== 'setMode'), lines, through);
  let current = page.PlanController.Mode[mode];
  let modifying = false;
  Object.assign(controller, {
    getMode: () => current,
    setMode: (given) => { lines.push(`setMode(${String(given)})`); current = given; },
    isModificationState: () => modifying,
  });
  const say = (line) => lines.push(`-- ${line}`);
  const canvas = view.canvas;
  const fire = (target, type, kind, init) => {
    const { shift = false, alt = false, ctrl = false, meta = false, ...rest } = init;
    const event = new page[`${kind}Event`](type, { ...NO_KEYS, shiftKey: shift, altKey: alt, ctrlKey: ctrl, metaKey: meta, button: 0, buttons: 0, timeStamp: page.now, target: canvas, ...rest });
    if (target === page) page.dispatchEvent(event); else target.dispatch(type, event);
    if (event.defaultPrevented) lines.push(`${type} prevented`);
    if (event.stopped) lines.push(`${type} stopped`);
    return event;
  };
  const touches = (points) => points.map(([clientX, clientY]) => ({ clientX, clientY }));
  gestures({
    ...plan, lines, say, canvas,
    mode: (name) => { current = page.PlanController.Mode[name]; },
    modifying: (value) => { modifying = value; },
    after: (ms) => { page.now += ms; page.runTimers(ms); },
    mouse: (type, x, y, init = {}) => fire(['mousedown', 'dblclick', 'contextmenu'].includes(type) ? canvas : page, type, 'Mouse', { clientX: x, clientY: y, ...init }),
    pointer: (type, x, y, init = {}) => fire(type === 'pointerdown' ? canvas : page, type, 'Pointer', { clientX: x, clientY: y, pointerType: 'touch', pointerId: 1, ...init }),
    touch: (type, targets, changed = targets, init = {}) => fire(canvas, type, 'Touch', { targetTouches: touches(targets), changedTouches: touches(changed), ...init }),
    wheel: (init) => fire(canvas, 'mousewheel', 'Wheel', { clientX: 220, clientY: 130, deltaX: 0, deltaY: 0, ...init }),
    key: (type, key, init = {}) => fire(plan.container, type, 'Keyboard', { key, code: key, keyCode: 0, ...init }),
    intervals: () => { for (const callback of [...page.intervals.values()]) callback(); lines.push(`intervals ${page.intervals.size}`); },
    overlay: () => {
      const disc = page.document.body.childNodes.find((node) => node.className === 'touch-overlay-timer');
      const content = disc.childNodes[0].childNodes.map((node) => node.className || node.src.replace(/.*\//, ''));
      lines.push(`disc ${disc.style.visibility} ${disc.style.left} ${disc.style.top} ${content.join(' ')}`);
    },
    scroll: () => lines.push(`scroll ${round(view.scrollPane?.scrollLeft ?? null)} ${round(view.scrollPane?.scrollTop ?? null)} scale ${round(view.getScale())}`),
  });
  return lines;
}

/** Sets the browser the page runs in; the scenes start in Linux and Chromium. */
export function setBrowser(page, { platform = 'linux', edge = false, explorer = false } = {}) {
  page.navigator.platform = PLATFORMS[platform];
  page.navigator.userAgent = page.navigator.userAgent.replace(/ Edge\/18$/, '') + (edge ? ' Edge/18' : '');
  page.document.documentMode = explorer ? 11 : undefined;
}

const mouseGestures = ({ mouse, say, intervals, after, view }) => {
  say('a click');
  mouse('mousedown', 120, 130); mouse('mousemove', 120, 130); mouse('mouseup', 120, 130);
  say('a drag with each key');
  for (const init of [{ shift: true }, { alt: true }, { ctrl: true }, { meta: true }, { shift: true, alt: true }]) {
    mouse('mousedown', 120, 130, init); mouse('mousemove', 140, 150, { buttons: 1, ...init }); mouse('mouseup', 140, 150, init);
  }
  say('a double click');
  mouse('dblclick', 120, 130);
  mouse('mouseup', 120, 130);
  say('another button');
  mouse('mousedown', 120, 130, { button: 2 }); mouse('mouseup', 120, 130, { button: 2 });
  say('a move without a button, in and out of the plan');
  mouse('mousemove', 200, 210); mouse('mousemove', 5, 5); mouse('mousemove', 200, 210, { buttons: 1 });
  say('a drag out of the plan scrolls until it is back');
  mouse('mousedown', 120, 130); mouse('mousemove', 5, 130, { buttons: 1 }); mouse('mousemove', 4, 130, { buttons: 1 }); intervals(); mouse('mousemove', 130, 130, { buttons: 1 }); intervals();
  mouse('mousemove', 5, 130, { buttons: 1 }); mouse('mouseup', 5, 130); intervals();
  say('a drag out of the plan ended by the loss of the focus');
  mouse('mousedown', 120, 130); mouse('mousemove', 5, 130, { buttons: 1 }); view.container.dispatch('focusout', {}); intervals();
  say('the context menu');
  mouse('mousedown', 120, 130); mouse('contextmenu', 120, 130); mouse('mousemove', 160, 170); mouse('mousedown', 160, 170); mouse('mouseup', 160, 170);
  mouse('contextmenu', 125, 135); mouse('mouseup', 1, 1);
  after(0);
};

const touchGestures = ({ touch, mouse, say, intervals, after, overlay, mode, modifying, view, scroll, lines, page }) => {
  const kind = () => lines.push(`pointer ${String(view.input === undefined ? view.pointerType : view.input.getPointerType())}`);
  void page;
  say('a tap, then a second one');
  touch('touchstart', [[120, 130]]); after(50); touch('touchend', [], [[120, 130]]); after(100); touch('touchstart', [[121, 131]]); touch('touchend', [], [[121, 131]]); kind();
  say('the mouse events a browser makes after a tap');
  mouse('mousedown', 120, 130); mouse('mousemove', 125, 130); mouse('mouseup', 120, 130);
  say('two taps apart, in place and in time');
  after(2000); touch('touchstart', [[120, 130]]); touch('touchend', [], [[120, 130]]); after(20); touch('touchstart', [[220, 230]]); touch('touchend', [], [[220, 230]]); after(2000);
  touch('touchstart', [[220, 230]]); touch('touchend', [], [[220, 230]]);
  say('a long touch in each mode');
  for (const name of ['SELECTION', 'POLYLINE_CREATION', 'WALL_CREATION', 'PANNING']) {
    mode(name); after(3000); touch('touchstart', [[120, 130]]); after(500); overlay(); after(1000); touch('touchend', [], [[120, 130]]); overlay();
  }
  modifying(true); mode('POLYLINE_CREATION'); after(3000); touch('touchstart', [[120, 130]]); after(500); overlay(); after(3000); touch('touchend', [], [[120, 130]]); modifying(false);
  say('a finger that shakes, then moves');
  mode('WALL_CREATION'); after(3000); touch('touchstart', [[120, 130]]); touch('touchmove', [[121, 131]]); touch('touchmove', [[130, 140]]); touch('touchmove', [[131, 140]]); touch('touchmove', [[133, 140]]);
  after(700); overlay(); after(3000); touch('touchend', [], [[133, 140]]);
  touch('touchstart', [[120, 130]]); touch('touchmove', [[150, 140]]); touch('touchend', [], [[150, 140]]);
  touch('touchstart', [[120, 130]]); touch('touchmove', [[150, 140]]); touch('touchend', [], [[170, 160]]);
  say('a drag out of the plan');
  mode('SELECTION'); touch('touchstart', [[120, 130]]); touch('touchmove', [[5, 130]]); intervals(); touch('touchmove', [[130, 140]]); intervals();
  touch('touchmove', [[5, 130]]); touch('touchend', [], [[5, 130]]); intervals();
  mode('PANNING'); touch('touchstart', [[120, 130]]); touch('touchmove', [[5, 130]]); intervals(); touch('touchend', [], [[5, 130]]);
  mode('SELECTION'); touch('touchstart', [[120, 130]]); touch('touchmove', [[5, 130]]); view.container.dispatch('focusout', {}); intervals();
  say('a pinch, then one finger pans');
  touch('touchstart', [[120, 130]]); touch('touchstart', [[120, 130], [220, 130]]); touch('touchmove', [[110, 130], [230, 130]]); scroll(); touch('touchend', [[230, 130]], [[110, 130]]);
  touch('touchmove', [[260, 160]]); touch('touchend', [], [[260, 160]]);
  mode('WALL_CREATION'); touch('touchstart', [[120, 130]]); touch('touchstart', [[120, 130], [220, 130]]); touch('touchend', [[230, 130]], [[110, 130]]); touch('touchend', [], [[230, 130]]); mode('SELECTION');
  say('three fingers, then two');
  touch('touchstart', [[120, 130]]); touch('touchstart', [[120, 130], [220, 130]]); touch('touchstart', [[120, 130], [220, 130], [220, 230]]); touch('touchmove', [[120, 130], [240, 130], [220, 230]]);
  touch('touchend', [[120, 130], [240, 130]], [[220, 230]]); touch('touchmove', [[120, 130], [250, 130]]); touch('touchend', [], [[120, 130], [250, 130]]);
  say('the loss of the focus while drawing with a finger');
  for (const name of ['WALL_CREATION', 'ROOM_CREATION', 'POLYLINE_CREATION', 'DIMENSION_LINE_CREATION', 'LABEL_CREATION']) {
    mode(name); after(3000); touch('touchstart', [[120, 130]]); touch('touchend', [], [[120, 130]]); modifying(true); view.container.dispatch('focusout', {}); modifying(false);
  }
  touch('touchstart', [[20, 130]]); touch('touchend', [], [[20, 130]]); modifying(true); view.container.dispatch('focusout', {});
  say('events with nothing begun');
  touch('touchmove', [[120, 130]]); touch('touchend', [], [[120, 130]]);
};

const pointerGestures = ({ pointer, mouse, say, after }) => {
  say('the mouse');
  pointer('pointerdown', 120, 130, { pointerType: 'mouse' }); mouse('mousedown', 120, 130); pointer('pointermove', 140, 150, { pointerType: 'mouse', buttons: 1 }); pointer('pointerup', 140, 150, { pointerType: 'mouse' });
  say('one finger');
  pointer('pointerdown', 120, 130); pointer('pointermove', 150, 160); pointer('pointerup', 150, 160);
  say('two fingers');
  after(3000);
  pointer('pointerdown', 120, 130); pointer('pointerdown', 220, 130, { pointerId: 2 }); pointer('pointermove', 240, 130, { pointerId: 2 }); pointer('pointerup', 240, 130, { pointerId: 2 }); pointer('pointerup', 120, 130);
};

const wheelGestures = ({ wheel, say, scroll }) => {
  say('the wheel');
  for (const init of [{ deltaY: 100 }, { deltaY: -40 }, { deltaY: 60, shift: true }, { deltaY: 40, ctrl: true }, { deltaY: -40, ctrl: true }, { deltaY: 40, meta: true }]) { wheel(init); scroll(); }
};

/** Presses every key the plan listens to, with each set of modifiers, and lets it go. */
const keyGestures = ({ key, say, home, items }) => {
  home.setSelectedItems([items.sofa]);
  const keys = [['Delete', 46], ['Backspace', 8], ['Escape', 27], ['ArrowLeft', 37], ['ArrowUp', 38], ['ArrowRight', 39], ['ArrowDown', 40], ['Enter', 13], ['Shift', 16], ['Alt', 18], ['Control', 17], ['Meta', 91], ['a', 65]];
  for (const init of [{}, { shift: true }, { alt: true }, { ctrl: true }, { meta: true }, { shift: true, alt: true }, { shift: true, ctrl: true }, { shift: true, meta: true }]) {
    say(JSON.stringify(init));
    for (const [name, keyCode] of keys) for (const type of ['keydown', 'keyup']) key(type, name, { keyCode, ...init });
  }
};

const onEach = (name, gestures, options) => Object.keys(PLATFORMS).map((platform) => ({ name: `${name} on ${platform}`, options: { platform }, run: (plan) => input(plan, gestures, options) }));

export const TRACES = [
  { name: 'changes of the furniture', run: (plan) => {
    const { items: { sofa, door, group, light }, page, home } = plan;
    const lines = changes(plan, [['x', () => sofa.setX(1)], ['y', () => sofa.setY(1)], ['angle', () => sofa.setAngle(1)], ['width', () => sofa.setWidth(100)], ['depth', () => sofa.setDepth(100)], ['height', () => sofa.setHeight(90)],
      ['elevation', () => sofa.setElevation(5)], ['name', () => sofa.setName('S')], ['name visible', () => sofa.setNameVisible(false)], ['colour', () => sofa.setColor(1)], ['icon', () => sofa.setIcon(new page.URLContent('test://i2.png'))],
      ['plan icon', () => sofa.setPlanIcon(new page.URLContent('test://p2.png'))], ['shininess', () => sofa.setShininess(0.5)], ['model', () => sofa.setModel(new page.URLContent('test://m2.obj'))],
      ['visible', () => sofa.setVisible(false)], ['mirrored', () => door.setModelMirrored(true)], ['pitch', () => sofa.setPitch(0.1)], ['width in plan, turned', () => sofa.setWidthInPlan(12)], ['height in plan, turned', () => sofa.setHeightInPlan(12)],
      ['no pitch', () => sofa.setPitch(0)], ['roll', () => sofa.setRoll(0.1)], ['mirrored, rolled', () => sofa.setModelMirrored(true)], ['width in plan', () => light.setWidthInPlan(12)], ['height in plan', () => light.setHeightInPlan(12)],
      ['depth in plan', () => light.setDepthInPlan(12)], ['both sides', () => door.setWallCutOutOnBothSides(true)], ['cut out', () => door.setCutOutShape('M0,0 v1 h1 v-1 z')], ['wall thickness', () => door.setWallThickness(0.4)],
      ['price', () => sofa.setDescription('d')], ['group angle', () => group.setAngle(0.5)], ['group pitch', () => group.setModelMirrored(true)], ['a piece of the group', () => group.getFurniture()[0].setX(3)],
      ['group deleted', () => home.deletePieceOfFurniture(group)], ['a piece of the deleted group', () => group.getFurniture()[0].setX(4)], ['group added', () => home.addPieceOfFurniture(group)], ['its piece', () => group.getFurniture()[0].setX(5)],
      ['sofa deleted', () => home.deletePieceOfFurniture(sofa)], ['the deleted sofa', () => sofa.setX(9)]]);
    return lines;
  } },
  { name: 'changes of the furniture seen without its models', run: (plan) => {
    const { items: { sofa }, preferences, page } = plan;
    preferences.setFurnitureViewedFromTop(false);
    return changes(plan, [['colour', () => sofa.setColor(1)], ['model', () => sofa.setModel(new page.URLContent('test://m2.obj'))], ['pitch', () => sofa.setPitch(0.1)], ['height in plan', () => sofa.setHeightInPlan(12)],
      ['width in plan', () => sofa.setWidthInPlan(12)], ['mirrored', () => sofa.setModelMirrored(true)]]);
  } },
  { name: 'a piece turned while it is modified', run: (plan) => {
    const { items: { sofa, light, group }, controller } = plan;
    let modifying = true;
    controller.isModificationState = () => modifying;
    return changes(plan, [['pitch', () => sofa.setPitch(0.1)], ['again', () => sofa.setPitch(0.2)], ['another', () => light.setPitch(0.2)], ['a group', () => group.setModelMirrored(true)],
      ['the end', () => { modifying = false; controller.propertyChangeSupport.firePropertyChange('MODIFICATION_STATE', true, false); }], ['the end again', () => controller.propertyChangeSupport.firePropertyChange('MODIFICATION_STATE', true, false)]]);
  } },
  { name: 'a group with a turned piece resized', run: (plan) => {
    const { items: { group } } = plan;
    group.getFurniture()[1].setPitch(0.2);
    return changes(plan, [['width in plan', () => group.setWidthInPlan(90)], ['depth in plan', () => group.setDepthInPlan(90)], ['height in plan', () => group.setHeightInPlan(90)]]);
  } },
  { name: 'walls being moved', run: (plan) => {
    const { view, home, items, controller, page } = plan;
    const lines = [];
    let moving = true;
    let mode = page.PlanController.Mode.SELECTION;
    controller.isBasePlanModificationState = () => moving;
    controller.getMode = () => mode;
    const moved = (label) => { controller.propertyChangeSupport.firePropertyChange('BASE_PLAN_MODIFICATION_STATE', !moving, moving); lines.push(`${label}: ${view.wallsDoorsOrWindowsModification}`); };
    home.setSelectedItems([items.inner, items.sofa]); moved('a wall and a sofa');
    home.setSelectedItems([items.inner, items.door]); moved('a wall and a door');
    view.setDraggedItemsFeedback([items.sofa]); moved('a sofa dragged');
    view.setDraggedItemsFeedback([items.window]); moved('a window dragged');
    moving = false; moved('the end');
    moving = true; mode = page.PlanController.Mode.WALL_CREATION; view.setDraggedItemsFeedback([items.sofa]); moved('a wall drawn');
    return lines;
  } },
  { name: 'changes of the walls and the rooms', run: (plan) => {
    const { items: { inner, room }, page, home, preferences } = plan;
    const { Wall, Room, Level, HomeTexture, CatalogTexture, URLContent } = page;
    const added = new Wall(900, 0, 950, 0, 10, 250);
    const addedRoom = new Room([[900, 0], [950, 0], [950, 50]]);
    const level = new Level('L', 0, 12, 250);
    return changes(plan, [['x', () => inner.setXStart(301)], ['thickness', () => inner.setThickness(9)], ['arc', () => inner.setArcExtent(0.2)], ['pattern', () => inner.setPattern(page.testPatterns.getPattern('foreground'))],
      ['height', () => inner.setHeight(200)], ['height at end', () => inner.setHeightAtEnd(210)], ['side colour', () => inner.setLeftSideColor(3)], ['wall added', () => home.addWall(added)], ['its end', () => added.setYEnd(9)],
      ['wall deleted', () => home.deleteWall(added)], ['the deleted wall', () => added.setYEnd(19)], ['level', () => inner.setLevel(level)], ['all levels', () => { home.addLevel(level); home.setAllLevelsSelection(true); inner.setXStart(305); }],
      ['room name', () => room.setName('R')], ['points', () => room.setPoints(page.pageArray([[0, 0], [9, 0], [9, 9]]))], ['floor colour', () => room.setFloorColor(4)],
      ['floor texture', () => room.setFloorTexture(new HomeTexture(new CatalogTexture('F', new URLContent('test://f2.png'), 1, 1)))], ['floor hidden', () => room.setFloorVisible(false)], ['ceiling colour', () => room.setCeilingColor(4)],
      ['room added', () => home.addRoom(addedRoom)], ['its name', () => addedRoom.setName('x')], ['room deleted', () => home.deleteRoom(addedRoom)], ['the deleted room', () => addedRoom.setName('y')],
      ['no colours', () => { preferences.setFloorColoredOrTextured(false); }], ['floor colour unseen', () => room.setFloorColor(5)]]);
  } },
  { name: 'the levels a home has already', run: (plan) => {
    const { page } = plan;
    const home = new page.Home();
    const level = new page.Level('L', 0, 12, 250);
    home.addLevel(level);
    plan.view.addModelListeners(home, plan.preferences, null);
    return changes(plan, [['viewable', () => level.setViewable(false)], ['background', () => level.setBackgroundImage(null)], ['index', () => level.setElevation(4)], ['name', () => level.setName('n')]]);
  } },
  { name: 'changes of the lines, the labels and the rest', run: (plan) => {
    const { items: { line, dimension, label }, page, home, preferences } = plan;
    const { Polyline, DimensionLine, Label, Level, BackgroundImage, URLContent, TextStyle } = page;
    const polyline = new Polyline([[0, 0], [9, 9]]);
    const added = new DimensionLine(0, 0, 9, 9, 1);
    const text = new Label('t', 1, 1);
    const level = new Level('L', 0, 12, 250);
    const image = new BackgroundImage(new URLContent('test://plan.png'), 100, 0, 0, 50, 0, 2, 3);
    const camera = home.getObserverCamera();
    const compass = home.getCompass();
    return changes(plan, [['colour', () => line.setColor(1)], ['dash', () => line.setDashStyle(Polyline.DashStyle.DOT)], ['thickness', () => line.setThickness(3)], ['line added', () => home.addPolyline(polyline)],
      ['its thickness', () => polyline.setThickness(4)], ['line deleted', () => home.deletePolyline(polyline)], ['the deleted line', () => polyline.setThickness(5)], ['offset', () => dimension.setOffset(2)],
      ['mark', () => dimension.setEndMarkSize(3)], ['length style', () => dimension.setLengthStyle(new TextStyle(30))], ['dimension colour', () => dimension.setColor(2)], ['visible in 3D', () => dimension.setVisibleIn3D(true)],
      ['dimension added', () => home.addDimensionLine(added)], ['its offset', () => added.setOffset(4)], ['dimension deleted', () => home.deleteDimensionLine(added)], ['the deleted dimension', () => added.setOffset(5)],
      ['text', () => label.setText('n')], ['label added', () => home.addLabel(text)], ['its text', () => text.setText('u')], ['label deleted', () => home.deleteLabel(text)], ['the deleted label', () => text.setText('v')],
      ['level added', () => home.addLevel(level)], ['background', () => level.setBackgroundImage(image)], ['elevation', () => level.setElevation(10)], ['viewable', () => level.setViewable(false)], ['level name', () => level.setName('M')],
      ['level selected', () => home.setSelectedLevel(level)], ['level deleted', () => home.deleteLevel(level)], ['the deleted level', () => level.setElevation(20)], ['home background', () => home.setBackgroundImage(image)],
      ['camera', () => home.setCamera(camera)], ['camera x', () => camera.setX(5)], ['camera yaw', () => camera.setYaw(1)], ['camera field of view', () => camera.setFieldOfView(1)], ['camera time', () => camera.setTime(5)],
      ['compass x', () => compass.setX(5)], ['compass north', () => compass.setNorthDirection(1)], ['compass zone', () => compass.setTimeZone('Europe/Paris')], ['selection', () => home.setSelectedItems([line])],
      ['font', () => preferences.setDefaultFontName('Verdana')], ['unit', () => preferences.setUnit(page.LengthUnit.INCH)], ['wall pattern', () => preferences.setWallPattern(page.testPatterns.getPattern('foreground'))],
      ['grid', () => preferences.setGridVisible(false)], ['icon size', () => preferences.setFurnitureModelIconSize(256)], ['not from top', () => preferences.setFurnitureViewedFromTop(false)],
      ['from top', () => preferences.setFurnitureViewedFromTop(true)], ['currency', () => preferences.setCurrency('EUR')]]);
  } },
  { name: 'the answers of the view', run: (plan) => {
    const { view, items, page, home, container } = plan;
    const lines = [];
    const say = (label, value) => lines.push(`${label}: ${round(value)}`);
    const size = view.getPreferredSize();
    say('size', [size.width, size.height]);
    say('element', view.getHTMLElement() === container);
    for (const method of ['isEnabled', 'isBackgroundPainted', 'isSelectedItemsOutlinePainted', 'isFurnitureSizeInPlanSupported', 'getScale', 'getPixelLength', 'getPaintedItems']) say(method, method === 'getPaintedItems' ? view[method]().length : view[method]());
    for (const method of ['convertXPixelToModel', 'convertYPixelToModel', 'convertPixelToLength', 'convertXModelToPixel', 'convertYModelToPixel', 'convertXModelToScreen', 'convertYModelToScreen']) say(method, view[method](123));
    say('print scale', view.getPrintPreferredScale(1, 2));
    say('import', view.canImportDraggedItems(page.pageArray([]), 1, 2));
    say('size in plan', view.getPieceOfFurnitureSizeInPlan(items.sofa));
    items.sofa.setPitch(0.4);
    say('size in plan, turned', view.getPieceOfFurnitureSizeInPlan(items.sofa));
    say('svg', view.isFormatTypeSupported(0));
    say('transfer', view.createTransferData(99));
    for (const [name, call] of [['image', () => view.createTransferData(page.TransferableView.DataType.PLAN_IMAGE)], ['export', () => view.exportData(null, 0, null)], ['horizontal ruler', () => view.getHorizontalRuler()],
      ['vertical ruler', () => view.getVerticalRuler()]]) {
      try { say(name, call()); } catch (error) { lines.push(`${name}: throws`); void error; }
    }
    view.setToolTipEditedProperties(page.pageArray([]), page.pageArray([]), 1, 2);
    for (const item of [items.room, items.kitchen, items.sofa, items.label, items.plain, items.dimension, items.vertical, items.line, items.inner, home.getCompass(), items.group]) {
      const bounds = view.getItemBounds(null, item);
      say(item.constructor.name, [bounds.getX(), bounds.getY(), bounds.getWidth(), bounds.getHeight()]);
    }
    const { PaintMode, IndicatorType } = page.PlanComponent;
    for (const mode of [PaintMode.PAINT, PaintMode.PRINT]) lines.push(`colours ${view.getForegroundColor(mode)} ${view.getBackgroundColor(mode)}`);
    for (const [name, item] of [['sofa', items.sofa], ['wall', items.inner], ['camera', home.getObserverCamera()], ['label', items.label]]) {
      for (const type of ['ROTATE', 'RESIZE', 'ELEVATE', 'RESIZE_HEIGHT', 'CHANGE_POWER', 'MOVE_TEXT', 'ROTATE_TEXT', 'ROTATE_PITCH', 'ROTATE_ROLL', 'ARC_EXTENT']) lines.push(`${name} ${type}: ${view.getIndicator(item, IndicatorType[type]) !== null}`);
    }
    return lines;
  } },
  { name: 'the view moves', run: (plan) => {
    const { view, home, items, page } = plan;
    const lines = [];
    const note = (label) => lines.push(`${label}: ${round(view.scrollPane.scrollLeft)} ${round(view.scrollPane.scrollTop)}`);
    view.moveView(0, 0); note('still');
    view.moveView(10, 20); note('moved');
    for (const [x, y] of [[5000, 5000], [-5000, -5000], [100, 100]]) { view.makePointVisible(x, y); note(`point ${x} ${y}`); }
    home.setSelectedItems([]); view.makeSelectionVisible(); view.makeSelectionVisible(); page.runTimers(); note('no selection');
    items.sofa.setX(8000); items.sofa.setY(9000);
    home.setSelectedItems([items.sofa]); view.makeSelectionVisible(); page.runTimers(); note('far selection');
    view.makeSelectionVisible(); page.runTimers(); note('visible selection');
    home.setSelectedItems([home.getObserverCamera()]); view.makeSelectionVisible(); page.runTimers(); note('camera');
    view.setScale(1.1); note('scale'); view.setScale(1.1); note('same scale');
    // the plan grows to the left and to the top: what is seen stays
    for (const clientWidth of [100, 5000]) { page.measure(view.view, { clientWidth, clientHeight: 900 }); items.inner.setXStart(-3000 - clientWidth); items.inner.setYStart(-2000 - clientWidth); note(`grown ${clientWidth}`); }
    page.measure(view.scrollPane, { clientWidth: 300, clientHeight: 200 });
    page.dispatchEvent(new page.Event('resize'));
    lines.push(`canvas ${view.canvas.width} ${view.canvas.height} ${view.canvas.style.width} ${view.canvas.style.height}`);
    const from = page.frames.length;
    view.scrollPane.dispatch('scroll', {});
    lines.push(`scrolled draws ${page.frames.length > from || from > 0}`);
    return lines;
  } },
  { name: 'a canvas without a pane does not move', options: { element: 'canvas' }, run: ({ view, page }) => {
    view.moveView(10, 20); view.makePointVisible(9999, 9999); view.makeSelectionVisible(); view.setScale(0.7);
    page.measure(view.canvas, { clientWidth: 300, clientHeight: 200 });
    page.dispatchEvent(new page.Event('resize'));
    return [`canvas ${view.canvas.width} ${view.canvas.height}`, ...['convertXPixelToModel', 'convertYPixelToModel', 'convertXModelToPixel', 'convertYModelToPixel', 'convertXModelToScreen', 'convertYModelToScreen'].map((name) => `${name} ${round(view[name](50))}`)];
  } },
  ...['linux', 'mac'].map((platform) => ({ name: `the cursors on ${platform}`, options: { platform }, run: (plan) => input(plan, ({ page, view, touch, overlay, lines, after }) => {
    for (const finger of [false, true]) {
      if (finger) { touch('touchstart', [[120, 130]]); after(10); }
      for (const name of ['SELECTION', 'PANNING', 'DRAW', 'ROTATION', 'ELEVATION', 'HEIGHT', 'POWER', 'RESIZE', 'DUPLICATION', 'MOVE']) {
        view.setCursor(page.PlanView.CursorType[name]);
        lines.push(`${name} ${view.canvas.style.cursor}`);
        overlay();
      }
    }
    view.setCursor('help');
    lines.push(view.canvas.style.cursor);
  }) })),
  { name: 'the tool tip', run: (plan) => input(plan, ({ page, view, touch, lines }) => {
    const { tooltip } = view;
    page.measure(tooltip, { clientWidth: 80, clientHeight: 30, rect: { left: 0, top: 10, width: 80, height: 30 } });
    const tip = (label) => lines.push(`${label}: ${['visibility', 'width', 'marginLeft', 'marginTop', 'left', 'top', 'textAlign'].map((name) => `${name} ${tooltip.style[name]}`).join(', ')} ${JSON.stringify(tooltip.textContent)}`);
    view.setToolTipFeedback('Longitud: 3 m', 100, 100); tip('text');
    view.setToolTipFeedback('<html>Ancho: 1<br>Fondo: 2', 3000, -80); tip('html');
    view.deleteToolTipFeedback(); tip('none');
    touch('touchstart', [[120, 130]]);
    view.setToolTipFeedback('uno', 100, 100); tip('finger');
    view.setCursor(page.PlanView.CursorType.RESIZE); tip('covered by the disc');
    view.setToolTipFeedback('dos', 100, -80); tip('above');
    view.deleteFeedback(); tip('deleted');
  }) },
  ...onEach('the mouse', mouseGestures),
  { name: 'the mouse in Internet Explorer', options: { explorer: true }, run: (plan) => [`cursor ${plan.view.rotationCursor}`, ...input(plan, pointerGestures)] },
  { name: 'the fingers', run: (plan) => input(plan, touchGestures) },
  { name: 'the pointers of Edge', options: { edge: true }, run: (plan) => input(plan, pointerGestures) },
  ...onEach('the wheel', wheelGestures, { through: true }),
  { name: 'the wheel on a canvas without a pane', options: { element: 'canvas' }, run: (plan) => input(plan, wheelGestures, { through: true }) },
  ...onEach('the keys', keyGestures),
  { name: 'a plan without a controller', options: { controlled: false }, run: ({ container, view, items }) => {
    const listened = ['mousedown', 'touchstart', 'keydown', 'focusout'].map((type) => `${type} ${(view.canvas.listenersOf?.get(type) ?? []).length + (container.listenersOf?.get(type) ?? []).length}`);
    items.sofa.setPitch(0.3);
    view.setToolTipFeedback('a', 1, 1);
    return listened;
  } },
  ...[{}, { edge: true }, { element: 'canvas' }].map((options) => ({ name: `the end of a plan ${JSON.stringify(options)}`, options, run: ({ page, container, view, preferences }) => {
    const count = () => ['resize', 'mousemove', 'mouseup', 'pointermove', 'pointerup'].map((type) => `${type} ${page.windowListeners(type).length}`).join(' ');
    const children = () => `body ${page.document.body.childNodes.length} container ${container.childNodes.length} keys ${(container.listenersOf.get('keydown') ?? []).length} ${(container.listenersOf.get('keyup') ?? []).length}`;
    const lines = [count(), children()];
    view.dispose();
    lines.push(count(), children());
    preferences.setGridVisible(false);
    return lines;
  } })),
];
