// The scenarios of tests/unit/fixtures/wall-controller/scenarios.txt, played on the core's WallController (viewcontroller wave, plan 2,
// Task 6). The same file is read by the Java program of tests/unit/fixtures/wall-controller/java-output.txt (its "#" lines), which plays
// every scenario on the bb90e71 controllers by reflection and prints one section per scenario; the test plays it here, with the
// tracer of wizard-trace.mjs, and compares the lines of each section one by one. A scenario is "@ <name>" and its commands, one per line:
//   prefs unit <LengthUnit> | prefs wallPattern <tex name>|null | prefs baseboardThickness <f> | prefs baseboardHeight <f>
//   wall <id> <xStart> <yStart> <xEnd> <yEnd> <thickness> <height>   makes a wall and adds it to the home
//   wset <id> <Property> <value>        calls the wall's set<Property>
//   wat <id> start|end <id>|null        the wall joined at the start or at the end
//   wlisten <id>                        prints "M <id> <property> <old> <new>" for each change of the wall
//   select <id>...                      the selection of the home
//   new [undo]                          WallController(home, preferences, factory, null, undoSupport or null) and a listener on every property of
//                                       it ("E ..."), and of its two baseboard controllers ("EL ..." and "ER ...")
//   call <target>.<method> <args>       a call on c (the controller), left or right (the baseboard controllers), lt or rt (the side texture
//                                       controllers), lbt or rbt (the textures of the baseboard controllers)
//   state | walls | modify | undo <i> | redo <i> | view
// A value is null, NaN, a decimal (a Float or float), d:<n> (a double: the Java program passes the float it casts to), in:<n> (n inches in centimetres), c:<hex> (an Integer colour), true or false, e:<NAME> (a
// constant of the enum the method takes), tex:<name> (a texture), pat:<name> (a pattern with no equals of its own: Object.equals, the identity), bb:<thickness>,<height>,<hex colour>|-,<texture>|- (a baseboard), or a wall id.
// A boxed argument equal to the value the getter of the setter holds is passed as the held box by the Java program, as a JS caller has no
// boxes (V1-T6-1): the core compares by value. An "A" line is printed for each command, an "X" line when it throws.
import { pageArray } from './core.mjs';
import { tracer } from './wizard-trace.mjs';

const INT_PROPERTIES = new Set(['LEFT_SIDE_COLOR', 'RIGHT_SIDE_COLOR', 'TOP_COLOR', 'COLOR']);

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
  const { WallController, Home, Wall, Baseboard, CatalogTexture, URLContent, HomeTexture } = page;
  const textures = new Map();
  const tex = (name) => {
    if (!textures.has(name)) {
      textures.set(name, new HomeTexture(new CatalogTexture(name, new URLContent(`file:/${name}.png`), 10, 10)));
    }
    return textures.get(name);
  };
  // a TextureImage with no equals of its own (HomeTexture, CatalogTexture and DefaultPatternTexture all have one): Object.equals, the identity
  const plains = new Map();
  const plain = (name) => {
    if (!plains.has(name)) {
      plains.set(name, { getName: () => name, getCreator: () => null, getImage: () => null, getWidth: () => 1, getHeight: () => 1 });
    }
    return plains.get(name);
  };
  const walls = new Map();
  const wallId = (w) => [...walls.entries()].find(([, other]) => other === w)?.[0] ?? '?';
  const home = new Home();
  const prefs = makePreferences(t);
  prefs.setNewWallBaseboardThickness(1);
  prefs.setNewWallBaseboardHeight(7);
  prefs.v.wallPattern = tex('pat');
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
  const ENUMS = { Paint: WallController.WallPaint, Shape: WallController.WallShape, BaseboardPaint: page.BaseboardChoiceController.BaseboardPaint };
  const enumOf = (method) => (method === 'setShape' ? ENUMS.Shape : method === 'setPaint' ? ENUMS.BaseboardPaint : ENUMS.Paint);
  const bb = (b) => (b == null ? 'null' : `BB(${t.float(b.getThickness())}/${t.float(b.getHeight())}/${b.getColor()}/${v('X', b.getTexture())})`);
  /** A value as the program prints it, <code>kind</code> being the property or the getter it comes from. */
  function v(kind, o) {
    if (o == null) {
      return 'null';
    } else if (typeof o === 'boolean') {
      return String(o);
    } else if (typeof o === 'number') {
      if (kind.endsWith('PAINT')) {
        return (kind === 'PAINT' ? ENUMS.BaseboardPaint : ENUMS.Paint)[o];
      } else if (kind === 'SHAPE') {
        return ENUMS.Shape[o];
      }
      return INT_PROPERTIES.has(kind) || kind.endsWith('_COLOR') ? String(o) : t.float(o);
    } else if (o instanceof Baseboard) {
      return bb(o);
    } else if (o instanceof Wall) {
      return `wall:${wallId(o)}`;
    } else if (typeof o.getName === 'function') {
      return `tex:${o.getName()}`;
    }
    return 'obj';
  }
  const f = (o) => v('FLOAT', o);
  const wallLine = (w) => `${f(w.getXStart())} ${f(w.getYStart())} ${f(w.getXEnd())} ${f(w.getYEnd())} lc=${w.getLeftSideColor()} rc=${w.getRightSideColor()} tc=${w.getTopColor()}`
    + ` ls=${f(w.getLeftSideShininess())} rs=${f(w.getRightSideShininess())} h=${f(w.getHeight())} he=${f(w.getHeightAtEnd())} th=${f(w.getThickness())}`
    + ` arc=${f(w.getArcExtent())} L=${bb(w.getLeftSideBaseboard())} R=${bb(w.getRightSideBaseboard())} lt=${v('X', w.getLeftSideTexture())}`
    + ` rt=${v('X', w.getRightSideTexture())} pat=${v('X', w.getPattern())} ws=${v('X', w.getWallAtStart())} we=${v('X', w.getWallAtEnd())}`;
  const bcState = (b) => `vis=${b.getVisible()} th=${f(b.getThickness())} h=${f(b.getHeight())} max=${f(b.getMaxHeight())} color=${b.getColor()}`
    + ` paint=${v('PAINT', b.getPaint())} tex=${v('X', b.getTextureController().getTexture())}`;
  const state = () => `xS=${f(c.getXStart())} yS=${f(c.getYStart())} xE=${f(c.getXEnd())} yE=${f(c.getYEnd())} len=${f(c.getLength())} dist=${f(c.getDistanceToEndPoint())}`
    + ` edit=${c.isEditablePoints()} lc=${c.getLeftSideColor()} lp=${v('LEFT_SIDE_PAINT', c.getLeftSidePaint())} ls=${f(c.getLeftSideShininess())} rc=${c.getRightSideColor()}`
    + ` rp=${v('RIGHT_SIDE_PAINT', c.getRightSidePaint())} rs=${f(c.getRightSideShininess())} pat=${v('X', c.getPattern())} tc=${c.getTopColor()}`
    + ` tp=${v('TOP_PAINT', c.getTopPaint())} shape=${v('SHAPE', c.getShape())} rh=${f(c.getRectangularWallHeight())} sh=${f(c.getSlopingWallHeightAtStart())}`
    + ` eh=${f(c.getSlopingWallHeightAtEnd())} th=${f(c.getThickness())} arc=${f(c.getArcExtentInDegrees())} arcLen=${f(c.getArcLength())}`
    + ` lt=${v('X', c.getLeftSideTextureController().getTexture())} rt=${v('X', c.getRightSideTextureController().getTexture())}`
    + ` | L ${bcState(c.getLeftSideBaseboardController())} | R ${bcState(c.getRightSideBaseboardController())}`;
  const parse = (tk, method) => {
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
      return method.endsWith('PropertyChangeListener') ? tk.slice(2) : enumOf(method)[tk.slice(2)]; // a property of a controller is its name
    } else if (tk.startsWith('pat:')) {
      return plain(tk.slice(4));
    } else if (tk.startsWith('tex:')) {
      return tex(tk.slice(4));
    } else if (tk.startsWith('bb:')) {
      const p = tk.slice(3).split(',');
      return Baseboard.getInstance(page.Float.parseFloat(p[0]), page.Float.parseFloat(p[1]), p[2] === '-' ? null : parseInt(p[2], 16) | 0, p[3] === '-' ? null : tex(p[3]));
    } else if (walls.has(tk)) {
      return walls.get(tk);
    }
    return page.Float.parseFloat(tk);
  };
  const target = (name) => ({
    c, left: c.getLeftSideBaseboardController(), right: c.getRightSideBaseboardController(), lt: c.getLeftSideTextureController(),
    rt: c.getRightSideTextureController(), lbt: c.getLeftSideBaseboardController().getTextureController(),
    rbt: c.getRightSideBaseboardController().getTextureController(),
  })[name];
  const CONTROLLER_PROPERTIES = ['X_START', 'Y_START', 'X_END', 'Y_END', 'LENGTH', 'DISTANCE_TO_END_POINT', 'EDITABLE_POINTS', 'LEFT_SIDE_COLOR', 'LEFT_SIDE_PAINT',
    'LEFT_SIDE_SHININESS', 'RIGHT_SIDE_COLOR', 'RIGHT_SIDE_PAINT', 'RIGHT_SIDE_SHININESS', 'PATTERN', 'TOP_COLOR', 'TOP_PAINT', 'SHAPE', 'RECTANGULAR_WALL_HEIGHT',
    'SLOPING_WALL_HEIGHT_AT_START', 'SLOPING_WALL_HEIGHT_AT_END', 'THICKNESS', 'ARC_EXTENT_IN_DEGREES'];
  const BASEBOARD_PROPERTIES = ['VISIBLE', 'COLOR', 'PAINT', 'HEIGHT', 'MAX_HEIGHT', 'THICKNESS'];
  const exec = (tk) => {
    switch (tk[0]) {
      case 'prefs':
        if (tk[1] === 'unit') {
          prefs.v.unit = page.LengthUnit[tk[2]];
        } else if (tk[1] === 'wallPattern') {
          prefs.v.wallPattern = tk[2] === 'null' ? null : tk[2].startsWith('pat:') ? plain(tk[2].slice(4)) : tex(tk[2]);
        } else if (tk[1] === 'baseboardThickness') {
          prefs.setNewWallBaseboardThickness(page.Float.parseFloat(tk[2]));
        } else {
          prefs.setNewWallBaseboardHeight(page.Float.parseFloat(tk[2]));
        }
        break;
      case 'wall': {
        const w = new Wall(...tk.slice(2).map((s) => page.Float.parseFloat(s)));
        walls.set(tk[1], w);
        home.addWall(w);
        break;
      }
      case 'wset':
        walls.get(tk[1])[`set${tk[2]}`](parse(tk[3], `set${tk[2]}`));
        break;
      case 'wat':
        walls.get(tk[1])[tk[2] === 'start' ? 'setWallAtStart' : 'setWallAtEnd'](tk[3] === 'null' ? null : walls.get(tk[3]));
        break;
      case 'wlisten':
        walls.get(tk[1]).addPropertyChangeListener((ev) => t.line(`M ${tk[1]} ${ev.getPropertyName()} ${v(ev.getPropertyName(), ev.getOldValue())} ${v(ev.getPropertyName(), ev.getNewValue())}`));
        break;
      case 'select':
        home.setSelectedItems(pageArray(page, tk.slice(1).map((id) => walls.get(id))));
        break;
      case 'new':
        c = new WallController(home, prefs, t.viewFactory(), null, tk[1] === 'undo' ? undo : null);
        for (const p of CONTROLLER_PROPERTIES) {
          c.addPropertyChangeListener(p, (ev) => t.line(`E ${p} ${v(p, ev.getOldValue())} ${v(p, ev.getNewValue())}`));
        }
        for (const [prefix, b] of [['EL', c.getLeftSideBaseboardController()], ['ER', c.getRightSideBaseboardController()]]) {
          for (const p of BASEBOARD_PROPERTIES) {
            b.addPropertyChangeListener(p, (ev) => t.line(`${prefix} ${p} ${v(p, ev.getOldValue())} ${v(p, ev.getNewValue())}`));
          }
        }
        break;
      case 'call': {
        const dot = tk[1].indexOf('.');
        const obj = target(tk[1].slice(0, dot));
        const method = tk[1].slice(dot + 1);
        obj[method](...tk.slice(2).map((s) => parse(s, method)));
        break;
      }
      case 'state':
        t.line(`S ${state()}`);
        break;
      case 'walls':
        for (const [id, w] of walls) {
          t.line(`W ${id} ${wallLine(w)}`);
        }
        break;
      case 'modify':
        c.modifyWalls();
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
