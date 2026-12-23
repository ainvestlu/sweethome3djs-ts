// The dev server's data directory (homes, textures, the preferences file) is shared by every spec of a shard and wiped only when the server starts:
// a spec that makes the page write there restores it when it ends.
import fs from 'node:fs';
import path from 'node:path';

const RUN_DIR = process.env.RENDER_E2E_RUN_DIR;
if (RUN_DIR === undefined || RUN_DIR === '') {
  throw new Error('RENDER_E2E_RUN_DIR is not set: run the suite with `npm run e2e` (playwright.config.ts sets it)');
}
/** The run's data directory. */
export const DATA_DIR = path.join(RUN_DIR, 'data');

/** Records the files of the run's data directory with their contents and returns the function that puts the directory back: new files removed, changed files rewritten, deleted files restored. */
export function snapshotDataDir(): () => void {
  const read = (): Map<string, Buffer> => new Map((fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR) : []).map((name: string) => [name, fs.readFileSync(path.join(DATA_DIR, name))]));
  const before = read();
  return () => {
    const now = read();
    for (const name of now.keys()) if (!before.has(name)) fs.rmSync(path.join(DATA_DIR, name), { recursive: true, force: true });
    for (const [name, content] of before) {
      const current = now.get(name);
      if (current === undefined || !current.equals(content)) fs.writeFileSync(path.join(DATA_DIR, name), content);
    }
  };
}

/** The bytes of the stored user preferences (the catalogue the page keeps), or null when the file does not exist: a missing file is a value to compare too. */
export function storedPreferences(): string | null {
  const file = path.join(DATA_DIR, 'userPreferences.json');
  return fs.existsSync(file) ? fs.readFileSync(file).toString('base64') : null;
}

/** The stored user preferences as text ("" when the file does not exist): for a spec that waits until the page's last write has landed (the page writes a moment after the change). */
export function storedPreferencesText(): string {
  return Buffer.from(storedPreferences() ?? '', 'base64').toString();
}
