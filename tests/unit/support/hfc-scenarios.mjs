// The scenarios of tests/unit/fixtures/home-furniture-controller/scenarios.txt, played on the core's HomeFurnitureController (viewcontroller wave,
// plan 3, Task 6). The same file is read by the Java program of tests/unit/fixtures/home-furniture-controller/java-output.txt (its "#" lines), which
// plays every scenario on the bb90e71 HomeFurnitureController by reflection and prints one section per scenario; the test plays it here, with the
// tracer of wizard-trace.mjs, and compares the lines of each section one by one. A scenario is "@ <name>" and its commands, one per line (a fresh
// home, preferences, undo support and view factory for each):
//   catalog <id> <kind> <w> <d> <h> [id=<catalog id>] [movable=<b>] [resizable=<b>] [deformable=<b>] [texturable=<b>] [rotatable=<b>] [wdd=<b>]
//           [icon=<name>] [model=<name>] [creator=<s>] [staircase=<shape>] [prop:<k>=<v>]...   a catalog piece of kind plain, door, light or shelf
//   piece <id> <kind> <w> <d> <h> <x> <y> <elevation> <angle> [same options] [home=no] [level=<id>]   the home piece of such a catalog piece, added to the home
//   copy <new id> <id>              a new home piece made from the piece (HomePieceOfFurniture(piece)), added to the home
//   register <catalog id>           the catalog piece is in the furniture catalog of the preferences
//   prefs [cur=<code|null>] [vat=<b>] [vatpct=<decimal|null>]   the preferences' currency, VAT switch and default VAT percentage (silently)
//   group <id> <piece id>...        removes the pieces from the home and adds a group of them
//   select <id>... | sel            the selection of the home | prints "SEL <ids>"
//   shared <piece> <shininess>      setShininess with the Float box shared by every use of that text (Java compares the boxes of two pieces' shininess by identity)
//   unlisten <id>                   removes the listener of the controller that "listen <id>" added
//   listen <id>                     prints "M <id> <property> <old> <new>" for each change of the controller (c), the texture controller (tc), the model
//                                   materials controller (mm) or a piece
//   addprop <name>[:<TYPE>]...      the additional properties of the home's furniture
//   new [cm] [null=<home|prefs|factory|undo>]...   HomeFurnitureController(home, prefs, factory, undo), or with cm the five-argument constructor
//   call <target>.<method> <args>   a call on c, tc, mm, home, prefs or an item id; its result prints as "R <value>"
//   state | show <id>...            "C ..." the controller's properties | "Q <id> ..." a piece's
//   undo <i> | redo <i>             the i-th edit posted
// A value is null, NaN, a decimal (a Float or float, an int for an Integer), d:<n> (a double: the Java program passes the float it casts to), true or false,
// e:<Enum>.<NAME> (a constant of FurniturePaint, FurnitureShininess or FurnitureHorizontalAxis), b:<n> (a BigDecimal), s:<text> (a string, _ is a space), i:<id>
// (an item), list:<id>,<id>, content:<name>, tex:<name> | tex2:<name> (a HomeTexture, tex2 a second equal one), trs:<name>@<12 floats>|... (Transformations),
// sashes:<x>,<y>,<w>,<start>,<end>|..., mats:<name>/<color>/<texture name>/<shininess>|..., rot:<9 floats>. An "A" line is printed for each command, an
// "X" line when it throws. An object the scenario did not name is printed as n1, n2, ... in the order it is first printed.
import { pageArray } from './core.mjs';
import { tracer } from './wizard-trace.mjs';
import { idNamer, readScenarios, undoRecorder } from './scenario-common.mjs';

export { readScenarios };

/** A text of a scenario: _ is a space, %XXXX the character of that code. */
const text = (word) => word.replace(/_/g, ' ').replace(/%([0-9A-F]{4})/g, (_, code) => String.fromCharCode(parseInt(code, 16)));
const PROPERTIES = ['ICON', 'NAME', 'NAME_VISIBLE', 'DESCRIPTION', 'ADDITIONAL_PROPERTIES', 'PRICE', 'VALUE_ADDED_TAX_PERCENTAGE', 'X', 'Y', 'ELEVATION',
  'BASE_PLAN_ITEM', 'ANGLE', 'ANGLE_IN_DEGREES', 'ROLL', 'PITCH', 'HORIZONTAL_AXIS', 'WIDTH', 'DEPTH', 'HEIGHT', 'PROPORTIONAL', 'COLOR', 'PAINT', 'SHININESS',
  'VISIBLE', 'MODEL_MIRRORED', 'MODEL_TRANSFORMATIONS', 'LIGHT_POWER', 'RESIZABLE', 'DEFORMABLE', 'TEXTURABLE'];
// the properties and getters whose value is a Java Integer, and the enum a value of the others belongs to
const INTEGERS = new Set(['ANGLE_IN_DEGREES', 'COLOR', 'getAngleInDegrees', 'getColor', 'getModelFlags']);
const ENUMS = { PAINT: 'FurniturePaint', getPaint: 'FurniturePaint', SHININESS: 'FurnitureShininess', getShininess: 'FurnitureShininess',
  HORIZONTAL_AXIS: 'FurnitureHorizontalAxis', getHorizontalAxis: 'FurnitureHorizontalAxis' };

/** The harness's <code>dec</code> (java-output.txt): zero is 0, else the digits without trailing zeros, in plain form. */
const decimal = (value) => {
  const plain = value.toPlainString();
  return value.compareTo(new (value.constructor)('0')) === 0 ? '0' : plain.includes('.') ? plain.replace(/\.?0+$/, '') : plain;
};

/** The lines the core prints for the <code>commands</code> of one scenario, in the Java program's format. */
export function playScenario(page, commands, { exactDecimals = false } = {}) {
  // the Java program's printer drops the scale of a decimal; a test of the scale asks for BigDecimal.toString
  const printDecimal = exactDecimals ? (value) => value.toString() : decimal;
  const t = tracer(page);
  const { HomeFurnitureController, Home, Level, CatalogPieceOfFurniture, CatalogDoorOrWindow, CatalogLight, CatalogShelfUnit, HomePieceOfFurniture,
    HomeDoorOrWindow, HomeLight, HomeShelfUnit, ObjectProperty, HomeFurnitureGroup, FurnitureCatalog, FurnitureCategory, Sash, Transformation, HomeMaterial,
    HomeTexture, CatalogTexture, URLContent, Floats } = page;
  const { BigDecimal } = page;
  // what the controller prints with System.out.println, the page's console.info, is a line of the scenario
  page.console = { info: (message) => message.split('\n').forEach((line) => t.line(line)) };
  const items = new Map();
  const home = new Home();
  items.set('home', home);
  const category = new FurnitureCategory('c');
  const prefs = scenarioPreferences(page, t, printDecimal);
  prefs.setFurnitureCatalog(new FurnitureCatalog());
  items.set('prefs', prefs);
  const manager = { __interfaces: ['com.eteks.sweethome3d.viewcontroller.ContentManager'] };
  manager.constructor = { __interfaces: ['com.eteks.sweethome3d.viewcontroller.ContentManager'] };
  items.set('cm', manager);
  const extra = new Map();
  const boxes = new Map();
  const listeners = new Map();
  const { undo, edits } = undoRecorder(page, t);
  let c = null;
  const id = idNamer(items, extra);
  const enumName = (enumeration, n) => (n == null ? 'null' : `'${HomeFurnitureController[enumeration][n]}'`);
  const floats = (rows) => `[${rows.map((row) => `[${row.map((n) => t.float(n)).join(', ')}]`).join(', ')}]`;
  /** A value as the program prints it; <code>kind</code> is the property or getter it comes from. */
  const v = (o, kind) => {
    if (o == null) {
      return 'null';
    } else if (kind in ENUMS) {
      return enumName(ENUMS[kind], o);
    } else if (typeof o === 'boolean') {
      return String(o);
    } else if (typeof o === 'number') {
      return INTEGERS.has(kind) ? String(o) : t.float(o);
    } else if (typeof o === 'string') {
      return `'${o}'`;
    } else if (o instanceof BigDecimal) {
      return printDecimal(o);
    } else if (o instanceof Transformation) {
      return `T(${o.getName()} ${floats(o.getMatrix())})`;
    } else if (o instanceof Sash) {
      return `Sash(${[o.getXAxis(), o.getYAxis(), o.getWidth(), o.getStartAngle(), o.getEndAngle()].map((n) => t.float(n)).join(' ')})`;
    } else if (o instanceof HomeMaterial) {
      return `Mat(${o.getName()} ${v(o.getColor(), 'getColor')} ${v(o.getTexture())} ${v(o.getShininess())})`;
    } else if (Object.prototype.toString.call(o) === '[object Map]') {
      return `{${[...o.entries()].map(([key, value]) => `${key.getName()}=${v(value)}`).join(',')}}`;
    } else if (Array.isArray(o)) {
      return `[${o.map((e) => v(e)).join(Array.isArray(o[0]) || typeof o[0] === 'number' ? ', ' : ',')}]`;
    }
    return id(o);
  };
  const controllerState = () => {
    const parts = ['C'];
    const add = (label, method, kind) => parts.push(`${label}=${v(c[method](), kind ?? method)}`);
    add('name', 'getName'); add('nameVisible', 'getNameVisible'); add('desc', 'getDescription');
    add('addl', 'getAdditionalProperties'); add('price', 'getPrice'); parts.push(`priceEd=${c.isPriceEditable()}`);
    add('vat', 'getValueAddedTaxPercentage'); parts.push(`vatEd=${c.isValueAddedTaxPercentageEditable()}`);
    add('icon', 'getIcon');
    add('x', 'getX'); add('y', 'getY'); add('elev', 'getElevation');
    add('deg', 'getAngleInDegrees'); add('angle', 'getAngle');
    parts.push(`rpEd=${c.isRollAndPitchEditable()}`); add('roll', 'getRoll'); add('pitch', 'getPitch'); add('axis', 'getHorizontalAxis');
    add('basePlan', 'getBasePlanItem'); parts.push(`bpEn=${c.isBasePlanItemEnabled()}`, `bpEd=${c.isBasePlanItemEditable()}`);
    add('w', 'getWidth'); add('d', 'getDepth'); add('h', 'getHeight'); parts.push(`prop=${c.isProportional()}`);
    add('color', 'getColor'); add('paint', 'getPaint'); add('shin', 'getShininess');
    add('visible', 'getVisible'); add('mirrored', 'getModelMirrored');
    parts.push(`lightEd=${c.isLightPowerEditable()}`); add('light', 'getLightPower');
    parts.push(`resizable=${c.isResizable()}`, `deformable=${c.isDeformable()}`, `texturable=${c.isTexturable()}`);
    add('mt', 'getModelTransformations'); parts.push(`presets=${v(c.getModelPresetTransformationsNames())}`);
    for (const p of PROPERTIES) {
      if (!c.isPropertyEditable(p)) {
        parts.push(`!${p}`);
      }
    }
    return parts.join(' ');
  };
  const pieceState = (p) => {
    const names = p.getPropertyNames().toArray().sort();
    const props = names.map((n) => `${n}=${v(p.isContentProperty(n) ? p.getContentProperty(n) : p.getProperty(n))}`).join(',');
    let s = `Q ${id(p)} name=${v(p.getName())} nv=${p.isNameVisible()} desc=${v(p.getDescription())} price=${v(p.getPrice())} vat=${v(p.getValueAddedTaxPercentage())}`
      + ` cur=${v(p.getCurrency())} x=${t.float(p.getX())} y=${t.float(p.getY())} elev=${t.float(p.getElevation())} angle=${t.float(p.getAngle())}`
      + ` roll=${t.float(p.getRoll())} pitch=${t.float(p.getPitch())} mov=${p.isMovable()} w=${t.float(p.getWidth())} d=${t.float(p.getDepth())} h=${t.float(p.getHeight())}`
      + ` wip=${t.float(p.getWidthInPlan())} dip=${t.float(p.getDepthInPlan())} hip=${t.float(p.getHeightInPlan())} mt=${v(p.getModelTransformations())}`
      + ` color=${v(p.getColor(), 'getColor')} tex=${v(p.getTexture())} mats=${v(p.getModelMaterials())} shin=${v(p.getShininess())} vis=${p.isVisible()}`
      + ` mir=${p.isModelMirrored()} props={${props}}`;
    if (p instanceof HomeLight) {
      s += ` power=${t.float(p.getPower())}`;
    }
    if (p instanceof HomeDoorOrWindow) {
      s += ` wall=${[p.getWallThickness(), p.getWallDistance(), p.getWallWidth(), p.getWallLeft(), p.getWallHeight(), p.getWallTop()].map((n) => t.float(n)).join('/')}`
        + ` bound=${p.isBoundToWall()} sashes=${v(p.getSashes())}`;
    }
    if (p instanceof HomeFurnitureGroup) {
      s += ` children=[${p.getFurniture().map((k) => id(k)).join(',')}]`;
    }
    return s;
  };
  const content = (name) => {
    const key = `content:${name}`;
    if (!items.has(key)) {
      items.set(key, new URLContent(`file:/${name}`));
    }
    return items.get(key);
  };
  const texture = (tk) => {
    if (!items.has(tk)) {
      const name = tk.slice(tk.indexOf(':') + 1);
      items.set(tk, new HomeTexture(new CatalogTexture(name, new URLContent(`file:/${name}.png`), 10, 10)));
    }
    return items.get(tk);
  };
  const parseFloats = (s) => s.split(',').map((n) => Floats.parseFloat(n));
  const parse = (tk) => {
    if (tk === 'null') {
      return null;
    } else if (tk.startsWith('d:')) {
      return Number(tk.slice(2));
    } else if (tk === 'true' || tk === 'false') {
      return tk === 'true';
    } else if (tk.startsWith('e:')) {
      const [enumeration, name] = tk.slice(2).split('.');
      return enumeration === 'Property' ? name : HomeFurnitureController[enumeration][name];
    } else if (tk.startsWith('b:')) {
      return new BigDecimal(tk.slice(2));
    } else if (tk.startsWith('s:')) {
      return text(tk.slice(2));
    } else if (tk.startsWith('i:')) {
      return items.get(tk.slice(2));
    } else if (tk.startsWith('list:')) {
      return pageArray(page, tk.length > 5 ? tk.slice(5).split(',').map((name) => items.get(name)) : []);
    } else if (tk.startsWith('trs:')) {
      return pageArray(page, tk.length > 4 ? tk.slice(4).split('|').map((part) => {
        const [name, values] = part.split('@');
        const flat = parseFloats(values);
        return new Transformation(name, pageArray(page, [flat.slice(0, 4), flat.slice(4, 8), flat.slice(8, 12)]));
      }) : []);
    } else if (tk.startsWith('sashes:')) {
      return pageArray(page, tk.length > 7 ? tk.slice(7).split('|').map((part) => new Sash(...parseFloats(part))) : []);
    } else if (tk.startsWith('mats:')) {
      return pageArray(page, tk.length > 5 ? tk.slice(5).split('|').map((part) => {
        const [name, color, tex, shininess] = part.split('/');
        return new HomeMaterial(name, color === 'null' ? null : Number(color), tex === 'null' ? null : texture(`tex:${tex}`),
          shininess === 'null' ? null : Floats.parseFloat(shininess));
      }) : []);
    } else if (tk.startsWith('rot:')) {
      const flat = parseFloats(tk.slice(4));
      return pageArray(page, [flat.slice(0, 3), flat.slice(3, 6), flat.slice(6, 9)]);
    } else if (tk.startsWith('content:')) {
      return content(tk.slice(8));
    } else if (tk.startsWith('addl:')) {
      // a LinkedHashMap from ObjectProperty to the string (the value null is null), as the controller's own
      const map = new Map();
      if (tk.length > 5) {
        for (const entry of tk.slice(5).split(',')) {
          const value = entry.slice(entry.indexOf('=') + 1);
          map.set(new ObjectProperty(entry.slice(0, entry.indexOf('='))), value === 'null' ? null : value.startsWith('content:') ? content(value.slice(8)) : text(value));
        }
      }
      return map;
    } else if (tk.startsWith('tex:') || tk.startsWith('tex2:')) {
      return texture(tk);
    } else if (/^-?[0-9]|^NaN$|^-?Infinity$/.test(tk)) {
      return Floats.parseFloat(tk);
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
  /** The ids c, tc and mm are the targets of the controller and its two sub controllers: no item may take them (a piece named c took the call of the controller). */
  const itemId = (id) => {
    if (id === 'c' || id === 'tc' || id === 'mm') {
      throw new Error(`the id ${id} is reserved for the controller`);
    }
    return id;
  };
  const target = (name) => (name === 'c' ? c : name === 'tc' ? c.getTextureController() : name === 'mm' ? c.getModelMaterialsController() : items.get(name));
  const exec = (tk) => {
    switch (tk[0]) {
      case 'catalog':
      case 'piece': {
        const kind = tk[2];
        const [w, d, h] = tk.slice(3, 6).map((s) => Floats.parseFloat(s));
        const movable = opt(tk, 'movable', 'true') === 'true';
        const flag = (key) => opt(tk, key, 'true') === 'true';
        const catalogId = opt(tk, 'id', null);
        const icon = opt(tk, 'icon', null) === null ? null : content(opt(tk, 'icon', null));
        const model = opt(tk, 'model', null) === null ? null : content(opt(tk, 'model', null));
        const creator = opt(tk, 'creator', null);
        const staircase = opt(tk, 'staircase', null) === null ? null : text(opt(tk, 'staircase', null));
        const properties = {};
        for (const word of tk.slice(6).filter((s) => s.startsWith('prop:'))) {
          // defineProperty: a plain assignment of __proto__ would set the prototype and not the property
          Object.defineProperty(properties, word.slice(5, word.indexOf('=')), { value: text(word.slice(word.indexOf('=') + 1)), enumerable: true, writable: true, configurable: true });
        }
        const contents = {};
        for (const word of tk.slice(6).filter((s) => s.startsWith('cprop:'))) {
          Object.defineProperty(contents, word.slice(6, word.indexOf('=')), { value: content(word.slice(word.indexOf('=') + 1)), enumerable: true, writable: true, configurable: true });
        }
        let catalog;
        if (kind === 'door') {
          catalog = new CatalogDoorOrWindow(catalogId, 'Door', null, null, null, null, null, icon, null, model, w, d, h, 0, 1, movable, null, 1, 0, false,
            opt(tk, 'wdd', 'false') === 'true', pageArray(page, []), null, false, null, creator, flag('resizable'), flag('deformable'), flag('texturable'), null, null,
            null, properties);
        } else if (kind === 'light') {
          catalog = new CatalogLight(catalogId, 'Lamp', null, null, null, null, null, icon, null, model, w, d, h, 0, 1, movable, pageArray(page, []), null, null,
            false, null, creator, flag('resizable'), flag('deformable'), flag('texturable'), flag('rotatable'), null, null, null);
        } else if (kind === 'shelf') {
          catalog = new CatalogShelfUnit(catalogId, 'Shelf', null, null, null, null, null, null, icon, null, model, w, d, h, 0, 1, [30], null, movable, null, null, 0, null,
            creator, flag('resizable'), flag('deformable'), flag('texturable'), flag('rotatable'), null, null, null, properties, null);
        } else {
          catalog = Object.keys(contents).length === 0
            ? new CatalogPieceOfFurniture(catalogId, 'Chair', null, null, null, null, null, icon, null, model, w, d, h, 0, 1, movable, staircase, null, false,
              null, creator, flag('resizable'), flag('deformable'), flag('texturable'), flag('rotatable'), null, null, null, properties)
            : new CatalogPieceOfFurniture(catalogId, 'Chair', null, null, null, null, null, null, icon, null, model, w, d, h, 0, 1, movable, staircase, null, 0,
              null, creator, flag('resizable'), flag('deformable'), flag('texturable'), flag('rotatable'), null, null, null, properties, contents);
        }
        if (tk[0] === 'catalog') {
          items.set(itemId(tk[1]), catalog);
          break;
        }
        const p = kind === 'door' ? new HomeDoorOrWindow(catalog, null) : kind === 'light' ? new HomeLight(catalog, null)
          : kind === 'shelf' ? new HomeShelfUnit(catalog, null) : new HomePieceOfFurniture(catalog, null);
        p.setX(Floats.parseFloat(tk[6]));
        p.setY(Floats.parseFloat(tk[7]));
        p.setElevation(Floats.parseFloat(tk[8]));
        p.setAngle(Floats.parseFloat(tk[9]));
        items.set(itemId(tk[1]), p);
        if (opt(tk, 'home', 'yes') !== 'no') {
          home.addPieceOfFurniture(p);
        }
        if (opt(tk, 'level', '') !== '') {
          p.setLevel(items.get(opt(tk, 'level', '')));
        }
        break;
      }
      case 'copy': {
        const copy = new HomePieceOfFurniture(items.get(tk[2]));
        items.set(itemId(tk[1]), copy);
        home.addPieceOfFurniture(copy);
        break;
      }
      case 'register':
        prefs.getFurnitureCatalog().add(category, items.get(tk[1]));
        break;
      case 'prefs':
        prefs.quiet = true;
        if (opt(tk, 'cur', '?') !== '?') {
          prefs.setCurrency(opt(tk, 'cur', '?') === 'null' ? null : opt(tk, 'cur', '?'));
        }
        if (opt(tk, 'vat', '?') !== '?') {
          prefs.setValueAddedTaxEnabled(opt(tk, 'vat', '?') === 'true');
        }
        if (opt(tk, 'vatpct', '?') !== '?') {
          prefs.setDefaultValueAddedTaxPercentage(opt(tk, 'vatpct', '?') === 'null' ? null : new BigDecimal(opt(tk, 'vatpct', '?')));
        }
        prefs.quiet = false;
        break;
      case 'group': {
        const children = tk.slice(2).map((name) => items.get(name));
        for (const p of children) {
          home.deletePieceOfFurniture(p);
        }
        const g = new HomeFurnitureGroup(pageArray(page, children), 'G');
        items.set(itemId(tk[1]), g);
        home.addPieceOfFurniture(g);
        break;
      }
      case 'select':
        home.setSelectedItems(pageArray(page, tk.slice(1).map((name) => items.get(name))));
        break;
      case 'shared': {
        // the JS edition has no identity of numbers: the value is the box
        items.get(tk[1]).setShininess(Floats.parseFloat(tk[2]));
        break;
      }
      case 'listen': {
        const o = target(tk[1]);
        // the properties of the controllers are names, their enums' values print as names; a piece's own are the model's and print as they are
        const listener = (ev) => {
          const kind = o === c ? ev.getPropertyName() : o === target('tc') || o === target('mm') ? '' : ev.getPropertyName() === 'COLOR' ? 'COLOR' : '';
          t.line(`M ${tk[1]} ${ev.getPropertyName()} ${v(ev.getOldValue(), kind)} ${v(ev.getNewValue(), kind)}`);
        };
        listeners.set(tk[1], listener);
        if (o === c) {
          PROPERTIES.forEach((name) => o.addPropertyChangeListener(name, listener));
        } else if (o === target('tc')) {
          o.addPropertyChangeListener('TEXTURE', listener);
        } else if (o === target('mm')) {
          ['MODEL', 'MATERIALS'].forEach((name) => o.addPropertyChangeListener(name, listener));
        } else {
          o.addPropertyChangeListener(listener);
        }
        break;
      }
      case 'unlisten':
        PROPERTIES.forEach((name) => target(tk[1]).removePropertyChangeListener(name, listeners.get(tk[1])));
        break;
      case 'addprop':
        home.setFurnitureAdditionalProperties(pageArray(page, tk.slice(1).map((word) => {
          const [name, type] = word.split(':');
          return new ObjectProperty(name, ObjectProperty.Type[type ?? 'STRING']);
        })));
        break;
      case 'new': {
        const nulls = tk.slice(1).filter((word) => word.startsWith('null=')).map((word) => word.slice(5));
        const orNull = (name, value) => (nulls.includes(name) ? null : value);
        c = tk.includes('cm') ? new HomeFurnitureController(orNull('home', home), orNull('prefs', prefs), orNull('factory', factory), manager, orNull('undo', undo))
          : new HomeFurnitureController(orNull('home', home), orNull('prefs', prefs), orNull('factory', factory), orNull('undo', undo));
        break;
      }
      case 'call': {
        const dot = tk[1].indexOf('.');
        const name = tk[1].slice(0, dot);
        const method = tk[1].slice(dot + 1);
        // the private shapes of Java's overloads have a name of their own in the JS edition (docs/AUDIT.md, form 3: <name>With<Param>)
        const jsMethod = { 'setWidth/4': 'setWidthWithUpdateDepth', 'setDepth/4': 'setDepthWithUpdateWidth', 'setHeight/3': 'setHeightWithUpdateWidthAndDepth' }[`${method}/${tk.length - 2}`] ?? method;
        const result = target(name)[jsMethod](...tk.slice(2).map(parse));
        if (result !== undefined) {
          t.line(`R ${v(result, method)}`);
        }
        break;
      }
      case 'state':
        t.line(controllerState());
        break;
      case 'show':
        for (const name of tk.slice(1)) {
          t.line(pieceState(items.get(name)));
        }
        break;
      case 'sel':
        t.line(`SEL${home.getSelectedItems().map((s) => ` ${id(s)}`).join('')}`);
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

/** The preferences double of a scenario: localized strings are their keys and arguments, two setters print a "P" line unless <code>quiet</code>. */
function scenarioPreferences(page, t, printDecimal) {
  page.Locales.setDefault('en');
  const text = (s) => (s == null ? 'null' : `'${s}'`);
  class ScenarioPreferences extends page.UserPreferences {
    quiet = true;

    getLocalizedString(_resourceClass, resourceKey, ...args) {
      return args.length === 0 ? resourceKey : `${resourceKey}:${args.join(',')}`;
    }

    setDefaultValueAddedTaxPercentage(percentage) {
      if (!this.quiet) {
        t.line(`P setDefaultValueAddedTaxPercentage ${percentage == null ? 'null' : printDecimal(percentage)}`);
      }
      super.setDefaultValueAddedTaxPercentage(percentage);
    }

    addAutoCompletionString(property, string) {
      t.line(`P addAutoCompletionString ${text(property)} ${text(string)}`);
      super.addAutoCompletionString(property, string);
    }
  }
  return new ScenarioPreferences();
}
