// The scenarios of tests/unit/fixtures/home-controller/scenarios.txt, played on the core's HomeController (viewcontroller wave, plan 3,
// Task 7). The same file is read by the Java program of tests/unit/fixtures/home-controller/java-output.txt (its "#" lines), which plays every
// scenario on the bb90e71 HomeController by reflection and prints one section per scenario; the test plays it here and compares the lines of
// each section one by one. A scenario is "@ <name>" and its commands, one per line (a fresh home, preferences, application, view factory for
// each):
//   level <id> <name> <elevation> <floorThickness> <height> [viewable=<b>] [bg=visible|hidden]   makes a level and adds it to the home (newlevel: not added)
//   bg <home|level id> [state=visible|hidden|none]   the background image of the home or of a level
//   wall <id> <xs> <ys> <xe> <ye> [arc=<f>] [start=<id>] [end=<id>] [left|right|top=<color>] [lefttex|righttex=<name>] [shin=<f>] [pattern=<texture name>] [level=<id>] [home=no]
//   room <id> <x,y;x,y;...> [floor|ceiling=<color>] [floortex|ceilingtex=<name>] [shin=<f>] [level=<id>] [home=no]
//   poly <id> <x,y;x,y;...> [color=<n>] [thickness=<f>] [dash=<style>] [level=<id>] [home=no]
//   label <id> <text> <x> <y> [color=<n>] [style=<font|null>/<size>/-] [level=<id>] [home=no]
//   dim <id> <xs> <ys> <xe> <ye> [level=<id>] [home=no]
//   camera <id> <name> <x> <y> <z> <yaw> <pitch> <fov> | stored <id>...   cameras, and the home's stored cameras
//   catalog <id> <kind> <w> <d> <h> [movable=<b>] [resizable=<b>] [id=<catalog id>] [name=<n>] [elev=<f>] [modifiable=<b>]   a catalog piece of kind plain, door or light
//   piece <id> <kind> <w> <d> <h> <x> <y> <elevation> <angle> [name=..] [color=<n>] [tex=<name>] [mats=<..>] [shin=<f>] [visible=<b>] [level=<id>] [home=no]
//   group <id> <piece id>... [home=no]    register <catalog id> | unregister <catalog id> | regtexture <name>
//   prefs [unit=..] [magnetism=<b>] [editing3d=<b>] [recent=<a,b>] [newwall=<f>] [failwrite=<false|true|runtime>] [libexists=<b>] [libfail=<false|true|runtime>] [tip=<key>]
//   addprop <name>...   the additional properties of the home's furniture
//   select <id>...  clip <id>...|null|empty   name <text>  version <n>  modified <b>
//   listen <home|prefs|pc|c|<id>>   homelisten   (prints "M <id> <property> <old> <new>", "M selection ...", "M furniture ..", "M levels ..")
//   new <app|prefs> [cm]   the public constructor of that shape (the home view, with the view factory, is made by view / call c.getView)
//   view | focus <home|catalog|furniture|plan|view3d|null> | quiet <on|off> | actions [all] | mark | state | pieces | items | levels | undo | redo
//   noview <view name>   the view factory answers null for that view (home, catalog, furniture, plan, view3d)
//   ans <method> <token>   the answer of the home view's method   hook displayView:<view> <piece id>   the view adds that piece to the home the next time it is displayed
//   call <target>.<method> <args>   a call on c (the controller), fc, pc, c3, fcc (its child controllers), home, prefs, app or an item id
// A value is null, a decimal, d:<n>, true or false, e:<Type>.<NAME> (a PlanController.Mode, a model enumeration), bg:visible|hidden (a background image), s:<text> (_ is a space), i:<id>, list:<id>,<id>, v:<view> (a view of the
// controller), observer, types:<A>,<B> (the data types of createTransferData). "A <command>" is printed for each command and "X" when it throws.
import { pageArray } from './core.mjs';
import { tracer } from './wizard-trace.mjs';
import { readScenarios, textureNamed } from './scenario-common.mjs';

export { readScenarios };

const HOME_PROPERTIES = ['NAME', 'MODIFIED', 'FURNITURE_SORTED_PROPERTY', 'FURNITURE_DESCENDING_SORTED', 'FURNITURE_VISIBLE_PROPERTIES', 'BACKGROUND_IMAGE', 'CAMERA',
  'PRINT', 'BASE_PLAN_LOCKED', 'STORED_CAMERAS', 'RECOVERED', 'REPAIRED', 'SELECTED_LEVEL', 'ALL_LEVELS_SELECTION', 'FURNITURE_ADDITIONAL_PROPERTIES'];
const PLAN_PROPERTIES = ['MODE', 'MODIFICATION_STATE', 'BASE_PLAN_MODIFICATION_STATE', 'SCALE'];
const PREFERENCES_PROPERTIES = ['LANGUAGE', 'SUPPORTED_LANGUAGES', 'UNIT', 'CURRENCY', 'VALUE_ADDED_TAX_ENABLED', 'DEFAULT_VALUE_ADDED_TAX_PERCENTAGE', 'MAGNETISM_ENABLED',
  'RULERS_VISIBLE', 'GRID_VISIBLE', 'DEFAULT_FONT_NAME', 'FURNITURE_VIEWED_FROM_TOP', 'FURNITURE_MODEL_ICON_SIZE', 'ROOM_FLOOR_COLORED_OR_TEXTURED', 'WALL_PATTERN',
  'NEW_WALL_PATTERN', 'NEW_WALL_THICKNESS', 'NEW_WALL_HEIGHT', 'NEW_WALL_SIDEBOARD_THICKNESS', 'NEW_WALL_SIDEBOARD_HEIGHT', 'NEW_ROOM_FLOOR_COLOR', 'NEW_FLOOR_THICKNESS',
  'RECENT_HOMES', 'IGNORED_ACTION_TIP', 'FURNITURE_CATALOG_VIEWED_IN_TREE', 'NAVIGATION_PANEL_VISIBLE', 'AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED',
  'OBSERVER_CAMERA_SELECTED_AT_CHANGE', 'EDITING_IN_3D_VIEW_ENABLED', 'CHECK_UPDATES_ENABLED', 'UPDATES_MINIMUM_DATE', 'AUTO_SAVE_DELAY_FOR_RECOVERY',
  'AUTO_COMPLETION_STRINGS', 'RECENT_COLORS', 'RECENT_TEXTURES', 'HOME_EXAMPLES', 'PHOTO_RENDERER'];
const TRANSFERABLE = 'com.eteks.sweethome3d.viewcontroller.TransferableView';
const VIEW = 'com.eteks.sweethome3d.viewcontroller.View';

/**
 * An undo or redo presentation name without its trailing space: the vendored swingundo's AbstractUndoableEdit returns 'Undo ' + name, with a
 * space even for the empty name of the compound edits the plan controller posts, where Java returns the text alone (the vendored file's own
 * comment says so, sh3djs/lib/vendor/swingundo.js:183-188: page code, carried in docs/REFACTOR.md). The Java program prints the same.
 */
function untrail(name) {
  return name.endsWith(' ') ? name.slice(0, -1) : name;
}

/** The lines the core prints for the <code>commands</code> of one scenario, in the Java program's format. */
export function playScenario(page, commands, makePreferences) {
  const t = tracer(page);
  const { HomeController, HomeApplication, Home, Level, Wall, Room, Polyline, Label, DimensionLine, Camera, TextStyle, BackgroundImage, CatalogPieceOfFurniture,
    CatalogDoorOrWindow, CatalogLight, HomePieceOfFurniture, HomeDoorOrWindow, HomeLight, HomeFurnitureGroup, HomeMaterial, CatalogTexture, URLContent, FurnitureCategory,
    TexturesCategory, PlanController, HomeView } = page;
  const texture = textureNamed(page);
  const items = new Map();
  const home = new Home();
  items.set('home', home);
  const prefs = makePreferences();
  items.set('prefs', prefs);
  const manager = {
    constructor: { __interfaces: ['com.eteks.sweethome3d.viewcontroller.ContentManager'] },
    getPresentationName: (name) => `presented:${name}`,
  };
  items.set('cm', manager);
  items.set('compass', home.getCompass());
  items.set('obscam', home.getObserverCamera());
  items.set('topcam', home.getTopCamera());
  const extra = new Map();
  const viewNames = new Map();
  const answers = new Map();
  const hooks = new Map();
  const noViews = new Set();
  const enabled = new Map();
  const marked = new Map();
  const category = new FurnitureCategory('c');
  const textureCategory = new TexturesCategory('t');
  const listeners = new Map();
  let quiet = false;
  let planScale = 1;
  let clipboard = null;
  let failWrite = 'false'; // false, true (a RecorderException) or runtime (an IllegalStateException)
  let libraryExists = false;
  let failLibrary = 'false';
  const fail = (mode) => {
    if (mode === 'true') {
      throw new page.RecorderException('failed');
    } else if (mode === 'runtime') {
      throw new page.IllegalStateException('boom');
    }
  };
  let c = null;
  const content = (name) => {
    const key = `content:${name}`;
    if (!items.has(key)) {
      items.set(key, new URLContent(`file:/${name}`));
    }
    return items.get(key);
  };
  const id = (o) => {
    for (const [name, other] of items) {
      if (other === o) {
        return name;
      }
    }
    if (!extra.has(o)) {
      extra.set(o, `n${extra.size + 1}`);
    }
    return extra.get(o);
  };
  /** A value as the program prints it. */
  const v = (o) => {
    if (o == null) {
      return 'null';
    } else if (typeof o === 'boolean') {
      return String(o);
    } else if (typeof o === 'number') {
      return t.float(o);
    } else if (typeof o === 'string') {
      return `'${o}'`;
    } else if (o instanceof PlanController.Mode) {
      return `'${o.name()}'`;
    } else if (o instanceof page.HomeTexture) {
      return `tex:${o.getName()}`;
    } else if (viewNames.has(o)) {
      return `view:${viewNames.get(o)}`;
    } else if (Array.isArray(o)) {
      return `[${o.map((e) => v(e)).join(',')}]`;
    }
    return id(o);
  };
  /** An int: a colour, a count. */
  const iv = (n) => (n == null ? 'null' : String(n));
  /** The points of a room or a polyline, as Arrays.deepToString prints them. */
  const pts = (rows) => `[${Array.from(rows).map((row) => `[${Array.from(row).map((n) => t.float(n)).join(', ')}]`).join(', ')}]`;
  const args = (a) => a.map((o) => ` ${v(o)}`).join('');
  const opt = (tk, key, fallback) => {
    const found = tk.find((word) => word.startsWith(`${key}=`));
    return found === undefined ? fallback : found.slice(key.length + 1);
  };
  const text = (word) => word.replace(/_/g, ' ');
  const points = (s) => s.split(';').map((xy) => xy.split(',').map((n) => page.Float.parseFloat(n)));
  const sel = () => `SEL${home.getSelectedItems().map((s) => ` ${id(s)}`).join('')}`;
  const viewNamed = (name) => {
    switch (name) {
      case 'home': return c.getView();
      case 'catalog': return c.getFurnitureCatalogController().getView();
      case 'furniture': return c.getFurnitureController().getView();
      case 'plan': return c.getPlanController().getView();
      case 'view3d': return c.getHomeController3D().getView();
      default: throw new Error(`view ${name}`);
    }
  };
  const parse = (tk) => {
    if (tk === 'null') {
      return null;
    } else if (tk.startsWith('d:')) {
      return Number(tk.slice(2));
    } else if (tk === 'true' || tk === 'false') {
      return tk === 'true';
    } else if (tk.startsWith('e:')) {
      const [type, name] = tk.slice(2).split('.');
      return type === 'Mode' ? PlanController.Mode[`${name}_$LI$`]() : type === 'Lens' ? page.Camera.Lens[name] : page[type][name];
    } else if (tk.startsWith('s:')) {
      return text(tk.slice(2));
    } else if (tk.startsWith('i:')) {
      return items.get(tk.slice(2));
    } else if (tk.startsWith('bg:')) {
      return new BackgroundImage(content('bg.png'), 10, 0, 0, 10, 0, 1, 2, tk === 'bg:visible');
    } else if (tk.startsWith('list:')) {
      return pageArray(page, tk.length > 5 ? tk.slice(5).split(',').map((name) => (name.startsWith('s:') ? text(name.slice(2)) : items.get(name) ?? null)) : []);
    } else if (tk.startsWith('v:')) {
      return viewNamed(tk.slice(2));
    } else if (tk === 'observer') {
      return { dataReady: (data) => t.line(`O dataReady ${v(Array.from(data))}`) };
    } else if (tk.startsWith('types:')) {
      return tk.length === 6 ? [] : tk.slice(6).split(',').map((name) => page.TransferableView.DataType[name]);
    } else if (/^-?[0-9]|^NaN$/.test(tk)) {
      return page.Float.parseFloat(tk);
    }
    return tk;
  };
  /** The answer of a view method: the token the scenario gave, parsed. */
  const answer = (name) => (answers.has(name) ? parse(answers.get(name)) : undefined);
  const homeViewCall = (method, a) => {
    switch (method) {
      case 'setEnabled':
        enabled.set(HomeView.ActionType[a[0]], a[1]);
        if (!quiet) {
          t.line(`V setEnabled ${HomeView.ActionType[a[0]]} ${a[1]}`);
        }
        return undefined;
      case 'setActionEnabled':
        enabled.set(a[0], a[1]);
        if (!quiet) {
          t.line(`V setActionEnabled ${a[0]} ${a[1]}`);
        }
        return undefined;
      case 'setTransferEnabled':
        if (!quiet) {
          t.line(`V setTransferEnabled ${a[0]}`);
        }
        return undefined;
      case 'isClipboardEmpty':
        return clipboard == null || clipboard.length === 0;
      case 'getClipboardItems':
        return clipboard == null ? null : pageArray(page, clipboard);
      case 'invokeLater':
        t.line('V invokeLater');
        if (typeof a[0] === 'function') {
          a[0]();
        } else {
          a[0].run();
        }
        return undefined;
      case 'showStoreCameraDialog':
        t.line('V showStoreCameraDialog <now>');
        return answer(method);
      case 'setUndoRedoName':
        t.line(`V setUndoRedoName ${v(a[0] == null ? null : untrail(a[0]))} ${v(a[1] == null ? null : untrail(a[1]))}`);
        return undefined;
      default:
        t.line(`V ${method}${args(a)}`);
        return answer(method);
    }
  };
  const makeView = (name, interfaces) => {
    const target = { constructor: { __interfaces: interfaces } };
    const view = new Proxy(target, {
      get(object, method) {
        if (method in object || typeof method !== 'string') {
          return object[method];
        }
        return (...a) => {
          if (name === 'home') {
            return homeViewCall(method, a);
          } else if (name === 'plan') {
            switch (method) {
              case 'getScale': return planScale;
              case 'setScale':
                planScale = a[0];
                t.line(`V plan setScale ${t.float(planScale)}`);
                return undefined;
              case 'makeSelectionVisible':
                t.line('V plan makeSelectionVisible');
                return undefined;
              case 'isFurnitureSizeInPlanSupported': return true;
              case 'getTextBounds': return [[0, 0], [0, 0], [0, 0], [0, 0]];
              default:
            }
          }
          if (method === 'displayView') {
            t.line(`V displayView ${name}${args(a)}`);
            const hook = hooks.get(`displayView:${name}`) ?? [];
            if (hook.length > 0) {
              home.addPieceOfFurniture(items.get(hook.shift()));
            }
            return undefined;
          } else if (method === 'createTransferData') {
            return answers.has(`createTransferData:${name}`) ? `T:${name}:${answers.get(`createTransferData:${name}`)}:${a[0]}` : null;
          }
          return PLAIN_ANSWERS[method];
        };
      },
    });
    viewNames.set(view, name);
    return view;
  };
  // what a view double answers where Java's proxy answers the default of the method's type (0, false, null): the methods the controllers call
  const PLAIN_ANSWERS = {
    convertXModelToScreen: 0, convertYModelToScreen: 0, convertXPixelToModel: 0, convertYPixelToModel: 0, getPixelLength: 0,
  };
  // ViewFactory.java declares PlanView as the only one of the four child views to be a TransferableView (the others are View)
  const TRANSFERABLE_VIEWS = new Set(['plan']);
  const factory = (() => {
    const target = {};
    target.constructor = { __interfaces: ['com.eteks.sweethome3d.viewcontroller.ViewFactory'] };
    return new Proxy(target, {
      get(object, name) {
        if (typeof name !== 'string' || !name.startsWith('create')) {
          return object[name];
        }
        return (...a) => {
          t.line(`F ${[name, ...a.map((o) => (o != null && typeof o.getView === 'function' ? 'controller'
            : o instanceof page.UserPreferences ? 'preferences' : o instanceof Home ? 'home' : o instanceof page.FurnitureCatalog ? 'catalog' : String(o)))].join(' ')}`);
          const label = name.replace('create', '').replace('View', '');
          const viewName = label.charAt(0).toLowerCase() + label.slice(1);
          if (noViews.has(viewName)) {
            return null;
          }
          return makeView(viewName, TRANSFERABLE_VIEWS.has(viewName) ? [VIEW, TRANSFERABLE] : [VIEW]);
        };
      },
    });
  })();
  class TestApplication extends HomeApplication {
    getUserPreferences() {
      return prefs;
    }
    getVersion() {
      return '1.2.3';
    }
    getHomeRecorder() {
      return {}; // nothing of the recorder is called by the core (exists is erased)
    }
  }
  const app = new TestApplication();
  items.set('app', app);
  prefs.write = () => {
    t.line('P write');
    fail(failWrite);
  };
  for (const [kind, flag] of [['Language', 'language'], ['Furniture', 'furniture'], ['Textures', 'textures']]) {
    prefs[`add${kind}Library`] = (name) => {
      t.line(`P add${kind}Library ${name}`);
      fail(failLibrary);
    };
    prefs[`${flag}LibraryExists`] = () => libraryExists;
  }
  // the action tips are shown until the user ignores them (UserPreferences.java:1157 and UserPreferences.js:954 answer true for every key)
  const ignoredTips = new Set();
  const realSetTip = prefs.setActionTipIgnored.bind(prefs);
  prefs.isActionTipIgnored = (key) => ignoredTips.has(key);
  prefs.setActionTipIgnored = (key) => {
    t.line(`P setActionTipIgnored ${key}`);
    ignoredTips.add(key);
    realSetTip(key);
  };
  prefs.getFurnitureCatalog = prefs.getFurnitureCatalog.bind(prefs);
  prefs.setFurnitureCatalog(new page.FurnitureCatalog());
  prefs.setTexturesCatalog(new page.TexturesCatalog());
  prefs.setUnit(page.LengthUnit.CENTIMETER);
  prefs.setMagnetismEnabled(false);
  const target = (name) => {
    switch (name) {
      case 'c': return c;
      case 'fc': return c.getFurnitureController();
      case 'pc': return c.getPlanController();
      case 'c3': return c.getHomeController3D();
      case 'fcc': return c.getFurnitureCatalogController();
      case 'env': return home.getEnvironment();
      case 'obs': return home.getObserverCamera();
      case 'top': return home.getTopCamera();
      default: return items.get(name);
    }
  };
  const setLevel = (item, tk) => {
    const level = opt(tk, 'level', '');
    if (level !== '') {
      item.setLevel(items.get(level));
    }
  };
  const reserved = new Set(['c', 'fc', 'pc', 'c3', 'fcc', 'home', 'prefs', 'app', 'cm', 'env', 'obs', 'top', 'compass', 'obscam', 'topcam']);
  const itemId = (name) => {
    if (reserved.has(name)) {
      throw new Error(`the id ${name} is reserved`);
    }
    return name;
  };
  const floatOf = (s) => page.Float.parseFloat(s);
  const pieceLines = (list, indent) => {
    for (const p of list) {
      const mats = p.getModelMaterials();
      t.line(`P${indent} ${id(p)} name=${v(p.getName())} ${t.float(p.getX())} ${t.float(p.getY())} ${t.float(p.getElevation())} w=${t.float(p.getWidth())}`
        + ` d=${t.float(p.getDepth())} h=${t.float(p.getHeight())} angle=${t.float(p.getAngle())} lvl=${v(p.getLevel())} color=${iv(p.getColor())}`
        + ` tex=${v(p.getTexture())} shin=${v(p.getShininess())} mats=${mats == null ? 'null' : `[${mats.map((m) => `Mat(${m.getName()} ${iv(m.getColor())} ${v(m.getTexture())} ${v(m.getShininess())})`).join(',')}]`}`);
      if (p instanceof HomeFurnitureGroup) {
        pieceLines(p.getFurniture(), `${indent} `);
      }
    }
  };
  const exec = (tk) => {
    switch (tk[0]) {
      case 'level':
      case 'newlevel': {
        const level = new Level(tk[2], floatOf(tk[3]), floatOf(tk[4]), floatOf(tk[5]));
        items.set(itemId(tk[1]), level);
        if (opt(tk, 'viewable', 'true') !== 'true') {
          level.setViewable(false);
        }
        if (opt(tk, 'bg', '') !== '') {
          level.setBackgroundImage(new BackgroundImage(content('bg.png'), 10, 0, 0, 10, 0, 1, 2, opt(tk, 'bg', '') === 'visible'));
        }
        if (tk[0] === 'level') {
          home.addLevel(level);
        }
        break;
      }
      case 'bg': {
        const state = opt(tk, 'state', 'visible');
        const image = state === 'none' ? null : new BackgroundImage(content('bg.png'), 10, 0, 0, 10, 0, 1, 2, state === 'visible');
        if (tk[1] === 'home') {
          home.setBackgroundImage(image);
        } else {
          items.get(tk[1]).setBackgroundImage(image);
        }
        break;
      }
      case 'wall': {
        const w = opt(tk, 'pattern', '') === '' ? new Wall(floatOf(tk[2]), floatOf(tk[3]), floatOf(tk[4]), floatOf(tk[5]), 7.5, 250)
          : new Wall(floatOf(tk[2]), floatOf(tk[3]), floatOf(tk[4]), floatOf(tk[5]), 7.5, 250, texture(opt(tk, 'pattern', '')));
        items.set(itemId(tk[1]), w);
        if (opt(tk, 'arc', '') !== '') {
          w.setArcExtent(floatOf(opt(tk, 'arc', '')));
        }
        if (opt(tk, 'start', '') !== '') {
          w.setWallAtStart(items.get(opt(tk, 'start', '')));
        }
        if (opt(tk, 'end', '') !== '') {
          w.setWallAtEnd(items.get(opt(tk, 'end', '')));
        }
        if (opt(tk, 'left', '') !== '') {
          w.setLeftSideColor(Number(opt(tk, 'left', '')));
        }
        if (opt(tk, 'lefttex', '') !== '') {
          w.setLeftSideTexture(texture(opt(tk, 'lefttex', '')));
        }
        if (opt(tk, 'right', '') !== '') {
          w.setRightSideColor(Number(opt(tk, 'right', '')));
        }
        if (opt(tk, 'righttex', '') !== '') {
          w.setRightSideTexture(texture(opt(tk, 'righttex', '')));
        }
        if (opt(tk, 'top', '') !== '') {
          w.setTopColor(Number(opt(tk, 'top', '')));
        }
        if (opt(tk, 'shin', '') !== '') {
          w.setLeftSideShininess(floatOf(opt(tk, 'shin', '')));
          w.setRightSideShininess(floatOf(opt(tk, 'shin', '')));
        }
        setLevel(w, tk);
        if (opt(tk, 'home', 'yes') !== 'no') {
          home.addWall(w);
        }
        break;
      }
      case 'room': {
        const r = new Room(points(tk[2]));
        items.set(itemId(tk[1]), r);
        if (opt(tk, 'floor', '') !== '') {
          r.setFloorColor(Number(opt(tk, 'floor', '')));
        }
        if (opt(tk, 'floortex', '') !== '') {
          r.setFloorTexture(texture(opt(tk, 'floortex', '')));
        }
        if (opt(tk, 'ceiling', '') !== '') {
          r.setCeilingColor(Number(opt(tk, 'ceiling', '')));
        }
        if (opt(tk, 'ceilingtex', '') !== '') {
          r.setCeilingTexture(texture(opt(tk, 'ceilingtex', '')));
        }
        if (opt(tk, 'shin', '') !== '') {
          r.setFloorShininess(floatOf(opt(tk, 'shin', '')));
          r.setCeilingShininess(floatOf(opt(tk, 'shin', '')));
        }
        setLevel(r, tk);
        if (opt(tk, 'home', 'yes') !== 'no') {
          home.addRoom(r);
        }
        break;
      }
      case 'poly': {
        const p = new Polyline(points(tk[2]));
        items.set(itemId(tk[1]), p);
        if (opt(tk, 'color', '') !== '') {
          p.setColor(Number(opt(tk, 'color', '')));
        }
        if (opt(tk, 'thickness', '') !== '') {
          p.setThickness(floatOf(opt(tk, 'thickness', '')));
        }
        if (opt(tk, 'dash', '') !== '') {
          p.setDashStyle(Polyline.DashStyle[opt(tk, 'dash', '')]);
        }
        setLevel(p, tk);
        if (opt(tk, 'home', 'yes') !== 'no') {
          home.addPolyline(p);
        }
        break;
      }
      case 'label': {
        const l = new Label(text(tk[2]), floatOf(tk[3]), floatOf(tk[4]));
        items.set(itemId(tk[1]), l);
        if (opt(tk, 'color', '') !== '') {
          l.setColor(Number(opt(tk, 'color', '')));
        }
        if (opt(tk, 'style', '') !== '') {
          const vs = opt(tk, 'style', '').split('/');
          l.setStyle(new TextStyle(vs[0] === 'null' ? null : vs[0], floatOf(vs[1]), false, false));
        }
        setLevel(l, tk);
        if (opt(tk, 'home', 'yes') !== 'no') {
          home.addLabel(l);
        }
        break;
      }
      case 'dim': {
        const d = new DimensionLine(floatOf(tk[2]), floatOf(tk[3]), floatOf(tk[4]), floatOf(tk[5]), 20);
        items.set(itemId(tk[1]), d);
        setLevel(d, tk);
        if (opt(tk, 'home', 'yes') !== 'no') {
          home.addDimensionLine(d);
        }
        break;
      }
      case 'camera': {
        const cam = new Camera(floatOf(tk[3]), floatOf(tk[4]), floatOf(tk[5]), floatOf(tk[6]), floatOf(tk[7]), floatOf(tk[8]));
        cam.setName(text(tk[2]));
        items.set(itemId(tk[1]), cam);
        break;
      }
      case 'addprop':
        home.setFurnitureAdditionalProperties(pageArray(page, tk.slice(1).map((name) => new page.ObjectProperty(name))));
        break;
      case 'stored':
        home.setStoredCameras(pageArray(page, tk.slice(1).map((name) => items.get(name))));
        break;
      case 'catalog':
      case 'piece': {
        const kind = tk[2];
        const [w, d, h] = tk.slice(3, 6).map((s) => floatOf(s));
        const movable = opt(tk, 'movable', 'true') === 'true';
        const resizable = opt(tk, 'resizable', 'true') === 'true';
        const catalogId = opt(tk, 'id', null);
        const name = text(opt(tk, 'name', kind === 'door' ? 'Door' : kind === 'light' ? 'Lamp' : 'Chair'));
        const elev = floatOf(opt(tk, 'elev', '0'));
        let catalog;
        if (kind === 'door') {
          catalog = new CatalogDoorOrWindow(name, null, null, w, d, h, elev, movable, 1, 0, pageArray(page, []), null, null, 0, null, null, 0, 0, 1, false);
        } else if (kind === 'light') {
          catalog = new CatalogLight(catalogId, name, null, null, null, null, null, null, null, null, w, d, h, elev, 1, movable, pageArray(page, []), null, null, false, null, null,
            resizable, true, true, true, null, null, null);
        } else if (opt(tk, 'modifiable', 'false') === 'true') {
          catalog = new CatalogPieceOfFurniture(name, null, null, w, d, h, elev, movable, null, null, null, 0, null, null, 0, 0, 1, false);
        } else {
          catalog = new CatalogPieceOfFurniture(catalogId, name, null, null, null, null, null, null, null, null, w, d, h, elev, 1, movable, null, null, false, null, null,
            resizable, true, true, true, null, null, null, null);
        }
        if (tk[0] === 'catalog') {
          items.set(itemId(tk[1]), catalog);
          break;
        }
        const p = kind === 'door' ? new HomeDoorOrWindow(catalog) : kind === 'light' ? new HomeLight(catalog) : new HomePieceOfFurniture(catalog);
        p.setX(floatOf(tk[6]));
        p.setY(floatOf(tk[7]));
        p.setElevation(floatOf(tk[8]));
        p.setAngle(floatOf(tk[9]));
        if (opt(tk, 'name', '') !== '') {
          p.setName(text(opt(tk, 'name', '')));
        }
        if (opt(tk, 'color', '') !== '') {
          p.setColor(Number(opt(tk, 'color', '')));
        }
        if (opt(tk, 'tex', '') !== '') {
          p.setTexture(texture(opt(tk, 'tex', '')));
        }
        if (opt(tk, 'mats', '') !== '') {
          p.setModelMaterials(opt(tk, 'mats', '').split('|').map((part) => {
            const vs = part.split('/');
            return new HomeMaterial(vs[0], vs[1] === 'null' ? null : Number(vs[1]), vs[2] === 'null' ? null : texture(vs[2]), vs[3] === 'null' ? null : floatOf(vs[3]));
          }));
        }
        if (opt(tk, 'shin', '') !== '') {
          p.setShininess(floatOf(opt(tk, 'shin', '')));
        }
        if (opt(tk, 'visible', 'true') !== 'true') {
          p.setVisible(false);
        }
        items.set(itemId(tk[1]), p);
        if (opt(tk, 'home', 'yes') !== 'no') {
          home.addPieceOfFurniture(p);
        }
        setLevel(p, tk);
        break;
      }
      case 'group': {
        const children = tk.slice(2).filter((s) => !s.includes('=')).map((name) => items.get(name));
        for (const p of children) {
          if (Array.from(home.getFurniture()).includes(p)) {
            home.deletePieceOfFurniture(p);
          }
        }
        const g = new HomeFurnitureGroup(pageArray(page, children), 'G');
        items.set(itemId(tk[1]), g);
        if (opt(tk, 'home', 'yes') !== 'no') {
          home.addPieceOfFurniture(g);
        }
        break;
      }
      case 'register':
        prefs.getFurnitureCatalog().add(category, items.get(tk[1]));
        break;
      case 'unregister':
        prefs.getFurnitureCatalog().delete(items.get(tk[1]));
        break;
      case 'regtexture':
        prefs.getTexturesCatalog().add(textureCategory, new CatalogTexture(tk[1], new URLContent(`file:/${tk[1]}.png`), 10, 10));
        break;
      case 'prefs':
        if (opt(tk, 'unit', '') !== '') {
          prefs.setUnit(page.LengthUnit[opt(tk, 'unit', '')]);
        }
        if (opt(tk, 'magnetism', '') !== '') {
          prefs.setMagnetismEnabled(opt(tk, 'magnetism', '') === 'true');
        }
        if (opt(tk, 'editing3d', '') !== '') {
          prefs.setEditingIn3DViewEnabled(opt(tk, 'editing3d', '') === 'true');
        }
        if (opt(tk, 'recent', '') !== '') {
          prefs.setRecentHomes(opt(tk, 'recent', '').split(','));
        }
        if (opt(tk, 'newwall', '') !== '') {
          prefs.setNewWallHeight(floatOf(opt(tk, 'newwall', '')));
        }
        if (opt(tk, 'failwrite', '') !== '') {
          failWrite = opt(tk, 'failwrite', '');
        }
        if (opt(tk, 'libexists', '') !== '') {
          libraryExists = opt(tk, 'libexists', '') === 'true';
        }
        if (opt(tk, 'libfail', '') !== '') {
          failLibrary = opt(tk, 'libfail', '');
        }
        if (opt(tk, 'tip', '') !== '') {
          prefs.setActionTipIgnored(opt(tk, 'tip', ''));
        }
        break;
      case 'select':
        home.setSelectedItems(pageArray(page, tk.slice(1).map((name) => items.get(name))));
        break;
      case 'clip':
        clipboard = tk[1] === 'null' ? null : tk[1] === 'empty' ? [] : tk.slice(1).map((name) => items.get(name));
        break;
      case 'listen': {
        const name = tk[1];
        const listener = (ev) => t.line(`M ${name} ${ev.getPropertyName()} ${v(ev.getOldValue())} ${v(ev.getNewValue())}`);
        const o = target(name);
        listeners.set(name, listener);
        if (o === home) {
          HOME_PROPERTIES.forEach((p) => home.addPropertyChangeListener(p, listener));
        } else if (o === prefs) {
          PREFERENCES_PROPERTIES.forEach((p) => prefs.addPropertyChangeListener(p, listener));
        } else if (o === c.getPlanController()) {
          PLAN_PROPERTIES.forEach((p) => o.addPropertyChangeListener(p, listener));
        } else {
          o.addPropertyChangeListener(listener);
        }
        break;
      }
      case 'homelisten':
        home.addSelectionListener({ selectionChanged: (ev) => t.line(`M selection${args(Array.from(ev.getSelectedItems()))}`) });
        home.addFurnitureListener((ev) => t.line(`M furniture ${ev.getType() === page.CollectionEvent.Type.ADD ? 'ADD' : 'DELETE'} ${id(ev.getItem())} ${ev.getIndex()}`));
        home.addLevelsListener((ev) => t.line(`M levels ${ev.getType() === page.CollectionEvent.Type.ADD ? 'ADD' : 'DELETE'} ${id(ev.getItem())}`));
        break;
      case 'new': {
        const withManager = tk.includes('cm');
        if (tk[1] === 'app') {
          c = withManager ? new HomeController(home, app, factory, manager) : new HomeController(home, app, factory);
        } else {
          c = withManager ? new HomeController(home, prefs, factory, manager) : new HomeController(home, prefs, factory);
        }
        c.getUndoableEditSupport().addUndoableEditListener({
          undoableEditHappened(ev) {
            const edit = ev.getEdit();
            t.line(`U posted ${edit.getPresentationName()} undo=${untrail(edit.getUndoPresentationName())} redo=${untrail(edit.getRedoPresentationName())}`
              + ` significant=${edit.isSignificant()}`);
          },
        });
        break;
      }
      case 'name':
        home.setName(text(tk[1]));
        break;
      case 'version':
        home.setVersion(Number(tk[1]));
        break;
      case 'modified':
        home.setModified(tk[1] === 'true');
        break;
      case 'quiet':
        quiet = tk[1] === 'on';
        break;
      case 'ans':
        answers.set(tk[1], tk[2]);
        break;
      case 'noview':
        noViews.add(tk[1]);
        break;
      case 'hook':
        hooks.set(tk[1], [...(hooks.get(tk[1]) ?? []), tk[2]]);
        break;
      case 'view':
        c.getView();
        break;
      case 'focus':
        c.focusedViewChanged(tk[1] === 'null' ? null : viewNamed(tk[1]));
        break;
      case 'actions': {
        if (tk[1] === 'all') {
          const names = [...enabled.keys()].sort();
          t.line(`ACT true:${names.filter((n) => enabled.get(n)).map((n) => ` ${n}`).join('')}`);
          t.line(`ACT false:${names.filter((n) => !enabled.get(n)).map((n) => ` ${n}`).join('')}`);
        } else {
          t.line(`ACT${[...enabled.keys()].sort().filter((n) => marked.get(n) !== enabled.get(n)).map((n) => ` ${n}=${enabled.get(n)}`).join('')}`);
        }
        marked.clear();
        enabled.forEach((value, key) => marked.set(key, value));
        break;
      }
      case 'mark':
        marked.clear();
        enabled.forEach((value, key) => marked.set(key, value));
        break;
      case 'call': {
        const dot = tk[1].indexOf('.');
        const name = tk[1].slice(0, dot);
        const method = tk[1].slice(dot + 1);
        const result = target(name)[method](...tk.slice(2).flatMap((word) => (word.startsWith('types:') ? parse(word) : [parse(word)])));
        if (result !== undefined) {
          t.line(`R ${v(result)}`);
        }
        break;
      }
      case 'undo':
        c.undo();
        break;
      case 'redo':
        c.redo();
        break;
      case 'state':
        t.line(`S modified=${home.isModified()} saveUndoLevel=${c.saveUndoLevel} notUndoable=${c.notUndoableModifications} name=${v(home.getName())}`
          + ` level=${v(home.getSelectedLevel())} allLevels=${home.isAllLevelsSelection()} mode=${v(c.getPlanController().getMode())} scale=${t.float(planScale)}`
          + ` recent=${v(Array.from(prefs.getRecentHomes()))} magnetism=${prefs.isMagnetismEnabled()} homes=${v(Array.from(app.getHomes()))} ${sel()}`);
        break;
      case 'pieces':
        pieceLines(home.getFurniture(), '');
        break;
      case 'items':
        for (const w of home.getWalls()) {
          t.line(`W ${id(w)} ${t.float(w.getXStart())} ${t.float(w.getYStart())} ${t.float(w.getXEnd())} ${t.float(w.getYEnd())} lvl=${v(w.getLevel())}`
            + ` left=${iv(w.getLeftSideColor())} right=${iv(w.getRightSideColor())} top=${iv(w.getTopColor())} lshin=${t.float(w.getLeftSideShininess())} rshin=${t.float(w.getRightSideShininess())}`
            + ` ltex=${v(w.getLeftSideTexture())} rtex=${v(w.getRightSideTexture())} pattern=${v(w.getPattern())}`);
        }
        for (const r of home.getRooms()) {
          t.line(`R ${id(r)} '${pts(r.getPoints())}' lvl=${v(r.getLevel())} floor=${iv(r.getFloorColor())} ceiling=${iv(r.getCeilingColor())}`
            + ` ftex=${v(r.getFloorTexture())} ctex=${v(r.getCeilingTexture())} fshin=${t.float(r.getFloorShininess())} cshin=${t.float(r.getCeilingShininess())}`);
        }
        for (const p of home.getPolylines()) {
          t.line(`L ${id(p)} '${pts(p.getPoints())}' lvl=${v(p.getLevel())} color=${iv(p.getColor())} thickness=${t.float(p.getThickness())} dash='${Polyline.DashStyle[p.getDashStyle()]}'`);
        }
        for (const l of home.getLabels()) {
          t.line(`B ${id(l)} ${v(l.getText())} ${t.float(l.getX())} ${t.float(l.getY())} lvl=${v(l.getLevel())} color=${iv(l.getColor())}`
            + ` style=${l.getStyle() == null ? 'null' : `${v(l.getStyle().getFontName())}/${t.float(l.getStyle().getFontSize())}`}`);
        }
        for (const d of home.getDimensionLines()) {
          t.line(`D ${id(d)} ${t.float(d.getXStart())} ${t.float(d.getYStart())} ${t.float(d.getXEnd())} ${t.float(d.getYEnd())} lvl=${v(d.getLevel())}`);
        }
        break;
      case 'levels':
        for (const l of home.getLevels()) {
          t.line(`V ${id(l)} ${l.getName()} ${t.float(l.getElevation())} viewable=${l.isViewable()} bg=${l.getBackgroundImage() == null ? 'null' : l.getBackgroundImage().isVisible()}`);
        }
        t.line(`HB ${home.getBackgroundImage() == null ? 'null' : home.getBackgroundImage().isVisible()}`);
        break;
      default:
        throw new Error(`unknown command ${tk[0]}`);
    }
  };
  for (const command of commands) {
    t.act(command, () => exec(command.split(/\s+/)));
  }
  return t.lines;
}
