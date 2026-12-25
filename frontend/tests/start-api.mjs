import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const main = resolve(process.env.API_DIR ?? '../../nexifystore-backend', 'dist/src/main.js');
process.chdir(mkdtempSync(join(tmpdir(), 'nexify-')));
Object.assign(process.env, {
  JWT_SECRET: 'only-for-browser-tests-only-for-browser-tests',
  SEED_PASSWORD: 'browser-test-password',
  PORT: '7071',
  TRUST_PROXY: '1',
});
await import(pathToFileURL(main).href);
