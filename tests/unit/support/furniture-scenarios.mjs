// The scenarios of tests/unit/fixtures/furniture-controller/scenarios.txt, played on the core's FurnitureController (viewcontroller wave, plan 3,
// Task 5). The same file is read by the Java program of tests/unit/fixtures/furniture-controller/java-output.txt (its "#" lines), which plays
// every scenario on the bb90e71 FurnitureController by reflection and prints one section per scenario; the test plays it here, with the tracer
// of wizard-trace.mjs, and compares the lines of each section one by one. A scenario is "@ <name>" and its commands, one per line (a fresh home,
// preferences, undo support and view factory for each):
//   level <id> <name> <elevation> <floorThickness> <height>   makes a level and adds it to the home (newlevel: not added)
//   catalog <id> <kind> <w> <d> <h> [drop=<f>] [movable=<b>] [prop:<k>=<v>]...   a catalog piece of kind plain, door, light or shelf
//   piece <id> <kind> <w> <d> <h> <x> <y> <elevation> <angle> [drop=..] [movable=..] [level=<id>] [visible=<b>] [pitch=<f>] [roll=<f>] [home=no]
//                                   makes the home piece of such a catalog piece and adds it to the home (home=no: not added)
//   make <id> <catalog id>          c.createHomePieceOfFurniture(catalog piece), not added to the home
//   group <id> <piece id>... [in=<group id>]   removes the pieces from the home and adds a group of them (to the given group when in= names one)
//   select <id>...                  the selection of the home
//   listen <id>                     prints "M <id> <property> <old> <new>" for each change of the piece, or of the home's sort, visible properties,
//                                   base plan lock, selected level and all-levels selection ("home")
//   selectionlisten | furniturelisten   prints "M selection <ids>" and "M furniture ADD|DELETE <id> <index>"
//   alignsides <piece> <lead> <true|false> <sideDistance>   the private static alignPieceOfFurnitureAlongSides with the lead piece's front (true) or back line and
//                                   the center line of the side by side alignment
//   addprop <name>...               the additional properties of the home's furniture
//   immovable <id> | undeletable <id>   the controller's hooks answer false for the piece
//   new [3] [null=<home|prefs|factory|undo>]...   FurnitureController(home, prefs, factory, null, undo), or the 3-argument constructor
//   call <target>.<method> <args>   a call on c (the controller), home, prefs or an item id; its result prints as "R <value>"
//   state | pieces | undo <i> | redo <i>
// A value is null (the String shape of an overloaded method), NaN, a decimal (a Float or float), d:<n> (a double: the Java program passes the float it casts to), true or false,
// e:<NAME> (a constant of the enum the method takes), s:<text> (a string, _ is a space), i:<id> (an item), list:<id>,<id> (a List of items),
// strs:<a>,<b> (a List of strings), enums:<A>,<B> (a List of the enum's constants). An "A" line is printed for each command, an "X" line when it throws. An object the scenario did not name is
// printed as n1, n2, ... in the order it is first printed.
import { pageArray } from './core.mjs';
import { tracer } from './wizard-trace.mjs';
import { readScenarios, undoRecorder } from './scenario-common.mjs';

export { readScenarios };

/** The lines the core prints for the <code>commands</code> of one scenario, in the Java program's format. */
export function playScenario(page, commands, makePreferences) {
  const t = tracer(page);
  const { FurnitureController, Home, Level, CatalogPieceOfFurniture, CatalogDoorOrWindow, CatalogLight, CatalogShelfUnit, HomePieceOfFurniture, HomeDoorOrWindow, HomeLight, HomeShelfUnit, ObjectProperty,
    HomeFurnitureGroup, CollectionEvent } = page;
  const items = new Map();
  const home = new Home();
  items.set('home', home);
  const prefs = makePreferences();
  items.set('prefs', prefs);
  const extra = new Map();
  const { undo, edits } = undoRecorder(page, t);
  let c = null;
  class Ctl extends FurnitureController {
    immovable = new Set();
    undeletable = new Set();
    isPieceOfFurnitureMovable(piece) {
      return !this.immovable.has(piece);
    }
    isPieceOfFurnitureDeletable(piece) {
      return !this.undeletable.has(piece);
    }
  }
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
    } else if (Array.isArray(o)) {
      return `[${o.map((e) => v(e)).join(',')}]`;
    } else if (typeof o.toArray === 'function' && typeof o.iterator === 'function') {
      // a Set of the core (getPropertyNames): the program prints a collection as the list of its elements
      return v(o.toArray());
    }
    return id(o);
  };
  const pieceLine = (p) => `${id(p)} ${t.float(p.getX())} ${t.float(p.getY())} ${t.float(p.getElevation())} ${t.float(p.getAngle())} vis=${p.isVisible()} lvl=${v(p.getLevel())} mov=${p.isMovable()}`;
  const tree = (list, indent) => {
    for (const p of list) {
      t.line(`P${indent} ${pieceLine(p)}`);
      if (p instanceof HomeFurnitureGroup) {
        tree(p.getFurniture(), `${indent} `);
      }
    }
  };
  const sel = () => `SEL${home.getSelectedItems().map((s) => ` ${id(s)}`).join('')}`;
  const parse = (tk) => {
    if (tk === 'null') {
      return null;
    } else if (tk.startsWith('d:')) {
      return Number(tk.slice(2));
    } else if (tk === 'true' || tk === 'false') {
      return tk === 'true';
    } else if (tk.startsWith('e:')) {
      return tk.slice(2);
    } else if (tk.startsWith('s:')) {
      return tk.slice(2).replace(/_/g, ' ');
    } else if (tk.startsWith('i:')) {
      return items.get(tk.slice(2));
    } else if (tk.startsWith('list:')) {
      return pageArray(page, tk.length > 5 ? tk.slice(5).split(',').map((name) => items.get(name)) : []);
    } else if (tk.startsWith('strs:') || tk.startsWith('enums:')) {
      const head = tk.indexOf(':') + 1;
      return pageArray(page, tk.length > head ? tk.slice(head).split(',') : []);
    } else if (/^-?[0-9]|^NaN$/.test(tk)) {
      return page.Float.parseFloat(tk);
    }
    return tk;
  };
  const opt = (tk, key, fallback) => {
    const found = tk.find((word) => word.startsWith(`${key}=`));
    return found === undefined ? fallback : found.slice(key.length + 1);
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
          return { displayView: (parent) => t.line(`V displayView ${label} ${v(parent)}`) };
        };
      },
    });
  })();
  const exec = (tk) => {
    switch (tk[0]) {
      case 'newlevel':
      case 'level': {
        const level = new Level(tk[2], ...tk.slice(3).map((s) => page.Float.parseFloat(s)));
        items.set(tk[1], level);
        if (tk[0] === 'level') {
          home.addLevel(level);
        }
        break;
      }
      case 'catalog':
      case 'piece': {
        const kind = tk[2];
        const [w, d, h] = tk.slice(3, 6).map((s) => page.Float.parseFloat(s));
        const drop = page.Float.parseFloat(opt(tk, 'drop', '1'));
        const movable = opt(tk, 'movable', 'true') === 'true';
        const properties = {};
        for (const word of tk.slice(6).filter((s) => s.startsWith('prop:'))) {
          properties[word.slice(5, word.indexOf('='))] = word.slice(word.indexOf('=') + 1);
        }
        let catalog;
        if (kind === 'door') {
          catalog = new CatalogDoorOrWindow('Door', null, null, w, d, h, 0, movable, 1, 0, pageArray(page, []), null, null, 0, null, null, 0, 0, 1, false);
        } else if (kind === 'light') {
          catalog = new CatalogLight(null, 'Lamp', null, null, null, null, null, null, null, null, w, d, h, 0, drop, movable, pageArray(page, []), null, null, false, null, null,
            true, true, true, true, null, null, null);
        } else if (kind === 'shelf') {
          catalog = new CatalogShelfUnit(null, 'Shelf', null, null, null, null, null, null, null, null, null, w, d, h, 0, drop, [30], null, movable, null, null, 0, null,
            null, true, true, true, true, null, null, null, properties, null);
        } else {
          catalog = new CatalogPieceOfFurniture(null, 'Chair', null, null, null, null, null, null, null, null, w, d, h, 0, drop, movable, null, null, false, null, null,
            true, true, true, true, null, null, null, properties);
        }
        if (tk[0] === 'catalog') {
          items.set(tk[1], catalog);
          break;
        }
        const p = kind === 'door' ? new HomeDoorOrWindow(catalog) : kind === 'light' ? new HomeLight(catalog) : kind === 'shelf' ? new HomeShelfUnit(catalog) : new HomePieceOfFurniture(catalog);
        p.setX(page.Float.parseFloat(tk[6]));
        p.setY(page.Float.parseFloat(tk[7]));
        p.setElevation(page.Float.parseFloat(tk[8]));
        p.setAngle(page.Float.parseFloat(tk[9]));
        if (opt(tk, 'pitch', '') !== '') {
          p.setPitch(page.Float.parseFloat(opt(tk, 'pitch', '')));
        }
        if (opt(tk, 'roll', '') !== '') {
          p.setRoll(page.Float.parseFloat(opt(tk, 'roll', '')));
        }
        if (opt(tk, 'visible', 'true') !== 'true') {
          p.setVisible(false);
        }
        items.set(tk[1], p);
        if (opt(tk, 'home', 'yes') !== 'no') {
          home.addPieceOfFurniture(p);
        }
        if (opt(tk, 'level', '') !== '') {
          p.setLevel(items.get(opt(tk, 'level', '')));
        }
        break;
      }
      case 'make':
        items.set(tk[1], c.createHomePieceOfFurniture(items.get(tk[2])));
        break;
      case 'group': {
        const children = tk.slice(2).filter((s) => !s.includes('=')).map((name) => items.get(name));
        for (const p of children) {
          home.deletePieceOfFurniture(p);
        }
        const g = new HomeFurnitureGroup(pageArray(page, children), 'G');
        items.set(tk[1], g);
        if (opt(tk, 'in', '') === '') {
          home.addPieceOfFurniture(g);
        } else {
          const parent = items.get(opt(tk, 'in', ''));
          home.addPieceOfFurnitureToGroup(g, parent, parent.getFurniture().length);
        }
        break;
      }
      case 'select':
        home.setSelectedItems(pageArray(page, tk.slice(1).map((name) => items.get(name))));
        break;
      case 'listen': {
        const o = items.get(tk[1]);
        const listener = (ev) => t.line(`M ${tk[1]} ${ev.getPropertyName()} ${v(ev.getOldValue())} ${v(ev.getNewValue())}`);
        if (o === home) {
          for (const name of ['FURNITURE_SORTED_PROPERTY', 'FURNITURE_DESCENDING_SORTED', 'FURNITURE_VISIBLE_PROPERTIES', 'BASE_PLAN_LOCKED', 'SELECTED_LEVEL',
            'ALL_LEVELS_SELECTION']) {
            home.addPropertyChangeListener(name, listener);
          }
        } else {
          o.addPropertyChangeListener(listener);
        }
        break;
      }
      case 'selectionlisten':
        home.addSelectionListener({ selectionChanged: (ev) => t.line(`M selection${ev.getSelectedItems().map((s) => ` ${id(s)}`).join('')}`) });
        break;
      case 'furniturelisten':
        home.addFurnitureListener((ev) => t.line(`M furniture ${ev.getType() === CollectionEvent.Type.ADD ? 'ADD' : 'DELETE'} ${id(ev.getItem())} ${ev.getIndex()}`));
        break;
      case 'alignsides': {
        const { Line2D } = page.java.awt.geom;
        const lead = items.get(tk[2]);
        const pts = lead.getPoints();
        const front = new Line2D.Float(pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
        const back = new Line2D.Float(pts[0][0], pts[0][1], pts[1][0], pts[1][1]);
        const center = new Line2D.Float(lead.getX(), lead.getY(), Math.fround(pts[0][0] + pts[1][0]) / 2, Math.fround(pts[0][1] + pts[1][1]) / 2);
        FurnitureController.alignPieceOfFurnitureAlongSides(items.get(tk[1]), lead, tk[3] === 'true' ? front : back, tk[3] === 'true', center, page.Float.parseFloat(tk[4]));
        break;
      }
      case 'addprop':
        home.setFurnitureAdditionalProperties(pageArray(page, tk.slice(1).map((name) => new ObjectProperty(name))));
        break;
      case 'immovable':
        c.immovable.add(items.get(tk[1]));
        break;
      case 'undeletable':
        c.undeletable.add(items.get(tk[1]));
        break;
      case 'new': {
        const nulls = tk.slice(1).filter((word) => word.startsWith('null=')).map((word) => word.slice(5));
        const orNull = (name, value) => (nulls.includes(name) ? null : value);
        c = tk.includes('3') ? new Ctl(orNull('home', home), orNull('prefs', prefs), orNull('factory', factory))
          : new Ctl(orNull('home', home), orNull('prefs', prefs), orNull('factory', factory), null, orNull('undo', undo));
        break;
      }
      case 'call': {
        const dot = tk[1].indexOf('.');
        const name = tk[1].slice(0, dot);
        const method = tk[1].slice(dot + 1);
        const target = name === 'c' ? c : items.get(name);
        // the private shapes of Java's overloads have a name of their own in the JS edition (docs/AUDIT.md, form 3: <name>With<Param>)
        const jsMethod = { 'getSurroundingFurniture/4': 'getSurroundingFurnitureWithIgnoredFurniture',
          'getHighestSurroundingPieceOfFurniture/2': 'getHighestSurroundingPieceOfFurnitureWithIgnoredFurniture' }[`${method}/${tk.length - 2}`] ?? method;
        const result = target[jsMethod](...tk.slice(2).map(parse));
        if (result !== undefined) {
          t.line(`R ${v(result)}`);
        }
        break;
      }
      case 'state':
        t.line(`S sorted=${v(home.getFurnitureSortedPropertyName())} desc=${home.isFurnitureDescendingSorted()} visible=${v(home.getFurnitureVisiblePropertyNames())}`
          + ` locked=${home.isBasePlanLocked()} allLevels=${home.isAllLevelsSelection()} level=${v(home.getSelectedLevel())} ${sel()}`);
        break;
      case 'pieces':
        tree(home.getFurniture(), '');
        break;
      case 'undo':
      case 'redo': {
        // the Java program takes the edit from an ArrayList: an index past the posted edits is its IndexOutOfBoundsException
        const edit = edits[Number(tk[1])];
        if (edit === undefined) {
          throw Object.assign(new Error(`Index ${tk[1]} out of bounds for length ${edits.length}`), { __classes: ['', 'java.lang.IndexOutOfBoundsException'] });
        }
        if (tk[0] === 'undo') {
          edit.undo();
        } else {
          edit.redo();
        }
        break;
      }
      default:
        throw new Error(`unknown command ${tk[0]}`);
    }
  };
  for (const command of commands) {
    t.act(command, () => exec(command.split(/\s+/)));
  }
  return t.lines;
}
