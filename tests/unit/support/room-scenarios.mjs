// The scenarios of tests/unit/fixtures/room-controller/scenarios.txt, played on the core's RoomController (viewcontroller wave, plan 2,
// Task 7). The same file is read by the Java program of tests/unit/fixtures/room-controller/java-output.txt (its "#" lines), which plays
// every scenario on the bb90e71 RoomController by reflection and prints one section per scenario; the test plays it here, with the
// tracer of wizard-trace.mjs, and compares the lines of each section one by one. A scenario is "@ <name>" and its commands, one per line:
//   prefs unit <LengthUnit> | prefs baseboardThickness <f> | prefs baseboardHeight <f>
//   level <id> <name> <elevation> <floorThickness> <height>   makes a level and adds it to the home | lviewable <id> true|false
//   selectlevel <id>|null | wlevel <wall id> <level id>|null
//   room <id> <x,y>...                  makes a room and adds it to the home (at the selected level)
//   wall <id> <xStart> <yStart> <xEnd> <yEnd> <thickness> <height>   makes a wall and adds it to the home
//   rset <id> <Property> <value> | wset <id> <Property> <value>   calls the room's or the wall's set<Property>
//   wat <id> start|end <id>|null        the wall joined at the start or at the end
//   listen <id>                         prints "M <id> <property> <old> <new>" for each change of the room or the wall
//   select <id>...                      the selection of the home
//   new [undo]                          RoomController(home, preferences, factory, null, undoSupport or null) and a listener on every property of
//                                       it ("E ..."), of its wall sides baseboard controller ("EB ...") and of its four texture controllers
//                                       ("EF ..." floor, "EC ..." ceiling, "EW ..." wall sides, "EBT ..." baseboard)
//   call <target>.<method> <args>       a call on c (the controller), b (the wall sides baseboard controller), ft, ct, wt (the floor, ceiling and
//                                       wall sides texture controllers) or bt (the baseboard's)
//   state | rooms | walls | selection | modify | undo <i> | redo <i> | view
// A value is null, NaN, a decimal (a Float or float), d:<n> (a double: the Java program passes the float it casts to), in:<n> (n inches in
// centimetres), c:<hex> (an Integer colour), true or false, e:<NAME> (a constant of the enum the method takes), tex:<name> (a texture), bb:<thickness>,
// <height>,<hex colour>|-,<texture>|- (a baseboard), or a level id. A boxed argument equal to the value the getter of the setter holds is passed as the
// held box by the Java program, as a JS caller has no boxes (V1-T6-1): the core compares by value. An "A" line is printed for each command, an "X"
// line when it throws. A wall the scenario did not name (a split wall) is printed as n1, n2, ... in the order it is first printed.
import { pageArray } from './core.mjs';
import { tracer } from './wizard-trace.mjs';

const INT_PROPERTIES = new Set(['FLOOR_COLOR', 'CEILING_COLOR', 'WALL_SIDES_COLOR', 'COLOR']);
const CONTROLLER_PROPERTIES = ['NAME', 'AREA_VISIBLE', 'FLOOR_VISIBLE', 'FLOOR_COLOR', 'FLOOR_PAINT', 'FLOOR_SHININESS', 'CEILING_VISIBLE', 'CEILING_COLOR',
  'CEILING_PAINT', 'CEILING_SHININESS', 'CEILING_FLAT', 'SPLIT_SURROUNDING_WALLS', 'WALL_SIDES_COLOR', 'WALL_SIDES_PAINT', 'WALL_SIDES_SHININESS',
  'WALL_SIDES_BASEBOARD'];
const BASEBOARD_PROPERTIES = ['VISIBLE', 'COLOR', 'PAINT', 'HEIGHT', 'MAX_HEIGHT', 'THICKNESS'];

/** The scenarios of the text of scenarios.txt: [{ name, commands }]. */
export function readScenarios(text) {
  const scenarios = [];
  for (const line of text.split('\n')) {
    if (line.startsWith('#') || line.trim() === '') {
      continue;
    } else if (line.startsWith('@ ')) {
      scenarios.push({ name: line.slice(2).trim(), commands: [] });
    } else {
      scenarios[scenarios.length - 1].commands.push(line.trim());
    }
  }
  return scenarios;
}

/** The lines the core prints for the <code>commands</code> of one scenario, in the Java program's format. */
export function playScenario(page, commands, makePreferences) {
  const t = tracer(page);
  const { RoomController, Home, Wall, Room, Level, Baseboard, CatalogTexture, URLContent, HomeTexture } = page;
  const textures = new Map();
  const tex = (name) => {
    if (!textures.has(name)) {
      textures.set(name, new HomeTexture(new CatalogTexture(name, new URLContent(`file:/${name}.png`), 10, 10)));
    }
    return textures.get(name);
  };
  const items = new Map();
  const levels = new Map();
  const extra = new Map();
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
  const home = new Home();
  const prefs = makePreferences(t);
  prefs.setNewWallBaseboardThickness(1);
  prefs.setNewWallBaseboardHeight(7);
  const edits = [];
  const undo = new page.javax.swing.undo.UndoableEditSupport();
  undo.addUndoableEditListener({
    undoableEditHappened(ev) {
      const edit = ev.getEdit();
      edits.push(edit);
      t.line(`U posted ${edit.getPresentationName()} undo=${edit.getUndoPresentationName()} redo=${edit.getRedoPresentationName()}`
        + ` significant=${edit.isSignificant()}`);
    },
  });
  let c = null;
  const bb = (b) => (b == null ? 'null' : `BB(${t.float(b.getThickness())}/${t.float(b.getHeight())}/${b.getColor()}/${v('X', b.getTexture())})`);
  /** A value as the program prints it, <code>kind</code> being the property or the getter it comes from. */
  function v(kind, o) {
    if (o == null) {
      return 'null';
    } else if (typeof o === 'boolean') {
      return String(o);
    } else if (typeof o === 'string') {
      return `'${o}'`;
    } else if (typeof o === 'number') {
      if (kind === 'PAINT') {
        return page.BaseboardChoiceController.BaseboardPaint[o];
      } else if (kind.endsWith('_PAINT')) {
        return RoomController.RoomPaint[o];
      }
      return INT_PROPERTIES.has(kind) || kind.endsWith('_COLOR') ? String(o) : t.float(o);
    } else if (o instanceof Baseboard) {
      return bb(o);
    } else if (o instanceof Wall || o instanceof Room) {
      return `item:${id(o)}`;
    } else if (o instanceof Level) {
      return `level:${o.getName()}`;
    } else if (typeof o.getName === 'function') {
      return `tex:${o.getName()}`;
    }
    return 'obj';
  }
  const f = (o) => v('FLOAT', o);
  const wallLine = (w) => `${f(w.getXStart())} ${f(w.getYStart())} ${f(w.getXEnd())} ${f(w.getYEnd())} lvl=${v('X', w.getLevel())} lc=${w.getLeftSideColor()}`
    + ` rc=${w.getRightSideColor()} lt=${v('X', w.getLeftSideTexture())} rt=${v('X', w.getRightSideTexture())} ls=${f(w.getLeftSideShininess())}`
    + ` rs=${f(w.getRightSideShininess())} h=${f(w.getHeight())} he=${f(w.getHeightAtEnd())} L=${bb(w.getLeftSideBaseboard())} R=${bb(w.getRightSideBaseboard())}`
    + ` ws=${v('X', w.getWallAtStart())} we=${v('X', w.getWallAtEnd())}`;
  const roomLine = (r) => `name=${r.getName()} av=${r.isAreaVisible()} fv=${r.isFloorVisible()} fc=${r.getFloorColor()} ft=${v('X', r.getFloorTexture())}`
    + ` fs=${f(r.getFloorShininess())} cv=${r.isCeilingVisible()} cc=${r.getCeilingColor()} ct=${v('X', r.getCeilingTexture())} cs=${f(r.getCeilingShininess())}`
    + ` cf=${r.isCeilingFlat()} lvl=${v('X', r.getLevel())}`;
  const bcState = (b) => `vis=${b.getVisible()} th=${f(b.getThickness())} h=${f(b.getHeight())} max=${f(b.getMaxHeight())} color=${b.getColor()}`
    + ` paint=${v('PAINT', b.getPaint())} tex=${v('X', b.getTextureController().getTexture())}`;
  const state = () => `name=${c.getName()} av=${c.getAreaVisible()} fv=${c.getFloorVisible()} fc=${c.getFloorColor()} fp=${v('FLOOR_PAINT', c.getFloorPaint())}`
    + ` fs=${f(c.getFloorShininess())} ft=${v('X', c.getFloorTextureController().getTexture())} cv=${c.getCeilingVisible()} cc=${c.getCeilingColor()}`
    + ` cp=${v('CEILING_PAINT', c.getCeilingPaint())} cs=${f(c.getCeilingShininess())} cf=${c.getCeilingFlat()} ct=${v('X', c.getCeilingTextureController().getTexture())}`
    + ` split=${c.isSplitSurroundingWalls()} needed=${c.isSplitSurroundingWallsNeeded()} ed=${CONTROLLER_PROPERTIES.map((p) => (c.isPropertyEditable(p) ? '1' : '0')).join('')}`
    + ` wc=${c.getWallSidesColor()} wp=${v('WALL_SIDES_PAINT', c.getWallSidesPaint())} wsh=${f(c.getWallSidesShininess())}`
    + ` wt=${v('X', c.getWallSidesTextureController().getTexture())} | B ${bcState(c.getWallSidesBaseboardController())}`;
  const parse = (tk, method, targetName) => {
    if (tk === 'null') {
      return null;
    } else if (tk.startsWith('in:')) {
      return page.LengthUnit.INCH.unitToCentimeter(page.Float.parseFloat(tk.slice(3)));
    } else if (tk.startsWith('d:')) {
      return Number(tk.slice(2));
    } else if (tk.startsWith('c:')) {
      return parseInt(tk.slice(2), 16) | 0;
    } else if (tk === 'true' || tk === 'false') {
      return tk === 'true';
    } else if (tk.startsWith('e:')) {
      if (method.endsWith('PropertyChangeListener') || method === 'isPropertyEditable') {
        return tk.slice(2); // a property of a controller is its name
      }
      return (targetName === 'b' ? page.BaseboardChoiceController.BaseboardPaint : RoomController.RoomPaint)[tk.slice(2)];
    } else if (tk.startsWith('tex:')) {
      return tex(tk.slice(4));
    } else if (tk.startsWith('bb:')) {
      const p = tk.slice(3).split(',');
      return Baseboard.getInstance(page.Float.parseFloat(p[0]), page.Float.parseFloat(p[1]), p[2] === '-' ? null : parseInt(p[2], 16) | 0, p[3] === '-' ? null : tex(p[3]));
    } else if (levels.has(tk)) {
      return levels.get(tk);
    } else if (/^[A-Za-z]/.test(tk) && !['NaN', 'Infinity'].includes(tk)) {
      return tk; // a String
    }
    return page.Float.parseFloat(tk);
  };
  const target = (name) => ({
    c, b: c.getWallSidesBaseboardController(), ft: c.getFloorTextureController(), ct: c.getCeilingTextureController(), wt: c.getWallSidesTextureController(),
    bt: c.getWallSidesBaseboardController().getTextureController(),
  })[name];
  const exec = (tk) => {
    switch (tk[0]) {
      case 'prefs':
        if (tk[1] === 'unit') {
          prefs.v.unit = page.LengthUnit[tk[2]];
        } else if (tk[1] === 'baseboardThickness') {
          prefs.setNewWallBaseboardThickness(page.Float.parseFloat(tk[2]));
        } else {
          prefs.setNewWallBaseboardHeight(page.Float.parseFloat(tk[2]));
        }
        break;
      case 'level': {
        const level = new Level(tk[2], ...tk.slice(3).map((s) => page.Float.parseFloat(s)));
        levels.set(tk[1], level);
        home.addLevel(level);
        break;
      }
      case 'lviewable':
        levels.get(tk[1]).setViewable(tk[2] === 'true');
        break;
      case 'selectlevel':
        home.setSelectedLevel(tk[1] === 'null' ? null : levels.get(tk[1]));
        break;
      case 'wlevel':
        items.get(tk[1]).setLevel(tk[2] === 'null' ? null : levels.get(tk[2]));
        break;
      case 'room': {
        const r = new Room(pageArray(page, tk.slice(2).map((p) => p.split(',').map((s) => page.Float.parseFloat(s)))));
        items.set(tk[1], r);
        home.addRoom(r);
        break;
      }
      case 'wall': {
        const w = new Wall(...tk.slice(2).map((s) => page.Float.parseFloat(s)));
        items.set(tk[1], w);
        home.addWall(w);
        break;
      }
      case 'rset':
      case 'wset':
        items.get(tk[1])[`set${tk[2]}`](parse(tk[3], `set${tk[2]}`, 'item'));
        break;
      case 'wat':
        items.get(tk[1])[tk[2] === 'start' ? 'setWallAtStart' : 'setWallAtEnd'](tk[3] === 'null' ? null : items.get(tk[3]));
        break;
      case 'listen':
        items.get(tk[1]).addPropertyChangeListener((ev) => t.line(`M ${tk[1]} ${ev.getPropertyName()} ${v(ev.getPropertyName(), ev.getOldValue())} ${v(ev.getPropertyName(), ev.getNewValue())}`));
        break;
      case 'select':
        home.setSelectedItems(pageArray(page, tk.slice(1).map((name) => items.get(name))));
        break;
      case 'new': {
        c = new RoomController(home, prefs, t.viewFactory(), null, tk[1] === 'undo' ? undo : null);
        for (const p of CONTROLLER_PROPERTIES) {
          c.addPropertyChangeListener(p, (ev) => t.line(`E ${p} ${v(p, ev.getOldValue())} ${v(p, ev.getNewValue())}`));
        }
        const b = c.getWallSidesBaseboardController();
        for (const p of BASEBOARD_PROPERTIES) {
          b.addPropertyChangeListener(p, (ev) => t.line(`EB ${p} ${v(p, ev.getOldValue())} ${v(p, ev.getNewValue())}`));
        }
        for (const [prefix, controller] of [['EF', c.getFloorTextureController()], ['EC', c.getCeilingTextureController()],
          ['EW', c.getWallSidesTextureController()], ['EBT', b.getTextureController()]]) {
          controller.addPropertyChangeListener('TEXTURE', (ev) => t.line(`${prefix} TEXTURE ${v('X', ev.getOldValue())} ${v('X', ev.getNewValue())}`));
        }
        break;
      }
      case 'call': {
        const dot = tk[1].indexOf('.');
        const targetName = tk[1].slice(0, dot);
        const method = tk[1].slice(dot + 1);
        target(targetName)[method](...tk.slice(2).map((s) => parse(s, method, targetName)));
        break;
      }
      case 'state':
        t.line(`S ${state()}`);
        break;
      case 'rooms':
        for (const [name, o] of items) {
          if (o instanceof Room) {
            t.line(`R ${name} ${roomLine(o)}`);
          }
        }
        break;
      case 'walls':
        for (const w of home.getWalls()) {
          t.line(`W ${id(w)} ${wallLine(w)}`);
        }
        break;
      case 'selection':
        t.line(`SEL${home.getSelectedItems().map((s) => ` ${id(s)}`).join('')}`);
        break;
      case 'modify':
        c.modifyRooms();
        break;
      case 'undo':
        edits[Number(tk[1])].undo();
        break;
      case 'redo':
        edits[Number(tk[1])].redo();
        break;
      default:
        c.getView();
        c.getView();
        c.displayView(null);
    }
  };
  for (const command of commands) {
    t.act(command, () => exec(command.split(/\s+/)));
  }
  return t.lines;
}
