// After the last test of the run: a Content-Security-Policy report that came after every test's last read still fails the run.
// Playwright stops the web server after this teardown, so the collector still answers.
import { takeCspReports } from './support/reports';

export default async function globalTeardown(): Promise<void> {
  const left = await takeCspReports();
  if (left.length > 0) {
    throw new Error(`Content-Security-Policy reports after the last test:\n${left.join('\n')}`);
  }
}
