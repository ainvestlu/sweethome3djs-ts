// bin/lib/measure-page.mjs: measures what the page-code wave's plans size their tasks from, and prints it as Markdown
// (docs/PAGE-WAVE.md is this output). No gate: nothing here fails a build.
//
// Usage: node bin/lib/measure-page.mjs <unit|e2e|html|all> [--scratch <dir>] [--port <n>] [--names]
//   html   the localised strings that hold HTML tags, and the @{Class.key} placeholders (fast)
//   unit   c8 over the unit run (`npm test`'s suites) of the page files sh3djs/src/*.js: lines, branches and functions per file
//          (slow: the whole unit run), plus a static estimate of the branch points of every page file
//   e2e    the functions of the page files the Playwright suite reaches (smoke.spec.ts and baseline.spec.ts, the 11 tests that load
//          the editor): the bundle is rebuilt unminified in a scratch folder, served by the dev router on <port> (default 8320, the first e2e port: it waits for it to be free; the port reaches the specs as RENDER_E2E_PORT (home names 8295),
//          and the specs are copied there with `test` replaced by one that records Chromium's JS coverage (page.coverage); the
//          committed dist and specs are never touched (about 4 minutes). --names lists the reached functions of each file
//   all    the three, with the commit measured and the date
// <dir> must be an empty directory outside the repo (default: a new one under the system temp dir, removed at the end).
// docs/PAGE-WAVE.md is regenerated with: node bin/lib/measure-page.mjs all > docs/PAGE-WAVE.md
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { compileProjects } from './compile-projects.mjs';
import { PROJECTS } from './core-files.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = path.join(ROOT, 'sh3djs', 'src');
const RESOURCES = path.join(ROOT, 'sh3djs', 'resources');
const DEFAULT_PORT = 8320;
const COMPILED_LABEL = 'compiled logic project (core + converted page files)';
// the label of a compiled project other than the logic project's, one row each (the table PROJECTS of core-files.mjs)
const compiledLabel = (project) => `compiled ${project.name} project`;

// ---------------------------------------------------------------- helpers (unit-tested: tests/unit/measure-page.test.mjs)

/** The tags of an HTML text: {name: {count, attributes: sorted names}}; closing tags are not counted. */
export function htmlTags(text) {
  const tags = {};
  for (const match of text.matchAll(/<([a-zA-Z][a-zA-Z0-9]*)((?:\s[^<>]*)?)\/?>/g)) {
    const name = match[1].toLowerCase();
    const entry = (tags[name] ??= { count: 0, attributes: new Set() });
    entry.count++;
    for (const attribute of match[2].matchAll(/\s([a-zA-Z-]+)\s*=/g)) entry.attributes.add(attribute[1].toLowerCase());
  }
  return Object.fromEntries(Object.entries(tags).map(([name, { count, attributes }]) => [name, { count, attributes: [...attributes].sort() }]));
}

/** The keys of a localisation object whose string holds at least one tag: [{key, tags}], in key order. */
export function taggedKeys(strings) {
  const result = [];
  for (const [key, value] of Object.entries(strings)) {
    if (typeof value !== 'string') continue;
    const tags = htmlTags(value);
    if (Object.keys(tags).length > 0) result.push({ key, tags });
  }
  return result;
}

/** The HTML entities of a text, by name or number: {"&amp;": 2}. */
export function entities(text) {
  const found = {};
  for (const match of text.matchAll(/&(?:#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g)) found[match[0]] = (found[match[0]] ?? 0) + 1;
  return found;
}

/** The `@{Class.key}` template placeholders of a text, in order (a repeat is listed again). */
export function placeholders(text) {
  return Array.from(text.matchAll(/@\{([A-Za-z0-9_.]+)\}/g), (match) => match[1]);
}

function walk(node, visit) {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

function parse(source, name) {
  return ts.createSourceFile(name, source, ts.ScriptTarget.ES2022, true, name.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS);
}

function functionName(node) {
  if (ts.isConstructorDeclaration(node)) return 'constructor';
  if (node.name !== undefined) return node.name.getText();
  const parent = node.parent;
  if (parent !== undefined) {
    if (ts.isPropertyAssignment(parent) || ts.isVariableDeclaration(parent)) return parent.name.getText();
    if (ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken) return parent.left.getText();
  }
  return '(anonymous)';
}

/** The functions of a source (declarations, expressions, arrows, methods, accessors, constructors): [{start, name}], by start offset
 * (the offset of the function keyword, of a method's name or of an arrow's first parameter: where V8 starts a function). */
export function functionNodes(source, name = 'x.js') {
  const result = [];
  walk(parse(source, name), (node) => {
    if (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node) || ts.isMethodDeclaration(node)
      || ts.isGetAccessorDeclaration(node) || ts.isSetAccessorDeclaration(node) || ts.isConstructorDeclaration(node)) {
      result.push({ start: node.getStart(), name: functionName(node) });
    }
  });
  return result.sort((a, b) => a.start - b.start);
}

/** The branch points of a source, as an estimate of what V8's block coverage reports: if and ?: 2 each, && || ?? 1 each (the right
 * operand), case and default clauses 1, catch 1, each loop 1. */
export function branchPoints(source, name = 'x.js') {
  let count = 0;
  walk(parse(source, name), (node) => {
    if (ts.isIfStatement(node) || ts.isConditionalExpression(node)) count += 2;
    else if (ts.isBinaryExpression(node) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(node.operatorToken.kind)) count += 1;
    else if (ts.isCaseClause(node) || ts.isDefaultClause(node) || ts.isCatchClause(node)) count += 1;
    else if (ts.isForStatement(node) || ts.isForInStatement(node) || ts.isForOfStatement(node) || ts.isWhileStatement(node) || ts.isDoStatement(node)) count += 1;
  });
  return count;
}

/** Where each part starts in the concatenation of parts [{name, text}]: [{name, start, end}], offsets in UTF-16 code units (V8's). */
export function partOffsets(parts) {
  let start = 0;
  return parts.map(({ name, text }) => {
    const part = { name, start, end: start + text.length };
    start = part.end;
    return part;
  });
}

/**
 * The functions a script's coverage entries reached: the start offsets of the functions whose range was run at least once, over every
 * load of the script (a reload is another entry); the function spanning the whole script (its top level) is left out.
 * @param entries Playwright's JS coverage entries of one script URL
 * @param length the script's length in code units
 */
export function reachedStarts(entries, length) {
  const reached = new Set();
  for (const entry of entries) {
    for (const fn of entry.functions) {
      const range = fn.ranges[0];
      if (range === undefined || range.count === 0) continue;
      if (range.startOffset === 0 && range.endOffset >= length) continue;
      reached.add(range.startOffset);
    }
  }
  return reached;
}

/** A Markdown table: header cells and rows of cells. */
export function table(headers, rows) {
  const line = (cells) => `| ${cells.join(' | ')} |`;
  return [line(headers), line(headers.map(() => '---')), ...rows.map(line)].join('\n');
}

// ---------------------------------------------------------------- shared inputs

/** The page JavaScript files a list of build-dist.mjs (`APPLICATION_SOURCES`) appends to a script. */
function sourcesListed(listName) {
  const text = fs.readFileSync(path.join(ROOT, 'bin', 'lib', 'build-dist.mjs'), 'utf8');
  const list = text.match(new RegExp(`const ${listName} = \\[([^\\]]*)\\];`));
  if (list === null) throw new Error(`build-dist.mjs has no ${listName} list`);
  return Array.from(list[1].matchAll(/'([^']+)'/g), (match) => match[1]);
}
const applicationSources = () => sourcesListed('APPLICATION_SOURCES');

const read = (file) => fs.readFileSync(file, 'utf8');
const pct = (covered, total) => (total === 0 ? '-' : `${Math.round((100 * covered) / total)} %`);

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: ['ignore', process.stderr, 'inherit'], ...options });
  if (result.error !== undefined || result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed (${result.error?.message ?? `exit ${result.status}`})`);
  }
}

// ---------------------------------------------------------------- html

function htmlSection() {
  const languages = fs.readdirSync(RESOURCES).filter((name) => /^localization(_[A-Za-z_]+)?\.json$/.test(name)).sort();
  const base = JSON.parse(read(path.join(RESOURCES, 'localization.json')));
  const baseKeys = taggedKeys(base);
  const baseByKey = new Map(baseKeys.map((entry) => [entry.key, entry.tags]));
  const sig = (tags) => Object.entries(tags).map(([name, { count }]) => `${name}:${count}`).join(',');
  const out = [];
  out.push('## Localised HTML (R3)', '');
  out.push(`${languages.length} files: \`sh3djs/resources/localization.json\` and ${languages.length - 1} languages. A key "holds HTML" when its value holds a tag.`, '');
  const rows = [];
  const totalTags = {};
  for (const name of languages) {
    const strings = JSON.parse(read(path.join(RESOURCES, name)));
    const tagged = taggedKeys(strings);
    const tagTotals = {};
    const attributes = {};
    for (const { tags } of tagged) {
      for (const [tag, { count, attributes: attrs }] of Object.entries(tags)) {
        tagTotals[tag] = (tagTotals[tag] ?? 0) + count;
        totalTags[tag] = (totalTags[tag] ?? 0) + count;
        for (const a of attrs) (attributes[tag] ??= new Set()).add(a);
      }
    }
    const differs = name === 'localization.json' ? '-' : String(tagged.filter(({ key, tags }) => baseByKey.has(key) && sig(baseByKey.get(key)) !== sig(tags)).length);
    const extra = name === 'localization.json' ? '-' : String(tagged.filter(({ key }) => !baseByKey.has(key)).length);
    const ent = Object.values(Object.values(strings).reduce((all, value) => {
      for (const [e, n] of Object.entries(entities(String(value)))) all[e] = (all[e] ?? 0) + n;
      return all;
    }, {})).reduce((a, b) => a + b, 0);
    rows.push([`\`${name}\``, Object.keys(strings).length, tagged.length, differs, extra, ent,
      Object.entries(tagTotals).sort((a, b) => b[1] - a[1]).map(([tag, count]) => `${tag} ${count}`).join(', ') || 'none']);
  }
  out.push(table(['file', 'keys', 'keys with tags', 'tag set differs from base', 'tagged, absent from base', 'entities', 'tags (count)'], rows), '');
  out.push(`All files together: ${Object.entries(totalTags).sort((a, b) => b[1] - a[1]).map(([tag, count]) => `${tag} ${count}`).join(', ')}.`, '');
  const allAttributes = {};
  for (const { tags } of baseKeys) {
    for (const [tag, { attributes }] of Object.entries(tags)) for (const a of attributes) (allAttributes[tag] ??= new Set()).add(a);
  }
  out.push(`Tag set of the base file: ${[...new Set(baseKeys.flatMap(({ tags }) => Object.keys(tags)))].sort().join(', ')}. Attributes in the base file: ${
    Object.entries(allAttributes).map(([tag, set]) => `${tag} (${[...set].sort().join(', ')})`).join('; ') || 'none'}.`, '');
  out.push('Keys of `localization.json` holding tags, with the tag counts of each:', '');
  out.push(table(['key', 'tags'], baseKeys.map(({ key, tags }) => [`\`${key}\``, Object.entries(tags).map(([tag, { count }]) => `${tag} ${count}`).join(', ')])), '');

  out.push('### `@{Class.key}` placeholders', '');
  const baseStrings = new Map(Object.entries(base));
  const files = [
    ['page/index.html', path.join(ROOT, 'page', 'index.html')],
    ['page/main.js', path.join(ROOT, 'page', 'main.js')],
    ...pageSourceNames().map((name) => [`sh3djs/src/${name}`, path.join(SRC, name)]),
  ];
  const placeholderRows = [];
  let total = 0;
  const all = new Set();
  for (const [label, file] of files) {
    const keys = placeholders(read(file));
    if (keys.length === 0) continue;
    total += keys.length;
    const distinct = new Set(keys);
    for (const key of distinct) all.add(key);
    const tagged = [...distinct].filter((key) => typeof baseStrings.get(key) === 'string' && Object.keys(htmlTags(baseStrings.get(key))).length > 0);
    const missing = [...distinct].filter((key) => !baseStrings.has(key));
    placeholderRows.push([`\`${label}\``, keys.length, distinct.size, tagged.length, missing.length]);
  }
  out.push(table(['file', 'placeholders', 'distinct keys', 'keys whose base value holds tags', 'keys absent from the base file'], placeholderRows), '');
  const allTagged = [...all].filter((key) => typeof baseStrings.get(key) === 'string' && Object.keys(htmlTags(baseStrings.get(key))).length > 0);
  out.push(`Total: ${total} placeholders, ${all.size} distinct keys, ${allTagged.length} of them with tags in the base file`
    + (allTagged.length > 0 ? `: ${allTagged.map((key) => `\`${key}\``).join(', ')}.` : '.'), '');
  return out.join('\n');
}

// ---------------------------------------------------------------- unit

/** The names, relative to sh3djs/src and sorted, of every page file: the .js and .ts files of the top level and of the subfolders (ui/, view/, three/, ...), never the core (core/ and types/ are the core's) nor a declaration file. */
function pageSourceNames(dir = '') {
  const names = [];
  for (const entry of fs.readdirSync(path.join(SRC, dir), { withFileTypes: true })) {
    const name = dir === '' ? entry.name : `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      if (dir === '' && (entry.name === 'core' || entry.name === 'types')) continue;
      names.push(...pageSourceNames(name));
    } else if (/\.(js|ts)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) names.push(name);
  }
  return names.sort();
}

/** Every page file (see pageSourceNames) with its source text. */
function pageFiles() {
  return pageSourceNames().map((name) => ({ name, text: read(path.join(SRC, name)) }));
}

function unitSection(scratch) {
  const dir = path.join(scratch, 'unit');
  fs.mkdirSync(dir, { recursive: true });
  const rc = path.join(dir, 'c8rc.json');
  fs.writeFileSync(rc, JSON.stringify({
    reporter: ['json-summary'], 'reports-dir': path.join(dir, 'report'), 'temp-directory': path.join(dir, 'tmp'),
    include: ['sh3djs/src/*.js'], all: false,
  }));
  const env = { ...process.env, TZ: 'UTC', LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8' };
  run('node', ['tests/unit/support/core.mjs'], { cwd: ROOT, env });
  run(path.join(ROOT, 'node_modules', '.bin', 'c8'), ['--config', rc, 'node', '--test', 'tests/unit/**/*.test.mjs'], { cwd: ROOT, env, stdio: ['ignore', 'ignore', 'inherit'] });
  const summary = JSON.parse(read(path.join(dir, 'report', 'coverage-summary.json')));
  const byName = new Map(Object.entries(summary).filter(([key]) => key !== 'total').map(([key, value]) => [path.basename(key), value]));
  const rows = [];
  const sum = { lines: [0, 0], branches: [0, 0], functions: [0, 0], estimate: 0, estimateFunctions: 0, notLoaded: 0 };
  for (const { name, text } of pageFiles()) {
    const estimate = branchPoints(text, name);
    const estimateFunctions = functionNodes(text, name).length;
    sum.estimate += estimate;
    sum.estimateFunctions += estimateFunctions;
    const entry = byName.get(path.basename(name));
    const lineCount = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
    if (entry === undefined) {
      sum.notLoaded++;
      const label = name.endsWith('.ts') ? 'in the coverage record' : 'not run';
      rows.push([`\`${name}\``, lineCount, estimateFunctions, estimate, label, label, label]);
      continue;
    }
    for (const metric of ['lines', 'branches', 'functions']) {
      sum[metric][0] += entry[metric].covered;
      sum[metric][1] += entry[metric].total;
    }
    const cell = (metric) => `${entry[metric].covered}/${entry[metric].total} (${pct(entry[metric].covered, entry[metric].total)})`;
    rows.push([`\`${name}\``, lineCount, estimateFunctions, estimate, cell('lines'), cell('branches'), cell('functions')]);
  }
  const out = ['## Unit coverage and branch counts (R6)', ''];
  out.push('c8 over the unit run (`npm test`\'s suites, the vm harness loading the page files from `APPLICATION_SOURCES`), `include: sh3djs/src/*.js`. '
    + '"Branch points" and "functions (static)" are counted on the source, not run: if and `?:` 2 each, `&&` `||` `??` 1, case/default 1, catch 1, loop 1; every function, method, accessor and arrow. '
    + 'c8 counts V8 blocks, and only inside functions that ran at least once, so its branch totals fall short of the estimate (a file whose functions never ran shows 1/1); "not run" = no test loads the file. '
    + 'Converted `.ts` page files are in the coverage record (`tests/unit/core/coverage.json`).', '');
  out.push(table(['file', 'lines', 'functions (static)', 'branch points (static)', 'c8 lines', 'c8 branches', 'c8 functions'], rows), '');
  const files = pageFiles().length;
  out.push(`Total, ${files} files (${sum.notLoaded} without a c8 entry): ${sum.estimateFunctions} functions and ${sum.estimate} branch points (static); c8 of the files that ran: `
    + `lines ${sum.lines[0]}/${sum.lines[1]}, branches ${sum.branches[0]}/${sum.branches[1]} (${pct(...sum.branches)}), functions ${sum.functions[0]}/${sum.functions[1]} (${pct(...sum.functions)}).`, '');
  return out.join('\n');
}

// ---------------------------------------------------------------- e2e

const MEASURE_FIXTURE = `// Generated by bin/lib/measure-page.mjs: Playwright's \`test\` with Chromium's JS coverage recorded for every page it opens
import { test as base } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
export * from '@playwright/test';
const OUT = process.env.MEASURE_COVERAGE_DIR as string;
let serial = 0;
async function flush(page: any, done: Set<any>): Promise<void> {
  if (done.has(page) || page.isClosed()) return;
  done.add(page);
  const entries = await page.coverage.stopJSCoverage();
  fs.writeFileSync(path.join(OUT, \`coverage-\${process.pid}-\${serial++}.json\`), JSON.stringify(entries.map((e: any) => ({ url: e.url, functions: e.functions }))));
}
export const test = base.extend<{}, {}>({
  browser: [async ({ browser }, use) => {
    const done = new Set<any>();
    const newContext = browser.newContext.bind(browser);
    (browser as any).newContext = async (...args: any[]) => {
      const context = await (newContext as any)(...args);
      const newPage = context.newPage.bind(context);
      context.newPage = async () => {
        const page = await newPage();
        await page.coverage.startJSCoverage({ resetOnNavigation: false });
        return page;
      };
      const close = context.close.bind(context);
      context.close = async (...a: any[]) => {
        for (const page of context.pages()) await flush(page, done);
        return (close as any)(...a);
      };
      return context;
    };
    await use(browser);
  }, { scope: 'worker' }],
});
`;

function portIsFree(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.listen(port, '127.0.0.1', () => server.close(() => resolve(true)));
  });
}

/** Waits up to ten minutes for a busy port (another run may hold it); never stops the process that holds it. */
async function freePort(port) {
  for (let waited = 0; !(await portIsFree(port)); waited += 5) {
    if (waited >= 600) throw new Error(`port ${port} stayed busy for ten minutes`);
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
}

async function waitFor(url, ms) {
  const until = Date.now() + ms;
  for (;;) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch { /* not up yet */ }
    if (Date.now() > until) throw new Error(`${url} did not answer in ${ms} ms`);
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

async function e2eSection(scratch, port, withNames) {
  await freePort(port);
  const dir = path.join(scratch, 'e2e');
  const runDir = path.join(dir, 'run');
  const pw = path.join(dir, 'pw');
  const coverageDir = path.join(dir, 'coverage');
  for (const d of [runDir, path.join(runDir, 'data'), path.join(pw, 'tests', 'support'), coverageDir]) fs.mkdirSync(d, { recursive: true });
  // 1. the unminified bundle, in a copy of the editor: each compiled project in its script (the bridges, the zip library), the compiled logic project then the application sources
  const { logic: compiled, ...others } = compileProjects(dir);
  fs.cpSync(path.join(ROOT, 'dev'), runDir, { recursive: true });
  fs.cpSync(path.join(ROOT, 'page'), runDir, { recursive: true });
  fs.cpSync(path.join(ROOT, 'sh3djs', 'dist'), runDir, { recursive: true });
  // each compiled project is a part of its script (sweethome3d.min.js: the logic project, then the view project, then the application sources)
  const scripts = {};
  for (const project of PROJECTS) {
    const script = `lib/${project.script}`;
    const part = project.name === 'logic' ? { name: COMPILED_LABEL, text: read(compiled) } : { name: compiledLabel(project), text: read(others[project.name]) };
    scripts[script] = [...(scripts[script] ?? []), part];
  }
  scripts['lib/sweethome3d.min.js'].push(...applicationSources().map((name) => ({ name, text: read(path.join(SRC, name)) })));
  const offsets = {};
  for (const [script, parts] of Object.entries(scripts)) {
    fs.writeFileSync(path.join(runDir, script), parts.map((part) => part.text).join(''));
    offsets[script] = partOffsets(parts);
  }
  // 2. the specs, copied; their `test` and the port replaced
  const e2e = path.join(ROOT, 'tests', 'e2e');
  const swap = (text) => text; // the port reaches the specs as RENDER_E2E_PORT (tests/e2e/support/constants.ts), never by editing them
  for (const spec of ['smoke.spec.ts', 'baseline.spec.ts']) {
    fs.writeFileSync(path.join(pw, 'tests', spec), swap(read(path.join(e2e, spec))).replace("from '@playwright/test'", "from './measure'"));
  }
  // every file of the support folder goes along (a support file added later is copied too), the port swapped in each
  for (const file of fs.readdirSync(path.join(e2e, 'support'))) {
    fs.writeFileSync(path.join(pw, 'tests', 'support', file), swap(read(path.join(e2e, 'support', file))));
  }
  // a relative import that resolves to nothing in the copy (a helper outside the folders copied here) stops the run before Playwright says "No tests found"
  for (const [folder, files] of [['', ['smoke.spec.ts', 'baseline.spec.ts']], ['support', fs.readdirSync(path.join(e2e, 'support'))]]) {
    for (const file of files) {
      const text = read(path.join(pw, 'tests', folder, file));
      for (const [, target] of text.matchAll(/from '(\.\.?\/[^']+)'/g)) {
        if (target !== './measure' && !fs.existsSync(path.join(pw, 'tests', folder, `${target}.ts`))) throw new Error(`measure-page: ${path.join('tests/e2e', folder, file)} imports ${target}, which the e2e copy does not hold: copy it in e2eSection`);
      }
    }
  }
  fs.cpSync(path.join(e2e, 'fixtures'), path.join(pw, 'tests', 'fixtures'), { recursive: true });
  fs.writeFileSync(path.join(pw, 'tests', 'measure.ts'), MEASURE_FIXTURE);
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(pw, 'node_modules'));
  fs.writeFileSync(path.join(pw, 'tsconfig.json'), JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'commonjs', moduleResolution: 'node', esModuleInterop: true, skipLibCheck: true } }));
  fs.writeFileSync(path.join(pw, 'playwright.config.ts'), `import { defineConfig } from '@playwright/test';
process.env.RENDER_E2E_RUN_DIR = ${JSON.stringify(runDir)};
process.env.MEASURE_COVERAGE_DIR = ${JSON.stringify(coverageDir)};
export default defineConfig({
  testDir: './tests', outputDir: './results', reporter: [['list']], retries: 0, workers: 1, fullyParallel: false, timeout: 60_000,
  use: { baseURL: 'http://127.0.0.1:${port}', locale: 'en-US', viewport: { width: 1280, height: 800 }, acceptDownloads: true },
  projects: [{ name: 'chromium', use: { browserName: 'chromium', launchOptions: { env: { ...process.env, LC_ALL: 'C.UTF-8' } } } }],
});
`);
  // 3. the dev router on the copy (its report collector in a private directory of the scratch), then the specs
  const reports = path.join(dir, 'reports');
  fs.mkdirSync(reports, { mode: 0o700 });
  // the backend contract's mock keeps its data in a private folder beside the docroot (bin/dev-serve: RENDER_DEV_BACKEND), with the limits dev-serve gives php:
  // the three -d options below are the ones of bin/dev-serve's last line; change both together
  const backend = `${runDir}.backend`; // where the specs read it (tests/e2e/support)
  fs.mkdirSync(backend, { mode: 0o700 });
  const server = spawn('php', ['-d', 'post_max_size=48M', '-d', 'memory_limit=512M', '-d', 'display_errors=0', '-S', `127.0.0.1:${port}`, '-t', runDir, path.join(ROOT, 'bin', 'lib', 'dev-router.php')],
    { cwd: runDir, env: { ...process.env, RENDER_DEV_PORT: String(port), RENDER_DEV_REPORTS: reports, RENDER_DEV_BACKEND: backend }, stdio: 'ignore' });
  let tests = '';
  try {
    await waitFor(`http://127.0.0.1:${port}/`, 15000);
    const result = spawnSync(path.join(ROOT, 'node_modules', '.bin', 'playwright'), ['test', '-c', path.join(pw, 'playwright.config.ts')],
      { cwd: pw, encoding: 'utf8', timeout: 900_000, env: { ...process.env, RENDER_E2E_RUN_DIR: runDir, RENDER_E2E_PORT: String(port) } });
    tests = (result.stdout ?? '') + (result.stderr ?? '');
    if (result.status !== 0) throw new Error(`the e2e run failed:\n${tests}`);
  } finally {
    server.kill();
  }
  const passed = Number((tests.match(/(\d+) passed/) ?? [])[1] ?? 0);
  // 4. the coverage of every page, merged by script
  const entriesByUrl = {};
  for (const file of fs.readdirSync(coverageDir)) {
    for (const entry of JSON.parse(read(path.join(coverageDir, file)))) {
      const script = new URL(entry.url).pathname.replace(/^\//, '');
      if (Object.hasOwn(offsets, script)) (entriesByUrl[script] ??= []).push(entry);
    }
  }
  const rows = [];
  const names = [];
  const total = { functions: 0, reached: 0, unmatched: 0, pageFunctions: 0, pageReached: 0 };
  for (const [script, parts] of Object.entries(scripts)) {
    const whole = parts.map((part) => part.text).join('');
    const reached = reachedStarts(entriesByUrl[script] ?? [], whole.length);
    const matched = new Set();
    for (const [index, part] of parts.entries()) {
      const { start } = offsets[script][index];
      const functions = functionNodes(part.text, part.name.endsWith('.js') ? part.name : 'compiled.js');
      const hit = functions.filter((fn) => reached.has(start + fn.start));
      for (const fn of hit) matched.add(start + fn.start);
      total.functions += functions.length;
      total.reached += hit.length;
      if (part.name !== COMPILED_LABEL && !PROJECTS.some((project) => part.name === compiledLabel(project))) {
        total.pageFunctions += functions.length;
        total.pageReached += hit.length;
      }
      rows.push([`\`${part.name}\``, `\`${script.replace('lib/', '')}\``, functions.length, hit.length, pct(hit.length, functions.length)]);
      if (withNames) names.push(`### ${part.name}`, '', hit.map((fn) => `\`${fn.name}\``).join(', ') || 'none', '');
    }
    total.unmatched += [...reached].filter((start) => !matched.has(start)).length;
  }
  rows.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  const out = ['## E2E reach (R4)', ''];
  out.push(`Chromium JS coverage (\`page.coverage\`, every page of the ${passed} tests of \`smoke.spec.ts\` and \`baseline.spec.ts\`, reloads merged) on an unminified bundle `
    + 'built in a scratch folder (the committed dist is not touched). A function is "reached" when V8 ran it at least once; the total is counted on the source '
    + `(functions, methods, accessors and arrows). The compiled logic project (the core and the converted page files) is one row: it is not mapped to its files. `
    + 'The recorder\'s web worker (`HomeZipWorker.ts`) is not measured: page coverage does not see workers.', '');
  out.push(table(['file', 'script', 'functions', 'reached by e2e', '%'], rows), '');
  out.push(`Page files (every row but the compiled project): ${total.pageReached} of ${total.pageFunctions} functions reached (${pct(total.pageReached, total.pageFunctions)}). `
    + `With the compiled project: ${total.reached} of ${total.functions} (${pct(total.reached, total.functions)}); ${total.unmatched} reached V8 functions matched no source function (not counted).`, '');
  if (withNames) out.push('### Reached functions', '', ...names);
  return out.join('\n');
}

// ---------------------------------------------------------------- main

async function main(argv) {
  const mode = argv[0];
  const flag = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  if (!['unit', 'e2e', 'html', 'all'].includes(mode)) {
    console.error('usage: node bin/lib/measure-page.mjs <unit|e2e|html|all> [--scratch <dir>] [--port <n>] [--names]');
    process.exit(2);
  }
  const given = flag('--scratch');
  const scratch = given === undefined ? fs.mkdtempSync(path.join(os.tmpdir(), 'render-measure-')) : path.resolve(given);
  if (given !== undefined && (!fs.existsSync(given) || fs.readdirSync(given).length > 0)) throw new Error(`${given} must be an existing empty directory`);
  const port = Number(flag('--port') ?? DEFAULT_PORT);
  const parts = [];
  try {
    if (mode === 'all') {
      const head = spawnSync('git', ['rev-parse', '--short=12', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
      const dirty = spawnSync('git', ['status', '--porcelain', '--untracked-files=no'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim() === '' ? '' : ' (with uncommitted changes)';
      parts.push('# Page-code wave: measurements', '',
        `Measured at commit ${head}${dirty} on ${new Date().toISOString().slice(0, 10)}. Regenerate: \`node bin/lib/measure-page.mjs all > docs/PAGE-WAVE.md\` (about 15 minutes; \`unit\`, \`e2e\` and \`html\` alone print one section; \`e2e --names\` lists the reached functions).`, '');
    }
    if (mode === 'all' || mode === 'e2e') parts.push(await e2eSection(scratch, port, argv.includes('--names')), '');
    if (mode === 'all' || mode === 'unit') parts.push(unitSection(scratch), '');
    if (mode === 'all' || mode === 'html') parts.push(htmlSection(), '');
  } finally {
    if (given === undefined) fs.rmSync(scratch, { recursive: true, force: true });
  }
  process.stdout.write(`${parts.join('\n').trimEnd()}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
