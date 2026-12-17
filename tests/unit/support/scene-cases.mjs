// The oracle's scenes (tests/unit/fixtures/page/scene3d/scene-cases.txt) built by the page: one function per `kind` of the file, mirrored by the
// Java program of tests/unit/fixtures/page/scene3d/java-output.txt (its `build` method). A later task adds the kinds of its own classes to both.
//
//   node tests/unit/support/scene-cases.mjs fixture <SceneDump.java> <java-full.txt> <out>   writes the fixture: the program's lines (each `# `-prefixed), then Java's output
//   node tests/unit/support/scene-cases.mjs program <java-output.txt>                         prints the Java program back (what `sed -n 's/^# \{0,1\}//p'` prints)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { dumpCase, dumpScene, loadScenePage } from './scene-dump.mjs';
import { runStaged, STAGED_KINDS } from './builder-cases.mjs';
import { HOME_KINDS, runHomeCase } from './home-cases.mjs';

const FIXTURES = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'page', 'scene3d');
export const CASES_FILE = path.join(FIXTURES, 'scene-cases.txt');
export const JAVA_OUTPUT = path.join(FIXTURES, 'java-output.txt');

/** The cases of scene-cases.txt: `{ id, kind, args }` (the numbers as text, as the Java program reads them). */
export function readCases(file = CASES_FILE) {
  return fs.readFileSync(file, 'utf8').split('\n').filter((line) => line !== '' && !line.startsWith('#')).map((line) => {
    const [id, kind, ...args] = line.split('\t');
    return { id, kind, args };
  });
}

/** The page's scene of a case: the root node. `page` is loadScenePage(...) with the sources the case's kind needs (BUILDERS names them). */
export function buildScene(page, { kind, args }) {
  const n = args.map(Number);
  switch (kind) {
    case 'box':
      return new page.Box3D(n[0], n[1], n[2], new page.Appearance3D());
    case 'wall': {
      const home = new page.Home();
      const wall = new page.Wall(n[0], n[1], n[2], n[3], n[4], n[5]);
      home.addWall(wall);
      return new page.Wall3D(wall, home, null, true);
    }
    default:
      throw new Error(`scene-cases: unknown kind ${kind}`);
  }
}

/** The page sources each kind needs, in page order. */
export const APPLICATION = [];

/** The dump of every case of the file, in the Java program's form. */
/** The kind of the cases of the pieces of furniture (run by piece-cases.mjs, which imports the model corpus that imports this file: so it is defined here). */
export const PIECE_KINDS = ['pieces'];

export function dumpAll(page, cases = readCases().filter((c) => !STAGED_KINDS.includes(c.kind) && !HOME_KINDS.includes(c.kind) && !PIECE_KINDS.includes(c.kind))) {
  return cases.map((c) => {
    try {
      return dumpCase(c.id, dumpScene(page, buildScene(page, c)));
    } catch (e) {
      return dumpCase(c.id, `  !${e.constructor.name}: ${e.message}`);
    }
  }).join('');
}

/** The dump of the staged cases (the light builders) of the file, in the Java program's form: one case per stage, each on a page of its own. */
export async function dumpStagedAll(application = APPLICATION, cases = readCases().filter((c) => STAGED_KINDS.includes(c.kind))) {
  const out = [];
  for (const c of cases) {
    for (const { id, text } of await runStaged(loadScenePage(application), { id: c.id, kind: c.kind, args: c.args })) {
      out.push(dumpCase(id, text));
    }
  }
  return out.join('');
}

/** The dump of the cases of the wall and room builders: one case per stage, each on a page of its own. */
export async function dumpHomeAll(application = APPLICATION, cases = readCases().filter((c) => HOME_KINDS.includes(c.kind))) {
  const out = [];
  for (const c of cases) {
    for (const { id, text } of await runHomeCase(loadScenePage(application), c)) {
      out.push(dumpCase(id, text));
    }
  }
  return out.join('');
}

/** The dump of the cases of the pieces of furniture: one case per stage, each on a page of its own. */
export async function dumpPiecesAll(application = APPLICATION, cases = readCases().filter((c) => PIECE_KINDS.includes(c.kind))) {
  const { piecePage, runPieceCase } = await import('./piece-cases.mjs');
  const out = [];
  for (const c of cases) {
    for (const { id, text } of await runPieceCase(piecePage(application), c)) {
      out.push(dumpCase(id, text));
    }
  }
  return out.join('');
}

/** The Java program kept in the fixture's `#` lines. */
export function programOf(fixtureText) {
  return fixtureText.split('\n').filter((line) => line.startsWith('#')).map((line) => line.replace(/^# ?/, '')).join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, ...rest] = process.argv.slice(2);
  if (command === 'fixture' && rest.length === 3) {
    const [program, output, out] = rest;
    const lines = fs.readFileSync(program, 'utf8').trimEnd().split('\n').map((line) => (line === '' ? '#' : `# ${line}`));
    fs.writeFileSync(out, `${lines.join('\n')}\n${fs.readFileSync(output, 'utf8')}`);
  } else if (command === 'program' && rest.length === 1) {
    process.stdout.write(`${programOf(fs.readFileSync(rest[0], 'utf8'))}\n`);
  } else if (command === 'js' && rest.length === 0) {
    process.stdout.write(dumpAll(loadScenePage(APPLICATION)));
    process.stdout.write(await dumpStagedAll());
    process.stdout.write(await dumpHomeAll());
    process.stdout.write(await dumpPiecesAll());
  } else {
    console.error('usage: scene-cases.mjs fixture <SceneDump.java> <java-full.txt> <out> | program <java-output.txt> | js');
    process.exit(1);
  }
}
