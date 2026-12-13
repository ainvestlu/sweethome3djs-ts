// bin/lib/core-files.mjs: helpers shared by coverage-record.mjs and strict-check.mjs, which both need them and so must not
// import each other: the core's file list and the strict list's path and reader.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export const LIST_PATH = 'sh3djs/strict-files.json';
const LOGIC_CONFIG = 'sh3djs/tsconfig.logic.json';

/** The core's .ts files under <root>, repo-relative with '/', sorted; the declaration files of types/ are not core code. */
export function coreFiles(root) {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name !== 'types') walk(p);
      } else if (e.name.endsWith('.ts') && !e.name.endsWith('.d.ts')) {
        out.push(relative(root, p).split(sep).join('/'));
      }
    }
  };
  walk(join(root, 'sh3djs/src/core'));
  return out.sort();
}

/**
 * The page .ts files under sh3djs/src/ on disk (a subfolder included, src/core/ excluded), repo-relative, sorted, whether or not a
 * project lists them (declaration files excluded).
 */
export function pageFilesOnDisk(root) {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) {
        if (rel !== 'sh3djs/src/core') walk(rel);
      } else if (e.name.endsWith('.ts') && !e.name.endsWith('.d.ts')) {
        out.push(rel);
      }
    }
  };
  walk('sh3djs/src');
  return out.sort();
}

/**
 * The logic project's .ts files under <root>, repo-relative with '/', sorted: the core's (coreFiles) and the page files that
 * sh3djs/tsconfig.logic.json lists outside src/core/ (a declaration file is not code). A page file the config does not list is
 * not part of the logic project, so no gate sees it (the view project, when it exists, has its own list).
 */
export function logicFiles(root) {
  let config;
  try {
    config = JSON.parse(readFileSync(join(root, LOGIC_CONFIG), 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return coreFiles(root);
    throw e;
  }
  const page = config.files
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts') && !f.startsWith('src/core/'))
    .map((f) => `sh3djs/${f}`);
  return [...coreFiles(root), ...page].sort();
}

/**
 * The strict list of <root>. Throws a plain message naming the file when it is missing (not a bare ENOENT) or is not valid JSON
 * (not a bare SyntaxError).
 */
export function readList(root) {
  let text;
  try {
    text = readFileSync(join(root, LIST_PATH), 'utf8');
  } catch (e) {
    if (e.code === 'ENOENT') throw new Error(`${LIST_PATH} is missing under ${root}: the strict list must exist (docs/TYPING.md, "The strict list")`);
    throw e;
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`${LIST_PATH} under ${root} is not valid JSON: ${e.message} (docs/TYPING.md, "The strict list")`);
  }
}
