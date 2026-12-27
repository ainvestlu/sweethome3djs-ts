// What the 3D view does, scene by scene (page-code wave, plan 7, step 3): its scene tree, what each change of the home, the camera and the preferences makes it do, and the calls the mouse, the
// fingers, the wheel, the keys and the navigation panel make to the controller. `node view3d-scenes.mjs <the base's HomeComponent3D.js>` writes the base's lines, the fixture
// tests/unit/fixtures/page/view-3d/base-output.txt.gz; HomeComponent3DBase.test.mjs compares the class's with them.
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { installBaseDom } from './plan-page.mjs';
import { furnish } from './plan-scenes.mjs';
import { setBrowser } from './plan-traces.mjs';
import { short, view3DOf, view3DPage } from './view3d-page.mjs';

/** The nodes of a tree with what the view gave them. */
function tree(node, depth = 0) {
  const pad = ' '.repeat(depth);
  const lines = [];
  const look = (appearance) => (appearance === null ? 'none' : [
    `diffuse ${short(appearance.getDiffuseColor())}`, `ambient ${short(appearance.getAmbientColor())}`, `texture ${appearance.getTextureImage()?.url ?? 'none'}`,
    `transform ${short(appearance.getTextureTransform())}`, `planes ${short(appearance.getTextureCoordinatesGeneration()?.planeS)} ${short(appearance.getTextureCoordinatesGeneration()?.planeT)}`,
    `visible ${appearance.isVisible()}`].join(' '));
  let text = `${pad}${node.constructor.name || 'node'} ${node.getName() ?? ''}`;
  if (node.getAppearance !== undefined) {
    const geometry = node.getGeometries()[0];
    const sum = (list) => short(list.reduce((total, one, index) => total + (typeof one === 'number' ? one : Array.from(one).reduce((a, b, k) => a + b * (k + 1), 0)) * (index % 7 + 1), 0));
    text += ` ${look(node.getAppearance())} vertices ${geometry.vertices.length} ${sum(geometry.vertices)} indices ${geometry.vertexIndices.length} ${sum(geometry.vertexIndices)}`
      + ` texture ${geometry.textureCoordinates.length} ${sum(geometry.textureCoordinates)}`;
  }
  if (node.getColor !== undefined) text += ` colour ${short(node.getColor())} ${node.getDirection === undefined ? '' : short(node.getDirection())}`;
  if (node.getTransform !== undefined) { const transform = node.getTransform.length === 0 ? null : new Float32Array(16); node.getTransform(transform); text += ` ${short(transform)}`; }
  if (node.getUserData() !== null && node.getUserData() !== undefined) text += ` of ${node.getUserData().constructor.name}`;
  lines.push(text.trimEnd());
  if (node.getGeometry !== undefined) lines.push(...tree(node.getGeometry(), depth + 1));
  if (node.getChildren !== undefined) for (const child of node.getChildren()) lines.push(...tree(child, depth + 1));
  return lines;
}

const CONTROLLER = ['pressMouse', 'moveMouse', 'releaseMouse', 'escape', 'moveCamera', 'moveCameraSideways', 'elevateCamera', 'rotateCameraYaw', 'rotateCameraPitch', 'setAlignmentActivated',
  'setDuplicationActivated', 'toggleMagnetism'];

/** The gestures of a scene; the controller's calls are lines, `editing` is what it answers of its state. */
function hands(scene) {
  const { page, canvas, controller, holder } = scene;
  let editing = false;
  for (const name of CONTROLLER) controller[name] = (...args) => { page.lines.push(`${name}(${args.map((arg) => (typeof arg === 'number' ? short(arg) : String(arg))).join(', ')})`); };
  controller.isEditingState = () => editing;
  const fire = (target, type, kind, { shift = false, alt = false, ctrl = false, meta = false, ...rest }) => {
    const event = new page[`${kind}Event`](type, { shiftKey: shift, altKey: alt, ctrlKey: ctrl, metaKey: meta, button: 0, buttons: 0, timeStamp: page.now, target, ...rest });
    if (target === page) page.dispatchEvent(event); else target.dispatch(type, event);
    page.lines.push(`${type}${event.defaultPrevented ? ' prevented' : ''}${event.stopped ? ' stopped' : ''}`);
  };
  const touches = (points) => points.map(([clientX, clientY]) => ({ clientX, clientY }));
  return {
    fire,
    say: (line) => page.lines.push(`-- ${line}`),
    editing: (value) => { editing = value; },
    after: (ms) => { page.now += ms; page.runTimers(ms); },
    focus: () => { page.document.activeElement = canvas; },
    mouse: (type, x, y, init = {}) => fire(['mousedown', 'dblclick', 'contextmenu'].includes(type) ? canvas : page, type, 'Mouse', { clientX: x, clientY: y, ...init }),
    pointer: (type, x, y, init = {}) => fire(type === 'pointerdown' ? canvas : page, type, 'Pointer', { clientX: x, clientY: y, pointerType: 'touch', pointerId: 1, ...init }),
    touch: (type, targets, changed = targets, init = {}) => fire(canvas, type, 'Touch', { targetTouches: touches(targets), changedTouches: touches(changed), ...init }),
    wheel: (init) => fire(canvas, 'mousewheel', 'Wheel', { clientX: 220, clientY: 130, deltaX: 0, deltaY: 0, ...init }),
    key: (type, keyCode, init = {}) => fire(canvas, type, 'Keyboard', { keyCode, ...init }),
    overlay: () => {
      const disc = page.document.body.childNodes.find((node) => node.className === 'touch-overlay-timer');
      page.lines.push(disc === undefined ? 'no disc' : `disc ${disc.style.visibility} ${disc.style.left} ${disc.style.top} ${disc.childNodes.map((part) => part.className).join(' ')} ${disc.childNodes[0].childNodes[0].className}`
        + ` ${disc.childNodes[0].style.color} ${disc.childNodes[1].style.animationDuration}`);
    },
    panel: () => page.document.body.childNodes[0],
    holder,
  };
}

/** Runs the changes ([label, change] pairs), each followed by the timers it set. */
function changes({ page }, list) {
  for (const [label, change] of list) {
    page.lines.push(`-- ${label}`);
    change();
    page.runTimers();
  }
}

const catalog = (page, name) => new page.HomeTexture(new page.CatalogTexture(name, new page.URLContent(`test://${name}.png`), 40, 20));

const drags = ({ mouse, touch, say, after, focus, editing, wheel, canvas, view, home, fire, overlay, page }) => {
  void view;
  say('a click without the focus');
  mouse('mousedown', 120, 130); mouse('mousemove', 120, 130); mouse('mousemove', 130, 130, { buttons: 1 }); mouse('mouseup', 130, 130);
  say('drags with each key');
  focus();
  for (const init of [{}, { shift: true }, { alt: true }, { ctrl: true }, { meta: true }, { shift: true, alt: true }]) {
    mouse('mousedown', 120, 130, init); mouse('mousemove', 120, 130, { buttons: 1, ...init }); mouse('mousemove', 140, 155, { buttons: 1, ...init }); mouse('mousemove', 140, 155, { buttons: 1, ...init });
    mouse('mouseup', 140, 155, init);
  }
  say('another button, a double click, the context menu');
  mouse('mousedown', 120, 130, { button: 2 }); mouse('mousemove', 125, 130, { buttons: 2 }); mouse('mouseup', 125, 130, { button: 2 });
  mouse('dblclick', 120, 130); mouse('mousemove', 125, 130); mouse('mouseup', 125, 130);
  mouse('mousedown', 120, 130); mouse('contextmenu', 120, 130); mouse('mousemove', 160, 130); mouse('mousedown', 160, 130); mouse('mouseup', 160, 130);
  mouse('mousedown', 120, 130); mouse('mousemove', 125, 130, { buttons: 1 }); mouse('mouseup', 125, 130, { button: 1 });
  say('while an object is edited, in and out of the view');
  editing(true);
  mouse('mousemove', 120, 130); mouse('mousemove', 5, 5); mouse('mousemove', 700, 500); mouse('mousemove', 130, 130, { buttons: 1 });
  mouse('mousedown', 120, 130); mouse('mousemove', 5, 5, { buttons: 1 }); mouse('mouseup', 5, 5); mouse('mouseup', 5, 5);
  wheel({ deltaY: 40 });
  editing(false);
  say('the wheel');
  wheel({ deltaY: 40 }); wheel({ deltaY: -40, shift: true }); fire(canvas, 'DOMMouseScroll', 'Mouse', { detail: 3 }); fire(canvas, 'DOMMouseScroll', 'Mouse', { detail: -3, shift: true });
  say('a tap, a second one, then the mouse events a browser makes');
  page.document.activeElement = null;
  touch('touchstart', [[120, 130]]); after(50); touch('touchend', [], [[120, 130]]); after(100); touch('touchstart', [[121, 131]]); touch('touchend', [], [[121, 131]]);
  mouse('mousedown', 120, 130); mouse('mousemove', 125, 130); mouse('mouseup', 120, 130);
  say('taps apart, in place and in time');
  after(2000); touch('touchstart', [[120, 130]]); touch('touchend', [], [[120, 130]]); touch('touchstart', [[220, 230]]); touch('touchend', [], [[220, 230]]); after(2000);
  touch('touchstart', [[220, 230]]); touch('touchend', [], [[222, 230]]); after(2000); touch('touchstart', [[220, 230]]); touch('touchend', [], [[240, 230]]);
  say('a finger turns the aerial view, then the visit, shaking first');
  for (const camera of [home.getTopCamera(), home.getObserverCamera()]) {
    home.setCamera(camera);
    after(2000); touch('touchstart', [[120, 130]]); touch('touchmove', [[121, 131]]); touch('touchmove', [[130, 145]]); touch('touchmove', [[131, 145]]); touch('touchmove', [[133, 145]]); touch('touchend', [], [[133, 145]]);
  }
  say('a finger while an object is edited');
  editing(true); touch('touchstart', [[120, 130]]); touch('touchmove', [[140, 130]]); touch('touchend', [], [[140, 130]]); editing(false);
  say('a pinch, a third finger, then one left');
  touch('touchstart', [[120, 130]]); touch('touchstart', [[120, 130], [220, 130]]); touch('touchmove', [[110, 130], [230, 130]]); touch('touchmove', [[115, 130], [225, 130]]);
  touch('touchstart', [[115, 130], [225, 130], [300, 300]]); touch('touchmove', [[115, 130], [225, 130], [310, 300]]); touch('touchend', [[115, 130], [235, 130]], [[310, 300]]);
  touch('touchmove', [[105, 130], [245, 130]]); editing(true); touch('touchmove', [[105, 130], [255, 140]]); editing(false); touch('touchend', [[245, 130]], [[105, 130]]); touch('touchmove', [[260, 160]]);
  touch('touchend', [], [[260, 160]]); touch('touchmove', [[260, 180]]); touch('touchend', [], [[260, 180]]);
  overlay();
};

const longTouches = ({ touch, say, after, overlay, preferences, page, view, editing }) => {
  const node = view.canvas3D.getScene().getChild(2).getChild(0);
  page.pickedNode = node;
  const taps = () => { after(3000); touch('touchstart', [[120, 130]]); after(250); overlay(); after(900); touch('touchend', [], [[120, 130]]); overlay(); };
  say('on an object while editing in 3D is off'); preferences.setEditingIn3DViewEnabled(false); taps();
  say('on an object'); preferences.setEditingIn3DViewEnabled(true); taps();
  say('stopped before the disc, and before its end');
  after(3000); touch('touchstart', [[120, 130]]); after(100); touch('touchend', [], [[120, 130]]); after(1000); overlay();
  after(3000); touch('touchstart', [[120, 130]]); after(250); touch('touchmove', [[150, 130]]); overlay(); after(1000); touch('touchend', [], [[150, 130]]);
  say('a second finger during a long touch');
  after(3000); touch('touchstart', [[120, 130]]); after(250); after(900); editing(true); touch('touchmove', [[140, 130]]); touch('touchstart', [[140, 130], [220, 130]]); touch('touchmove', [[140, 130], [240, 130]]);
  touch('touchend', [[140, 130]], [[240, 130]]); touch('touchmove', [[160, 130]]); touch('touchend', [], [[160, 130]]); editing(false);
  say('a second finger before the disc');
  after(3000); touch('touchstart', [[120, 130]]); after(100); touch('touchstart', [[120, 130], [220, 130]]); after(1000); touch('touchend', [], [[120, 130]]);
  page.pickedNode = null; say('on nothing'); taps();
};

export const KEYS = [16, 17, 18, 27, 33, 34, 35, 36, 37, 38, 39, 40, 65, 68, 83, 87, 91, 13];
const FLAGS = ['ctrl', 'alt', 'meta', 'shift'];
/** The modifiers and the key of a stroke, as the scenes write it. */
export const strokeOf = (type, keyCode, init) => [...FLAGS.filter((flag) => init[flag]), type, keyCode].join(' ');
/** Every key of KEYS pressed and released with every set of modifiers, as `call` tells it. */
export function eachStroke(call) {
  for (const keyCode of KEYS) for (let set = 0; set < 16; set++) for (const type of ['keydown', 'keyup']) call(type, keyCode, Object.fromEntries(FLAGS.map((flag, bit) => [flag, (set & (1 << bit)) !== 0])));
}

const pointers = ({ pointer, fire, canvas, say, after, page }) => {
  void page;
  say('two fingers of the pointer events'); fire(canvas, 'mousedown', 'Mouse', {});
  pointer('pointerdown', 120, 130); pointer('pointermove', 140, 130); pointer('pointerdown', 220, 130, { pointerId: 2 }); pointer('pointermove', 240, 130, { pointerId: 2 }); pointer('pointerup', 240, 130, { pointerId: 2 });
  pointer('pointermove', 150, 130); pointer('pointerup', 150, 130); after(0);
  say('its mouse'); canvas.focus();
  pointer('pointerdown', 120, 130, { pointerType: 'mouse' }); pointer('pointermove', 140, 130, { pointerType: 'mouse', buttons: 1 }); pointer('pointerup', 140, 130, { pointerType: 'mouse' });
};

const panel = ({ page, preferences, panel: find, fire, say, view, canvas, focus }, edge = false) => {
  const own = find();
  const at = () => page.lines.push(`panel ${own.style.position} ${own.style.visibility} ${own.style.left} ${own.style.top} z ${own.style.zIndex}`);
  const [press, release, leave] = edge ? ['pointerdown', 'pointerup', 'pointerleave'] : ['mousedown', 'mouseup', 'mouseleave'];
  at();
  const image = own.childNodes.find((node) => node.tagName === 'IMG');
  const map = own.childNodes.find((node) => node.tagName === 'MAP');
  const areas = map.childNodes.filter((node) => node.tagName === 'AREA');
  // a browser gives an attribute and its property the same value; the page's stand-ins do not
  const read = (element, attribute, property = attribute) => element.getAttribute(attribute) ?? element[property];
  page.lines.push(`image ${image.className} ${read(image, 'usemap', 'useMap')} map ${read(map, 'name')} ${read(map, 'id')}`);
  for (const area of areas) {
    page.lines.push(`area ${read(area, 'shape')} ${read(area, 'coords')} ${area.getAttribute('data-simulated-key')}`);
    fire(area, press, edge ? 'Pointer' : 'Mouse', {}); page.lines.push(`intervals ${page.intervals.size}`);
    for (const callback of [...page.intervals.values()]) callback();
    fire(area, release, edge ? 'Pointer' : 'Mouse', {}); page.lines.push(`intervals ${page.intervals.size}`);
  }
  say('with keys, left by the pointer, by a finger');
  fire(areas[0], press, edge ? 'Pointer' : 'Mouse', { shift: true }); fire(areas[0], leave, edge ? 'Pointer' : 'Mouse', {});
  fire(areas[1], press, edge ? 'Pointer' : 'Mouse', { alt: true }); fire(areas[1], leave, edge ? 'Pointer' : 'Mouse', {}); fire(areas[1], release, 'Mouse', {});
  fire(areas[1], press, edge ? 'Pointer' : 'Mouse', { ctrl: true, meta: true }); fire(areas[1], release, edge ? 'Pointer' : 'Mouse', {});
  if (edge) fire(areas[2], 'mousedown', 'Mouse', {}); else { fire(areas[2], 'touchstart', 'Touch', {}); fire(areas[2], 'touchend', 'Touch', {}); }
  page.lines.push(`intervals ${page.intervals.size}`);
  say('between the arrows the view is pressed'); focus(); fire(own, 'mousedown', 'Mouse', { clientX: 60, clientY: 70 }); page.dispatchEvent(new page.MouseEvent('mouseup', { clientX: 60, clientY: 70, button: 0 }));
  say('hidden, moved, shown'); preferences.setNavigationPanelVisible(false); at(); page.measure(canvas, { clientWidth: 500, clientHeight: 300, rect: { left: 50, top: 60, width: 500, height: 300 } });
  page.dispatchEvent(new page.Event('resize')); at(); preferences.setNavigationPanelVisible(true); at(); view.revalidate();
};

export const SCENES = [
  { name: 'the scene tree of a furnished home, before and after its textures', run: (scene) => {
    const { page, view } = scene;
    page.lines.push(...tree(view.canvas3D.getScene())); page.lines.push(`asked ${page.textures.map(({ url }) => url).join(' ')}`); page.loadTextures(); page.lines.push(...tree(view.canvas3D.getScene()));
  } },
  { name: 'textures of the sky and the ground', prepare: ({ home, page }) => { home.getEnvironment().setSkyTexture(catalog(page, 'clouds')); home.getEnvironment().setGroundTexture(catalog(page, 'grass')); }, run: (scene) => {
    const { page, view, home } = scene;
    const environment = home.getEnvironment();
    const show = () => page.lines.push(...tree(view.canvas3D.getScene().getChild(0)));
    show(); page.loadTextures(); show();
    changes(scene, [['another sky', () => environment.setSkyTexture(catalog(page, 'night'))], ['another ground', () => environment.setGroundTexture(catalog(page, 'sand'))]]);
    for (const one of page.textures.splice(0)) one.failed();
    show();
    changes(scene, [['a colour of the sky', () => { environment.setSkyTexture(null); environment.setSkyColor(0x102030); }], ['a colour of the ground', () => { environment.setGroundTexture(null); environment.setGroundColor(0x405060); }]]);
    page.textures.splice(0); show();
  } },
  { name: 'a home with a structure', prepare: ({ home, page }) => { home.structure = new page.URLContent('test://structure.obj'); }, run: (scene) => {
    const { page, view, home } = scene;
    page.lines.push(...tree(view.canvas3D.getScene().getChild(1)));
    changes(scene, [['a ground colour', () => home.getEnvironment().setGroundColor(0x405060)], ['a wall', () => home.addWall(new page.Wall(0, 0, 10, 0, 5, 250))]]);
    view.disposeGeometries();
  } },
  { name: 'a structure that cannot be read', prepare: ({ home, page }) => { page.modelError = true; home.structure = new page.URLContent('test://structure.obj'); }, run: ({ page, view }) => { page.lines.push(...tree(view.canvas3D.getScene().getChild(1))); } },
  { name: 'the environment', run: (scene) => {
    const { home, page, view } = scene;
    const environment = home.getEnvironment();
    const lights = () => page.lines.push(...tree(view.canvas3D.getScene()).filter((line) => line.includes('colour')));
    changes(scene, [['light', () => { environment.setLightColor(0x80C0FF); lights(); }], ['walls alpha', () => environment.setWallsAlpha(0.5)], ['ground colour', () => environment.setGroundColor(0x405060)],
      ['ground colour and image at once', () => { environment.setGroundColor(0x405061); environment.setBackgroundImageVisibleOnGround3D(true); }], ['ground texture', () => environment.setGroundTexture(catalog(page, 'grass'))],
      ['background image', () => home.setBackgroundImage(new page.BackgroundImage(new page.URLContent('test://plan.png'), 100, 0, 0, 10, 0, 0, 0))], ['sky', () => environment.setSkyColor(0x112233)]]);
    view.lighting.listeners.forEach((listener) => listener());
    view.disposeGeometries();
  } },
  ...[24, 16].map((depthBits) => ({ name: `the camera, ${depthBits} bits of depth`, prepare: ({ page, home }) => {
    // with a wall and 16 bits the base finds no extent (defect 873, which has its own test)
    page.depthBits = depthBits; if (depthBits === 16) for (const wall of home.getWalls()) home.deleteWall(wall);
  }, run: (scene) => {
    const { home, page, canvas } = scene;
    const top = home.getTopCamera();
    const observer = home.getObserverCamera();
    changes(scene, [
      ['two moves at once', () => { top.setX(100); top.setY(150); }],
    ]);
    page.frame(20); page.frame(10);
    // moved again at the third of the animation, near its end, and once it has ended
    changes(scene, [['a second move', () => top.setYaw(1)]]); page.frame(5); page.frame(50); page.frame(0);
    changes(scene, [['a third', () => top.setPitch(1.2)]]); page.frame(200); page.frame(16);
    changes(scene, [['the same place', () => { top.setX(101); top.setX(100); }]]); page.frame(100);
    changes(scene, [['a fourth', () => top.setZ(3000)]]); page.frame(30);
    changes(scene, [['the visit during the move', () => home.setCamera(observer)]]); page.frame(30);
    changes(scene, [['the aerial camera moved while not shown', () => top.setX(300)], ['the visit moved', () => observer.setX(320)]]); page.frame(100);
    for (const [label, change] of [['below the ground', () => observer.setZ(-20)], ['up again', () => observer.setZ(170)], ['looking up', () => observer.setPitch(-1.2)], ['looking down', () => observer.setPitch(1.4)],
      ['far', () => { observer.setX(9000); observer.setY(-7000); }], ['high', () => observer.setZ(5000)], ['field of view', () => observer.setFieldOfView(1.9)], ['none', () => observer.setFieldOfView(0)],
      ['in the home', () => { observer.setX(300); observer.setY(200); observer.setZ(100); }]]) {
      changes(scene, [[label, change]]); page.frame(100);
      page.lines.push(...tree(scene.view.canvas3D.getScene().getChild(0)).filter((line) => line.includes('vertices 4 ')));
    }
    page.measure(canvas, { clientWidth: 0, clientHeight: 0, rect: { left: 0, top: 0, width: 0, height: 0 } });
    changes(scene, [['a hidden canvas', () => observer.setX(310)]]); page.frame(100);
  } })),
  ...[24, 16].map((depthBits) => ({ name: `the extent of the home seen from outside, ${depthBits} bits of depth`, prepare: ({ page, home }) => {
    page.depthBits = depthBits; for (const wall of home.getWalls()) home.deleteWall(wall);
  }, run: (scene) => {
    const { home, page, items } = scene;
    const camera = home.getObserverCamera();
    home.setCamera(camera);
    let step = 0;
    const look = () => { camera.setX(4000 + step++); camera.setY(-3000); camera.setZ(1200); camera.setPitch(-1.5); page.runTimers(); page.frame(100); };
    const emptied = [['with everything', () => {}], ['labels in 3D', () => { items.label.setPitch(0.5); items.label.setX(2000); items.label.setElevation(400); }],
      ['a polyline in 3D', () => { items.line.setVisibleIn3D(true); items.line.setElevation(700); }], ['a dimension line in 3D', () => { items.vertical.setVisibleIn3D(true); items.vertical.setElevationEnd(800); }],
      ['no furniture', () => { for (const piece of home.getFurniture()) home.deletePieceOfFurniture(piece); }], ['no rooms', () => { for (const room of home.getRooms()) home.deleteRoom(room); }],
      ['no label', () => home.deleteLabel(items.label)], ['no polyline', () => home.deletePolyline(items.line)], ['a level', () => { const level = new page.Level('up', 900, 12, 250); home.addLevel(level);
        home.addPolyline(items.line); home.addLabel(items.label); home.addRoom(items.room); for (const item of [items.vertical, items.line, items.label, items.room]) item.setLevel(level);
        home.addPieceOfFurniture(items.sofa); items.sofa.setLevel(level); }], ['its level not shown', () => home.getLevels()[0].setViewable(false)], ['only a label', () => { home.getLevels()[0].setViewable(true);
        home.deleteDimensionLine(items.vertical); home.deletePolyline(items.line); home.deleteRoom(items.room); home.deletePieceOfFurniture(items.sofa); }], ['nothing in 3D', () => { home.deleteLabel(items.label); }]];
    for (const [label, change] of emptied) { changes(scene, [[label, change]]); look(); }
  } })),
  { name: 'the camera around the home, 16 bits of depth', prepare: ({ page, home }) => { page.depthBits = 16; for (const wall of home.getWalls()) home.deleteWall(wall); }, run: (scene) => {
    const { home, page } = scene;
    const camera = home.getObserverCamera();
    home.setCamera(camera);
    camera.setPitch(-1.5);
    for (const x of [-3000, 300, 4000]) for (const y of [-3000, 200, 4000]) for (const z of [-900, 100, 2500]) { changes(scene, [[`${x} ${y} ${z}`, () => { camera.setX(x); camera.setY(y); camera.setZ(z); }]]); page.frame(100); }
    // the bottom of the view just under the horizon: the ground is farther than the ratio of the distances allows
    changes(scene, [['the horizon', () => { camera.setX(300); camera.setY(200); camera.setZ(170); camera.setPitch(0.01 - Math.atan(Math.tan(camera.getFieldOfView() / 2) * 400 / 600)); }]]); page.frame(100);
  } },
  { name: 'the height of the walls', prepare: ({ home }) => { for (const piece of home.getFurniture()) home.deletePieceOfFurniture(piece); }, run: (scene) => {
    const { home, page, items } = scene;
    const camera = home.getObserverCamera();
    home.setCamera(camera);
    let step = 0;
    const look = () => { camera.setX(4000 + step++); camera.setZ(3000); camera.setPitch(-1.5); page.runTimers(); page.frame(100); };
    for (const [label, change] of [['as made', () => {}], ['a slope', () => items.inner.setHeightAtEnd(900)], ['no height', () => { for (const wall of home.getWalls()) { wall.setHeight(null); wall.setHeightAtEnd(null); } }],
      ['a level', () => { const level = new page.Level('up', 300, 12, 250); home.addLevel(level); items.arc.setLevel(level); }], ['not shown', () => home.getLevels()[0].setViewable(false)]]) { changes(scene, [[label, change]]); look(); }
  } },
  { name: 'the walls', run: (scene) => {
    const { home, items, page } = scene;
    changes(scene, [['moved', () => items.inner.setXEnd(310)], ['the pattern', () => items.inner.setPattern(null)], ['a joined one', () => items.outer[0].setLeftSideColor(0xFF0000)], ['deleted', () => home.deleteWall(items.inner)],
      ['the deleted one moved', () => items.inner.setXEnd(320)], ['added', () => home.addWall(items.inner)], ['moved again', () => items.inner.setXEnd(330)]]);
    const cellar = new page.Level('Cellar', -200, 12, 250);
    const ground = new page.Level('Ground', 0, 12, 250);
    changes(scene, [['levels', () => { home.addLevel(cellar); home.addLevel(ground); }], ['in the cellar', () => items.inner.setLevel(cellar)], ['moved there', () => items.inner.setXEnd(340)],
      ['on the ground', () => items.inner.setLevel(ground)], ['moved there', () => items.inner.setXEnd(341)]]);
  } },
  { name: 'the levels', run: (scene) => {
    const { home, page, items } = scene;
    const first = new page.Level('First', 0, 12, 250);
    const second = new page.Level('Second', 262, 12, 250);
    changes(scene, [['two added', () => { home.addLevel(first); home.addLevel(second); items.sofa.setLevel(second); }], ['hidden', () => second.setViewable(false)], ['visible', () => first.setVisible(false)],
      ['higher', () => second.setElevation(300)], ['its index', () => second.setElevationIndex(3)], ['its image', () => first.setBackgroundImage(new page.BackgroundImage(new page.URLContent('test://plan.png'), 100, 0, 0, 10, 0, 0, 0))],
      ['its floor', () => first.setFloorThickness(20)], ['its height', () => first.setHeight(260)], ['its name', () => first.setName('Baja')], ['deleted', () => home.deleteLevel(second)], ['the deleted one', () => second.setHeight(100)]]);
  } },
  { name: 'levels already there', prepare: ({ home, page }) => { home.addLevel(new page.Level('First', 0, 12, 250)); }, run: (scene) => { changes(scene, [['its height', () => scene.home.getLevels()[0].setHeight(260)]]); } },
  { name: 'the furniture', run: (scene) => {
    const { home, items, page } = scene;
    const every = (name, piece) => [['x', () => piece.setX(piece.getX() + 1)], ['y', () => piece.setY(piece.getY() + 1)], ['angle', () => piece.setAngle(piece.getAngle() + 0.1)], ['width', () => piece.setWidth(piece.getWidth() + 1)],
      ['depth', () => piece.setDepth(piece.getDepth() + 1)], ['height', () => piece.setHeight(piece.getHeight() + 1)], ['elevation', () => piece.setElevation(5)], ['model', () => piece.setModel(new page.URLContent('test://other.obj'))],
      ['mirrored', () => piece.setModelMirrored(true)], ['cut out', () => piece.setStaircaseCutOutShape(null)], ['hidden', () => piece.setVisible(false)], ['shown', () => piece.setVisible(true)], ['colour', () => piece.setColor(0xFF)],
      ['shininess', () => piece.setShininess(0.5)], ['texture', () => piece.setTexture(catalog(page, 'wood'))], ['name', () => piece.setName(`${name} 2`)], ['back', () => piece.setName(name)]].map(([label, change]) => [`${name}: ${label}`, change]);
    changes(scene, [...every('Sofa', items.sofa), ...every('Door', items.door),
      ['roll', () => items.sofa.setRoll(0.1)], ['pitch', () => items.sofa.setPitch(0.1)], ['materials', () => items.sofa.setModelMaterials(page.pageArray([new page.HomeMaterial('m', 1, null, 0.5)]))],
      ['cut of the door', () => items.door.setCutOutShape('M0,0 v1 h1 v-1 z')], ['its wall', () => { items.door.setWallWidth(0.9); items.door.setWallLeft(0.1); items.door.setWallHeight(0.9); items.door.setWallTop(0.1); items.door.setWallCutOutOnBothSides(false); }],
      ['the power of a lamp', () => items.light.setPower(0.7)], ['with the light drawn', () => { home.getEnvironment().setSubpartSizeUnderLight(5); items.light.setPower(0.8); }], ['a group moved', () => items.group.setX(410)],
      ['the group turned', () => items.group.setAngle(0.4)], ['deleted', () => home.deletePieceOfFurniture(items.sofa)], ['the deleted one', () => items.sofa.setX(1)], ['deleted during a change', () => { items.light.setX(9); home.deletePieceOfFurniture(items.light); }],
      ['the group deleted', () => home.deletePieceOfFurniture(items.group)], ['the door deleted', () => home.deletePieceOfFurniture(items.door)], ['all added', () => { for (const piece of [items.sofa, items.group, items.door]) home.addPieceOfFurniture(piece); }],
      ['the walls to be updated already', () => { for (const wall of home.getWalls()) wall.setThickness(11); items.door.setWallTop(0.2); }]]);
    const stairs = items.at(new page.HomePieceOfFurniture(items.sofa), 200, 200);
    stairs.setName('Stairs'); stairs.setStaircaseCutOutShape('M0,0 v1 h1 v-1 z');
    const cellar = new page.Level('Cellar', -200, 12, 250);
    changes(scene, [['stairs', () => home.addPieceOfFurniture(stairs)], ['stairs moved', () => stairs.setX(210)], ['a group of stairs', () => { home.deletePieceOfFurniture(stairs);
      home.addPieceOfFurniture(new page.HomeFurnitureGroup(page.pageArray([stairs]), stairs, 'Flight')); }], ['a group with a door', () => home.addPieceOfFurniture(new page.HomeFurnitureGroup(page.pageArray([new page.HomePieceOfFurniture(items.sofa), new page.HomeDoorOrWindow(items.door)]), 0, false, 'Set'))],
      ['in the cellar', () => { home.addLevel(cellar); items.sofa.setLevel(cellar); }], ['moved there', () => items.sofa.setX(222)]]);
  } },
  { name: 'the rooms', run: (scene) => {
    const { home, items, page } = scene;
    const room = items.room;
    const square = (x, y, size) => new page.Room([[x, y], [x + size, y], [x + size, y + size], [x, y + size]]);
    const near = square(280, 100, 60);
    const far = square(2000, 2000, 50);
    near.setName('Near'); far.setName('Far');
    changes(scene, [['added', () => { home.addRoom(near, 0); home.addRoom(far); }], ['floor colour', () => room.setFloorColor(0xFF)], ['floor texture', () => room.setFloorTexture(null)], ['floor shininess', () => room.setFloorShininess(0.4)],
      ['ceiling colour', () => room.setCeilingColor(0xFF)], ['ceiling texture', () => room.setCeilingTexture(catalog(page, 'plaster'))], ['ceiling shininess', () => room.setCeilingShininess(0.4)], ['ceiling flat', () => room.setCeilingFlat(true)],
      ['floor hidden', () => room.setFloorVisible(false)], ['ceiling hidden', () => room.setCeilingVisible(false)], ['name', () => { room.setName('Room'); }],
      ['a point over another room', () => room.setPoint(300, 10, 1)], ['a point back', () => room.setPoint(200, 10, 1)], ['a far one', () => far.setPoint(1990, 1990, 0)], ['two at once', () => { near.setPoint(285, 100, 0); far.setPoint(1991, 1990, 0); }],
      ['levels', () => { const one = new page.Level('One', 0, 12, 250); const two = new page.Level('Two', 262, 12, 250); const three = new page.Level('Three', 900, 12, 100); for (const level of [one, two, three]) home.addLevel(level);
        room.setLevel(one); near.setLevel(two); far.setLevel(three); items.kitchen.setLevel(one); }], ['a point under a room above', () => room.setPoint(320, 12, 1)], ['a point of the one above', () => near.setPoint(286, 100, 0)],
      ['deleted', () => home.deleteRoom(near)], ['the deleted one', () => near.setFloorColor(1)]]);
  } },
  { name: 'the lines and the labels', run: (scene) => {
    const { home, items } = scene;
    changes(scene, [['a polyline', () => items.line.setColor(1)], ['a dimension line', () => items.dimension.setOffset(11)], ['a label', () => items.label.setText('Hola')], ['deleted', () => { home.deletePolyline(items.line);
      home.deleteDimensionLine(items.dimension); home.deleteLabel(items.label); }], ['the deleted ones', () => { items.line.setColor(2); items.dimension.setOffset(12); items.label.setText('Hello'); }],
      ['added', () => { home.addPolyline(items.line); home.addDimensionLine(items.dimension); home.addLabel(items.label); }], ['changed', () => { items.line.setColor(3); items.dimension.setOffset(13); items.label.setText('Hola'); }]]);
  } },
  { name: 'the preferences and the selection', run: (scene) => {
    const { home, items, preferences, page } = scene;
    changes(scene, [['font', () => preferences.setDefaultFontName('Serif')], ['unit', () => preferences.setUnit(page.LengthUnit.INCH)], ['selected', () => home.setSelectedItems([items.sofa, items.group])],
      ['another', () => home.setSelectedItems([items.inner])], ['editing in 3D', () => preferences.setEditingIn3DViewEnabled(!preferences.isEditingIn3DViewEnabled())]]);
  } },
  { name: 'the mouse, the wheel and the fingers', run: (scene) => drags({ ...scene, ...hands(scene) }) },
  { name: 'the long touches', run: (scene) => longTouches({ ...scene, ...hands(scene) }) },
  { name: 'the pointer events of Edge', options: { edge: true }, run: (scene) => pointers({ ...scene, ...hands(scene) }) },
  ...['linux', 'windows', 'mac'].map((platform) => ({ name: `the drags in ${platform}`, options: { platform }, run: (scene) => {
    const { mouse, focus } = hands(scene);
    focus();
    for (const init of [{ shift: true }, { alt: true }, { ctrl: true }, { meta: true }, { shift: true, alt: true }]) { mouse('mousedown', 120, 130, init); mouse('mouseup', 120, 130, init); }
  } })),
  ...['linux', 'windows', 'mac'].map((platform) => ({ name: `the keys in ${platform}`, options: { platform }, run: (scene) => {
    const { key } = hands(scene);
    eachStroke((type, keyCode, init) => {
      const from = scene.page.lines.length;
      key(type, keyCode, init);
      // one line a stroke that does something
      const calls = scene.page.lines.splice(from);
      if (calls.length > 1 || calls[0] !== type) scene.page.lines.push(`${strokeOf(type, keyCode, init)}: ${calls.join(' ')}`);
    });
  } })),
  { name: 'the maps of the keys', run: ({ page, view }) => {
    page.lines.push(...Object.keys(view.getActionMap()).sort(), String(Object.keys(view.getInputMap()).length > 0));
  } },
  { name: 'the navigation panel', run: (scene) => panel({ ...scene, ...hands(scene) }) },
  { name: 'the navigation panel in Edge', options: { edge: true }, run: (scene) => panel({ ...scene, ...hands(scene) }, true) },
  { name: 'the navigation panel over a view in a layer', options: { zIndex: '7' }, run: ({ page }) => { page.lines.push(`z ${page.document.body.childNodes[0].style.zIndex}`); } },
  { name: 'a browser that refuses its storage', prepare: ({ page }) => {
    // an exception of a getter of the page object itself is lost in the vm: `window` stands in for it
    page.window = new Proxy(page, { get: (target, name) => { if (name === 'localStorage') throw new Error('SecurityError'); return target[name]; } });
  }, run: () => {} },
  { name: 'what is under a point', run: ({ page, view, home, items, canvas }) => {
    const scene = view.canvas3D.getScene();
    const show = (item) => page.lines.push(item === null ? 'nothing' : item.constructor.name + (item.getName === undefined ? '' : ` ${item.getName()}`));
    void items;
    const own = scene.getChild(2).getChild(scene.getChild(2).getChildren().length - 1);
    const leaf = new page.Shape3D(); own.addChild(leaf);
    for (const node of [null, own, leaf, scene.getChild(1)]) { page.pickedNode = node; show(view.getClosestItemAt(200, 210)); show(view.getClosestSelectableItemAt(180, 180)); }
    page.lines.push(short(view.canvas3D.platform));
    for (const pitch of [0.4, -1.2]) { home.getCamera().setPitch(pitch); page.runTimers(); page.frame(100);
    for (const [x, y] of [[0, 0], [300, 200], [600, 400], [10, 390]]) { page.lines.push(short(view.convertPixelLocationToVirtualWorld(x, y))); page.lines.push(short(view.getVirtualWorldPointAt(x, y, 0))); page.lines.push(short(view.getVirtualWorldPointAt(x, y, 250))); } }
    page.lines.push(String(view.getHTMLElement() === canvas));
  } },
  ...[false, true].map((edge) => ({ name: `disposed${edge ? ' in Edge' : ''}`, options: { edge }, run: (scene) => {
    const { page, view, home, items, preferences, canvas } = scene;
    const windowCount = () => ['resize', 'mousemove', 'mouseup', 'pointermove', 'pointerup'].map((type) => `${type} ${page.windowListeners(type).length}`).join(' ');
    const level = new page.Level('Up', 0, 12, 250); home.addLevel(level); page.runTimers();
    page.lines.push(windowCount(), `body ${page.document.body.childNodes.length}`);
    home.getTopCamera().setX(1);
    view.dispose();
    page.lines.push(windowCount(), `body ${page.document.body.childNodes.length}`);
    changes(scene, [['the home changed', () => { const environment = home.getEnvironment(); environment.setGroundColor(1); environment.setSkyColor(2); environment.setLightColor(3); environment.setWallsAlpha(0.3); home.setBackgroundImage(null);
      home.setSelectedItems([items.sofa]); level.setHeight(10); items.inner.setXEnd(1); items.sofa.setX(1); items.group.setX(1); items.room.setFloorColor(1); items.line.setColor(1); items.dimension.setOffset(1); items.label.setText('x');
      preferences.setDefaultFontName('Serif'); preferences.setUnit(page.LengthUnit.INCH); preferences.setEditingIn3DViewEnabled(true); preferences.setNavigationPanelVisible(false); preferences.setNavigationPanelVisible(true); }],
    ['its lists', () => { home.addWall(new page.Wall(0, 0, 1, 1, 1, 1)); home.addRoom(new page.Room([[0, 0], [1, 0], [1, 1]])); home.addLabel(new page.Label('l', 0, 0)); home.deletePieceOfFurniture(items.door); home.deletePolyline(items.line);
      home.deleteDimensionLine(items.dimension); home.deleteLevel(level); }], ['its camera', () => { home.setCamera(home.getObserverCamera()); home.getObserverCamera().setX(5); }]]);
    page.frame(100);
    canvas.dispatch('mousewheel', new page.WheelEvent('mousewheel', { deltaY: 4 }));
  } })),
];

/** The lines of a scene, after its name. */
export function sceneLines(page, { name, options = {}, prepare = () => {}, run }) {
  page.document.body.childNodes.splice(0);
  for (const type of ['resize', 'mousemove', 'mouseup', 'pointermove', 'pointerup']) for (const listener of page.windowListeners(type)) page.removeEventListener(type, listener);
  page.timers.clear(); page.intervals.clear(); page.frames.splice(0); page.lines.splice(0); page.textures.splice(0);
  Object.assign(page, { window: page, depthBits: 24, pickedNode: null, modelError: false });
  page.document.activeElement = null;
  setBrowser(page, options);
  const { home, items } = furnish(page);
  prepare({ page, home, items });
  const scene = { ...view3DOf(page, { home, ...(options.zIndex === undefined ? {} : { zIndex: options.zIndex }) }), items };
  run(scene);
  return [`# ${name}`, ...page.lines];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const page = view3DPage();
  installBaseDom(page);
  vm.runInContext(fs.readFileSync(process.argv[2], 'utf8'), page, { filename: process.argv[2] });
  process.stdout.write(`${SCENES.flatMap((scene) => sceneLines(page, scene)).join('\n')}\n`);
}
