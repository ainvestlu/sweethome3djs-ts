// The scenarios of tests/unit/fixtures/home-controller-3d/scenarios.txt, played on the core's HomeController3D (viewcontroller wave, plan 3,
// Task 4). The same file is read by the Java program of tests/unit/fixtures/home-controller-3d/java-output.txt (its "#" lines), which plays
// every scenario on the bb90e71 HomeController3D (and a real PlanController) by reflection and prints one section per scenario; the test plays
// it here, with the tracer of wizard-trace.mjs, and compares the lines of each section one by one. A scenario is "@ <name>" and its commands, one
// per line (a fresh home, preferences, undo support and view factory for each):
//   prefs unit <LengthUnit> | editing3D <b> | aerial <b> | observer <b> | maxCameras <n> | magnetism <b>   the preferences' setters (they fire)
//   level <id> <name> <elevation> <floorThickness> <height>      makes a level and adds it to the home
//   wall <id> <xS> <yS> <xE> <yE> <thickness> <height> | room <id> <x,y>... | poly <id> <x,y>... | dim <id> <xS> <yS> <xE> <yE> <offset> [<elevS> <elevE>]
//   label <id> <text> <x> <y> | piece <id> <width> <depth> <height> <x> <y> <elevation> <angle>      makes the item and adds it to the home
//   group <id> <piece id>...         removes the pieces from the home and adds a group of them | remove <id>   deletes an item or a level
//   cam <id> <x> <y> <z> <yaw> <pitch> <fov> | ocam <id> ...    a Camera or an ObserverCamera that is in no home (a stored camera)
//   select <id>...                   the selection of the home ("top" and "obs" are the home's cameras)
//   listen <id>                      prints "M <id> <property> <old> <new>" for each change of the camera, level, item or "env", and of the home's
//                                    CAMERA, STORED_CAMERAS, SELECTED_LEVEL and BASE_PLAN_LOCKED ("home")
//   selectionlisten                  prints "M selection <ids>" at each selection change
//   view 3d|plain | closest <id>|null | world <px> <py> <x> <y> <z>    the view the factory makes, what its getClosestSelectableItemAt answers, and the
//                                    point convertPixelLocationToVirtualWorld answers for a pixel (10 10 10 for any other)
//   new [plan] [null=<name>]...      HomeController3D(home, prefs, factory, null, undo), or with a real PlanController (the 6-parameter constructor); an
//                                    argument named home, plan, prefs, factory or undo after null= is null (the content manager always is)
//   newlevel <id> <name> <elevation> <floorThickness> <height>   makes a level that is not added to the home
//   call <target>.<method> <args>    a call on c (the controller), home, env, prefs, top, obs or an item id; its result prints as "R <value>"
//   observerstate|topstate <method> <args>   a call on the controller's observer or top camera state, its result printing as "R <value>"
//   state | pieces | levels | undo <i> | redo <i>
// A value is null, NaN, a decimal (a Float or float), d:<n> (a double: the Java program passes the float it casts to), c:<hex> (an Integer colour),
// true or false, e:<NAME> (a constant of the enum the method takes), s:<text> (a string, _ is a space), i:<id> (an item), list:<id>,<id> (a List of items).
// An "A" line is printed for each command, an "X" line when it throws. An object the scenario did not name is printed as n1, n2, ... in the order
// it is first printed.
import { pageArray } from './core.mjs';
import { tracer } from './wizard-trace.mjs';
import { readScenarios, undoRecorder } from './scenario-common.mjs';

export { readScenarios };

const VIEW = 'com.eteks.sweethome3d.viewcontroller.View';

/** The lines the core prints for the <code>commands</code> of one scenario, in the Java program's format. */
export function playScenario(page, commands, makePreferences) {
  const t = tracer(page);
  const { HomeController3D, PlanController, Home, Wall, Room, Polyline, DimensionLine, Label, Level, Camera, ObserverCamera, CatalogPieceOfFurniture,
    HomePieceOfFurniture, HomeFurnitureGroup } = page;
  const items = new Map([['top', null], ['obs', null]]);
  const home = new Home();
  items.set('top', home.getTopCamera());
  items.set('obs', home.getObserverCamera());
  items.set('home', home);
  items.set('env', home.getEnvironment());
  const prefs = makePreferences(t);
  items.set('prefs', prefs);
  const extra = new Map();
  const { undo, edits } = undoRecorder(page, t);
  const views = { kind: '3d', closest: null, world: new Map() };
  let c = null;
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
  /** A value as the program prints it; <code>kind</code> 'long' prints a number as an integer and 'lens' as a Camera.Lens constant. */
  const v = (o, kind = 'float') => {
    if (o == null) {
      return 'null';
    } else if (typeof o === 'boolean') {
      return String(o);
    } else if (typeof o === 'number') {
      return kind === 'long' ? String(o) : kind === 'lens' ? Camera.Lens[o] : t.float(o);
    } else if (typeof o === 'string') {
      return `'${o}'`;
    } else if (Array.isArray(o)) {
      return `[${o.map((e) => v(e)).join(typeof o[0] === 'number' ? ', ' : ',')}]`;
    } else if (typeof o.name === 'function') {
      return o.name();
    }
    return id(o);
  };
  const cam = (camera) => {
    const time = camera.getTime();
    return `${camera instanceof ObserverCamera ? 'ObserverCamera' : 'Camera'}(${t.float(camera.getX())} ${t.float(camera.getY())} ${t.float(camera.getZ())}`
      + ` ${t.float(camera.getYaw())} ${t.float(camera.getPitch())} ${t.float(camera.getFieldOfView())} ${time < 1e12 ? `time=${time}` : 'time=midday'}`
      + ` ${Camera.Lens[camera.getLens()]} ${v(camera.getRenderer())} ${v(camera.getName())})`;
  };
  const pieceLine = (p) => `${id(p)} ${t.float(p.getX())} ${t.float(p.getY())} ${t.float(p.getElevation())} ${t.float(p.getAngle())} vis=${p.isVisible()} lvl=${v(p.getLevel())}`;
  const showPixel = (n) => (Object.is(n, -0) ? '-0' : String(n));
  const ifaces = (kind) => (kind === '3d' ? [`${VIEW}3D`, VIEW] : [VIEW]);
  const ENUMS = () => ({ setLens: Camera.Lens, pressMouse: page.View.PointerType });
  const parse = (tk, method) => {
    if (tk === 'null') {
      return null;
    } else if (tk.startsWith('d:')) {
      return Number(tk.slice(2));
    } else if (tk.startsWith('c:')) {
      return parseInt(tk.slice(2), 16) | 0;
    } else if (tk === 'true' || tk === 'false') {
      return tk === 'true';
    } else if (tk.startsWith('e:')) {
      return ENUMS()[method][tk.slice(2)];
    } else if (tk.startsWith('s:')) {
      return tk.slice(2).replace(/_/g, ' ');
    } else if (tk.startsWith('i:')) {
      return items.get(tk.slice(2));
    } else if (tk.startsWith('list:')) {
      return pageArray(page, tk.length > 5 ? tk.slice(5).split(',').map((name) => items.get(name)) : []);
    } else if (method === 'setTime' || method === 'storeCamera' || method === 'setName' || method === 'setRenderer') {
      return method === 'setTime' ? Number(tk) : tk;
    }
    return page.Float.parseFloat(tk);
  };
  const factory = (() => {
    const target = {};
    target.constructor = { __interfaces: ['com.eteks.sweethome3d.viewcontroller.ViewFactory'] };
    return new Proxy(target, {
      get(object, name) {
        if (typeof name !== 'string' || !name.startsWith('create')) {
          return object[name];
        }
        return (...args) => {
          t.line(`F ${[name, ...args.map((a) => (a != null && typeof a.getView === 'function' ? 'controller' : a instanceof page.UserPreferences ? 'preferences'
            : a instanceof Home ? 'home' : String(a)))].join(' ')}`);
          const label = `${name.replace('create', '').replace('View', '')}-view`;
          if (name === 'createView3D') {
            class View3DDouble {
              getClosestSelectableItemAt(px, py) {
                t.line(`V closest ${showPixel(px)} ${showPixel(py)}`);
                return views.closest;
              }
              convertPixelLocationToVirtualWorld(px, py) {
                t.line(`V world ${showPixel(px)} ${showPixel(py)}`);
                const w = views.world.get(`${px},${py}`);
                return w == null ? [10, 10, 10] : [...w];
              }
              displayView(parent) {
                t.line(`V displayView ${v(parent)}`);
              }
            }
            View3DDouble.__interfaces = ifaces(views.kind);
            return new View3DDouble();
          } else if (name === 'createPlanView') {
            return new Proxy({}, {
              get(object, method) {
                if (method === 'name' || typeof method !== 'string') {
                  return undefined;
                } else if (method === 'getScale') {
                  return () => 1;
                } else if (method === 'isFurnitureSizeInPlanSupported') {
                  return () => true;
                } else if (typeof method === 'string' && /^(is|can)/.test(method)) {
                  return () => false;
                } else if (typeof method === 'string' && /^(get.*Length|convert.*|getPrintPreferredScale)/.test(method)) {
                  return () => 0;
                } else if (typeof method === 'string' && /^get/.test(method)) {
                  return () => null;
                }
                return () => {};
              },
            });
          }
          return { displayView: (parent) => t.line(`V displayView ${label} ${v(parent)}`) };
        };
      },
    });
  })();
  const exec = (tk) => {
    switch (tk[0]) {
      case 'prefs':
        if (tk[1] === 'unit') {
          prefs.setUnit(page.LengthUnit[tk[2]]);
        } else if (tk[1] === 'editing3D') {
          prefs.setEditingIn3DViewEnabled(tk[2] === 'true');
        } else if (tk[1] === 'aerial') {
          prefs.setAerialViewCenteredOnSelectionEnabled(tk[2] === 'true');
        } else if (tk[1] === 'observer') {
          prefs.setObserverCameraSelectedAtChange(tk[2] === 'true');
        } else if (tk[1] === 'maxCameras') {
          prefs.max = Number(tk[2]);
        } else {
          prefs.setMagnetismEnabled(tk[2] === 'true');
        }
        break;
      case 'newlevel': {
        items.set(tk[1], new Level(tk[2], ...tk.slice(3).map((s) => page.Float.parseFloat(s))));
        break;
      }
      case 'level': {
        const level = new Level(tk[2], ...tk.slice(3).map((s) => page.Float.parseFloat(s)));
        items.set(tk[1], level);
        home.addLevel(level);
        break;
      }
      case 'wall': {
        const w = new Wall(...tk.slice(2).map((s) => page.Float.parseFloat(s)));
        items.set(tk[1], w);
        home.addWall(w);
        break;
      }
      case 'room':
      case 'poly': {
        const points = pageArray(page, tk.slice(2).map((p) => pageArray(page, p.split(',').map((s) => page.Float.parseFloat(s)))));
        if (tk[0] === 'room') {
          const r = new Room(points);
          items.set(tk[1], r);
          home.addRoom(r);
        } else {
          const p = new Polyline(points);
          items.set(tk[1], p);
          home.addPolyline(p);
        }
        break;
      }
      case 'dim': {
        const n = tk.slice(2).map((s) => page.Float.parseFloat(s));
        const d = n.length > 5 ? new DimensionLine(n[0], n[1], n[5], n[2], n[3], n[6], n[4]) : new DimensionLine(...n);
        items.set(tk[1], d);
        home.addDimensionLine(d);
        break;
      }
      case 'label': {
        const l = new Label(tk[2].replace(/_/g, ' '), page.Float.parseFloat(tk[3]), page.Float.parseFloat(tk[4]));
        items.set(tk[1], l);
        home.addLabel(l);
        break;
      }
      case 'piece': {
        const n = tk.slice(2).map((s) => page.Float.parseFloat(s));
        const p = new HomePieceOfFurniture(new CatalogPieceOfFurniture('Chair', null, null, n[0], n[1], n[2], 0, true, null, null, null, 0, null, null, 0, 0, 1, false));
        p.setX(n[3]);
        p.setY(n[4]);
        p.setElevation(n[5]);
        p.setAngle(n[6]);
        items.set(tk[1], p);
        home.addPieceOfFurniture(p);
        break;
      }
      case 'group': {
        const children = tk.slice(2).map((name) => items.get(name));
        for (const p of children) {
          home.deletePieceOfFurniture(p);
        }
        const g = new HomeFurnitureGroup(pageArray(page, children), 'G');
        items.set(tk[1], g);
        home.addPieceOfFurniture(g);
        break;
      }
      case 'remove': {
        const o = items.get(tk[1]);
        const remove = [[Wall, 'deleteWall'], [Room, 'deleteRoom'], [Polyline, 'deletePolyline'], [DimensionLine, 'deleteDimensionLine'],
          [Label, 'deleteLabel'], [HomePieceOfFurniture, 'deletePieceOfFurniture'], [Level, 'deleteLevel']].find(([type]) => o instanceof type);
        home[remove[1]](o);
        break;
      }
      case 'cam':
      case 'ocam': {
        const n = tk.slice(2).map((s) => page.Float.parseFloat(s));
        items.set(tk[1], tk[0] === 'cam' ? new Camera(...n) : new ObserverCamera(...n));
        break;
      }
      case 'select':
        home.setSelectedItems(pageArray(page, tk.slice(1).map((name) => items.get(name))));
        break;
      case 'listen': {
        const listener = (ev) => {
          const kind = { TIME: 'long', LENS: 'lens' }[ev.getPropertyName()] ?? 'float';
          t.line(`M ${tk[1]} ${ev.getPropertyName()} ${v(ev.getOldValue(), kind)} ${v(ev.getNewValue(), kind)}`);
        };
        if (items.get(tk[1]) === home) {
          for (const name of ['CAMERA', 'STORED_CAMERAS', 'SELECTED_LEVEL', 'BASE_PLAN_LOCKED']) {
            home.addPropertyChangeListener(name, listener);
          }
        } else {
          items.get(tk[1]).addPropertyChangeListener(listener);
        }
        break;
      }
      case 'selectionlisten':
        home.addSelectionListener({ selectionChanged: (ev) => t.line(`M selection${ev.getSelectedItems().map((s) => ` ${id(s)}`).join('')}`) });
        break;
      case 'view':
        views.kind = tk[1];
        break;
      case 'closest':
        views.closest = tk[1] === 'null' ? null : items.get(tk[1]);
        break;
      case 'world':
        views.world.set(`${tk[1]},${tk[2]}`, tk.slice(3).map((s) => page.Float.parseFloat(s)));
        break;
      case 'new': {
        const nulls = tk.slice(1).filter((word) => word.startsWith('null=')).map((word) => word.slice(5));
        const orNull = (name, value) => (nulls.includes(name) ? null : value);
        if (tk.includes('plan')) {
          const pc = nulls.includes('plan') ? null : new PlanController(home, prefs, factory, null, undo);
          // the calls the 3D controller makes on the plan controller print as "PC ..." lines, as the Java program's subclass prints them
          const trace = { pressMouse$float$float$int$boolean$boolean$boolean$boolean: 'pressMouse', moveMouse: 'moveMouse', releaseMouse: 'releaseMouse',
            setFeedbackDisplayed: 'setFeedbackDisplayed', escape: 'escape', toggleMagnetism: 'toggleMagnetism', setAlignmentActivated: 'setAlignmentActivated',
            setDuplicationActivated: 'setDuplicationActivated', modifySelectedItem: 'modifySelectedItem', setState: 'setState' };
          let depth = 0;
          for (const [method, label] of pc === null ? [] : Object.entries(trace)) {
            const original = pc[method].bind(pc);
            pc[method] = (...args) => {
              if (depth === 0) {
                const shown = args.map((a, i) => (typeof a === 'number' ? (i < 2 && /^(pressMouse|moveMouse|releaseMouse)$/.test(label) ? t.float(a) : String(a))
                  : typeof a === 'boolean' ? String(a) : a.constructor.name));
                t.line(`PC ${[label, ...shown].join(' ')}`);
              }
              depth += 1;
              try {
                return original(...args);
              } finally {
                depth -= 1;
              }
            };
          }
          c = new HomeController3D(orNull('home', home), pc, orNull('prefs', prefs), orNull('factory', factory), null, orNull('undo', undo));
        } else {
          c = new HomeController3D(orNull('home', home), orNull('prefs', prefs), orNull('factory', factory), null, orNull('undo', undo));
        }
        break;
      }
      case 'call': {
        const dot = tk[1].indexOf('.');
        const name = tk[1].slice(0, dot);
        const method = tk[1].slice(dot + 1);
        const target = name === 'c' ? c : items.get(name);
        const result = target[method](...tk.slice(2).map((s) => parse(s, method)));
        if (result !== undefined) {
          t.line(`R ${v(result)}`);
        }
        break;
      }
      case 'observerstate':
      case 'topstate': {
        const result = (tk[0] === 'topstate' ? c.getTopCameraState() : c.getObserverCameraState())[tk[1]](...tk.slice(2).map((s) => parse(s, tk[1])));
        if (result !== undefined) {
          t.line(`R ${v(result)}`);
        }
        break;
      }
      case 'state':
        t.line(`S cam=${id(home.getCamera())} top=${cam(home.getTopCamera())} obs=${cam(home.getObserverCamera())} stored=[${home.getStoredCameras()
          .map((s) => `${id(s)}:${cam(s)}`).join(', ')}] SEL${home.getSelectedItems().map((s) => ` ${id(s)}`).join('')}`);
        break;
      case 'pieces':
        for (const p of home.getFurniture()) {
          t.line(`P ${pieceLine(p)}`);
          if (p instanceof HomeFurnitureGroup) {
            for (const child of p.getAllFurniture()) {
              t.line(`P  ${pieceLine(child)}`);
            }
          }
        }
        break;
      case 'levels':
        for (const l of home.getLevels()) {
          t.line(`L ${id(l)} ${t.float(l.getElevation())} viewable=${l.isViewable()} visible=${l.isVisible()}`);
        }
        break;
      case 'undo':
        edits[Number(tk[1])].undo();
        break;
      default:
        edits[Number(tk[1])].redo();
    }
  };
  for (const command of commands) {
    t.act(command, () => exec(command.split(/\s+/)));
  }
  return t.lines;
}
