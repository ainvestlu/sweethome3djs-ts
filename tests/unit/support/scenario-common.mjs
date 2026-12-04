// The parts the scenario interpreters of the controllers' fixtures share (viewcontroller plan 3, Task 2, item 58): the reader of a
// scenarios.txt, the textures a scenario names, the undo support that records the posted edits ("U posted ..." lines), the baseboard
// properties the controllers print and the baseboard printer. wall-scenarios.mjs and room-scenarios.mjs play a scenario with these, and a
// later interpreter reuses them.

/** The properties of a baseboard choice controller that a scenario prints ("EL ...", "ER ...", "EB ..."). */
export const BASEBOARD_PROPERTIES = ['VISIBLE', 'COLOR', 'PAINT', 'HEIGHT', 'MAX_HEIGHT', 'THICKNESS'];

/** The scenarios of the text of a scenarios.txt: [{ name, commands }], a scenario being "@ <name>" and its commands one per line. */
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

/**
 * A function giving the texture named <code>name</code>: one HomeTexture per name, made once; a second argument <code>copy</code> of 2 gives a second
 * texture of the same name, distinct from the first and equal to it (the scenario token <code>tex2:&lt;name&gt;</code>).
 */
export function textureNamed(page) {
  const { CatalogTexture, URLContent, HomeTexture } = page;
  const textures = new Map();
  return (name, copy = 1) => {
    const key = `${name}#${copy}`;
    if (!textures.has(key)) {
      textures.set(key, new HomeTexture(new CatalogTexture(name, new URLContent(`file:/${name}.png`), 10, 10)));
    }
    return textures.get(key);
  };
}

/** The "U posted ..." line of an edit; <code>untrailed</code>: the undo and redo names without the trailing space of the vendored swingundo (<code>untrail</code>). */
export function postedLine(edit, untrailed = false) {
  const shown = untrailed ? untrail : (name) => name;
  return `U posted ${edit.getPresentationName()} undo=${shown(edit.getUndoPresentationName())} redo=${shown(edit.getRedoPresentationName())}`
    + ` significant=${edit.isSignificant()}`;
}

/**
 * The undo support of a scenario: every edit it receives is kept in <code>edits</code>, printed as the "U posted ..." line of the tracer <code>t</code> and, with
 * <code>options.manager</code>, added to that UndoManager; <code>options.untrailed</code> as <code>postedLine</code> says.
 */
export function undoRecorder(page, t, options = {}) {
  const edits = [];
  const undo = new page.javax.swing.undo.UndoableEditSupport();
  undo.addUndoableEditListener({
    undoableEditHappened(ev) {
      const edit = ev.getEdit();
      edits.push(edit);
      if (options.manager) {
        options.manager.addEdit(edit);
      }
      t.line(postedLine(edit, options.untrailed));
    },
  });
  return { undo, edits };
}

/**
 * The function that names the objects of a scenario: the name <code>items</code> (a Map of name to object) gives it, <code>own(o)</code> when that answers a name
 * (the harness's own objects, such as a view), else n1, n2, ... in the order the objects are first named, kept in the Map <code>extra</code>.
 */
export function idNamer(items, extra, own = () => null) {
  return (o) => {
    for (const [name, other] of items) {
      if (other === o) {
        return name;
      }
    }
    const named = own(o);
    if (named !== null) {
      return named;
    }
    if (!extra.has(o)) {
      extra.set(o, `n${extra.size + 1}`);
    }
    return extra.get(o);
  };
}

/** Whether the numbers of the property <code>name</code> are Java Integers, which print without a decimal point (JavaScript has one number type): the colours and the like, and the int of getPointIndexAt (an "R" line names its getter's property). */
export function isIntegerProperty(name) {
  return name === 'COLOR' || name.endsWith('_COLOR') || name === 'ELEVATION_INDEX' || name === 'MODEL_FLAGS' || name === 'POINT_INDEX_AT';
}

/**
 * The value printer of the interpreters of Java's <code>v(...)</code>: null, a boolean, a string quoted, an array (numbers and arrays of arrays joined by ", ", other elements by ","),
 * an enumeration or Mode by its <code>name()</code>, any other object by its <code>id</code>, and a number as <code>number(n, kind)</code> (a float by default). The second argument of the
 * returned function (a kind, a property name) is given to <code>number</code> alone.
 */
export function valuePrinter(t, id, number = (n) => t.float(n)) {
  const v = (o, kind) => {
    if (o == null) {
      return 'null';
    } else if (typeof o === 'boolean') {
      return String(o);
    } else if (typeof o === 'number') {
      return number(o, kind);
    } else if (typeof o === 'string') {
      return `'${o}'`;
    } else if (Array.isArray(o)) {
      return `[${o.map((e) => v(e)).join(typeof o[0] === 'number' || Array.isArray(o[0]) ? ', ' : ',')}]`;
    } else if (typeof o.name === 'function') {
      return o.name();
    }
    return id(o);
  };
  return v;
}

/** The "M selection ..." line of a selection change: the names of the selected items, by <code>id</code>. */
export function selectionLine(id, selectedItems) {
  return `M selection${selectedItems.map((s) => ` ${id(s)}`).join('')}`;
}

/** A listener of the selection of <code>home</code> that prints the "M selection ..." lines of the tracer <code>t</code>. */
export function listenSelection(t, home, id) {
  home.addSelectionListener({ selectionChanged: (ev) => t.line(selectionLine(id, ev.getSelectedItems())) });
}

/** The baseboard printer of a scenario: <code>value(kind, o)</code> is its value printer (a baseboard's texture is printed as <code>value('X', texture)</code>). */
export function baseboardPrinter(t, value) {
  return (b) => (b == null ? 'null' : `BB(${t.float(b.getThickness())}/${t.float(b.getHeight())}/${b.getColor()}/${value('X', b.getTexture())})`);
}

/**
 * An undo or redo presentation name without its trailing space: the vendored swingundo's AbstractUndoableEdit returns 'Undo ' + name, with a
 * space even for the empty name of the compound edits the plan controller posts, where Java returns the text alone (the vendored file's own
 * comment says so, sh3djs/lib/vendor/swingundo.js:183-188: page code, carried in docs/REFACTOR.md). The Java program prints the same.
 */
export function untrail(name) {
  return name.endsWith(' ') ? name.slice(0, -1) : name;
}
