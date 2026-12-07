// The trace of a wizard scenario, written as the Java program of tests/unit/fixtures/wizard/java-output.txt prints it (the program is
// that file's "#" lines; it drives the bb90e71 wizard controllers under OpenJDK 21). A test plays the same scenario on the core with
// these helpers and compares its lines with the section of the fixture that has the scenario's name, line by line:
//   E <property> <old> <new>    a property change of the controller
//   A <action>                  an action of the scenario; X <exception class>: <message> when it throws (a TypeError of the page
//                               stands for a NullPointerException, as docs/TESTING.md, "Java exceptions in the core", says, when
//                               its message is a null access, isNullAccess; any other TypeError prints as X TypeError: <message>)
//   F <create method> <args>    a call of the view factory
//   U posted <name> undo=<undo name> redo=<redo name> significant=<flag>   an undoable edit posted
//   S ..., H ..., C ...         a snapshot of the controller, the home or a catalogue, made by the test
// A float prints as Java's Float.toString when the number is a float, and as "double(<number>)" when it is not, so a double held
// where Java holds a float shows as a difference.
import fs from 'node:fs';
import vm from 'node:vm';

const texts = new Map();

/** The lines Java printed for the scenario <code>name</code> (the lines after "@ <name>", up to the next "@" line) in the fixture
 *  directory <code>fixture</code> (tests/unit/fixtures/<fixture>/java-output.txt: the wizard family's, or the choice controllers'). */
export function javaSection(name, fixture = 'wizard') {
  if (!texts.has(fixture)) {
    texts.set(fixture, fs.readFileSync(new URL(`../fixtures/${fixture}/java-output.txt`, import.meta.url), 'utf8'));
  }
  const text = texts.get(fixture);
  const lines = [];
  let inside = false;
  for (const line of text.split('\n')) {
    if (line.startsWith('#') || line === '') {
      continue;
    } else if (line.startsWith('@ ')) {
      inside = line === `@ ${name}`;
    } else if (inside) {
      lines.push(line);
    }
  }
  if (lines.length === 0) {
    throw new Error(`no section "@ ${name}" in the ${fixture} fixture`);
  }
  return lines;
}

/** The lines of the scenario <code>name</code> that belong to the actions whose name <code>matches</code>: each "A ..." line and the
 *  lines after it up to the next "A" line (F lines are left out: those printed while a controller is made come before the "A" line of the next action). */
export function javaActLines(name, fixture, matches) {
  const out = [];
  let keep = false;
  for (const line of javaSection(name, fixture)) {
    if (line.startsWith('A ')) {
      keep = matches(line.slice(2));
    }
    if (keep && !line.startsWith('F ')) {
      out.push(line);
    }
  }
  return out;
}

/** The second word of each line of the section <code>name</code> of the fixture <code>fixture</code>: the values a probe printed one per
 *  line ("H <int>" a hash code, "G <8 hex digits>" a float's raw bits, read as the float), as numbers. */
export function javaValues(name, fixture) {
  return javaSection(name, fixture).map((line) => {
    const [kind, value] = line.split(' ');
    return kind === 'G' ? new DataView(new Uint8Array(Buffer.from(value, 'hex')).buffer).getFloat32(0) : Number(value);
  });
}

/** A trace recorder for the page <code>page</code>: <code>lines</code>, and the helpers that add to them. */
export function tracer(page) {
  const labels = new Map();
  const lines = [];
  const pageTypeError = vm.runInContext('TypeError', page);
  const t = {
    lines,
    label(object, name) {
      labels.set(object, name);
      return object;
    },
    line(text) {
      lines.push(text);
    },
    float(value) {
      if (value == null) {
        return 'null';
      }
      return Object.is(Math.fround(value), value) ? page.Float.toString(value) : `double(${value})`;
    },
    floats(rows) {
      return rows == null ? 'null' : `[${rows.map((row) => `[${row.map((v) => t.float(v)).join(', ')}]`).join(', ')}]`;
    },
    value(v) {
      if (v == null) {
        return 'null';
      } else if (labels.has(v)) {
        return labels.get(v);
      } else if (typeof v === 'string') {
        return `'${v}'`;
      } else if (v instanceof page.BackgroundImage) {
        return `BI(${[v.getImage()].map(t.value)} ${[v.getScaleDistance(), v.getScaleDistanceXStart(), v.getScaleDistanceYStart(),
          v.getScaleDistanceXEnd(), v.getScaleDistanceYEnd(), v.getXOrigin(), v.getYOrigin()].map(t.float).join(' ')})`;
      }
      return String(v);
    },
    /** A listener of every property in <code>kinds</code> (name -> 'float', 'floats', an enum object, or 'value'). */
    listenAll(controller, kinds) {
      const listener = (ev) => {
        const kind = kinds[ev.getPropertyName()];
        const show = (v) => (v == null ? 'null' : kind === 'float' ? t.float(v) : kind === 'floats' ? t.floats(v)
          : typeof kind === 'object' ? kind[v] : t.value(v));
        lines.push(`E ${ev.getPropertyName()} ${show(ev.getOldValue())} ${show(ev.getNewValue())}`);
      };
      for (const name of Object.keys(kinds)) {
        controller.addPropertyChangeListener(name, listener);
      }
    },
    act(name, action) {
      lines.push(`A ${name}`);
      try {
        action();
      } catch (ex) {
        if ((ex instanceof pageTypeError || ex instanceof TypeError) && isNullAccess(ex.message)) {
          lines.push(`X java.lang.NullPointerException: ${ex.message}`);
        } else {
          lines.push(`X ${ex.__classes ? ex.__classes[1] : ex.constructor.name}: ${ex.message}`);
        }
      }
    },
    buttons(c) {
      return `back=${c.isBackStepEnabled()} next=${c.isNextStepEnabled()} last=${c.isLastStep()} view=${t.value(c.getStepView())}`
        + ` icon=${t.value(c.getStepIcon()).replace(/^'|'$/g, '')} title=${t.value(c.getTitle())} resizable=${c.isResizable()}`;
    },
    /** A view factory whose create methods print an F line and answer a view labelled after the method, whose getIcon answers icon;
     *  <code>hooks.wizard</code>, when set, is run when the wizard view is displayed (the user finishing the wizard), after its W line. */
    factory(icon = null, hooks = null) {
      const target = {};
      const factory = new Proxy(target, {
        get(object, name) {
          if (typeof name !== 'string' || !name.startsWith('create')) {
            return object[name];
          }
          return (...args) => {
            lines.push(`F ${[name, ...args.map((a) => (a != null && typeof a.getView === 'function' ? 'controller'
              : a instanceof page.UserPreferences ? 'preferences' : a instanceof page.FurnitureCatalog ? 'catalog' : t.value(a)))].join(' ')}`);
            const view = { displayView() {}, getIcon: () => icon };
            if (hooks != null && 'confirm' in hooks) {
              view.confirmDeleteSelectedCatalogTexture = () => {
                lines.push(`V confirmDeleteSelectedCatalogTexture ${hooks.confirm}`);
                return hooks.confirm;
              };
            }
            if (name === 'createWizardView' && hooks != null) {
              view.displayView = (parent) => {
                lines.push(`W displayView ${t.value(parent)}`);
                if (hooks.wizard != null) {
                  hooks.wizard();
                }
              };
            }
            return t.label(view, `${name.replace('create', '').replace('View', '')}-view`);
          };
        },
      });
      target.constructor = { __interfaces: ['com.eteks.sweethome3d.viewcontroller.ViewFactory'] };
      return factory;
    },
    /** A view factory whose create methods print an F line (as <code>factory</code> does) and answer a view labelled after the method,
     *  which prints a V line when it is displayed: the view factory of tests/unit/fixtures/environment-controllers/java-output.txt. */
    viewFactory() {
      const target = {};
      target.constructor = { __interfaces: ['com.eteks.sweethome3d.viewcontroller.ViewFactory'] };
      return new Proxy(target, {
        get(object, name) {
          if (typeof name !== 'string' || !name.startsWith('create')) {
            return object[name];
          }
          return (...args) => {
            lines.push(`F ${[name, ...args.map((a) => (a != null && typeof a.getView === 'function' ? 'controller'
              : a instanceof page.UserPreferences ? 'preferences' : t.value(a)))].join(' ')}`);
            return t.label({ displayView: (parent) => lines.push(`V displayView ${t.value(parent)}`) },
              `${name.replace('create', '').replace('View', '')}-view`);
          };
        },
      });
    },
    /** A listener of every property change of the model object <code>object</code> (a compass, a camera, an environment) that prints
     *  "<prefix> <name> <old> <new>": a number as a float when <code>isFloat(name)</code> says its property is one, else as it is. */
    listenModel(prefix, object, isFloat = () => true) {
      object.addPropertyChangeListener((ev) => {
        const show = (v) => (typeof v === 'number' && isFloat(ev.getPropertyName()) ? t.float(v) : t.value(v));
        lines.push(`${prefix} ${ev.getPropertyName()} ${show(ev.getOldValue())} ${show(ev.getNewValue())}`);
      });
    },
    /** An UndoableEditSupport whose posted edits print a U line and are kept in .edits. */
    undoSupport() {
      const support = new page.javax.swing.undo.UndoableEditSupport();
      support.edits = [];
      support.addUndoableEditListener({
        undoableEditHappened(ev) {
          const edit = ev.getEdit();
          support.edits.push(edit);
          lines.push(`U posted ${edit.getPresentationName()} undo=${edit.getUndoPresentationName()} redo=${edit.getRedoPresentationName()}`
            + ` significant=${edit.isSignificant()}`);
        },
      });
      return support;
    },
  };
  return t;
}

/**
 * Whether a TypeError's <code>message</code> is a null access, and so stands for Java's NullPointerException: the runtime's own
 * (V8's "Cannot read properties of null (reading 'x')", "Cannot set properties of undefined (setting 'x')") or a Java message the
 * core throws itself (OpenJDK's helpful messages, "Cannot invoke ... because "x" is null", end with "is null"). Any other TypeError
 * ("x is not a function", a wrong type) is a bug of the core or of a test, never Java's NullPointerException.
 */
export function isNullAccess(message) {
  return /^Cannot (read|set) properties of (null|undefined) \(/.test(message) || /\bis null$/.test(message);
}

/** Whether <code>message</code> is the runtime's own null access (V8's wording, never Java's). */
function isRuntimeNullAccess(message) {
  return /^Cannot (read|set) properties of (null|undefined) \(/.test(message);
}

const NPE = 'X java.lang.NullPointerException: ';

/**
 * The two traces, <code>core</code> (the test's lines) and <code>java</code> (the fixture's), with a NullPointerException's message
 * left out only at the actions where the core's message is the runtime's own null access: where the core's parameter is typed
 * non-null, a JS caller's null meets the runtime's TypeError, whose message is not Java's (docs/TESTING.md, "Java exceptions in the
 * core"); the class is still compared. Line by line: an action whose core message is a Java message is compared whole, and every
 * other line is left as it is. Returns <code>[core, java]</code>, for <code>assert.deepEqual(...withoutRuntimeNpeMessages(a, b))</code>.
 */
export function withoutRuntimeNpeMessages(core, java) {
  const strip = core.map((line, i) => line.startsWith(NPE) && isRuntimeNullAccess(line.slice(NPE.length))
    && typeof java[i] === 'string' && java[i].startsWith(NPE));
  const cut = (lines) => lines.map((line, i) => (strip[i] ? 'X java.lang.NullPointerException' : line));
  return [cut(core), cut(java)];
}

/**
 * The lines of a trace with the vendored swingundo's bare <code>Error</code> told apart: a second undo or redo throws Java's
 * CannotUndoException / CannotRedoException (AbstractUndoableEdit, which LocalizedUndoableEdit extends), which swingundo.js throws as one
 * bare Error for both (its `_super.call(this) || this`), so the two lines are told apart by the action before them ("A undo..." or not).
 */
export function withUndoExceptions(lines) {
  // the action is the last "A" line before the exception, the line 0 included: lines of the events the action's first calls fired may come
  // between them. It must be an undo or a redo: a bare Error after another action (or on no action) is no CannotUndoException.
  const actionBefore = (i) => {
    let k = i - 1;
    while (k >= 0 && !lines[k].startsWith('A ')) {
      k -= 1;
    }
    if (k < 0 || !/^A (undo|redo)/.test(lines[k])) {
      throw new Error(`withUndoExceptions: the bare Error at line ${i} does not follow an "A undo" or "A redo" line (${k < 0 ? 'no action before it' : lines[k]})`);
    }
    return lines[k];
  };
  return lines.map((line, i) => (line === 'X Error: '
    ? `X javax.swing.undo.${actionBefore(i).startsWith('A undo') ? 'CannotUndoException' : 'CannotRedoException'}: null` : line));
}
