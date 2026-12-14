// tests/unit/support/graphics2d-scenarios.mjs: the call sequences of Graphics2D, Font and FontMetrics whose canvas calls tests/unit/fixtures/page/graphics2d/base-output.txt records
// (page-code wave, plan 3b, Task 5). A scenario is { name, stubs?, run(page) }: it builds a Graphics2D on a canvas of the 'canvas' stub, makes the calls and returns the lines that tell
// what happened: `call <name> <arguments>` for each call the 2D context received and each property it was given (the context's `calls`, which the stub records), and
// `got <what> <value>` for each value a member returned. The test runs each scenario against the TypeScript and compares its lines with the fixture's; the fixture was
// printed once by running the same scenario against the JavaScript at the base (graphics2d.js of bd0730b, which loads the same page and the same stubs), by the program
// described in the fixture's header. A scenario avoids what the numbered defects of the task changed (rotate about a point, shear, transform, the quadratic segment, null as a paint).
/** A value as a line shows it: numbers as JavaScript writes them (a number round-trips), text as JSON, the images and patterns of the stub by their kind. */
function show(value) {
  if (value === null || typeof value === 'number' || typeof value === 'boolean' || value === undefined) {
    return String(value);
  }
  if (typeof value === 'string') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(show).join(',')}]`;
  }
  if (value.pattern === true) {
    return '<pattern>';
  }
  return JSON.stringify(value);
}

/** The lines of the calls a context recorded since `from`, then clears nothing: the caller passes the index its next batch starts at. */
function calls(context, from) {
  return context.calls.slice(from).map((call) => ['call', call[0], ...call.slice(1).map(show)].join('\t'));
}

/** A Graphics2D on a canvas that has a font and a colour, appended to the body (the style of an attached canvas is what the constructor reads). */
function newGraphics(page) {
  const canvas = page.document.createElement('canvas');
  canvas.style.font = 'italic 700 12px Arial';
  canvas.style.color = '#0a0b0c';
  page.document.body.appendChild(canvas);
  const context = canvas.getContext('2d');
  const g = new page.Graphics2D(canvas);
  return { canvas, context, g };
}

/** Runs `steps` (functions of the Graphics2D) one after the other and returns the context's calls and what each returned, as lines. */
function steps(page, list) {
  const { context, g } = newGraphics(page);
  const lines = [];
  let from = 0;
  for (const [label, step] of list) {
    const value = step(g, context);
    lines.push(...calls(context, from));
    from = context.calls.length;
    if (label !== null) {
      lines.push(`got\t${label}\t${show(value)}`);
    }
  }
  return lines;
}

const rectangle = (page) => new page.Rectangle2D.Double(1, 2, 30, 40);

export const SCENARIOS = [
  {
    group: 'graphics2d',
    name: 'the constructor',
    run(page) {
      const { canvas, context, g } = newGraphics(page);
      return [...calls(context, 0), `got\tcolor\t${show(g.getColor())}`, `got\tpaint\t${show(g.getPaint())}`, `got\tbackground\t${show(g.getBackground())}`, `got\tfont\t${show(g.getFont())}`,
        `got\tcontext\t${g.getContext() === context}`, `got\ttransform\t${show(matrixOf(g.getTransform()))}`, `got\tcanvas\t${context.canvas === canvas}`];
    },
  },
  {
    group: 'graphics2d',
    name: 'draw and fill of a rectangle, an ellipse, a line and a path with cubic curves',
    run: (page) => steps(page, [
      [null, (g) => g.draw(rectangle(page))],
      [null, (g) => g.fill(new page.Ellipse2D.Float(5, 6, 20, 10))],
      [null, (g) => g.draw(new page.Line2D.Double(0, 1, 2, 3))],
      [null, (g) => {
        const path = new page.GeneralPath();
        path.moveTo(0, 0);
        path.lineTo(10, 0);
        path.curveTo(12, 2, 14, 4, 10, 10);
        path.closePath();
        path.moveTo(20, 20);
        path.lineTo(25, 25);
        g.fill(path);
      }],
      [null, (g) => g.fill(new page.Area(rectangle(page)))],
    ]),
  },
  {
    group: 'graphics2d',
    name: 'clear, fillRect, the text and the images',
    run(page) {
      const image = { kind: 'image' };
      return steps(page, [
        [null, (g) => g.clear()],
        [null, (g) => g.fillRect(1, 2, 3, 4)],
        [null, (g) => g.drawString('Hello', 5, 6)],
        [null, (g) => g.drawStringOutline('Hello', 7, 8)],
        [null, (g) => g.drawImage(image, 9, 10)],
        [null, (g) => g.drawImageWithSize(image, 11, 12, 13, 14)],
      ]);
    },
  },
  {
    group: 'graphics2d',
    name: 'setColor, setPaint with a colour and with a pattern, setAlpha and setFont',
    run: (page) => steps(page, [
      ['color', (g) => { g.setColor('#ff0000'); return g.getColor(); }],
      ['paint', (g) => { g.setPaint('#00ff00'); return g.getPaint(); }],
      ['paint', (g) => { g.setPaint(g.createPattern({ kind: 'image' })); return g.getPaint(); }],
      ['alpha', (g) => { g.setAlpha(0.5); return g.getAlpha(); }],
      ['alpha', (g) => g.getAlpha()],
      ['font', (g) => { g.setFont('bold 10px Arial'); return g.getFont(); }],
      ['color', (g) => g.getColor()],
    ]),
  },
  {
    group: 'graphics2d',
    name: 'setStroke: every join and cap, a dashed stroke, a plain one and the miter limit',
    run(page) {
      const { BasicStroke } = page;
      const list = [];
      for (const join of [BasicStroke.JOIN_MITER, BasicStroke.JOIN_ROUND, BasicStroke.JOIN_BEVEL]) {
        for (const cap of [BasicStroke.CAP_BUTT, BasicStroke.CAP_ROUND, BasicStroke.CAP_SQUARE]) {
          list.push([null, (g) => g.setStroke(new BasicStroke(2.5, cap, join, 7))]);
        }
      }
      list.push([null, (g) => g.setStroke(new BasicStroke(3, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND, 10, [4, 2, 1], 1.5))]);
      list.push([null, (g) => g.setStroke(new BasicStroke(1))]);
      return steps(page, list);
    },
  },
  {
    group: 'graphics2d',
    name: 'translate, scale, rotate about the origin and setTransform: the transform and the canvas calls',
    run: (page) => steps(page, [
      ['transform', (g) => { g.translate(3, 4); return matrixOf(g.getTransform()); }],
      ['transform', (g) => { g.scale(2, 0.5); return matrixOf(g.getTransform()); }],
      ['transform', (g) => { g.rotate(0.5); return matrixOf(g.getTransform()); }],
      ['transform', (g) => { g.setTransform(new page.AffineTransform(1, 2, 3, 4, 5, 6)); return matrixOf(g.getTransform()); }],
      ['transform', (g) => { g.translate(-1.5, 2); g.rotate(-1.25); return matrixOf(g.getTransform()); }],
      ['copy', (g) => { const copy = g.getTransform(); copy.translate(100, 100); return matrixOf(g.getTransform()); }],
    ]),
  },
  {
    group: 'graphics2d',
    name: 'the clip: the page\'s getClip, clip and setClip, a second clip, setClip with a shape, clipRect and no clip',
    run(page) {
      const shape = (x) => new page.Rectangle2D.Double(x, x, 10, 10);
      return steps(page, [
        ['clip', (g) => g.getClip()],
        ['clip', (g) => { g.setClip(null); return g.getClip(); }],
        ['clip', (g) => { g.clip(shape(1)); return g.getClip() !== null; }],
        [null, (g) => g.translate(5, 5)],
        [null, (g) => g.scale(2, 2)],
        [null, (g) => g.setTransform(new page.AffineTransform())],
        ['clip', (g) => { g.setClip(null); return g.getClip(); }],
        ['clip', (g) => { g.clip(shape(1)); g.clip(shape(2)); return g.getClip().getBounds2D().getX(); }],
        ['clip', (g) => { g.setClip(shape(3)); return g.getClip().getBounds2D().getX(); }],
        ['clip', (g) => { g.clipRect(4, 5, 6, 7); const bounds = g.getClip().getBounds2D(); return [bounds.getX(), bounds.getY(), bounds.getWidth(), bounds.getHeight()]; }],
        ['clip', (g) => { g.setClip(null); g.setClip(null); return g.getClip(); }],
      ]);
    },
  },
  {
    group: 'font',
    name: 'FontMetrics with a browser that tells the height of a font',
    run: (page) => metrics(page, ['10px Arial', '12px "Times New Roman"', '0px Arial'], false),
  },
  {
    group: 'font',
    name: 'FontMetrics with a browser that does not',
    run: (page) => metrics(page, ['10px Arial', '10px Helvetica', '10px Times', '10px Serif', '20px serif', '12px "Times New Roman"'], true),
  },
  {
    group: 'font',
    name: 'Font: the descriptors and toString',
    run(page) {
      const lines = [];
      const font = (descriptor) => {
        const value = new page.Font(descriptor);
        lines.push(`got\t${show(descriptor)}\t${show([value.size, value.family, value.toString()])}`);
      };
      font('bold 12px Arial');
      font('italic 10px "Times New Roman", serif');
      font('10px sans-serif');
      font({ style: 'italic', weight: 'bold', size: '14px', family: 'Verdana' });
      font({ style: 'normal', weight: 'normal', size: '9.5px', family: 'Helvetica Neue' });
      font({ size: '11px' });
      font({ family: '', weight: '' });
      font('nonsense');
      font('oblique 600 8px Arial');
      return lines;
    },
  },
];

/** The six numbers of a transform in the order of Java's constructor, as an array. */
function matrixOf(transform) {
  return [transform.getScaleX(), transform.getShearY(), transform.getShearX(), transform.getScaleY(), transform.getTranslateX(), transform.getTranslateY()];
}

/** FontMetrics of `fonts`: ascent, descent, height and the bounds of a text, with or without the font box of measureText. */
function metrics(page, fonts, withoutFontBox) {
  const original = page.document.createElement;
  if (withoutFontBox) {
    // a browser whose measureText gives the width alone, as the code before Chromium 87 expects: the canvas the metrics measure on answers it
    page.document.createElement = (name) => {
      const element = original(name);
      if (name === 'canvas') {
        const context = element.getContext('2d');
        const measure = context.measureText.bind(context);
        context.measureText = (text) => ({ width: measure(text).width });
      }
      return element;
    };
  }
  const lines = [];
  try {
    for (const font of fonts) {
      const fm = new page.FontMetrics(font);
      const bounds = (text) => {
        const rectangle = fm.getStringBounds(text);
        return [rectangle.getX(), rectangle.getY(), rectangle.getWidth(), rectangle.getHeight()];
      };
      lines.push(`got\t${font}\t${show([fm.getAscent(), fm.getDescent(), fm.getHeight(), bounds('abcd'), fm.getAscent(), bounds('x'), fm.getHeight(), fm.getDescent()])}`);
    }
  } finally {
    page.document.createElement = original;
  }
  return lines;
}
