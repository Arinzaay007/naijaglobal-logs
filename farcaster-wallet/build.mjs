// Build + serve for farcaster-wallet. Zero-dependency beyond esbuild.
// Usage:
//   node build.mjs            -> one-off build to dist/
//   node build.mjs --serve    -> build + serve on :8082 (SPA fallback)
//   node build.mjs --serve --watch -> rebuild on change
import * as esbuild from 'esbuild';
import { createServer } from 'node:http';
import { readFile, copyFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = new Set(process.argv.slice(2));
const SERVE = args.has('--serve');
const WATCH = args.has('--watch');
const PORT = Number(process.env.PORT || 8082);
const root = fileURLToPath(new URL('.', import.meta.url));

const buildOptions = {
  entryPoints: [join(root, 'src/app.ts')],
  bundle: true,
  format: 'iife',
  target: 'es2022',
  outfile: join(root, 'dist/app.js'),
  sourcemap: true,
  logLevel: 'info',
  define: { 'process.env.NODE_ENV': SERVE ? '"development"' : '"production"' },
};

const ctx = await esbuild.context(buildOptions);

async function copyStatic() {
  await mkdir(join(root, 'dist'), { recursive: true });
  await copyFile(join(root, 'src/index.html'), join(root, 'dist/index.html'));
}

if (WATCH) {
  await ctx.watch();
  console.log('[build] watching for changes…');
} else {
  await ctx.rebuild();
}
await copyStatic();

if (!SERVE) {
  await ctx.dispose();
  console.log('[build] done -> dist/');
  process.exit(0);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

// Minimal static server with SPA fallback — the client loads the wallet at
// both `/` and `/MiniAppTransactionModal`.
const server = createServer(async (req, res) => {
  // Security headers: this origin holds keys. No third-party anything.
  res.setHeader('content-security-policy', "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self' data: https:; connect-src https:; font-src 'none'; frame-ancestors *; base-uri 'none'; form-action 'none'");
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('referrer-policy', 'no-referrer');
  // Allow embedding from the farcaster client (any origin in dev).
  res.setHeader('access-control-allow-origin', '*');

  const path = (req.url || '/').split('?')[0];
  let file = join(root, 'dist', path === '/' ? 'index.html' : path);
  if (!existsSync(file) || !extname(file)) {
    file = join(root, 'dist/index.html');
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('not found');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[serve] farcaster-wallet on http://localhost:${PORT} (SPA fallback enabled)`);
});
