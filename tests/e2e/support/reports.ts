// The dev router's Content-Security-Policy report collector, read by the guards and by the run's final teardown.
import { DEV_PORT } from './constants';

const REPORT_URL = `http://127.0.0.1:${DEV_PORT}/__csp-report`;

/** Reads (and so clears) the reports the dev router collected from the browser: the only way to see a violation inside a
 * worker that works as soon as it starts, as the recorder's does. Each line is one `report-uri` body. */
export async function takeCspReports(): Promise<string[]> {
  const response = await fetch(REPORT_URL);
  const text = await response.text();
  return text.split('\n').filter((line) => line !== '').map((line) => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(line);
    } catch {
      // The collector keeps the first 4096 bytes of a body: a longer report is cut, and still has to fail with something readable
      return `report (unparsed): ${line.slice(0, 200)}`;
    }
    const report = typeof parsed === 'object' && parsed !== null ? Reflect.get(parsed, 'csp-report') : undefined;
    const field = (name: string): string => {
      const value: unknown = typeof report === 'object' && report !== null ? Reflect.get(report, name) : undefined;
      return String(value ?? '');
    };
    return `report ${field('effective-directive')} blocked ${field('blocked-uri') || '(inline)'} in ${field('document-uri')} at ${field('source-file')}:${field('line-number')}`;
  });
}
