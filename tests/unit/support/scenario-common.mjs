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

/** The undo support of a scenario: every edit it receives is kept in <code>edits</code> and printed as the "U posted ..." line of the tracer <code>t</code>. */
export function undoRecorder(page, t) {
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
  return { undo, edits };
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
