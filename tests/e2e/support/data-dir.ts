// The dev server's data directory (homes, textures, the preferences file) is shared by every spec of a shard and wiped only when the server starts:
// a spec that makes the page write there restores it when it ends.
import fs from 'node:fs';
import path from 'node:path';

/** Records the files of the run's data directory with their contents and returns the function that puts the directory back: new files removed, changed files rewritten, deleted files restored. */
export function snapshotDataDir(): () => void {
  const dir = path.join(process.env.RENDER_E2E_RUN_DIR ?? '', 'data');
  const read = (): Map<string, Buffer> => new Map((fs.existsSync(dir) ? fs.readdirSync(dir) : []).map((name: string) => [name, fs.readFileSync(path.join(dir, name))]));
  const before = read();
  return () => {
    const now = read();
    for (const name of now.keys()) if (!before.has(name)) fs.rmSync(path.join(dir, name), { recursive: true, force: true });
    for (const [name, content] of before) {
      const current = now.get(name);
      if (current === undefined || !current.equals(content)) fs.writeFileSync(path.join(dir, name), content);
    }
  };
}

/** The names of the files in the run's data directory, sorted. */
export function dataDirNames(): string[] {
  const dir = path.join(process.env.RENDER_E2E_RUN_DIR ?? '', 'data');
  return (fs.existsSync(dir) ? fs.readdirSync(dir) : []).sort();
}
