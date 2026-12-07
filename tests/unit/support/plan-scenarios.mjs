// The scenarios of tests/unit/fixtures/plan-controller/scenarios.txt, played on the core's PlanController (viewcontroller wave, plan 4,
// Task 1: the gesture harness, ruling V4-C). The same file is read by the Java program of tests/unit/fixtures/plan-controller/java-output.txt
// (its "#" lines), which plays every scenario on the bb90e71 PlanController by reflection and prints one section per scenario; the test plays it
// here and compares the lines of each section one by one. Every later task of plan 4 adds its scenarios to that file and, when it needs a new
// verb, one case to each interpreter (and a line below): the Java program and this file are the only two places that know the language.
//
// A scenario is "@ <name>" and its commands, one per line. Each scenario starts from a fresh home, preferences, undo manager and view factory;
// "new" makes the PlanController (the public constructor over those). The controller is driven through the calls a view makes (gestures and public methods) and, with `call`, by the protected and private methods a scenario names.
//
// The home (ids name items; "top", "obs", "env", "compass", "home", "prefs", "view", "state", "c" and "n<digits>" are the harness's own names and refused,
// and so is an id used twice: a collision stops the scenario with an exception, it never shadows an item):
//   prefs unit=<LengthUnit> magnetism=<b> wallthickness=<f> wallheight=<f> floorthickness=<f> wallpattern=<name>|null roomfloorcolor=<hex>|null   the preferences' setters (they fire);
//                                             missing=<key>,<key> and empty=<key>,<key>: those localized strings are unknown (getLocalizedString throws IllegalArgumentException) or empty
//                                             A scenario starts with unit=CENTIMETER magnetism=true wallthickness=7.5 wallheight=250 floorthickness=12 on both sides (planPreferences);
//                                             the new wall pattern (a CatalogTexture of that name) and the new room floor colour (an Integer) answer null until a scenario sets them, and the default text style is
//                                             UserPreferences' own (the scenario "the preferences the controller reads answer the same on both sides" prints them)
//   level <id> <name> <elevation> <floorThickness> <height> [viewable=<b>]   makes a level and adds it to the home (newlevel: not added)
//   wall <id> <xs> <ys> <xe> <ye> <thickness> <height> [arc=<f>] [start=<id>] [end=<id>] [level=<id>]
//   room <id> <x,y;x,y;...> [level=<id>]   poly <id> <x,y;x,y;...> [thickness=<f>] [closed=<b>] [level=<id>]
//   dim <id> <xs> <ys> <xe> <ye> <offset> [level=<id>]   label <id> <text> <x> <y> [level=<id>]
//   piece <id> <w> <d> <h> <x> <y> <elevation> <angle> [kind=plain|door|shelf|light] [movable=<b>] [resizable=<b>] [drop=<f>] [pitch=<f>] [mirrored=<b>] [level=<id>]
//                                             a door also takes [wallthickness=<f>] [walldistance=<f>] (fractions of its depth, 1 and 0 at first) and [deformable=<b>] (its width and depth are deformable, true at first); a plain piece takes [deformable=<b>] (it is deformable, true at first);
//                                             a light (kind=light, one light source) takes [power=<f>] (its power, 0.5 at first)
//                                             a shelf unit takes [shelves=<f>,<f>...] (its shelf elevations, 30 at first) and [boxes=<xl,yl,zl,xu,yu,zu>;...] (its shelf boxes, none at first)
//   sizeinplan <b>                            whether the plan view can give the size of a piece in the plan (true at first; false: getPieceOfFurnitureSizeInPlan answers null)
//   textbox <height> <descent>                the plan view's text bounds reach <height> above and <descent> below the baseline y (10 and 0 at first)
//   lock <b>   selectlevel <id>|null   select <id>...      (a "level=" the command omits keeps the level the home gives the item: the selected one)
//   elevdim <id> <x> <y> <elevationStart> <elevationEnd> <offset> [level=<id>]   an elevation dimension line (the same point at two elevations)
//   group <id> <name> <pieceId>... [level=<id>]   a furniture group made of those pieces, which leave the home (the pieces keep their ids)
// `call state.<method>` passes the numbers of the line as JavaScript numbers to the state's float parameters (the states do not round at entry: the controller does), so a call of a state's gesture method with a non-float number
// would differ from Java's reflection, which converts to float, for a reason of the harness: give floats.
// The controller and its gestures (the gesture verbs call the same public methods a view calls, nothing else):
//   new                                       PlanController(home, prefs, factory, null, undo)
//   press <x> <y> [clicks=<n>] [shift] [align] [dup] [magnet]   pressMouse(x, y, clicks (1), shift, alignment, duplication, magnetism toggled)
//   move <x> <y> | release <x> <y>            moveMouse | releaseMouse
//   click <x> <y> [flags]                     a press of one click and the release at the same point
//   dblclick <x> <y> [flags]                  press (1 click), release, press (2 clicks), release, all at that point
//   escape | mode <NAME>                      escape() | setMode(PlanController.Mode.<NAME>)
//   wait <ms>                                 lets <ms> milliseconds pass (Java: Thread.sleep; the core's clock, Date.now, stands still between the commands but for this verb)
//   call <target>.<method> <args>             any call by Java's name (a public method, or a protected or private one of the controller), on c, home, prefs, view (the plan view), state (the controller's current state object, Task 7), or an item id; its result prints as "R <value>".
//                                             The gestures the verbs do not name go through it: zoom, moveSelection, toggleMagnetism, setAlignmentActivated,
//                                             setDuplicationActivated, setEditionActivated, updateEditableProperty e:LENGTH 120, selectAll, deleteSelection,
//                                             setSelectedLevel i:l1, addLevel, startDraggedItems list:a,b 10 20 ...
//   listen plan | unlisten plan               the plan controller's property listeners (added, then removed: removePropertyChangeListener)
//   listenprop add|remove <PROPERTY>|null     add or remove the plan listener on one property (null: Java's NullPointerException at property.name())
//   undo | redo                               the undo manager (javax.swing.undo.UndoManager) the posted edits go to; prints "U undo <name>" first
// What is printed:
//   A <command>        each command; X <class>: <message> when it throws (the class and message compared as docs/TESTING.md says)
//   F <create...>      each call of the view factory ("controller", "preferences", "home" for those arguments)
//   V <method> <args>  each call on the plan view that is not a question the stub answers (every number prints as a float), and the views the
//                      factory makes ("V displayView <name>-view <parent>", the plan view being "plan-view")
//   M <id> <property> <old> <new>   a property change of an item or level (after "listen home"; an item added later is listened to from its first add, once)
//   M <collection> ADD|DELETE <id> <index>   M selection <ids>   M home <property> <old> <new>   (listen home)   M plan <property> <old> <new> (listen plan)
//   U posted <name> undo=<name> redo=<name> significant=<b>   an edit posted to the undo support; U undo|redo <name>
//   state              LV levels (an elevation index outside 0 to 65535 prints ` index=<n>`), W walls, RM rooms, PL polylines, D dimension lines, LB labels, P furniture, then S: selection, selected level, lock,
//                      all-levels flag, the mode and the scale. An item the scenario did not name prints as n1, n2, ... in the order it is first printed.
//                      A piece whose size in the plan is not its size prints ` plan=<w>x<d>x<h>`, and a door bound to its wall ` bound=true`.
// A dimension line or a wall that a called method returns and the home does not hold prints in its "R" line by its points, DL(xs ys xe ye offset) and Wall(xs ys xe ye thickness).
// A call may also name a method the controller does not make public (a protected or private one of Java, found by name and number of arguments: isItemMovable,
// getDetectableRoomsAtSelectedLevel, getWallResizeState, createLabel ...).
// A value is null, a decimal (a float), d:<n> (a double: the Java program passes the float it casts to, or a Double where the parameter is an Object: updateEditableProperty), c:<hex> (an Integer colour), n:<int>
// (an Integer, where the parameter is an Object: updateEditableProperty), i32:<int> (an int, where the parameter is an int: a decimal is a float on the core's side, which holds no int above 2^24), true or false, e:<NAME> (the constant of the enumeration the method takes: setMode, updateEditableProperty and pressMouse's pointer type, the only ones the interpreter knows; a name the enumeration lacks stops the run, as Java's Enum.valueOf does), s:<text> (_ is a space), i:<id> (an item), list:<id>,<id> (a List of items, or an array of them where the parameter is one: Room [], Polyline []), ia:<n>,<n> (an int array), area:<x>,<y>;<x>,<y>... (the Area of the polygon through those points), ts:<size>[,b][,i][,LEFT|CENTER|RIGHT] (a TextStyle), tex:<name> (a HomeTexture; tex2:<name> a second one equal to it)
// bb:<thickness>,<height>[,<hex colour>] (a Baseboard), bg:<name> (a BackgroundImage, one per name), fa:<f>,<f>... (a float array) and fa2:<x>,<y>;<x>,<y>... (a float array of points); where the parameter is a double,
// the number is the double (d:<n> or a decimal); a "\u<4 hex digits>" in a text (s:) is that character (s:\u00a0 is a non-breaking space). A TextStyle, a Baseboard and a texture print as TextStyle(<size> <bold> <italic> <alignment>), BB(<thickness>/<height>/<colour>/<texture>) and tex(<name>).
//
// The feedback values print in full: the tool tip patterns carry their argument ("<key>=%s", both preferences doubles), so "V setToolTipFeedback" holds the formatted lengths and angles,
// and a dimension line of "V setDimensionLinesFeedback" prints as DL(xs ys xe ye offset).
// The plan view (both sides answer the controller's PlanView calls the same way; V4-C): getScale is the scale setScale last set (1 at first),
// getPixelLength 1 / scale, convertXPixelToModel(px) = px / scale (a float), convertXModelToScreen(x) = Math.round(x * scale), an int saturated at Integer.MIN_VALUE and MAX_VALUE as
// Java's Math.round(float) (the bridge Math.roundToInt, ruling V4-T5-F1), isFurnitureSizeInPlanSupported
// true, getPieceOfFurnitureSizeInPlan [width, depth, height] (a "V" line), getTextBounds the rectangle [[x - w/2, y - h], [x + w/2, y - h], [x + w/2, y + d],
// [x - w/2, y + d]] with h = 10 and d = 0 (the "textbox" verb sets them) and w = 10 * the text's length (the angle and the style are printed, not used), the rulers null, canImportDraggedItems false, and every other
// call a "V" line answering what Java's default for the return type is. A divergence that depends on a real font's bounds is out of reach (page code).
// A tool tip's text is the view's argument as the preferences' length unit formats it ("126 cm", "-12"): it is compared at that display precision, so a float-level mismatch of the
// length or the angle behind it shows only where it crosses a rounding boundary. A scenario that must pin such a value to the bit needs a "state" line of the item it came from.
// The numbers of a "M" line (and of an "R" line, by the property its getter names: getNewRoomFloorColor is NEW_ROOM_FLOOR_COLOR) print as floats, except the integer properties (`isIntegerProperty` of scenario-common.mjs: the colours and the like): JavaScript has one number type.
import vm from 'node:vm';
import { pageArray } from './core.mjs';
import { tracer } from './wizard-trace.mjs';
import { idNamer, isIntegerProperty, listenSelection, readScenarios, textureNamed, undoRecorder, untrail, valuePrinter } from './scenario-common.mjs';

export { readScenarios };

/**
 * The name the core gives the private shape of a Java overload that a "call" on the controller or one of its states reaches (docs/AUDIT.md, form 3: <name>With<Param>), by the method's
 * name, the number of arguments and, for the two pairs that share their arity, what the arguments are; the plain name for every other call.
 */
const PRIVATE_SHAPES = {
  'selectAndShowItems/2': 'selectAndShowItemsWithAllLevelsSelection',
  'selectItems/2': 'selectItemsWithAllLevelsSelection',
  'computeIntersection/4': 'computeIntersectionWithPoint1',
  'getDimensionLineBetweenPoints/5': 'getDimensionLineBetweenPointsWithDistanceBetweenPointsSq',
  'getSelectableItemAt/3': 'getSelectableItemAtWithIgnoreGroupsFurniture',
  'getSelectableItemsAt/4': 'getSelectableItemsAtWithStopAtFirstItem',
  'getWallAngleInDegrees/2': 'getWallAngleInDegreesWithStartPointToEndPointDistance',
  'addLevel/1': 'addLevelWithSameElevation',
  'postCreateRooms/4': 'postCreateRoomsWithRooms',
  'postCreatePolylines/4': 'postCreatePolylinesWithPolylines',
};
function shapeName(page, method, args) {
  if (method === 'getPath' && !Array.isArray(args[0])) {
    return 'getPathWithArea';
  }
  if (method === 'isIntersectionEmpty' && args[1] instanceof page.Wall) {
    return 'isIntersectionEmptyWithPiece';
  }
  return PRIVATE_SHAPES[`${method}/${args.length}`] ?? method;
}

/** The ids a scenario may not use: the harness's own names. */
export const RESERVED_IDS = ['c', 'home', 'prefs', 'view', 'state', 'top', 'obs', 'env', 'compass'];

/** The methods of the PlanView interface (with TransferableView, ExportableView and View): the plan view stub answers these and nothing else, so that duck typing never finds a method it has not got. */
const PLAN_VIEW_METHODS = new Set(['canImportDraggedItems', 'convertXModelToScreen', 'convertXPixelToModel', 'convertYModelToScreen', 'convertYPixelToModel', 'createTransferData', 'deleteFeedback',
  'deleteToolTipFeedback', 'exportData', 'getHorizontalRuler', 'getPieceOfFurnitureSizeInPlan', 'getPixelLength', 'getPrintPreferredScale', 'getScale', 'getTextBounds', 'getVerticalRuler',
  'isFormatTypeSupported', 'isFurnitureSizeInPlanSupported', 'makePointVisible', 'makeSelectionVisible', 'moveView', 'setAlignmentFeedback', 'setAngleFeedback', 'setCursor',
  'setDimensionLinesFeedback', 'setDraggedItemsFeedback', 'setRectangleFeedback', 'setResizeIndicatorVisible', 'setScale', 'setToolTipEditedProperties', 'setToolTipEditedPropertyValue',
  'setToolTipFeedback']);
const HOME_PROPERTIES = ['SELECTED_LEVEL', 'BASE_PLAN_LOCKED', 'ALL_LEVELS_SELECTION', 'CAMERA'];
const PLAN_PROPERTIES = ['MODE', 'MODIFICATION_STATE', 'BASE_PLAN_MODIFICATION_STATE', 'SCALE'];
const NAMES = /^n[0-9]+$/;

/** The mode named <code>name</code>. */
function modeNamed(page, name) {
  return known(page.PlanController.Mode, name, 'PlanController.Mode');
}

/** The constants of PlanController.EditableProperty (PlanController.java:117), plain strings on the page. */
const EDITABLE_PROPERTIES = ['X', 'Y', 'LENGTH', 'DIAGONAL', 'ANGLE', 'THICKNESS', 'OFFSET', 'ARC_EXTENT'];

/** <code>table[name]</code> of an enumeration's constants, refusing a name the enumeration lacks, as the Java program's Enum.valueOf does. */
function known(table, name, enumeration) {
  if (!Object.prototype.hasOwnProperty.call(table, name)) {
    throw new Error(`No enum constant ${enumeration}.${name}`);
  }
  return table[name];
}

const text = (word) => word.replace(/_/g, ' ').replace(/\\u([0-9a-f]{4})/g, (match, hex) => String.fromCharCode(parseInt(hex, 16)));
const opt = (tk, key, fallback) => {
  const found = tk.find((word) => word.startsWith(`${key}=`));
  return found === undefined ? fallback : found.slice(key.length + 1);
};
const flag = (tk, word) => tk.includes(word);

/**
 * The preferences of a scenario: a UserPreferences whose strings are their keys ("key:arg1,arg2" with arguments) except the tool tip patterns, which carry their argument ("key=%s",
 * as the Java program's), set to the values the Java program sets: centimetres, magnetism on, a wall of 7.5 by 250 and a floor of 12. Every preference PlanController reads is one of those,
 * or answers null on both sides (the new wall pattern, the new room floor colour).
 */
export function planPreferences(page) {
  page.Locale.setDefault('en');
  class PlanPreferences extends page.UserPreferences {
    getLocalizedString(_resourceClass, resourceKey, ...args) {
      if (this.missingKeys.has(resourceKey)) {
        throw new page.IllegalArgumentException(`Unknown key ${resourceKey}`);
      }
      if (this.emptyKeys.has(resourceKey)) {
        return '';
      }
      if (resourceKey.endsWith('ToolTipFeedback')) {
        return `${resourceKey}=%s`;
      }
      return args.length === 0 ? resourceKey : `${resourceKey}:${args.join(',')}`;
    }
  }
  const prefs = new PlanPreferences();
  // the keys "prefs missing=" names are unknown (IllegalArgumentException), those "prefs empty=" names are empty strings
  prefs.missingKeys = new Set();
  prefs.emptyKeys = new Set();
  prefs.setUnit(page.LengthUnit.CENTIMETER);
  prefs.setMagnetismEnabled(true);
  prefs.setNewWallThickness(7.5);
  prefs.setNewWallHeight(250);
  prefs.setNewFloorThickness(12);
  return prefs;
}

/** The lines the core prints for the <code>commands</code> of one scenario, in the Java program's format. */
export function playScenario(page, commands) {
  const t = tracer(page);
  const { PlanController, Home, Level, Wall, Room, Polyline, DimensionLine, Label, CatalogPieceOfFurniture, CatalogDoorOrWindow, HomePieceOfFurniture,
    HomeDoorOrWindow } = page;
  const home = new Home();
  const prefs = planPreferences(page);
  const items = new Map([['top', home.getTopCamera()], ['obs', home.getObserverCamera()], ['home', home], ['env', home.getEnvironment()], ['prefs', prefs],
    ['compass', home.getCompass()]]);
  const extra = new Map();
  const manager = new page.javax.swing.undo.UndoManager();
  const { undo } = undoRecorder(page, t, { manager, untrailed: true });
  const views = { scale: 1, plan: null, height: 10, descent: 0, sizeInPlan: true };
  const pageMath = vm.runInContext('Math', page);
  let c = null;
  // a dimension line or a wall a called method returns, not in the home, prints by its points (in the "R" line of the call)
  let loose = false;
  const id = idNamer(items, extra, (o) => {
    if (o === views.plan) {
      return 'plan-view';
    } else if (loose && o instanceof DimensionLine && !home.getDimensionLines().includes(o)) {
      return `DL(${[o.getXStart(), o.getYStart(), o.getXEnd(), o.getYEnd(), o.getOffset()].map((n) => t.float(n)).join(' ')})`;
    } else if (loose && o instanceof Wall && !home.getWalls().includes(o)) {
      return `Wall(${[o.getXStart(), o.getYStart(), o.getXEnd(), o.getYEnd(), o.getThickness()].map((n) => t.float(n)).join(' ')})`;
    }
    return null;
  });
  /** Names an item of the scenario; the harness's own names, the n<digits> it gives the objects it names itself and an id already used are refused. */
  const define = (name, o) => {
    if (RESERVED_IDS.includes(name) || NAMES.test(name) || items.has(name)) {
      throw new page.IllegalArgumentException(`id ${name} is reserved or already used`);
    }
    items.set(name, o);
    return o;
  };
  /** A value as the program prints it; <code>property</code> names the property of an event, whose Integer numbers print without a decimal point. */
  const textures = textureNamed(page);
  const backgrounds = new Map();
  // the Polyline enumerations are numbers in the core (a TypeScript enum with its reverse mapping); Java prints the constant's name
  const polylineEnums = { JOIN_STYLE: 'JoinStyle', CAP_STYLE: 'CapStyle', DASH_STYLE: 'DashStyle', START_ARROW_STYLE: 'ArrowStyle', END_ARROW_STYLE: 'ArrowStyle' };
  const plainValue = valuePrinter(t, id, (n, property = '') => (property in polylineEnums ? page.Polyline[polylineEnums[property]][n] : isIntegerProperty(property) ? String(n) : t.float(n)));
  /** A value of an "M", "R" or state line: the printer of scenario-common.mjs, and a text style, a baseboard and a texture as the Java program prints them. */
  const v = (o, kind) => {
    if (o instanceof page.TextStyle) {
      return `TextStyle(${t.float(o.getFontSize())} ${o.isBold()} ${o.isItalic()} ${page.TextStyle.Alignment[o.getAlignment()]})`;
    } else if (o instanceof page.Baseboard) {
      return `BB(${t.float(o.getThickness())}/${t.float(o.getHeight())}/${o.getColor()}/${v(o.getTexture())})`;
    } else if (o instanceof page.HomeTexture) {
      return `tex(${o.getName()})`;
    }
    return plainValue(o, kind);
  };
  /** A value in a "V" line: every number prints as a float, a class by its simple name, an array of values without spaces. */
  const vv = (o) => {
    if (typeof o === 'number') {
      return t.float(o);
    } else if (typeof o === 'function') {
      return o.name;
    } else if (Array.isArray(o)) {
      return `[${o.map(vv).join(',')}]`;
    } else if (o instanceof DimensionLine) {
      return `DL(${t.float(o.getXStart())} ${t.float(o.getYStart())} ${t.float(o.getXEnd())} ${t.float(o.getYEnd())} ${t.float(o.getOffset())})`;
    }
    return v(o);
  };
  /** An argument of a plan view call: a cursor and the editable properties are enumeration constants, which print by name (JavaScript holds them as numbers and strings). */
  const shownArg = (method, index, a) => {
    if (method === 'setCursor') {
      return page.PlanView.CursorType[a];
    } else if (index === 0 && (method === 'setToolTipEditedProperties' || method === 'setToolTipEditedPropertyValue')) {
      return Array.isArray(a) ? `[${a.join(',')}]` : a;
    }
    return vv(a);
  };
  const planView = new Proxy({}, {
    get(object, method) {
      if (typeof method !== 'string' || !PLAN_VIEW_METHODS.has(method)) {
        return undefined;
      }
      switch (method) {
        case 'getScale': return () => views.scale;
        case 'getPixelLength': return () => Math.fround(1 / views.scale);
        case 'convertXPixelToModel': case 'convertYPixelToModel': return (px) => Math.fround(px / views.scale);
        case 'convertXModelToScreen': case 'convertYModelToScreen': return (n) => pageMath.roundToInt(Math.fround(n * views.scale));
        case 'isFurnitureSizeInPlanSupported': return () => true;
        case 'getHorizontalRuler': case 'getVerticalRuler': return () => null;
        default:
      }
      return (...args) => {
        t.line(`V ${method}${args.map((a, i) => ` ${shownArg(method, i, a)}`).join('')}`);
        switch (method) {
          case 'setScale':
            views.scale = args[0];
            return undefined;
          case 'getPieceOfFurnitureSizeInPlan':
            return views.sizeInPlan ? pageArray(page, [args[0].getWidth(), args[0].getDepth(), args[0].getHeight()]) : null;
          case 'getTextBounds': {
            const [string, , px, py] = args;
            const w = Math.fround(string.length * 10);
            return pageArray(page, [[Math.fround(px - w / 2), Math.fround(py - views.height)], [Math.fround(px + w / 2), Math.fround(py - views.height)],
              [Math.fround(px + w / 2), Math.fround(py + views.descent)], [Math.fround(px - w / 2), Math.fround(py + views.descent)]].map((row) => pageArray(page, row)));
          }
          case 'canImportDraggedItems':
            return false;
          default:
            return undefined;
        }
      };
    },
  });
  views.plan = planView;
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
          if (name === 'createPlanView') {
            return planView;
          }
          const label = `${name.replace('create', '').replace('View', '')}-view`;
          return { displayView: (parent) => t.line(`V displayView ${label} ${v(parent)}`) };
        };
      },
    });
  })();
  const floatOf = (s) => page.Float.parseFloat(s);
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
      const constants = { setMode: (name) => modeNamed(page, name), pressMouse: (name) => known(page.View.PointerType, name, 'View.PointerType'),
        updateEditableProperty: (name) => known(Object.fromEntries(EDITABLE_PROPERTIES.map((property) => [property, property])), name, 'PlanController.EditableProperty') };
      if (!(method in constants)) {
        throw new page.IllegalArgumentException(`no enumeration known for ${method}`);
      }
      return constants[method](tk.slice(2));
    } else if (tk.startsWith('i32:')) {
      const value = Number(tk.slice(4));
      if (!Number.isInteger(value) || value !== (value | 0)) {
        throw new Error(`i32: is not an int: ${tk}`);
      }
      return value;
    } else if (tk.startsWith('n:')) {
      return Number(tk.slice(2));
    } else if (tk.startsWith('s:')) {
      return text(tk.slice(2));
    } else if (tk.startsWith('i:')) {
      return items.get(tk.slice(2));
    } else if (tk.startsWith('ts:')) {
      const parts = tk.slice(3).split(',');
      const style = new page.TextStyle(floatOf(parts[0]), parts.includes('b'), parts.includes('i'));
      const alignment = parts.find((part) => ['LEFT', 'CENTER', 'RIGHT'].includes(part));
      return alignment === undefined ? style : style.deriveStyleWithAlignment(page.TextStyle.Alignment[alignment]);
    } else if (tk.startsWith('tex:') || tk.startsWith('tex2:')) {
      return textures(tk.slice(tk.indexOf(':') + 1), tk.startsWith('tex2:') ? 2 : 1);
    } else if (tk.startsWith('bb:')) {
      const parts = tk.slice(3).split(',');
      return page.Baseboard.getInstance(floatOf(parts[0]), floatOf(parts[1]), parts.length > 2 ? parseInt(parts[2], 16) | 0 : null, null);
    } else if (tk.startsWith('bg:')) {
      const name = tk.slice(3);
      if (!backgrounds.has(name)) {
        backgrounds.set(name, new page.BackgroundImage(new page.URLContent(`file:/${name}.png`), 10, 0, 0, 10, 0, 1, 2));
      }
      return backgrounds.get(name);
    } else if (tk.startsWith('fa2:') || tk.startsWith('da2:')) {
      return tk.startsWith('fa2:') ? points(tk.slice(4)) : pageArray(page, tk.slice(4).split(';').map((p) => pageArray(page, p.split(',').map(Number))));
    } else if (tk.startsWith('fa:') || tk.startsWith('da:')) {
      return pageArray(page, tk.slice(3).split(',').map(tk.startsWith('fa:') ? floatOf : Number));
    } else if (tk.startsWith('list:')) {
      return pageArray(page, tk.length > 5 ? tk.slice(5).split(',').map((name) => items.get(name)) : []);
    } else if (tk.startsWith('ia:')) {
      return pageArray(page, tk.slice(3).split(',').map(Number));
    } else if (tk.startsWith('area:')) {
      const path = new page.java.awt.geom.GeneralPath();
      tk.slice(5).split(';').forEach((p, i) => {
        const [px, py] = p.split(',').map(floatOf);
        return i === 0 ? path.moveTo(px, py) : path.lineTo(px, py);
      });
      path.closePath();
      return new page.java.awt.geom.Area(path);
    }
    return floatOf(tk);
  };
  const levelOf = (tk) => {
    const name = opt(tk, 'level', null);
    return name === null ? null : items.get(name);
  };
  const points = (word) => pageArray(page, word.split(';').map((p) => pageArray(page, p.split(',').map(floatOf))));
  const planListener = (ev) => t.line(`M plan ${ev.getPropertyName()} ${v(ev.getOldValue())} ${v(ev.getNewValue())}`);
  const hooked = new Set();
  const hook = (item) => !hooked.has(item) && hooked.add(item) && item.addPropertyChangeListener((ev) => t.line(`M ${id(ev.getSource())} ${ev.getPropertyName()} ${v(ev.getOldValue(), ev.getPropertyName())}`
    + ` ${v(ev.getNewValue(), ev.getPropertyName())}`));
  const collection = (name) => (ev) => {
    t.line(`M ${name} ${ev.getType() === page.CollectionEvent.Type.ADD ? 'ADD' : 'DELETE'} ${id(ev.getItem())} ${ev.getIndex()}`);
    if (ev.getType() === page.CollectionEvent.Type.ADD) {
      hook(ev.getItem());
    }
  };
  const homelisten = () => {
    for (const list of [home.getWalls(), home.getRooms(), home.getPolylines(), home.getDimensionLines(), home.getLabels(), home.getFurniture(), home.getLevels()]) {
      list.forEach(hook);
    }
    hook(home.getCompass());
    hook(home.getObserverCamera());
    home.addWallsListener(collection('walls'));
    home.addRoomsListener(collection('rooms'));
    home.addPolylinesListener(collection('polylines'));
    home.addDimensionLinesListener(collection('dimensionLines'));
    home.addLabelsListener(collection('labels'));
    home.addFurnitureListener(collection('furniture'));
    home.addLevelsListener(collection('levels'));
    listenSelection(t, home, id);
    for (const name of HOME_PROPERTIES) {
      home.addPropertyChangeListener(name, (ev) => t.line(`M home ${ev.getPropertyName()} ${v(ev.getOldValue())} ${v(ev.getNewValue())}`));
    }
  };
  const state = () => {
    for (const l of home.getLevels()) {
      t.line(`LV ${id(l)} ${t.float(l.getElevation())} ${t.float(l.getFloorThickness())} ${t.float(l.getHeight())} viewable=${l.isViewable()}${l.getElevationIndex() < 0 || l.getElevationIndex() > 65535 ? ` index=${l.getElevationIndex()}` : ''}`);
    }
    for (const w of home.getWalls()) {
      t.line(`W ${id(w)} ${t.float(w.getXStart())} ${t.float(w.getYStart())} ${t.float(w.getXEnd())} ${t.float(w.getYEnd())} th=${t.float(w.getThickness())}`
        + ` h=${t.float(w.getHeight())} arc=${t.float(w.getArcExtent())} start=${v(w.getWallAtStart())} end=${v(w.getWallAtEnd())} lvl=${v(w.getLevel())}`);
    }
    for (const r of home.getRooms()) {
      t.line(`RM ${id(r)} ${v(r.getPoints())} lvl=${v(r.getLevel())}`);
    }
    for (const p of home.getPolylines()) {
      t.line(`PL ${id(p)} ${v(p.getPoints())} closed=${p.isClosedPath()} th=${t.float(p.getThickness())} lvl=${v(p.getLevel())}`);
    }
    for (const d of home.getDimensionLines()) {
      t.line(`D ${id(d)} ${t.float(d.getXStart())} ${t.float(d.getYStart())} ${t.float(d.getXEnd())} ${t.float(d.getYEnd())} offset=${t.float(d.getOffset())} lvl=${v(d.getLevel())}`);
    }
    for (const l of home.getLabels()) {
      t.line(`LB ${id(l)} ${v(l.getText())} ${t.float(l.getX())} ${t.float(l.getY())} ${t.float(l.getAngle())} lvl=${v(l.getLevel())}`);
    }
    for (const p of home.getFurniture()) {
      const plan = p.getWidthInPlan() !== p.getWidth() || p.getDepthInPlan() !== p.getDepth() || p.getHeightInPlan() !== p.getHeight()
        ? ` plan=${t.float(p.getWidthInPlan())}x${t.float(p.getDepthInPlan())}x${t.float(p.getHeightInPlan())}` : '';
      t.line(`P ${id(p)} ${t.float(p.getX())} ${t.float(p.getY())} elev=${t.float(p.getElevation())} angle=${t.float(p.getAngle())}`
        + ` ${t.float(p.getWidth())}x${t.float(p.getDepth())}x${t.float(p.getHeight())} lvl=${v(p.getLevel())}${plan}${p instanceof HomeDoorOrWindow && p.isBoundToWall() ? ' bound=true' : ''}`);
    }
    t.line(`S SEL${home.getSelectedItems().map((s) => ` ${id(s)}`).join('')} selLevel=${v(home.getSelectedLevel())} locked=${home.isBasePlanLocked()}`
      + ` allLevels=${home.isAllLevelsSelection()} mode=${c === null ? 'null' : c.getMode().name()} scale=${c === null ? 'null' : t.float(c.getScale())}`);
  };
  const gesture = (verb, tk) => {
    const [px, py] = [floatOf(tk[1]), floatOf(tk[2])];
    const [shift, align, dup, magnet] = ['shift', 'align', 'dup', 'magnet'].map((word) => flag(tk, word));
    const clicks = Number(opt(tk, 'clicks', '1'));
    if (verb === 'press') {
      c.pressMouse(px, py, clicks, shift, align, dup, magnet);
    } else {
      c.pressMouse(px, py, 1, shift, align, dup, magnet);
      c.releaseMouse(px, py);
      if (verb === 'dblclick') {
        c.pressMouse(px, py, 2, shift, align, dup, magnet);
        c.releaseMouse(px, py);
      }
    }
  };
  const exec = (tk) => {
    switch (tk[0]) {
      case 'prefs':
        for (const word of tk.slice(1)) {
          const [key, val] = [word.slice(0, word.indexOf('=')), word.slice(word.indexOf('=') + 1)];
          const setters = {
            unit: () => prefs.setUnit(page.LengthUnit[val]), magnetism: () => prefs.setMagnetismEnabled(val === 'true'),
            wallthickness: () => prefs.setNewWallThickness(floatOf(val)), wallheight: () => prefs.setNewWallHeight(floatOf(val)),
            floorthickness: () => prefs.setNewFloorThickness(floatOf(val)),
            wallpattern: () => prefs.setNewWallPattern(val === 'null' ? null : new page.CatalogTexture(val, new page.URLContent(`file:/${val}.png`), 10, 10)),
            roomfloorcolor: () => prefs.setNewRoomFloorColor(val === 'null' ? null : parseInt(val, 16) | 0),
            missing: () => val.split(',').forEach((key) => prefs.missingKeys.add(key)), empty: () => val.split(',').forEach((key) => prefs.emptyKeys.add(key)),
          };
          if (!(key in setters)) {
            throw new page.IllegalArgumentException(key);
          }
          setters[key]();
        }
        break;
      case 'newlevel':
        define(tk[1], new Level(text(tk[2]), floatOf(tk[3]), floatOf(tk[4]), floatOf(tk[5])));
        break;
      case 'level': {
        const l = define(tk[1], new Level(text(tk[2]), floatOf(tk[3]), floatOf(tk[4]), floatOf(tk[5])));
        home.addLevel(l);
        if (opt(tk, 'viewable', 'true') === 'false') {
          l.setViewable(false);
        }
        break;
      }
      case 'wall': {
        const w = define(tk[1], new Wall(...tk.slice(2, 8).map(floatOf)));
        if (opt(tk, 'arc', null) !== null) {
          w.setArcExtent(floatOf(opt(tk, 'arc', null)));
        }
        if (opt(tk, 'start', null) !== null) {
          w.setWallAtStart(items.get(opt(tk, 'start', null)));
        }
        if (opt(tk, 'end', null) !== null) {
          w.setWallAtEnd(items.get(opt(tk, 'end', null)));
        }
        home.addWall(w);
        if (opt(tk, 'level', null) !== null) {
          w.setLevel(levelOf(tk));
        }
        break;
      }
      case 'room': {
        const r = define(tk[1], new Room(points(tk[2])));
        home.addRoom(r);
        if (opt(tk, 'level', null) !== null) {
          r.setLevel(levelOf(tk));
        }
        break;
      }
      case 'poly': {
        const p = define(tk[1], new Polyline(points(tk[2])));
        if (opt(tk, 'thickness', null) !== null) {
          p.setThickness(floatOf(opt(tk, 'thickness', null)));
        }
        if (opt(tk, 'closed', null) !== null) {
          p.setClosedPath(opt(tk, 'closed', null) === 'true');
        }
        home.addPolyline(p);
        if (opt(tk, 'level', null) !== null) {
          p.setLevel(levelOf(tk));
        }
        break;
      }
      case 'dim': {
        const d = define(tk[1], new DimensionLine(...tk.slice(2, 7).map(floatOf)));
        home.addDimensionLine(d);
        if (opt(tk, 'level', null) !== null) {
          d.setLevel(levelOf(tk));
        }
        break;
      }
      case 'label': {
        const l = define(tk[1], new Label(text(tk[2]), floatOf(tk[3]), floatOf(tk[4])));
        home.addLabel(l);
        if (opt(tk, 'level', null) !== null) {
          l.setLevel(levelOf(tk));
        }
        break;
      }
      case 'piece': {
        const [w, d, h] = tk.slice(2, 5).map(floatOf);
        const movable = opt(tk, 'movable', 'true') === 'true';
        const resizable = opt(tk, 'resizable', 'true') === 'true';
        const kind = opt(tk, 'kind', 'plain');
        const drop = floatOf(opt(tk, 'drop', '1'));
        let catalog;
        if (kind === 'door') {
          catalog = new CatalogDoorOrWindow(null, 'Door', null, null, null, null, null, null, null, null, w, d, h, 0, drop, movable, null, floatOf(opt(tk, 'wallthickness', '1')), floatOf(opt(tk, 'walldistance', '0')),
            true, opt(tk, 'deformable', 'true') === 'true', pageArray(page, []), null, false, null, null, resizable, true, true, null, null, null, null);
        } else if (kind === 'shelf') {
          const shelves = opt(tk, 'shelves', '30');
          const boxText = opt(tk, 'boxes', '');
          const boxes = boxText === '' ? null : pageArray(page, boxText.split(';').map((box) => new page.BoxBounds(...box.split(',').map(floatOf))));
          catalog = new page.CatalogShelfUnit(null, 'Shelf', null, null, null, null, null, null, null, null, null, w, d, h, 0, drop,
            pageArray(page, shelves === '' ? [] : shelves.split(',').map(floatOf)), boxes, movable, null, null, 0, null, null, resizable, true, true, true, null, null, null, null, null);
        } else if (kind === 'light') {
          catalog = new page.CatalogLight(null, 'Light', null, null, null, null, null, null, null, null, w, d, h, 0, drop, movable, pageArray(page, [new page.LightSource(0.5, 0.5, 0.5, 0xFFFFFF)]), null, null, false, null, null, resizable, true, true, true,
            null, null, null);
        } else {
          catalog = new CatalogPieceOfFurniture(null, 'Chair', null, null, null, null, null, null, null, null, w, d, h, 0, drop, movable, null, null, false, null, null,
            resizable, opt(tk, 'deformable', 'true') === 'true', true, true, null, null, null, null);
        }
        const p = define(tk[1], kind === 'door' ? new HomeDoorOrWindow(catalog) : kind === 'shelf' ? new page.HomeShelfUnit(catalog) : kind === 'light' ? new page.HomeLight(catalog) : new HomePieceOfFurniture(catalog));
        p.setX(floatOf(tk[5]));
        p.setY(floatOf(tk[6]));
        p.setElevation(floatOf(tk[7]));
        p.setAngle(floatOf(tk[8]));
        if (opt(tk, 'pitch', '') !== '') {
          p.setPitch(floatOf(opt(tk, 'pitch', '')));
        }
        if (opt(tk, 'mirrored', 'false') === 'true') {
          p.setModelMirrored(true);
        }
        if (opt(tk, 'power', '') !== '') {
          p.setPower(floatOf(opt(tk, 'power', '')));
        }
        home.addPieceOfFurniture(p);
        if (opt(tk, 'level', null) !== null) {
          p.setLevel(levelOf(tk));
        }
        break;
      }
      case 'elevdim': {
        const [px, py, zs, ze, offset] = tk.slice(2, 7).map(floatOf);
        const d = define(tk[1], new DimensionLine(px, py, zs, px, py, ze, offset));
        home.addDimensionLine(d);
        if (opt(tk, 'level', null) !== null) {
          d.setLevel(levelOf(tk));
        }
        break;
      }
      case 'group': {
        const pieces = tk.slice(3).filter((word) => !word.includes('=')).map((name) => items.get(name));
        const g = define(tk[1], new page.HomeFurnitureGroup(pageArray(page, pieces), text(tk[2])));
        pieces.forEach((p) => home.deletePieceOfFurniture(p));
        home.addPieceOfFurniture(g);
        if (opt(tk, 'level', null) !== null) {
          g.setLevel(levelOf(tk));
        }
        break;
      }
      case 'sizeinplan':
        views.sizeInPlan = tk[1] === 'true';
        break;
      case 'textbox':
        [views.height, views.descent] = tk.slice(1, 3).map(floatOf);
        break;
      case 'lock':
        home.setBasePlanLocked(tk[1] === 'true');
        break;
      case 'selectlevel':
        home.setSelectedLevel(tk[1] === 'null' ? null : items.get(tk[1]));
        break;
      case 'select':
        home.setSelectedItems(pageArray(page, tk.slice(1).map((name) => items.get(name))));
        break;
      case 'listen':
        if (tk[1] === 'home') {
          homelisten();
        } else {
          for (const name of PLAN_PROPERTIES) {
            c.addPropertyChangeListener(name, planListener);
          }
        }
        break;
      case 'listenprop':
        c[tk[1] === 'add' ? 'addPropertyChangeListener' : 'removePropertyChangeListener'](tk[2] === 'null' ? null : tk[2], planListener);
        break;
      case 'unlisten':
        for (const name of PLAN_PROPERTIES) {
          c.removePropertyChangeListener(name, planListener);
        }
        break;
      case 'new':
        c = new PlanController(home, prefs, factory, null, undo);
        break;
      case 'press': case 'click': case 'dblclick':
        gesture(tk[0], tk);
        break;
      case 'move':
        c.moveMouse(floatOf(tk[1]), floatOf(tk[2]));
        break;
      case 'release':
        c.releaseMouse(floatOf(tk[1]), floatOf(tk[2]));
        break;
      case 'escape':
        c.escape();
        break;
      case 'wait':
        clock += Number(tk[1]);
        break;
      case 'mode':
        c.setMode(modeNamed(page, tk[1]));
        break;
      case 'call': {
        const dot = tk[1].indexOf('.');
        const name = tk[1].slice(0, dot);
        const method = tk[1].slice(dot + 1);
        const target = name === 'c' ? c : name === 'view' ? c.getView() : name === 'state' ? c.state : items.get(name);
        const args = tk.slice(2).map((s) => parse(s, method));
        // the private shapes of Java's overloads have a name of their own; else the method itself, or a static of the controller's class
        const jsMethod = name === 'c' || name === 'state' ? shapeName(page, method, args) : method;
        const callable = typeof target[jsMethod] === 'function' ? target[jsMethod].bind(target) : typeof target.constructor[jsMethod] === 'function' ? target.constructor[jsMethod].bind(target.constructor) : null;
        if (callable === null) {
          throw new Error(`no method ${jsMethod}/${args.length}`);
        }
        const result = callable(...args);
        if (result !== undefined) {
          loose = true;
          const shown = method === 'getPointerTypeLastMousePress' && result !== null ? page.View.PointerType[result] : v(result, method.replace(/^get/, '').replace(/([a-z])([A-Z])/g, '$1_$2').toUpperCase());
          loose = false;
          t.line(`R ${shown}`);
        }
        break;
      }
      case 'state':
        state();
        break;
      case 'undo':
        if (manager.canUndo()) {
          t.line(`U undo ${untrail(manager.getUndoPresentationName())}`);
        }
        manager.undo();
        break;
      case 'redo':
        if (manager.canRedo()) {
          t.line(`U redo ${untrail(manager.getRedoPresentationName())}`);
        }
        manager.redo();
        break;
      default:
        throw new page.IllegalArgumentException(tk[0]);
    }
  };
  // the page's clock stands still but for the "wait" verb, so that a wall or a point created "less than 300 ms" before is so whatever the machine's speed
  const PageDate = vm.runInContext('Date', page);
  const realNow = PageDate.now;
  let clock = realNow();
  PageDate.now = () => clock;
  try {
    for (const command of commands) {
      t.act(command, () => exec(command.split(/\s+/)));
    }
  } finally {
    PageDate.now = realNow;
  }
  return t.lines;
}
