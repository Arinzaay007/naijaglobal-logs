// test-node.mjs — bundle the Node test suite with esbuild and run it.
// No browser required. Usage: node scripts/test-node.mjs
import * as esbuild from 'esbuild';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const outfile = join(root, 'dist-tests/node-tests.mjs');

await esbuild.build({
  entryPoints: [join(root, 'tests/node-tests.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  outfile,
  logLevel: 'error',
});

await import(pathToFileURL(outfile).href);
