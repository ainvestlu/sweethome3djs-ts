// The backend mock's data directory (bin/lib/dev-backend.php: designs.json, sessions.json, preferences.json, designs/<id>/<n>.sh3x, resources/), which bin/dev-serve keeps beside the
// run's docroot as `<run dir>.backend`, never inside it. It is shared by every spec of a shard and wiped only when the server starts: a spec that makes the page write there
// restores it when it ends (snapshotDataDir), so the other specs find it as it was.
import fs from 'node:fs';
import path from 'node:path';

const RUN_DIR = process.env.RENDER_E2E_RUN_DIR;
if (RUN_DIR === undefined || RUN_DIR === '') {
  throw new Error('RENDER_E2E_RUN_DIR is not set: run the suite with `npm run e2e` (playwright.config.ts sets it)');
}
/** The mock's data directory. */
export const DATA_DIR = `${RUN_DIR}.backend`;
/** The mock's own lock file: it changes with every request and holds no data. */
const LOCK_FILE = 'request.lock';

/** Every file under <dir> (relative names with '/'), but the mock's lock file. */
function filesUnder(dir: string, prefix = ''): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }
  const names: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const name = prefix === '' ? entry.name : `${prefix}/${entry.name}`;
    if (entry.isDirectory()) {
      names.push(...filesUnder(path.join(dir, entry.name), name));
    } else if (name !== LOCK_FILE) {
      names.push(name);
    }
  }
  return names;
}

/** Records the files of the mock's data directory with their contents and returns the function that puts the directory back: new files removed, changed files rewritten, deleted files restored. */
export function snapshotDataDir(): () => void {
  const read = (): Map<string, Buffer> => new Map(filesUnder(DATA_DIR).map((name: string) => [name, fs.readFileSync(path.join(DATA_DIR, name))]));
  const before = read();
  return () => {
    const now = read();
    for (const name of now.keys()) {
      if (!before.has(name)) {
        fs.rmSync(path.join(DATA_DIR, name), { force: true });
      }
    }
    for (const [name, content] of before) {
      const current = now.get(name);
      if (current === undefined || !current.equals(content)) {
        fs.mkdirSync(path.dirname(path.join(DATA_DIR, name)), { recursive: true });
        fs.writeFileSync(path.join(DATA_DIR, name), content);
      }
    }
  };
}

/** The user preferences the mock stores for its user `dev` (the editor's preferences, the JSON text the page wrote), or null when nothing was written: a missing document is a value to compare too. */
function storedPreferencesDocument(): string | null {
  const file = path.join(DATA_DIR, 'preferences.json');
  if (!fs.existsSync(file)) {
    return null;
  }
  const all: unknown = JSON.parse(fs.readFileSync(file, 'utf8'));
  const document: unknown = typeof all === 'object' && all !== null ? Reflect.get(all, 'dev') : undefined;
  return typeof document === 'string' ? document : null;
}

/** The bytes of the stored user preferences (the catalogue the page keeps), or null when nothing was written. */
export function storedPreferences(): string | null {
  const document = storedPreferencesDocument();
  return document === null ? null : Buffer.from(document).toString('base64');
}

/** The stored user preferences as text ("" when nothing was written): for a spec that waits until the page's last write has landed (the page writes a moment after the change). */
export function storedPreferencesText(): string {
  return storedPreferencesDocument() ?? '';
}

/** The stored user preferences as the page wrote them: a record of texts and numbers ({} when nothing was written). */
export function storedPreferencesRecord(): Record<string, string> {
  const document = storedPreferencesDocument();
  return document === null ? {} : (JSON.parse(document) as Record<string, string>);
}

/** The files the mock holds for designs and resources (relative names), for a spec that asks whether something was stored. */
export function storedFiles(): string[] {
  return filesUnder(DATA_DIR);
}
